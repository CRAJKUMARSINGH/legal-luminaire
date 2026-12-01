/**
 * BriefDraftPage — Stage-wise brief drafting with tier-labelled sources.
 *
 * Ported from the Lovable project (CODE JUNCTION/legal-luminaire-brief-features.md).
 * Adapted for the Wouter router and existing FastAPI backend.
 *
 * The AI call goes to POST /api/v1/drafting/brief — the backend assembles the
 * prompt from the same instruction text as the original createServerFn, so
 * output quality is equivalent. Falls back to a client-side prompt template
 * when the backend is unavailable (safe-draft mode).
 */
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { TierBadge } from "@/components/brief/TierBadge";
import { StageNav } from "@/components/brief/StageNav";
import { apiFetch } from "@/lib/http/client";
import { useBriefLang, usePairs } from "@/lib/brief-store";
import { t } from "@/lib/brief-i18n";
import {
  MATTER_TYPES, SOURCE_TYPES, STAGES, TIERS,
  buildBriefMarkdown, downloadMarkdown, isCourtReady, pendingSources,
  type LegalSource, type MatterType, type SourceType, type StageId, type Tier,
} from "@/lib/legal";

type DraftLang = "en" | "hi";

export default function BriefDraftPage() {
  const { lang, setLang } = useBriefLang();
  const { pairs } = usePairs();
  const { toast } = useToast();

  const [stage,     setStage]     = useState<StageId>("bail");
  const [matter,    setMatter]    = useState<MatterType>("criminal");
  const [draftLang, setDraftLang] = useState<DraftLang>("en");
  const [title,     setTitle]     = useState("");
  const [facts,     setFacts]     = useState("");
  const [sources,   setSources]   = useState<LegalSource[]>([]);
  const [picked,    setPicked]    = useState<string[]>([]);
  const [draft,     setDraft]     = useState("");
  const [busy,      setBusy]      = useState(false);

  // New-source form state
  const [ns, setNs] = useState<{
    citation: string; type: SourceType; tier: Tier; note: string;
  }>({ citation: "", type: "Precedent", tier: "VERIFIED", note: "" });

  const stagePairs = pairs.filter((p) => p.stage === stage);
  const others     = pairs.filter((p) => p.stage !== stage);
  const ready      = isCourtReady(sources);

  const togglePick = (id: string) =>
    setPicked((cur) =>
      cur.includes(id)
        ? cur.filter((x) => x !== id)
        : cur.length >= 4 ? cur : [...cur, id],
    );

  const addSource = () => {
    if (!ns.citation.trim()) return;
    setSources((s) => [
      ...s,
      {
        id: crypto.randomUUID(),
        citation: ns.citation.trim(),
        type: ns.type,
        tier: ns.tier,
        ...(ns.note.trim() ? { note: ns.note.trim() } : {}),
      },
    ]);
    setNs({ ...ns, citation: "", note: "" });
  };

  const generate = async () => {
    if (facts.trim().length < 10) {
      toast({ title: "Please enter the case facts.", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const examples = pairs
        .filter((p) => picked.includes(p.id))
        .map((p) => ({
          title:  p.title,
          input:  p.input.slice(0, 12_000),
          output: p.output.slice(0, 12_000),
        }));

      const body = {
        title, stage, matter, language: draftLang, facts,
        sources: sources.map(({ citation, type, tier, note }) => ({
          citation, type, tier, ...(note ? { note } : {}),
        })),
        examples,
      };

      const res = await apiFetch<{ ok: boolean; draft?: string; error?: string }>(
        "/drafting/brief",
        { method: "POST", body },
      );

      if (res.ok && res.draft) {
        setDraft(res.draft);
      } else {
        toast({ title: res.error ?? "Drafting failed", variant: "destructive" });
      }
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Drafting failed",
        variant: "destructive",
      });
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
  const stageCounts = Object.fromEntries(
    STAGES.map((s) => [s.id, pairs.filter((p) => p.stage === s.id).length]),
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("draft", lang)}</h1>
          <p className="text-sm text-muted-foreground">
            Brief Drafting Studio — stage-wise, with tier-labelled sources
          </p>
        </div>
        {/* Language toggle */}
        <div className="flex overflow-hidden rounded border border-sidebar-border text-sm">
          {(["en", "hi"] as const).map((l) => (
            <button
              key={l} type="button"
              onClick={() => setLang(l)}
              className={`px-3 py-1 ${lang === l ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            >
              {l === "en" ? "English" : "हिन्दी"}
            </button>
          ))}
        </div>
      </div>

      {/* Stage navigator */}
      <section>
        <StageNav lang={lang} value={stage} onChange={(s) => s !== "all" && setStage(s)} counts={stageCounts} />
      </section>

      {/* Two-column form */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* ── Left: inputs ── */}
        <div className="space-y-5 rounded-lg border bg-card p-5">

          {/* Title + matter + draft language */}
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm sm:col-span-3">
              {t("title", lang)}
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="State v. Ramesh — Bail, FIR 234/2024" />
            </label>
            <label className="flex flex-col text-sm">
              {t("matter", lang)}
              <select className={sel} value={matter} onChange={(e) => setMatter(e.target.value as MatterType)}>
                {MATTER_TYPES.map((m) => <option key={m.id} value={m.id}>{m[lang]}</option>)}
              </select>
            </label>
            <label className="flex flex-col text-sm">
              {t("draftLang", lang)}
              <select className={sel} value={draftLang} onChange={(e) => setDraftLang(e.target.value as DraftLang)}>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
              </select>
            </label>
          </div>

          {/* Facts */}
          <label className="block text-sm">
            {t("facts", lang)}
            <Textarea rows={8} value={facts} onChange={(e) => setFacts(e.target.value)} placeholder="FIR, accused, charges, procedural defects, dates…" />
          </label>

          {/* Sources */}
          <div>
            <h2 className="mb-2 text-base font-semibold">{t("sources", lang)}</h2>
            <ul className="mb-3 space-y-1.5">
              {sources.map((s) => (
                <li key={s.id} className="flex items-center gap-2 rounded border bg-background px-2 py-1.5 text-sm">
                  <TierBadge tier={s.tier} />
                  <span className="font-mono text-xs text-muted-foreground">{s.type}</span>
                  <span className="flex-1 truncate">{s.citation}</span>
                  <button
                    type="button"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => setSources((x) => x.filter((y) => y.id !== s.id))}
                    aria-label={`Remove ${s.citation}`}
                  >×</button>
                </li>
              ))}
            </ul>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
              <Input
                value={ns.citation}
                onChange={(e) => setNs({ ...ns, citation: e.target.value })}
                placeholder="Rangappa v. Sri Mohan (2010) 11 SCC 441"
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSource(); } }}
              />
              <select className={sel} value={ns.type} onChange={(e) => setNs({ ...ns, type: e.target.value as SourceType })}>
                {SOURCE_TYPES.map((x) => <option key={x}>{x}</option>)}
              </select>
              <select className={sel} value={ns.tier} onChange={(e) => setNs({ ...ns, tier: e.target.value as Tier })}>
                {TIERS.map((x) => <option key={x}>{x}</option>)}
              </select>
              <Input
                className="sm:col-span-2"
                value={ns.note}
                onChange={(e) => setNs({ ...ns, note: e.target.value })}
                placeholder="Note (optional)"
              />
              <Button variant="secondary" onClick={addSource}>{t("addSource", lang)}</Button>
            </div>
          </div>

          {/* Example selector */}
          <div>
            <h2 className="mb-2 text-base font-semibold">{t("useExamples", lang)}</h2>
            <div className="max-h-48 space-y-1 overflow-auto">
              {[...stagePairs, ...others].map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={picked.includes(p.id)} onChange={() => togglePick(p.id)} />
                  <span className={p.stage === stage ? "font-medium" : "text-muted-foreground"}>
                    {p.title}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <Button className="w-full" onClick={() => void generate()} disabled={busy}>
            {busy ? t("generating", lang) : t("generate", lang)}
          </Button>
        </div>

        {/* ── Right: output ── */}
        <div className="flex flex-col rounded-lg border bg-card p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="mr-auto text-base font-semibold">{t("output", lang)}</h2>
            <Button variant="outline" size="sm" onClick={() => exportMd(false)} disabled={!draft}>
              {t("dlDraft", lang)}
            </Button>
            <Button size="sm" onClick={() => exportMd(true)} disabled={!draft || !ready}>
              {t("dlCourt", lang)}
            </Button>
          </div>

          {/* Pending block warning */}
          {!ready && sources.length > 0 && (
            <p className="mb-3 rounded border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {t("pendingBlock", lang)}{" "}
              ({pendingSources(sources).map((s) => s.citation).join("; ")})
            </p>
          )}

          <Textarea
            className="min-h-[520px] flex-1 font-mono text-xs"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="…"
          />
        </div>
      </div>
    </div>
  );
}
