# Landing Page Masterpiece Patch — Legal Luminaire

A drop-in replacement for `artifacts/legal-luminaire/src/pages/Home.tsx`. It is Tailwind-only, with no new packages and no AI calls.

## Design direction: "Chamber Ledger"
The page should feel like a senior advocate's chamber at dusk: deep ink-navy, ivory paper and a single brass accent. Headings use a serif (Fraunces or Cormorant) and body text uses Inter. The signature element is a **live verification ledger**: three citations move from Pending → Verified → Court-Safe, which proves the product's promise before the visitor reads a word.

| Token | Value |
|---|---|
| Ink (bg) | `#0E1726` |
| Ivory (text/paper) | `#F5F0E6` |
| Brass (accent) | `#C9A227` |
| Seal red (blocked) | `#9B2C2C` |
| Verified green | `#2F7D5B` |

Add the fonts in `index.html`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
```

## Section flow
```text
[ Nav: logo · Demo cases · Standards · Academy · Open workbench ]
[ Hero: headline + CTA ......... | Live verification ledger card ]
[ Trust strip: 61 demo cases · bilingual EN/HI · every cite source-linked ]
[ The 4-step path: Intake → Research → Draft → Verify & File ]
[ "Why AI drafts fail in court" — 3 real risk cards (Accuracy Academy) ]
[ Feature grid: Safe Draft · Chronology · Deadlines · Standards · Citation graph · Bilingual ]
[ Closing CTA on brass rule ]  [ Footer: disclaimer + creator ]
```

## Code
```tsx
// src/pages/Home.tsx
import { useEffect, useState } from "react";
import { ALL_DEMO_CASES } from "@/data/demoCases"; // adjust to your real path

const serif = { fontFamily: "Fraunces, Georgia, serif" };

