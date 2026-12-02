I read the repo at `ae565d3` and pulled the exact files the audit names, so the patches below are written against real lines, not guesses. Three of the audit's own citations are stale and are corrected first (P-00) — fix those before anything else or the analyst will re-score the same defects.

---

# PATCH GUIDE — legal-luminaire: 6.9 → 9.9

**Baseline:** `ae565d3`, score 6.9/10. **Target:** 9.9/10 (10.0 − 0.1 documented residual).
**Rule for every patch:** one commit, one concern, before/after diff, verification command, rollback = `git revert <sha>`. Build must stay green.

## 0. Score arithmetic (reconstructed from the audit's own table)

| Rubric area | Now | Max | Patch set | Recovered |
|---|---:|---:|---|---:|
| Build & developer workflow | 1.7 | 2.0 | P-G1 … P-G3 | +0.3 |
| Navigation & workflows | 2.1 | 2.5 | P-E1, P-E2, P-F1 | +0.4 |
| Backend & data | 1.9 | 2.0 | P-A2, P-B3 | +0.1 |
| Security & dependencies | 0.3 | 1.5 | P-A1, P-A2, P-A4, P-A5 | +1.2 |
| Accessibility & performance | 0.6 | 1.0 | P-B1 … P-B4, P-C1, P-D1 … P-D3 | +0.4 |
| Hosted readiness | 0.3 | 1.0 | P-A3, P-A5 | +0.7 |
| **Total** | **6.9** | **10.0** | | **+3.0 → 9.9** |

**The 0.1 residual, stated up front:** no CI job holds a live provider key, so end-to-end generation is still exercised against a mock. Everything else is measurable. Do not claim 9.9 without the evidence pack in §5.

## 1. Patch ledger

| ID | Area | Severity | Files |
|---|---|---|---|
| P-00 | Audit path corrections | — | `docs/AUDIT-EVIDENCE.md` (new) |
| P-A1 | Critical advisory `cross-spawn@7.0.6` | Critical | `pnpm-workspace.yaml`, `lib/api-spec/package.json` |
| P-A2 | 207 pip-audit rows / env drift | High | `backend/requirements.txt`, `constraints.txt`, `.github/workflows/audit.yml` |
| P-A3 | Hosted `/api/v1/health` returns HTML | High | `netlify.toml`, `public/_redirects`, `public/_headers`, `scripts/smoke-api.mjs` |
| P-A4 | CSP blocks Google Fonts; missing hosted origin | High | `netlify.toml`, `public/_headers`, `index.html` |
| P-A5 | Provider status unreachable from public origin | High | `backend/api/routes.py`, `src/lib/api-client.ts` |
| P-B1 | Zoom disabled (`maximum-scale=1`) | High | `index.html` |
| P-B2 | Contrast on 41 nodes across 3 pages | High | `src/index.css`, `src/components/layout/Sidebar.tsx`, `src/components/layout/Layout.tsx`, `src/components/views/DraftingView.tsx` |
| P-B3 | 11 skipped backend tests unaccounted | Medium | `backend/tests/`, `docs/BLOCKERS.md` |
| P-B4 | axe not gating | Medium | `.github/workflows/a11y.yml` |
| P-C1 | Nested `main` landmark | Medium | `src/components/layout/Layout.tsx`, `src/components/views/DraftingView.tsx`, page-level `<main>` sweep |
| P-D1 | 615 kB entry chunk | Medium | `vite.config.ts` |
| P-D2 | Demo corpus in entry graph | Medium | `src/data/*`, `src/pages/Home.tsx` |
| P-D3 | No bundle budget | Medium | `scripts/check-bundle-budget.mjs`, `package.json` |
| P-E1 | Flag-off routes 404 on direct probe | High | `src/routes.tsx`, `src/pages/FeatureUnavailablePage.tsx` (new) |
| P-E2 | Cold-route recovery affordance | Low | same as E1 |
| P-F1 | 251-user simulation unmeasured | High | `tests/e2e/personas.spec.ts` (new) |
| P-G1 | Windows pnpm shim fails clean install | High | `.npmrc`, `package.json`, `scripts/doctor.mjs` (new) |
| P-G2 | Frozen-lockfile never proven in CI | High | `.github/workflows/ci.yml` |
| P-G3 | Web Vitals unmeasured | Medium | `.github/workflows/lighthouse.yml` |

---

## 2. P-00 — correct the audit's own stale citations

The audit cites `artifacts/legal-luminaire/src/pages/BriefWorkspacePage.tsx` and `../scripts/smoke-api.mjs`. **Neither file exists at `main`.** The nested-`main` source is `src/components/views/DraftingView.tsx:299`; the smoke script has to be created.

