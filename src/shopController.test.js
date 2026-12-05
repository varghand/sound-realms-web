import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./profileController", () => ({
  default: { getCurrentUser: vi.fn() },
}));

import config from "./config";
import profileController from "./profileController";
import shopController from "./shopController";

const products = [{ id: "adventure-1", quantity: 1 }];

function jsonResponse(body, ok = true) {
  return { ok, json: async () => body };
}

describe("shopController.checkout", () => {
  let location;

  beforeEach(() => {
    location = { origin: "https://example.test", href: "https://example.test/shop" };
    vi.stubGlobal("window", { location });
    vi.stubGlobal("fetch", vi.fn());
    profileController.getCurrentUser.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("trims and lowercases a provided email before the request", async () => {
    fetch.mockResolvedValue(jsonResponse({ redirect_url: "https://pay.test/s" }));

    await shopController.checkout(products, "  Hero@Example.COM ");

    expect(profileController.getCurrentUser).not.toHaveBeenCalled();
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe(config.api.checkoutSessionUrl);
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      products,
      baseUrl: "https://example.test",
      email: "hero@example.com",
    });
  });

  it("falls back to the signed-in user's email, normalized", async () => {
    profileController.getCurrentUser.mockResolvedValue({ email: " User@Example.com" });
    fetch.mockResolvedValue(jsonResponse({ redirect_url: "https://pay.test/s" }));

    await shopController.checkout(products);

    expect(JSON.parse(fetch.mock.calls[0][1].body).email).toBe("user@example.com");
  });

  it("redirects to the checkout session URL", async () => {
    fetch.mockResolvedValue(jsonResponse({ redirect_url: "https://pay.test/session" }));

    await shopController.checkout(products, "a@b.c");

    expect(location.href).toBe("https://pay.test/session");
  });

  it("redirects when the API responds with 303 and a JSON redirect_url", async () => {
    fetch.mockResolvedValue({
      ok: false,
      status: 303,
      json: async () => ({ redirect_url: "https://pay.test/session" }),
    });

    await shopController.checkout(products, "a@b.c");

    expect(location.href).toBe("https://pay.test/session");
  });

  it("throws and does not redirect when the API responds with an error", async () => {
    fetch.mockResolvedValue(jsonResponse({}, false));

    await expect(shopController.checkout(products, "a@b.c")).rejects.toThrow(
      "Could not create checkout session"
    );
    expect(location.href).toBe("https://example.test/shop");
  });

  it("throws when the response has no redirect URL", async () => {
    fetch.mockResolvedValue(jsonResponse({}));

    await expect(shopController.checkout(products, "a@b.c")).rejects.toThrow(
      "did not include a redirect URL"
    );
    expect(location.href).toBe("https://example.test/shop");
  });
});
