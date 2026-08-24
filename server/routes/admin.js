const express = require('express');
const { all, get, run } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth, requireRole('ADMIN'));

router.get('/vendors', (req, res) => {
  const { status } = req.query;
  let vendors = all(
    `SELECT vendor_profiles.*, users.email as owner_email, users.phone as owner_phone
     FROM vendor_profiles JOIN users ON users.id = vendor_profiles.user_id
     ORDER BY vendor_profiles.created_at DESC`
  );
  if (status) vendors = vendors.filter((v) => v.status === status);
  res.json({ vendors });
});

router.put('/vendors/:id/approve', (req, res) => {
  const vendor = get('SELECT * FROM vendor_profiles WHERE id = ?', [req.params.id]);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
  run("UPDATE vendor_profiles SET status = 'APPROVED', rejection_reason = NULL WHERE id = ?", [vendor.id]);
  res.json({ vendor: get('SELECT * FROM vendor_profiles WHERE id = ?', [vendor.id]) });
});

router.put('/vendors/:id/reject', (req, res) => {
  const vendor = get('SELECT * FROM vendor_profiles WHERE id = ?', [req.params.id]);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
  const { reason } = req.body;
  run("UPDATE vendor_profiles SET status = 'REJECTED', rejection_reason = ? WHERE id = ?", [reason || 'Did not meet platform criteria', vendor.id]);
  res.json({ vendor: get('SELECT * FROM vendor_profiles WHERE id = ?', [vendor.id]) });
});

router.put('/vendors/:id/suspend', (req, res) => {
  const vendor = get('SELECT * FROM vendor_profiles WHERE id = ?', [req.params.id]);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
  run("UPDATE vendor_profiles SET status = 'SUSPENDED' WHERE id = ?", [vendor.id]);
  res.json({ vendor: get('SELECT * FROM vendor_profiles WHERE id = ?', [vendor.id]) });
});

router.get('/users', (req, res) => {
  const { role } = req.query;
  let users = all('SELECT id, role, name, email, phone, created_at FROM users ORDER BY created_at DESC');
  if (role) users = users.filter((u) => u.role === role);
  res.json({ users });
});

router.get('/orders', (req, res) => {
  const orders = all(
    `SELECT orders.*, users.name as customer_name, vendor_profiles.business_name as vendor_name
     FROM orders
     JOIN users ON users.id = orders.customer_id
     JOIN vendor_profiles ON vendor_profiles.id = orders.vendor_id
     ORDER BY orders.created_at DESC LIMIT 300`
  );
  res.json({ orders });
});

router.get('/stats', (req, res) => {
  const vendorCounts = all('SELECT status, COUNT(*) as c FROM vendor_profiles GROUP BY status');
  const customerCount = get("SELECT COUNT(*) as c FROM users WHERE role = 'CUSTOMER'");
  const orderCount = get('SELECT COUNT(*) as c FROM orders');
  const gmv = get("SELECT SUM(total_amount) as s FROM orders WHERE payment_status = 'PAID'");
  const activeSubscriptions = get("SELECT COUNT(*) as c FROM subscriptions WHERE status = 'ACTIVE'");
  const avgPlatformRating = get('SELECT AVG(rating) as r FROM reviews');

  res.json({
    vendors_by_status: Object.fromEntries(vendorCounts.map((v) => [v.status, v.c])),
    customer_count: customerCount.c,
    order_count: orderCount.c,
    gmv: gmv.s || 0,
    active_subscriptions: activeSubscriptions.c,
    avg_platform_rating: avgPlatformRating.r ? Math.round(avgPlatformRating.r * 10) / 10 : null,
  });
});

module.exports = router;
