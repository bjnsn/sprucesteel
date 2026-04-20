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

Production runs on a single EC2 host behind Nginx with a Let's Encrypt TLS certificate. The Express SSR bundle runs under systemd and is deployed via a release-directory rsync pattern.

Infrastructure-as-code lives in `infra/`:

    infra/
    ├── bootstrap.sh                 # idempotent one-shot server setup
    ├── nginx/sprucesteel.conf       # reverse-proxy config
    └── systemd/sprucesteel.service  # systemd unit (runs /srv/sprucesteel/current/server.js)

### One-time server bootstrap

Point DNS A-records for `sprucesteel.com` and `www.sprucesteel.com` at the EC2 instance's public IP **first** (use an Elastic IP so it survives reboots). Then open AWS Security Group inbound rules for TCP `80` and `443` from `0.0.0.0/0`.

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
    DEPLOY_HOST=ec2-user@host npm run deploy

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

### TLS renewal

The `certbot` package installs a systemd timer (`certbot.timer`) that runs `certbot renew` twice a day and reloads Nginx on success — nothing to configure. Verify with:

    ssh ubuntu@sprucesteel.com "sudo certbot renew --dry-run"

### Runtime vs build-time dependencies

`package.json` splits deps precisely so the server install stays small:

- **`dependencies`** — packages `server.js` requires at runtime (`express`, `compression`, `dotenv`, `react`, `react-dom`, `redux`, `react-redux`, `history`, `lodash`, `prismic-*`, `isomorphic-fetch`, `es6-promise`, `react-transition-group`). These are installed on the server by `npm ci --omit=dev`.
- **`devDependencies`** — build-time tooling only (webpack, loaders, types, sass, prettier, etc.). Never installed on the server.

The server webpack config externalizes every bare import, so any runtime require resolves from the production `node_modules/` installed next to `server.js` in the release directory.

