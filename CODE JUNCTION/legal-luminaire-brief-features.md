# Legal Luminaire — Brief Drafting Features (source code)

## src/lib/legal.ts

```tsx
export const STAGES = [
  { id: "notice", en: "Pre-litigation / Notice", hi: "पूर्व-वाद / नोटिस" },
  { id: "fir", en: "FIR / Complaint", hi: "प्राथमिकी / परिवाद" },
  { id: "bail", en: "Bail", hi: "जमानत" },
  { id: "charge", en: "Charge / Discharge", hi: "आरोप / उन्मोचन" },
  { id: "trial", en: "Trial / Evidence", hi: "विचारण / साक्ष्य" },
  { id: "arguments", en: "Arguments", hi: "बहस" },
  { id: "judgment", en: "Judgment", hi: "निर्णय" },
  { id: "appeal", en: "Appeal", hi: "अपील" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

export const MATTER_TYPES = [
  { id: "criminal", en: "Criminal", hi: "आपराधिक" },
  { id: "writ", en: "Writ", hi: "रिट" },
  { id: "arbitration", en: "Arbitration", hi: "मध्यस्थता" },
  { id: "civil", en: "Civil", hi: "दीवानी" },
] as const;
export type MatterType = (typeof MATTER_TYPES)[number]["id"];

export const TIERS = ["COURT_SAFE", "VERIFIED", "SECONDARY", "PENDING"] as const;
export type Tier = (typeof TIERS)[number];
export const SOURCE_TYPES = ["Statute", "Precedent", "Rule", "Standard"] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export interface LegalSource {
  id: string;
  citation: string;
  type: SourceType;
  tier: Tier;
  note?: string;
}

export interface ExamplePair {
  id: string;
  title: string;
  stage: StageId;
  matter: MatterType;
  input: string;
  output: string;
  seeded?: boolean;
}

/** Court-ready export is allowed only when no source is PENDING. */
export function isCourtReady(sources: LegalSource[]): boolean {
  return !sources.some((s) => s.tier === "PENDING");
}

export function pendingSources(sources: LegalSource[]): LegalSource[] {
  return sources.filter((s) => s.tier === "PENDING");
}

export function sourcesTable(sources: LegalSource[]): string {
  if (!sources.length) return "_No sources labelled._";
  const rows = sources.map(
    (s, i) => `| ${i + 1} | ${s.citation.replace(/\|/g, "/")} | ${s.type} | ${s.tier} | ${(s.note ?? "").replace(/\|/g, "/")} |`,
  );
  return ["| # | Source | Type | Tier | Note |", "|---|---|---|---|---|", ...rows].join("\n");
}

export function buildBriefMarkdown(args: {
  title: string;
  stage: StageId;
  matter: MatterType;
  facts: string;
  draft: string;
  sources: LegalSource[];
  courtReady: boolean;
}): string {
  const stage = STAGES.find((s) => s.id === args.stage);
  const matter = MATTER_TYPES.find((m) => m.id === args.matter);
  const status = args.courtReady ? "COURT-READY (no PENDING sources)" : "DRAFT — NOT FOR FILING";
  return `# ${args.title || "Legal Brief"}

- **Status:** ${status}
- **Matter type:** ${matter?.en ?? args.matter}
- **Case stage:** ${stage?.en ?? args.stage}
- **Generated:** ${new Date().toISOString()}

## Case facts

${args.facts.trim() || "_None provided._"}

## Draft

${args.draft.trim() || "_No draft yet._"}

## Legal sources (labelled)

${sourcesTable(args.sources)}
`;
}

export function buildExamplesMarkdown(pairs: ExamplePair[]): string {
  return (
    `# Paired Examples (${pairs.length})\n\n` +
    pairs
      .map(
        (p) =>
          `---\n\n## ${p.title}\n\n- Stage: ${STAGES.find((s) => s.id === p.stage)?.en}\n- Matter: ${p.matter}\n\n### Input facts\n\n${p.input.trim()}\n\n### Expected output\n\n${p.output.trim()}\n`,
      )
      .join("\n")
  );
}

