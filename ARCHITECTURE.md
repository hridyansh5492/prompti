# Prompti Architecture

## Overview

Prompti is a web-based LLM cost optimization application built using Next.js and TypeScript. It allows users to describe AI workloads, review their estimated costs and discover suitable optimization opportunities.

## Technology Choices

- Next.js provides frontend rendering and server-side API endpoints within a single application.
- TypeScript provides type safety across the workload schemas, pricing catalogue and calculation engine.
- Tailwind CSS supports a responsive and consistent interface.
- Vitest tests the deterministic calculation engine and input validation.
- PostgreSQL is planned for persistent reports and lead storage.
- Vercel is the planned deployment platform.

## Data Flow

1. Users enter workloads manually or describe them in natural language.
2. The AI intake endpoint extracts structured workload information.
3. The validated data is presented for user review.
4. The deterministic cost engine processes the approved workload using versioned pricing data.
5. The results dashboard presents costs, potential savings and recommendations.
6. Users can optionally save or share their reports.

## AI Cost and Security

AI requests will be handled exclusively on the server. The application will enforce schema validation, request size limits, timeouts, per-IP rate limiting and an atomic daily spending budget.

The manual workload editor will remain available when the AI service fails or exhausts its budget.

## Scalability

At 10,000 reports per day, Prompti would use indexed database queries, connection pooling, cached pricing data and asynchronous email delivery. AI intake would remain independently rate-limited, while deterministic calculations would require minimal computing resources.

## Implementation Status

The initial Next.js foundation, basic cost calculation engine, unit tests and continuous integration workflow have been implemented. Remaining components are planned and will be documented as implementation progresses.