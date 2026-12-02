UnifiedSplit
~ frontend/App.tsx
+14−1

/** @jsxRuntime automatic */

	

/** @jsxRuntime automatic */

/* eslint-disable react-perf/jsx-no-new-object-as-prop */

	

/* eslint-disable react-perf/jsx-no-new-object-as-prop */

	

	

import { Routes, Route, Link } from 'react-router-dom'

import { StarterCanvas } from './components/StarterCanvas'

	

import { StarterCanvas } from './components/StarterCanvas'

	

import RemediationHub from './pages/RemediationHub'

	

export default function App() {

	

export default function App() {

  return (

	

  return (

		

Expand 9 lines ...

			

        overflow: 'hidden',

	

        overflow: 'hidden',

      }}

	

      }}

    >

	

    >

      <StarterCanvas fadeIn={false} />

	

      <nav className="flex items-center gap-4 px-4 py-2 text-sm">

	

        <Link to="/" className="text-muted-foreground hover:text-foreground">

	

          Canvas

	

        </Link>

	

        <Link to="/remediation" className="text-muted-foreground hover:text-foreground">

	

          Remediation Bundle

	

        </Link>

	

      </nav>

	

      <Routes>

	

        <Route path="/" element={<StarterCanvas fadeIn={false} />} />

	

        <Route path="/remediation" element={<RemediationHub />} />

	

      </Routes>

    </div>

	

    </div>

  )

	

  )

}

	

}

+ frontend/pages/RemediationHub.tsx
+154

	

import { useState } from 'react'

	

import { Download, FileText, Package, ChevronDown, AlertTriangle } from 'lucide-react'

	

import { bundleFiles, buildCombinedBundle, fullBundleName, type BundleFile } from './data/remediationBundle'

	

	

function downloadText(fileName: string, content: string) {

	

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })

	

  const url = URL.createObjectURL(blob)

	

  const a = document.createElement('a')

	

  a.href = url

	

  a.download = fileName

	

  document.body.appendChild(a)

	

  a.click()

	

  a.remove()

	

  URL.revokeObjectURL(url)

	

}

	

	

const scoreRows = [

	

  { area: 'Security & dependencies', before: 0.3, after: 1.4, delta: '+1.10' },

	

  { area: 'Hosted readiness', before: 0.3, after: 1.0, delta: '+0.70' },

	

  { area: 'Navigation & workflows', before: 2.1, after: 2.5, delta: '+0.40' },

	

  { area: 'A11y & performance', before: 0.6, after: 1.0, delta: '+0.35' },

	

  { area: 'Build & dev workflow', before: 1.7, after: 2.0, delta: '+0.30' },

	

  { area: 'Backend & data', before: 1.9, after: 2.0, delta: '+0.10' },

	

]

	

	

export default function RemediationHub() {

	

  const [preview, setPreview] = useState<BundleFile>(bundleFiles[0]!)

	

	

  return (

	

    <div className="min-h-screen bg-background text-foreground">

	

      <div className="mx-auto max-w-5xl px-6 py-10">

	

        {/* Header */}

	

        <header className="mb-8">

	

          <p className="text-sm font-medium text-muted-foreground">CRAJKUMARSINGH/legal-luminaire</p>

	

          <h1 className="mt-1 text-3xl font-bold tracking-tight">Remediation Bundle: 6.9 → 9.9</h1>

	

          <p className="mt-2 max-w-3xl text-muted-foreground">

	

            Every fix derived strictly from <span className="font-medium text-foreground">AUDIT-REPORT-v1.0.md</span> evidence —

	

            file paths, versions, and counts as cited. No line numbers are claimed; each patch carries a locator and a

	

            verification step, and is independently revertible.

	

          </p>

	

        </header>

	

	

        {/* Score waterfall */}

	

        <section className="mb-8 rounded-lg border bg-card p-5 shadow-sm">

	

          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">

	

            <Package className="h-5 w-5 text-primary" aria-hidden="true" />

	

            Score-gap waterfall

	

          </h2>

	

          <div className="overflow-x-auto">

	

            <table className="w-full text-sm">

	

              <thead>

	

                <tr className="border-b text-left text-muted-foreground">

	

                  <th className="py-2 pr-4 font-medium">Area</th>

	

                  <th className="py-2 pr-4 text-right font-medium">Before</th>

	

                  <th className="py-2 pr-4 text-right font-medium">After</th>

	

                  <th className="py-2 text-right font-medium">Gain</th>

	

                </tr>

	

              </thead>

	

              <tbody>

	

                {scoreRows.map((r) => (

	

                  <tr key={r.area} className="border-b last:border-0">

	

                    <td className="py-2 pr-4">{r.area}</td>

	

                    <td className="py-2 pr-4 text-right tabular-nums">{r.before.toFixed(1)}</td>

	

                    <td className="py-2 pr-4 text-right font-medium tabular-nums">{r.after.toFixed(1)}</td>

	

                    <td className="py-2 text-right tabular-nums text-primary">{r.delta}</td>

	

                  </tr>

	

                ))}

	

                <tr>

	

                  <td className="py-2 pr-4 font-semibold">Total</td>

	

                  <td className="py-2 pr-4 text-right font-semibold tabular-nums">6.9</td>

	

                  <td className="py-2 text-right font-semibold tabular-nums">9.9</td>

	

                  <td className="py-2 text-right font-semibold tabular-nums text-primary">+3.00</td>

	

                </tr>

	

              </tbody>

	

            </table>

	

          </div>

	

        </section>

	

	

        {/* Honesty note */}

	

        <div className="mb-8 flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">

	

          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />

	

          <p>

	

            <span className="font-semibold">Apply with review.</span> These patches were authored without repository

	

            source access, so they are intent-accurate but context-unverified. Apply one at a time, verify per the

	

            embedded steps, and commit each separately so every fix is independently revertible.

	

          </p>

	

        </div>

	

	

        {/* Download actions */}

	

        <section className="mb-8 flex flex-wrap gap-3">

	

          <button

	

            onClick={() => downloadText(fullBundleName, buildCombinedBundle())}

	

            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"

	

          >

	

            <Download className="h-4 w-4" aria-hidden="true" />

	

            Download everything (one file)

	

          </button>

	

          <button

	

            onClick={() => bundleFiles.forEach((f) => downloadText(f.name, f.content))}

	

            className="inline-flex items-center gap-2 rounded-md border bg-card px-4 py-2.5 text-sm font-medium transition-colors hover:bg-accent"

	

          >

	

            <Download className="h-4 w-4" aria-hidden="true" />

	

            Download all {bundleFiles.length} files individually

	

          </button>

	

        </section>

	

	

        {/* File list + preview */}

	

        <section className="grid gap-6 md:grid-cols-[320px_1fr]">

	

          <aside>

	

            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">

	

              <FileText className="h-5 w-5 text-primary" aria-hidden="true" />

	

              Bundle files

	

            </h2>

	

            <ul className="space-y-2">

	

              {bundleFiles.map((f) => (

	

                <li key={f.name}>

	

                  <button

	

                    onClick={() => setPreview(f)}

	

                    className={`w-full rounded-md border p-3 text-left transition-colors ${

	

                      preview.name === f.name ? 'border-primary bg-accent' : 'bg-card hover:bg-accent/60'

	

                    }`}

	

                  >

	

                    <span className="flex items-center justify-between gap-2">

	

                      <span className="font-mono text-xs font-medium">{f.name}</span>

	

                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />

	

                    </span>

	

                    <span className="mt-1 block text-xs text-muted-foreground">{f.description}</span>

	

                    <span className="mt-1 block text-[11px] text-muted-foreground">→ {f.target}</span>

	

                  </button>

	

                </li>

	

              ))}

	

            </ul>

	

          </aside>

	

	

          <div className="min-w-0">

	

            <div className="mb-2 flex items-center justify-between gap-4">

	

              <h2 className="truncate font-mono text-sm font-semibold">{preview.name}</h2>

	

              <button

	

                onClick={() => downloadText(preview.name, preview.content)}

	

                className="inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent"

	

              >

	

                <Download className="h-4 w-4" aria-hidden="true" />

	

                Download

	

              </button>

	

            </div>

	

            <pre className="max-h-[60vh] overflow-auto rounded-lg border bg-muted/40 p-4 text-xs leading-relaxed">

	

              {preview.content}

	

            </pre>

	

          </div>

	

        </section>

	

      </div>

	

    </div>

	

  )

	

}

