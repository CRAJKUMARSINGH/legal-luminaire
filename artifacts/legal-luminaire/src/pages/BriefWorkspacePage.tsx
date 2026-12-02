import { useMemo, useState, type FormEvent } from "react";
import { DraftOutputPreview } from "@/components/DraftOutputPreview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BRIEF_EXAMPLES, type BriefExample } from "@/data/brief-examples";
import { apiRequest } from "@/lib/api-client";
import { scanDraftForCitations } from "@/lib/citation-gate";
import { buildLocalReviewBrief } from "@/lib/local-review-brief";
import { PRECEDENT_ACCURACY, STANDARDS_ACCURACY, type AccuracyTier } from "@/lib/verification-engine";

const STAGES = ["Pre-litigation / Notice", "FIR / Complaint", "Bail", "Charge / Discharge",
  "Trial / Evidence", "Arguments", "Judgment", "Appeal"] as const;
const STAGES_HI: Record<typeof STAGES[number], string> = {
  "Pre-litigation / Notice": "पूर्व-वाद / नोटिस", "FIR / Complaint": "प्राथमिकी / परिवाद", Bail: "जमानत",
  "Charge / Discharge": "आरोप / उन्मोचन", "Trial / Evidence": "विचारण / साक्ष्य",
  Arguments: "बहस", Judgment: "निर्णय", Appeal: "अपील",
};
const MATTERS = ["General", "Writ", "Arbitration"] as const;
const LANGUAGES = ["English", "Hindi", "Bilingual"] as const;
const SOURCE_TYPES = ["Statute", "Precedent", "Rule", "Standard"] as const;
const STORAGE_KEY = "legal-luminaire:brief-examples:v1";
const PROTOTYPE_STORAGE_KEY = "ll.userPairs.v1";

type ExampleStore = { examples: BriefExample[]; removedPrototypeIds: string[] };

