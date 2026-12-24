# prompti

**Make every token count.**

prompti is a free LLM cost optimization platform that helps
developers, engineering teams and businesses understand their
AI API expenditure, compare models and identify potential
cost-saving opportunities.

Built for the Credex Web Development Internship — Round 1
Assignment.

**Live application:** [useprompti.vercel.app](https://useprompti.vercel.app/)

**Demo video:** [prompti v1.0 — Application Demonstration](https://github.com/hridyansh5492/prompti/releases/download/v1.0.0/prompti-demo.mkv)

## Features

- Model catalogue containing 21 LLM models across six providers.
- Multi-workload editor with browser-local persistence.
- AI-powered natural-language workload extraction using Gemini.
- Structured output validation and inferred-field indicators.
- Deterministic cost estimation and optimization recommendations.
- Model switching, prompt caching, batch processing and routing.
- Hypothetical Meterline committed-capacity discount estimates.
- Monthly and annual savings breakdown.
- Public report generation and sharing.
- Dynamic Open Graph images and Twitter/X card metadata.
- Private lead capture and transactional email integration.
- Server-side rate limiting and daily AI spending safeguards.
- Manual fallback when AI intake is unavailable.

## Screenshots

### Landing Page

![prompti landing page](docs/screenshots/landing.png)

### AI Workload Intake

![AI workload extraction](docs/screenshots/ai-intake.png)

### Optimization Results

![Cost optimization results](docs/screenshots/results.png)

### Public Report

![Shareable public cost report](docs/screenshots/public-report.png)

### Open Graph Preview

![Dynamic Open Graph preview](docs/screenshots/og-preview.png)

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web application |
| TypeScript | Type-safe application and calculation logic |
| Tailwind CSS | Responsive user interface |
| Zod | Input and structured output validation |
| Neon PostgreSQL | Reports, leads and atomic usage safeguards |
| Gemini | Natural-language workload extraction |
| Resend | Transactional email integration |
| Vitest | Automated testing |
| GitHub Actions | Continuous integration |
| Vercel | Production deployment |

## Quick Start

### Prerequisites

- Node.js 24
- npm
- Git
- Neon PostgreSQL database
- Gemini API key for optional AI intake
- Resend API key for optional email delivery

### 1. Clone and install

```bash
git clone https://github.com/hridyansh5492/prompti.git
cd prompti
npm ci
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Configure the following variables in `.env.local`:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `IP_HASH_SECRET` | Secret used to pseudonymize IP addresses |
| `GEMINI_API_KEY` | Server-side Gemini API credential |
| `AI_INTAKE_ENABLED` | Enables or disables AI intake |
| `APP_URL` | Base URL of the application |
| `RESEND_API_KEY` | Server-side Resend credential |
| `EMAIL_FROM` | Sender address for transactional emails |
| `EMAIL_TEST_RECIPIENT` | Permitted recipient when using Resend's test sender |

Generate a hashing secret using:

```bash
openssl rand -hex 32
```

For local development, use:

```env
APP_URL=http://localhost:3000
AI_INTAKE_ENABLED=false
```

Enable AI intake only after configuring the Gemini API key
and database safeguards.

Never commit `.env.local` or expose server-side credentials
through public environment variables.

### 3. Initialize the database

Create a Neon PostgreSQL database and execute the following
SQL migrations in order using the Neon SQL Editor:

1. `database/001_initial.sql`
2. `database/002_lead_delivery.sql`

These migrations establish report storage, lead storage,
rate limiting and usage-budget safeguards.

### 4. Start the application

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Production Deployment

prompti is deployed using Vercel.

To deploy another instance:

1. Import the GitHub repository into Vercel.
2. Select the Next.js framework preset.
3. Configure the required server-side environment variables.
4. Apply the PostgreSQL migrations.
5. Set `APP_URL` to the production domain.
6. Deploy and verify manual and AI-powered workflows.

## Decisions

### 1. Deterministic calculations instead of AI-generated costs

Gemini is used only for extracting structured workload
information. Financial calculations and optimization
recommendations are implemented in TypeScript to ensure
reproducibility, testability and explainability.

### 2. Versioned pricing catalogue instead of live pricing scraping

A documented pricing catalogue makes calculations predictable
and avoids dependence on external pricing websites during
each request. The trade-off is that pricing and model
capabilities require periodic maintenance.

### 3. User-reviewed AI extraction instead of automatic calculation

Natural-language descriptions can be ambiguous. Inferred fields
are identified and users must review extracted information
before calculating costs. This adds a review step but reduces
the risk of misleading estimates.

### 4. PostgreSQL safeguards instead of in-memory rate limiting

Database-backed rate limits and atomic spending reservations
provide shared safeguards across serverless instances.
This adds database dependency but avoids relying on
temporary process-local state.

### 5. Unlisted report URLs instead of mandatory authentication

Public report snapshots make sharing convenient without
requiring user accounts. The trade-off is that anyone
possessing the report URL can access its sanitized contents.
Private contact information is stored separately.

## Testing

Run all validation commands:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The project contains 52 automated tests across eight test files,
covering deterministic calculations, input validation, AI intake,
report snapshots, lead capture and email safeguards.

GitHub Actions runs linting, TypeScript validation and
automated tests on pushes to the main branch.

### Lighthouse Mobile Results

Production audits conducted on 23 December 2026:

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---:|---:|---:|---:|
| Landing page | 95 | 100 | 100 | 100 |
| Analyze page | 89 | 100 | 100 | 100 |

Both pages exceeded the assignment's required benchmarks.
The recorded audits were performed on the original production
domain before its rename.

Detailed test coverage and audit evidence are available
in [TESTS.md](TESTS.md).

## Limitations

- Savings are estimates, not guaranteed reductions in expenditure.
- Model quality tiers require application-specific benchmarking.
- Inferred workload values require user verification.
- The AI intake feature has a conservative daily reservation budget
  of $5 and remains optional.
- Resend's current test sender restricts delivery to the registered
  account email. General visitor delivery requires a verified
  sending domain.
- Public reports are unlisted, not access-controlled.
- Automated price-change notifications and production analytics
  are planned enhancements.

## Project Documentation

| Document | Description |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design and technical architecture |
| [DEVLOG.md](DEVLOG.md) | Development milestones |
| [BUILD_LOG.md](BUILD_LOG.md) | Daily development progress and learning |
| [RETRO.md](RETRO.md) | Project retrospective and AI assistance |
| [TESTS.md](TESTS.md) | Automated and manual testing |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Provider pricing references |
| [MODEL_TIERS.md](MODEL_TIERS.md) | Task-specific model quality tiers |
| [PROMPTS.md](PROMPTS.md) | AI intake prompt, schema and evaluation |
| [GTM.md](GTM.md) | Go-to-market strategy |
| [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md) | Illustrative business economics |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | Customer research status and outreach |
| [LANDING_COPY.md](LANDING_COPY.md) | Product messaging and FAQs |
| [METRICS.md](METRICS.md) | Proposed product success metrics |

## Author

**Hridyansh Sati**

Developed as part of the Credex Web Development Internship
Assignment, December 2026.