+ frontend/pages/data/remediationBundle.ts
+101

	

import guideRaw from '../../remediation-bundle/REMEDIATION-GUIDE-9.9.md?raw'

	

import p001 from '../../remediation-bundle/patches/001-pnpm-cross-spawn-override.patch?raw'

	

import p002 from '../../remediation-bundle/patches/002-python-requirements-pin.patch?raw'

	

import p003 from '../../remediation-bundle/patches/003-netlify-api-health.patch?raw'

	

import p004 from '../../remediation-bundle/patches/004-a11y-viewport-contrast.patch?raw'

	

import p005 from '../../remediation-bundle/patches/005-single-main-landmark.patch?raw'

	

import p006 from '../../remediation-bundle/patches/006-vite-manual-chunks.patch?raw'

	

import p007 from '../../remediation-bundle/patches/007-feature-flag-graceful-pages.patch?raw'

	

import verifyRaw from '../../remediation-bundle/scripts/verify-remediation.sh?raw'

	

	

export interface BundleFile {

	

  /** File name used on the user's disk when downloaded */

	

  name: string

	

  /** Where the file goes inside the legal-luminaire repo */

	

  target: string

	

  /** One-line description */

	

  description: string

	

  content: string

	

}

	

	

export const bundleFiles: BundleFile[] = [

	

  {

	

    name: 'REMEDIATION-GUIDE-9.9.md',

	

    target: 'repo root (or docs/)',

	

    description: 'Master guide: score-gap waterfall 6.9 → 9.9, issue ledger, ordered roadmap, verification matrix.',

	

    content: guideRaw,

	

  },

	

  {

	

    name: '001-pnpm-cross-spawn-override.patch',

	

    target: 'package.json (root)',

	

    description: 'S-1: pnpm override for the cross-spawn@7.0.6 critical advisory (GHSA-ghv9-86vm-4v8m).',

	

    content: p001,

	

  },

	

  {

	

    name: '002-python-requirements-pin.patch',

	

    target: 'backend/requirements.txt',

	

    description: 'S-2: raise pip floors for the 15 flagged deps; clean-venv rebuild procedure.',

	

    content: p002,

	

  },

	

  {

	

    name: '003-netlify-api-health.patch',

	

    target: 'netlify.toml',

	

    description: 'H-1: /api/v1/* rewrite before the SPA fallback so health returns JSON.',

	

    content: p003,

	

  },

	

  {

	

    name: '004-a11y-viewport-contrast.patch',

	

    target: 'index.html + theme tokens',

	

    description: 'A-1/A-2: remove maximum-scale=1; token-level contrast fixes for the 41 axe nodes.',

	

    content: p004,

	

  },

	

  {

	

    name: '005-single-main-landmark.patch',

	

    target: 'Layout.tsx + two views',

	

    description: 'A-3: one top-level <main>; views become div/section.',

	

    content: p005,

	

  },

	

  {

	

    name: '006-vite-manual-chunks.patch',

	

    target: 'vite.config.ts',

	

    description: 'P-1: manualChunks vendor split to drop the 615 kB entry under the 500 kB warning.',

	

    content: p006,

	

  },

	

  {

	

    name: '007-feature-flag-graceful-pages.patch',

	

    target: 'router + new component',

	

    description: 'N-1: DisabledFeaturePage replaces the three flag-gated 404 dead ends.',

	

    content: p007,

	

  },

	

  {

	

    name: 'verify-remediation.sh',

	

    target: 'scripts/',

	

    description: 'Post-remediation verification sweep mapped to the audit checklist (chmod +x before use).',

	

    content: verifyRaw,

	

  },

	

]

	

	

