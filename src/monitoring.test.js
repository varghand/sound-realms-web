import { describe, expect, it, vi } from "vitest";

vi.mock("@sentry/vue", () => ({
  init: vi.fn(),
  captureException: vi.fn(),
  browserTracingIntegration: vi.fn(() => ({})),
}));

import * as Sentry from "@sentry/vue";
import { captureError, initMonitoring } from "./monitoring";

describe("monitoring", () => {
  it("does nothing when no DSN is configured", () => {
    initMonitoring({}, {});
    captureError(new Error("x"), "checkout");

    expect(Sentry.init).not.toHaveBeenCalled();
    expect(Sentry.captureException).not.toHaveBeenCalled();
  });
});
