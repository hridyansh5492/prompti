# Prompti Architecture

## Overview

Prompti is a web-based LLM cost optimization application that helps developers and businesses estimate API expenditure, identify optimization opportunities and share cost reports.

## Technology Choices

- **Next.js:** Unified frontend and server-side API development.
- **TypeScript:** Type safety across pricing data, workload structures and calculation logic.
- **Tailwind CSS:** Responsive and consistent user interfaces.
- **Vitest:** Automated testing of calculation logic, validation and API behaviour.
- **Zod:** Validation of user input and structured LLM responses.
- **Neon PostgreSQL:** Persistent report storage, private lead storage and atomic usage safeguards.
- **Gemini API:** Natural language workload extraction.
- **Resend:** Transactional report email delivery.
- **Vercel:** Planned production deployment platform.

## System Architecture

```mermaid
flowchart TD
    U[Visitor] --> UI[Next.js Interface]
    UI --> M[Manual Workload Editor]
    UI --> A[AI Intake API]
    A --> G[Rate Limit and Budget Guard]
    G --> L[Gemini API]
    L --> V[Zod Validation]
    V --> M
    M --> E[Deterministic Optimization Engine]
    P[Pricing Catalogue] --> E
    E --> R[Results Dashboard]
    R --> S[Reports API]
    S --> DB[(Neon PostgreSQL)]
    DB --> PUB[Public Report Page]
    R --> C[Lead Capture API]
    C --> DB
    C --> EM[Resend Email API]
```

## Data Flow

1. Visitors enter workload details manually or describe their workload in natural language.
2. The AI intake API validates the description, checks rate limits and reserves the maximum estimated API cost.
3. Gemini extracts structured workload information, which is independently validated using Zod.
4. Extracted values are presented for user review, with inferred fields clearly identified.
5. The deterministic optimization engine calculates costs, savings and suitable model alternatives using the pricing catalogue.
6. Results are displayed before any contact information is requested.
7. Users may create a public report or submit contact information to receive a report email.
8. Reports and private lead data are stored separately in PostgreSQL.

## Cost Optimization Architecture

| Component | Responsibility |
|---|---|
| `catalog.ts` | Model pricing and task-specific quality tiers |
| `cost.ts` | Baseline monthly cost calculation |
| `workload.ts` | Workload structures and validation |
| `optimize.ts` | Deterministic optimization calculations |
| `workload-editor.tsx` | Workload management, persistence and results |
| `prompt.ts` | AI workload extraction instructions |
| `schema.ts` | Structured input and output validation |
| `gemini.ts` | Server-side Gemini integration |
| `guards.ts` | Rate limiting and AI spending safeguards |
| `snapshot.ts` | Privacy-safe deterministic report snapshots |
| `saved-reports.ts` | Persistent report storage and retrieval |
| `leads.ts` | Private lead persistence |
| `email.ts` | Transactional email delivery |

The optimization engine evaluates model switching, routing, prompt caching, batch processing and a hypothetical Meterline commitment discount. Overlapping savings are not counted twice.

The pricing catalogue contains 21 models across six providers. Quality tiers and pricing assumptions are documented separately.

## Database Architecture

| Table | Responsibility |
|---|---|
| `reports` | Sanitized workload data and result snapshots |
| `leads` | Private contact information and delivery status |
| `rate_limits` | Per-IP request limits |
| `ai_daily_budget` | Daily AI spending reservations |
| `email_daily_budget` | Global daily email delivery allowance |
| `email_recipient_daily` | Per-recipient email delivery allowance |

Reports use unique UUIDs. Public reports exclude email addresses, company details and original workload names.

## AI Cost and Security

API credentials remain exclusively on the server and are stored in environment variables.

| Safeguard | Implementation |
|---|---|
| AI intake | 3 requests/minute/IP |
| Report creation | 10 requests/minute/IP |
| Lead capture | 2 requests/minute/IP |
| AI description length | Maximum 3,000 characters |
| AI spending allowance | $5 per UTC reservation day |
| Conservative AI reservation | $0.50 per attempted request |
| Gemini timeout | 18 seconds |
| Email timeout | 10 seconds |
| Email delivery allowance | 25 attempts/day |
| Recipient email allowance | 2 attempts/day |

IP addresses are pseudonymized using HMAC-SHA256. Atomic PostgreSQL operations enforce budget reservations and rate limits.

Failed AI requests retain their reservations for cost safety. Automatic retries and fallback model calls are not performed.

The application remains functional through the manual workload editor when AI intake is disabled, unavailable or exhausts its allowance.

## Transactional Email

Resend is used to deliver report links. Email delivery failure does not prevent report storage or access to the public report URL.

The current test sender supports delivery only to the registered account email address. A verified sending domain is required for unrestricted recipient delivery.

Public reports are unlisted but are not access-controlled. Anyone possessing the report URL can view its sanitized contents.

## Scalability

To support 10,000 reports per day, the application would benefit from indexed database queries, connection pooling, cached pricing data, asynchronous transactional email and scheduled cleanup of expired rate-limit records.

AI intake would remain independently rate-limited, while deterministic cost calculations would continue to require minimal computing resources.

This represents a proposed scaling architecture and has not been validated through production load testing.

## Implementation Status

### Implemented

- Next.js foundation and landing page.
- Pricing catalogue and model quality tiers.
- Deterministic cost optimization engine.
- Persistent multi-workload editor.
- AI-powered structured workload intake.
- PostgreSQL database integration.
- Rate limiting and AI spending safeguards.
- Public report persistence and retrieval.
- Private lead capture and transactional email integration.
- Automated testing and continuous integration.

### Remaining

- Dynamic Open Graph images and Twitter card metadata.
- Production deployment.
- Verified sending domain for general visitor email delivery.
- Lighthouse and final accessibility testing.
- Final assignment documentation and demonstration video.