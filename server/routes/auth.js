const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { get, run, transaction } = require('../db');
const { signToken } = require('../utils/jwt');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const customerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().min(6).optional(),
});

router.post('/register/customer', (req, res) => {
  const parsed = customerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const { name, email, password, phone } = parsed.data;

  const existing = get('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists' });

  const hash = bcrypt.hashSync(password, 10);
  const result = run(
    'INSERT INTO users (role, name, email, phone, password_hash) VALUES (?,?,?,?,?)',
    ['CUSTOMER', name, email.toLowerCase(), phone || null, hash]
  );
  const user = get('SELECT id, role, name, email, phone FROM users WHERE id = ?', [result.lastInsertRowid]);
  const token = signToken({ id: user.id, role: user.role });
  res.status(201).json({ token, user });
});

const vendorSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().min(6).optional(),
  business_name: z.string().min(2),
  description: z.string().optional(),
  address: z.string().min(3),
  city: z.string().min(2),
  lat: z.number(),
  lng: z.number(),
  gst_number: z.string().optional(),
});

router.post('/register/vendor', (req, res) => {
  const parsed = vendorSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;

  const existing = get('SELECT id FROM users WHERE email = ?', [d.email.toLowerCase()]);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists' });

  const hash = bcrypt.hashSync(d.password, 10);

  const result = transaction(() => {
    const userResult = run(
      'INSERT INTO users (role, name, email, phone, password_hash) VALUES (?,?,?,?,?)',
      ['VENDOR', d.name, d.email.toLowerCase(), d.phone || null, hash]
    );
    const userId = userResult.lastInsertRowid;
    const colors = ['#0ea5e9', '#0d9488', '#6366f1', '#f59e0b', '#ec4899', '#22c55e'];
    const avatar = colors[Math.floor(Math.random() * colors.length)];
    run(
      `INSERT INTO vendor_profiles (user_id, business_name, description, address, city, lat, lng, gst_number, avatar_color, status)
       VALUES (?,?,?,?,?,?,?,?,?, 'PENDING')`,
      [userId, d.business_name, d.description || null, d.address, d.city, d.lat, d.lng, d.gst_number || null, avatar]
    );
    return userId;
  });

  const user = get('SELECT id, role, name, email, phone FROM users WHERE id = ?', [result]);
  const vendor = get('SELECT * FROM vendor_profiles WHERE user_id = ?', [result]);
  const token = signToken({ id: user.id, role: user.role });
  res.status(201).json({
    token,
    user,
    vendor,
    message: 'Vendor account created. Your tie-up request is pending admin approval before you appear publicly.',
  });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Email and password are required' });
  const { email, password } = parsed.data;

  const user = get('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken({ id: user.id, role: user.role });
  const safeUser = { id: user.id, role: user.role, name: user.name, email: user.email, phone: user.phone };
  let vendor = null;
  if (user.role === 'VENDOR') {
    vendor = get('SELECT * FROM vendor_profiles WHERE user_id = ?', [user.id]);
  }
  res.json({ token, user: safeUser, vendor });
});

router.get('/me', requireAuth, (req, res) => {
  let vendor = null;
  if (req.user.role === 'VENDOR') {
    vendor = get('SELECT * FROM vendor_profiles WHERE user_id = ?', [req.user.id]);
  }
  res.json({ user: req.user, vendor });
});

module.exports = router;
