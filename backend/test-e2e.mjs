import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { initDatabase } from './src/db.js';
import { createApp } from './src/server.js';

function createTestHarness() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hfl-test-'));
  const dbPath = path.join(tmpDir, 'test.db');
  const db = initDatabase(dbPath);
  const sentMessages = [];

  const config = {
    port: 0,
    corsOrigins: ['*'],
    dbPath,
    whatsapp: {
      apiVersion: 'v21.0',
      phoneNumberId: '1234567890',
      accessToken: 'test-token',
      verifyToken: 'test-verify-token',
      appSecret: 'test-app-secret',
      ownerNumber: '919704566246',
      templateAccepted: '',
      templateRejected: '',
      templateLang: 'en',
    },
    ordering: {
      upiId: 'hotelfoodlover@okaxis',
      deliveryEnabled: true,
      deliveryCharge: 30,
      minOrderAmount: 100,
      serviceableAreas: ['Palakonda', 'Palakonda Road'],
    },
  };

  const mockTransport = async (_cfg, payload) => {
    const waMessageId = `wamid.test.${sentMessages.length + 1}`;
    sentMessages.push({ waMessageId, payload });
    return { ok: true, waMessageId };
  };

  const app = createApp({ config, db, transport: mockTransport });
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const signWebhook = (bodyObj) => {
    const raw = JSON.stringify(bodyObj);
    const sig =
      'sha256=' +
      crypto.createHmac('sha256', config.whatsapp.appSecret).update(raw).digest('hex');
    return { raw, sig };
  };

  return {
    baseUrl,
    sentMessages,
    signWebhook,
    cleanup: () => {
      server.close();
      db.close();
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

test('Full E2E: Order creation (COD & UPI), duplicate prevention, owner-only WhatsApp accept/reject & tracking', async () => {
  const h = createTestHarness();
  try {
    // 1. Place COD order with multiple items
    const orderPayload = {
      customer: {
        name: 'Rahul',
        mobile: '9876543210',
        address: 'Door 14, Main Street, Near Bus Stand',
        area: 'Palakonda Road',
        city: 'Palakonda',
      },
      items: [
        { id: 'dum-biryani', qty: 2 },
        { id: 'chilli-chicken', qty: 1 },
      ],
      paymentMethod: 'CASH_ON_DELIVERY',
      instructions: 'Call on arrival',
      idempotencyKey: 'idem-rahul-1',
    };

    const res1 = await fetch(`${h.baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    assert.equal(res1.status, 201);
    const data1 = await res1.json();
    assert.match(data1.order.orderId, /^HFL-\d{8}-001$/);
    assert.equal(data1.order.subtotal, 149 * 2 + 149); // Server-verified: 447
    assert.equal(data1.order.deliveryCharge, 30);
    assert.equal(data1.order.total, 477);
    assert.equal(data1.order.paymentStatus, 'PENDING');
    assert.equal(data1.order.orderStatus, 'PENDING');
    assert.equal(data1.ownerNotification.sentToApi, true);

    // Verify owner received interactive WhatsApp buttons
    assert.equal(h.sentMessages.length, 1);
    const ownerMsg = h.sentMessages[0].payload;
    assert.equal(ownerMsg.to, '919704566246');
    assert.equal(ownerMsg.type, 'interactive');
    assert.equal(ownerMsg.interactive.action.buttons[0].reply.id, `ACCEPT:${data1.order.orderId}`);
    assert.equal(ownerMsg.interactive.action.buttons[1].reply.id, `REJECT:${data1.order.orderId}`);

    // 2. Duplicate submission with same idempotencyKey should NOT create a second order
    const dupRes = await fetch(`${h.baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    assert.equal(dupRes.status, 200);
    const dupData = await dupRes.json();
    assert.equal(dupData.duplicate, true);
    assert.equal(h.sentMessages.length, 1); // No duplicate owner WhatsApp

    // 3. Unauthorized WhatsApp user trying to ACCEPT ORDER must be ignored
    const fakeOwnerWebhook = {
      entry: [
        {
          changes: [
            {
              value: {
                messages: [
                  {
                    from: '919999999999',
                    type: 'interactive',
                    interactive: {
                      type: 'button_reply',
                      button_reply: { id: `ACCEPT:${data1.order.orderId}`, title: 'ACCEPT ORDER' },
                    },
                  },
                ],
              },
            },
          ],
        },
      ],
    };
    const fakeSigned = h.signWebhook(fakeOwnerWebhook);
    const fakeWhRes = await fetch(`${h.baseUrl}/api/webhook/whatsapp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-hub-signature-256': fakeSigned.sig },
      body: fakeSigned.raw,
    });
    assert.equal(fakeWhRes.status, 200);
    assert.equal(h.sentMessages.length, 1); // Customer was NOT notified

    // 4. Authorized Owner clicks ACCEPT ORDER button
    const ownerAcceptWebhook = {
      entry: [
        {
          changes: [
            {
              value: {
                messages: [
                  {
                    from: '919704566246',
                    type: 'interactive',
                    interactive: {
                      type: 'button_reply',
                      button_reply: { id: `ACCEPT:${data1.order.orderId}`, title: 'ACCEPT ORDER' },
                    },
                  },
                ],
              },
            },
          ],
        },
      ],
    };
    const acceptSigned = h.signWebhook(ownerAcceptWebhook);
    const acceptRes = await fetch(`${h.baseUrl}/api/webhook/whatsapp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-hub-signature-256': acceptSigned.sig },
      body: acceptSigned.raw,
    });
    assert.equal(acceptRes.status, 200);
    // Customer received acceptance + owner received ack
    assert.equal(h.sentMessages.length, 3);
    assert.equal(h.sentMessages[1].payload.to, '919876543210');
    assert.match(h.sentMessages[1].payload.text.body, /ACCEPTED by Hotel Food Lover/);

    // 5. Duplicate ACCEPT button click must NOT send duplicate customer confirmation
    const dupAcceptRes = await fetch(`${h.baseUrl}/api/webhook/whatsapp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-hub-signature-256': acceptSigned.sig },
      body: acceptSigned.raw,
    });
    assert.equal(dupAcceptRes.status, 200);
    assert.equal(h.sentMessages.length, 4); // Only owner ack, NO duplicate customer message
    assert.equal(h.sentMessages[3].payload.to, '919704566246');

    // 6. Customer tracking check (requires matching mobile)
    const wrongTrack = await fetch(
      `${h.baseUrl}/api/orders/track?orderId=${data1.order.orderId}&mobile=9000000000`
    );
    assert.equal(wrongTrack.status, 404);

    const validTrack = await fetch(
      `${h.baseUrl}/api/orders/track?orderId=${data1.order.orderId}&mobile=9876543210`
    );
    assert.equal(validTrack.status, 200);
    const tracked = await validTrack.json();
    assert.equal(tracked.order.orderStatus, 'ACCEPTED');

    // 7. Google Pay / UPI order + Owner REJECT ORDER with reason
    const upiRes = await fetch(`${h.baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer: {
          name: 'Sita',
          mobile: '9123456789',
          address: 'Near TDP Office',
          area: 'Palakonda',
          city: 'Palakonda',
        },
        items: [{ id: 'tandoori-full', qty: 1 }],
        paymentMethod: 'GOOGLE_PAY_UPI',
        idempotencyKey: 'idem-sita-1',
      }),
    });
    assert.equal(upiRes.status, 201);
    const upiData = await upiRes.json();
    assert.equal(upiData.order.paymentMethod, 'GOOGLE_PAY_UPI');
    assert.equal(upiData.order.paymentStatus, 'PENDING');

    const rejectWebhook = {
      entry: [
        {
          changes: [
            {
              value: {
                messages: [
                  {
                    from: '919704566246',
                    type: 'text',
                    text: { body: `REJECT ${upiData.order.orderId} Kitchen closed for today` },
                  },
                ],
              },
            },
          ],
        },
      ],
    };
    const rejectSigned = h.signWebhook(rejectWebhook);
    await fetch(`${h.baseUrl}/api/webhook/whatsapp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-hub-signature-256': rejectSigned.sig },
      body: rejectSigned.raw,
    });

    const rejectedTrack = await fetch(
      `${h.baseUrl}/api/orders/track?orderId=${upiData.order.orderId}&mobile=9123456789`
    );
    const rejectedData = await rejectedTrack.json();
    assert.equal(rejectedData.order.orderStatus, 'REJECTED');
    assert.equal(rejectedData.order.rejectionReason, 'Kitchen closed for today');
  } finally {
    h.cleanup();
  }
});
