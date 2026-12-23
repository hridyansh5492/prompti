# Prompti — Development Retrospective

## 1. The Hardest Bug I Encountered

One of the most challenging issues was the failure of
the GitHub Actions continuous integration workflow,
even though the project worked in my local development
environment.

The TypeScript compiler reported:

`TS2304: Cannot find name 'LayoutProps'.`

The error pointed to the root layout file. The important
difference between the two environments was that my
local Next.js development process had already generated
route-related TypeScript definitions inside the .next
directory. GitHub Actions, however, started from a fresh
repository checkout without those generated files.

Because .next is correctly excluded through .gitignore,
committing those generated files would not have been
an appropriate solution.

With assistance from ChatGPT, I identified the missing
type-generation step and updated the typecheck script:

`next typegen && tsc --noEmit`

This ensured that Next.js generated the required types
before TypeScript performed its validation.

The experience taught me that working locally does not
necessarily mean that a project is reproducible in a
clean environment. Continuous integration is valuable
because it exposes assumptions about dependencies and
generated files that may otherwise remain unnoticed.

I also became more comfortable reading error messages
and investigating their causes rather than treating
every failed build as a major setback.

## 2. A Decision I Reversed

During the implementation of the Gemini intake endpoint,
I initially included an explicit Node.js runtime
declaration:

`export const runtime = "nodejs";`

The intention was to make the execution environment
explicit, particularly because the application used
server-side dependencies, database operations and
Node.js functionality.

However, the production build failed because the
runtime route configuration was incompatible with
the enabled Next.js Cache Components configuration.

Rather than disabling Cache Components or changing
the application's overall configuration, I removed
the unnecessary runtime declaration and retained
the default runtime behavior.

This was a useful example of a decision where being
more explicit did not necessarily make the implementation
more reliable.

The later successful production build demonstrated
that the application could retain its existing Next.js
configuration without the redundant declaration.

I learned that configuration choices should be justified
by actual application requirements rather than added
simply because they appear to provide additional control.

The experience reinforced the importance of checking
framework compatibility, running production builds
during development and preferring the simplest solution
that satisfies the actual requirement.

## 3. Evolution of the AI Intake Prompt

Prompti uses Gemini to translate natural-language
workload descriptions into structured data rather than
allowing an LLM to calculate costs directly.

One early input described a support assistant processing
40,000 monthly chats and a nightly job that tagged
200,000 tickets.

Gemini successfully identified two workloads but inferred
that the ticket-tagging job processed 200,000 tickets
every night, producing an estimate of 6,000,000 monthly
requests.

Although this was one possible interpretation, the
original description did not establish the intended
monthly workload volume clearly enough.

The result highlighted a limitation of schema validation:
data can satisfy every structural requirement while
still reflecting an incorrect interpretation of the
user's intentions.

A later, more explicit customer support workload
specified the model, monthly requests and input and
output token counts. Gemini extracted these values
correctly and marked unspecified quality, repeated
prefix and batch eligibility values as inferred.

This reinforced the need for human review before
performing deterministic cost calculations.

A proposed system-prompt improvement is to distinguish
explicit workload frequencies from ambiguous scheduling
descriptions and avoid multiplying request volumes
without sufficient evidence.

The complete prompt, output schema, observed results
and further proposed improvements are documented in
PROMPTS.md.

## 4. How I Used AI Coding Tools

I used ChatGPT throughout the development of Prompti as
a coding assistant, learning resource and troubleshooting
partner.

It helped me plan the development phases, generate
implementation suggestions, understand framework behavior,
create automated tests and investigate error messages.

Rather than integrating the entire application in one
unverified operation, I implemented features in stages,
ran validation commands and committed completed work
incrementally.

One example of an incorrect AI-generated suggestion was
the explicit Node.js runtime declaration in the intake
route. Although it appeared reasonable, the production
build rejected it because Cache Components were enabled.

Reading the actual build output allowed me to identify
the incompatibility and remove the declaration.

I also verified several important behaviors independently,
including manual fallback with AI disabled, report and
lead persistence in Neon, and deployed-page accessibility
through Lighthouse.

I did not treat AI-generated conclusions as evidence
of successful testing, genuine customer research or
accurate business performance.

The application itself follows a similar principle:
Gemini is used for interpreting natural-language input,
while pricing calculations, validation and optimization
logic remain deterministic.

The project taught me that AI assistance is most useful
when combined with independent verification and a clear
understanding of the problem being solved.

## 5. Self-Assessment

The following ratings reflect my development experience
during this assignment and identify areas where I still
need improvement.

- **Discipline — 7/10:** I maintained incremental commits,
  documented development challenges and completed the
  implementation in phases, although starting earlier
  would have provided more time for customer research
  and final refinement.

- **Code quality — 7/10:** I used TypeScript, separated
  application responsibilities and maintained automated
  tests, but I still want to strengthen my independent
  understanding of the implementation and its edge cases.

- **Design sense — 8/10:** I built a consistent,
  responsive interface and addressed an accessibility
  issue identified during Lighthouse testing, although
  further user feedback could improve the experience.

- **Problem-solving — 8/10:** I worked through dependency
  conflicts, hydration warnings, CI errors and framework
  configuration incompatibilities by investigating the
  evidence rather than abandoning the implementation.

- **Product thinking — 6/10:** I considered workload
  uncertainty, honest savings estimates, lead qualification
  and report sharing, but these product assumptions require
  stronger validation through genuine customer conversations.

Overall, this assignment helped me understand the
difference between simply writing working code and
shipping a useful, documented and maintainable product.