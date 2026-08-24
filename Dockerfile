# ---- Stage 1: build the React frontend ----
FROM node:22-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# ---- Stage 2: production server (serves the API + the built frontend) ----
FROM node:22-alpine
WORKDIR /app/server
ENV NODE_ENV=production

COPY server/package*.json ./
RUN npm ci --omit=dev

COPY server/ ./
COPY --from=client-build /app/client/dist /app/client/dist

# The SQLite file lives here by default (server/db/index.js). Mount a
# persistent volume/disk at this path in production so data survives
# redeploys — see README "Deploying to production".
RUN mkdir -p /app/server/data
VOLUME ["/app/server/data"]

EXPOSE 4000
CMD ["node", "index.js"]
