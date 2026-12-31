import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { pathToFileURL } from 'node:url';
import {
  AUTHORITATIVE_MENU,
  MENU_MAP,
  getConfig,
  normalizePhoneDigits,
} from './config.js';
import {
  ALLOWED_ORDER_STATUSES,
  createOrderWithCustomer,
  getNotificationsForOrder,
  getOrderById,
  initDatabase,
  updateOrderStatus,
  updateWhatsAppNotificationStatus,
} from './db.js';
import {
  sendCustomerAcceptanceWhatsApp,
  sendCustomerRejectionWhatsApp,
  sendOwnerNewOrderWhatsApp,
  sendOwnerTextAck,
  verifyWebhookSignature,
} from './whatsapp.js';

export function createApp({ config = getConfig(), db, transport } = {}) {
  const database = db || initDatabase(config.dbPath);
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || config.corsOrigins.includes('*') || config.corsOrigins.includes(origin)) {
          return cb(null, true);
        }
        return cb(new Error('Origin not allowed by CORS'));
      },
    })
  );

  app.use(
    express.json({
      limit: '256kb',
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );

  const orderLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many order requests. Please try again in a few minutes.' },
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'hotel-food-lover-backend', timestamp: new Date().toISOString() });
  });

  app.get('/api/config', (_req, res) => {
    res.json({
      deliveryEnabled: config.ordering.deliveryEnabled,
      deliveryCharge: config.ordering.deliveryCharge,
      minOrderAmount: config.ordering.minOrderAmount,
      serviceableAreas: config.ordering.serviceableAreas,
      upiConfigured: Boolean(config.ordering.upiId),
      upiId: config.ordering.upiId || null,
      whatsappConfigured: Boolean(
        config.whatsapp.phoneNumberId && config.whatsapp.accessToken && config.whatsapp.ownerNumber
      ),
    });
  });

  app.get('/api/menu', (_req, res) => {
    res.json({ items: AUTHORITATIVE_MENU });
  });

  app.post('/api/orders', orderLimiter, async (req, res) => {
    try {
      if (!config.ordering.deliveryEnabled) {
        return res.status(503).json({
          error: 'Online home delivery is currently paused by the restaurant.',
        });
      }

      const body = req.body || {};
      const customerInput = body.customer || {};
      const name = String(customerInput.name || '').trim();
      const rawMobile = String(customerInput.mobile || '').trim();
      const mobile = normalizePhoneDigits(rawMobile);
      const address = String(customerInput.address || '').trim();
      const area = String(customerInput.area || '').trim();
      const city = String(customerInput.city || '').trim();
      const instructions = String(body.instructions || '').trim().slice(0, 300);
      const paymentMethod = String(body.paymentMethod || '').trim();
      const idempotencyKey = body.idempotencyKey ? String(body.idempotencyKey).trim() : null;

      if (!name || name.length < 2) {
        return res.status(400).json({ error: 'Please enter your full name.' });
      }
      if (!mobile || mobile.length < 10 || mobile.length > 15) {
        return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      }
      if (!address || address.length < 5) {
        return res.status(400).json({ error: 'Please enter your complete delivery address.' });
      }
      if (!area) {
        return res.status(400).json({ error: 'Please enter your area / locality.' });
      }
      if (!city) {
        return res.status(400).json({ error: 'Please enter your city.' });
      }
      if (!['CASH_ON_DELIVERY', 'GOOGLE_PAY_UPI'].includes(paymentMethod)) {
        return res.status(400).json({ error: 'Please select a valid payment method.' });
      }

      if (config.ordering.serviceableAreas.length > 0) {
        const lowerArea = area.toLowerCase();
        const lowerCity = city.toLowerCase();
        const matched = config.ordering.serviceableAreas.some((allowed) => {
          const a = allowed.toLowerCase();
          return lowerArea.includes(a) || a.includes(lowerArea) || lowerCity.includes(a);
        });
        if (!matched) {
          return res.status(400).json({
            error: `Delivery is currently available in: ${config.ordering.serviceableAreas.join(', ')}.`,
          });
        }
      }

      const rawItems = Array.isArray(body.items) ? body.items : [];
      if (rawItems.length === 0) {
        return res.status(400).json({ error: 'Your cart is empty.' });
      }

      // Authoritative server-side price & quantity verification
      const verifiedItems = [];
      const seenIds = new Set();
      for (const entry of rawItems) {
        const id = String(entry?.id || '').trim();
        const qty = Number(entry?.qty);
        const menuItem = MENU_MAP.get(id);
        if (!menuItem || !Number.isInteger(qty) || qty < 1 || qty > 50 || seenIds.has(id)) {
          return res.status(400).json({ error: `Invalid menu item or quantity for "${id}".` });
        }
        seenIds.add(id);
        verifiedItems.push({
          id: menuItem.id,
          name: menuItem.name,
          unitPrice: menuItem.price,
          qty,
          lineTotal: menuItem.price * qty,
        });
      }

      const subtotal = verifiedItems.reduce((sum, item) => sum + item.lineTotal, 0);
      if (config.ordering.minOrderAmount > 0 && subtotal < config.ordering.minOrderAmount) {
        return res.status(400).json({
          error: `Minimum order amount is ₹${config.ordering.minOrderAmount}.`,
        });
      }

      const deliveryCharge = config.ordering.deliveryCharge;
      const total = subtotal + deliveryCharge;

      const { duplicate, order } = createOrderWithCustomer(database, {
        customer: { name, mobile, address, area, city },
        items: verifiedItems,
        subtotal,
        deliveryCharge,
        total,
        paymentMethod,
        instructions,
        idempotencyKey,
      });

      let ownerNotification = { ok: false, skipped: true };
      if (!duplicate) {
        ownerNotification = await sendOwnerNewOrderWhatsApp(database, config, order, transport);
      }

      return res.status(duplicate ? 200 : 201).json({
        duplicate,
        order: sanitizeOrderForCustomer(order),
        ownerNotification: {
          sentToApi: Boolean(ownerNotification.ok),
          error: ownerNotification.ok ? null : ownerNotification.error || null,
        },
      });
    } catch (err) {
      return res.status(500).json({ error: 'Unable to process order right now.' });
    }
  });

  app.get('/api/orders/track', orderLimiter, (req, res) => {
    const orderId = String(req.query.orderId || '').trim().toUpperCase();
    const mobile = normalizePhoneDigits(req.query.mobile || '');

    if (!orderId || !mobile) {
      return res.status(400).json({ error: 'Order ID and registered mobile number are required.' });
    }

    const order = getOrderById(database, orderId);
    if (!order || order.customer.mobile !== mobile) {
      return res.status(404).json({
        error: 'No matching order found for this Order ID and mobile number.',
      });
    }

    const notifications = getNotificationsForOrder(database, orderId).map((n) => ({
      messageType: n.message_type,
      deliveryStatus: n.delivery_status,
      updatedAt: n.updated_at,
    }));

    return res.json({
      order: sanitizeOrderForCustomer(order),
      notifications,
    });
  });

  // Meta WhatsApp Business Cloud API Webhook Verification
  app.get('/api/webhook/whatsapp', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && config.whatsapp.verifyToken && token === config.whatsapp.verifyToken) {
      return res.status(200).send(String(challenge || ''));
    }
    return res.sendStatus(403);
  });

  // Meta WhatsApp Business Cloud API Webhook Events
  app.post('/api/webhook/whatsapp', async (req, res) => {
    const sig = req.header('x-hub-signature-256');
    const rawBody = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));

    if (!verifyWebhookSignature(rawBody, sig, config.whatsapp.appSecret)) {
      return res.sendStatus(403);
    }

    const entries = Array.isArray(req.body?.entry) ? req.body.entry : [];
    for (const entry of entries) {
      const changes = Array.isArray(entry?.changes) ? entry.changes : [];
      for (const change of changes) {
        const value = change?.value || {};

        // 1. Update delivery statuses for sent WhatsApp messages
        const statuses = Array.isArray(value.statuses) ? value.statuses : [];
        for (const st of statuses) {
          const errMsg = st.errors?.[0]?.title || st.errors?.[0]?.message || null;
          updateWhatsAppNotificationStatus(database, st.id, st.status || 'UNKNOWN', errMsg);
        }

        // 2. Handle incoming messages — strictly verify authorized owner number
        const messages = Array.isArray(value.messages) ? value.messages : [];
        for (const msg of messages) {
          const sender = normalizePhoneDigits(msg.from || '');
          if (!sender || sender !== config.whatsapp.ownerNumber) {
            // Unauthorized sender: ignore silently without altering any order
            continue;
          }

          if (msg.type === 'interactive' && msg.interactive?.type === 'button_reply') {
            const replyId = String(msg.interactive.button_reply?.id || '').trim();
            await handleOwnerAction(database, config, replyId, transport);
          } else if (msg.type === 'text' && msg.text?.body) {
            await handleOwnerTextCommand(database, config, msg.text.body, transport);
          }
        }
      }
    }

    return res.sendStatus(200);
  });

  return app;
}

