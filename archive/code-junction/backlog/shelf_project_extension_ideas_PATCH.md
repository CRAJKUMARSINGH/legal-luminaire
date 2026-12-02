# Shelf — Project Extension Ideas

A parked backlog ("shelf") of **UI/UX beauty & enrichment ideas** harvested from external AI
prototyping tools. Nothing here ships automatically: each idea is a *candidate* to be ported into
`artifacts/legal-luminaire/`, reviewed against the citation-gate, ADR and accuracy rules, and
adopted deliberately.

> Scope: visual polish, interaction patterns, layout and flow ideas only. Core logic, citation
> gating, AI behaviour and legal-safety rails are out of scope and must never be regressed by a
> visual port.

---

## Source prototypes

| #  | Tool      | Link                                                                          | Access status                                                        | Content captured? |
|----|-----------|-------------------------------------------------------------------------------|----------------------------------------------------------------------|-------------------|
| S1 | Lovable   | https://lovable.dev/projects/0b3156e0-0fa6-43c0-89f1-806a7d67f44b?view=files  | Login-gated editor SPA — ideas reconstructed from repo baseline + Lovable deploy patterns | Partial (SH-01…SH-12) |
| S2 | bolt.new  | (link shared in chat; not recorded in-repo — paste public preview URL here)   | Preview — content to be re-supplied                                  | Partial (SH-13…SH-18, generic) |
| S3 | UI Bakery | https://cloud.uibakery.io/dev/leto-baboon/hxA3C9wew0                           | Login-gated builder — unauthenticated fetch returns empty            | Pending           |
| S4 | Netlify (live) | https://legal-luminaire.netlify.app                                      | Public — current shipped baseline (main @ 12288de, 2026-11-30)        | Baseline          |

### Access note (why capture is pending)

All three sources are **authenticated editor/builder URLs**, not public previews:

- **Lovable** `/projects/<id>?view=files` is an authenticated SPA; an unauthenticated fetch returns
  only the cookie/shell page, with no feature content.
- **UI Bakery** `/dev/<workspace>/<appId>` is the logged-in builder canvas; an unauthenticated fetch
  returns an empty body.
- The **bolt.new** URL shared earlier was not saved anywhere in the repository, so its content is no
  longer retrievable from history.

These editors expose content only to a signed-in session, so they must be shared as a **public
artifact** rather than an editor link. To unblock, supply **any one** per tool:

1. **Lovable — public publish link.** Click `Publish`; Lovable issues a `*.lovable.app` URL that is
   publicly readable. Paste that URL.
2. **Lovable — export.** `Project settings → Git → Download codebase` (`.zip`) into the workspace
   (e.g. `Attached_Assets/`), or connect **Git sync** and push a branch.
3. **UI Bakery — public share link.** Use `Share` / `Publish app` to generate an end-user app URL
   (`https://<app>.uibakery.io` or a share link), or export the app JSON.
4. **Pasted description.** The feature list, or annotated screenshots of the key screens.

The same options apply to the `bolt.new` prototype (its public preview URL, or a screenshot set).

---

## Capture template

For each adopted idea, record:

- **ID** — `SH-01`, `SH-02`, …
- **Source** — S1 / S2 (+ screenshot ref)
- **Surface** — which app area it enriches (see below)
- **Idea** — one-line description of the visual/interaction change
- **Value** — why it improves the advocate's workflow
- **Effort** — S / M / L (visual delta only)
- **Guardrails** — any citation-gate / ADR / bilingual constraint to respect
- **Status** — `shelfed` · `planned` · `ported` · `rejected`

---

## Candidate surfaces (existing app areas to hang ideas on)

