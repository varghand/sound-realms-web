#!/usr/bin/env node
// Decides whether a pull request may be merged automatically, based on the
// files it changes. Used by .github/workflows/dependabot-auto-merge.yml.
//
// Usage: gh api --paginate repos/OWNER/REPO/pulls/N/files --jq '.[] | .filename, (.previous_filename // empty)' \
//          | node scripts/check-auto-merge-paths.mjs
//
// Exits 0 when every path is a dependency manifest or lockfile, 1 otherwise
// (listing the offending paths), 2 when the list of paths is empty.
import { fileURLToPath } from "node:url";

// Matched against the file's base name, at any depth. Workflows, Dockerfiles,
// source and config files are deliberately absent: those need a person.
export const DEPENDENCY_FILES = new Set([
  "package.json",
  "package-lock.json",
  "npm-shrinkwrap.json",
]);

export function isDependencyPath(path) {
  if (typeof path !== "string" || path === "" || path.includes("\0")) return false;
  if (path.startsWith("/") || path.split("/").includes("..")) return false;
  return DEPENDENCY_FILES.has(path.split("/").pop());
}

/** Paths that are not dependency manifests or lockfiles. */
export function unsafePaths(paths) {
  return paths.filter((p) => !isDependencyPath(p));
}

export function isAutoMergeable(paths) {
  return paths.length > 0 && unsafePaths(paths).length === 0;
}

async function main() {
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  const paths = [...new Set(input.split("\n").map((l) => l.trim()).filter(Boolean))];
  if (paths.length === 0) {
    console.error("No changed files were listed; refusing automatic merge.");
    process.exit(2);
  }
  const bad = unsafePaths(paths);
  if (bad.length > 0) {
    console.error("Automatic merge refused: not a dependency manifest or lockfile:");
    for (const p of bad) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log(`All ${paths.length} changed file(s) are dependency manifests or lockfiles.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
