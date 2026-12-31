import crypto from 'node:crypto';
import { logWhatsAppNotification } from './db.js';

export function verifyWebhookSignature(rawBody, signatureHeader, appSecret) {
  if (!appSecret) return true; // Skip only when secret is not configured
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) return false;

  const expected =
    'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');

  const sigBuf = Buffer.from(signatureHeader);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export function formatOwnerOrderMessage(order) {
  const itemsLines = order.items
    .map((item, idx) => `${idx + 1}. ${item.name} × ${item.qty} – ₹${item.lineTotal}`)
    .join('\n');

  const paymentLabel =
    order.paymentMethod === 'GOOGLE_PAY_UPI' ? 'Google Pay / UPI' : 'Cash on Delivery';

  const deliveryLine =
    order.deliveryCharge > 0 ? `Delivery Charge: ₹${order.deliveryCharge}` : 'Delivery Charge: ₹0';

  const instructionsLine = order.instructions
    ? `\nInstructions: ${order.instructions}`
    : '';

  return [
    '🏡 HOTEL FOOD LOVER',
    '🔔 NEW FOOD ORDER RECEIVED!',
    '',
    `Order ID: ${order.orderId}`,
    '',
    'CUSTOMER DETAILS:',
    `Name: ${order.customer.name}`,
    `Mobile: ${order.customer.mobile}`,
    '',
    'DELIVERY ADDRESS:',
    `${order.customer.area}, ${order.customer.city}`,
    `${order.customer.address}${instructionsLine}`,
    '',
    'ORDER ITEMS:',
    itemsLines,
    '',
    `Subtotal: ₹${order.subtotal}`,
    deliveryLine,
    '',
    `TOTAL AMOUNT: ₹${order.total}`,
    '',
    `PAYMENT METHOD: ${paymentLabel}`,
    `PAYMENT STATUS: ${order.paymentStatus === 'PENDING' ? 'Pending' : order.paymentStatus}`,
    'ORDER TYPE: Home Delivery',
    '',
    'Please review and accept or reject this order.',
  ].join('\n');
}

export function formatCustomerAcceptedMessage(order) {
  const itemsLines = order.items
    .map((item) => `• ${item.name} × ${item.qty} – ₹${item.lineTotal}`)
    .join('\n');

  const paymentLabel =
    order.paymentMethod === 'GOOGLE_PAY_UPI' ? 'Google Pay / UPI' : 'Cash on Delivery';

  const etaLine = order.estimatedTime
    ? `\nEstimated Delivery Time:\n${order.estimatedTime}\n`
    : '';

  return [
    `Hello ${order.customer.name}! 👋`,
    '',
    'Great news! ❤️',
    'Your order has been ACCEPTED by Hotel Food Lover.',
    '',
    'ORDER DETAILS:',
    `Order ID: ${order.orderId}`,
    '',
    'Items:',
    itemsLines,
    '',
    `Total Amount: ₹${order.total}`,
    `Payment Method: ${paymentLabel}`,
    '',
    'Delivery Address:',
    `${order.customer.address}, ${order.customer.area}, ${order.customer.city}`,
    etaLine,
    'Thank you for choosing Hotel Food Lover!',
    'We look forward to serving you. ❤️',
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');
}

export function formatCustomerRejectedMessage(order, reason = '') {
  const reasonLine = reason ? `\nReason: ${reason}\n` : '';
  return [
    `Hello ${order.customer.name},`,
    '',
    'Thank you for choosing Hotel Food Lover.',
    `Unfortunately, we are unable to accept your order ${order.orderId} at this time.`,
    reasonLine,
    'We sincerely apologize for the inconvenience.',
    'Thank you for understanding.',
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');
}

async function callWhatsAppCloudAPI(config, payload, retries = 2) {
  const { apiVersion, phoneNumberId, accessToken } = config.whatsapp;
  if (!phoneNumberId || !accessToken) {
    return {
      ok: false,
      skipped: true,
      error: 'WhatsApp Cloud API credentials (WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_ACCESS_TOKEN) are not configured.',
    };
  }

  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const waMessageId = data?.messages?.[0]?.id || null;
        return { ok: true, waMessageId, data };
      }

      if (res.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }

      return {
        ok: false,
        error: data?.error?.message || `WhatsApp API HTTP ${res.status}`,
        data,
      };
    } catch (err) {
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
      return { ok: false, error: err.message };
    }
  }

  return { ok: false, error: 'Unknown WhatsApp API failure' };
}

