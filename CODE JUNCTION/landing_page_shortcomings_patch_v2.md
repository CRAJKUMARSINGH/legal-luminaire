# Legal Luminaire — Landing-page corrective patch v2

## Scope and baseline

Checked against public main commit `12288de1d27f832b669578a714500f03cd961537`.
This corrects the **previous proposed landing-page replacement**, not the existing repository dashboard. If you have not installed that proposal, do not delete your existing Home.tsx: retain its dashboard, case loading, accuracy metrics and deadline fetching, and integrate only the desired presentation pieces.

No changes have been applied to your GitHub repository or published site.

## Confirmed corrections

- Actual data import: `@/data/all-demo-cases`, not `@/data/demoCases`.
- Demo browser: `/demo-browser`, not `/demo-cases`.
- Creator page: `/creator`, not `/about-creator`.
- Bilingual studio: `/bilingual-draft`, not `/bilingual`.
- Safe Draft, chronology, deadlines and citation graph use `/case/:id/...`; do not invent a case ID.
- Citation graph links obey the same two feature flags as the route.
- Remove timer-generated trust labels. Elapsed time is not evidence verification.

**Correction to the earlier test summary:** `/safe-draft`, `/chronology`, `/deadlines` and `/citation-graph` also appear in the route source through case-scoped routes or legacy handling; absence from literal flat route declarations alone does not prove they are broken. The two unambiguous nonexistent paths were `/demo-cases` and `/about-creator`. Explicit case-scoped navigation is preferable.

## 1. Add the navigation helper

Create `artifacts/legal-luminaire/src/lib/landing-navigation.ts`:

```ts
export type LandingTool = 'safe-draft' | 'chronology' | 'deadlines' | 'citation-graph';

export function landingToolHref(
  tool: LandingTool,
  selectedCaseId: string | null | undefined,
  cases: readonly { id: string }[],
): string {
  const id = selectedCaseId?.trim();
  if (!id || !cases.some((entry) => entry.id === id)) return '/cases';
  return `/case/${encodeURIComponent(id)}/${tool}`;
}

export function showLandingCitationGraph(flags: {
  enableCitationGraph: boolean;
  enableCitationExtraction: boolean;
}): boolean {
  return flags.enableCitationGraph || flags.enableCitationExtraction;
}
```

## 2. Correct imports and selected-case navigation

In the proposed landing Home.tsx, replace its imports with these (when integrating into the existing dashboard, merge imports instead of duplicating them):

```tsx
import { Link } from "wouter";
import { ALL_DEMO_CASES } from "@/data/all-demo-cases";
import { useCaseContext } from "@/context/CaseContext";
import { featureFlags } from "@/config/featureFlags";
import { landingToolHref, showLandingCitationGraph } from "@/lib/landing-navigation";
import { Badge } from "@/components/ui/badge";
```

Inside `Home`, before its return:

```tsx
const { cases, selectedCaseId } = useCaseContext();
const count = ALL_DEMO_CASES.length;
const safeDraftHref = landingToolHref("safe-draft", selectedCaseId, cases);
const features: { title: string; description: string; href: string }[] = [
  { title: "Safe Draft", description: "Citation-aware drafting.", href: safeDraftHref },
  { title: "Chronology Studio", description: "Matter timelines.", href: landingToolHref("chronology", selectedCaseId, cases) },
  { title: "Deadline Engine", description: "Matter deadlines.", href: landingToolHref("deadlines", selectedCaseId, cases) },
  { title: "Standards Explorer", description: "Standards research.", href: "/standards" },
  { title: "Bilingual Drafting", description: "English and Hindi drafting.", href: "/bilingual-draft" },
];
if (showLandingCitationGraph(featureFlags)) {
  features.push({ title: "Citation Graph", description: "Authority relationships.", href: landingToolHref("citation-graph", selectedCaseId, cases) });
}
```

Delete the old module-level `FEATURES` array. Replace its rendering loop with:

```tsx
{features.map(({ title, description, href }) => (
  <Link key={title} href={href} className="group rounded-lg border border-border p-6 transition-colors hover:bg-accent">
    <h3 className="font-semibold text-foreground">{title}</h3>
    <p className="mt-2 text-sm text-muted-foreground">{description}</p>
  </Link>
))}
```

Use the repository's existing Wouter router for **this external-repository patch**; do not install a second router. The separate Lovable template remains unchanged.

## 3. Replace all proposed-page anchors

Use `<Link>` for internal navigation, preserving the desired existing className:

| Old href | New href |
|---|---|
| `/` | `/` |
| `/demo-cases` (every occurrence) | `/demo-browser` |
| `/about-creator` | `/creator` |
| `/accuracy-academy` | `/accuracy-academy` (already valid) |
| `/standards` | `/standards` (already valid) |
| `/safe-draft` (closing CTA) | `{safeDraftHref}` |