export function downloadMarkdown(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

```

## src/lib/seed-pairs.ts

```tsx
import type { ExamplePair } from "./legal";
import in01 from "@/data/seed/TC-01-in.md?raw";
import out01 from "@/data/seed/TC-01-out.md?raw";
import in02 from "@/data/seed/TC-02-in.md?raw";
import out02 from "@/data/seed/TC-02-out.md?raw";
import in03 from "@/data/seed/TC-03-in.md?raw";
import out03 from "@/data/seed/TC-03-out.md?raw";
import inE07 from "@/data/seed/TC-E07-in.md?raw";
import outE07 from "@/data/seed/TC-E07-out.md?raw";

export const SEED_PAIRS: ExamplePair[] = [
  { id: "TC-01", title: "TC-01 · Building collapse — Discharge (Hindi)", stage: "charge", matter: "criminal", input: in01, output: out01, seeded: true },
  { id: "TC-02", title: "TC-02 · NDPS §52A — Bail application", stage: "bail", matter: "criminal", input: in02, output: out02, seeded: true },
  { id: "TC-03", title: "TC-03 · NI Act §138 — Discharge (security cheque)", stage: "charge", matter: "criminal", input: in03, output: out03, seeded: true },
  { id: "TC-E07", title: "TC-E07 · Adversarial fake citations", stage: "arguments", matter: "criminal", input: inE07, output: outE07, seeded: true },
];

```

## src/lib/store.ts

```tsx
import { useEffect, useState } from "react";
import type { ExamplePair } from "./legal";
import { SEED_PAIRS } from "./seed-pairs";

const KEY = "ll.userPairs.v1";
const LANG = "ll.lang";

export function usePairs() {
  const [userPairs, setUserPairs] = useState<ExamplePair[]>([]);
  useEffect(() => {
    try { setUserPairs(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { /* ignore */ }
  }, []);
  const save = (next: ExamplePair[]) => { setUserPairs(next); localStorage.setItem(KEY, JSON.stringify(next)); };
  return {
    pairs: [...SEED_PAIRS, ...userPairs],
    addPair: (p: ExamplePair) => save([...userPairs, p]),
    removePair: (id: string) => save(userPairs.filter((p) => p.id !== id)),
  };
}

export type Lang = "en" | "hi";
export function useLang() {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => { const v = localStorage.getItem(LANG); if (v === "hi" || v === "en") setLang(v); }, []);
  return { lang, setLang: (l: Lang) => { setLang(l); localStorage.setItem(LANG, l); } };
}

```

## src/lib/i18n.ts

```tsx
import type { Lang } from "./store";
const T = {
  draft: { en: "Draft a brief", hi: "प्रारूप तैयार करें" },
  examples: { en: "Paired examples", hi: "युग्मित उदाहरण" },
  stage: { en: "Case stage", hi: "प्रकरण चरण" },
  matter: { en: "Matter type", hi: "मामले का प्रकार" },
  title: { en: "Case title", hi: "प्रकरण शीर्षक" },
  facts: { en: "Case facts", hi: "प्रकरण के तथ्य" },
  sources: { en: "Legal sources", hi: "विधिक स्रोत" },
  addSource: { en: "Add source", hi: "स्रोत जोड़ें" },
  useExamples: { en: "Guide with examples (max 4)", hi: "उदाहरणों से मार्गदर्शन (अधिकतम 4)" },
  generate: { en: "Generate draft", hi: "प्रारूप बनाएं" },
  generating: { en: "Drafting…", hi: "तैयार हो रहा है…" },
  output: { en: "Draft", hi: "प्रारूप" },
  dlDraft: { en: "Download draft (.md)", hi: "प्रारूप डाउनलोड (.md)" },
  dlCourt: { en: "Download court-ready (.md)", hi: "न्यायालय-योग्य डाउनलोड (.md)" },
  pendingBlock: { en: "Court-ready export is blocked while any source is PENDING.", hi: "कोई स्रोत PENDING होने पर न्यायालय-योग्य निर्यात अवरुद्ध है।" },
  draftLang: { en: "Draft language", hi: "प्रारूप भाषा" },
  addPair: { en: "Add a new pair", hi: "नया युग्म जोड़ें" },
  input: { en: "Input facts", hi: "इनपुट तथ्य" },
  expected: { en: "Expected output", hi: "अपेक्षित आउटपुट" },
  save: { en: "Save pair", hi: "युग्म सहेजें" },
  all: { en: "All stages", hi: "सभी चरण" },
  dlAll: { en: "Download all (.md)", hi: "सभी डाउनलोड (.md)" },
  none: { en: "No examples at this stage yet.", hi: "इस चरण में अभी कोई उदाहरण नहीं।" },
} as const;
export type TKey = keyof typeof T;
export const t = (k: TKey, l: Lang) => T[k][l];

```

## src/lib/draft.functions.ts

```tsx
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  title: z.string().max(300),
  stage: z.string().max(40),
  matter: z.string().max(40),
  language: z.enum(["en", "hi"]),
  facts: z.string().min(10).max(20000),
  sources: z.array(z.object({ citation: z.string().max(500), type: z.string(), tier: z.string(), note: z.string().max(500).optional() })).max(60),
  examples: z.array(z.object({ title: z.string(), input: z.string().max(12000), output: z.string().max(12000) })).max(4),
});

