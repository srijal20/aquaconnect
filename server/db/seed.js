/**
 * Seed script — populates AquaConnect with realistic placeholder data
 * centered on Pune, Maharashtra so the "nearby vendors" / map features
 * have something meaningful to show. Safe to re-run: it wipes and
 * recreates all rows.
 */
const bcrypt = require('bcryptjs');
const { db, run, get, transaction } = require('./index');

function wipe() {
  const tables = [
    'order_tracking_events',
    'order_items',
    'orders',
    'subscriptions',
    'reviews',
    'purity_readings',
    'subscription_plans',
    'products',
    'vendor_profiles',
    'users',
  ];
  for (const t of tables) db.exec(`DELETE FROM ${t}`);
  for (const t of tables) db.exec(`DELETE FROM sqlite_sequence WHERE name='${t}'`);
}

function hash(pw) {
  return bcrypt.hashSync(pw, 10);
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function hoursAgo(n) {
  const d = new Date();
  d.setHours(d.getHours() - n);
  return d.toISOString();
}

function minutesAgo(n) {
  const d = new Date();
  d.setMinutes(d.getMinutes() - n);
  return d.toISOString();
}

const PUNE_CENTER = { lat: 18.5204, lng: 73.8567 };

const VENDOR_SEED = [
  {
    business_name: 'Bhosale Pure Water Suppliers',
    owner: 'Sanjay Bhosale',
    email: 'sanjay@bhosalewater.in',
    description: 'Family-run packaged drinking water plant serving Kothrud for 12 years. Same-day can delivery, empty jar pickup.',
    address: 'Shop 4, Paud Road, Kothrud',
    city: 'Pune',
    lat: 18.5074,
    lng: 73.8077,
    gst: '27ABCDE1234F1Z5',
    status: 'APPROVED',
  },
  {
    business_name: 'Crystal Drop Water Plant',
    owner: 'Neha Kulkarni',
    email: 'neha@crystaldropwater.in',
    description: 'RO + UV purified water plant with in-house lab testing on every batch. Cans, bottles and bulk supply for offices.',
    address: 'Baner Road, near Balewadi High Street',
    city: 'Pune',
    lat: 18.5590,
    lng: 73.7868,
    gst: '27PQRSX9988K1Z2',
    status: 'APPROVED',
  },
  {
    business_name: 'PureWave Water Distributors',
    owner: 'Arvind Menon',
    email: 'arvind@purewavewater.in',
    description: 'Distributor for multiple mineral & RO water brands with real-time TDS monitoring on every batch sold.',
    address: 'Viman Nagar Main Road',
    city: 'Pune',
    lat: 18.5679,
    lng: 73.9143,
    gst: '27LMNOP4455L1Z9',
    status: 'APPROVED',
  },
  {
    business_name: 'AquaShield Can Delivery',
    owner: 'Farida Sheikh',
    email: 'farida@aquashieldwater.in',
    description: 'Affordable daily & monthly can subscription delivery across Hadapsar and Magarpatta.',
    address: 'Amanora Chowk, Hadapsar',
    city: 'Pune',
    lat: 18.5089,
    lng: 73.9260,
    gst: '27ZXCVB7766M1Z4',
    status: 'APPROVED',
  },
  {
    business_name: 'NirmalJal Water Suppliers',
    owner: 'Devendra Patil',
    email: 'devendra@nirmaljal.in',
    description: 'Budget-friendly RO purified water cans with doorstep delivery and same-day refills.',
    address: 'Kharadi Bypass Road',
    city: 'Pune',
    lat: 18.5515,
    lng: 73.9430,
    gst: '27QAZWS3322N1Z7',
    status: 'APPROVED',
  },
  {
    business_name: 'BlueDrop Mineral Water',
    owner: 'Ritu Chawla',
    email: 'ritu@bluedropwater.in',
    description: 'Premium natural mineral water — cans, bottles and event/party bulk orders with smart TDS reporting.',
    address: 'Wakad-Hinjawadi Road',
    city: 'Pune',
    lat: 18.5975,
    lng: 73.7625,
    gst: '27EDCVFR2211O1Z3',
    status: 'APPROVED',
  },
  {
    business_name: 'HydroFresh Water Point',
    owner: 'Imran Qureshi',
    email: 'imran@hydrofreshwater.in',
    description: 'New entrant applying for tie-up — awaiting AquaConnect verification before going live.',
    address: 'Aundh-Bremen Chowk',
    city: 'Pune',
    lat: 18.5643,
    lng: 73.8077,
    gst: '27TYUIOP1199P1Z6',
    status: 'PENDING',
  },
  {
    business_name: 'CheapoJal Water Traders',
    owner: 'Manoj Yadav',
    email: 'manoj@cheapojal.in',
    description: 'Unverified reseller — did not pass AquaConnect quality & documentation checks.',
    address: 'Old Sangvi Road',
    city: 'Pune',
    lat: 18.5822,
    lng: 73.8082,
    gst: null,
    status: 'REJECTED',
    rejection_reason: 'Could not provide valid FSSAI/water quality certification or business registration documents.',
  },
];

const PRODUCT_TEMPLATES = [
  { name: '20L Water Can (Bubble Top)', type: 'CAN', volume_liters: 20, price: 60, deposit_amount: 150, purity_tds_output: 40, source_type: 'RO + UV purified' },
  { name: '10L Water Can', type: 'CAN', volume_liters: 10, price: 35, deposit_amount: 100, purity_tds_output: 40, source_type: 'RO + UV purified' },
  { name: '5L Water Bottle (Handle Pack)', type: 'BOTTLE', volume_liters: 5, price: 45, deposit_amount: null, purity_tds_output: 45, source_type: 'RO purified' },
  { name: '1L Water Bottle', type: 'BOTTLE', volume_liters: 1, price: 20, deposit_amount: null, purity_tds_output: 45, source_type: 'RO purified' },
  { name: '1L Bottle Case (24 pack)', type: 'CASE', volume_liters: 24, price: 220, deposit_amount: null, purity_tds_output: 45, source_type: 'RO purified' },
  { name: '500ml Bottle Case (24 pack)', type: 'CASE', volume_liters: 12, price: 130, deposit_amount: null, purity_tds_output: 45, source_type: 'RO purified' },
];

const PLAN_TEMPLATES = [
  { name: 'Daily 20L Can Delivery', description: '1 x 20L can delivered every day, empty can picked up on next visit.', price: 1499, billing_cycle: 'MONTHLY', liters_per_delivery: 20, deliveries_per_cycle: 30 },
  { name: 'Weekly Family Pack', description: '2 x 20L cans delivered every week — ideal for a family of 4-5.', price: 899, billing_cycle: 'MONTHLY', liters_per_delivery: 20, deliveries_per_cycle: 8 },
  { name: 'Office Bulk Plan (Quarterly)', description: 'Scheduled bulk can delivery for offices, billed quarterly with priority support.', price: 4499, billing_cycle: 'QUARTERLY', liters_per_delivery: 20, deliveries_per_cycle: 60 },
];

const CUSTOMER_SEED = [
  { name: 'Priya Sharma', email: 'priya.sharma@gmail.com', phone: '9822011122', address: 'FC Road, Shivajinagar, Pune', lat: 18.5314, lng: 73.8446 },
  { name: 'Rohan Deshmukh', email: 'rohan.deshmukh@gmail.com', phone: '9822033344', address: 'Karve Nagar, Pune', lat: 18.4964, lng: 73.8154 },
  { name: 'Ayesha Khan', email: 'ayesha.khan@gmail.com', phone: '9822055566', address: 'Magarpatta City, Hadapsar, Pune', lat: 18.5158, lng: 73.9280 },
];

function seed() {
  wipe();

  // --- Admin ---
  const adminId = run(
    'INSERT INTO users (role, name, email, phone, password_hash) VALUES (?,?,?,?,?)',
    ['ADMIN', 'AquaConnect Admin', 'admin@aquaconnect.in', '9800000000', hash('Admin@123')]
  ).lastInsertRowid;

  // --- Vendors + users ---
  const vendorIds = {};
  for (const v of VENDOR_SEED) {
    const userId = run(
      'INSERT INTO users (role, name, email, phone, password_hash) VALUES (?,?,?,?,?)',
      ['VENDOR', v.owner, v.email, '98' + Math.floor(10000000 + Math.random() * 89999999), hash('Vendor@123')]
    ).lastInsertRowid;

    const colors = ['#0ea5e9', '#0d9488', '#6366f1', '#f59e0b', '#ec4899', '#22c55e', '#a855f7'];
    const color = colors[Object.keys(vendorIds).length % colors.length];

    const vendorId = run(
      `INSERT INTO vendor_profiles (user_id, business_name, description, address, city, lat, lng, status, gst_number, service_radius_km, avatar_color, rejection_reason, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        userId,
        v.business_name,
        v.description,
        v.address,
        v.city,
        v.lat,
        v.lng,
        v.status,
        v.gst,
        6 + Math.random() * 6,
        color,
        v.rejection_reason || null,
        daysAgo(20 + Math.floor(Math.random() * 200)),
      ]
    ).lastInsertRowid;

    vendorIds[v.business_name] = vendorId;

    if (v.status !== 'APPROVED') continue; // only approved vendors get catalog/history

    // Products: pick 4-5 templates with slight price jitter
    const chosen = [...PRODUCT_TEMPLATES].sort(() => Math.random() - 0.5).slice(0, 5);
    const productIds = [];
    for (const p of chosen) {
      const jitter = Math.round(p.price * (0.9 + Math.random() * 0.2));
      const id = run(
        `INSERT INTO products (vendor_id, name, type, volume_liters, price, deposit_amount, purity_tds_output, source_type, description, in_stock)
         VALUES (?,?,?,?,?,?,?,?,?,1)`,
        [vendorId, p.name, p.type, p.volume_liters, jitter, p.deposit_amount, p.purity_tds_output, p.source_type, `${p.source_type || ''} — sold by ${v.business_name}.`.trim()]
      ).lastInsertRowid;
      productIds.push({ id, price: jitter, name: p.name });
    }

    // Plans
    for (const pl of PLAN_TEMPLATES) {
      const jitter = Math.round(pl.price * (0.9 + Math.random() * 0.25));
      run(
        `INSERT INTO subscription_plans (vendor_id, name, description, price, billing_cycle, liters_per_delivery, deliveries_per_cycle, active)
         VALUES (?,?,?,?,?,?,?,1)`,
        [vendorId, pl.name, pl.description, jitter, pl.billing_cycle, pl.liters_per_delivery, pl.deliveries_per_cycle]
      );
    }

    // Purity readings — trend of last 6 readings, generally good (20-60 ppm TDS output)
    for (let i = 5; i >= 0; i--) {
      const base = 25 + Math.random() * 30;
      run(
        `INSERT INTO purity_readings (vendor_id, product_id, tds_ppm, ph_level, source, notes, recorded_at)
         VALUES (?,?,?,?,?,?,?)`,
        [
          vendorId,
          productIds[0]?.id || null,
          Math.round(base * 10) / 10,
          Math.round((7 + Math.random() * 0.8) * 10) / 10,
          'Lab test strip + digital TDS meter',
          i === 0 ? 'Latest routine quality check' : null,
          daysAgo(i * 12 + Math.floor(Math.random() * 3)),
        ]
      );
    }

    v._productIds = productIds;
  }

  // --- Customers ---
  const customerIds = CUSTOMER_SEED.map((c) => ({
    ...c,
    id: run('INSERT INTO users (role, name, email, phone, password_hash) VALUES (?,?,?,?,?)', [
      'CUSTOMER',
      c.name,
      c.email,
      c.phone,
      hash('Customer@123'),
    ]).lastInsertRowid,
  }));

  const approvedVendors = VENDOR_SEED.filter((v) => v.status === 'APPROVED');

  // --- Orders with a spread of statuses (including a live OUT_FOR_DELIVERY to demo tracking) ---
  const orderPlans = [
    { statusFlow: 'DELIVERED', daysAgoStart: 6 },
    { statusFlow: 'DELIVERED', daysAgoStart: 3 },
    { statusFlow: 'OUT_FOR_DELIVERY', daysAgoStart: 0 }, // live demo order
    { statusFlow: 'CONFIRMED', daysAgoStart: 0 },
    { statusFlow: 'PLACED', daysAgoStart: 0 },
    { statusFlow: 'CANCELLED', daysAgoStart: 4 },
  ];

  let orderCounter = 0;
  const createdOrders = [];
  for (const plan of orderPlans) {
    const customer = customerIds[orderCounter % customerIds.length];
    const vendorSeed = approvedVendors[orderCounter % approvedVendors.length];
    const vendorId = vendorIds[vendorSeed.business_name];
    const items = (vendorSeed._productIds || []).slice(0, 1 + (orderCounter % 2));
    const total = items.reduce((s, i) => s + i.price, 0) || 60;
    const createdAt = daysAgo(plan.daysAgoStart);

    const orderId = run(
      `INSERT INTO orders (customer_id, vendor_id, order_type, total_amount, payment_status, status, delivery_address, lat, lng, agent_lat, agent_lng, out_for_delivery_at, eta_minutes, delivered_at, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        customer.id,
        vendorId,
        'PRODUCT',
        total,
        plan.statusFlow === 'CANCELLED' ? 'REFUNDED' : 'PAID',
        plan.statusFlow,
        customer.address,
        customer.lat,
        customer.lng,
        plan.statusFlow === 'OUT_FOR_DELIVERY' || plan.statusFlow === 'DELIVERED' ? vendorSeed.lat : null,
        plan.statusFlow === 'OUT_FOR_DELIVERY' || plan.statusFlow === 'DELIVERED' ? vendorSeed.lng : null,
        plan.statusFlow === 'OUT_FOR_DELIVERY' ? minutesAgo(9) : null, // started ~9 min ago, eta 25 min -> ~36% progress
        25,
        plan.statusFlow === 'DELIVERED' ? createdAt : null,
        createdAt,
        createdAt,
      ]
    ).lastInsertRowid;

    for (const item of items) {
      run('INSERT INTO order_items (order_id, product_id, name_snapshot, price_snapshot, qty) VALUES (?,?,?,?,1)', [
        orderId,
        item.id,
        item.name,
        item.price,
      ]);
    }
    if (items.length === 0) {
      run('INSERT INTO order_items (order_id, product_id, name_snapshot, price_snapshot, qty) VALUES (?,?,?,?,1)', [
        orderId,
        null,
        '20L Water Can (Bubble Top)',
        total,
      ]);
    }

    const timeline = ['PLACED'];
    if (['CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(plan.statusFlow)) timeline.push('CONFIRMED');
    if (['OUT_FOR_DELIVERY', 'DELIVERED'].includes(plan.statusFlow)) timeline.push('OUT_FOR_DELIVERY');
    if (plan.statusFlow === 'DELIVERED') timeline.push('DELIVERED');
    if (plan.statusFlow === 'CANCELLED') timeline.push('CANCELLED');

    timeline.forEach((status, idx) => {
      run('INSERT INTO order_tracking_events (order_id, status, note, agent_lat, agent_lng, created_at) VALUES (?,?,?,?,?,?)', [
        orderId,
        status,
        {
          PLACED: 'Order placed and payment confirmed (mock gateway, test mode).',
          CONFIRMED: 'Vendor confirmed your order and is preparing it.',
          OUT_FOR_DELIVERY: 'Delivery agent has picked up your order.',
          DELIVERED: 'Delivered — thank you for choosing AquaConnect!',
          CANCELLED: 'Order was cancelled and refund initiated.',
        }[status],
        status === 'OUT_FOR_DELIVERY' || status === 'DELIVERED' ? vendorSeed.lat : null,
        status === 'OUT_FOR_DELIVERY' || status === 'DELIVERED' ? vendorSeed.lng : null,
        createdAt,
      ]);
    });

    createdOrders.push({ orderId, customer, vendorId, vendorSeed });
    orderCounter++;
  }

  // --- Subscriptions (2 active) ---
  for (let i = 0; i < 2; i++) {
    const customer = customerIds[i];
    const vendorSeed = approvedVendors[i];
    const vendorId = vendorIds[vendorSeed.business_name];
    const plan = get('SELECT * FROM subscription_plans WHERE vendor_id = ? LIMIT 1', [vendorId]);
    if (!plan) continue;
    run(
      `INSERT INTO subscriptions (customer_id, vendor_id, plan_id, status, delivery_address, lat, lng, start_date, next_delivery_date, created_at)
       VALUES (?,?,?, 'ACTIVE', ?,?,?,?,?,?)`,
      [customer.id, vendorId, plan.id, customer.address, customer.lat, customer.lng, daysAgo(20), daysAgo(-10), daysAgo(20)]
    );
  }

  // --- Reviews (feedback) for delivered orders + a few extra ---
  const reviewSamples = [
    { rating: 5, comment: 'Water tastes great and the TDS reading matched exactly what they published on the app.' },
    { rating: 4, comment: 'Delivery boy was on time and the can was sealed properly. Would like faster empty-can pickup next time.' },
    { rating: 5, comment: 'Been on their daily can subscription for 6 months, never missed a single delivery.' },
    { rating: 3, comment: 'Water quality is fine but customer support took a while to respond to my query.' },
    { rating: 5, comment: 'Transparent purity readings shown on the app — exactly why I chose this seller over the local guy.' },
  ];
  let rIdx = 0;
  for (const o of createdOrders) {
    if (o.vendorSeed === undefined) continue;
    if (Math.random() < 0.7) {
      const sample = reviewSamples[rIdx % reviewSamples.length];
      run('INSERT INTO reviews (customer_id, vendor_id, order_id, rating, comment, created_at) VALUES (?,?,?,?,?,?)', [
        o.customer.id,
        o.vendorId,
        o.orderId,
        sample.rating,
        sample.comment,
        daysAgo(Math.floor(Math.random() * 15)),
      ]);
      rIdx++;
    }
  }
  // A couple of extra standalone reviews per top vendors for richer ratings
  for (const vendorSeed of approvedVendors.slice(0, 4)) {
    const vendorId = vendorIds[vendorSeed.business_name];
    const customer = customerIds[Math.floor(Math.random() * customerIds.length)];
    const sample = reviewSamples[Math.floor(Math.random() * reviewSamples.length)];
    run('INSERT INTO reviews (customer_id, vendor_id, rating, comment, created_at) VALUES (?,?,?,?,?)', [
      customer.id,
      vendorId,
      sample.rating,
      sample.comment,
      daysAgo(Math.floor(Math.random() * 40)),
    ]);
  }

  console.log('Seed complete.');
  console.log('--------------------------------------------------');
  console.log('Admin login:      admin@aquaconnect.in / Admin@123');
  console.log('Vendor login:     sanjay@bhosalewater.in / Vendor@123  (any seeded vendor email works)');
  console.log('Customer login:   priya.sharma@gmail.com / Customer@123');
  console.log('Pending vendor (for admin approval demo): imran@hydrofreshwater.in');
  console.log('Rejected vendor (for admin demo):         manoj@cheapojal.in');
  console.log('--------------------------------------------------');
}

transaction(seed);
