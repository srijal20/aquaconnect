# AquaConnect

A full-stack marketplace that ties up local **purified drinking water sellers**
(water can/jar/bottle plants and distributors) with nearby households and
offices — the everyday India water-delivery model, not RO purifier
installation. Customers discover sellers on a map, order water cans/bottles
(5L, 10L, 20L and more) or subscribe to recurring can delivery, see each
seller's published purity (TDS/pH) readings, leave feedback, and track orders
live from seller to doorstep. Sellers manage their own catalog, purity
readings, orders and reviews. Admins review and approve seller tie-up
requests and see platform-wide stats.

This is a genuine full-stack build — a real Express API, a real (embedded)
SQLite database, JWT authentication with three roles, and a React frontend —
not a static mockup. A few things are intentionally stubbed for a demo/dev
environment (see **Going to production** below) since this was built in a
sandboxed environment without payment-gateway credentials or a public domain.

## Stack

- **Backend**: Node.js + Express 5, plain SQL over Node's built-in
  `node:sqlite` module (zero external dependencies, zero native builds —
  no Prisma/better-sqlite3 needed). JWT auth (`jsonwebtoken` + `bcryptjs`),
  request validation with `zod`.
- **Frontend**: React 19 + Vite, React Router 7, Tailwind CSS 4, Leaflet /
  react-leaflet for maps (OpenStreetMap tiles), Axios.
- **Database**: SQLite file at `server/data/aquaconnect.db`, created and
  migrated automatically on first run from `server/db/schema.sql`.

## Project layout

```
aquaconnect/
  server/            Express API
    db/              schema.sql, sqlite wrapper, seed script
    middleware/       auth + vendor-profile middleware
    routes/           auth, vendors (public), vendor (self-serve), orders,
                       subscriptions, reviews, admin
    utils/            geo (haversine + interpolation), jwt helpers
    index.js          app entrypoint
  client/            React app (Vite)
    src/
      api/            axios client
      context/        auth context (JWT stored in localStorage)
      components/     Navbar, MapView (Leaflet), VendorCard, badges, etc.
      pages/          public pages + customer/vendor/admin portals
```

Internally the code still calls a water seller a "vendor" (table names,
routes like `/api/vendor/*`, component names) — that's just the generic term
used throughout the codebase; all user-facing copy says "seller" / "water
can & bottle seller".

## Running it locally

Requires **Node.js 22.5 or newer** (uses the built-in `node:sqlite` module —
check with `node -v` before installing; on Windows/macOS grab the latest LTS
installer from nodejs.org).

```bash
# 1. Backend
cd server
npm install
npm run seed     # populates realistic demo data (Pune-based water sellers, orders, reviews)
npm run dev       # http://localhost:4000  (nodemon; use `npm start` for a one-off run)

# 2. Frontend (separate terminal)
cd client
npm install
npm run dev       # http://localhost:5173 — proxies /api to the backend
```

Open http://localhost:5173.