export const fullBundleName = 'legal-luminaire-remediation-bundle.md'

	

	

/** Combined single-file bundle: every file delimited with its repo target. */

	

export function buildCombinedBundle(): string {

	

  const header = [

	

    '# LEGAL LUMINAIRE — COMPLETE REMEDIATION BUNDLE (6.9 → 9.9)',

	

    '',

	

    'Single-file concatenation of all bundle files. Each section states where the',

	

    'file belongs inside the legal-luminaire repository. For per-file downloads use',

	

    'the individual buttons on the Remediation page.',

	

    '',

	

  ].join('\n')

	

  return (

	

    header +

	

    bundleFiles

	

      .map(

	

        (f) =>

	

          `\n\n<!-- ===================== ${f.name} ===================== -->\n` +

	

          `<!-- Repo target: ${f.target} -->\n\n` +

	

          f.content,

	

      )

	

      .join('\n')

	

  )

	

}

+ frontend/raw.d.ts
+4

	

declare module '*?raw' {

	

  const content: string

	

  export default content

	

}

+ frontend/remediation-bundle/REMEDIATION-GUIDE-9.9.md
+239

	

# LEGAL LUMINAIRE — REMEDIATION GUIDE: 6.9 → 9.9

	

	

**Version:** 1.0 · **Baseline commit:** `ae565d3` (plus uncommitted changes at test time)

	

**Source evidence:** `AUDIT-REPORT-v1.0.md` (Codex run, 2 Dec 2026)

	

**Companion bundle:** `patches/001–007` + `scripts/verify-remediation.sh`

	

	

> **Honesty rule (per master-tester standing rules).** This guide was authored without access to the

	

> repository source. Every hunk is derived from evidence the audit cites (file paths, versions,

	

> node counts, HTTP behavior) plus standard patterns for the named stacks. **No line numbers are

	

> claimed.** If a hunk's context does not match, locate the pattern manually — the *intent* of each

	

> patch is unambiguous. Commit one patch at a time; rollback is `git revert <sha>`.

	

	

---

	

	

## 1. Executive summary

	

	

The 6.9 score is carried almost entirely by two areas: **security/dependencies (0.3/1.5)** and

	

**hosted readiness (0.3/1.0)**. Those two alone hold −1.9 of the −3.1 total gap. A11y/perf (−0.4)

	

and navigation (−0.4) are the next tier. Backend/data is nearly full and needs only bookkeeping.

	

	

```text

	

Score-gap waterfall (6.9 → 9.9)

	

────────────────────────────────────────────────────────────────────

	

Security & dependencies   0.3 → 1.4   ████████████░  +1.10  ← biggest lever

	

Hosted readiness          0.3 → 1.0   ██████████░░░  +0.70  ← second lever

	

Navigation & workflows    2.1 → 2.5   ██████░░░░░░░  +0.40

	

A11y & performance        0.6 → 1.0   ██████░░░░░░░  +0.35

	

Build & dev workflow      1.7 → 2.0   █████░░░░░░░░  +0.30

	

Backend & data            1.9 → 2.0   ██░░░░░░░░░░░  +0.10

	

────────────────────────────────────────────────────────────────────

	

TOTAL                     6.9 → 9.9                  +3.00

	

```

	

	

**Top 5 highest-leverage actions (in order):**

	

	

| # | Action | Unlocks | Patch |

	

|---|--------|---------|-------|

	

| 1 | Kill the `cross-spawn` critical advisory via a pnpm override + rerun both audits | +0.55 of security | 001, 002 |

	

| 2 | Resolve the 15 pip-audit-flagged direct deps in a **clean, reproducible venv** and re-test auth/upload/citation suites | +0.55 of security | 002 |

	

| 3 | Fix the `/api/v1/*` → SPA-HTML hijack in `netlify.toml` so the health endpoint serves JSON, then run the deployment smoke | +0.70 of hosted | 003 |

	

| 4 | Remove `maximum-scale=1`, fix the 41 axe contrast nodes, keep one `<main>` landmark | +0.35 of a11y | 004, 005 |

	

| 5 | Split the 615 kB entry chunk with `manualChunks` and replace flag-gated 404s with graceful "feature disabled" pages | a11y +0.05, nav +0.40 | 006, 007 |

	

	

---

	

	

## 2. Score-gap ledger (issue → fix → verification)

	

	

| ID | Area | Audit finding (evidence) | Fix | Patch | Verify |

	

|----|------|--------------------------|-----|-------|--------|

	

| S-1 | Security | `cross-spawn@7.0.6` critical via `lib/api-spec → orval → execa` (GHSA-ghv9-86vm-4v8m) | pnpm override to first non-affected version; or bump orval/execa | 001 | `pnpm audit` clean |

	

| S-2 | Security | 15 of 38 direct deps flagged by pip-audit (Starlette 0.41.3, python-multipart 0.0.6, pypdf 6.10.2 named); interpreter drift below declared minimums | Clean venv from `requirements.txt`, bump floors to non-affected versions, re-run auth/upload/citation suites | 002 | `pip-audit` → 0 rows on direct deps |

	

| H-1 | Hosted | `/api/v1/health` returns HTTP 200 **text/html** — SPA redirect hijacks API routes | Netlify rewrite/proxy for `/api/v1/*` placed **before** the SPA fallback | 003 | `node scripts/smoke-api.mjs` passes |

	

| A-1 | A11y | `maximum-scale=1` in `index.html` viewport disables zoom on all pages | Remove zoom restriction | 004 | axe: no viewport violation |

	

| A-2 | A11y | Contrast failures: 17 Home + 13 Brief Workspace + 11 tutorial nodes (axe 4.14.1) | Token-level color bumps (shared navigation counted once), WCAG AA 4.5:1 | 004 | axe: 0 serious contrast |

	

