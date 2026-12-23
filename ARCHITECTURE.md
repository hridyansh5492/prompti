# Prompti Architecture

## Overview

Prompti is a web-based LLM cost optimization application that helps developers and businesses estimate API expenditure, identify optimization opportunities and share cost reports.

**Production URL:** https://useprompti.vercel.app/

## Technology Choices

- **Next.js:** Unified frontend and server-side API development.
- **TypeScript:** Type safety across pricing data, workload structures and calculation logic.
- **Tailwind CSS:** Responsive and consistent user interfaces.
- **Vitest:** Automated testing of calculation logic, validation and API behaviour.
- **Zod:** Validation of user input and structured LLM responses.
- **Neon PostgreSQL:** Persistent report storage, private lead storage and atomic usage safeguards.
- **Gemini API:** Natural language workload extraction.
- **Resend:** Transactional report email delivery.
- **Vercel:** Production hosting for the Next.js frontend, server-side API endpoints and dynamically generated report preview images.

The unified Next.js architecture was selected to reduce deployment complexity and avoid maintaining separate frontend and backend applications within the assignment's development timeline.

## System Architecture

```mermaid
flowchart TD
    U[Visitor] --> UI[Next.js Interface on Vercel]

    UI --> M[Manual Workload Editor]
    UI --> A[AI Intake API]

    A --> G[AI Rate Limit and Budget Guard]
    G --> DB[(Neon PostgreSQL)]
    G --> L[Gemini API]
    L --> V[Zod Validation]
    V --> M

    M --> LS[Browser Local Storage]
    M --> E[Deterministic Optimization Engine]
    P[Pricing Catalogue] --> E
    E --> R[Results Dashboard]

    R --> S[Reports API]
    S --> SV[Rate Limit, Validation and Recalculation]
    SV --> DB

    R --> C[Lead Capture API]
    C --> CV[Rate Limit and Validation]
    CV --> DB
    CV --> EG[Email Allowance Guard]
    EG --> DB
    EG --> EM[Resend Email API]

    DB --> PUB[Public Report Page]
    DB --> OG[Dynamic Open Graph Image Endpoint]

    PUB --> META[Social Sharing Metadata]
    META --> SOCIAL[Social Platform Preview]
    OG --> SOCIAL
```

## Data Flow

1. Visitors enter workload details manually or describe their workloads in natural language.
2. The AI intake API validates the description, checks rate limits and reserves a conservative estimated API cost.
3. Gemini extracts structured workload information, which is independently validated using Zod.
4. Extracted values are presented for user review, with inferred fields clearly identified.
5. Workload information is persisted locally in the browser.
6. The deterministic optimization engine calculates costs, savings and suitable model alternatives using the pricing catalogue.
7. Results are displayed before any contact information is requested.
8. Users may create a public report or submit contact information to receive a report email.
9. The server revalidates workload inputs and recalculates report results rather than trusting client-provided financial totals.
10. Sanitized reports and private lead data are stored separately in PostgreSQL.
11. Saved reports receive a unique public URL.
12. The Open Graph endpoint generates a 1200 × 630 PNG using the stored report's estimated savings.
13. Dynamic Open Graph and Twitter/X metadata reference the public report and its generated preview image.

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
| `api/og/[id]/route.tsx` | Dynamic Open Graph image generation |

The optimization engine evaluates model switching, routing, prompt caching, batch processing and a hypothetical Meterline commitment discount. Overlapping savings are not counted twice.

The pricing catalogue contains 21 models across six providers. Quality tiers and pricing assumptions are documented separately in `MODEL_TIERS.md` and `PRICING_SOURCES.md`.

Gemini is used exclusively for natural-language workload extraction. Cost calculations and optimization recommendations remain deterministic, reproducible and independently testable.

## API Architecture

