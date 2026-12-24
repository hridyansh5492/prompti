## Day 1 — 2026-12-19

**Hours worked:** 0

**Shipped today:** No development work was completed.

**Learned:** No new development-related learning recorded.

**Stuck on:** Took a day off before beginning the implementation.

**Tomorrow:** Set up the development environment, initialize
the Next.js project, create the Git repository and begin
implementing Prompti.

## Day 2 — 2026-12-20
**Hours worked:** 2-2.5 hours

**Shipped today:** 

Initial Next.js setup, Git repository
and project dependencies. 

Main landing page of prompti and initial architecture of it.

**Learned:** Learned about Github Actions more by Continous Integration and how to solve the issues with the help of AI, rather than panicking.

**Stuck on:** 

Seen Grammarly extension error as a major roadblock. It was just a small issue and resolved by just turning it off from extensions.

Also seen issues with vitetest as:

`npm install -D vitest` 
'npm error code ERESOLVE
npm error ERESOLVE could not resolve
npm error
npm error While resolving: vitest@5.1.2
npm error Found: @types/node@20.19.43
.
.
.
npm error For a full report see:
npm error /home/hridyansh/.npm/_logs/2026-12-20T18_37_19_699Z-eresolve-report.txt
npm error A complete log of this run can be found in: /home/hridyansh/.npm/_logs/2026-12-20T18_37_19_699Z-debug-0.log'

Resolved by this:

`npm install -D @types/node@24 vitest`
'npm warn ERESOLVE overriding peer dependency
npm warn While resolving: eslint-plugin-import@2.32.0
.
.
.
added 27 packages, changed 2 packages, and audited 378 packages in 8s
146 packages are looking for funding
  run `npm fund` for details
found 0 vulnerabilities'

Error made by me by replacing whole layout.tsx with this:

`export const metadata: Metadata = {
  title: "Prompti | Make every token count",
  description:
    "Discover potential cost savings across your LLM workloads.",
};`

Another potential problem I saw was that in mail i recieved about the Github Action created as ci.yml it was failing due start in Github Actions due to LayoutProps generation by layout.tsx error was like this:
`Error: src/app/layout.tsx(21,50): error TS2304: Cannot find name 'LayoutProps'.
Error: Process completed with exit code 2.`

Due to the fact being LayoutProps was generated inside .next/ locally, but Github Actions starts with a fresh checkout where these generated types were missing in the repository as in the .gitignore. Resolved by this `npm pkg set "scripts.typecheck=next typegen && tsc --noEmit"`

**Tomorrow:** Research LLM provider pricing, build the model catalogue, implement the multi-workload editor, and extend the cost engine with optimization strategies.

## Day 3 — 2026-12-21

**Hours worked:** 6-7hours

**Shipped today:**

- Integrated a pricing catalogue containing 21 LLM models across six providers.
- Documented pricing sources and task-specific model quality tiers.
- Implemented workload data structures and validation.
- Integrated the deterministic cost optimization engine with model switching, routing, prompt caching and batch processing.
- Added hypothetical Meterline commitment discount calculations.
- Added 12 additional automated tests for the optimization engine.
- Integrated a multi-workload editor with browser localStorage persistence.
- Added the cost optimization results dashboard and dedicated `/analyze` route.
- Connected the landing page to the workload analysis page.
- Updated the architecture documentation.

**Learned:** Continued improving my understanding of Git commit organization, separating application logic from frontend components, and using automated testing to verify changes throughout development.

**Stuck on:** No problem recorded as of today. Eveything went on pretty good.

**AI assistance:** Used ChatGPT for researching provider pricing, generating the initial Phase 2 implementation, integration guidance and testing. A detailed review of the generated implementation is planned before final submission.

**Tomorrow:** Implement AI-powered natural language workload intake, database integration, lead capture, API rate limiting and spending safeguards.

## Day 4 — 2026-12-22

**Hours worked:** 5-6 hours

**Shipped today:**

- Established Neon PostgreSQL connectivity.
- Implemented database schemas, per-IP rate limiting and atomic AI spending safeguards.
- Integrated Gemini-powered natural language workload intake with structured output validation.
- Added inferred-field indicators and manual fallback.
- Implemented public report creation and retrieval.
- Integrated private lead capture and transactional email delivery using Resend.
- Expanded automated test coverage to 52 tests.
- Verified database report and lead persistence.
- Updated architecture and testing documentation.

**Learned:** Learned how server-side LLM integration differs from deterministic calculations, how PostgreSQL can enforce atomic usage limits, and why AI-generated workload assumptions require human review.

**Stuck on:** Encountered a Next.js production build failure because the explicit Node.js runtime declaration was incompatible with Cache Components. Resolved it by removing the redundant runtime declaration. Gemini also inferred an ambiguous nightly workload volume incorrectly for a monthly interpretation, demonstrating the importance of inference labels and review.

A browser hydration attribute mismatch warning was observed during local testing and remains to be investigated.

**AI assistance:** Used ChatGPT for implementation guidance, code generation, test development, debugging and documentation. Locally integrated and verified the generated components.

**Tomorrow:** Implement rich public report previews, deploy Prompti, verify production functionality, complete the remaining assignment documentation and conduct final testing.

## Day 5 — 2026-12-23

**Hours worked:** 6-7 hours

**Shipped today:**

- Implemented dynamic Open Graph images for saved reports.
- Added Open Graph metadata and Twitter/X large-image cards.
- Successfully deployed Prompti to Vercel.
- Configured production environment variables.
- Verified manual workload analysis, Gemini intake,
  public report generation and lead capture in production.
- Observed email quota enforcement during production testing.
- Changed the production domain to useprompti.vercel.app
  while retaining a redirect from the original domain.
- Performed mobile Lighthouse audits on both primary pages.
- Resolved the landing-page color contrast issue.
- Added Lighthouse audit reports to the repository.
- Completed development, retrospective, landing copy,
  metrics, go-to-market and unit economics documentation.
- Started customer research outreach through LinkedIn.

**Learned:** Learned how Next.js full-stack deployments work on Vercel, how dynamic social sharing previews are generated, and how Lighthouse helps identify accessibility and performance issues.

**Stuck on:** The preferred Vercel subdomain was already assigned to another team, so I selected useprompti.vercel.app. The initial landing-page accessibility score was 95 due to insufficient button color contrast. After changing the background color, accessibility reached 100.

Email delivery is still limited by Resend's test sender. Customer interview outreach has not yet produced responses.

**AI assistance:** Used ChatGPT for deployment guidance, Lighthouse report analysis, documentation assistance and troubleshooting.

**Tomorrow:** Complete customer interviews where possible, finalize README and demonstration video, review the implementation, verify GitHub Actions and submit the assignment before the deadline.

## Day 6 — 2026-12-24

**Hours worked:** 6-7 hours

**Shipped today:** Completed the project documentation,
captured application screenshots, recorded and published
the demonstration video, and completed the final README.

**Learned:** Improved my understanding of project
presentation, documentation and product validation.

**Stuck on:** Despite outreach through LinkedIn and Reddit,
I was unable to secure the three required customer
interviews within the available time.

**Tomorrow:** Continue understanding the implementation,
collect genuine customer feedback and improve Prompti.