async function handleOwnerAction(db, config, replyId, transport) {
  if (replyId.startsWith('ACCEPT:')) {
    const orderId = replyId.slice('ACCEPT:'.length).trim();
    const result = updateOrderStatus(db, orderId, 'ACCEPTED');
    if (!result.found) {
      await sendOwnerTextAck(config, `Order ${orderId} was not found.`, transport);
      return;
    }
    if (result.alreadyProcessed) {
      await sendOwnerTextAck(
        config,
        `Order ${orderId} was already ${result.order.orderStatus}. No duplicate customer message sent.`,
        transport
      );
      return;
    }
    await sendCustomerAcceptanceWhatsApp(db, config, result.order, transport);
    await sendOwnerTextAck(
      config,
      `✅ Order ${orderId} ACCEPTED. Confirmation sent to ${result.order.customer.name} (${result.order.customer.mobile}).`,
      transport
    );
    return;
  }

  if (replyId.startsWith('REJECT:')) {
    const orderId = replyId.slice('REJECT:'.length).trim();
    const result = updateOrderStatus(db, orderId, 'REJECTED');
    if (!result.found) {
      await sendOwnerTextAck(config, `Order ${orderId} was not found.`, transport);
      return;
    }
    if (result.alreadyProcessed) {
      await sendOwnerTextAck(
        config,
        `Order ${orderId} was already ${result.order.orderStatus}. No duplicate customer message sent.`,
        transport
      );
      return;
    }
    await sendCustomerRejectionWhatsApp(db, config, result.order, '', transport);
    await sendOwnerTextAck(
      config,
      `❌ Order ${orderId} REJECTED. Polite notice sent to ${result.order.customer.name}.`,
      transport
    );
  }
}