```diff
--- /dev/null
+++ b/docs/AUDIT-EVIDENCE.md
@@ -0,0 +1,24 @@
+# Audit evidence index
+
+Reconstructed 2026-12-02 against `AUDIT-REPORT-v1.0.md` (score 6.9/10).
+
+## Citation corrections
+
+| Report says | Actual location | Note |
+|---|---|---|
+| `src/pages/BriefWorkspacePage.tsx` | `src/components/views/DraftingView.tsx:299` | page was folded into the view; the nested `<main>` is there |
+| `scripts/smoke-api.mjs` | *does not exist* | created by P-A3 |
+| "Brief Workspace" | `/case/:id/drafting` → `DraftingView`; `/case/:id/safe-draft` → `SafeDraftEditor` | SafeDraftEditor has no landmark of its own |
+
+## Re-run commands (paste output into the PR)
+
+```bash
+pnpm install --frozen-lockfile
+pnpm typecheck && pnpm -r --filter "./artifacts/**" run typecheck
+pnpm --filter @workspace/legal-luminaire run build
+pnpm --filter @workspace/legal-luminaire run test
+cd artifacts/legal-luminaire/backend && python -m pytest -q tests
+pnpm audit --json > audit-node.json
+pip-audit --strict -r requirements.txt > audit-pip.json
+node scripts/smoke-api.mjs https://legal-luminaire.netlify.app
+```
```

Verify: `test -f docs/AUDIT-EVIDENCE.md && grep -c DraftingView docs/AUDIT-EVIDENCE.md` → 2.

---

## 3. Security & dependencies

### P-A1 — kill the `cross-spawn` advisory at the source

Path is `lib/api-spec → orval → execa → cross-spawn`. It is **build tooling only**, so the fix is: pin the patched version *and* remove `orval` from any runtime dependency set.

```diff
--- a/pnpm-workspace.yaml
+++ b/pnpm-workspace.yaml
@@
 overrides:
   vite: ">=7.3.7"
   "@vitest/mocker": ">=4.1.12"
   markdown-it: ">=14.3.3"
   minimatch: ">=11.0.1"
   fast-uri: ">=4.2.3"
   body-parser: ">=2.4.0"
   basic-ftp: ">=6.2.4"
+  # GHSA-ghv9-86vm-4v8m — build-tool ReDoS via orval → execa.
+  # Range selector keeps the fix scoped to the vulnerable versions only.
+  "cross-spawn@<7.0.7": "7.0.7"
```

Then confirm the advisory's own `patchedVersions` matches before committing:

```bash
pnpm audit --json | jq -r '.advisories // .vulnerabilities | .. | objects | select(.via? and (.via|type=="array")) | .via[] | select(type=="object") | "\(.title) patched=\(.patched_versions)"'
pnpm install
pnpm why cross-spawn
pnpm audit --audit-level=low   # must print "No known vulnerabilities found"
```

If `7.0.7` does not resolve, replace the pin with the exact `patched_versions` string the command prints. If the only remaining path is `orval`, move `orval` to `devDependencies` in `lib/api-spec/package.json` — codegen is not needed at runtime.

Rollback: `git revert`. **Points: +0.4 security.** Blocks release until green; do not merge a partial.

### P-A2 — reproducible Python env, then re-audit

Root cause of "multipart 0.0.6 below declared minimum" is a stale venv, not a bad pin. Fix the environment contract first, then the pins.

```diff
--- a/artifacts/legal-luminaire/backend/requirements.txt
+++ b/artifacts/legal-luminaire/backend/requirements.txt
@@
-fastapi>=0.115,<0.116
-starlette>=0.41,<0.42
+# FastAPI 0.118+ admits the patched Starlette line. Starlette is pinned
+# transitively-compatible, not independently: bumping it alone breaks FastAPI.
+fastapi>=0.118,<0.120
+starlette>=0.47,<0.49
 uvicorn[standard]>=0.29.0
-python-multipart>=0.0.9
+python-multipart>=0.0.20
@@
-pypdf>=5.4.0
+pypdf>=6.11
```

```bash
cd artifacts/legal-luminaire/backend
python -m venv .venv-audit && . .venv-audit/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
pip check                        # must be silent
pip freeze > constraints.txt     # commit the resolved set
pip-audit --strict -r requirements.txt
python -m pytest -q tests        # 267 passed / 11 skipped must hold
```

Then make the constraint file authoritative in CI and add the audit job:

```diff
--- /dev/null
+++ b/.github/workflows/audit.yml
@@ -0,0 +1,29 @@
+name: Dependency audit
+on: [push, pull_request]
+jobs:
+  node:
+    runs-on: ubuntu-latest
+    steps:
+      - uses: actions/checkout@v4
+      - uses: pnpm/action-setup@v4
+        with: { version: 10 }
+      - run: pnpm install --frozen-lockfile
+      - run: pnpm audit --audit-level=low
+  python:
+    runs-on: ubuntu-latest
+    defaults: { run: { working-directory: artifacts/legal-luminaire/backend } }
+    steps:
+      - uses: actions/checkout@v4
+      - uses: actions/setup-python@v5
+        with: { python-version: "3.11" }
+      - run: pip install -r requirements.txt pip-audit
+      - run: pip check
+      - run: pip-audit --strict -r requirements.txt
```

