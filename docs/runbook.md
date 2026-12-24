# Production runbook: web.soundrealms.com

Covers the account, activation-code redemption, digital checkout and Fist leaderboard flows.

## Where things live

| What | Where |
| --- | --- |
| Hosting and deploys | Netlify site `sound-realms` (deploys: https://app.netlify.com/sites/sound-realms/deploys) |
| Build | `npm run build`, publishes `dist` (`netlify.toml`, Node 24) |
| Redirects and `/api/*` proxies | `public/_redirects` |
| Headers and CSP | `netlify.toml` |
| Runtime config and defaults | `src/config.js` (override with `VITE_*` build env vars, see `.env.example`) |
| Error reporting | Sentry project `sound-realms-web` (`src/monitoring.js`; DSN via `VITE_SENTRY_DSN` in Netlify env) |
| Auth | AWS Cognito, region `eu-north-1` (IDs in `src/config.js`) |
| Backends | API Gateway in `eu-north-1`, see below |

### API Gateway targets

`/api/*` is proxied by Netlify (status 200 rewrite) to API Gateway:

- `/api/unlocked-content`
- `/api/use-code`
- `/api/leaderboard/fist`

Checkout calls API Gateway directly (`create-checkout-session`, see `src/config.js`).
The exact target hosts are in `public/_redirects` and `src/config.js`.

## Monitoring

- **Errors:** Sentry `sound-realms-web`. Handled errors in the account and checkout flows are reported through `captureError`; PII is not sent.
- **Releases and source maps:** events are tagged with the deploy's commit SHA. With `SENTRY_AUTH_TOKEN` set as a Netlify build secret, the production build creates the release and uploads source maps to `cosmotech-5x/sound-realms-web` (region `de.sentry.io`). Without it the upload is skipped silently, so check Sentry > Releases after a deploy if stack traces look minified.
- **Uptime:** an external check should poll `https://web.soundrealms.com/` and the three `/api/*` proxies and be registered as health targets in Command UI. An unauthenticated request to a proxy returns an API-level error (not a Netlify 404 or 5xx), which is enough to show the proxy is wired up.
- **Alert route:** Sentry alert rules and uptime failures should notify the site owner. Keep the owner and rule names here when set up.

> Status: Sentry error reporting is live. The uptime check, Command UI health targets and Sentry alert rules are configured outside this repository and must be set up and recorded here.

### Verifying monitoring

1. Build with `VITE_SENTRY_DSN` set and trigger a test error in the browser console, for example `throw new Error("monitoring test")` from a handler, or `Sentry.captureMessage` in a local build.
2. Confirm it appears in Sentry and notifies the owner.
3. Confirm the uptime check is green and visible in Command UI.

## Rolling back a bad deploy

1. Open the Netlify deploys page above.
2. Pick the last known-good production deploy and choose **Publish deploy**. This takes effect immediately and does not require a rebuild. Auto-publishing stops until you choose **Start auto publishing** again.
3. Fix forward on `main`, then re-enable auto publishing.
4. If the failure was in the Git history rather than the build, `git revert` the offending commit on `main` instead.

## Triage

| Symptom | Check |
| --- | --- |
| Site down or blank | Netlify deploy status and the last deploy log, then roll back as above |
| Login or sign-up failing | Cognito user pool status in `eu-north-1`; Sentry errors tagged with the account area |
| Code redemption or unlocked content failing | `/api/use-code` and `/api/unlocked-content` responses; API Gateway and its Lambda logs in `eu-north-1` |
| Checkout failing | Checkout API Gateway endpoint and Lambda logs; Sentry errors tagged with the checkout area |
| Leaderboard empty | `/api/leaderboard/fist` response and its Lambda logs |
| CSP violations after a change | Browser console; allowed hosts are listed in the CSP in `netlify.toml` |
