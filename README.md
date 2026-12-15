# README #
This is the website for sprucesteel.com. It is an isomorphic React/Redux based SPA (single page application).

## Development

This single page app is written in Typescript & SCSS and uses the webpack bundler. To build, you'll need NodeJS. If you don't have it installed, go get [NodeJS](http://nodejs.org/).

Then install project like this:

	# Change to the project directory, whatever that is called
	cd rootDir

	# Install dependencies
	npm install

To run a webpack hot server for live development:

	# after running, visit http://localhost:8080/
	npm start

For development purposes, build off of the LCA (Last Common Ancestor, located in src/shared/ts/app/View.tsx.

This configuration can build a standalone app using a hashMemory router:

	# after running, built into `dist`
	npm run build
        ~ or ~
    npm build:prod

To create an express server application that renders the intial view and delivers the client an app with a browserMemory router :

    npm run build:server
        ~ or ~
    npm run build:server:prod

    # then start it
    npm run start:server

The Node version is pinned via Volta (`package.json` → `"volta"`). With Volta installed locally (`curl https://get.volta.sh | bash`), `node`/`npm` will automatically match the pinned version inside this repo.

## Production deployment

Production runs on a single AWS Lightsail instance behind Nginx with a Let's Encrypt TLS certificate. The Express SSR bundle runs under systemd and is deployed via a release-directory rsync pattern.

Infrastructure-as-code lives in `infra/`:

    infra/
    ├── bootstrap.sh                 # idempotent one-shot server setup
    ├── nginx/sprucesteel.conf       # reverse-proxy config
    └── systemd/sprucesteel.service  # systemd unit (runs /srv/sprucesteel/current/server.js)

### One-time server bootstrap

Point DNS A-records for `sprucesteel.com` and `www.sprucesteel.com` at the Lightsail instance's static IP **first**. Then allow inbound TCP ports `80` and `443` in the instance's Lightsail networking firewall.

From your laptop:

    scp -r infra ubuntu@sprucesteel.com:~/
    ssh ubuntu@sprucesteel.com "sudo ~/infra/bootstrap.sh"

The bootstrap script installs Nginx, Certbot, and Node 18, installs the unit and nginx config from this repo, creates `/srv/sprucesteel/{releases,current}`, and obtains the Let's Encrypt certificate via `certbot --nginx`. Re-running is safe — every step is idempotent.

Allow the deploying user to run the specific deploy commands without a password. On the server:

    sudo visudo -f /etc/sudoers.d/sprucesteel-deploy

Add:

    ubuntu ALL=(root) NOPASSWD: /usr/bin/rsync, /usr/bin/install, /bin/ln, /bin/mv, /bin/rm, /bin/chown, /usr/bin/npm, /usr/bin/systemctl restart sprucesteel, /usr/bin/systemctl is-active sprucesteel

(Use the login username in place of `ubuntu` if different.)

### Deploying a release

    npm run deploy

This runs `deploy.sh`, which:

1. Builds the production bundle locally (`npm run build:server:prod`).
2. `rsync`s `dist/` + `package.json` + `package-lock.json` into a new timestamped `/srv/sprucesteel/releases/<ts>/` directory.
3. Runs `sudo npm ci --omit=dev` in the release directory to install runtime deps.
4. Atomically swaps the `current` symlink to the new release.
5. `sudo systemctl restart sprucesteel` — Nginx's `proxy_next_upstream` + short `proxy_connect_timeout` masks the sub-second restart gap.
6. Prunes older releases (keeps the last 5; tune via `KEEP_RELEASES=10 npm run deploy`).

Useful environment overrides:

    SKIP_BUILD=1 npm run deploy        # redeploy existing dist/ without rebuilding
    DEPLOY_HOST=ubuntu@host npm run deploy

### Rolling back

    ssh ubuntu@sprucesteel.com "
        sudo ln -sfn /srv/sprucesteel/releases/<older-timestamp> /srv/sprucesteel/current &&
        sudo systemctl restart sprucesteel
    "

### Operations

    # Status + logs
    ssh ubuntu@sprucesteel.com "sudo systemctl status sprucesteel"
    ssh ubuntu@sprucesteel.com "sudo journalctl -u sprucesteel -f"

    # Manually start/stop/restart
    ssh ubuntu@sprucesteel.com "sudo systemctl [start|stop|restart] sprucesteel"

### Production secrets

`.env.example` is a local development template for `STRIPE_API_KEY`, `PAY_LINK_ENCRYPTION_KEY`, `PAY_LINK_SIGNING_KEY_HASH`, and `SITE_URL`. Copy it to `.env` for local use and fill in the values. `.env` is ignored by Git. The production deploy script does not copy `.env` to the Lightsail instance; production secrets are stored on the instance and provided to Node by systemd.

On the Lightsail instance, create `/etc/sprucesteel/secrets.env` with the variables the server needs. For example:

    sudo install -d -o root -g root -m 700 /etc/sprucesteel
    sudo install -o root -g root -m 600 /dev/null /etc/sprucesteel/secrets.env
    sudoedit /etc/sprucesteel/secrets.env

Add one `NAME=value` assignment per line, such as `STRIPE_API_KEY=...`, `PAY_LINK_ENCRYPTION_KEY=...`, `PAY_LINK_SIGNING_KEY_HASH=...`, and `SITE_URL=https://sprucesteel.com`. Do not add `export`, and never commit real credentials. Restrict the file to root; systemd reads it and passes the values to the service process.

Attach the file to the service with a systemd drop-in:

    sudo systemctl edit sprucesteel

Add:

    [Service]
    EnvironmentFile=/etc/sprucesteel/secrets.env

Then apply the change and restart the app:

    sudo systemctl daemon-reload
    sudo systemctl restart sprucesteel
    sudo systemctl status --no-pager sprucesteel

The server code must read each credential from `process.env` (for example, `process.env.STRIPE_API_KEY`) before it is usable. Restart the service after changing the secrets file so Node receives the updated values.

### Invoice payment links

`/signpaylink` creates `/pay?token=...` links. The token encrypts the invoice number, USD amount in cents, and customer email with AES-256-GCM. `/pay` verifies the token before opening Stripe Checkout. Invoice numbers and email addresses must omit colons. Use $0.00 for a no-charge Checkout Session. Positive amounts must be at least $0.50 USD.

Generate a separate 32-byte encryption key and save the printed assignment in `.env` or `/etc/sprucesteel/secrets.env`.

    node -p '"PAY_LINK_ENCRYPTION_KEY=" + require("node:crypto").randomBytes(32).toString("hex")'

New links have no time-based expiration. Replacing the encryption key invalidates all links created with the previous key. Keep the old `PAY_LINK_SIGNING_SECRET` configured only while previously issued HMAC links need to work. Remove it and restart the service to retire those links.

The checked-in Nginx site config logs paths without query strings or referrers and suppresses request URLs in upstream error logs for `/pay`. On an existing server, merge the Nginx settings into the active config and preserve the Certbot TLS settings. Apply the `sprucesteel_path_only` access log format in both the HTTPS and HTTP redirect server blocks, and apply the `/pay` location and shared proxy settings in the HTTPS block. Run `sudo nginx -t` before reloading Nginx.

Generate the form access key on your local machine. This command creates 32 random bytes, encodes them as the key you enter in the browser, and prints the SHA-256 digest of that exact key text.

    node -e 'const { randomBytes, createHash } = require("node:crypto"); const key = randomBytes(32).toString("hex"); console.log("Form access key (save in your password manager)", key); console.log("PAY_LINK_SIGNING_KEY_HASH=" + createHash("sha256").update(key, "utf8").digest("hex"));'

Save the form access key in your password manager. Put the `PAY_LINK_SIGNING_KEY_HASH` assignment in `.env` locally or `/etc/sprucesteel/secrets.env` in production. If upgrading, remove the old `PAY_LINK_SIGNING_KEY` assignment and restart the service after updating its environment.

Open `/signpaylink` over HTTPS and enter the original form access key, invoice number, amount in USD (such as `150.40`), and customer email. Before creating the encrypted link, the form checks Stripe Checkout for a paid or completed no-charge session with the same invoice number. The check covers all Stripe customers.

### TLS renewal

The `certbot` package installs a systemd timer (`certbot.timer`) that runs `certbot renew` twice a day and reloads Nginx on success — nothing to configure. Verify with:

    ssh ubuntu@sprucesteel.com "sudo certbot renew --dry-run"

### Runtime vs build-time dependencies

`package.json` splits deps precisely so the server install stays small:

- **`dependencies`** — packages `server.js` requires at runtime (`express`, `compression`, `dotenv`, `react`, `react-dom`, `redux`, `react-redux`, `history`, `lodash`, `prismic-*`, `isomorphic-fetch`, `es6-promise`, `react-transition-group`). These are installed on the server by `npm ci --omit=dev`.
- **`devDependencies`** — build-time tooling only (webpack, loaders, types, sass, prettier, etc.). Never installed on the server.

The server webpack config externalizes every bare import, so any runtime require resolves from the production `node_modules/` installed next to `server.js` in the release directory.