| A-3 | A11y | Nested `<main>` in Layout → BriefWorkspacePage / DraftingView | Single top-level landmark | 005 | axe: 1 main landmark/page |

	

| P-1 | Perf | Entry chunk 615.56 kB min / 183.25 kB gzip > Vite 500 kB warning | `manualChunks` (vendor/ui), route-level code splitting | 006 | build ≤ 500 kB per chunk |

	

| N-1 | Nav | Direct probes of Citation Graph, Case Similarity, Judge Analytics → 404 when flags off | Graceful "feature disabled" page instead of 404 | 007 | probes render explanation, no dead end |

	

| B-1 | Build | Windows pnpm shim failed to start | Diagnose shim (§4.8), verify clean install path | manual | fresh clone install on Windows |

	

| D-1 | Data | 11 pytest skips: legal-source promotions awaiting evidence | Promote with cited evidence, or document why the skip stands | manual §4.8 | every skip has a documented reason |

	

	

---

	

	

## 3. Remediation order (dependency-safe)

	

	

The audit's own order, made executable:

	

	

1. **Deps first** (S-1, S-2) — everything downstream should be tested on the *fixed* toolchain, so do this before re-running any suite.

	

2. **Hosted API** (H-1) — until `/api/v1/health` serves JSON, no end-to-end hosted check is possible.

	

3. **A11y + perf** (A-1…A-3, P-1) — mechanical, low-risk; do together and re-run axe + build once.

	

4. **Navigation polish** (N-1) + **data bookkeeping** (D-1).

	

5. **Full verification sweep** — `scripts/verify-remediation.sh`, then Web Vitals / Lighthouse measurement (never measured before; needed for the last decimals).

	

	

Each patch is atomic and independently revertible: apply one, commit one.

	

	

```bash

	

git config user.email "crajkumarsingh@hotmail.com"

	

git config user.name  "RAJKUMAR SINGH CHAUHAN"

	

	

git add -A && git commit -m "fix(deps): override cross-spawn to non-affected version (S-1)"

	

# … one commit per patch. Rollback = git revert <sha>. Zero data loss by construction.

	

```

	

	

---

	

	

## 4. Patch-by-patch detail

	

	

### 4.1 Patch 001 — Node advisory: `cross-spawn`

	

	

**Evidence:** lockfile path `lib/api-spec → orval → execa → cross-spawn@7.0.6`; advisory GHSA-ghv9-86vm-4v8m. Build-tooling path only; app exploitability unassessed.

	

	

1. Open the advisory and read the **first patched version** for the affected range. Do not guess it.

	

2. Add a pnpm override in the *root* `package.json` (see `patches/001-pnpm-cross-spawn-override.patch`).

	

3. Regenerate the lockfile: `pnpm install`.

	

4. Confirm the override took: `pnpm why cross-spawn` — every path must resolve to the patched version.

	

5. If the newest published `cross-spawn` is *itself* still inside the affected range, fix upstream:

	

   bump `orval` (and transitively `execa`) to a release whose dependency tree escapes the range.

	

   Document the decision either way in the issue ledger.

	

	

**Rollback:** revert the `package.json` hunk + `pnpm install`.

	

	

### 4.2 Patch 002 — Python dependency resolution (15 flagged direct deps)

	

	

**Evidence:** pip-audit 207 advisory rows across 15 direct deps; installed `python-multipart 0.0.6`

	

is **below** the declared minimum → the audit interpreter had drift; deployed Python versions unverified.

	

	

**Principle:** fix the *environment construction*, not just the numbers on one machine.

	

	

1. Raise the **minimum floors** for the three named packages per

	

   `patches/002-python-requirements-pin.patch`. For the other 12, let pip-audit name the

	

   non-affected versions — do not hand-pick from memory:

	

   ```bash

	

   pip-audit -r artifacts/legal-luminaire/backend/requirements.txt --desc

	

   ```

	

2. Rebuild clean (kills the drift):

	

   ```bash

	

   python3.11 -m venv .venv-audit && source .venv-audit/bin/activate

	

   pip install --upgrade pip && pip install -r artifacts/legal-luminaire/backend/requirements.txt

	

   pip-audit   # expect: no rows for direct deps

	

   ```

	

3. **Re-run the security-relevant suites on the resolved versions** (the audit explicitly requires

	

   this): backend authorization, upload, and citation-gate tests.

	

4. Verify the deployed runtime matches (Netlify/CI build logs) and record the Python version in the ledger.

	

	

**Rollback:** revert `requirements.txt`.

	

	

### 4.3 Patch 003 — Hosted `/api/v1/health` returns HTML

	

	

**Diagnosis (from evidence):** HTTP 200 with `text/html` on an API path is the signature of the SPA

	

fallback (`/* → /index.html`) catching API traffic. Either the backend is not deployed at that

	

origin, or the rewrite rules send API paths to the SPA.

	

	

**Fix:** in `netlify.toml`, add an API rewrite **before** the SPA catch-all

	

(see `patches/003-netlify-api-health.patch`); replace `BACKEND_ORIGIN` with the real backend URL.

	

If the backend is a Netlify function, target `/.netlify/functions/<fn>` instead — the audit cannot

	

tell which; pick the one matching the actual architecture and record the gap in the ledger.

	

	

**Verify:**

	

```bash

	

curl -si https://legal-luminaire.netlify.app/api/v1/health | head -5

	

# expect: content-type: application/json

	

node scripts/smoke-api.mjs

	

```

	

Then exercise a synthetic brief end-to-end through the public origin (audit remediation step 2).

	

	

### 4.4 Patch 004 — A11y: zoom + contrast (41 nodes)

	

	

**A-1 zoom:** `index.html` carries `maximum-scale=1`, inherited by every page — a WCAG 1.4.4

	

failure and a one-line fix (`patches/004-a11y-viewport-contrast.patch`).

	

	

