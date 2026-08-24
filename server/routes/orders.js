const express = require('express');
const { z } = require('zod');
const { all, get, run, transaction } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { lerp } = require('../utils/geo');

const router = express.Router();
router.use(requireAuth);

function computeLiveAgentPosition(order) {
  if (order.status !== 'OUT_FOR_DELIVERY' || !order.out_for_delivery_at) return null;
  if (order.agent_lat == null || order.lat == null) return null;
  const startedAt = new Date(order.out_for_delivery_at).getTime();
  const durationMs = (order.eta_minutes || 25) * 60 * 1000;
  const elapsed = Date.now() - startedAt;
  const t = Math.max(0, Math.min(1, elapsed / durationMs));
  const pos = lerp(order.agent_lat, order.agent_lng, order.lat, order.lng, t);
  return { ...pos, progress: Math.round(t * 100) };
}

function decorateOrder(order) {
  const items = all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
  const events = all('SELECT * FROM order_tracking_events WHERE order_id = ? ORDER BY created_at ASC', [order.id]);
  const vendor = get('SELECT id, business_name, city, address, lat, lng, avatar_color FROM vendor_profiles WHERE id = ?', [order.vendor_id]);
  const live = computeLiveAgentPosition(order);
  return { ...order, items, events, vendor, live_agent_position: live };
}

// ---- Create order (customers only) ----
const orderSchema = z.object({
  vendor_id: z.number().int(),
  items: z
    .array(
      z.object({
        product_id: z.number().int(),
        qty: z.number().int().positive().default(1),
      })
    )
    .min(1),
  delivery_address: z.string().min(3),
  lat: z.number(),
  lng: z.number(),
});

router.post('/', requireRole('CUSTOMER'), (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;

  const vendor = get("SELECT * FROM vendor_profiles WHERE id = ? AND status = 'APPROVED'", [d.vendor_id]);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found or not approved' });

  const items = d.items.map((i) => {
    const product = get('SELECT * FROM products WHERE id = ? AND vendor_id = ?', [i.product_id, d.vendor_id]);
    if (!product) throw new Error(`Product ${i.product_id} not found for this vendor`);
    if (!product.in_stock) throw new Error(`${product.name} is currently out of stock`);
    return { product, qty: i.qty };
  });

  const total = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);

  const orderId = transaction(() => {
    const result = run(
      `INSERT INTO orders (customer_id, vendor_id, order_type, total_amount, payment_status, status, delivery_address, lat, lng)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [req.user.id, d.vendor_id, 'PRODUCT', total, 'PAID', 'PLACED', d.delivery_address, d.lat, d.lng]
    );
    const id = result.lastInsertRowid;
    for (const i of items) {
      run(
        'INSERT INTO order_items (order_id, product_id, name_snapshot, price_snapshot, qty) VALUES (?,?,?,?,?)',
        [id, i.product.id, i.product.name, i.product.price, i.qty]
      );
    }
    run('INSERT INTO order_tracking_events (order_id, status, note) VALUES (?,?,?)', [
      id,
      'PLACED',
      'Order placed and payment confirmed (mock gateway, test mode).',
    ]);
    return id;
  });

  res.status(201).json({ order: decorateOrder(get('SELECT * FROM orders WHERE id = ?', [orderId])) });
});

// ---- My orders ----
router.get('/', (req, res) => {
  let orders;
  if (req.user.role === 'CUSTOMER') {
    orders = all('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC', [req.user.id]);
  } else if (req.user.role === 'ADMIN') {
    orders = all('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200');
  } else {
    return res.status(403).json({ error: 'Use /api/vendor/orders for vendor order lists' });
  }
  res.json({ orders: orders.map(decorateOrder) });
});

router.get('/:id', (req, res) => {
  const order = get('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  if (req.user.role === 'CUSTOMER' && order.customer_id !== req.user.id) {
    return res.status(403).json({ error: 'Not your order' });
  }
  if (req.user.role === 'VENDOR') {
    const vendor = get('SELECT id FROM vendor_profiles WHERE user_id = ?', [req.user.id]);
    if (!vendor || vendor.id !== order.vendor_id) return res.status(403).json({ error: 'Not your order' });
  }

  res.json({ order: decorateOrder(order) });
});

module.exports = router;