type Source = { id: string; title: string; type: typeof SOURCE_TYPES[number]; tier: AccuracyTier; blocked: boolean; url?: string };
const SOURCES: Source[] = [
  ...PRECEDENT_ACCURACY.map((entry): Source => ({
    id: entry.id, title: `${entry.name} — ${entry.citation}`, type: "Precedent",
    tier: entry.tier, blocked: entry.blockedFromDraft, url: entry.sources.find((source) => /^https?:\/\//.test(source.url))?.url,
  })),
  ...STANDARDS_ACCURACY.map((entry): Source => ({
    id: entry.code, title: `${entry.code} — ${entry.title}`, type: "Standard",
    tier: entry.tier, blocked: entry.blockedFromDraft, url: entry.sources.find((source) => /^https?:\/\//.test(source.url))?.url,
  })),
];

function readStoredValue(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function exampleList(stored: unknown): BriefExample[] {
  return Array.isArray(stored) ? stored.filter((item): item is BriefExample =>
    item && ["id", "title", "input", "output"].every((field) => typeof item[field] === "string")) : [];
}

function readExamples(): ExampleStore {
  const stored = readStoredValue(STORAGE_KEY);
  const record = stored && typeof stored === "object" && !Array.isArray(stored)
    ? stored as Partial<ExampleStore> : {};
  const removedPrototypeIds = Array.isArray(record.removedPrototypeIds)
    ? record.removedPrototypeIds.filter((id) => typeof id === "string") : [];
  const removed = new Set(removedPrototypeIds);
  const byId = new Map<string, BriefExample>();
  for (const item of [
    ...exampleList(readStoredValue(PROTOTYPE_STORAGE_KEY)).filter(({ id }) => !removed.has(id)),
    ...exampleList(Array.isArray(stored) ? stored : record.examples),
  ]) {
    byId.set(item.id, item);
  }
  return {
    examples: [...byId.values()].filter((item) => !BRIEF_EXAMPLES.some((seed) => seed.id === item.id)),
    removedPrototypeIds,
  };
}

const panel = "min-w-0 space-y-3 rounded-xl border bg-card p-4 sm:p-5";
const select = "w-full rounded-md border bg-background p-2 text-sm";
const label = "block space-y-1 text-sm font-medium";

function localId(): string {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join("");
}

function downloadMarkdown(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function BriefWorkspacePage() {
  const [exampleStore, setExampleStore] = useState(readExamples);
  const [exampleId, setExampleId] = useState("");
  const [stage, setStage] = useState<typeof STAGES[number]>(STAGES[0]);
  const [matterType, setMatterType] = useState<typeof MATTERS[number]>("General");
  const [language, setLanguage] = useState<typeof LANGUAGES[number]>("Bilingual");
  const [facts, setFacts] = useState("");
  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [pairError, setPairError] = useState("");
  const [sources, setSources] = useState<Source[]>([]);
  const examples = [...BRIEF_EXAMPLES, ...exampleStore.examples];
  const example = examples.find((item) => item.id === exampleId);
  const gate = useMemo(() => scanDraftForCitations(output), [output]);
  const blocked = gate.hardBlock || sources.some((source) =>
    source.blocked || source.tier === "PENDING" || source.tier === "FATAL_ERROR");

  function saveExamples(next: ExampleStore): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setPairError("The browser could not update the example library.");
      return false;
    }
    setExampleStore(next);
    setPairError("");
    return true;
  }

  function addExample(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const item = {
      id: localId(),
      title: String(values.get("title") ?? "").trim(),
      input: String(values.get("input") ?? "").trim(),
      output: String(values.get("output") ?? "").trim(),
    };
    setPairError("");
    if (!item.title || !item.input || !item.output) {
      setPairError("Enter a title, input facts, and expected output.");
      return;
    }
    if (!saveExamples({ ...exampleStore, examples: [...exampleStore.examples, item] })) return;
    setExampleId(item.id);
    setOutput("");
    event.currentTarget.reset();
  }

  function removeExample() {
    if (!exampleStore.examples.some((item) => item.id === exampleId)) return;
    if (!window.confirm("Remove this example from the library?")) return;

    const isPrototype = exampleList(readStoredValue(PROTOTYPE_STORAGE_KEY)).some((item) => item.id === exampleId);
    if (!saveExamples({
      examples: exampleStore.examples.filter((item) => item.id !== exampleId),
      removedPrototypeIds: isPrototype
        ? [...exampleStore.removedPrototypeIds, exampleId] : exampleStore.removedPrototypeIds,
    })) return;
    setExampleId("");
    setOutput("");
  }

  function createLocalBrief(message = "") {
    setError(message);
    setOutput(buildLocalReviewBrief(facts, language, stage));
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!facts.trim() || running) return;
    setOutput("");
    setError("");
    setRunning(true);
    try {
      const response = await apiRequest("/legal/brief", {
        method: "POST",
        signal: AbortSignal.timeout(75_000),
        body: JSON.stringify({
          facts, stage, matter_type: matterType, language,
          example_input: example?.input ?? "", example_output: example?.output ?? "",
        }),
      });
      if (response.status === 401 || response.status === 403) {
        createLocalBrief("AI drafting requires backend access. A local review brief is shown below.");
        return;
      }
      if ([502, 503, 504].includes(response.status) ||
          (response.ok && !response.headers.get("content-type")?.includes("application/json"))) {
        createLocalBrief("AI drafting is unavailable. A local review brief is shown below.");
        return;
      }
      if (!response.headers.get("content-type")?.includes("application/json")) {
        throw new Error("The drafting backend is unavailable. You can still browse and save examples.");
      }
      const result = await response.json() as { draft?: string; detail?: string };
      if (!response.ok || typeof result.draft !== "string") {
        const message = typeof result.detail === "string" ? result.detail : "Brief generation failed.";
        const requestId = response.headers.get("X-Request-Id");
        throw new Error(requestId ? `${message} Request ID ${requestId}` : message);
      }
      setOutput(result.draft);
    } catch (failure) {
      if (failure instanceof TypeError || (failure instanceof Error && failure.name === "TimeoutError")) {
        createLocalBrief("AI drafting could not be reached. A local review brief is shown below.");
        return;
      }
      setError(failure instanceof Error ? failure.message : "Brief generation failed.");
    } finally {
      setRunning(false);
    }
  }

  function download() {
    if (running || !output.trim() || blocked) return;
    const sourceList = sources.map((source) =>
      `- ${source.type} · ${source.tier} · ${source.title.replace(/\s+/g, " ")}${source.url ? ` — <${source.url}>` : ""}`);
    const markdown = [
      "# Case brief for advocate review", "", `${matterType} · ${stage} · ${language}`, "",
      "> Advocate review required before filing.", "", output, "",
      "## Labelled sources", "", ...(sourceList.length ? sourceList : ["No sources attached."]),
    ].join("\n");
    downloadMarkdown(markdown, "case-brief-for-review.md");
  }

  function downloadExamples() {
    const sections = examples.map(({ title, input, output }) => [
      `## ${title.replace(/\s+/g, " ")}`, "", "### Input facts", "", input, "",
      "### Expected output", "", output,
    ].join("\n"));
    downloadMarkdown([
      "# Paired examples", "", "> Training examples and expected outputs for advocate review.",
      "", sections.join("\n\n---\n\n"), "",
    ].join("\n"), "paired-examples.md");
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold">Brief workspace · केस सार</h1>
        <p className="text-sm text-muted-foreground">Use case facts and a worked example to draft a brief for advocate review.</p>
      </header>
      <nav aria-label="Case stages" className="flex flex-wrap gap-2">
        {STAGES.map((item) => (
          <Button key={item} size="sm" variant={stage === item ? "default" : "outline"}
            disabled={running} aria-current={stage === item ? "step" : undefined}
            onClick={() => { if (stage !== item) { setStage(item); setOutput(""); } }}>
            {language === "Hindi" ? <span lang="hi">{STAGES_HI[item]}</span> : item}
          </Button>
        ))}
      </nav>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-5">
          <form onSubmit={generate} className={panel}>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={label}>Matter type<select disabled={running} className={select} value={matterType} onChange={(event) => { setMatterType(event.target.value as typeof matterType); setOutput(""); }}>{MATTERS.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className={label}>Output language<select disabled={running} className={select} value={language} onChange={(event) => { setLanguage(event.target.value as typeof language); setOutput(""); }}>{LANGUAGES.map((item) => <option key={item}>{item}</option>)}</select></label>
            </div>
            <label className={label}>Case facts<Textarea disabled={running} required value={facts} maxLength={20_000} onChange={(event) => { setFacts(event.target.value); setOutput(""); }} className="min-h-36" /></label>
            <label className={label}>Paired example<select disabled={running} className={select} value={exampleId} onChange={(event) => { setExampleId(event.target.value); setOutput(""); }}>
              <option value="">No example selected</option>
              {examples.map((item) => <option key={item.id} value={item.id}>{item.id.startsWith("TC") || item.id.startsWith("TP-RJ") ? `${item.id} · ` : ""}{item.title}</option>)}
            </select></label>
            {exampleStore.examples.some((item) => item.id === exampleId) && (
              <Button type="button" variant="outline" disabled={running} onClick={removeExample}>
                Remove selected example
              </Button>
            )}
            {example && <details><summary className="cursor-pointer text-sm font-medium">View example input and expected output</summary>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <div><h3 className="text-sm font-medium">Input facts</h3><pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words text-xs">{example.input}</pre></div>
                <div><h3 className="text-sm font-medium">Expected output</h3><pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words text-xs">{example.output}</pre></div>
              </div>
            </details>}
            <Button type="button" variant="outline" onClick={downloadExamples}>Download example library</Button>
            <Button type="submit" disabled={running || !facts.trim()}>{running ? "Generating…" : "Generate AI brief"}</Button>
            <Button type="button" variant="outline" disabled={running || !facts.trim()} onClick={() => createLocalBrief()}>Create local review brief</Button>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </form>
          <details className={panel}>
            <summary className="cursor-pointer font-semibold">Add an example pair</summary>
            <form onSubmit={addExample} className="space-y-3">
              <p className="text-sm text-muted-foreground">Examples are saved in this browser. Use synthetic or anonymized data.</p>
              <label className={label}>Example title<Input name="title" required maxLength={120} /></label>
              <label className={label}>Example input facts<Textarea name="input" required maxLength={15_000} /></label>
              <label className={label}>Example expected output<Textarea name="output" required maxLength={30_000} /></label>
              <Button type="submit" disabled={running}>Save example</Button>
            </form>
          </details>
          {pairError && <p role="alert" className="text-sm text-destructive">{pairError}</p>}
        </div>
        <div className="min-w-0 space-y-4 lg:sticky lg:top-4">
          <DraftOutputPreview text={output} emptyMessage={running ? "Generating the brief…" : "Your generated brief will appear here."} language={language === "Hindi" ? "hi" : undefined} />
          <section className={panel} aria-label="Legal sources">
            <h2 className="font-semibold">Legal sources</h2>
            <label className={label}>Add a registry source<select className={select} value="" onChange={(event) => {
              const source = SOURCES.find((item) => item.id === event.target.value);
              if (source && !sources.some((item) => item.id === source.id)) setSources([...sources, source]);
            }}>
              <option value="">Choose a source</option>
              {SOURCES.map((source) => <option key={source.id} value={source.id}>{source.type} · {source.tier} · {source.title}</option>)}
            </select></label>
            <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              const title = String(fields.get("source") ?? "").trim();
              if (!title) return;
              setSources([...sources, { id: localId(), title,
                type: fields.get("type") as Source["type"], tier: "PENDING", blocked: true }]);
              event.currentTarget.reset();
            }}>
              <label className={`${label} min-w-36 flex-1`}>Source name<Input name="source" required maxLength={300} /></label>
              <label className={label}>Source type<select className={select} name="type">{SOURCE_TYPES.map((item) => <option key={item}>{item}</option>)}</select></label>
              <Button type="submit" variant="outline">Add as pending</Button>
            </form>
            <ul className="space-y-2 text-sm">
              {sources.map((source) => <li key={source.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
                <span className="min-w-0 break-words">
                  {source.url ? <a className="underline" href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : source.title}
                  <span className="text-muted-foreground"> · {source.type} · {source.tier}</span>
                </span>
                <Button size="sm" variant="ghost" aria-label={`Remove ${source.title}`} onClick={() => setSources(sources.filter((item) => item.id !== source.id))}>Remove</Button>
              </li>)}
            </ul>
            {blocked && <p role="status" className="text-sm text-destructive">Download blocked. Resolve pending or fatal sources and citations first.</p>}
            <Button type="button" variant="outline" onClick={download} disabled={running || !output.trim() || blocked}>Download review Markdown</Button>
          </section>
        </div>
      </div>
    </div>
  );
}