Examples:

```tsx
<Link href="/demo-browser">Explore {count} demo cases</Link>
<Link href={safeDraftHref}>
  {safeDraftHref === "/cases" ? "Choose a case to draft" : "Start a Safe Draft"}
</Link>
<Link href="/creator">About the creator</Link>
```

When no valid selected case exists, case-specific links open `/cases`; they do not start drafting automatically. The user chooses a case, then opens its tool. Preserve the existing dashboard's case-loading behavior when integrating there.

## 4. Replace the simulated verification ledger

Delete `LEDGER`, `TIERS`, the old `VerificationLedger`, and its interval/effect. The memorized sample citations and paragraph numbers must not be treated as sourced authorities.

Use this non-verifying workflow panel instead:

```tsx
function VerificationLedger() {
  const checks = ["Authority source", "Pinpoint passage", "Applicability to the matter"];
  return (
    <section aria-label="Citation review" className="rounded-lg border border-border bg-card p-6 text-card-foreground">
      <h2 className="font-semibold">Citation review</h2>
      <Badge variant="outline" className="mt-2">Illustrative workflow — no live assessment</Badge>
      <ul className="mt-4 space-y-3">
        {checks.map((check) => (
          <li key={check} className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 last:border-0">
            <span className="text-sm">{check}</span>
            <Badge variant="outline">Not assessed</Badge>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted-foreground">No source or matter has been assessed in this panel. Advocate review is required before filing.</p>
    </section>
  );
}
```

Do not later promote these labels using a timer, a demo score, a source URL alone, or the count of verified claims. Real trust labels require the repository's actual verification output and its supporting evidence. This patch intentionally does not introduce a new verification engine.

Also remove the proposed page's unsupported “100%” statistic and absolute “Every citation, proven” promise. Suggested replacements:

- Headline: **Legal Luminaire**
- Supporting line: **Research, draft and review Indian-law matters in English and Hindi.**
- Third trust-strip item: **Advocate review required / before filing**

Keep demo counts derived from `ALL_DEMO_CASES.length`, not a hand-written number. The existing dataset contains metadata for demo matters; it is not a count of individually verified legal authorities.

## 5. Add regression tests beside the repository's tests

Create `artifacts/legal-luminaire/src/__tests__/landing-navigation.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { landingToolHref, showLandingCitationGraph } from '../lib/landing-navigation';

describe('Landing navigation', () => {
  it('uses a case that actually exists for every case-scoped tool', () => {
    for (const tool of ['safe-draft', 'chronology', 'deadlines', 'citation-graph'] as const) {
      expect(landingToolHref(tool, 'case-01', [{ id: 'case-01' }])).toBe(`/case/case-01/${tool}`);
    }
  });
  it('sends an empty selection to the case selector', () => {
    expect(landingToolHref('safe-draft', undefined, [])).toBe('/cases');
    expect(landingToolHref('safe-draft', ' ', [])).toBe('/cases');
  });
  it('rejects a stale or unknown case identifier', () => {
    expect(landingToolHref('deadlines', 'missing', [{ id: 'case-01' }])).toBe('/cases');
  });
  it('encodes identifiers rather than allowing path injection', () => {
    expect(landingToolHref('chronology', 'case/02', [{ id: 'case/02' }])).toBe('/case/case%2F02/chronology');
  });
  it('hides the graph when both route flags are off', () => {
    expect(showLandingCitationGraph({ enableCitationGraph: false, enableCitationExtraction: false })).toBe(false);
  });
  it('matches either flag that enables the repository graph route', () => {
    expect(showLandingCitationGraph({ enableCitationGraph: true, enableCitationExtraction: false })).toBe(true);
    expect(showLandingCitationGraph({ enableCitationGraph: false, enableCitationExtraction: true })).toBe(true);
  });
});
```

## Validation and application

**Results: all 6 helper regression tests passed; all 10 corrected destinations are declared in the repository; the corrected data export exists.** The helper tests were executed in isolation with Vitest against the exact code above. Route destinations and import paths are checked against the downloaded public commit. Full repository type checking, production build, browser rendering, case loading and live backend verification have **not** been exercised by this corrective patch.

After applying in Replit, run the package's existing `test` and `typecheck` scripts. Then check:

1. `/demo-browser` and `/creator` open their intended pages.
2. With no valid selected case, Safe Draft opens the case selector.
3. With a selected existing case, Safe Draft, chronology and deadlines retain that case ID.
4. Citation Graph is absent when both relevant flags are off and reachable when either is on.
5. The review panel remains “Not assessed” after waiting; it never claims verification.
6. On desktop and mobile, all changed links remain visible and text does not overlap.

Do not replace current Home.tsx wholesale merely to apply these corrections: it already contains substantial working dashboard behavior that the earlier landing-page proposal omitted.
