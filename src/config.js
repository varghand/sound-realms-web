// Single source of truth for runtime configuration. Values come from Vite env
// vars (VITE_*) at build time. Defaults are the production values, so a build
// without any env vars behaves exactly like before.
const env = import.meta.env;

const config = {
  api: {
    checkoutSessionUrl:
      env.VITE_API_CHECKOUT_URL ||
      "https://6j2f2a91be.execute-api.eu-north-1.amazonaws.com/api/create-checkout-session",
    // These are proxied to API Gateway by Netlify (see public/_redirects).
    unlockedContentUrl:
      env.VITE_API_UNLOCKED_CONTENT_URL || "/api/unlocked-content",
    activationCodeUrl: env.VITE_API_ACTIVATION_CODE_URL || "/api/use-code",
  },
  sentry: {
    // Empty disables error reporting entirely.
    dsn: env.VITE_SENTRY_DSN || "",
    environment: env.VITE_SENTRY_ENVIRONMENT || env.MODE,
    // Commit SHA of the deploy (injected by vite.config.js from Netlify's
    // COMMIT_REF); must match the release the source maps are uploaded under.
    // Empty when unknown (local dev), which leaves events without a release.
    release: typeof __SENTRY_RELEASE__ === "string" ? __SENTRY_RELEASE__ : "",
  },
  cognito: {
    userPoolClientId:
      env.VITE_COGNITO_USER_POOL_CLIENT_ID || "e83tu0ab4amfr4m0uu57co62p",
    userPoolId: env.VITE_COGNITO_USER_POOL_ID || "eu-north-1_pZ63tejOu",
    region: env.VITE_COGNITO_REGION || "eu-north-1",
  },
};

export default config;
