const { get } = require('../db');

// Attaches req.vendor = vendor_profiles row for the logged-in vendor user.
function attachVendorProfile(req, res, next) {
  if (!req.user || req.user.role !== 'VENDOR') {
    return res.status(403).json({ error: 'Vendor account required' });
  }
  const vendor = get('SELECT * FROM vendor_profiles WHERE user_id = ?', [req.user.id]);
  if (!vendor) return res.status(404).json({ error: 'Vendor profile not found' });
  req.vendor = vendor;
  next();
}

module.exports = { attachVendorProfile };
