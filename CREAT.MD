# CREAT.MD — Rolling continuity log

Newest entries first. This file is the project's session chat log and is refreshed automatically every 12 minutes by a scheduled task (see [README.md](README.md) §Standing Orders). Prior entries are never deleted.

### Session: 2026-12-02 — Archive guidance applied

- Added removal of browser-saved Brief Workspace examples and a read-only API deployment smoke command from the reviewed archive patches. Removed five redundant archive copies after checking their contents against `ae565d3`.

### Session: 2026-12-02 — Platform enrichment inbox cleanup

- Moved reviewed evidence to `archive/code-junction/` and open patches to its `backlog/` folder. The `CODE JUNCTION/` inbox retains `.gitkeep` for new platform handoffs.
- Carried forward the deployment health check, offline tutorial guidance, and the Hindi stage/export verification in the active runbook and browser smoke test.

### Session: 2026-12-02 — CODE JUNCTION enrichment

- Applied the compatible backend retry, request tracing, route rendering, workspace lookup, and CSP parity patches. Added a Markdown download for the paired-example library.
- Recorded the decision for every source file in the [CODE JUNCTION enrichment review](docs/CODE_JUNCTION_ENRICHMENT.md).

### Session: 2026-12-02 — Agent work reconciliation

- Fetched GitHub, fast-forwarded the working branch ten commits to `origin/main` (`ae565d3`), and reapplied the local drafting work. Resolved overlap in the route table and tutorial hand-off. The detached Kilo checkout was clean.
- Consolidated the two brief entry points into Brief Workspace. Kept the prior prototype URL and browser-saved pairs compatible, and used the existing citation gate for review export. Verified the brief provider receives redacted inputs in a mocked backend test.
- Imported three validated December tutorial pairs from `errata-and-brief-draft`. The library and drafting workspace now share the same JSON fixtures for all 33 Rajasthan examples. The live hand-off requires a healthy backend and the worked example remains available offline.
- Kept the FastAPI runtime and its current storage contracts. The side branch's Node skeleton, storage migration, and deploy proxy still need independent validation. The legal source promotion record remains pending.
- TypeScript, Ruff, the production build, 431 frontend tests, backend regression tests, and the Chrome smoke test passed. Generation tests used synthetic fixtures and a mocked provider.

### Session: 2026-11-30 — Tutorial hand-off gate, live URL & demo-count reconciliation

- **Path B for the tutorial hand-off** landed as `cac5cc9`: `artifacts/legal-luminaire/src/pages/TutorialPairDraftPage.tsx` now gates the live engine panel behind an explicit `VITE_API_URL` and shows a "requires local backend" notice instead of POSTing into the SPA catch-all — the public static deploy can't reach `POST /api/v1/legal/draft` and the CSP only allows `127.0.0.1:8000`.
- README now advertises the live demo at `legal-luminaire.netlify.app` with a deploy badge and documents `VITE_API_URL` in the configuration table; added `TUTORIAL_SHIP_RUNBOOK.md` (Phase 0 gate, three-commit plan, README patch).
- **Demo-case counts reconciled 26 → 61** across README, the Demo Browser banner (now derived from `ALL_DEMO_CASES.length`), the nav (`config/navigation.ts`), the hero card, and the help/manual pages (`AboutCreatorPage.tsx`, `DemoCaseBrowser.tsx`, `HowToUsePage.tsx`, `UserManualPrintPage.tsx`, `home/DemoModeCard.tsx`, `home/PremiumHeroBanner.tsx`), so the literals stop drifting from the data. 10 files changed, +231/−42.
- Outcome: session memory records a push of the project state to the remote `https://github.com/CRAJKUMARSINGH/legal-luminaire` to sync the tutorial corpus and documentation structures; no additional code or architectural changes were requested in that turn.

### Session: 2026-11-29 — Tutorial corpus real outputs + standing orders

- **"Make it produce real outputs"** — shipped a gate-shaped `body` for every productive draft across all 30 tutorial pairs (66 bodies, 689–2108 chars). Each opens with a `SYNTHETIC / DEMO — gate-shaped worked example; NOT filing-ready` header; unverified authority stays an explicit `[PENDING — …]` hole. Dormant drafts carry no body.
- Populated **82** statute entries with official India Code `sourceUrl`s; 46 left `null` (43 PENDING + 3 non-statute). No third-party domains.
- Wired the engine hand-off: added `initialQuery` / `initialDraftType` / `initialLanguage` props to `artifacts/legal-luminaire/src/components/draft-generator.tsx`, created `artifacts/legal-luminaire/src/pages/TutorialPairDraftPage.tsx` (route `/tutorial-pairs/:id`), and linked it from `TutorialPairsPage.tsx`.
- Regenerated the UI bundle from canonical JSON, updated the validator, tests, and `tutorial-data/README.md`. Static verification: `pairs=30 bodies=66 sourceUrls=82`, bundle mirrors JSON. Node/pnpm absent on this host, so verification is static.
- **Standing orders recorded** (see [README.md](README.md) §Standing Orders): (1) keep this session chat log in `CREAT.MD`, refreshed every 12 minutes; (2) keep folders always, even when empty; (3) protected folders `Attached_Assets/` and `CODE-JUNCTION/` must always exist and never be altered adversely.

### Session: 2026-11-27 — Launch baseline re-verification + landing-link fix

Re-ran the CODE-JUNCTION launch baseline against `fa4918b`. Protected folders (`Attached_Assets`, `CODE-JUNCTION`) are intact and untouched. Workspace typecheck is clean, all 388 frontend tests pass, and the production build succeeds (entry 616.05 kB minified / 183.16 kB gzipped). Fixed one broken landing-page link (`/demo-cases` → `/demo-browser` in `PremiumHeroBanner`) and confirmed every remaining landing-page link resolves to a defined route. Backend pytest and Ruff could not run: both backend venvs reference missing interpreters and the system Python is the non-functional Windows Store alias. See [the launch hardening report](LAUNCH_HARDENING_REPORT.md).
