import { describe, expect, it } from "vitest";
import { isAutoMergeable, isDependencyPath, unsafePaths } from "./check-auto-merge-paths.mjs";

describe("auto-merge path filter", () => {
  it("accepts dependency manifests and lockfiles", () => {
    expect(isAutoMergeable(["package.json", "package-lock.json"])).toBe(true);
    expect(isAutoMergeable(["packages/app/package.json"])).toBe(true);
  });

  it("refuses workflow changes", () => {
    expect(isAutoMergeable([".github/workflows/ci.yml"])).toBe(false);
    expect(isAutoMergeable(["package.json", ".github/workflows/deploy.yml"])).toBe(false);
  });

  it("refuses source and config changes mixed with a manifest", () => {
    expect(unsafePaths(["package.json", "src/main.js", "scripts/a11y.mjs"])).toEqual([
      "src/main.js",
      "scripts/a11y.mjs",
    ]);
  });

  it("refuses look-alike names, traversal and empty lists", () => {
    for (const p of ["package.json.js", "my-package.json", "src/package.json/evil.js", "../package.json", "/package.json", ""]) {
      expect(isDependencyPath(p), p).toBe(false);
    }
    expect(isAutoMergeable([])).toBe(false);
  });
});
