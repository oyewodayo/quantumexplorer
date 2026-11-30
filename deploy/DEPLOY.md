# Deploying Quantum Explorer to Your VPS (`quantumexplorer.co`)

Quantum Explorer builds into a pure static site (`dist/`) containing the React/Vite bundle plus **107 prerendered SEO HTML pages** (24 labs/routes + 82 individual `/concepts/<slug>` pages + `sitemap.xml`). No Node.js runtime is required on your VPS — Nginx serves everything directly at native speed.

---

## Architecture Overview

1. **GitHub Actions** (`.github/workflows/deploy.yml`):
   - Runs `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` on every push/PR to `main` (or manual dispatch from any branch such as `version-1`).
   - On push to `main` or manual dispatch, syncs `dist/` over SSH (`rsync`) into `/var/www/quantumexplorer.co/releases/<timestamp>-<sha>`.
   - Atomically flips `/var/www/quantumexplorer.co/current` to the new release (**zero downtime**) and keeps the last 5 releases for instant rollback.
2. **VPS + Nginx + Let's Encrypt** (`deploy/nginx/quantumexplorer.co.conf` + `deploy/setup-vps.sh`):
   - Serves `https://quantumexplorer.co` with automatic `www` → apex and HTTP → HTTPS redirects, Gzip, immutable caching on `/assets/`, `no-cache` on `.html`, and native static serving of all prerendered routes.

---

## Step 1 — Point Your Domain DNS to Your VPS

At your domain registrar (where `quantumexplorer.co` is managed), add:

| Type | Host / Name | Value | TTL |
|------|-------------|-------|-----|
| `A` | `@` | `<YOUR_VPS_IPV4>` | Auto / 300 |
| `A` | `www` | `<YOUR_VPS_IPV4>` | Auto / 300 |

*(Optional: add `AAAA` records for `@` and `www` if your VPS has an IPv6 address.)*

---

## Step 2 — One-Time VPS Setup (Ubuntu / Debian)

SSH into your VPS and run the bootstrap script (copies the Nginx config, creates `/var/www/quantumexplorer.co`, and enables free auto-renewing Let's Encrypt HTTPS):

```bash
git clone https://github.com/oyewodayo/quantumexplorer.git /tmp/qe-setup
cd /tmp/qe-setup
# Replace 'ubuntu' with your SSH login user and put your email for SSL renewal notices:
sudo bash deploy/setup-vps.sh ubuntu your-email@example.com
rm -rf /tmp/qe-setup
```

> If DNS has not propagated yet, omit the email argument and run Certbot later:
> `sudo certbot --nginx -d quantumexplorer.co -d www.quantumexplorer.co --redirect --hsts`

---

## Step 3 — Create a Dedicated SSH Deploy Key

On your local machine (or VPS), generate a passwordless Ed25519 key dedicated to GitHub Actions:

```bash
ssh-keygen -t ed25519 -C "github-actions-quantumexplorer" -f ~/.ssh/qe_deploy -N ""
```

1. **Add the PUBLIC key (`qe_deploy.pub`) to your VPS:**
   ```bash
   # Append the contents of ~/.ssh/qe_deploy.pub to ~/.ssh/authorized_keys on the VPS:
   mkdir -p ~/.ssh && chmod 700 ~/.ssh
   cat qe_deploy.pub >> ~/.ssh/authorized_keys
   chmod 600 ~/.ssh/authorized_keys
   ```
2. **Keep the PRIVATE key (`qe_deploy`) for GitHub Secrets in Step 4.**

---

## Step 4 — Add GitHub Repository Secrets

In GitHub, go to **Repository → Settings → Secrets and variables → Actions → New repository secret**, and add:

| Secret Name | Required | Example Value |
|-------------|----------|---------------|
| `VPS_HOST` | Yes | Your Contabo VPS raw IPv4 address (**do not use `quantumexplorer.co`** when Cloudflare Proxy is orange-clouded, because Cloudflare does not proxy SSH port 22) |
| `VPS_USER` | Yes | `quantum` (the dedicated non-root deploy user) |
| `VPS_SSH_KEY` | Yes | Full contents of private key `~/.ssh/qe_deploy` (`-----BEGIN OPENSSH PRIVATE KEY----- ...`) |
| `VPS_PORT` | Optional | `22` (only needed if your VPS uses a custom SSH port) |
| `VPS_DEPLOY_PATH` | Optional | `/var/www/quantumexplorer.co` (default if omitted) |
| `VPS_KNOWN_HOSTS` | Optional | Output of `ssh-keyscan -H <VPS_HOST>` (pins host key strictly; auto-scanned if omitted) |

---

## Step 5 — Deploy Live!

- **Automatic deploy:** Merge your branch (`version-1`) into `main` and push — GitHub Actions will test, build, prerender all 107 pages, and deploy to `https://quantumexplorer.co`.
- **Manual deploy (even directly from `version-1`):** Open **GitHub → Actions → Build & Deploy to quantumexplorer.co → Run workflow**, choose your branch, and click **Run workflow**.

Verify after deployment:
- `https://quantumexplorer.co/`
- `https://quantumexplorer.co/concepts/wave-particle-duality`
- `https://quantumexplorer.co/sitemap.xml`
- `https://quantumexplorer.co/robots.txt`

---

## Instant Rollback (If Ever Needed)

Because the last 5 releases are kept on the VPS under `/var/www/quantumexplorer.co/releases/`, rolling back takes one second:

```bash
ls -lt /var/www/quantumexplorer.co/releases
ln -sfn /var/www/quantumexplorer.co/releases/<previous-release-folder> /var/www/quantumexplorer.co/current
```
