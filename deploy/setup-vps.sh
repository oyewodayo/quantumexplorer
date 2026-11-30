#!/usr/bin/env bash
# One-time Ubuntu/Debian VPS bootstrap for Quantum Explorer (https://quantumexplorer.co)
# Usage:
#   sudo bash deploy/setup-vps.sh <deploy_user> <certbot_email>
# Example:
#   sudo bash deploy/setup-vps.sh ubuntu you@example.com

set -euo pipefail

DOMAIN="quantumexplorer.co"
DEPLOY_USER="${1:-quantum}"
CERTBOT_EMAIL="${2:-}"
DEPLOY_BASE="/var/www/${DOMAIN}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NGINX_SRC="${SCRIPT_DIR}/nginx/${DOMAIN}.conf"
NGINX_AVAIL="/etc/nginx/sites-available/${DOMAIN}"
NGINX_ENABLED="/etc/nginx/sites-enabled/${DOMAIN}"

if [ "$(id -u)" -ne 0 ]; then
  echo "Error: run this script with sudo (e.g., sudo bash deploy/setup-vps.sh <deploy_user> <email>)."
  exit 1
fi

if ! id "${DEPLOY_USER}" >/dev/null 2>&1; then
  echo "Error: Linux user '${DEPLOY_USER}' does not exist."
  exit 1
fi

echo "==> Ensuring Nginx, rsync, and Certbot are installed..."
if ! command -v nginx >/dev/null 2>&1 || ! command -v rsync >/dev/null 2>&1 || ! command -v certbot >/dev/null 2>&1; then
  apt-get update --allow-releaseinfo-change -y
  apt-get install -y nginx rsync certbot python3-certbot-nginx
else
  echo "    Already installed — skipping apt-get."
fi

echo "==> Creating atomic release directory structure at ${DEPLOY_BASE}..."
mkdir -p "${DEPLOY_BASE}/releases/initial"
if [ ! -e "${DEPLOY_BASE}/current" ]; then
  cat > "${DEPLOY_BASE}/releases/initial/index.html" <<'EOF'
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Quantum Explorer</title></head>
<body style="font-family:system-ui,sans-serif;text-align:center;padding:64px">
  <h1>Quantum Explorer</h1>
  <p>Server is ready. Waiting for first GitHub Actions deployment…</p>
</body>
</html>
EOF
  ln -sfn "${DEPLOY_BASE}/releases/initial" "${DEPLOY_BASE}/current"
fi

chown -R "${DEPLOY_USER}:${DEPLOY_USER}" "${DEPLOY_BASE}"
chmod -R 755 "${DEPLOY_BASE}"

echo "==> Installing Nginx virtual host for ${DOMAIN} (leaving other sites untouched)..."
cp "${NGINX_SRC}" "${NGINX_AVAIL}"
ln -sfn "${NGINX_AVAIL}" "${NGINX_ENABLED}"

nginx -t
systemctl enable nginx
systemctl reload nginx

if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
  echo "==> Allowing HTTP/HTTPS through UFW..."
  ufw allow 'Nginx Full'
fi

if [ -n "${CERTBOT_EMAIL}" ]; then
  echo "==> Requesting Let's Encrypt HTTPS certificate for ${DOMAIN} and www.${DOMAIN}..."
  certbot --nginx \
    -d "${DOMAIN}" \
    -d "www.${DOMAIN}" \
    --non-interactive \
    --agree-tos \
    -m "${CERTBOT_EMAIL}" \
    --redirect \
    --hsts
  systemctl reload nginx
else
  echo ""
  echo "==> Skipping Certbot (no email passed). Once DNS points to this VPS, enable HTTPS with:"
  echo "    sudo certbot --nginx -d ${DOMAIN} -d www.${DOMAIN} --redirect --hsts"
fi

echo ""
echo "Done! Next steps:"
echo "  1. Ensure your GitHub Actions deploy public key is in ~${DEPLOY_USER}/.ssh/authorized_keys"
echo "  2. Configure GitHub Secrets (VPS_HOST, VPS_USER=${DEPLOY_USER}, VPS_SSH_KEY)"
echo "  3. Push to main (or trigger 'Build & Deploy to quantumexplorer.co' in GitHub Actions)"