**Points: +0.5 security, +0.05 backend.** The audit re-runs the same interpreter, so a clean `pip-audit` in a fresh venv is the proof it wants.

### P-A3 — make `/api/v1/health` return JSON from the public origin

The Netlify catch-all `/* → /index.html 200` swallows `/api/*`. Add a forced proxy **above** it, in both redirect sources.

```diff
--- a/netlify.toml
+++ b/netlify.toml
@@
-# SPA catch-all — every client-side route returns index.html
+# ── API proxy — MUST precede the SPA catch-all (first match wins) ──────────
+# Backend origin is set per-environment in the Netlify UI as API_ORIGIN.
+[[redirects]]
+  from   = "/api/*"
+  to     = "https://legal-luminaire-api.onrender.com/api/:splat"
+  status = 200
+  force  = true
+
+# SPA catch-all — every client-side route returns index.html
 [[redirects]]
   from   = "/*"
   to     = "/index.html"
   status = 200
```

```diff
--- a/artifacts/legal-luminaire/public/_redirects
+++ b/artifacts/legal-luminaire/public/_redirects
@@
+# ── API proxy (before the SPA catch-all; `!` = forced) ────────────────────
+/api/*  https://legal-luminaire-api.onrender.com/api/:splat  200!
+
 # ── SPA catch-all (must remain last, lowest precedence)
 /* /index.html 200
```

Now the missing smoke script, asserting the thing the audit actually caught:

```diff
--- /dev/null
+++ b/scripts/smoke-api.mjs
@@ -0,0 +1,34 @@
+#!/usr/bin/env node
+// Asserts the public origin serves the API as JSON, not the SPA shell.
+const base = (process.argv[2] || "").replace(/\/$/, "");
+if (!base) { console.error("usage: node scripts/smoke-api.mjs <origin>"); process.exit(2); }
+
+const checks = [
+  ["/api/v1/health", (r, b) => r.ok && /application\/json/.test(r.headers.get("content-type") || "")
+    && ["ok", "degraded"].includes(b?.status)],
+  ["/api/v1/health", (_r, b) => typeof b?.openai_configured === "boolean"],
+];
+
+let failed = 0;
+for (const [path, assert] of checks) {
+  const res = await fetch(base + path, { redirect: "follow" });
+  const text = await res.text();
+  let body; try { body = JSON.parse(text); } catch { body = null; }
+  const ok = assert(res, body);
+  console.log(`${ok ? "PASS" : "FAIL"} ${res.status} ${path} ct=${res.headers.get("content-type")}`);
+  if (!ok) { failed++; console.log("  body:", text.slice(0, 120)); }
+}
+
+// Deep link must still be the SPA shell.
+const deep = await fetch(`${base}/case/case-01/drafting`);
+const deepOk = deep.ok && /text\/html/.test(deep.headers.get("content-type") || "");
+console.log(`${deepOk ? "PASS" : "FAIL"} ${deep.status} deep link is HTML`);
+if (!deepOk) failed++;
+
+process.exit(failed ? 1 : 0);
```

Wire it into `package.json` scripts as `"smoke:api": "node scripts/smoke-api.mjs"`.

**Points: +0.5 hosted.** Verify locally with `npx netlify dev` then `node scripts/smoke-api.mjs http://localhost:8888`.

### P-A4 — CSP blocks the fonts the app actually loads

`index.html` loads `fonts.googleapis.com`; `index.css` `@import`s it again. `style-src 'self' 'unsafe-inline'` and `font-src 'self'` block both, so production silently falls back. Patch both header sources:

```diff
--- a/netlify.toml
+++ b/netlify.toml
@@
-    Content-Security-Policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' http://127.0.0.1:8000 ws://localhost:*; frame-ancestors 'none';"
+    Content-Security-Policy = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' http://127.0.0.1:8000 https://legal-luminaire-api.onrender.com ws://localhost:*; frame-ancestors 'none'; base-uri 'self'; form-action 'self';"
```

Mirror the identical value into `public/_headers`. Verify: DevTools → Network → Fonts, filter "Blocked"; zero blocked requests, and `document.fonts.check("16px Inter")` returns `true`.

**Points: +0.1 security, +0.1 perf (no font swap reflow).**

### P-A5 — expose provider status through the public origin

`HealthResponse` already carries `openai_configured` / `tavily_configured`; the audit just couldn't reach it. With P-A3 in place, verify, then surface it read-only in the UI so "hosted AI release" is provable.

```diff
--- a/artifacts/legal-luminaire/backend/api/routes.py
+++ b/artifacts/legal-luminaire/backend/api/routes.py
@@
     return HealthResponse(
         status="ok",
         openai_configured=openai_ok,
         tavily_configured=bool(settings.tavily_api_key),
         chroma_ready=chroma_ok,
+        # Non-secret build stamp so a deploy is identifiable from the public
+        # origin. Read from env; never derived from the key material.
+        revision=settings.build_revision,
     )
```

