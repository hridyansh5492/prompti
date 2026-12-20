## Day 1 — 2026-12-20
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