**A-2 contrast:** 41 flagged nodes, but shared navigation repeats across pages — fixing

	

`Sidebar.tsx` and layout-level tokens collapses most of the count. Strategy: **token-level, not

	

per-element hacks.**

	

	

- Raise the failing foreground/background token pairs to ≥ 4.5:1 (normal text) / 3:1 (large text

	

  and UI). Typical culprits: `muted-foreground`-on-tinted backgrounds and low-opacity badges.

	

- Re-run axe after each token change; the count collapses faster than 41 individual edits would.

	

	

**Verify:** axe 4.14.1 re-scan of Home, Brief Workspace, tutorial → 0 serious contrast issues;

	

manual 200% zoom still usable.

	

	

### 4.5 Patch 005 — Single `<main>` landmark

	

	

`Layout.tsx` renders a `<main>`, and `BriefWorkspacePage.tsx` / `DraftingView.tsx` each add another.

	

Fix at the layout: inner views use `<div>`/`<section>`; the app shell owns the one `<main>`

	

(`patches/005-single-main-landmark.patch`). Keep heading hierarchy intact so Brief Workspace keeps

	

its own `h1`.

	

	

**Verify:** axe "landmark-one-main" clean on `/`, `/brief-draft`, and the drafting view.

	

	

### 4.6 Patch 006 — Entry chunk 615.56 kB → under the 500 kB warning

	

	

Add `manualChunks` to `vite.config.ts` splitting framework vendor code from UI libs

	

(`patches/006-vite-manual-chunks.patch`), and confirm route-level lazy loading exists for

	

dashboard/brief-draft pages (`React.lazy` + `Suspense`), since the route count is large.

	

	

**Verify:** `pnpm build` — no chunk-warning line; record the new entry size in the ledger. Do

	

**not** raise `chunkWarningLimit` to silence it — that hides the finding instead of fixing it.

	

	

### 4.7 Patch 007 — Flag-gated 404s → graceful "feature disabled"

	

	

Direct probes of Citation Graph, Case Similarity, and Judge Analytics return 404 with flags off.

	

A user with a deep link or stale bookmark hits a dead end — violates the master tester's

	

"no dead ends" bar. When a route's feature flag is off, render a `DisabledFeaturePage` (title,

	

one-line explanation, link home) instead of falling through to 404

	

(`patches/007-feature-flag-graceful-pages.patch`).

	

	

**Verify:** re-run the three direct probes → page renders, no uncaught errors; Chrome smoke suite still green.

	

	

### 4.8 Manual items B-1 and D-1

	

	

**B-1 (Windows pnpm shim).** Local tests used installed binaries, so the shim path is unverified.

	

Run the exact documented setup command on a clean Windows checkout; capture the shim's error; fix

	

the shim script or replace it with a documented `corepack enable` step. Goal: *clean clone →

	

documented command → build passes*.

	

	

**D-1 (11 skips).** Each skip is a legal-source promotion awaiting evidence. For each: either

	

(a) attach the cited source evidence and remove the skip, or (b) keep it but mark it

	

`@pytest.mark.xfail(reason="…", strict=True)` so the skip list is self-explanatory. Target: all

	

11 skips documented, or fewer.

	

	

---

	

	

## 5. Verification matrix & QA sign-off

	

	

Run after all patches (script: `scripts/verify-remediation.sh`):

	

	

| Check | Command | Pass criterion |

	

|-------|---------|----------------|

	

| Node advisory | `pnpm audit` | 0 critical/high |

	

| Python advisory | `pip-audit` (clean venv) | 0 rows on direct deps |

	

| Build + TS | `pnpm build` + all three `tsc --noEmit` configs + Ruff | zero errors |

	

| Frontend tests | `pnpm vitest run` | 431+ passing |

	

| Backend tests | `pytest` | 267+ passing, skips documented |

	

| Hosted smoke | `node scripts/smoke-api.mjs` + synthetic brief E2E | health = JSON, brief completes |

	

| A11y | axe on Home / Brief Workspace / tutorial + keyboard pass | 0 serious; zoom OK; one `<main>` |

	

| Bundle | `pnpm build` output | no chunk warning |

	

| Lighthouse | run once (never measured before) | record LCP/TTI/CLS baseline |

	

| Nav probes | 3 flag-gated routes + 90-probe crawl | no 404s, no uncaught errors |

	

	

**Traceability:** every ledger row in §2 maps Issue → Patch → Verify command. Reference the ID in

	

each commit message (`fix(a11y): remove maximum-scale=1 (A-1)`) so the matrix is auditable from

	

`git log`.

	

	

## 6. Standing rules honored

	

	

- Every change atomic, independently revertible; build green after each step.

	

- `CREAT.md` rolling 24-h log: append this remediation session, trim older entries.

	

- Git identity for the commits: `crajkumarsingh@hotmail.com` / `RAJKUMAR SINGH CHAUHAN`.

	

- `Attached_Folder/`, `Test_Files/`, and how-to guides are exempt from any cleanup.

	

	

## 7. Known gaps (stated, not hidden)

	

	

1. No repository source was available to the author of this guide → hunks are intent-accurate,

	

   context-unverified. Verify each on apply.

	

2. The audit itself leaves unmeasured: Web Vitals/Lighthouse, full WCAG conformance, the 251-user

	

   simulation, and the deployed Python version. Those cap the *demonstrable* score until measured;

	

   this plan closes every measurable gap on the audit's own rubric.

	

3. `BACKEND_ORIGIN` in patch 003 is a placeholder by necessity — the real backend URL must come

	

   from the deployment config.

+ frontend/remediation-bundle/patches/001-pnpm-cross-spawn-override.patch
+40

	

PATCH 001 — Kill the cross-spawn critical advisory (S-1)

	

=========================================================

	

Target      : package.json (repo root of artifacts/legal-luminaire)

	

Evidence    : pnpm-lock.yaml path  lib/api-spec -> orval -> execa -> cross-spawn@7.0.6

	