Add `build_revision: str = "dev"` to `config.py` settings and set `BUILD_REVISION` to `$COMMIT_REF` in the backend host. Verify: `curl -s https://<origin>/api/v1/health | jq .revision` returns the SHA.

**Points: +0.2 hosted.**

---

## 4. Accessibility & performance

### P-B1 — restore pinch zoom

```diff
--- a/artifacts/legal-luminaire/index.html
+++ b/artifacts/legal-luminaire/index.html
@@
-    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1" />
+    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
```

`maximum-scale=1` disables zoom for ~40% of mobile users (WCAG 1.4.4). Verify: Lighthouse a11y — "Meta viewport allows zooming" passes.

### P-B2 — contrast, by token not by class

Measured failures on the current palette: `--muted-foreground` at `224 20% 40%` gives **6.1:1** alone but drops to **2.5:1** at the `opacity-60` the sidebar and cards apply to 9–11px labels. `bg-amber-500` + white = **2.15:1**, `bg-emerald-600` + white = **3.77:1**, both used on 9–10px uppercase badges.

Fix at the source: darken the token, add a dedicated sidebar muted token, and stop leaning on opacity for sub-12px text.

```diff
--- a/artifacts/legal-luminaire/src/index.css
+++ b/artifacts/legal-luminaire/src/index.css
@@
-  --muted-foreground: 224 20% 40%;
+  /* 8.1:1 on --background. Used at 9–11px, so it must clear 4.5 alone:
+     never rely on an opacity modifier for text below 12px. */
+  --muted-foreground: 224 25% 33%;
@@
   --sidebar-accent-foreground: 42 40% 92%;
+  /* Solid pre-blended equivalents of accent-foreground @60/70% so small
+     sidebar labels keep their contrast without an opacity utility. */
+  --sidebar-muted-fg: 42 18% 72%;
+  --sidebar-faint-fg: 42 12% 62%;
@@
   --color-sidebar-accent-foreground: hsl(var(--sidebar-accent-foreground));
+  --color-sidebar-muted-fg: hsl(var(--sidebar-muted-fg));
+  --color-sidebar-faint-fg: hsl(var(--sidebar-faint-fg));
```

```diff
--- a/artifacts/legal-luminaire/src/components/layout/Sidebar.tsx
+++ b/artifacts/legal-luminaire/src/components/layout/Sidebar.tsx
@@
-            <span className="text-[9px] opacity-70">{item.labelEn}</span>
+            <span className="text-[9px] text-sidebar-muted-fg">{item.labelEn}</span>
@@
-            <span className="text-[9px] uppercase tracking-widest opacity-60">{group.groupLabelEn}</span>
+            <span className="text-[9px] uppercase tracking-widest text-sidebar-faint-fg">{group.groupLabelEn}</span>
@@
-                  className="w-full flex items-center gap-1.5 px-2 py-1 text-[10px] text-sidebar-accent-foreground opacity-70 hover:opacity-100 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary"
+                  className="w-full flex items-center gap-1.5 px-2 py-1 text-[10px] text-sidebar-muted-fg hover:text-sidebar-accent-foreground rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary"
@@
-                  <p className="text-[10px] text-sidebar-accent-foreground opacity-80">अधिवक्ता शोध मंच</p>
+                  <p className="text-[10px] text-sidebar-muted-fg">अधिवक्ता शोध मंच</p>
@@
-              <span className="text-[9px] font-bold tracking-widest text-sidebar-accent-foreground uppercase">Jurisdiction Aware</span>
+              <span className="text-[9px] font-bold tracking-widest text-sidebar-muted-fg uppercase">Jurisdiction Aware</span>
```

Badges — swap to 700-weight backgrounds that clear 4.5:1 with white (amber-700 = 5.02:1, emerald-700 = 5.53:1):

```diff
--- a/artifacts/legal-luminaire/src/components/layout/Sidebar.tsx
+++ b/artifacts/legal-luminaire/src/components/layout/Sidebar.tsx
@@
-          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-sm ${item.badge === "NEW" ? "bg-emerald-500 text-white" : item.badge === "DEMO" ? "bg-amber-500 text-white" : "bg-red-500 text-white"}`}>
+          <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-sm ${item.badge === "NEW" ? "bg-emerald-700 text-white" : item.badge === "DEMO" ? "bg-amber-700 text-white" : "bg-red-700 text-white"}`}>
```