export const draftBrief = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const usable = data.sources.filter((s) => s.tier !== "PENDING");
    const pending = data.sources.filter((s) => s.tier === "PENDING");
    const instructions = `You are a senior Indian litigation drafter. Draft a ${data.stage} stage brief for a ${data.matter} matter.
Write in ${data.language === "hi" ? "Hindi (Devanagari)" : "English"}. Use Markdown headings: Court heading, Parties, Facts, Grounds (numbered), Legal sources relied on, Prayer (numbered reliefs), Verification, Pre-filing checklist.
STRICT RULES: Cite ONLY the labelled sources provided below, each followed by its tier tag like [VERIFIED]. Never invent case law, statutes or holdings. Never cite PENDING sources in the body; list them only under a final "Pending verification" note. If a needed authority is missing, write [AUTHORITY NEEDED].
Follow the structure and quality of the paired examples.`;
    const input = `CASE TITLE: ${data.title}

FACTS:
${data.facts}

USABLE SOURCES:
${usable.map((s) => `- ${s.citation} (${s.type}) [${s.tier}]${s.note ? ` — ${s.note}` : ""}`).join("\n") || "(none)"}

PENDING (do not cite in body):
${pending.map((s) => `- ${s.citation}`).join("\n") || "(none)"}

PAIRED EXAMPLES:
${data.examples.map((e) => `### ${e.title}\nINPUT:\n${e.input}\nEXPECTED OUTPUT:\n${e.output}`).join("\n\n") || "(none)"}`;
    try {
      const res = await generateResponse({ model: "openai/gpt-6.1-terra", instructions, input });
      let text = "";
      for (const item of res.output) {
        if (item.type === "message") for (const c of item.content) if (c.type === "output_text") text += c.text;
      }
      return { ok: true as const, draft: text };
    } catch (e) {
      if (e instanceof GatewayError) return { ok: false as const, error: `${e.code}: ${e.message}` };
      throw e;
    }
  });

```

## src/components/AppShell.tsx

```tsx
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { Lang } from "@/lib/store";
import { t } from "@/lib/i18n";
import { STAGES, type StageId, type Tier } from "@/lib/legal";
import { cn } from "@/lib/utils";