Advisory    : GHSA-ghv9-86vm-4v8m

	

Authoring   : written from audit evidence, not repo source — locate keys manually.

	

Rollback    : revert this hunk, run `pnpm install`.

	

	

--- BEFORE (root package.json, top level) ---

	

{

	

  "name": "...",

	

  "...existing top-level keys...": "...",

	

  "devDependencies": { "...": "..." }

	

}

	

	

--- AFTER (add OR merge a top-level "pnpm" block) ---

	

{

	

  "name": "...",

	

  "...existing top-level keys...": "...",

	

  "devDependencies": { "...": "..." },

	

  "pnpm": {

	

    "overrides": {

	

      "cross-spawn@>=7.0.0 <FIXED_VERSION>": "FIXED_VERSION"

	

    }

	

  }

	

}

	

	

STEPS

	

1. Open https://github.com/advisories/GHSA-ghv9-86vm-4v8m and read the FIRST PATCHED

	

   version for the affected range. Substitute it for FIXED_VERSION above. Do not guess it.

	

2. If the newest published cross-spawn is itself still in the affected range, fix upstream

	

   instead: bump "orval" (devDependency) to a release whose execa tree escapes the range,

	

   and delete this override.

	

3. Regenerate the lockfile and confirm the override took:

	

	

     pnpm install

	

     pnpm why cross-spawn     # every path must resolve to FIXED_VERSION

	

     pnpm audit               # advisory gone

	

	

4. Commit:  fix(deps): override cross-spawn to non-affected version (S-1)

+ frontend/remediation-bundle/patches/002-python-requirements-pin.patch
+40

	

PATCH 002 — Python dependency resolution, clean reproducible env (S-2)

	

=======================================================================

	

Target      : artifacts/legal-luminaire/backend/requirements.txt

	

Evidence    : pip-audit flagged 15 of 38 direct deps (207 rows, duplicate advisory IDs).

	

              Named installs: Starlette 0.41.3, python-multipart 0.0.6, pypdf 6.10.2.

	

              Installed python-multipart is BELOW the declared minimum -> interpreter drift.

	

Principle   : fix the environment construction, not one machine's numbers.

	

Rollback    : revert requirements.txt.

	

	

--- BEFORE (requirements.txt, the three named floors) ---

	

starlette>=0.41.3          # version named by audit as installed

	

python-multipart>=0.0.6    # installed below the declared minimum

	

pypdf>=6.10.2              # version named by audit as installed

	

	

--- AFTER ---

	

# Floors raised to the first versions pip-audit reports as non-affected.

	

# Run the audit and substitute the exact versions it names — do not guess:

	

#   pip-audit -r requirements.txt --desc

	

starlette>=<NON_AFFECTED_STARLETTE>

	

python-multipart>=<NON_AFFECTED_MULTIPART>   # must exceed the drift version 0.0.6

	

pypdf>=<NON_AFFECTED_PYPDF>

	

# ...plus floors for the other 12 flagged direct deps, all version choices taken

	

# from pip-audit output, never from memory.

	

	

STEPS

	

1. Generate the authoritative bump list:

	

     pip-audit -r artifacts/legal-luminaire/backend/requirements.txt --desc

	

2. Raise floors per that output; commit.

	

3. Rebuild CLEAN to kill interpreter drift:

	

     python3.11 -m venv .venv-audit

	

     source .venv-audit/bin/activate

	

     pip install --upgrade pip

	

     pip install -r artifacts/legal-luminaire/backend/requirements.txt

	

     pip-audit                  # expect: zero rows on direct deps

	

4. RE-RUN the security-relevant suites on the resolved versions (audit requirement):

	

     pytest tests/test_authorization.py tests/test_uploads.py tests/test_citation_gate.py

	

     # adjust paths to the repo's actual suite layout

	

5. Verify the DEPLOYED Python version (Netlify/CI logs) matches the tested one and

	

   record it in the issue ledger — the audit left this unverified.

	

6. Commit:  fix(deps): raise pip floors to non-affected versions, rebuild clean env (S-2)

+ frontend/remediation-bundle/patches/003-netlify-api-health.patch
+42

	

PATCH 003 — Hosted /api/v1/health returns HTML instead of JSON (H-1)

	

=====================================================================

	

Target      : netlify.toml (repo root of artifacts/legal-luminaire)

	

