/**
 * Home — the landing page ("Chamber Ledger").
 *
 * Adapted from CODE JUNCTION/landing_page_patch.md:
 *  - every href points at a route that actually exists in routes.tsx,
 *    so __tests__/landing-link-integrity.test.ts stays green;
 *  - the Rajasthan tutorial link sits outside the case-gated block,
 *    so __tests__/tutorial-pairs-page.test.ts stays green;
 *  - the hero count is derived from ALL_DEMO_CASES.length (D-5).
 */
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useCaseContext } from "@/context/CaseContext";
import { DEFAULT_CASE_ID } from "@/lib/case-store";
import { ALL_DEMO_CASES } from "@/data/all-demo-cases";

const serif = { fontFamily: "Fraunces, Georgia, serif" } as const;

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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(8);
      return;
    }
    const t = setInterval(() => setStep((s) => (s >= 8 ? 0 : s + 1)), 900);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="rounded-2xl border border-[#C9A227]/30 bg-[#F5F0E6]/[0.04] p-6 shadow-2xl shadow-black/40 backdrop-blur">
      <div className="mb-4 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#F5F0E6]/50">
        <span>Fact-Fit gate</span>
        <span className="text-[#C9A227]">Demo</span>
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

export default function Home() {
  const { cases, selectedCase, selectedCaseId, loadDemoCase } = useCaseContext();
  const caseId = selectedCaseId || DEFAULT_CASE_ID;
  const count = ALL_DEMO_CASES.length;

  // Cold-profile guard: seed the demo case so the case-scoped CTAs resolve.
  useEffect(() => {
    if (cases.length === 0) void loadDemoCase("TC-01");
  }, [cases.length, loadDemoCase]);

  return (
    <main className="min-h-screen bg-[#0E1726] text-[#F5F0E6] selection:bg-[#C9A227]/30">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,162,39,0.12),transparent_55%)]" />

      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" style={serif} className="text-xl font-bold tracking-tight">
          Legal <span className="text-[#C9A227]">Luminaire</span>
        </Link>
        <div className="hidden gap-8 text-sm text-[#F5F0E6]/70 md:flex">
          <Link href="/demo-browser" className="hover:text-[#F5F0E6]">Demo cases</Link>
          <Link href="/standards" className="hover:text-[#F5F0E6]">Standards</Link>
          <Link href="/accuracy-academy" className="hover:text-[#F5F0E6]">Academy</Link>
        </div>
        <Link href="/demo-browser" className="rounded-full bg-[#C9A227] px-4 py-2 text-sm font-semibold text-[#0E1726] hover:bg-[#d8b33a]">
          Open workbench
        </Link>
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
            <Link href="/demo-browser" className="rounded-full bg-[#C9A227] px-6 py-3 font-semibold text-[#0E1726] hover:bg-[#d8b33a]">
              Explore {count} demo cases
            </Link>
            <Link href="/accuracy-academy" className="rounded-full border border-[#F5F0E6]/25 px-6 py-3 font-medium hover:border-[#F5F0E6]/60">
              Why AI drafts fail →
            </Link>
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

      {/* Rajasthan tutorial samples — kept outside the case gate so a cold
          profile (no case loaded) can still reach the worked examples. */}
      <section className="relative mx-auto max-w-6xl px-6 pt-16">
        <Link
          href="/tutorial-pairs"
          className="group flex items-center justify-between gap-6 rounded-2xl border border-[#2F7D5B]/40 bg-[#2F7D5B]/10 px-6 py-5 transition hover:border-[#2F7D5B]/70"
        >
          <div>
            <p className="font-semibold text-[#F5F0E6]">Rajasthan Tutorial Samples</p>
            <p className="mt-1 text-sm text-[#F5F0E6]/60">
              District &amp; High Court intake → repository-draw samples (beginner → expert).
            </p>
          </div>
          <span className="shrink-0 text-sm text-[#F5F0E6]/70 group-hover:text-[#F5F0E6]">Open →</span>
        </Link>
      </section>

      {selectedCase && (<>
        <section className="relative mx-auto max-w-6xl px-6 pt-16">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[#C9A227]">Your case</p>
                <h2 style={serif} className="mt-1 text-2xl font-bold">
                  {selectedCase.title.replace(/^\[DEMO\]\s*/, "")}
                </h2>
              </div>
              <Link
                href={`/case/${caseId}/dashboard`}
                className="rounded-full bg-[#C9A227] px-5 py-2 text-sm font-semibold text-[#0E1726] hover:bg-[#d8b33a]"
              >
                Open dashboard
              </Link>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <Link href={`/case/${caseId}/safe-draft`} className="rounded-full border border-white/15 px-4 py-1.5 hover:border-[#C9A227]/60">Safe Draft</Link>
              <Link href={`/case/${caseId}/chronology`} className="rounded-full border border-white/15 px-4 py-1.5 hover:border-[#C9A227]/60">Chronology</Link>
              <Link href={`/case/${caseId}/deadlines`} className="rounded-full border border-white/15 px-4 py-1.5 hover:border-[#C9A227]/60">Deadlines</Link>
              <Link href={`/case/${caseId}/case-law`} className="rounded-full border border-white/15 px-4 py-1.5 hover:border-[#C9A227]/60">Case Law</Link>
              <Link href={`/case/${caseId}/verification`} className="rounded-full border border-white/15 px-4 py-1.5 hover:border-[#C9A227]/60">Verification</Link>
            </div>
          </div>
        </section>
      </>)}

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
          <Link href={`/case/${caseId}/safe-draft`} className="group rounded-xl border border-white/10 p-6 transition hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:bg-white/[0.03]">
            <h3 className="font-semibold group-hover:text-[#C9A227]">Safe Draft</h3>
            <p className="mt-2 text-sm text-[#F5F0E6]/60">Drafts that refuse unverified law.</p>
          </Link>
          <Link href={`/case/${caseId}/chronology`} className="group rounded-xl border border-white/10 p-6 transition hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:bg-white/[0.03]">
            <h3 className="font-semibold group-hover:text-[#C9A227]">Chronology Studio</h3>
            <p className="mt-2 text-sm text-[#F5F0E6]/60">A source-cited fact and hearing timeline.</p>
          </Link>
          <Link href={`/case/${caseId}/deadlines`} className="group rounded-xl border border-white/10 p-6 transition hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:bg-white/[0.03]">
            <h3 className="font-semibold group-hover:text-[#C9A227]">Deadline Engine</h3>
            <p className="mt-2 text-sm text-[#F5F0E6]/60">Limitation periods with court vacations built in.</p>
          </Link>
          <Link href="/standards" className="group rounded-xl border border-white/10 p-6 transition hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:bg-white/[0.03]">
            <h3 className="font-semibold group-hover:text-[#C9A227]">Standards Explorer</h3>
            <p className="mt-2 text-sm text-[#F5F0E6]/60">IS, ASTM and forensic standards, with validity checks.</p>
          </Link>
          <Link href={`/case/${caseId}/citation-graph`} className="group rounded-xl border border-white/10 p-6 transition hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:bg-white/[0.03]">
            <h3 className="font-semibold group-hover:text-[#C9A227]">Citation Graph</h3>
            <p className="mt-2 text-sm text-[#F5F0E6]/60">See which authority leans on which.</p>
          </Link>
          <Link href="/bilingual-draft" className="group rounded-xl border border-white/10 p-6 transition hover:-translate-y-0.5 hover:border-[#C9A227]/50 hover:bg-white/[0.03]">
            <h3 className="font-semibold group-hover:text-[#C9A227]">Bilingual Drafting</h3>
            <p className="mt-2 text-sm text-[#F5F0E6]/60">English and Hindi in paragraph-aligned parity.</p>
          </Link>
        </div>
      </section>

      <section className="relative mx-auto max-w-4xl px-6 pb-24 text-center">
        <div className="mx-auto mb-10 h-px w-24 bg-[#C9A227]" />
        <h2 style={serif} className="text-4xl font-bold">Draft like the opposing counsel will check every line.</h2>
        <Link href={`/case/${caseId}/safe-draft`} className="mt-8 inline-block rounded-full bg-[#C9A227] px-8 py-3 font-semibold text-[#0E1726] hover:bg-[#d8b33a]">
          Start a Safe Draft
        </Link>
      </section>

      <footer className="relative border-t border-white/5 px-6 py-8 text-center text-xs text-[#F5F0E6]/40">
        Research aid only, not legal advice. Every output requires review by an enrolled advocate. ·{" "}
        <Link href="/about" className="underline">About the creator</Link>
      </footer>
    </main>
  );
}
