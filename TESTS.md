# Automated Tests

## Test Summary

| Category | Tests |
|---|---:|
| Baseline cost engine | 4 |
| Deterministic optimization engine | 12 |
| AI intake and validation | 16 |
| Reports, lead capture and email | 20 |
| **Total** | **52** |

**Last verified:** 2026-12-23

All 52 automated tests passed across eight test files. ESLint, TypeScript validation and the production build also passed.

## Running Tests

Run the following commands from the project root:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Automated tests use Vitest and do not require external API credentials.

## Cost Engine Tests

| File | Coverage |
|---|---|
| `src/lib/engine/cost.test.ts` | Baseline input/output cost, zero requests, input-only requests and negative inputs. |
| `src/lib/engine/optimize.test.ts` | Unique model IDs and all six providers; long-context pricing boundaries; prevention of double-counting; frontier quality restrictions; zero volume; minimum cache prefix; separate commitment discount; multi-workload aggregation; invalid values and context limits; exact cache-write and batch arithmetic at published Haiku rates; savings reconciliation across all models and four task categories. |

## AI Intake Tests

| File | Coverage |
|---|---|
| `src/lib/ai/schema.test.ts` | Nine tests covering valid multi-workload extraction, inference markers, unsupported models, invalid token counts and volumes, invalid percentages, task and quality values, missing or extra fields, context limits, invalid inference markers, workload count limits, malformed or truncated JSON and description limits. |
| `src/app/api/intake/route.test.ts` | Seven tests covering the AI disable switch, oversized descriptions, per-IP rate limiting, daily budget enforcement, database failure, budget reservation before provider calls and provider failure without retries. |

Automated endpoint tests use mocked provider and database functions, allowing them to run without API credentials or incurring costs.

Live Gemini workload extraction and manual fallback with AI disabled were verified locally. Concurrent database budget enforcement requires additional integration testing.

## Saved Reports and Lead Capture Tests

| File | Coverage |
|---|---|
| `src/lib/reports/snapshot.test.ts` | Seven tests covering deterministic totals, removal of private fields, rejection of forged results, invalid workloads, email normalization, consent and report ID validation, and optional contact-field limits. |
| `src/app/api/reports/route.test.ts` | Three tests covering sanitized report persistence, public URL generation, forged or oversized input rejection and rate limiting. |
| `src/app/api/leads/route.test.ts` | Five tests covering contact persistence before email delivery, duplicate prevention, per-IP rate limiting, invalid reports and contact data, and preservation of report links when email delivery fails. |
| `src/lib/server/email.test.ts` | Five tests covering missing API keys, sandbox recipient restrictions, email quota exhaustion, reservation before sending, idempotency keys and prevention of automatic retries. |

Automated tests simulate database operations and email delivery without making external requests.

## Latest Verification Results

```text
Test Files  8 passed (8)
Tests       52 passed (52)
```

| Check | Result |
|---|---|
| ESLint | Passed |
| TypeScript validation | Passed |
| Vitest | Passed |
| Production build | Passed |

Expected error logs produced during simulated AI failures demonstrate that the endpoint handles failures without retrying or disabling the manual calculator.

## Manual Integration Testing

| Functionality | Result |
|---|---|
| Gemini API workload extraction | Passed |
| Inferred value identification | Passed |
| Manual fallback with AI disabled | Passed |
| Public report creation | Passed — HTTP 201 |
| Public report retrieval | Passed — HTTP 200 |
| Lead submission | Passed — HTTP 201 |
| PostgreSQL report and lead persistence | Verified manually |

## Transactional Email Testing

Transactional email is implemented using Resend. The automated tests verify delivery safeguards, recipient restrictions, quota enforcement and graceful handling of email failures.

Lead persistence was verified manually using Neon PostgreSQL.

The current implementation uses Resend's test sender, which restricts email delivery to the email address registered with the Resend account. A verified sending domain is required to enable delivery to arbitrary visitors.

Successful transactional email delivery was verified manually using the registered Resend account email address. The email contained a link to the saved Prompti report.

## Production Integration Testing

Production functionality was manually checked following deployment to Vercel on 2026-12-23.

| Functionality | Result |
|---|---|
| Public landing page | Passed |
| Manual workload analysis | Passed |
| Live Gemini extraction | Passed |
| Inferred-field identification | Passed |
| Report generation and saving | Passed |
| Private lead capture | Passed |
| Email allowance enforcement | Passed |

During production testing, the email delivery allowance was exhausted. The application retained the saved report and contact information and provided the public report link instead of attempting additional email delivery.

General visitor email delivery remains limited by Resend's test sender configuration.

## Lighthouse Mobile Audits

**Audit date:** 2026-12-23

**Lighthouse version:** 13.6.0

The following audits were performed against the original production domain, prompti-opal.vercel.app, before the domain was renamed to useprompti.vercel.app.

### Final Results

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---:|---:|---:|---:|
| Landing page | 95 | 100 | 100 | 100 |
| Analyze page | 89 | 100 | 100 | 100 |
| Assignment minimum | 85 | 90 | 90 | — |

Both pages exceeded all required Lighthouse mobile benchmarks.

### Accessibility Improvement

The initial landing-page accessibility score was 95. Lighthouse identified insufficient color contrast on the Analyze My Workloads navigation button.

The background was changed from emerald-600 to emerald-700, improving text contrast. The subsequent audit achieved an accessibility score of 100.

### Audit Evidence

- [Initial landing page audit](docs/lighthouse/landing-mobile_prompti-opal.vercel.app_2026-12-23_19-22-36.html)
- [Updated landing page audit](docs/lighthouse/landing-mobile_prompti-opal.vercel.app_2026-12-23_19-37-51.html)
- [Initial analyze page audit](docs/lighthouse/prompti-opal.vercel.app-analyze-mobile_2026-12-23_19-21-26.html)
- [Updated analyze page audit](docs/lighthouse/prompti-opal.vercel.app-analyze-mobile_2026-12-23_19-35-50.html)

## Known Development Warnings

- Next.js reports a package-lock.json file outside the project repository. This does not prevent successful builds.
- A hydration attribute mismatch warning was observed during local browser testing. Report retrieval and lead submission remained functional. The underlying cause requires confirmation before it can be considered resolved.