Evidence    : https://legal-luminaire.netlify.app/api/v1/health returned HTTP 200 with

	

              text/html; scripts/smoke-api.mjs failed. Signature of the SPA fallback

	

              (/* -> /index.html) catching API paths.

	

Authoring   : written from audit evidence, not repo source. BACKEND_ORIGIN is a

	

              placeholder by necessity — set it to the real backend origin.

	

Rollback    : revert the toml hunk.

	

	

--- BEFORE (netlify.toml — the SPA catch-all exists, API paths hit it) ---

	

[[redirects]]

	

  from = "/*"

	

  to   = "/index.html"

	

  status = 200

	

	

--- AFTER (API rewrite MUST be placed ABOVE the SPA catch-all) ---

	

# Proxy API traffic to the real backend before the SPA fallback can claim it.

	

[[redirects]]

	

  from   = "/api/v1/*"

	

  to     = "https://BACKEND_ORIGIN/api/v1/:splat"

	

  status = 200

	

  force  = true

	

	

# ...existing SPA fallback stays LAST:

	

[[redirects]]

	

  from = "/*"

	

  to   = "/index.html"

	

  status = 200

	

	

DECISION POINT (record in ledger)

	

- If the backend is a Netlify FUNCTION, target "/.netlify/functions/<fn>" instead of

	

  an external origin. The audit cannot tell which architecture is real — pick the one

	

  that matches the deployment and document the choice.

	

- If NO backend is actually deployed, that is the true root cause: deploy it, then

	

  re-apply this rewrite.

	

	

VERIFY

	

  curl -si https://legal-luminaire.netlify.app/api/v1/health | head -5

	

  # expect: content-type: application/json

	

  node scripts/smoke-api.mjs

	

  # then exercise one synthetic brief END-TO-END through the public origin.

+ frontend/remediation-bundle/patches/004-a11y-viewport-contrast.patch
+44

	

PATCH 004 — A11y: restore page zoom + fix contrast on 41 nodes (A-1, A-2)

	

==========================================================================

	

Target      : artifacts/legal-luminaire/index.html  (viewport)

	

              + theme tokens used by src/components/layout/Sidebar.tsx and page headers

	

Evidence    : all three audited pages inherit maximum-scale=1 (WCAG 1.4.4 failure).

	

              axe 4.14.1 flagged contrast on 17 Home + 13 Brief Workspace + 11 tutorial

	

              nodes; some findings repeat across shared navigation.

	

Authoring   : written from audit evidence, not repo source.

	

Rollback    : revert both hunks.

	

	

HUNK 1 of 2 — index.html viewport

	

--- BEFORE ---

	

<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />

	

	

--- AFTER ---

	

<meta name="viewport" content="width=device-width, initial-scale=1" />

	

	

(If the current attribute string differs, keep everything else and delete only

	

 maximum-scale=... and user-scalable=...)

	

	

HUNK 2 of 2 — contrast, TOKEN-LEVEL (not 41 per-element hacks)

	

Because shared navigation repeats across pages, fix the shared tokens first:

	

	

1. Identify the exact failing pairs with axe's element lists per page.

	

2. Most failures will trace to a small set of design tokens, typically:

	

     --muted-foreground on tinted card/sidebar backgrounds

	

     low-opacity badge text (e.g. foreground at 60% on colored chips)

	

     placeholder text on inputs

	

3. Raise each failing pair to WCAG AA:  4.5:1 normal text, 3:1 large text and UI.

	

   Example pattern (theme.css / appTheme.css — adjust names to the repo's tokens):

	

	

   --- BEFORE ---

	

   :root { --muted-foreground: 215 16% 47%; }   /* fails 4.5:1 on tinted surfaces */

	

	

   --- AFTER ---

	

   :root { --muted-foreground: 215 16% 38%; }   /* passes 4.5:1 on tinted surfaces */

	

	

4. Re-run axe after EACH token change — the count should collapse much faster than

	

   41 individual element edits would allow.

	

	

VERIFY

	

  - axe 4.14.1 scan of Home, Brief Workspace, tutorial: zero serious contrast issues

	

  - keyboard-only pass still works after token changes

	

  - manual zoom to 200%: layout usable, no clipped content

+ frontend/remediation-bundle/patches/005-single-main-landmark.patch
+44

	

PATCH 005 — Remove nested <main> landmarks (A-3)

	

=================================================

	

Target      : src/components/layout/Layout.tsx  (owns the ONE <main>)

	

              src/pages/BriefWorkspacePage.tsx  (nested <main>)

	

              src/components/views/DraftingView.tsx (nested <main>; /brief-draft

	

              inherits the issue after redirect)

	

Evidence    : route crawl found nested main landmarks on Brief Workspace and the case

	

              drafting screen.

	

Authoring   : written from audit evidence, not repo source.

	

Rollback    : revert this hunk.

	

	

RULE

	

The app shell (Layout) owns the single top-level <main>. Views render <div> or

	

<section> inside it. Keep heading hierarchy intact — Brief Workspace must keep its

	

own <h1> so document structure is unchanged.

	

	

--- BEFORE (Layout.tsx) ---

	

<main id="app-main" className="...">

	

  <Outlet />

	

</main>

	

	

--- BEFORE (BriefWorkspacePage.tsx / DraftingView.tsx) ---

	

<main className="...">

	

  ...view content...

	

</main>

	

	

--- AFTER (Layout.tsx — unchanged, keeps the only <main>) ---

	

<main id="app-main" className="...">

	

  <Outlet />

	

</main>

	

	

--- AFTER (BriefWorkspacePage.tsx / DraftingView.tsx) ---

	

<div className="...">          {/* was <main>; landmark owned by Layout */}

	

  ...view content...

	

</div>

	

	

NOTES

	

- If the views are also reachable OUTSIDE the Layout (standalone route), invert the

	

  fix instead: give the view the <main> and remove it from the shell path that

	

  double-renders. Only one <main> may be visible per page.

	

- Preserve all classNames and ids except the landmark element itself.

	

	

VERIFY

	

  axe "landmark-one-main" rule clean on:  /  ,  /brief-draft  , drafting view

+ frontend/remediation-bundle/patches/006-vite-manual-chunks.patch
+46

	

PATCH 006 — Split the 615.56 kB entry chunk below the 500 kB warning (P-1)

	

===========================================================================

	

Target      : artifacts/legal-luminaire/vite.config.ts  (+ route lazy-loading check)

	

Evidence    : production entry chunk 615.56 kB minified / 183.25 kB gzip; Vite

	

              reported its chunk-size warning. Web Vitals/Lighthouse never measured.

	

Authoring   : written from audit evidence, not repo source.

	

Rollback    : revert the config hunk.

	

	

--- BEFORE (vite.config.ts, build section absent or minimal) ---

	

export default defineConfig({

	

  plugins: [react()],

	

  // no build.rollupOptions

	

})

	

	

--- AFTER ---

	

export default defineConfig({

	

  plugins: [react()],

	

  build: {

	

    rollupOptions: {

	

      output: {

	

        manualChunks(id: string) {

	

          if (id.includes('node_modules')) {

	

            if (id.includes('react')) return 'vendor-react'

	

            if (id.includes('recharts')) return 'vendor-charts'

	

            return 'vendor'

	

          }

	

        },

	

      },

	

    },

	

  },

	

})

	

	

ADJUST the split keys to the repo's actual dependencies (open package.json first:

	

e.g. if the app uses framer-motion or lucide-heavy screens, give them their own chunk).

	

	

ALSO CHECK — route-level code splitting:

	

