# Serviqo: React website + Express API in one image.
# Stage 1 builds the website; stage 2 runs the API, which also serves the built site.

# The website build is the same on every platform, so it runs natively on the build machine
FROM --platform=$BUILDPLATFORM node:22-alpine AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production \
    PORT=5000 \
    STATIC_DIR=/app/public \
    TRUST_PROXY=0
WORKDIR /app

COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

COPY backend/ ./
COPY --from=web /web/dist ./public
# Local uploads (used when Cloudinary is not configured) are written by the non-root user
RUN mkdir -p uploads && chown -R node:node /app
USER node

EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:5000/api/health >/dev/null || exit 1

CMD ["node", "server.js"]