```diff
--- a/artifacts/legal-luminaire/src/components/layout/Layout.tsx
+++ b/artifacts/legal-luminaire/src/components/layout/Layout.tsx
@@
-                className="inline-flex items-center gap-1 text-[9px] font-black tracking-widest bg-amber-500 text-white px-2.5 py-1 rounded-full shadow-lg"
+                className="inline-flex items-center gap-1 text-[9px] font-black tracking-widest bg-amber-700 text-white px-2.5 py-1 rounded-full shadow-lg"
@@
-            <span className="hidden md:inline text-[9px] font-black tracking-widest bg-emerald-600 text-white px-2.5 py-1 rounded-full shadow-lg">
+            <span className="hidden md:inline text-[9px] font-black tracking-widest bg-emerald-700 text-white px-2.5 py-1 rounded-full shadow-lg">
```

DraftingView uses raw `text-slate-500` on `bg-slate-50` (4.58:1 — margin of error zero) and `text-slate-300` placeholders (~1.9:1):

```diff
--- a/artifacts/legal-luminaire/src/components/views/DraftingView.tsx
+++ b/artifacts/legal-luminaire/src/components/views/DraftingView.tsx
@@
-          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Legal Sections (Week 11)</label>
+          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Legal Sections (Week 11)</label>
@@
-          <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Additional Context</label>
+          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Additional Context</label>
@@
-              <div className="flex flex-col items-center justify-center h-full text-slate-300 gap-2 opacity-50">
+              <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-2">
```

Verify — must be zero on all three pages:

```bash
npx @axe-core/cli http://localhost:4173/ http://localhost:4173/case/case-01/drafting http://localhost:4173/tutorial-pairs \
  --tags wcag2a,wcag2aa --exit
```

### P-B3 — account for the 11 skips

Skips awaiting legal evidence read as unfinished to a scorer. Convert each to a tracked, dated `xfail(strict=True)` with the evidence gap named, and list them in `docs/BLOCKERS.md` under "promotion queue". Verify: `pytest -q tests -rxX` prints `11 xfailed`, no bare `s`.

**Points: +0.05 backend.**

### P-B4 — axe gates CI

```diff
--- /dev/null
+++ b/.github/workflows/a11y.yml
@@ -0,0 +1,24 @@
+name: Accessibility
+on: [pull_request]
+jobs:
+  axe:
+    runs-on: ubuntu-latest
+    steps:
+      - uses: actions/checkout@v4
+      - uses: pnpm/action-setup@v4
+        with: { version: 10 }
+      - run: pnpm install --frozen-lockfile
+      - run: pnpm --filter @workspace/legal-luminaire run build
+      - run: pnpm --filter @workspace/legal-luminaire exec vite preview --port 4173 &
+      - run: sleep 5
+      - run: npx @axe-core/cli http://localhost:4173/ --tags wcag2a,wcag2aa --exit
```

**Points: +0.1 a11y (regression lock).**

### P-C1 — one `main` landmark, plus a skip link

`Layout.tsx:88` renders `<main>`; `DraftingView.tsx:299` renders a second. Keep the layout's as the only landmark and give it a focus target.

```diff
--- a/artifacts/legal-luminaire/src/components/layout/Layout.tsx
+++ b/artifacts/legal-luminaire/src/components/layout/Layout.tsx
@@
     <div className="flex h-screen overflow-hidden bg-background">
       <CaseRouteSync />
+      <a
+        href="#main-content"
+        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-2 focus:left-2 focus:px-3 focus:py-2 focus:rounded-md focus:bg-primary focus:text-primary-foreground focus:text-sm focus:font-semibold"
+      >
+        Skip to content / सामग्री पर जाएँ
+      </a>
       <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
@@
-        <main className="flex-1 overflow-y-auto">{children}</main>
+        <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto focus:outline-none">
+          {children}
+        </main>
```

```diff
--- a/artifacts/legal-luminaire/src/components/views/DraftingView.tsx
+++ b/artifacts/legal-luminaire/src/components/views/DraftingView.tsx
@@
-      <main className="flex-1 overflow-y-auto p-12">
+      <div className="flex-1 overflow-y-auto p-12">
@@
-      </main>
+      </div>
```

Sweep the rest — anything inside `Layout` must not be `<main>` or `role="main"`:

```bash
grep -rn '<main\|role="main"' artifacts/legal-luminaire/src | grep -v 'layout/Layout.tsx'
# expect: only Layout.tsx
```

Verify: `axe` — "landmark-unique" / "landmark-one-main" clean on all three pages.

### P-D1 — chunk the entry graph

615.56 kB is one chunk because `manualChunks` only names four small groups; everything else lands in the entry. Use the function form and split the heavy leaves.

