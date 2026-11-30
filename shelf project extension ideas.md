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
| S1 | Lovable   | https://lovable.dev/projects/0b3156e0-0fa6-43c0-89f1-806a7d67f44b?view=files  | Login-gated editor SPA — unauthenticated fetch returns only the shell | Pending           |
| S2 | bolt.new  | (link shared in chat; not recorded in-repo)                                    | Preview — content to be re-supplied                                  | Pending           |
| S3 | UI Bakery | https://cloud.uibakery.io/dev/leto-baboon/hxA3C9wew0                           | Login-gated builder — unauthenticated fetch returns empty            | Pending           |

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

_No items captured yet — add rows as ideas are confirmed from the sources above._

| ID | Source | Surface | Idea | Value | Effort | Guardrails | Status |
|----|--------|---------|------|-------|--------|------------|--------|
| —  | —      | —       | —    | —     | —      | —          | —      |