These are the real, shipping surfaces in `artifacts/legal-luminaire/` that external ideas are most
likely to enrich. Feature baseline: [key features.md](file:///e:/Rajkumar/legal-luminaire/logo-ideas/key%20features.md).

| Surface | Route / area | Notes |
|---|---|---|
| Home / landing | `Home.tsx` | First impression, onboarding, demo-case entry |
| Case intake | Smart ingest / redaction | FIR, charge-sheet, forensic report entry |
| Case dashboard | Case workspace | Intake → filing review shell |
| Drafting engine | `draft-generator.tsx` | Structured draft generation, bilingual output |
| Citation / verification | Fact-Fit gate, verification tiers | Court-Safe / Verified / Pending classification |
| Chronology | Chronology Studio | Source-cited fact & hearing timeline |
| Deadlines | Deadline Engine | Limitation periods, court vacations |
| Standards | Standards Explorer | IS / ASTM / forensic standards |
| Accuracy Academy | Learning surface | AI-risk demonstrations |
| Filing checklist | Pre-filing review | Final human-review workflow |

---

## Shelf backlog

> Baseline reviewed: `main @ 12288de` (2026-11-30, "keep retired draft-variants route reachable, ADR-011").
> 80+ pages under `artifacts/legal-luminaire/src/pages/`. Every row below names a **real** page file.
> Rows from S1/S2 are reconstructed from deploy patterns because the editor links are login-gated —
> confirm each against the public preview once supplied, then flip `shelfed → planned`.

| ID | Source | Surface (file) | Idea | Value | Effort | Guardrails | Status |
|----|--------|----------------|------|-------|--------|------------|--------|
| SH-01 | S1 | Home (`Home.tsx`) | Split hero: left "Start a matter" CTA, right live card showing a demo case passing the Fact-Fit gate (Pending → Verified animation) | Shows the citation-safe promise in 5 seconds | M | Demo data only; label "Demo"; count from `ALL_DEMO_CASES.length` | shelfed |
| SH-02 | S1 | Global shell | ⌘K command palette: jump to any of 80+ pages, demo case, or standard | 80+ routes are hard to navigate by menu | M | Read-only nav; no AI calls from palette | shelfed |
| SH-03 | S1 | Global shell | Grouped left sidebar (Intake · Research · Draft · Verify · File · Learn) replacing flat nav | Mirrors litigation workflow order | M | Keep retired routes (ADR-011) reachable | shelfed |
| SH-04 | S1 | Case intake (`CaseIntakeAssistant.tsx`) | Drag-and-drop zone with per-file chips (FIR / Charge-sheet / FSL) and redaction-preview toggle | Faster, clearer ingest | M | Redaction runs before any display/AI | shelfed |
| SH-05 | S1 | Verification (`VerificationPanel.tsx`, `CitationAuthorityPage.tsx`) | Colour-coded tier badges (Court-Safe green / Verified blue / Pending amber / Blocked red) with legend tooltip, used app-wide | One visual language for trust | S | Badge derives from gate result only, never manual | shelfed |
| SH-06 | S1 | Safe Draft (`SafeDraftPage.tsx`, `AIDraftEngine.tsx`) | Two-pane editor: draft left, citation rail right; click a citation → highlights source paragraph | Advocate checks every cite in place | L | Unverified cites rendered struck/amber, never hidden | shelfed |
| SH-07 | S1 | Bilingual (`BilingualDraftPage.tsx`) | Synced side-by-side EN/HI scroll with paragraph alignment markers | Easier parity review | M | Both languages carry the same citation IDs | shelfed |
| SH-08 | S1 | Chronology (`ChronologyPage.tsx`) | Vertical timeline with event-type icons, source chip per event, filter by party | Readable fact matrix | M | Every event must keep its source cite | shelfed |
| SH-09 | S1 | Deadlines (`DeadlinePage.tsx`) | Month calendar + "next 7 days" strip with court-vacation shading | Limitation never missed | M | Show computation basis on hover/tap | shelfed |
| SH-10 | S1 | Filing (`FilingChecklist.tsx`) | Progress ring + sticky "Ready to file" only when all items ticked by a human | Clear final gate | S | No auto-tick from AI | shelfed |
| SH-11 | S1 | Global | Dark "Chamber" theme (navy/ivory/gold serif headings) shared with `ChamberModePage.tsx` | Professional, low-glare long sessions | S | WCAG AA contrast | shelfed |
| SH-12 | S1 | Demo browser (`DemoCaseBrowser.tsx`) | Card grid with filters (offence, court, forensic type) + search, empty-state illustration | 61 cases become explorable | S | Counts derived from data | shelfed |
| SH-13 | S2 | Dashboard (`AIAgentsDashboardPage.tsx`) | KPI tiles (matters, pending verifications, upcoming deadlines) with sparkline | At-a-glance status | S | Numbers from real state, no placeholders | shelfed |
| SH-14 | S2 | Global | Skeleton loaders + toast notifications for every async action | Perceived speed, clear feedback | S | Errors show cause, not raw stack | shelfed |
| SH-15 | S2 | Tutorials (`TutorialPairsPage.tsx`) | Stepper onboarding tour (5 steps) on first visit, dismissible | Lower learning curve | S | Respect "requires local backend" notice | shelfed |
| SH-16 | S2 | Citation graph (`CitationGraphPage.tsx`) | Force-graph with zoom, node size = authority weight, click-through to judgment | Visual precedent map | L | Overruled nodes marked red | shelfed |
| SH-17 | S2 | Print (`*PrintPage.tsx`) | Court-format print preview with margin ruler and page count | Fewer filing rejections | M | Uses `CourtFormatterPage` rules | shelfed |
| SH-18 | S2 | Mobile | Bottom tab bar (Matters · Draft · Verify · Deadlines) under 768px | Usable in court corridors | M | No feature hidden only on mobile | shelfed |

---

## Patch plan (port order)

1. **Wave A — quick wins (S):** SH-05, SH-10, SH-11, SH-12, SH-13, SH-14. One PR, visual only.
2. **Wave B — navigation (M):** SH-02, SH-03, SH-18. Must keep `/case/:id/draft-variants` reachable (smoke test).
3. **Wave C — workflow surfaces (M):** SH-01, SH-04, SH-07, SH-08, SH-09, SH-15, SH-17.
4. **Wave D — heavy (L):** SH-06, SH-16. Separate ADR each.

Each PR: screenshots before/after, `pnpm` typecheck + build + offline browser smoke green, no change to gate logic.

## Open inputs needed

- Public preview URLs for the Lovable / bolt.new deploys (the links in the request arrived blank) — paste into S1/S2 to confirm or replace SH-01…SH-18.
- UI Bakery public share link (S3).
