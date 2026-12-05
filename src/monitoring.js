import * as Sentry from "@sentry/vue";
import config from "./config";

let enabled = false;

// Sentry is opt-in: without VITE_SENTRY_DSN (local dev, previews that don't set
// it) nothing is initialised and captureError is a no-op.
export function initMonitoring(app, router) {
  const { dsn, environment } = config.sentry;
  if (!dsn) return;
  Sentry.init({
    app,
    dsn,
    environment,
    // Never attach IPs, cookies or user details; checkout involves emails.
    sendDefaultPii: false,
    integrations: [Sentry.browserTracingIntegration({ router })],
    tracesSampleRate: 0.1,
  });
  enabled = true;
}

// Report an error that the UI handles itself (e.g. shows "try again"), which
// Sentry's global handlers would otherwise never see.
export function captureError(error, area, extra = {}) {
  if (!enabled) return;
  Sentry.captureException(error, { tags: { area }, extra });
}