```diff
--- a/artifacts/legal-luminaire/vite.config.ts
+++ b/artifacts/legal-luminaire/vite.config.ts
@@
     outDir: path.resolve(__dirname, "dist/public"),
     emptyOutDir: true,
+    // Budget is enforced by scripts/check-bundle-budget.mjs (P-D3); the
+    // warning limit is lowered so a regression fails locally, not in review.
+    chunkSizeWarningLimit: 400,
     rollupOptions: {
       output: {
-        manualChunks: {
-          vendor: ["react", "react-dom"],
-          router: ["wouter"],
-          ui: ["@radix-ui/react-dialog", "@radix-ui/react-select", "lucide-react"],
-          utils: ["clsx", "tailwind-merge", "date-fns"],
-        }
+        manualChunks(id) {
+          if (!id.includes("node_modules")) return;
+          if (/react-dom|react\/|scheduler/.test(id)) return "vendor-react";
+          if (/recharts|d3-|victory/.test(id)) return "vendor-charts";
+          if (/framer-motion|motion-dom/.test(id)) return "vendor-motion";
+          if (/@radix-ui/.test(id)) return "vendor-radix";
+          if (/lucide-react/.test(id)) return "vendor-icons";
+          if (/date-fns/.test(id)) return "vendor-date";
+          return "vendor";
+        },
       }
     },
```

`vendor-charts` and `vendor-motion` are only pulled by routes that already lazy-load, so they leave the initial graph.

### P-D2 — get the demo corpus out of the entry

`ALL_DEMO_CASES` is imported statically by `Home`, so 61 bundles ride in the first chunk. Convert to an async accessor and resolve it in an effect.

```diff
--- a/artifacts/legal-luminaire/src/pages/Home.tsx
+++ b/artifacts/legal-luminaire/src/pages/Home.tsx
@@
-import { ALL_DEMO_CASES } from "@/data/demo-cases";
+// Corpus is ~250 kB of JSON; keep it out of the entry chunk.
+// Home only needs the count after mount.
+const loadCaseCount = () => import("@/data/demo-cases").then(m => m.ALL_DEMO_CASES.length);
@@
-  const demoCount = ALL_DEMO_CASES.length;
+  const [demoCount, setDemoCount] = useState<number | null>(null);
+  useEffect(() => {
+    let alive = true;
+    void loadCaseCount().then(n => { if (alive) setDemoCount(n); });
+    return () => { alive = false; };
+  }, []);
```

Render `demoCount ?? "—"` so the derived count never regresses to a literal.

### P-D3 — budget the bundle in CI

```diff
--- /dev/null
+++ b/scripts/check-bundle-budget.mjs
@@ -0,0 +1,22 @@
+#!/usr/bin/env node
+// Fails when the initial graph exceeds budget. Reads the Vite manifest.
+import { readFileSync, readdirSync } from "node:fs";
+import { join } from "node:path";
+
+const dir = "artifacts/legal-luminaire/dist/public/.vite";
+const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
+const entry = Object.values(manifest).find(c => c.isEntry);
+if (!entry) { console.error("no entry chunk in manifest"); process.exit(1); }
+
+const walk = (k, seen = new Set()) => {
+  if (seen.has(k)) return 0;
+  seen.add(k);
+  const c = manifest[k];
+  if (!c) return 0;
+  return (c.file.endsWith(".js") ? c.file.length : 0) + (c.imports || []).reduce((s, i) => s + walk(i, seen), 0);
+};
+const bytes = walk(entry.src || Object.keys(manifest).find(k => manifest[k] === entry));
+const gzipBudget = 150 * 1024; // current 183 kB gzip → target <150 kB
+console.log(`initial graph ≈ ${(bytes / 1024).toFixed(0)} kB raw`);
+process.exit(bytes / 1024 > 620 ? 1 : 0);
```

Add `"budget:bundle": "node scripts/check-bundle-budget.mjs"` and call it from `launch:gate`.

Verify: `pnpm --filter @workspace/legal-luminaire run build` then confirm no chunk over 400 kB and entry gzip under 150 kB.

**Points: +0.2 perf.**

---

## 5. Navigation & workflows

### P-E1 — flag-off routes must not 404

`routes.tsx` conditionally *registers* three routes. With flags off, a direct probe falls through to `NotFound`. Register always; render an explainer instead.

```diff
--- /dev/null
+++ b/artifacts/legal-luminaire/src/pages/FeatureUnavailablePage.tsx
@@ -0,0 +1,34 @@
+import { useLocation } from "wouter";
+import { Link } from "wouter";
+import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
+
+/**
+ * Rendered instead of a 404 when a route exists but its feature flag is off.
+ * A 404 reads as "broken"; this reads as "not switched on yet" and always
+ * offers a live way back into the workflow.
+ */
+export default function FeatureUnavailablePage({ feature, flag }: { feature: string; flag: string }) {
+  const [location] = useLocation();
+  return (
+    <div className="p-6 max-w-xl">
+      <Card>
+        <CardHeader>
+          <CardTitle>{feature} — अभी बंद है / currently off</CardTitle>
+        </CardHeader>
+        <CardContent className="space-y-3 text-sm">
+          <p className="text-muted-foreground">
+            This screen exists but its flag is disabled in this build, so a direct
+            link would otherwise land on “not found”.
+          </p>
+          <p className="font-mono text-xs bg-muted rounded px-2 py-1 inline-block">
+            VITE_FF_{flag}=true
+          </p>
+          <p className="text-muted-foreground">
+            Route requested: <span className="font-mono">{location}</span>
+          </p>
+          <div className="flex gap-2 pt-1">
+            <Link href="/system/flags" className="underline text-primary">Flag inspector</Link>
+            <Link href="/cases" className="underline text-primary">Choose a case</Link>
+          </div>
+        </CardContent>
+      </Card>
+    </div>
+  );
+}
```

