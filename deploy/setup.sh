#!/usr/bin/env bash
# One-time server setup for Serviqo on Ubuntu (EC2). Run as the ubuntu user from the
# cloned repository, after creating backend/.env:   bash deploy/setup.sh
# Needs Node.js 20.19+ (or 22), npm, PM2, Nginx and MongoDB already installed.
set -euo pipefail

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
WEB_ROOT=/var/www/serviqo
PORT=8082   # Nginx port that CloudFront connects to

cd "$APP_DIR"
[ -f backend/.env ] || { echo "Create backend/.env first (see backend/.env.example)"; exit 1; }

# 1. Web root owned by this user, so updates don't need sudo
sudo mkdir -p "$WEB_ROOT/releases"
sudo chown -R "$USER":"$USER" "$WEB_ROOT"

# 2. API under PM2 (restarts on crash and on reboot)
(cd backend && npm ci --omit=dev --no-audit --no-fund)
pm2 describe serviqo-api >/dev/null 2>&1 || pm2 start "$APP_DIR/backend/server.js" --name serviqo-api --cwd "$APP_DIR/backend"
pm2 save

# 3. Nginx: serves the built site and forwards /api and /uploads to the API
sudo cp deploy/nginx/serviqo.conf /etc/nginx/sites-available/serviqo
sudo ln -sf /etc/nginx/sites-available/serviqo /etc/nginx/sites-enabled/serviqo
sudo nginx -t
sudo systemctl reload nginx

# 4. Auto-deploy: check GitHub every minute
sudo cp deploy/systemd/serviqo-deploy.service deploy/systemd/serviqo-deploy.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now serviqo-deploy.timer

# 5. First build
bash deploy/update.sh --force
echo "Serviqo is running on port $PORT"
