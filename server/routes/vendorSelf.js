const express = require('express');
const { z } = require('zod');
const { all, get, run } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { attachVendorProfile } = require('../middleware/vendor');

const router = express.Router();
router.use(requireAuth, requireRole('VENDOR'), attachVendorProfile);

// ---- Profile ----
router.get('/profile', (req, res) => res.json({ vendor: req.vendor }));

const profileSchema = z.object({
  business_name: z.string().min(2).optional(),
  description: z.string().optional(),
  address: z.string().min(3).optional(),
  city: z.string().min(2).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  gst_number: z.string().optional(),
  service_radius_km: z.number().optional(),
});

router.put('/profile', (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const fields = parsed.data;
  const keys = Object.keys(fields);
  if (keys.length === 0) return res.json({ vendor: req.vendor });
  const setClause = keys.map((k) => `${k} = ?`).join(', ');
  run(`UPDATE vendor_profiles SET ${setClause} WHERE id = ?`, [...keys.map((k) => fields[k]), req.vendor.id]);
  const vendor = get('SELECT * FROM vendor_profiles WHERE id = ?', [req.vendor.id]);
  res.json({ vendor });
});

// ---- Products ----
router.get('/products', (req, res) => {
  res.json({ products: all('SELECT * FROM products WHERE vendor_id = ? ORDER BY created_at DESC', [req.vendor.id]) });
});

const productSchema = z.object({
  name: z.string().min(2),
  type: z.enum(['CAN', 'BOTTLE', 'CASE']).default('CAN'),
  volume_liters: z.number().positive().optional(),
  price: z.number().positive(),
  deposit_amount: z.number().nonnegative().optional(),
  purity_tds_output: z.number().optional(),
  source_type: z.string().optional(),
  description: z.string().optional(),
  in_stock: z.boolean().optional(),
});

router.post('/products', (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;
  const result = run(
    `INSERT INTO products (vendor_id, name, type, volume_liters, price, deposit_amount, purity_tds_output, source_type, description, in_stock)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [req.vendor.id, d.name, d.type, d.volume_liters ?? null, d.price, d.deposit_amount ?? null, d.purity_tds_output ?? null, d.source_type ?? null, d.description ?? null, d.in_stock === false ? 0 : 1]
  );
  res.status(201).json({ product: get('SELECT * FROM products WHERE id = ?', [result.lastInsertRowid]) });
});

router.put('/products/:id', (req, res) => {
  const existing = get('SELECT * FROM products WHERE id = ? AND vendor_id = ?', [req.params.id, req.vendor.id]);
  if (!existing) return res.status(404).json({ error: 'Product not found' });
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const fields = parsed.data;
  const keys = Object.keys(fields);
  if (keys.length) {
    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const vals = keys.map((k) => (typeof fields[k] === 'boolean' ? (fields[k] ? 1 : 0) : fields[k]));
    run(`UPDATE products SET ${setClause} WHERE id = ?`, [...vals, existing.id]);
  }
  res.json({ product: get('SELECT * FROM products WHERE id = ?', [existing.id]) });
});

router.delete('/products/:id', (req, res) => {
  const existing = get('SELECT * FROM products WHERE id = ? AND vendor_id = ?', [req.params.id, req.vendor.id]);
  if (!existing) return res.status(404).json({ error: 'Product not found' });
  run('DELETE FROM products WHERE id = ?', [existing.id]);
  res.json({ ok: true });
});

// ---- Subscription plans ----
router.get('/plans', (req, res) => {
  res.json({ plans: all('SELECT * FROM subscription_plans WHERE vendor_id = ? ORDER BY created_at DESC', [req.vendor.id]) });
});

const planSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.number().positive(),
  billing_cycle: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']).default('MONTHLY'),
  liters_per_delivery: z.number().optional(),
  deliveries_per_cycle: z.number().int().optional(),
  active: z.boolean().optional(),
});

router.post('/plans', (req, res) => {
  const parsed = planSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;
  const result = run(
    `INSERT INTO subscription_plans (vendor_id, name, description, price, billing_cycle, liters_per_delivery, deliveries_per_cycle, active)
     VALUES (?,?,?,?,?,?,?,?)`,
    [req.vendor.id, d.name, d.description ?? null, d.price, d.billing_cycle, d.liters_per_delivery ?? null, d.deliveries_per_cycle ?? null, d.active === false ? 0 : 1]
  );
  res.status(201).json({ plan: get('SELECT * FROM subscription_plans WHERE id = ?', [result.lastInsertRowid]) });
});

router.put('/plans/:id', (req, res) => {
  const existing = get('SELECT * FROM subscription_plans WHERE id = ? AND vendor_id = ?', [req.params.id, req.vendor.id]);
  if (!existing) return res.status(404).json({ error: 'Plan not found' });
  const parsed = planSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const fields = parsed.data;
  const keys = Object.keys(fields);
  if (keys.length) {
    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const vals = keys.map((k) => (typeof fields[k] === 'boolean' ? (fields[k] ? 1 : 0) : fields[k]));
    run(`UPDATE subscription_plans SET ${setClause} WHERE id = ?`, [...vals, existing.id]);
  }
  res.json({ plan: get('SELECT * FROM subscription_plans WHERE id = ?', [existing.id]) });
});

router.delete('/plans/:id', (req, res) => {
  const existing = get('SELECT * FROM subscription_plans WHERE id = ? AND vendor_id = ?', [req.params.id, req.vendor.id]);
  if (!existing) return res.status(404).json({ error: 'Plan not found' });
  run('DELETE FROM subscription_plans WHERE id = ?', [existing.id]);
  res.json({ ok: true });
});

// ---- Purity readings ----
router.get('/purity', (req, res) => {
  res.json({ readings: all('SELECT * FROM purity_readings WHERE vendor_id = ? ORDER BY recorded_at DESC LIMIT 100', [req.vendor.id]) });
});

const puritySchema = z.object({
  product_id: z.number().int().optional(),
  tds_ppm: z.number().nonnegative(),
  ph_level: z.number().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
});

router.post('/purity', (req, res) => {
  const parsed = puritySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;
  const result = run(
    `INSERT INTO purity_readings (vendor_id, product_id, tds_ppm, ph_level, source, notes) VALUES (?,?,?,?,?,?)`,
    [req.vendor.id, d.product_id ?? null, d.tds_ppm, d.ph_level ?? null, d.source ?? null, d.notes ?? null]
  );
  res.status(201).json({ reading: get('SELECT * FROM purity_readings WHERE id = ?', [result.lastInsertRowid]) });
});

// ---- Orders (incoming) ----
router.get('/orders', (req, res) => {
  const { status } = req.query;
  let orders = all(
    `SELECT orders.*, users.name as customer_name, users.phone as customer_phone
     FROM orders JOIN users ON users.id = orders.customer_id
     WHERE orders.vendor_id = ? ORDER BY orders.created_at DESC`,
    [req.vendor.id]
  );
  if (status) orders = orders.filter((o) => o.status === status);
  const withItems = orders.map((o) => ({
    ...o,
    items: all('SELECT * FROM order_items WHERE order_id = ?', [o.id]),
  }));
  res.json({ orders: withItems });
});

const VALID_TRANSITIONS = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

router.put('/orders/:id/status', (req, res) => {
  const order = get('SELECT * FROM orders WHERE id = ? AND vendor_id = ?', [req.params.id, req.vendor.id]);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const { status, note, eta_minutes } = req.body;
  if (!VALID_TRANSITIONS[order.status]?.includes(status)) {
    return res.status(400).json({ error: `Cannot move order from ${order.status} to ${status}` });
  }

  const updates = { status, updated_at: new Date().toISOString() };
  if (status === 'OUT_FOR_DELIVERY') {
    updates.out_for_delivery_at = new Date().toISOString();
    updates.agent_lat = req.vendor.lat;
    updates.agent_lng = req.vendor.lng;
    updates.eta_minutes = eta_minutes || 25;
  }
  if (status === 'DELIVERED') {
    updates.delivered_at = new Date().toISOString();
    updates.agent_lat = order.lat;
    updates.agent_lng = order.lng;
  }

  const keys = Object.keys(updates);
  run(`UPDATE orders SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => updates[k]), order.id]);
  run('INSERT INTO order_tracking_events (order_id, status, note, agent_lat, agent_lng) VALUES (?,?,?,?,?)', [
    order.id,
    status,
    note || null,
    updates.agent_lat ?? order.agent_lat ?? null,
    updates.agent_lng ?? order.agent_lng ?? null,
  ]);

  res.json({ order: get('SELECT * FROM orders WHERE id = ?', [order.id]) });
});

