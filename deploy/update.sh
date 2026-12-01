#!/usr/bin/env bash
# Auto-deploy: runs every minute (systemd timer serviqo-deploy.timer).
# When GitHub's main branch has a new commit it pulls it, rebuilds only what changed
# and restarts the API. Run it by hand with:  bash deploy/update.sh --force
set -uo pipefail

APP_DIR="${APP_DIR:-/home/ubuntu/Serviqo}"
WEB_ROOT="${WEB_ROOT:-/var/www/serviqo}"
BRANCH="${BRANCH:-main}"
FORCE="${1:-}"

cd "$APP_DIR" || exit 1
exec 9>/tmp/serviqo-deploy.lock
flock -n 9 || exit 0   # a deploy is already running

git fetch -q origin "$BRANCH" || { echo "git fetch failed"; exit 0; }
NEW=$(git rev-parse "origin/$BRANCH")
OLD=$(cat .deployed 2>/dev/null || echo none)
[ "$NEW" = "$OLD" ] && [ "$FORCE" != "--force" ] && exit 0
# A commit that failed to build is not retried until a newer commit arrives
[ "$NEW" = "$(cat .failed 2>/dev/null || true)" ] && [ "$FORCE" != "--force" ] && exit 0

echo "$(date -Is) deploying ${NEW:0:7} (was ${OLD:0:7})"
git reset -q --hard "origin/$BRANCH"

if [ "$OLD" = "none" ] || [ "$FORCE" = "--force" ] || ! git cat-file -e "$OLD" 2>/dev/null; then
  CHANGED=$(printf '%s\n' backend/ frontend/)   # full deploy: rebuild both
else
  CHANGED=$(git diff --name-only "$OLD" "$NEW")
fi

fail() {
  echo "$NEW" > .failed
  echo "$(date -Is) DEPLOY FAILED at: $1 (the previous version keeps running)"
  exit 1
}

if echo "$CHANGED" | grep -q '^backend/'; then
  (cd backend && npm ci --omit=dev --no-audit --no-fund) || fail "backend install"
  pm2 reload serviqo-api --update-env || fail "API restart"
fi

if echo "$CHANGED" | grep -q '^frontend/'; then
  RELEASE="$WEB_ROOT/releases/${NEW:0:12}"
  (cd frontend && npm ci --no-audit --no-fund && npx vite build --outDir "$RELEASE" --emptyOutDir) || fail "frontend build"
  # Point "current" at the new build in one step, so visitors never see a half-built site
  ln -sfn "$RELEASE" "$WEB_ROOT/current.tmp" && mv -T "$WEB_ROOT/current.tmp" "$WEB_ROOT/current" || fail "publish frontend"
  # Keep the two newest builds (the previous one allows a quick manual rollback)
  ls -1dt "$WEB_ROOT"/releases/* | tail -n +3 | xargs -r rm -rf
fi

echo "$NEW" > .deployed
rm -f .failed
echo "$(date -Is) deployed ${NEW:0:7}"