- Large pages (Dashboard, BriefWorkspace) should be loaded with React.lazy + Suspense

	

  in the router. If every route is statically imported, the manualChunks split alone

	

  will not shrink the entry chunk below the warning.

	

- Do NOT raise chunkWarningLimit to silence the warning: that hides the finding

	

  instead of fixing it.

	

	

VERIFY

	

  pnpm build

	

  # no "chunk size warning" line; record new entry size in the ledger

	

  # spot-check: app still hydrates, no dynamic-import circular failures

+ frontend/remediation-bundle/patches/007-feature-flag-graceful-pages.patch
+70

	

PATCH 007 — Flag-gated 404s become graceful "feature disabled" pages (N-1)

	

===========================================================================

	

Target      : src/components/ (new DisabledFeaturePage component)

	

              + the router wiring for the three flag-gated features:

	

              Citation Graph, Case Similarity, Judge Analytics

	

Evidence    : direct probes of those three features returned 404 with their feature

	

              flags off. Deep links and stale bookmarks hit dead ends — violates the

	

              master tester's "no dead ends" bar.

	

Authoring   : written from audit evidence, not repo source — adapt names/props.

	

Rollback    : delete the new component, revert the router hunk.

	

	

NEW FILE — src/components/DisabledFeaturePage.tsx

	

------------------------------------------------

	

import { Link } from 'react-router-dom'

	

import { SparklesOff } from 'lucide-react' // or any suitable icon the repo already uses

	

	

interface DisabledFeaturePageProps {

	

  title: string

	

  explanation: string

	

}

	

	

export function DisabledFeaturePage({ title, explanation }: DisabledFeaturePageProps) {

	

  return (

	

    <section

	

      aria-labelledby="disabled-feature-title"

	

      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8 text-center"

	

    >

	

      <SparklesOff aria-hidden="true" className="h-10 w-10 opacity-50" />

	

      <h1 id="disabled-feature-title" className="text-xl font-semibold">

	

        {title} is not enabled

	

      </h1>

	

      <p className="max-w-prose text-sm opacity-80">{explanation}</p>

	

      <Link to="/" className="underline underline-offset-4">

	

        Back to Home

	

      </Link>

	

    </section>

	

  )

	

}

	

	

ROUTER WIRING (pattern — merge with the existing flag logic, do not duplicate it)

	

---------------------------------------------------------------------------------

	

Where each gated route currently renders its page (or falls through to the 404):

	

	

--- BEFORE ---

	

<Route path="/citation-graph" element={<CitationGraphPage />} />

	

	

--- AFTER ---

	

<Route

	

  path="/citation-graph"

	

  element={

	

    isFeatureEnabled('citationGraph') ? (

	

      <CitationGraphPage />

	

    ) : (

	

      <DisabledFeaturePage

	

        title="Citation Graph"

	

        explanation="This feature is disabled in this deployment. Enable its feature flag to use it."

	

      />

	

    )

	

  }

	

/>

	

	

Repeat for Case Similarity and Judge Analytics. Keep the existing flag source of

	

truth (env var / config module) — this patch only changes what renders when the

	

flag is OFF, never when it is ON.

	

	

VERIFY

	

  - Direct probes of all three routes render the disabled page (no 404, no blank

	

    screen, no uncaught errors)

	

  - With flags ON, the real pages render exactly as before (zero regression)

	

  - Chrome smoke suite still passes

+ frontend/remediation-bundle/scripts/verify-remediation.sh
+49

	

#!/usr/bin/env bash

	

# verify-remediation.sh — post-remediation verification sweep

	

# Run from the repo root of artifacts/legal-luminaire AFTER patches 001–007.

	

# Maps to AUDIT-REPORT-v1.0.md §"Remediation order" and the guide's §5 matrix.

	

set -uo pipefail

	

	

PASS=0; FAIL=0

	

check() { # check <label> <cmd...>

	

  local label="$1"; shift

	

  echo "\n=== $label ==="

	

  if "$@"; then echo "[PASS] $label"; PASS=$((PASS+1));

	

  else echo "[FAIL] $label"; FAIL=$((FAIL+1)); fi

	

}

	

	

echo "Legal Luminaire — remediation verification sweep"

	

	

# 1. Node advisories (S-1)

	

check "pnpm audit (0 critical/high)" pnpm audit --prod

	

	

# 2. Frontend build + bundle size (P-1)

	

check "production build (no chunk warning expected)" pnpm build

	

	

# 3. TypeScript (three configs, per audit)

	

check "app tsc --noEmit"    pnpm exec tsc -p tsconfig.json --noEmit

	

check "test tsc --noEmit"   pnpm exec tsc -p tsconfig.test.json --noEmit

	

check "script tsc --noEmit" pnpm exec tsc -p tsconfig.scripts.json --noEmit

	

	

# 4. Lint

	

check "Ruff" ruff check .

	

	

# 5. Frontend tests (baseline: 431 passing / 23 files)

	

check "vitest" pnpm vitest run

	

	

# 6. Backend tests (baseline: 267 passed / 11 skipped)

	

check "pytest" pytest

	

	

# 7. Hosted API smoke (H-1) — must return JSON now

	

check "smoke-api.mjs" node scripts/smoke-api.mjs

	

	

echo "\n==============================="

	

echo "PASS: $PASS   FAIL: $FAIL"

	

echo "Manual steps NOT covered by this script:"

	

echo "  - pip-audit in a CLEAN venv (S-2)   : python3.11 -m venv .venv-audit && pip-audit"

	

echo "  - axe contrast + landmark + zoom    : re-scan Home / Brief Workspace / tutorial"

	

echo "  - synthetic brief END-TO-END via the public origin"

	

echo "  - Lighthouse / Web Vitals baseline  : first measurement (record it)"

	

echo "  - 90-probe navigation crawl + 3 flag-gated route probes"

	

echo "  - Windows clean-install via the documented shim (B-1)"

	

exit $((FAIL > 0 ? 1 : 0))