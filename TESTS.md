# Automated Tests

Run all tests locally with `npm test`. Type checking: `npm run typecheck`. Lint: `npm run lint`.

| File | Coverage |
|---|---|
| src/lib/engine/cost.test.ts | Baseline input/output cost, zero requests, input-only requests, negative inputs. |
| src/lib/engine/optimize.test.ts | Unique model IDs and all six providers; long-context price boundary; no double-counting; frontier quality restriction; zero volume; minimum cache prefix; separate commitment discount; multi-workload aggregation; invalid values and context limits; exact cache-write/batch arithmetic at published Haiku rates; savings reconciliation across all models and four task categories. |

## AI intake tests

| File | Coverage |
|---|---|
| src/lib/ai/schema.test.ts | Nine cases: valid multi-line extraction and inference markers; unknown model; negative/non-integer numbers; invalid percentages/task/quality; missing/extra fields; context overflow and invalid inference markers; empty/excess workload count; malformed/truncated provider JSON; bounded descriptions. |
| src/app/api/intake/route.test.ts | Seven mocked endpoint cases: disable switch, oversized description, per-IP deny, daily budget deny, database failure, reservation before successful provider call, provider failure without retry. |

Run `npm test` (or `npx vitest run`). Test files use mocked provider/database functions and do not require credentials or make paid calls. SQL concurrency and cap behavior must be tested against the actual Neon schema as described in Phase 3 Part 2. Live extraction and manual review/fallback require a local browser test with the configured key.