export async function sendOwnerNewOrderWhatsApp(db, config, order, transport = callWhatsAppCloudAPI) {
  const bodyText = formatOwnerOrderMessage(order);
  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: config.whatsapp.ownerNumber,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: bodyText },
      footer: { text: `Hotel Food Lover • ${order.orderId}` },
      action: {
        buttons: [
          {
            type: 'reply',
            reply: {
              id: `ACCEPT:${order.orderId}`,
              title: 'ACCEPT ORDER',
            },
          },
          {
            type: 'reply',
            reply: {
              id: `REJECT:${order.orderId}`,
              title: 'REJECT ORDER',
            },
          },
        ],
      },
    },
  };

  const result = await transport(config, payload);
  logWhatsAppNotification(db, {
    orderId: order.orderId,
    recipientNumber: config.whatsapp.ownerNumber,
    messageType: 'OWNER_NEW_ORDER_INTERACTIVE',
    waMessageId: result.waMessageId || null,
    deliveryStatus: result.ok ? 'SENT_TO_API' : 'FAILED',
    errorDetail: result.ok ? null : result.error,
    payloadJson: payload,
  });

  return result;
}

export async function sendCustomerAcceptanceWhatsApp(
  db,
  config,
  order,
  transport = callWhatsAppCloudAPI
) {
  const to = order.customer.mobile;
  const templateName = config.whatsapp.templateAccepted;

  const payload = templateName
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: templateName,
          language: { code: config.whatsapp.templateLang || 'en' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: order.customer.name },
                { type: 'text', text: order.orderId },
                { type: 'text', text: `₹${order.total}` },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: {
          preview_url: false,
          body: formatCustomerAcceptedMessage(order),
        },
      };

  const result = await transport(config, payload);
  logWhatsAppNotification(db, {
    orderId: order.orderId,
    recipientNumber: to,
    messageType: 'CUSTOMER_ORDER_ACCEPTED',
    waMessageId: result.waMessageId || null,
    deliveryStatus: result.ok ? 'SENT_TO_API' : 'FAILED',
    errorDetail: result.ok ? null : result.error,
    payloadJson: payload,
  });

  return result;
}

export async function sendCustomerRejectionWhatsApp(
  db,
  config,
  order,
  reason = '',
  transport = callWhatsAppCloudAPI
) {
  const to = order.customer.mobile;
  const templateName = config.whatsapp.templateRejected;

  const payload = templateName
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: templateName,
          language: { code: config.whatsapp.templateLang || 'en' },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: order.customer.name },
                { type: 'text', text: order.orderId },
              ],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: {
          preview_url: false,
          body: formatCustomerRejectedMessage(order, reason),
        },
      };

  const result = await transport(config, payload);
  logWhatsAppNotification(db, {
    orderId: order.orderId,
    recipientNumber: to,
    messageType: 'CUSTOMER_ORDER_REJECTED',
    waMessageId: result.waMessageId || null,
    deliveryStatus: result.ok ? 'SENT_TO_API' : 'FAILED',
    errorDetail: result.ok ? null : result.error,
    payloadJson: payload,
  });

  return result;
}

export async function sendOwnerTextAck(config, text, transport = callWhatsAppCloudAPI) {
  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: config.whatsapp.ownerNumber,
    type: 'text',
    text: { preview_url: false, body: text },
  };
  return transport(config, payload);
}
