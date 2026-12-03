import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./profileController", () => ({
  default: { getCurrentUser: vi.fn() },
}));

import config from "./config";
import profileController from "./profileController";
import userApiController from "./userApiController";

function jsonResponse(body, ok = true, status = 200) {
  return { ok, status, json: async () => body };
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  profileController.getCurrentUser.mockReset();
  profileController.getCurrentUser.mockResolvedValue({ idToken: "token-123" });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("userApiController.getUnlockedContent", () => {
  it("sends the bearer token and returns the first entry's adventures", async () => {
    fetch.mockResolvedValue(jsonResponse({ data: [{ adventures: ["a", "b"] }] }));

    const result = await userApiController.getUnlockedContent();

    expect(result).toEqual(["a", "b"]);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe(config.api.unlockedContentUrl);
    expect(options.method).toBe("GET");
    expect(options.headers.Authorization).toBe("Bearer token-123");
  });

  it.each([
    ["a null body", null],
    ["a missing data field", {}],
    ["an empty data array", { data: [] }],
    ["an entry without adventures", { data: [{}] }],
  ])("falls back to an empty array for %s", async (_name, body) => {
    fetch.mockResolvedValue(jsonResponse(body));

    expect(await userApiController.getUnlockedContent()).toEqual([]);
  });

  it("throws with the status when the API responds with an error", async () => {
    fetch.mockResolvedValue(jsonResponse({}, false, 401));

    await expect(userApiController.getUnlockedContent()).rejects.toThrow(
      "Unable to load unlocked content (401)"
    );
  });
});

describe("userApiController.useActivationCode", () => {
  it("trims and lowercases the code and sends the bearer token", async () => {
    fetch.mockResolvedValue(jsonResponse({ ok: true }));

    const result = await userApiController.useActivationCode("  AbC-123 ");

    expect(result).toEqual({ ok: true });
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe(config.api.activationCodeUrl);
    expect(options.method).toBe("POST");
    expect(options.headers.Authorization).toBe("Bearer token-123");
    expect(JSON.parse(options.body)).toEqual({ activationCode: "abc-123" });
  });

  it("returns an empty object for an empty response body", async () => {
    fetch.mockResolvedValue(jsonResponse(null));

    expect(await userApiController.useActivationCode("code")).toEqual({});
  });

  it("throws with the status when the API responds with an error", async () => {
    fetch.mockResolvedValue(jsonResponse({}, false, 400));

    await expect(userApiController.useActivationCode("code")).rejects.toThrow(
      "Unable to use activation code (400)"
    );
  });
});
