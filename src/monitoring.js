import * as Sentry from "@sentry/vue";
import { isNavigationFailure } from "vue-router";
import config from "./config";

let enabled = false;

// Legacy URLs are redirected to Shopify by route guards that return false,
// which vue-router reports as an aborted navigation (an Error with no
// message). That is expected, not a bug, so don't report it.
//
// vue-gtag-next injects the Google Analytics script and rejects a promise with
// the script's error Event when it can't load (ad blockers, privacy tools,
// blocked networks), and nothing catches it. That is an analytics-only failure
// with no effect on checkout, so don't report it either.
function isScriptLoadFailure(error) {
  return (
    typeof Event !== "undefined" &&
    error instanceof Event &&
    error.type === "error" &&
    error.target?.tagName === "SCRIPT"
  );
}

export function beforeSend(event, hint) {
  const error = hint?.originalException;
  if (isNavigationFailure(error) || isScriptLoadFailure(error)) return null;
  return event;
}

// Sentry's Vue integration (enabled by passing `app`) installs
// app.config.errorHandler, so errors thrown in components are reported.
// Sentry is opt-in: without VITE_SENTRY_DSN (local dev, previews that don't set
// it) nothing is initialised and captureError is a no-op.
export function initMonitoring(app, router) {
  const { dsn, environment, release } = config.sentry;
  if (!dsn) return;
  Sentry.init({
    app,
    dsn,
    environment,
    release: release || undefined,
    // Never attach IPs, cookies or user details; checkout involves emails.
    sendDefaultPii: false,
    integrations: [Sentry.browserTracingIntegration({ router })],
    tracesSampleRate: 0.1,
    beforeSend,
  });
  enabled = true;
}

// Report an error that the UI handles itself (e.g. shows "try again"), which
// Sentry's global handlers would otherwise never see.
export function captureError(error, area, extra = {}) {
  if (!enabled) return;
  Sentry.captureException(error, { tags: { area }, extra });
}
