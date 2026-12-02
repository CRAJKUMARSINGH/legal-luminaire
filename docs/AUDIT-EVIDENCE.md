# Release audit evidence

The [6.9/10 audit](AUDIT-REPORT-v1.0.md) records the checkout tested at the time. Apply the checks below to the integration branch before assigning a new score.

| Guide item | Current implementation and evidence to collect |
| --- | --- |
| P-00, P-C1 | [Brief Workspace](../artifacts/legal-luminaire/src/pages/BriefWorkspacePage.tsx) and [case drafting](../artifacts/legal-luminaire/src/components/views/DraftingView.tsx) are separate routes. Both use the [layout main landmark](../artifacts/legal-luminaire/src/components/layout/Layout.tsx). |
| P-A1, P-A2 | [The lockfile](../pnpm-lock.yaml) resolves `cross-spawn` to `7.1.2`. Run the Node audit and install the [backend requirements](../artifacts/legal-luminaire/backend/requirements.txt) in a clean environment before running `pip check`, `pip-audit`, and pytest. Record advisory exceptions and expected failures separately. |
| P-A3 to P-A5 | Run `pnpm smoke:hosted <origin>` for independent results for API health, the drafting deep link, the home-page security headers, and shell caching. The [manual Netlify workflow](../.github/workflows/netlify-release-smoke.yml) runs the same probes against production. Add `--allow-offline` for a frontend-only demo, or `--require-auth` or `--require-oidc` when those controls are enabled. Set `BUILD_REVISION` on the backend to the deployed commit. |
| P-B1, P-B2, P-B4 | Run the [browser smoke checks](../scripts/test_launch_browser.py) with `--axe-script` to check four routes, keyboard skip navigation, and the main landmark. |
| P-B3 | The [source consistency tests](../artifacts/legal-luminaire/backend/tests/test_legal11_consistency.py) expect a specific evidence-pending exception until the corresponding legal sources are promoted. Run `pytest -q -rx tests` to report the expected failures. An unexpected pass fails the suite and signals that the expectation needs review. |
| P-D1 to P-D3 | Build the frontend and run `pnpm run budget:bundle`. The [budget script](../scripts/check-bundle-budget.mjs) reads real JavaScript files and reports gzip sizes for the entry and static imports. |
| P-E1, P-E2, P-F1 | Run the browser smoke suite for route recovery and the [persona runner](../scripts/test_persona_matrix.py) for the 251 synthetic journeys. A sampled run establishes evidence for its sample only. |
| P-G1, P-G2 | Run `node scripts/doctor.mjs` and `pnpm install --frozen-lockfile` on Node 22. Capture each platform's result independently. |
| P-G3 | Run the manual [Lighthouse workflow](../.github/workflows/lighthouse.yml). It measures Home and Brief Workspace on the preview build and retains HTML and JSON reports even when a threshold fails. |

Use `requirements-dev.txt` for backend testing and `requirements.txt` for runtime-only installs. Both use the same backend constraints.

## Code Junction patch disposition

| Input | Treatment |
| --- | --- |
| `PATCH.MD`, `v.md`, `venice.md` | Reconciled into the changes above. Used the patched workspace lock, runtime API gateway, existing release checks, and a recovery screen for disabled routes. |
| Root 9.9 guide and Hercules guide and patch | Integrated frozen deploy installs, stricter CSP, lazy Copilot, release guard tests, and hosted smoke checks into existing entry points. The gateway returns JSON 503 in frontend-only mode. |
| Genspark guide and patch | Integrated the launcher fix, dependency constraints, accessibility changes, gateway behavior, and build checks. The verified lock already resolves the Node advisory. |
| `EMERGABT/Emer.md` | The actionable release guide requirements are covered by this index, the linked commands, and the measured results below. |
| Grok text files | Integrated the contributor gate, demo and Rajasthan onboarding, blocker cross-links, and safety-test references. Root folders with active dependencies and GitHub settings were kept in place. |
| Retool remediation bundle | Its seven repository remedies are covered above. The duplicate Retool viewer and its patch copies were retired after the release evidence moved into this file. |

## Verification on the integration branch

| Check | Result |
| --- | --- |
| Windows Node 22 / pnpm 10.11.0 | Clean `pnpm install --frozen-lockfile` passed in an isolated workspace with 646 packages. After the parallel `cross-spawn` update, the final lock passed `pnpm install --frozen-lockfile --lockfile-only`. |
| Node and Python dependency audits | The Node audit reported no known vulnerabilities with `cross-spawn` 7.1.2. Python reported no known vulnerabilities with the four documented ChromaDB exceptions. Linux Python requirements resolution and Windows `uv pip check` passed. |
| Typecheck, lint, and automated tests | Typecheck and Ruff passed. Vitest passed 448 tests. Pytest passed 267 tests with 11 expected failures tied to pending legal evidence. The demo-seeder contract passed and the tutorial validator checked all 33 pairs. |
| Production build and bundle | Build and budget passed. Entry JavaScript was 68.4 KiB gzip and the static entry graph was 188.5 KiB gzip. Rollup reported circular chunk warnings. |
| Browser accessibility and workflows | The final combined build passed offline browser smoke for bilingual export, drafting preview, and route recovery. Automated axe and single-landmark checks passed on four pages. |
| Synthetic browser journeys | 251 of 251 passed in local Chrome, covering 125 beginner, 75 intermediate, and 51 advanced journeys. |
| API gateway and public deployment | Local tests passed for JSON 503, POST forwarding, redirect handling, and multiple cookies. The independent public probes passed for the drafting deep link and shell caching. The health endpoint returned HTTP 200 HTML, and the homepage lacked the expected security and font headers. Live drafting remains unverified. |
| Lighthouse mobile preview | Home had median LCP 5.92 s, accessibility 97, and best practices 96. Brief Workspace had median LCP 5.67 s, CLS 0.21, and best practices 93. These exceeded the latency and stability budgets or fell below the required scores. The Home link named by Lighthouse was repaired after measurement. |

## Release sign-off

- Record the candidate commit, deployment ID, test date, and evidence links together.
- Verify the frozen installation and launch gate on Windows and Linux, then verify the required PR checks in GitHub.
- Verify the first-run demo, paired examples, case stages, English and Hindi drafting, and download on the candidate. Record the Fact-Fit, Citation Gate, redaction, and export results.
- Use the [blocker acceptance criteria](RELEASE_READINESS.md#open-blockers) for identity, case isolation, authoritative legal sources, and the documented dependency exceptions.
- Pass the hosted smoke checks, run a synthetic brief through the approved preview, and rerun Lighthouse before assigning a release score.

For rollback, keep the last known working frontend and backend revisions available and revert the relevant integration commit.
