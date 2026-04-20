#!/usr/bin/env bash
# Build locally, push to the server, swap the release symlink, restart.
# Usage: ./deploy.sh            (builds + deploys)
#        SKIP_BUILD=1 ./deploy.sh  (re-deploy existing dist/)
#        DEPLOY_HOST=user@host ./deploy.sh

set -euo pipefail

DEPLOY_HOST="${DEPLOY_HOST:-ubuntu@sprucesteel.com}"
REMOTE_ROOT="${REMOTE_ROOT:-/srv/sprucesteel}"
SERVICE="${SERVICE:-sprucesteel}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"

RELEASE="$(date -u +%Y%m%d-%H%M%S)"
RELEASE_DIR="$REMOTE_ROOT/releases/$RELEASE"

cd "$(dirname "$0")"

if [[ "${SKIP_BUILD:-0}" != "1" ]]; then
    echo "==> Building production bundle"
    npm run build:server:prod
fi

if [[ ! -d dist ]]; then
    echo "error: dist/ not found. Run the build first or unset SKIP_BUILD." >&2
    exit 1
fi

echo "==> Provisioning release $RELEASE on $DEPLOY_HOST"
ssh "$DEPLOY_HOST" "sudo install -d -o www-data -g www-data -m 755 '$RELEASE_DIR'"

echo "==> Syncing dist/ -> $RELEASE_DIR"
rsync -az --delete \
      --rsync-path="sudo rsync" \
      dist/ "$DEPLOY_HOST:$RELEASE_DIR/"

echo "==> Syncing package.json + package-lock.json -> $RELEASE_DIR"
rsync -a \
      --rsync-path="sudo rsync" \
      package.json package-lock.json "$DEPLOY_HOST:$RELEASE_DIR/"

echo "==> Installing production dependencies on server"
ssh "$DEPLOY_HOST" "cd '$RELEASE_DIR' && sudo npm ci --omit=dev --no-audit --no-fund"

echo "==> Fixing ownership of $RELEASE_DIR"
ssh "$DEPLOY_HOST" "sudo chown -R www-data:www-data '$RELEASE_DIR'"

echo "==> Swapping symlink: $REMOTE_ROOT/current -> $RELEASE_DIR"
ssh "$DEPLOY_HOST" "sudo ln -sfn '$RELEASE_DIR' '$REMOTE_ROOT/current.new' && \
                    sudo mv -T '$REMOTE_ROOT/current.new' '$REMOTE_ROOT/current'"

echo "==> Restarting $SERVICE"
ssh "$DEPLOY_HOST" "sudo systemctl restart '$SERVICE'"

echo "==> Pruning old releases (keeping last $KEEP_RELEASES)"
ssh "$DEPLOY_HOST" "cd '$REMOTE_ROOT/releases' && \
                    ls -1t | tail -n +$((KEEP_RELEASES + 1)) | xargs -r sudo rm -rf"

echo "==> Verifying service health"
ssh "$DEPLOY_HOST" "sudo systemctl is-active --quiet '$SERVICE' && \
                    echo 'service is active'"

echo "==> Deployed $RELEASE"
