# Sound Realms Legacy Web

[![Netlify Status](https://api.netlify.com/api/v1/badges/454468ff-0aa0-4c6b-8ae4-ea131afddb11/deploy-status)](https://app.netlify.com/sites/sound-realms/deploys)

This app serves the Sound Realms account and digital-checkout flows that have not
yet moved to Shopify. The public website and shop live at
[soundrealms.com](https://soundrealms.com).

Legacy content URLs on `web.soundrealms.com` permanently redirect to their
current Shopify equivalents.

Netlify builds with `npm run build` and publishes `dist`, as declared in `netlify.toml`. The Node version is pinned in `.nvmrc` and `netlify.toml` and matches CI (Node 24). Redirects live in `public/_redirects`. Response security headers (a CSP, nosniff, frame and referrer policy) are set in `netlify.toml`.

## Configuration

API endpoints and Cognito IDs live in `src/config.js` and can be overridden with
Vite env vars at build time (see `.env.example`). Defaults are the production
values, so no env vars are needed for production deploys. For staging or a
Netlify deploy context, set any of `VITE_API_CHECKOUT_URL`,
`VITE_API_UNLOCKED_CONTENT_URL`, `VITE_API_ACTIVATION_CODE_URL`,
`VITE_COGNITO_USER_POOL_CLIENT_ID`, `VITE_COGNITO_USER_POOL_ID` and
`VITE_COGNITO_REGION`.
Error reporting (Sentry) is off unless `VITE_SENTRY_DSN` is set; `VITE_SENTRY_ENVIRONMENT` is optional.
Events carry the deployed commit (Netlify `COMMIT_REF`) as their release. If the build secret `SENTRY_AUTH_TOKEN` is set, the build also creates that release in Sentry and uploads source maps (the maps are removed from `dist/` afterwards); without it the build is unchanged.

## Analytics and privacy

Decision: Google Analytics 4 stays, but only with consent. Nothing is loaded from
Google and no cookies are set until the visitor accepts the banner
(`src/components/ConsentBanner.vue`); the choice is stored in `localStorage` and
can be changed from the "Cookie settings" link in the footer. Page views are never
sent for `/account*`, `/checkout/*`, `/shop/success` and `/shop/cancel`
(`src/analytics.js`). Every page links to the privacy policy (hosted on the
Shopify site) and a support contact (`src/components/LegalLinks.vue`, `src/legal.js`).
Whether a legal review approved this setup is not recorded here; confirm with the
product owner. To drop analytics entirely, remove `vue-gtag-next`, `src/analytics.js`
and the consent components.

For monitoring, alerting and rollback steps see [docs/runbook.md](docs/runbook.md).

## Project setup
```
npm ci
```

### Compiles and hot-reloads for development
```
npm run dev
```

### Compiles and minifies for production
```
npm run build
```

### Lints files
```
npm run lint
```

## Backend contracts

`contracts/` is a vendored copy of the API and content contracts from `sound-realms-app-backend` (schemas and fixtures, pinned in `contracts/CONTRACTS_SHA`). `src/backendContract.test.js` runs the valid fixtures through the API controllers and checks that the requests this app sends satisfy the request schemas. Do not edit the vendored files; refresh them with `scripts/sync-contracts.sh <backend-sha>` (needs the GitHub CLI with access to the backend repository) and fix any test that then fails.
