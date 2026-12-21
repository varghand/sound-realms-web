// Consumer contract tests: the fixtures vendored from the backend (see
// contracts/README.md) must be handled by the production API controllers, and
// the requests this app sends must satisfy the backend's request schemas.
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Ajv2020 from "ajv/dist/2020.js";

vi.mock("./profileController", () => ({
  default: { getCurrentUser: vi.fn() },
}));

import leaderboardApi from "./leaderboardApiController";
import profileController from "./profileController";
import userApiController from "./userApiController";

const CONTRACTS = new URL("../contracts/", import.meta.url);

function readJson(relativePath) {
  return JSON.parse(readFileSync(new URL(relativePath, CONTRACTS), "utf8"));
}

function fixtures(contract, kind = "valid") {
  const dir = new URL(`fixtures/${contract}/${kind}/`, CONTRACTS);
  return readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => [name.replace(".json", ""), readJson(`fixtures/${contract}/${kind}/${name}`)]);
}

const ajv = new Ajv2020({ strict: false, allErrors: true });
for (const name of readdirSync(new URL("schemas/", CONTRACTS))) {
  ajv.addSchema(readJson(`schemas/${name}`));
}

function assertMatchesContract(contract, payload) {
  const validate = ajv.getSchema(`sound-realms/contracts/${contract}`);
  expect(validate, `schema ${contract}`).toBeTruthy();
  expect(validate(payload), JSON.stringify(validate.errors)).toBe(true);
}

function jsonResponse(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
  profileController.getCurrentUser.mockReset();
  profileController.getCurrentUser.mockResolvedValue({ idToken: "token-123" });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("is pinned to a backend commit", () => {
  const sha = readFileSync(new URL("CONTRACTS_SHA", CONTRACTS), "utf8").trim();
  expect(sha).toMatch(/^[0-9a-f]{40}$/);
});

describe("GET unlocked content (unlocked-content-response)", () => {
  it.each(fixtures("unlocked-content-response"))("reads %s", async (_name, body) => {
    fetch.mockResolvedValue(jsonResponse(body));

    const adventures = await userApiController.getUnlockedContent();

    expect(adventures).toEqual(body.data[0]?.adventures ?? []);
  });

  it.each(fixtures("entitlement-item"))("reads adventures of entitlement %s", async (_name, item) => {
    fetch.mockResolvedValue(jsonResponse({ data: [item] }));

    expect(await userApiController.getUnlockedContent()).toEqual(item.adventures ?? []);
  });
});

describe("POST activation code (activation-request, redeem-response)", () => {
  it("sends a request that satisfies activation-request", async () => {
    fetch.mockResolvedValue(jsonResponse({ valid: false, error: "code_not_found" }));

    await userApiController.useActivationCode(" ABC123 ");

    const [, options] = fetch.mock.calls[0];
    assertMatchesContract("activation-request", JSON.parse(options.body));
  });

  it.each(fixtures("redeem-response"))("passes %s through unchanged", async (_name, body) => {
    fetch.mockResolvedValue(jsonResponse(body));

    expect(await userApiController.useActivationCode("abc123")).toEqual(body);
  });
});

describe("FIST leaderboard (fist-leaderboard-response)", () => {
  it.each(fixtures("fist-leaderboard-response"))("parses %s", async (_name, body) => {
    fetch.mockResolvedValue(jsonResponse(body));

    const result = await leaderboardApi.getFistLeaderboard();

    expect(result.entries).toEqual(body.entries.slice(0, 10));
    expect(result.hasMore).toBe(body.hasMore);
    expect(result.nextOffset).toBe(body.nextOffset);
  });

  it.each(fixtures("fist-leaderboard-response", "invalid"))(
    "rejects invalid payload %s",
    async (_name, body) => {
      fetch.mockResolvedValue(jsonResponse(body));

      await expect(leaderboardApi.getFistLeaderboard()).rejects.toThrow();
    },
  );
});

describe("vendored contracts", () => {
  it.each(["unlocked-content-response", "redeem-response", "fist-leaderboard-response"])(
    "every valid %s fixture satisfies its schema",
    (contract) => {
      for (const [, payload] of fixtures(contract)) assertMatchesContract(contract, payload);
    },
  );
});
