# Legal Luminaire repository test report

**2 December 2026 · 6.9/10 release readiness.** The working tree based on `ae565d3` builds and passes the local core workflows. The public Netlify API check and both dependency audits failed. The score applies to the checkout tested, including its uncommitted changes.

## Score

| Area | Score | Evidence and deduction |
| --- | ---: | --- |
| Build and developer workflow | 1.7 / 2.0 | Frontend, test and script TypeScript checks, Ruff, and a fresh production bundle passed. The configured Windows pnpm shim failed to start. Local tests used installed binaries, so clean installation through the standard command remains unverified. |
| Navigation and workflows | 2.1 / 2.5 | 87 of 90 desktop probes rendered with no uncaught page errors. The three 404s were direct probes of features disabled by default. The Chrome smoke suite and four mobile viewport checks passed. Broader user simulation remains unmeasured. |
| Backend and data | 1.9 / 2.0 | Pytest reported 267 passed and 11 skipped. The 33-pair corpus and synthetic demo seeder passed validation. The skips concern legal-source promotions awaiting evidence. |
| Security and dependencies | 0.3 / 1.5 | The Node advisory scan flagged one critical transitive build dependency. Pip-audit flagged 15 of the 38 direct dependencies installed in the backend test interpreter. Backend authentication, ownership and citation-gate tests passed. |
| Accessibility and performance | 0.6 / 1.0 | Mobile keyboard menu worked. Axe found contrast and zoom issues. The route crawl found nested main landmarks. The entry JS exceeded the Vite chunk-warning threshold. |
| Hosted readiness | 0.3 / 1.0 | The documented Netlify homepage and brief URL returned HTTP 200. The health route returned HTML, so hosted drafting and provider status could not be verified through the public frontend. |
| **Total** | **6.9 / 10** | **Local demo passes. Hosted AI release has outstanding blockers.** |

## Local checks

- **Frontend:** 431 passing Vitest tests across 23 files. Application, test and script TypeScript configurations passed with `--noEmit`. Launch Ruff checks passed.
- **Backend:** 267 passed and 11 skipped. Coverage includes authorization, request IDs, rate limiting, redaction, and citation blocking. Generation tests used a mocked provider.
- **Production browser smoke:** Brief Workspace, all eight Hindi stages, saved example removal after reload, offline tutorial recovery, Safe Draft printing, bilingual export, and legacy routes passed.
- **Navigation:** Chrome rendered the Home route and loaded its Saraswati image. `/dashboard`, `/case/undefined/dashboard`, and `/brief-draft` redirected correctly. Direct probes of Citation Graph, Case Similarity and Judge Analytics returned 404 with their feature flags off. The sweep found no uncaught page errors or broken rendered images.
- **Data:** All 33 Rajasthan pairs passed fixture, manifest, and trap-index checks. The synthetic demo seeder contract passed. The corpus covers 17 of 20 stage/level combinations and includes seven Hindi inputs.

## Findings that affect release readiness

| Priority | Finding | Evidence |
| --- | --- | --- |
| Critical advisory | `cross-spawn@7.0.6` is flagged through `lib/api-spec → orval → execa`. The observed dependency path is build tooling. Application-level exploitability was outside the test scope. | [Lockfile](../pnpm-lock.yaml) · [GitHub advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) |
| High | Pip-audit reported 207 advisory rows across 15 installed direct dependencies, including duplicate advisory IDs. Versions flagged include Starlette 0.41.3, python-multipart 0.0.6, and pypdf 6.10.2. The observed multipart version is below the declared minimum, so this test environment has dependency drift. The audit describes the local interpreter, and the deployed Python versions remain unverified. | [Backend requirements](../artifacts/legal-luminaire/backend/requirements.txt) |
| High | The documented public `/api/v1/health` returned HTTP 200 with `text/html`; the read-only API smoke check failed. The live AI workflow could not be exercised through that origin. | [Netlify test target](https://legal-luminaire.netlify.app/api/v1/health) · [Deployment check](../scripts/smoke-api.mjs) |
| High | Axe 4.14.1 flagged contrast on 17 Home nodes, 13 Brief Workspace nodes, and 11 tutorial nodes. Some findings repeat across shared navigation. All three pages also inherit `maximum-scale=1`. | [Viewport configuration](../artifacts/legal-luminaire/index.html) · [Sidebar](../artifacts/legal-luminaire/src/components/layout/Sidebar.tsx) |
| Medium | Brief Workspace and the case drafting screen expose a nested `main` inside the app layout. `/brief-draft` inherits the same issue after redirect. | [Layout](../artifacts/legal-luminaire/src/components/layout/Layout.tsx) · [Brief Workspace](../artifacts/legal-luminaire/src/pages/BriefWorkspacePage.tsx) · [Drafting view](../artifacts/legal-luminaire/src/components/views/DraftingView.tsx) |
| Medium | The production entry chunk measures 615.56 kB minified and 183.25 kB gzip. Vite reported its size warning. Browser Web Vitals and Lighthouse targets remain unmeasured. | [Build configuration](../artifacts/legal-luminaire/vite.config.ts) |

## Remediation order

1. Resolve the Node advisory and build a clean, reproducible Python environment. Rerun both audits and the backend authorization, upload, and citation tests against the resolved versions.
2. Verify the hosted backend origin and API routing. Run the deployment smoke command against the public frontend, then exercise a synthetic brief end to end.
3. Enable page zoom, correct the affected colors, and keep one top-level main landmark. Repeat the automated and keyboard checks before measuring Web Vitals.

## Scope

The run used Windows, Node 26.5.0, Python 3.11, and installed Chrome. Browser tests used synthetic data and local network stubs. Coverage does not extend to the attachment's 251-user simulation, complete WCAG conformance, every feature-flag combination, or authenticated Lovable and UI Bakery deployments. Repository testing was conducted without changing application code or deploying it.
