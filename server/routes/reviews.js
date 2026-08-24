const express = require('express');
const { z } = require('zod');
const { get, run } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const reviewSchema = z.object({
  vendor_id: z.number().int(),
  order_id: z.number().int().optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional(),
});

router.post('/', requireAuth, requireRole('CUSTOMER'), (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;

  const vendor = get("SELECT id FROM vendor_profiles WHERE id = ? AND status = 'APPROVED'", [d.vendor_id]);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

  if (d.order_id) {
    const order = get('SELECT * FROM orders WHERE id = ? AND customer_id = ? AND vendor_id = ?', [d.order_id, req.user.id, d.vendor_id]);
    if (!order) return res.status(400).json({ error: 'Order does not belong to you / this vendor' });
  }

  const result = run(
    'INSERT INTO reviews (customer_id, vendor_id, order_id, rating, comment) VALUES (?,?,?,?,?)',
    [req.user.id, d.vendor_id, d.order_id ?? null, d.rating, d.comment ?? null]
  );
  res.status(201).json({ review: get('SELECT * FROM reviews WHERE id = ?', [result.lastInsertRowid]) });
});

module.exports = router;