async function handleOwnerTextCommand(db, config, rawText, transport) {
  const text = String(rawText || '').trim();
  const parts = text.split(/\s+/);
  const cmd = (parts[0] || '').toUpperCase();
  const orderId = (parts[1] || '').toUpperCase();

  if (!orderId) return;

  if (cmd === 'ACCEPT') {
    const eta = parts.slice(2).join(' ').trim();
    const result = updateOrderStatus(db, orderId, 'ACCEPTED', eta ? { estimatedTime: eta } : {});
    if (result.found && !result.alreadyProcessed) {
      await sendCustomerAcceptanceWhatsApp(db, config, result.order, transport);
      await sendOwnerTextAck(config, `✅ Order ${orderId} ACCEPTED.`, transport);
    }
    return;
  }

  if (cmd === 'REJECT') {
    const reason = parts.slice(2).join(' ').trim();
    const result = updateOrderStatus(db, orderId, 'REJECTED', { rejectionReason: reason });
    if (result.found && !result.alreadyProcessed) {
      await sendCustomerRejectionWhatsApp(db, config, result.order, reason, transport);
      await sendOwnerTextAck(config, `❌ Order ${orderId} REJECTED.`, transport);
    }
    return;
  }

  if (cmd === 'STATUS') {
    const nextStatus = (parts[2] || '').toUpperCase();
    if (!ALLOWED_ORDER_STATUSES.includes(nextStatus)) {
      await sendOwnerTextAck(
        config,
        `Invalid status. Use one of: ${ALLOWED_ORDER_STATUSES.join(', ')}`,
        transport
      );
      return;
    }
    const result = updateOrderStatus(db, orderId, nextStatus);
    if (result.found && !result.alreadyProcessed) {
      await sendOwnerTextAck(config, `Updated ${orderId} to ${nextStatus}.`, transport);
    }
  }
}

function sanitizeOrderForCustomer(order) {
  const statusMessages = {
    PENDING: 'Your order has been received and is waiting for restaurant confirmation.',
    ACCEPTED: 'Your order has been accepted by Hotel Food Lover!',
    REJECTED: order.rejectionReason
      ? `Your order could not be accepted (${order.rejectionReason}).`
      : 'Unfortunately, your order could not be accepted at this time.',
    PREPARING: 'Your order is being freshly prepared in our kitchen.',
    READY: 'Your order is packed and ready for dispatch.',
    OUT_FOR_DELIVERY: 'Your order is out for delivery!',
    DELIVERED: 'Your order has been delivered. Enjoy your meal!',
    CANCELLED: 'This order was cancelled.',
  };

  return {
    orderId: order.orderId,
    customerName: order.customer.name,
    area: order.customer.area,
    city: order.customer.city,
    items: order.items,
    subtotal: order.subtotal,
    deliveryCharge: order.deliveryCharge,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    statusMessage: statusMessages[order.orderStatus] || '',
    estimatedTime: order.estimatedTime,
    rejectionReason: order.rejectionReason,
    createdAt: order.createdAt,
    acceptedAt: order.acceptedAt,
    rejectedAt: order.rejectedAt,
  };
}

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const config = getConfig();
  const app = createApp({ config });
  app.listen(config.port, () => {
    console.log(`Hotel Food Lover backend listening on port ${config.port}`);
  });
}
