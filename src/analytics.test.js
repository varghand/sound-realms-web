import { describe, expect, it } from "vitest";
import { isTrackableRoute } from "./analytics";

describe("isTrackableRoute", () => {
  it("skips account, checkout and purchase result routes", () => {
    for (const path of [
      "/account",
      "/account/create-account",
      "/checkout/abc",
      "/shop/success",
      "/shop/cancel",
    ]) {
      expect(isTrackableRoute(path)).toBe(false);
    }
  });

  it("tracks other routes", () => {
    expect(isTrackableRoute("/jobs")).toBe(true);
    expect(isTrackableRoute("/leaderboard")).toBe(true);
    expect(isTrackableRoute("/accounting")).toBe(true);
  });
});
