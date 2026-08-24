const express = require('express');
const { all, get } = require('../db');
const { distanceKm } = require('../utils/geo');

const router = express.Router();

function vendorSummary(v) {
  const avg = get(
    'SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE vendor_id = ?',
    [v.id]
  );
  const latestPurity = get(
    'SELECT tds_ppm, ph_level, recorded_at FROM purity_readings WHERE vendor_id = ? ORDER BY recorded_at DESC LIMIT 1',
    [v.id]
  );
  const productCount = get('SELECT COUNT(*) as c FROM products WHERE vendor_id = ? AND in_stock = 1', [v.id]);
  const planCount = get('SELECT COUNT(*) as c FROM subscription_plans WHERE vendor_id = ? AND active = 1', [v.id]);
  return {
    ...v,
    avg_rating: avg.avg_rating ? Math.round(avg.avg_rating * 10) / 10 : null,
    review_count: avg.review_count,
    latest_purity: latestPurity || null,
    product_count: productCount.c,
    plan_count: planCount.c,
  };
}

// GET /api/vendors?lat=&lng=&radius=&city=&search=&sort=distance|rating
router.get('/', (req, res) => {
  const { lat, lng, radius, city, search, sort } = req.query;
  let vendors = all("SELECT * FROM vendor_profiles WHERE status = 'APPROVED'");

  if (city) {
    vendors = vendors.filter((v) => (v.city || '').toLowerCase().includes(String(city).toLowerCase()));
  }
  if (search) {
    const s = String(search).toLowerCase();
    vendors = vendors.filter(
      (v) =>
        v.business_name.toLowerCase().includes(s) ||
        (v.description || '').toLowerCase().includes(s)
    );
  }

  vendors = vendors.map(vendorSummary);

  const userLat = lat !== undefined ? parseFloat(lat) : null;
  const userLng = lng !== undefined ? parseFloat(lng) : null;
  if (userLat !== null && userLng !== null && !Number.isNaN(userLat) && !Number.isNaN(userLng)) {
    vendors = vendors.map((v) => ({
      ...v,
      distance_km:
        v.lat != null && v.lng != null
          ? Math.round(distanceKm(userLat, userLng, v.lat, v.lng) * 10) / 10
          : null,
    }));
    const maxRadius = radius ? parseFloat(radius) : null;
    if (maxRadius) {
      vendors = vendors.filter((v) => v.distance_km !== null && v.distance_km <= maxRadius);
    }
  }

  if (sort === 'rating') {
    vendors.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
  } else if (vendors.some((v) => v.distance_km !== undefined && v.distance_km !== null)) {
    vendors.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999));
  } else {
    vendors.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
  }

  res.json({ vendors });
});

router.get('/:id', (req, res) => {
  const vendor = get("SELECT * FROM vendor_profiles WHERE id = ? AND status = 'APPROVED'", [req.params.id]);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

  const products = all('SELECT * FROM products WHERE vendor_id = ? AND in_stock = 1 ORDER BY price ASC', [vendor.id]);
  const plans = all('SELECT * FROM subscription_plans WHERE vendor_id = ? AND active = 1 ORDER BY price ASC', [vendor.id]);
  const purity = all(
    'SELECT * FROM purity_readings WHERE vendor_id = ? ORDER BY recorded_at DESC LIMIT 10',
    [vendor.id]
  );
  const reviews = all(
    `SELECT reviews.*, users.name as customer_name FROM reviews
     JOIN users ON users.id = reviews.customer_id
     WHERE reviews.vendor_id = ? ORDER BY reviews.created_at DESC LIMIT 25`,
    [vendor.id]
  );
  const avg = get('SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE vendor_id = ?', [vendor.id]);

  res.json({
    vendor: {
      ...vendor,
      avg_rating: avg.avg_rating ? Math.round(avg.avg_rating * 10) / 10 : null,
      review_count: avg.review_count,
    },
    products,
    plans,
    purity,
    reviews,
  });
});

module.exports = router;