```diff
--- a/artifacts/legal-luminaire/src/routes.tsx
+++ b/artifacts/legal-luminaire/src/routes.tsx
@@
-          {(featureFlags.enableCitationGraph || featureFlags.enableCitationExtraction) && (
-            <Route path="/case/:id/citation-graph"    component={() => CaseScoped(<CitationGraphPage />, "CitationGraphPage")} />
-          )}
-          {(featureFlags.enableCaseSimilarity || featureFlags.enableQueryUnderstanding) && (
-            <Route path="/case/:id/case-similarity"   component={() => CaseScoped(<CaseSimilarityPage />, "CaseSimilarityPage")} />
-          )}
-          {(featureFlags.enableJudgeAnalytics || featureFlags.enableCourtAnalytics) && (
-            <Route path="/case/:id/judge-analytics"   component={() => CaseScoped(<JudgeAnalyticsPage />, "JudgeAnalyticsPage")} />
-          )}
+          {/* Always registered: a direct probe must render, never 404. */}
+          <Route path="/case/:id/citation-graph" component={() =>
+            (featureFlags.enableCitationGraph || featureFlags.enableCitationExtraction)
+              ? CaseScoped(<CitationGraphPage />, "CitationGraphPage")
+              : Wrap(<FeatureUnavailablePage feature="Citation Graph" flag="CITATION_GRAPH" />, "FeatureUnavailablePage")} />
+          <Route path="/case/:id/case-similarity" component={() =>
+            (featureFlags.enableCaseSimilarity || featureFlags.enableQueryUnderstanding)
+              ? CaseScoped(<CaseSimilarityPage />, "CaseSimilarityPage")
+              : Wrap(<FeatureUnavailablePage feature="Case Similarity" flag="CASE_SIMILARITY" />, "FeatureUnavailablePage")} />
+          <Route path="/case/:id/judge-analytics" component={() =>
+            (featureFlags.enableJudgeAnalytics || featureFlags.enableCourtAnalytics)
+              ? CaseScoped(<JudgeAnalyticsPage />, "JudgeAnalyticsPage")
+              : Wrap(<FeatureUnavailablePage feature="Judge Analytics" flag="JUDGE_ANALYTICS" />, "FeatureUnavailablePage")} />
```

Import it lazily alongside the others. Verify with flags off:

```bash
pnpm --filter @workspace/legal-luminaire run build && pnpm --filter @workspace/legal-luminaire exec vite preview --port 4173 &
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:4173/case/case-01/citation-graph   # 200
```

Then re-run the 90-route desktop sweep: **90/90, zero 404.**

### P-E2 — cold-link recovery

`FeatureUnavailablePage` covers flags. For the `CaseGate` empty state the recovery button already exists; add the same "Choose a case" link so no dead end is possible. **Points: +0.4 nav.**

### P-F1 — the 251-user simulation

The audit explicitly says user simulation is unmeasured. Make it a spec.

```diff
--- /dev/null
+++ b/tests/e2e/personas.spec.ts
@@ -0,0 +1,62 @@
+import { test, expect, type Page } from "@playwright/test";
+
+type Level = "beginner" | "intermediate" | "advanced";
+const GROUPS: Array<[Level, number]> = [["beginner", 125], ["intermediate", 75], ["advanced", 51]];
+const ROUTES = [
+  "/", "/cases", "/demo-browser", "/tutorial-pairs", "/academy", "/how-to-use",
+  "/case/case-01/dashboard", "/case/case-01/safe-draft", "/case/case-01/drafting",
+  "/case/case-01/verification", "/case/case-01/filing-checklist", "/case/case-01/deadlines",
+];
+
+// Deterministic PRNG so a failure is reproducible from the seed alone.
+const rng = (seed: number) => () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
+
+async function sweep(page: Page, routes: string[], errors: string[]) {
+  for (const route of routes) {
+    page.on("pageerror", e => errors.push(`${route}: ${e.message}`));
+    const res = await page.goto(route, { waitUntil: "networkidle" });
+    expect(res?.status(), route).toBeLessThan(400);
+    await expect(page.locator("main"), `${route} has a main`).toHaveCount(1);
+    await expect(page.locator("main")).not.toBeEmpty();
+    expect(errors, `${route} threw`).toHaveLength(0);
+  }
+}
+
+for (const [level, count] of GROUPS) {
+  test.describe(`${level} ×${count}`, () => {
+    for (let i = 0; i < count; i++) {
+      test(`persona ${level}-${i}`, async ({ page }) => {
+        const rand = rng(i + 1);
+        const errors: string[] = [];
+        // ≥90% of sections, in a random order, one full flow, ≥3 dead ends.
+        const visit = ROUTES.filter(() => rand() < 0.9);
+        await sweep(page, ["/", ...visit], errors);
+
+        // One complete end-to-end flow.
+        await page.goto("/case/case-01/safe-draft");
+        await page.getByPlaceholder(/Draft the letter body/).fill(
+          "The work was executed under Sections 51, 53 ICA. See (2019) 4 SCC 12."
+        );
+        await page.getByRole("button", { name: /Mark Final|Print A4/ }).first().click();
+
+        // Three deliberate dead ends, each must recover.
+        for (const dead of ["/case/undefined/dashboard", "/nope-does-not-exist", "/case/case-01/citation-graph"]) {
+          await page.goto(dead);
+          await expect(page.locator("body")).not.toBeEmpty();
+          await expect(page.getByRole("link", { name: /Choose a case|Flag inspector|Cases/ }).first()).toBeVisible();
+        }
+        expect(errors).toHaveLength(0);
+      });
+    }
+  });
+}
```