| Endpoint | Method | Responsibility |
|---|---|---|
| `/api/intake` | POST | Extract structured workloads from natural language |
| `/api/reports` | POST | Validate, recalculate and save report snapshots |
| `/api/leads` | POST | Capture contact information and request report delivery |
| `/api/og/[id]` | GET | Generate a PNG preview for a saved report |
| `/report/[id]` | GET | Display a public saved report |

All external service credentials are handled by server-side code.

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

Saved report snapshots preserve the calculated estimates and pricing version associated with the original analysis.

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

IP addresses are pseudonymized using HMAC-SHA256. On Vercel, the application uses the platform-provided `x-vercel-forwarded-for` header and validates the extracted IP address.

Atomic PostgreSQL operations enforce budget reservations and rate limits.

Failed AI requests retain their reservations for cost safety. Automatic retries and fallback model calls are not performed.

The conservative reservation mechanism permits a maximum of ten AI intake attempts per UTC day under the current application-level budget.

This reservation limit applies to requests made through Prompti. A dedicated Gemini API key should be used so that unrelated applications do not consume the same provider account's budget outside these safeguards.

The application remains functional through the manual workload editor when AI intake is disabled, unavailable or exhausts its allowance.

## Transactional Email

Resend is used to deliver report links. Email delivery failure does not prevent report storage or access to the public report URL.

The current test sender supports delivery only to the registered account email address. A verified sending domain is required for general visitor email delivery.

Global and per-recipient email allowances reduce the risk of excessive transactional email requests.

Public reports are unlisted but are not access-controlled. Anyone possessing the report URL can view its sanitized contents.

## Production Deployment and Social Sharing

Prompti is deployed on Vercel:

https://useprompti.vercel.app/

Vercel hosts both the frontend and server-side API routes.

The `/api/og/[id]` endpoint retrieves a sanitized report snapshot and generates a dynamic PNG using Next.js `ImageResponse`.

The image displays:

- Potential annual savings.
- Current monthly expenditure.
- Optimized monthly expenditure.
- Prompti branding.

Public report pages include Open Graph metadata and Twitter/X `summary_large_image` cards.

The image endpoint does not require an additional generative AI service and does not expose private contact information.

This functionality supports organic distribution by allowing users to share their estimated savings through rich social media link previews.

The original deployment domain, `prompti-opal.vercel.app`, is configured to redirect visitors to the new production domain.

## Testing and Continuous Integration

Prompti uses Vitest to test deterministic calculations, workload validation, AI intake safeguards, report snapshots, lead capture and email controls.

GitHub Actions automatically runs linting, TypeScript validation and automated tests.

Production Lighthouse mobile audits were conducted for both the landing page and the workload analysis page. Both pages exceeded the assignment's required performance, accessibility and best-practice thresholds.

Detailed automated test coverage and Lighthouse results are documented in `TESTS.md`.

## Scalability

To support 10,000 reports per day, the application would benefit from:

- Indexed database queries.
- Efficient database connection pooling.
- Caching frequently accessed pricing data.
- Asynchronous transactional email delivery.
- Scheduled cleanup of expired rate-limit records.
- CDN caching of static assets and report preview images.
- Monitoring database latency, API failures and infrastructure costs.

The existing $5 daily AI reservation budget would allow up to ten intake attempts at the current conservative $0.50 reservation per attempt. At 10,000 reports per day, most analyses would therefore need to use the manual editor unless the AI budget were deliberately revised.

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
- Dynamic Open Graph images and Twitter/X card metadata.
- Production deployment on Vercel.
- Automated testing and continuous integration.
- Mobile Lighthouse audits and accessibility improvements.

### Limitations and Future Improvements

- General visitor email delivery requires a verified Resend sending domain.
- Model quality tiers are indicative and require application-specific benchmarking.
- AI intake may produce uncertain interpretations that require user review.
- High-traffic performance has not been validated through production load testing.
- Automated price-change alert delivery remains a future enhancement.
- Production product analytics have not yet been implemented.