> **Windows PowerShell users**: run each line above separately (don't chain
> them with `&&` unless you're on PowerShell 7+ / Windows Terminal — older
> `powershell.exe` doesn't support it).

### Demo accounts (created by `npm run seed`)

| Role     | Email                          | Password      |
|----------|---------------------------------|---------------|
| Admin    | admin@aquaconnect.in            | Admin@123     |
| Seller   | sanjay@bhosalewater.in          | Vendor@123    |
| Customer | priya.sharma@gmail.com          | Customer@123  |

(Any seeded seller/customer email works with the passwords above — see
`server/db/seed.js` for the full list. One seller, HydroFresh Water Point, is
seeded as **PENDING** and one, CheapoJal Water Traders, as **REJECTED**, so
you can see the admin approval flow immediately.)

The login page also has one-click buttons to fill in each demo account.

## What's implemented

- **Seller tie-up flow**: water sellers self-register (business details +
  shop/plant location), start in `PENDING` status, and only appear to
  customers once an admin approves them. Admins can also reject (with a
  reason) or suspend.
- **Customer discovery**: browse/search sellers, sorted by distance (via
  browser geolocation + Haversine) or rating, with a live Leaflet map and
  radius filter.
- **Catalog**: sellers list water cans (refillable 20L/10L "bubble top" jars,
  with an optional refundable deposit), sealed bottles (5L/1L), and bottle
  cases (e.g. 24×500ml) — each with a price, volume, and purification/source
  note (RO+UV purified, natural mineral, etc).
- **Purity transparency**: sellers log TDS (ppm) / pH readings against their
  plant or a specific product; customers see a color-coded purity badge
  (excellent/good/fair/poor) on seller cards, seller pages, and product
  cards.
- **Ordering & subscriptions**: customers build a cart of a seller's cans/
  bottles and check out (mock payment gateway, auto-marked PAID — see
  below), or subscribe to a recurring plan (daily can delivery, weekly
  family pack, quarterly office bulk plan, etc.) which customers can later
  pause/resume/cancel.
- **Order tracking**: sellers move orders through
  `PLACED → CONFIRMED → OUT_FOR_DELIVERY → DELIVERED` (or cancel). Once
  "out for delivery", the API simulates the delivery agent moving from the
  seller's location to the customer's over the order's ETA window; the
  tracking page polls every 5s and animates the agent marker + progress % on
  a live map, alongside a full event timeline.
- **Feedback**: customers rate (1–5★) and review sellers, optionally tied to
  a specific order; sellers can reply publicly.
- **Admin**: approve/reject/suspend sellers, platform-wide stats (GMV, order
  count, active subscriptions, ratings), full user and order listings.

## Deploying to production

The project is set up for the simplest realistic deployment: **one process
serves both the API and the built frontend**, packaged as a single Docker
image, with the SQLite database file on a persistent volume/disk. No
separate frontend host, no CORS to configure, no second service to pay for.

```
aquaconnect/
  Dockerfile          multi-stage build: builds client/, then bundles it
                       into the server image (server/index.js serves it as
                       static files + the API from one port)
  docker-compose.yml   for testing the production image locally
  render.yaml           Render "Blueprint" — one-click deploy config
  railway.json          Railway build config
```

### Test the production build locally first

Requires Docker installed on your machine (not needed in the sandbox this
was built in, but you'll have it locally):

```bash
docker compose up --build
# in a second terminal, seed some demo data into the running container:
docker compose exec app node db/seed.js
```

Open http://localhost:4000 — that's the exact image you'll deploy, API and
frontend together on one port. `Ctrl+C` to stop; `docker compose down -v`
to also wipe the local test volume.

### Option A — Render (recommended, has a real free tier)

1. Push this project to a GitHub repo.
2. In the Render dashboard: **New → Blueprint**, point it at your repo.
   Render reads `render.yaml` and creates the web service + a 1GB
   persistent disk automatically, with `JWT_SECRET` auto-generated.
3. First deploy will build the Docker image and start the app — give it a
   few minutes. You'll get a `https://aquaconnect-xxxx.onrender.com` URL
   with HTTPS already set up.
4. SSH in via the Render dashboard's shell (or use a Render "Job") to run
   `node db/seed.js` once, to populate demo data — or start with a genuinely
   empty database and just approve real vendors as they sign up.
5. (Optional) Render → Settings → Custom Domain to point your own domain at
   it once you've bought one.

No Blueprint support on your plan, or you'd rather click through it
manually? New → Web Service → connect the repo → Environment: **Docker** →
add env vars `NODE_ENV=production` and `JWT_SECRET` (generate one, e.g.
`openssl rand -hex 32`) → Advanced → add a Disk mounted at
`/app/server/data`.

### Option B — Railway

1. Push to GitHub, then Railway dashboard → **New Project → Deploy from
   GitHub repo**. It picks up `railway.json` and builds via the Dockerfile
   automatically.
2. Project → Variables: add `NODE_ENV=production` and `JWT_SECRET` (a long
   random string).
3. Project → your service → **Volumes** → attach a volume mounted at
   `/app/server/data` (Railway volumes are configured in the dashboard, not
   the config file). Without this step the SQLite file resets on every
   redeploy.
4. Railway gives you a `https://*.up.railway.app` URL with HTTPS by default;
   add a custom domain under Settings once you have one.
5. Run the seed once via Railway's "Run a command" / shell feature:
   `node db/seed.js`.

### After it's live

- **Buy a domain** (e.g. Namecheap, GoDaddy, or an Indian registrar like
  BigRock/GoDaddy.in) and point its DNS at whichever host you chose — both
  Render and Railway have a one-line "add custom domain" flow with
  instructions for the exact DNS record to add.
- **Swap the mock payment gateway for Razorpay** before accepting real
  money — see the bullet below.
- Rotate `JWT_SECRET` to something you generated yourself (not the
  Render-auto-generated one, unless you're fine with only Render ever
  knowing it) and never commit it to git.

## Feature simplifications — what to swap before a real launch

A few things were intentionally simplified for this environment and should
be swapped before a real launch:

- **Payments**: orders are auto-marked `PAID` through a `MOCK_GATEWAY` — there's
  a clear seam (`POST /api/orders` in `server/routes/orders.js`) to swap in
  Razorpay/Stripe/PayU (Razorpay is the most common choice for this use case
  in India, with UPI support): create an order with the gateway, redirect/
  collect payment client-side, verify the webhook/signature server-side,
  *then* mark the order paid. Never trust a client-reported "payment
  succeeded".
- **Jar deposits**: `deposit_amount` is stored per can product and shown to
  the customer, but isn't yet tracked as its own ledger (which jars are out
  with which customer, refund on return). A real deployment would want a
  small `deposits` table keyed by customer + seller with an
  outstanding/returned state.
- **Maps**: uses free OpenStreetMap tiles via Leaflet (no API key needed).
  Fine for production, but for turn-by-turn routing/ETA accuracy you'd want a
  routing API (Google Directions, Mapbox, OSRM) instead of the current
  straight-line interpolation.
- **Live tracking**: today the "delivery agent" position is *simulated*
  (interpolated between seller and customer coordinates over the stated
  ETA). A real deployment would have the delivery person's phone (or the
  seller app) push real GPS coordinates — swap the
  `computeLiveAgentPosition` function in `server/routes/orders.js` for
  reading a real `agent_lat/lng` that's updated via a periodic POST or a
  WebSocket.
