# Automated Tests

Run all tests locally with `npm test`. Type checking: `npm run typecheck`. Lint: `npm run lint`.

| File | Coverage |
|---|---|
| src/lib/engine/cost.test.ts | Baseline input/output cost, zero requests, input-only requests, negative inputs. |
| src/lib/engine/optimize.test.ts | Unique model IDs and all six providers; long-context price boundary; no double-counting; frontier quality restriction; zero volume; minimum cache prefix; separate commitment discount; multi-workload aggregation; invalid values and context limits; exact cache-write/batch arithmetic at published Haiku rates; savings reconciliation across all models and four task categories. |

Workload intake schema and AI-output validation tests will be added with the AI endpoint. Update this file to match the final suite.
