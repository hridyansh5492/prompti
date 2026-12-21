# Prompti Architecture

## Overview

Prompti is a web-based LLM cost optimization application built using Next.js and TypeScript. It allows users to describe AI workloads, review their estimated costs and discover suitable optimization opportunities.

## Technology Choices

- Next.js provides frontend rendering and supports server-side API endpoints within a single application.
- TypeScript provides type safety across the workload data structures, pricing catalogue and calculation engine.
- Tailwind CSS supports a responsive and consistent interface.
- Vitest tests the deterministic calculation engine and input validation.
- Browser localStorage provides client-side workload persistence.
- PostgreSQL is planned for persistent reports and lead storage.
- Vercel is the planned deployment platform.

## Data Flow

### Manual Workload Intake

1. Users enter one or more workloads manually.
2. Workload data is validated before processing.
3. The deterministic optimization engine calculates costs using the pricing catalogue.
4. Optimization opportunities are evaluated according to workload requirements.
5. The results dashboard presents estimated costs, potential savings and model recommendations.
6. Workload inputs are persisted locally in the user's browser.

### AI-Powered Intake (Planned)

1. Users describe their workloads in natural language.
2. The server-side AI intake endpoint extracts structured workload information.
3. Validated data is presented for user review.
4. Approved workloads are processed by the deterministic optimization engine.
5. Users can optionally save or share their reports.

## Cost Optimization Architecture

The application separates presentation, validation, pricing data and calculation logic.

| Component | Responsibility |
|---|---|
| `catalog.ts` | Model pricing catalogue and task-specific quality tiers |
| `cost.ts` | Baseline monthly cost calculation |
| `workload.ts` | Workload data structures and input validation |
| `optimize.ts` | Deterministic optimization and savings calculations |
| `workload-editor.tsx` | Workload management, local persistence and results presentation |
| `analyze/page.tsx` | Dedicated workload analysis route |

The pricing catalogue covers 21 models across six providers, with documented pricing sources and model quality classifications.

The optimization engine evaluates the following strategies:

- Model downgrading
- Intelligent model routing
- Prompt caching
- Batch processing
- Hypothetical Meterline commitment discounts

The engine prevents overlapping savings from being counted twice. The hypothetical commitment discount is presented separately from standard optimization savings.

Pricing estimates and model quality classifications are based on documented assumptions and do not guarantee actual production savings or equivalent model performance.

## AI Cost and Security

AI requests will be handled exclusively on the server. The application will enforce schema validation, request size limits, timeouts, per-IP rate limiting and an atomic spending budget with a strict $5 cap.

The manual workload editor will remain available when the AI service fails or exhausts its budget.

## Scalability

At a target of 10,000 reports per day, Prompti would use indexed database queries, connection pooling, cached pricing data and asynchronous email delivery. AI intake would remain independently rate-limited, while deterministic calculations would require minimal computing resources.

This represents a proposed scaling architecture rather than a validated production capacity.

## Implementation Status

### Phase 1 — Foundation

- Next.js application initialized.
- Core technology stack configured.
- Baseline cost calculation engine implemented.
- Automated testing configured.
- GitHub Actions continuous integration configured.
- Landing page and interactive cost calculator developed.

### Phase 2 — Core Functionality

- Model pricing catalogue implemented.
- Task-specific model quality tiers defined.
- Workload data structures and validation implemented.
- Deterministic optimization engine implemented.
- Persistent multi-workload editor developed.
- Cost optimization results dashboard developed.
- Additional automated engine tests implemented.

### Remaining Implementation

- AI-powered natural language intake.
- PostgreSQL database integration.
- Lead capture and email delivery.
- API rate limiting and spending controls.
- Public shareable reports.
- Production deployment and performance testing.