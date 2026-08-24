require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

require('./db'); // initializes schema on first import

const authRoutes = require('./routes/auth');
const vendorsRoutes = require('./routes/vendors');
const vendorSelfRoutes = require('./routes/vendorSelf');
const orderRoutes = require('./routes/orders');
const subscriptionRoutes = require('./routes/subscriptions');
const reviewRoutes = require('./routes/reviews');
const adminRoutes = require('./routes/admin');

const app = express();

// In dev, the React app runs on its own Vite server (port 5173) and proxies
// /api calls here, so CORS must be open to that origin. In production the
// built frontend is served by this same process (see below), so browsers
// never send a cross-origin request in the first place — CLIENT_ORIGIN just
// adds a safety allow-list if you ever do split the frontend out (e.g. onto
// Vercel) instead of serving it from here.
const allowedOrigins = process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',').map((s) => s.trim()) : null;
app.use(
  cors(
    allowedOrigins
      ? { origin: allowedOrigins }
      : {} // no CLIENT_ORIGIN set: reflect request origin (fine for dev / same-origin prod)
  )
);
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'aquaconnect-server', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorsRoutes);
app.use('/api/vendor', vendorSelfRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for anything under /api that didn't match a route above
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Central error handler (Express 5 forwards sync + async throws here)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 400;
  res.status(status).json({ error: err.message || 'Something went wrong' });
});

// --- Serve the built React frontend from this same process, if present ---
// `npm run build` in client/ outputs to client/dist. In local dev that
// folder usually doesn't exist (you run the Vite dev server separately on
// :5173 instead), so this block is inert until you build for production —
// e.g. inside the Docker image (see Dockerfile / README "Deploying to
// production").
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`AquaConnect listening on http://localhost:${PORT}${fs.existsSync(clientDist) ? ' (serving built frontend + API)' : ' (API only — no client/dist found)'}`);
});