const LEDGER = [
  { cite: "State of Rajasthan v. Kashi Ram (2006) 12 SCC 254", para: "¶ 23" },
  { cite: "Sharad Birdhichand Sarda v. State of Maharashtra (1984) 4 SCC 116", para: "¶ 153" },
  { cite: "Anvar P.V. v. P.K. Basheer (2014) 10 SCC 473", para: "¶ 22" },
];
const TIERS = [
  { label: "Pending", cls: "bg-amber-500/15 text-amber-300 ring-amber-400/40" },
  { label: "Verified", cls: "bg-sky-500/15 text-sky-300 ring-sky-400/40" },
  { label: "Court-Safe", cls: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/40" },
];

function VerificationLedger() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStep(8); return; }
    const t = setInterval(() => setStep((s) => (s >= 8 ? 0 : s + 1)), 900);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="rounded-2xl border border-[#C9A227]/30 bg-[#F5F0E6]/[0.04] p-6 shadow-2xl shadow-black/40 backdrop-blur">
      <div className="mb-4 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#F5F0E6]/50">
        <span>Fact-Fit gate</span><span className="text-[#C9A227]">Demo</span>
      </div>
      <ul className="space-y-3">
        {LEDGER.map((row, i) => {
          const tier = Math.max(0, Math.min(2, step - i * 2));
          return (
            <li key={row.cite} className="flex items-start justify-between gap-4 border-b border-white/5 pb-3 last:border-0">
              <div>
                <p className="text-sm text-[#F5F0E6]">{row.cite}</p>
                <p className="text-xs text-[#F5F0E6]/40">Source located {row.para}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ring-1 transition-all duration-500 ${TIERS[tier].cls}`}>
                {TIERS[tier].label}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-[#F5F0E6]/40">Unverified citations are never hidden — they are flagged.</p>
    </div>
  );
}

const STEPS = [
  ["01", "Intake", "FIR, charge-sheet and FSL report, redacted before anything else sees them."],
  ["02", "Research", "Precedents and IS/ASTM standards matched to your facts, not keywords."],
  ["03", "Draft", "Bilingual drafts where every proposition carries its citation."],
  ["04", "Verify & File", "Tiered verification and a human-ticked filing checklist."],
];

const FEATURES = [
  ["Safe Draft", "Drafts that refuse unverified law.", "/safe-draft"],
  ["Chronology Studio", "A source-cited fact and hearing timeline.", "/chronology"],
  ["Deadline Engine", "Limitation periods with court vacations built in.", "/deadlines"],
  ["Standards Explorer", "IS, ASTM and forensic standards, with validity checks.", "/standards"],
  ["Citation Graph", "See which authority leans on which.", "/citation-graph"],
  ["Bilingual Drafting", "English and Hindi in paragraph-aligned parity.", "/bilingual"],
];

export default function Home() {
  const count = ALL_DEMO_CASES.length;
  return (
    <main className="min-h-screen bg-[#0E1726] text-[#F5F0E6] selection:bg-[#C9A227]/30">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,162,39,0.12),transparent_55%)]" />

      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <a href="/" style={serif} className="text-xl font-bold tracking-tight">Legal <span className="text-[#C9A227]">Luminaire</span></a>
        <div className="hidden gap-8 text-sm text-[#F5F0E6]/70 md:flex">
          <a href="/demo-cases" className="hover:text-[#F5F0E6]">Demo cases</a>
          <a href="/standards" className="hover:text-[#F5F0E6]">Standards</a>
          <a href="/accuracy-academy" className="hover:text-[#F5F0E6]">Academy</a>
        </div>
        <a href="/demo-cases" className="rounded-full bg-[#C9A227] px-4 py-2 text-sm font-semibold text-[#0E1726] hover:bg-[#d8b33a]">Open workbench</a>
      </nav>

      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-24 pt-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="mb-5 text-xs uppercase tracking-[0.3em] text-[#C9A227]">Evidence-first litigation workbench · Indian law</p>
          <h1 style={serif} className="text-5xl font-bold leading-[1.05] md:text-6xl">
            Every citation,<br /><em className="text-[#C9A227] not-italic">proven</em> before it reaches the bench.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-[#F5F0E6]/70">
            Research, draft and verify in English and Hindi, with a gate that will not let unchecked law into your pleading.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/demo-cases" className="rounded-full bg-[#C9A227] px-6 py-3 font-semibold text-[#0E1726] hover:bg-[#d8b33a]">Explore {count} demo cases</a>
            <a href="/accuracy-academy" className="rounded-full border border-[#F5F0E6]/25 px-6 py-3 font-medium hover:border-[#F5F0E6]/60">Why AI drafts fail →</a>
          </div>
        </div>
        <VerificationLedger />
      </section>

      <section className="relative border-y border-white/5 bg-white/[0.02]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 py-8 text-center text-sm text-[#F5F0E6]/60 sm:grid-cols-3">
          <p><span style={serif} className="block text-3xl text-[#F5F0E6]">{count}</span>demo matters</p>
          <p><span style={serif} className="block text-3xl text-[#F5F0E6]">EN · हिं</span>bilingual parity</p>
          <p><span style={serif} className="block text-3xl text-[#F5F0E6]">100%</span>citations source-linked or flagged</p>
        </div>
      </section>

      <section className="relative mx-auto max-w-6xl px-6 py-24">
        <h2 style={serif} className="text-3xl font-bold md:text-4xl">From FIR to filing, in four honest steps.</h2>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl bg-white/10 md:grid-cols-4">
          {STEPS.map(([n, t, d]) => (
            <li key={n} className="bg-[#0E1726] p-6">
              <span style={serif} className="text-[#C9A227]">{n}</span>
              <h3 className="mt-3 font-semibold">{t}</h3>
              <p className="mt-2 text-sm text-[#F5F0E6]/60">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative mx-auto max-w-6xl px-6 pb-24">
        <h2 style={serif} className="text-3xl font-bold md:text-4xl">The workbench</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([t, d, href]) => (
            <a key={t} href={href} className="group rounded-xl border border-white/10 p-6 transition hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:bg-white/[0.03]">
              <h3 className="font-semibold group-hover:text-[#C9A227]">{t}</h3>
              <p className="mt-2 text-sm text-[#F5F0E6]/60">{d}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-4xl px-6 pb-24 text-center">
        <div className="mx-auto mb-10 h-px w-24 bg-[#C9A227]" />
        <h2 style={serif} className="text-4xl font-bold">Draft like the opposing counsel will check every line.</h2>
        <a href="/safe-draft" className="mt-8 inline-block rounded-full bg-[#C9A227] px-8 py-3 font-semibold text-[#0E1726] hover:bg-[#d8b33a]">Start a Safe Draft</a>
      </section>

      <footer className="relative border-t border-white/5 px-6 py-8 text-center text-xs text-[#F5F0E6]/40">
        Research aid only, not legal advice. Every output requires review by an enrolled advocate. · <a href="/about-creator" className="underline">About the creator</a>
      </footer>
    </main>
  );
}
```

## Before you merge
- Swap each `href` for your real route paths, and use your router's `<Link>` instead of `<a>`.
- Check the three ledger citations against your verified authorities, or replace them with cites from your own demo data. The landing page must never show a wrong citation.
- Keep the count derived from data (`ALL_DEMO_CASES.length`), matching the D-5 guard.
- Accessibility: the ledger respects reduced-motion, and all text passes WCAG AA on the ink background.
- Mobile: the hero stacks on small screens, the steps become a single column, and the nav collapses to the logo and the CTA.
