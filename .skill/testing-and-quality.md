# Testing & Quality

## Tools
- Vitest (unit) and Playwright (e2e) — to be installed at M12 with approval.

## QA checklist (run before reporting a milestone done)
- Application functionality works.
- Validation and error handling are correct.
- Database relationships are correct.
- Permission restrictions are enforced (401/403 paths).
- Branch-level data access is scoped.
- Transaction consistency holds.
- UI is responsive.
- Run relevant tests.

## Rules
- Never claim a test passed if it was not actually executed.
- Report known limitations explicitly.

## Manual API testing pattern (current)
Use the running server and `Invoke-RestMethod` (PowerShell) or curl:
- login → token → call protected endpoints with `Authorization: Bearer <token>`.
- Verify 401 (no/invalid token) and 403 (no permission).
