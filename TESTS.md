# Automated Tests

Run all tests locally with `npm test`. Type checking: `npm run typecheck`. Lint: `npm run lint`.

| File | Coverage |
|---|---|
| src/lib/engine/cost.test.ts | Baseline input/output cost, zero requests, input-only requests, negative inputs. |
| src/lib/engine/optimize.test.ts | Unique model IDs and all six providers; long-context price boundary; no double-counting; frontier quality restriction; zero volume; minimum cache prefix; separate commitment discount; multi-workload aggregation; invalid values and context limits; exact cache-write/batch arithmetic at published Haiku rates; savings reconciliation across all models and four task categories. |

## Test Summary

| Category | Tests |
|---|---:|
| Baseline cost engine | 4 |
| Deterministic optimization engine | 12 |
| AI intake and validation | 16 |
| Reports, lead capture and email | 20 |
| **Total** | **52** |

**Last verified:** 2026-12-23

All 52 automated tests passed across eight test files.
ESLint, TypeScript validation and production build
also passed.

## AI intake tests

| File | Coverage |
|---|---|
| src/lib/ai/schema.test.ts | Nine cases: valid multi-line extraction and inference markers; unknown model; negative/non-integer numbers; invalid percentages/task/quality; missing/extra fields; context overflow and invalid inference markers; empty/excess workload count; malformed/truncated provider JSON; bounded descriptions. |
| src/app/api/intake/route.test.ts | Seven mocked endpoint cases: disable switch, oversized description, per-IP deny, daily budget deny, database failure, reservation before successful provider call, provider failure without retry. |

Run `npm test` (or `npx vitest run`). Test files use mocked provider/database functions and do not require credentials or make paid calls. SQL concurrency and cap behavior must be tested against the actual Neon schema as described in Phase 3 Part 2. Live extraction and manual review/fallback require a local browser test with the configured key.

## Saved reports and lead capture tests

| File | Coverage |
|---|---|
| src/lib/reports/snapshot.test.ts | Seven cases: deterministic totals; stripping user names, IDs and private fields; rejecting forged totals and extra fields; invalid workloads; email normalisation; consent and report ID; optional contact-field limits. |
| src/app/api/reports/route.test.ts | Three mocked endpoint tests: saving a sanitised snapshot and returning a URL; forged/oversized input; rate-limit blocking. |
| src/app/api/leads/route.test.ts | Five mocked endpoint tests: persistence before email; duplicate prevention; per-IP rate limit; invalid report/contact; report link survives email failure. |
| src/lib/server/email.test.ts | Five mocked sending tests: missing key, sandbox recipient restriction, email reservation exhaustion, reservation before send with idempotency key, no retry after failure. |

Run with `npm test`. These 20 tests make no real database writes or email requests. Apply the SQL migration and test the Neon report/lead tables, email quota and actual Resend delivery manually. The local test sender only accepts the email address registered in the Resend account; arbitrary visitor delivery requires a verified sending domain.
