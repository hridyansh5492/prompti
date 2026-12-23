# Prompti Development Log

This document summarises the development milestones of Prompti.
Detailed daily progress, challenges and learning are recorded
in BUILD_LOG.md.

## 20 December 2026 — Project Foundation

- Established the development environment and Git repository.
- Initialised Next.js, TypeScript and Tailwind CSS.
- Implemented the baseline cost calculator.
- Configured Vitest and GitHub Actions.
- Resolved dependency and generated TypeScript type issues.

## 21 December 2026 — Cost Optimization

- Researched LLM provider pricing and model capabilities.
- Implemented the model catalogue and multi-workload editor.
- Extended the deterministic optimization engine.
- Added cost comparisons and savings recommendations.
- Expanded automated test coverage.

## 22–23 December 2026 — AI and Backend

- Integrated Gemini for structured natural-language intake.
- Implemented schema validation and inferred-value indicators.
- Verified manual fallback when AI intake was disabled.
- Integrated Neon PostgreSQL for reports and leads.
- Implemented rate limiting, budget safeguards and email delivery.
- Added automated tests for AI intake, reports and lead capture.

## 23 December 2026 — Production Deployment

- Implemented dynamic Open Graph images and social metadata.
- Deployed Prompti to Vercel.
- Verified production AI intake and public report generation.
- Audited both primary pages using Lighthouse mobile mode.
- Addressed the identified landing-page color contrast issue.

## Current Status

Production URL: https://prompti-opal.vercel.app/

The latest mobile Lighthouse results are:

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---:|---:|---:|---:|
| Landing page | 95 | 100 | 100 | 100 |
| Analyze page | 89 | 100 | 100 | 100 |

Email delivery currently operates with Resend's restricted
test sender. Public report links remain available when email
delivery is unavailable.