- **Database**: SQLite (on a persistent volume, via the Docker/Render/Railway
  setup above) is genuinely fine for a single-server deployment — plenty of
  real small-to-mid businesses run on it. If you outgrow one server
  instance (need to scale horizontally), swap the `server/db` layer for
  Postgres — the SQL is close to portable, main changes are the
  `datetime('now')` defaults and autoincrement syntax. The DB file path is
  already configurable via the `DB_PATH` env var either way.
- **File storage**: there's no image upload yet (product photos, seller
  logos) — add an object storage bucket (S3-compatible) + a signed-upload
  endpoint when needed.
- **Notifications**: order status changes and seller approval don't send
  email/SMS/push yet — wire up a provider (e.g. Twilio, SendGrid) in the
  relevant route handlers.
- **Secrets**: set a strong `JWT_SECRET` env var (`openssl rand -hex 32` is
  an easy way to generate one) — in local dev it falls back to an insecure
  default for convenience, but the server refuses to start at all with
  `NODE_ENV=production` unset `JWT_SECRET`, so you can't accidentally ship
  the default.

## API overview

All endpoints are under `/api`. Public: `POST /auth/register/customer`,
`POST /auth/register/vendor`, `POST /auth/login`, `GET /vendors`,
`GET /vendors/:id`. Authenticated (JWT bearer token): `GET /auth/me`,
`POST /orders`, `GET /orders`, `GET /orders/:id`, `POST /subscriptions`,
`GET /subscriptions`, `PUT /subscriptions/:id`, `POST /reviews`. Seller-only
(`/vendor/*`): profile, products, plans, purity readings, orders + status
updates, reviews + replies, stats. Admin-only (`/admin/*`): seller
list/approve/reject/suspend, users, orders, stats.
