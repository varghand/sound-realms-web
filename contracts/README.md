# Backend contracts (vendored)

Read-only copy of `contracts/schemas` and `contracts/fixtures` from
[sound-realms-app-backend](https://github.com/varghand/sound-realms-app-backend/tree/13b3adbe232a30ea2bce0bbea5a2bfadecb4b432/contracts)
(pinned in `CONTRACTS_SHA`). Do not edit by hand. Refresh with
`scripts/sync-contracts.sh <backend-sha>`.

Tests here parse every `valid` fixture with the production code, so a backend
change that this app cannot handle fails CI as soon as the pin is bumped. See the
backend's `contracts/README.md` for versioning rules.