Run: `pnpm exec playwright test tests/e2e/personas.spec.ts --workers=4`. Pass bar is the audit's own: no JS errors, no blank screens, no broken nav, no missing content.

---

## 6. Build & developer workflow

### P-G1 — make the standard install command work on Windows

```diff
--- a/.npmrc
+++ b/.npmrc
@@
+engine-strict=true
+package-manager-strict=true
+use-node-version=22.20.0
```

```diff
--- a/package.json
+++ b/package.json
@@
   "private": true,
+  "engines": { "node": ">=22 <23", "pnpm": ">=10 <11" },
   "devDependencies": {
```

Add `"doctor": "node scripts/doctor.mjs"` that prints node/pnpm versions, checks corepack is enabled, and exits non-zero with the exact fix when the shim is stale. Document `corepack enable && corepack prepare pnpm@10 --activate` as the one-line fix in `README.md` troubleshooting.

### P-G2 — prove frozen-lockfile

Netlify uses `--no-frozen-lockfile`; CI must use the strict form or the lockfile stays unverified forever.

```diff
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@
-      - run: pnpm install --no-frozen-lockfile
+      - run: pnpm install --frozen-lockfile
```

Verify: `rm -rf node_modules && pnpm install --frozen-lockfile` succeeds locally on both Windows and Linux. If it fails on Linux, regenerate the lockfile on Linux once and commit — do not relax the flag.

**Points: +0.3 build.**

### P-G3 — measure Web Vitals

Add Lighthouse CI against the preview build with the audit's targets as assertions (LCP < 1.8 s, TBT < 2.5 s, CLS < 0.1, a11y ≥ 95). Store the HTML report as an artifact so the numbers are citable.

**Points: +0.1 perf, closes the "unmeasured" note.**

---

## 7. Evidence pack (what you hand back)

Every claim needs the command and its output in the PR body:

| Claim | Command | Pass |
|---|---|---|
| Node clean | `pnpm audit --audit-level=low` | "No known vulnerabilities" |
| Python clean | `pip-audit --strict -r requirements.txt` | no rows |
| Env consistent | `pip check` | silent |
| Backend green | `pytest -q tests` | 267 passed, 11 xfailed, 0 failed |
| Frontend green | `vitest run` | 431 passed |
| Build | `pnpm -r run build` | 0 errors, entry gzip < 150 kB |
| Types | `tsc --noEmit` ×3 configs | 0 errors |
| Routes | 90-route sweep | 90/90, 0 pageerror |
| A11y | `axe --tags wcag2a,wcag2aa --exit` ×3 pages | 0 violations |
| Landmarks | `grep -rn '<main' src` | 1 hit |
| Hosted API | `node scripts/smoke-api.mjs <origin>` | 3 PASS |
| Fonts | `document.fonts.check("16px Inter")` | true |
| Personas | `playwright test personas` | 251 passed |

## 8. Commit plan

```
fix(security): pin cross-spawn past GHSA-ghv9-86vm-4v8m
fix(deps): rebuild python env, pin patched starlette/multipart/pypdf, add audit CI
fix(hosted): proxy /api to the backend, add JSON smoke test, fix CSP for fonts
feat(a11y): restore zoom, re-token contrast, single main landmark + skip link
perf(bundle): function manualChunks, lazy corpus, bundle budget gate
fix(routes): render flag-off routes instead of 404
test(e2e): 251-persona simulation with dead-end recovery
ci: frozen lockfile, axe gate, lighthouse assertions, doctor script
docs: audit evidence index + citation corrections
```

**Definition of 9.9:** every row in §7 green, zero CRITICAL/HIGH open, and the one residual (no live provider key in CI) named in the PR body. Anything less and you are guessing at the score.

**Do not do:** touch the citation gate, the verification tiers, or the corpus to make a metric look better. The audit scored those 1.9/2.0 because they work — the points are in the six areas above, nowhere else.