#!/usr/bin/env bash
# One-shot server bootstrap for sprucesteel.com:
#   - installs nginx, certbot, and Node 18
#   - installs the nginx server block and systemd unit from this repo
#   - obtains a Let's Encrypt certificate via `certbot --nginx`
#   - creates /srv/sprucesteel/{releases,current} for zero-downtime deploys
#
# Run on the Ubuntu/Debian server AS ROOT (or via sudo) after this repo has
# been checked out (or after scp-ing the infra/ directory to the server):
#     sudo ./infra/bootstrap.sh
#
# Safe to re-run: each step is idempotent.

set -euo pipefail

DOMAIN="${DOMAIN:-sprucesteel.com}"
EMAIL="${EMAIL:-brett.jnsn@gmail.com}"
SERVICE="${SERVICE:-sprucesteel}"
APP_ROOT="${APP_ROOT:-/srv/sprucesteel}"
NODE_MAJOR="${NODE_MAJOR:-18}"

if [[ $EUID -ne 0 ]]; then
    echo "error: must run as root (use sudo)" >&2
    exit 1
fi

INFRA_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "==> Installing system packages"
apt-get update
apt-get install -y nginx certbot python3-certbot-nginx curl ca-certificates

if ! command -v node >/dev/null 2>&1 || \
   [[ "$(node -v | sed 's/^v\([0-9]*\).*/\1/')" != "$NODE_MAJOR" ]]; then
    echo "==> Installing Node.js $NODE_MAJOR"
    curl -fsSL "https://deb.nodesource.com/setup_${NODE_MAJOR}.x" | bash -
    apt-get install -y nodejs
fi

echo "==> Ensuring release directories exist under $APP_ROOT"
install -d -o www-data -g www-data -m 755 "$APP_ROOT"
install -d -o www-data -g www-data -m 755 "$APP_ROOT/releases"
install -d -o www-data -g www-data -m 755 /var/www/certbot

echo "==> Installing nginx server block"
install -m 644 "$INFRA_DIR/nginx/sprucesteel.conf" \
    /etc/nginx/sites-available/sprucesteel
ln -sfn /etc/nginx/sites-available/sprucesteel \
        /etc/nginx/sites-enabled/sprucesteel
# Remove the default site if it's still enabled so it doesn't claim port 80
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "==> Installing systemd unit"
install -m 644 "$INFRA_DIR/systemd/${SERVICE}.service" \
    "/etc/systemd/system/${SERVICE}.service"
systemctl daemon-reload
systemctl enable "$SERVICE"
# Don't start yet — there's no release to run until the first deploy.

echo "==> Obtaining Let's Encrypt certificate"
if [[ ! -d "/etc/letsencrypt/live/$DOMAIN" ]]; then
    certbot --nginx \
            -d "$DOMAIN" -d "www.$DOMAIN" \
            --redirect \
            --agree-tos \
            --no-eff-email \
            -m "$EMAIL" \
            --non-interactive
else
    echo "    certificate already exists — skipping issuance"
fi

echo "==> Verifying renewal pipeline"
certbot renew --dry-run

echo
echo "Bootstrap complete."
echo "Next: run ./deploy.sh from your dev machine to ship the first release."
