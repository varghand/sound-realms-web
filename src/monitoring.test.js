import { describe, expect, it, vi } from "vitest";

vi.mock("@sentry/vue", () => ({
  init: vi.fn(),
  captureException: vi.fn(),
  browserTracingIntegration: vi.fn(() => ({})),
}));

import * as Sentry from "@sentry/vue";
import { createRouter, createMemoryHistory } from "vue-router";
import { beforeSend, captureError, initMonitoring } from "./monitoring";

describe("monitoring", () => {
  it("initialises Sentry with the app, so component errors are reported, and the release", async () => {
    vi.resetModules();
    vi.doMock("./config", () => ({
      default: { sentry: { dsn: "https://k@o.ingest.de.sentry.io/1", environment: "production", release: "abc123" } },
    }));
    const SentryMock = await import("@sentry/vue");
    const { initMonitoring: init } = await import("./monitoring");
    const app = {};
    init(app, {});

    expect(SentryMock.init).toHaveBeenCalledWith(
      expect.objectContaining({ app, release: "abc123", environment: "production" }),
    );
    vi.doUnmock("./config");
  });

  it("does nothing when no DSN is configured", () => {
    initMonitoring({}, {});
    captureError(new Error("x"), "checkout");

    expect(Sentry.init).not.toHaveBeenCalled();
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });

  it("drops aborted router navigations (Shopify redirects) but keeps real errors", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/:p(.*)*", component: {}, beforeEnter: () => false }],
    });
    const failure = await router.push("/blogs/news");
    const event = { event_id: "1" };

    expect(beforeSend(event, { originalException: failure })).toBeNull();
    expect(beforeSend(event, { originalException: new Error("boom") })).toBe(event);
  });

  it("drops script load failures (blocked analytics) but keeps other Events", () => {
    const script = { tagName: "SCRIPT" };
    const loadFailure = new Event("error");
    Object.defineProperty(loadFailure, "target", { value: script });
    const event = { event_id: "1" };

    expect(beforeSend(event, { originalException: loadFailure })).toBeNull();
    expect(beforeSend(event, { originalException: new Event("error") })).toBe(event);
  });
});
