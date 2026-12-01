# Gift Patch — ready-to-paste helpers for Legal Luminaire

Small, self-contained additions for `artifacts/legal-luminaire/`. These haven't been run against your repo, so adjust the import paths to match.

## G-1 · `useBackendAvailable` hook (fixes D-2 on every engine page)
`src/hooks/useBackendAvailable.ts`
```ts
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL as string | undefined;

export function useBackendAvailable() {
  const [state, setState] = useState<"checking" | "up" | "down">(API ? "checking" : "down");
  useEffect(() => {
    if (!API) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3000);
    fetch(`${API}/health`, { signal: ctrl.signal })
      .then((r) => setState(r.ok ? "up" : "down"))
      .catch(() => setState("down"))
      .finally(() => clearTimeout(t));
    return () => ctrl.abort();
  }, []);
  return state;
}
```
`src/components/BackendGate.tsx`
```tsx
import { useBackendAvailable } from "@/hooks/useBackendAvailable";

export function BackendGate({ children }: { children: React.ReactNode }) {
  const s = useBackendAvailable();
  if (s === "checking") return <p className="text-sm opacity-70">Checking engine…</p>;
  if (s === "down")
    return (
      <div role="status" className="rounded border border-amber-400 bg-amber-50 p-4 text-sm">
        This feature needs the local backend. Run it on 127.0.0.1:8000 and set VITE_API_URL.
        Demo content stays fully available.
      </div>
    );
  return <>{children}</>;
}
```
Wrap the engine panel in `AIDraftEngine`, `AIResearchEngine`, `CopilotPage`, `SafeDraftPage` and `TutorialPairDraftPage`.

## G-2 · One `ExamplePage` instead of nine (fixes part of D-3)
```tsx
// src/pages/ExamplePage.tsx
import { useParams } from "wouter"; // or react-router's useParams
import { EXAMPLES } from "@/data/examples"; // move Example33–41 content here as data
import NotFound from "./not-found";

export default function ExamplePage() {
  const { id } = useParams<{ id: string }>();
  const ex = EXAMPLES.find((e) => e.id === id);
  if (!ex) return <NotFound />;
  return (
    <article className="prose max-w-3xl">
      <h1>{ex.title}</h1>
      {ex.sections.map((s) => (
        <section key={s.heading}><h2>{s.heading}</h2><p>{s.body}</p></section>
      ))}
    </article>
  );
}
```
Route: `/example/:id`. Keep the old `/example-33` style URLs as redirects.

## G-3 · Count-drift guard test (fixes D-5)
`src/test/no-hardcoded-counts.test.ts`
```ts
import { readFileSync } from "node:fs";
import { globSync } from "glob";
import { expect, test } from "vitest";

test("no hard-coded entity counts in JSX", () => {
  const bad: string[] = [];
  for (const f of globSync("src/{pages,components}/**/*.tsx")) {
    const src = readFileSync(f, "utf8");
    const m = src.match(/>\s*\d{2,}\+?\s+(demo\s+)?(cases|standards|templates|precedents)\b/gi);
    if (m) bad.push(`${f}: ${m.join(", ")}`);
  }
  expect(bad).toEqual([]);
});
```

## G-4 · Citation-tier table test (fixes D-6)
```ts
import { describe, expect, test } from "vitest";
import { classifyCitation } from "@/lib/verification"; // your real gate function

describe.each([
  [{ sourceFound: true, factFit: true, humanReviewed: true }, "court-safe"],
  [{ sourceFound: true, factFit: true, humanReviewed: false }, "verified"],
  [{ sourceFound: true, factFit: false, humanReviewed: false }, "pending"],
  [{ sourceFound: false, factFit: false, humanReviewed: false }, "blocked"],
])("tier %o", (input, tier) => {
  test(`→ ${tier}`, () => expect(classifyCitation(input)).toBe(tier));
});
```
Change the input fields to match your real gate's signature. Base the expected tiers on your ADR, not on whatever the current code returns.

## G-5 · Keep `main` green
- GitHub → Settings → Branches → protect `main` → require all four checks: build, pytest, pip-audit and nav crawl.
- Add `.github/dependabot.yml` for both `pip` and `npm` with a weekly schedule, so the audits rarely go red.

```yaml
version: 2
updates:
  - package-ecosystem: pip
    directory: /artifacts/legal-luminaire/backend
    schedule: { interval: weekly }
  - package-ecosystem: npm
    directory: /
    schedule: { interval: weekly }
```

## G-6 · Tiny UX gifts
- Add `<title>` per page: "Safe Draft · Legal Luminaire". It helps with tabs and bookmarks.
- Add a print stylesheet that hides the nav and sidebar on every `*PrintPage`.
- Add an "Unverified" watermark on any exported draft that still has Pending citations.
