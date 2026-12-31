import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const ALLOWED_ORDER_STATUSES = [
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'PREPARING',
  'READY',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export function initDatabase(dbPath) {
  const dir = path.dirname(path.resolve(dbPath));
  fs.mkdirSync(dir, { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      address TEXT NOT NULL,
      area TEXT NOT NULL,
      city TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_customers_mobile ON customers(mobile);

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL UNIQUE,
      customer_id INTEGER NOT NULL,
      items_json TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      delivery_charge INTEGER NOT NULL,
      total INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'PENDING',
      order_status TEXT NOT NULL DEFAULT 'PENDING',
      instructions TEXT DEFAULT '',
      rejection_reason TEXT DEFAULT '',
      estimated_time TEXT DEFAULT '',
      idempotency_key TEXT UNIQUE,
      created_at TEXT NOT NULL,
      accepted_at TEXT,
      rejected_at TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_orders_order_id ON orders(order_id);

    CREATE TABLE IF NOT EXISTS whatsapp_notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      recipient_number TEXT NOT NULL,
      message_type TEXT NOT NULL,
      wa_message_id TEXT,
      delivery_status TEXT NOT NULL DEFAULT 'QUEUED',
      error_detail TEXT,
      payload_json TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_wa_notif_order_id ON whatsapp_notifications(order_id);
    CREATE INDEX IF NOT EXISTS idx_wa_notif_wamid ON whatsapp_notifications(wa_message_id);
  `);

  return db;
}

function getDateStamp(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function createOrderWithCustomer(db, payload) {
  const now = new Date().toISOString();
  const dateStamp = getDateStamp();
  const prefix = `HFL-${dateStamp}-`;

  db.exec('BEGIN IMMEDIATE;');
  try {
    if (payload.idempotencyKey) {
      const existing = db
        .prepare(
          `SELECT o.*, c.name AS customer_name, c.mobile AS customer_mobile,
                  c.address AS customer_address, c.area AS customer_area, c.city AS customer_city
           FROM orders o
           JOIN customers c ON c.id = o.customer_id
           WHERE o.idempotency_key = ?`
        )
        .get(payload.idempotencyKey);
      if (existing) {
        db.exec('COMMIT;');
        return { duplicate: true, order: hydrateOrder(existing) };
      }
    }

    const row = db
      .prepare('SELECT COUNT(*) AS count FROM orders WHERE order_id LIKE ?')
      .get(`${prefix}%`);
    const nextSeq = String((row?.count || 0) + 1).padStart(3, '0');
    const orderId = `${prefix}${nextSeq}`;

    const custResult = db
      .prepare(
        `INSERT INTO customers (name, mobile, address, area, city, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        payload.customer.name,
        payload.customer.mobile,
        payload.customer.address,
        payload.customer.area,
        payload.customer.city,
        now
      );

    const customerId = Number(custResult.lastInsertRowid);

    db.prepare(
      `INSERT INTO orders (
        order_id, customer_id, items_json, subtotal, delivery_charge, total,
        payment_method, payment_status, order_status, instructions,
        idempotency_key, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', 'PENDING', ?, ?, ?, ?)`
    ).run(
      orderId,
      customerId,
      JSON.stringify(payload.items),
      payload.subtotal,
      payload.deliveryCharge,
      payload.total,
      payload.paymentMethod,
      payload.instructions || '',
      payload.idempotencyKey || null,
      now,
      now
    );

    const created = db
      .prepare(
        `SELECT o.*, c.name AS customer_name, c.mobile AS customer_mobile,
                c.address AS customer_address, c.area AS customer_area, c.city AS customer_city
         FROM orders o
         JOIN customers c ON c.id = o.customer_id
         WHERE o.order_id = ?`
      )
      .get(orderId);

    db.exec('COMMIT;');
    return { duplicate: false, order: hydrateOrder(created) };
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export function getOrderById(db, orderId) {
  const row = db
    .prepare(
      `SELECT o.*, c.name AS customer_name, c.mobile AS customer_mobile,
              c.address AS customer_address, c.area AS customer_area, c.city AS customer_city
       FROM orders o
       JOIN customers c ON c.id = o.customer_id
       WHERE o.order_id = ?`
    )
    .get(orderId);
  return row ? hydrateOrder(row) : null;
}

export function updateOrderStatus(db, orderId, nextStatus, extras = {}) {
  if (!ALLOWED_ORDER_STATUSES.includes(nextStatus)) {
    throw new Error(`Unsupported status: ${nextStatus}`);
  }
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE;');
  try {
    const existing = getOrderById(db, orderId);
    if (!existing) {
      db.exec('ROLLBACK;');
      return { found: false, alreadyProcessed: false, order: null };
    }

    // Prevent duplicate transitions to the same status or accepting/rejecting an already decided order
    if (existing.orderStatus === nextStatus) {
      db.exec('COMMIT;');
      return { found: true, alreadyProcessed: true, order: existing };
    }
    if (
      (nextStatus === 'ACCEPTED' || nextStatus === 'REJECTED') &&
      existing.orderStatus !== 'PENDING'
    ) {
      db.exec('COMMIT;');
      return { found: true, alreadyProcessed: true, order: existing };
    }

    const acceptedAt = nextStatus === 'ACCEPTED' ? now : existing.acceptedAt;
    const rejectedAt = nextStatus === 'REJECTED' ? now : existing.rejectedAt;
    const rejectionReason =
      extras.rejectionReason !== undefined ? extras.rejectionReason : existing.rejectionReason;
    const estimatedTime =
      extras.estimatedTime !== undefined ? extras.estimatedTime : existing.estimatedTime;

    db.prepare(
      `UPDATE orders
       SET order_status = ?, rejection_reason = ?, estimated_time = ?,
           accepted_at = ?, rejected_at = ?, updated_at = ?
       WHERE order_id = ?`
    ).run(
      nextStatus,
      rejectionReason || '',
      estimatedTime || '',
      acceptedAt || null,
      rejectedAt || null,
      now,
      orderId
    );

    const updated = getOrderById(db, orderId);
    db.exec('COMMIT;');
    return { found: true, alreadyProcessed: false, order: updated };
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export function logWhatsAppNotification(db, entry) {
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO whatsapp_notifications (
        order_id, recipient_number, message_type, wa_message_id,
        delivery_status, error_detail, payload_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      entry.orderId,
      entry.recipientNumber,
      entry.messageType,
      entry.waMessageId || null,
      entry.deliveryStatus || 'QUEUED',
      entry.errorDetail || null,
      entry.payloadJson ? JSON.stringify(entry.payloadJson) : null,
      now,
      now
    );
  return Number(result.lastInsertRowid);
}

export function updateWhatsAppNotificationStatus(db, waMessageId, deliveryStatus, errorDetail = null) {
  if (!waMessageId) return;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE whatsapp_notifications
     SET delivery_status = ?, error_detail = COALESCE(?, error_detail), updated_at = ?
     WHERE wa_message_id = ?`
  ).run(deliveryStatus.toUpperCase(), errorDetail, now, waMessageId);
}

export function getNotificationsForOrder(db, orderId) {
  return db
    .prepare(
      `SELECT id, order_id, recipient_number, message_type, wa_message_id,
              delivery_status, error_detail, created_at, updated_at
       FROM whatsapp_notifications
       WHERE order_id = ?
       ORDER BY id ASC`
    )
    .all(orderId);
}

function hydrateOrder(row) {
  return {
    id: row.id,
    orderId: row.order_id,
    customerId: row.customer_id,
    customer: {
      name: row.customer_name,
      mobile: row.customer_mobile,
      address: row.customer_address,
      area: row.customer_area,
      city: row.customer_city,
    },
    items: JSON.parse(row.items_json),
    subtotal: row.subtotal,
    deliveryCharge: row.delivery_charge,
    total: row.total,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    instructions: row.instructions || '',
    rejectionReason: row.rejection_reason || '',
    estimatedTime: row.estimated_time || '',
    createdAt: row.created_at,
    acceptedAt: row.accepted_at,
    rejectedAt: row.rejected_at,
    updatedAt: row.updated_at,
  };
}
