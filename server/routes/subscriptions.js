const express = require('express');
const { z } = require('zod');
const { all, get, run } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

function nextDeliveryDate(cycle) {
  const d = new Date();
  if (cycle === 'YEARLY') d.setFullYear(d.getFullYear() + 1);
  else if (cycle === 'QUARTERLY') d.setMonth(d.getMonth() + 3);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString();
}

const subSchema = z.object({
  vendor_id: z.number().int(),
  plan_id: z.number().int(),
  delivery_address: z.string().min(3),
  lat: z.number(),
  lng: z.number(),
});

router.post('/', requireRole('CUSTOMER'), (req, res) => {
  const parsed = subSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;

  const plan = get('SELECT * FROM subscription_plans WHERE id = ? AND vendor_id = ? AND active = 1', [d.plan_id, d.vendor_id]);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });

  const result = run(
    `INSERT INTO subscriptions (customer_id, vendor_id, plan_id, status, delivery_address, lat, lng, next_delivery_date)
     VALUES (?,?,?, 'ACTIVE', ?,?,?,?)`,
    [req.user.id, d.vendor_id, d.plan_id, d.delivery_address, d.lat, d.lng, nextDeliveryDate(plan.billing_cycle)]
  );

  res.status(201).json({ subscription: get('SELECT * FROM subscriptions WHERE id = ?', [result.lastInsertRowid]) });
});

router.get('/', (req, res) => {
  let subs;
  if (req.user.role === 'CUSTOMER') {
    subs = all('SELECT * FROM subscriptions WHERE customer_id = ? ORDER BY created_at DESC', [req.user.id]);
  } else if (req.user.role === 'ADMIN') {
    subs = all('SELECT * FROM subscriptions ORDER BY created_at DESC LIMIT 200');
  } else {
    const vendor = get('SELECT id FROM vendor_profiles WHERE user_id = ?', [req.user.id]);
    subs = vendor ? all('SELECT * FROM subscriptions WHERE vendor_id = ? ORDER BY created_at DESC', [vendor.id]) : [];
  }

  const decorated = subs.map((s) => ({
    ...s,
    plan: get('SELECT * FROM subscription_plans WHERE id = ?', [s.plan_id]),
    vendor: get('SELECT id, business_name, city, avatar_color FROM vendor_profiles WHERE id = ?', [s.vendor_id]),
  }));
  res.json({ subscriptions: decorated });
});

router.put('/:id', requireRole('CUSTOMER'), (req, res) => {
  const sub = get('SELECT * FROM subscriptions WHERE id = ? AND customer_id = ?', [req.params.id, req.user.id]);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });
  const { status } = req.body;
  if (!['ACTIVE', 'PAUSED', 'CANCELLED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  run('UPDATE subscriptions SET status = ? WHERE id = ?', [status, sub.id]);
  res.json({ subscription: get('SELECT * FROM subscriptions WHERE id = ?', [sub.id]) });
});

module.exports = router;