// ---- Reviews & replies ----
router.get('/reviews', (req, res) => {
  const reviews = all(
    `SELECT reviews.*, users.name as customer_name FROM reviews
     JOIN users ON users.id = reviews.customer_id
     WHERE reviews.vendor_id = ? ORDER BY reviews.created_at DESC`,
    [req.vendor.id]
  );
  res.json({ reviews });
});

router.put('/reviews/:id/reply', (req, res) => {
  const review = get('SELECT * FROM reviews WHERE id = ? AND vendor_id = ?', [req.params.id, req.vendor.id]);
  if (!review) return res.status(404).json({ error: 'Review not found' });
  const { reply } = req.body;
  if (!reply || !reply.trim()) return res.status(400).json({ error: 'Reply text is required' });
  run('UPDATE reviews SET vendor_reply = ? WHERE id = ?', [reply.trim(), review.id]);
  res.json({ review: get('SELECT * FROM reviews WHERE id = ?', [review.id]) });
});

// ---- Stats ----
router.get('/stats', (req, res) => {
  const orderCount = get('SELECT COUNT(*) as c FROM orders WHERE vendor_id = ?', [req.vendor.id]);
  const revenue = get("SELECT SUM(total_amount) as s FROM orders WHERE vendor_id = ? AND payment_status = 'PAID'", [req.vendor.id]);
  const activeSubscriptions = get("SELECT COUNT(*) as c FROM subscriptions WHERE vendor_id = ? AND status = 'ACTIVE'", [req.vendor.id]);
  const avgRating = get('SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE vendor_id = ?', [req.vendor.id]);
  const pendingOrders = get("SELECT COUNT(*) as c FROM orders WHERE vendor_id = ? AND status IN ('PLACED','CONFIRMED','OUT_FOR_DELIVERY')", [req.vendor.id]);

  res.json({
    order_count: orderCount.c,
    revenue: revenue.s || 0,
    active_subscriptions: activeSubscriptions.c,
    avg_rating: avgRating.avg_rating ? Math.round(avgRating.avg_rating * 10) / 10 : null,
    review_count: avgRating.review_count,
    pending_orders: pendingOrders.c,
  });
});

module.exports = router;
