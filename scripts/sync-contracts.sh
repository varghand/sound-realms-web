#!/bin/sh
# Refresh the vendored copy of the backend API/content contracts.
#
# Usage: scripts/sync-contracts.sh [<backend-commit-sha>]
#
# Copies contracts/schemas and contracts/fixtures from
# varghand/sound-realms-app-backend at the given commit (default: the one pinned
# in CONTRACTS_SHA) into $CONTRACTS_DIR, then pins the commit. Needs the GitHub
# CLI signed in with read access to the backend repository. Review the diff and
# fix any consumer test that now fails: that is the point of the check.
set -eu

REPO=varghand/sound-realms-app-backend
DEST="${CONTRACTS_DIR:-contracts}"
SHA="${1:-$(cat "$DEST/CONTRACTS_SHA" 2>/dev/null || true)}"
[ -n "$SHA" ] || { echo "usage: $0 <backend-commit-sha>" >&2; exit 2; }

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
gh api "repos/$REPO/tarball/$SHA" > "$TMP/backend.tar.gz"
mkdir "$TMP/x"
tar -xzf "$TMP/backend.tar.gz" -C "$TMP/x" --strip-components=1

rm -rf "$DEST/schemas" "$DEST/fixtures"
mkdir -p "$DEST"
cp -R "$TMP/x/contracts/schemas" "$DEST/schemas"
cp -R "$TMP/x/contracts/fixtures" "$DEST/fixtures"
printf '%s\n' "$SHA" > "$DEST/CONTRACTS_SHA"
echo "Vendored backend contracts at $SHA into $DEST"