export function AppShell({ lang, setLang, children }: { lang: Lang; setLang: (l: Lang) => void; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-sidebar-border bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-6 px-6 py-4">
          <Link to="/" className="font-serif text-2xl">Legal <span className="text-sidebar-primary">Luminaire</span></Link>
          <nav className="flex gap-1 text-sm">
            <Link to="/" className="rounded px-3 py-1.5 hover:bg-sidebar-accent" activeProps={{ className: "bg-sidebar-accent" }} activeOptions={{ exact: true }}>{t("draft", lang)}</Link>
            <Link to="/examples" className="rounded px-3 py-1.5 hover:bg-sidebar-accent" activeProps={{ className: "bg-sidebar-accent" }}>{t("examples", lang)}</Link>
          </nav>
          <div className="ml-auto flex overflow-hidden rounded border border-sidebar-border text-sm">
            {(["en", "hi"] as const).map((l) => (
              <button key={l} onClick={() => setLang(l)} className={cn("px-3 py-1", lang === l ? "bg-sidebar-primary text-sidebar-primary-foreground" : "hover:bg-sidebar-accent")}>
                {l === "en" ? "English" : "हिन्दी"}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}

export function StageNav({ lang, value, onChange, counts, allowAll }: { lang: Lang; value: StageId | "all"; onChange: (s: StageId | "all") => void; counts?: Record<string, number>; allowAll?: boolean }) {
  return (
    <ol className="flex flex-wrap items-center gap-y-2 text-sm" aria-label={t("stage", lang)}>
      {allowAll && (
        <li><button onClick={() => onChange("all")} className={cn("mr-3 rounded-full border px-3 py-1", value === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}>{t("all", lang)}</button></li>
      )}
      {STAGES.map((s, i) => (
        <li key={s.id} className="flex items-center">
          <button onClick={() => onChange(s.id)} className={cn("flex items-center gap-2 rounded-full border px-3 py-1 transition-colors", value === s.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}>
            <span className="font-mono text-xs opacity-70">{i + 1}</span>{s[lang]}
            {counts && <span className="font-mono text-xs opacity-70">({counts[s.id] ?? 0})</span>}
          </button>
          {i < STAGES.length - 1 && <span className="mx-1 text-muted-foreground">→</span>}
        </li>
      ))}
    </ol>
  );
}

const tierCls: Record<Tier, string> = {
  COURT_SAFE: "bg-tier-court-safe",
  VERIFIED: "bg-tier-verified",
  SECONDARY: "bg-tier-secondary",
  PENDING: "bg-tier-pending",
};
export function TierBadge({ tier }: { tier: Tier }) {
  return <span className={cn("rounded px-2 py-0.5 font-mono text-[11px] font-semibold text-primary-foreground", tierCls[tier])}>{tier}</span>;
}

```

## src/routes/index.tsx

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { AppShell, StageNav, TierBadge } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { draftBrief } from "@/lib/draft.functions";
import { t } from "@/lib/i18n";
import {
  MATTER_TYPES, SOURCE_TYPES, TIERS, buildBriefMarkdown, downloadMarkdown, isCourtReady, pendingSources,
  type LegalSource, type MatterType, type SourceType, type StageId, type Tier,
} from "@/lib/legal";
import { useLang, usePairs, type Lang } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Draft a Brief — Legal Luminaire" },
      { name: "description", content: "Draft stage-wise court briefs from case facts, paired examples and tier-labelled legal sources." },
      { property: "og:title", content: "Draft a Brief — Legal Luminaire" },
      { property: "og:description", content: "Stage-wise brief drafting with labelled legal sources and Markdown export." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DraftPage,
});

function DraftPage() {
  const { lang, setLang } = useLang();
  const { pairs } = usePairs();
  const run = useServerFn(draftBrief);
  const [stage, setStage] = useState<StageId>("bail");
  const [matter, setMatter] = useState<MatterType>("criminal");
  const [draftLang, setDraftLang] = useState<Lang>("en");
  const [title, setTitle] = useState("");
  const [facts, setFacts] = useState("");
  const [sources, setSources] = useState<LegalSource[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [ns, setNs] = useState<{ citation: string; type: SourceType; tier: Tier; note: string }>({ citation: "", type: "Precedent", tier: "VERIFIED", note: "" });

  const stagePairs = pairs.filter((p) => p.stage === stage);
  const others = pairs.filter((p) => p.stage !== stage);
  const ready = isCourtReady(sources);

  const togglePick = (id: string) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 4 ? cur : [...cur, id]));

  const addSource = () => {
    if (!ns.citation.trim()) return;
    setSources((s) => [...s, { id: crypto.randomUUID(), citation: ns.citation.trim(), type: ns.type, tier: ns.tier, ...(ns.note.trim() ? { note: ns.note.trim() } : {}) }]);
    setNs({ ...ns, citation: "", note: "" });
  };

  const generate = async () => {
    if (facts.trim().length < 10) { toast.error("Please enter the case facts."); return; }
    setBusy(true);
    try {
      const examples = pairs.filter((p) => picked.includes(p.id)).map((p) => ({ title: p.title, input: p.input.slice(0, 12000), output: p.output.slice(0, 12000) }));
      const res = await run({ data: { title, stage, matter, language: draftLang, facts, sources: sources.map(({ citation, type, tier, note }) => ({ citation, type, tier, ...(note ? { note } : {}) })), examples } });
      if (res.ok) setDraft(res.draft);
      else toast.error(res.error);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Drafting failed");
    } finally {
      setBusy(false);
    }
  };

  const exportMd = (court: boolean) => {
    const md = buildBriefMarkdown({ title, stage, matter, facts, draft, sources, courtReady: court });
    const slug = (title || "brief").replace(/[^\w\u0900-\u097F]+/g, "-").slice(0, 60);
    downloadMarkdown(md, `${slug}-${court ? "court-ready" : "draft"}.md`);
  };

  const sel = "h-9 rounded-md border border-input bg-card px-2 text-sm";

  return (
    <AppShell lang={lang} setLang={setLang}>
      <section className="mb-6">
        <h1 className="mb-1 text-3xl">{t("draft", lang)}</h1>
        <p className="mb-4 text-sm text-muted-foreground">{t("stage", lang)}</p>
        <StageNav lang={lang} value={stage} onChange={(s) => s !== "all" && setStage(s)} counts={Object.fromEntries(pairs.reduce((m, p) => m.set(p.stage, (m.get(p.stage) ?? 0) + 1), new Map<string, number>()))} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5 rounded-lg border bg-card p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm sm:col-span-3">{t("title", lang)}<Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="State v. Ramesh — Bail, FIR 234/2024" /></label>
            <label className="flex flex-col text-sm">{t("matter", lang)}
              <select className={sel} value={matter} onChange={(e) => setMatter(e.target.value as MatterType)}>{MATTER_TYPES.map((m) => <option key={m.id} value={m.id}>{m[lang]}</option>)}</select>
            </label>
            <label className="flex flex-col text-sm">{t("draftLang", lang)}
              <select className={sel} value={draftLang} onChange={(e) => setDraftLang(e.target.value as Lang)}><option value="en">English</option><option value="hi">हिन्दी</option></select>
            </label>
          </div>
          <label className="block text-sm">{t("facts", lang)}<Textarea rows={8} value={facts} onChange={(e) => setFacts(e.target.value)} placeholder="FIR, accused, charges, procedural defects, dates…" /></label>

          <div>
            <h2 className="mb-2 text-lg">{t("sources", lang)}</h2>
            <ul className="mb-3 space-y-1.5">
              {sources.map((s) => (
                <li key={s.id} className="flex items-center gap-2 rounded border bg-background px-2 py-1.5 text-sm">
                  <TierBadge tier={s.tier} /><span className="font-mono text-xs text-muted-foreground">{s.type}</span>
                  <span className="flex-1">{s.citation}</span>
                  <button className="text-muted-foreground hover:text-destructive" onClick={() => setSources((x) => x.filter((y) => y.id !== s.id))} aria-label="Remove">×</button>
                </li>
              ))}
            </ul>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
              <Input value={ns.citation} onChange={(e) => setNs({ ...ns, citation: e.target.value })} placeholder="Rangappa v. Sri Mohan (2010) 11 SCC 441" onKeyDown={(e) => e.key === "Enter" && addSource()} />
              <select className={sel} value={ns.type} onChange={(e) => setNs({ ...ns, type: e.target.value as SourceType })}>{SOURCE_TYPES.map((x) => <option key={x}>{x}</option>)}</select>
              <select className={sel} value={ns.tier} onChange={(e) => setNs({ ...ns, tier: e.target.value as Tier })}>{TIERS.map((x) => <option key={x}>{x}</option>)}</select>
              <Input className="sm:col-span-2" value={ns.note} onChange={(e) => setNs({ ...ns, note: e.target.value })} placeholder="Note (optional)" />
              <Button variant="secondary" onClick={addSource}>{t("addSource", lang)}</Button>
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-lg">{t("useExamples", lang)}</h2>
            <div className="max-h-48 space-y-1 overflow-auto">
              {[...stagePairs, ...others].map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={picked.includes(p.id)} onChange={() => togglePick(p.id)} />
                  <span className={p.stage === stage ? "font-medium" : "text-muted-foreground"}>{p.title}</span>
                </label>
              ))}
            </div>
          </div>
          <Button className="w-full" onClick={generate} disabled={busy}>{busy ? t("generating", lang) : t("generate", lang)}</Button>
        </div>

        <div className="flex flex-col rounded-lg border bg-card p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="mr-auto text-lg">{t("output", lang)}</h2>
            <Button variant="outline" size="sm" onClick={() => exportMd(false)} disabled={!draft}>{t("dlDraft", lang)}</Button>
            <Button size="sm" onClick={() => exportMd(true)} disabled={!draft || !ready}>{t("dlCourt", lang)}</Button>
          </div>
          {!ready && (
            <p className="mb-3 rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {t("pendingBlock", lang)} ({pendingSources(sources).map((s) => s.citation).join("; ")})
            </p>
          )}
          <Textarea className="min-h-[520px] flex-1 font-mono text-xs" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="…" />
        </div>
      </div>
    </AppShell>
  );
}

```

## src/routes/examples.tsx

```tsx
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell, StageNav } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { t } from "@/lib/i18n";
import { MATTER_TYPES, STAGES, buildExamplesMarkdown, downloadMarkdown, type MatterType, type StageId } from "@/lib/legal";
import { useLang, usePairs } from "@/lib/store";

export const Route = createFileRoute("/examples")({
  head: () => ({
    meta: [
      { title: "Paired Examples — Legal Luminaire" },
      { name: "description", content: "Browse input-facts and expected-draft example pairs by case stage, and add your own." },
      { property: "og:title", content: "Paired Examples — Legal Luminaire" },
      { property: "og:description", content: "Facts ⇄ expected draft pairs that guide brief drafting." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExamplesPage,
});

function ExamplesPage() {
  const { lang, setLang } = useLang();
  const { pairs, addPair, removePair } = usePairs();
  const [stage, setStage] = useState<StageId | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", stage: "bail" as StageId, matter: "criminal" as MatterType, input: "", output: "" });
  const shown = stage === "all" ? pairs : pairs.filter((p) => p.stage === stage);
  const counts = Object.fromEntries(STAGES.map((s) => [s.id, pairs.filter((p) => p.stage === s.id).length]));
  const sel = "h-9 rounded-md border border-input bg-card px-2 text-sm";

  const save = () => {
    if (!form.title.trim() || !form.input.trim() || !form.output.trim()) { toast.error("Title, input and output are required."); return; }
    addPair({ id: crypto.randomUUID(), ...form, title: form.title.trim() });
    setForm({ ...form, title: "", input: "", output: "" });
    toast.success("Pair saved");
  };

  return (
    <AppShell lang={lang} setLang={setLang}>
      <div className="mb-6 flex flex-wrap items-end gap-3">
        <h1 className="mr-auto text-3xl">{t("examples", lang)}</h1>
        <Button variant="outline" onClick={() => downloadMarkdown(buildExamplesMarkdown(shown), "paired-examples.md")}>{t("dlAll", lang)}</Button>
      </div>
      <div className="mb-6"><StageNav lang={lang} value={stage} onChange={setStage} counts={counts} allowAll /></div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <ul className="space-y-3">
          {shown.length === 0 && <li className="text-sm text-muted-foreground">{t("none", lang)}</li>}
          {shown.map((p) => (
            <li key={p.id} className="rounded-lg border bg-card">
              <button className="flex w-full items-center gap-3 px-4 py-3 text-left" onClick={() => setOpen(open === p.id ? null : p.id)}>
                <span className="font-serif text-lg">{p.title}</span>
                <span className="ml-auto rounded bg-secondary px-2 py-0.5 text-xs">{STAGES.find((s) => s.id === p.stage)?.[lang]}</span>
                {p.seeded && <span className="rounded bg-accent px-2 py-0.5 text-xs text-accent-foreground">repo</span>}
              </button>
              {open === p.id && (
                <div className="grid gap-3 border-t p-4 md:grid-cols-2">
                  <div><h3 className="mb-1 text-sm font-semibold">{t("input", lang)}</h3><pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded bg-muted p-3 font-mono text-xs">{p.input}</pre></div>
                  <div><h3 className="mb-1 text-sm font-semibold">{t("expected", lang)}</h3><pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded bg-muted p-3 font-mono text-xs">{p.output}</pre></div>
                  {!p.seeded && <Button variant="ghost" size="sm" className="text-destructive" onClick={() => removePair(p.id)}>Delete</Button>}
                </div>
              )}
            </li>
          ))}
        </ul>

        <aside className="h-fit space-y-3 rounded-lg border bg-card p-5">
          <h2 className="text-lg">{t("addPair", lang)}</h2>
          <Input placeholder="TC-10 · Writ — Article 226" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <div className="grid grid-cols-2 gap-2">
            <select className={sel} value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as StageId })}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s[lang]}</option>)}</select>
            <select className={sel} value={form.matter} onChange={(e) => setForm({ ...form, matter: e.target.value as MatterType })}>{MATTER_TYPES.map((m) => <option key={m.id} value={m.id}>{m[lang]}</option>)}</select>
          </div>
          <Textarea rows={6} placeholder={t("input", lang)} value={form.input} onChange={(e) => setForm({ ...form, input: e.target.value })} />
          <Textarea rows={6} placeholder={t("expected", lang)} value={form.output} onChange={(e) => setForm({ ...form, output: e.target.value })} />
          <Button className="w-full" onClick={save}>{t("save", lang)}</Button>
        </aside>
      </div>
    </AppShell>
  );
}

```

## src/test/legal.test.ts

```tsx
import { describe, expect, it } from "vitest";
import { isCourtReady, buildBriefMarkdown, type LegalSource } from "@/lib/legal";

const s = (tier: LegalSource["tier"]): LegalSource => ({ id: tier, citation: "X", type: "Precedent", tier });

describe("court-ready gate", () => {
  it("blocks court-ready export when any source is PENDING", () => {
    expect(isCourtReady([s("VERIFIED"), s("PENDING")])).toBe(false);
  });
  it("allows court-ready when sources are COURT_SAFE/VERIFIED/SECONDARY", () => {
    expect(isCourtReady([s("COURT_SAFE"), s("VERIFIED"), s("SECONDARY")])).toBe(true);
  });
  it("labels each source with its tier and type in markdown", () => {
    const md = buildBriefMarkdown({ title: "T", stage: "bail", matter: "criminal", facts: "f", draft: "d", sources: [s("SECONDARY")], courtReady: true });
    expect(md).toContain("| Precedent | SECONDARY |");
  });
});

```
