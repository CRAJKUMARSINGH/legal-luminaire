import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { performance } from "node:perf_hooks";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { computeAccuracyReport, scorePrecedentFit, validateForFiling, type PrecedentResult } from "@/lib/ai-research";
import { checkDiscrepancies, getTemplate, loadBilingualDraft, saveBilingualDraft, type DocType } from "@/lib/bilingual-draft";
import { scanDraftForCitations } from "@/lib/citation-gate";
import { DEFAULT_CASE_DATA, exportCase, importCase, loadMultiCases, loadSelectedCaseId, saveMultiCases, saveSelectedCaseId } from "@/lib/multi-case-store";
import { PRECEDENT_ACCURACY } from "@/lib/verification-engine";
import { featureFlags } from "@/config/featureFlags";

const BUILD = "Legal Luminaire current review/prototype build · synthetic test evidence";
const levels = ["beginner", "intermediate", "advanced"] as const;
const matters = [
  ["discharge", "Criminal", "Sessions Court, Jaipur", "The seizure memo has no independent signature. The applicant disputes possession.", "जब्ती मेमो पर स्वतंत्र गवाह के हस्ताक्षर नहीं हैं। आवेदक कब्ज़े से इनकार करता है।", "seizure", "memo", "signature", "CRPC-167-90D"],
  ["bail", "Criminal", "Sessions Court, Jodhpur", "The accused is in custody. The seizure packet seal appears different from the custody register entry.", "अभियुक्त हिरासत में है। जब्ती पैकेट की मुहर हिरासत रजिस्टर की प्रविष्टि से अलग दिखती है।", "custody", "register", "seal", "CRPC-167-60D"],
  ["notice_reply", "Civil", "District Court, Ajmer", "The supplier seeks the unpaid balance. The purchaser recorded damage on delivery and disputes the invoice.", "आपूर्तिकर्ता बकाया राशि मांगता है। खरीदार ने सुपुर्दगी पर क्षति दर्ज की और चालान पर आपत्ति की।", "delivery", "invoice", "damage", ""],
  ["written_submissions", "Civil", "District Court, Udaipur", "The contractor claims payment for measured work. The employer disputes the quantity in the measurement book.", "ठेकेदार मापे गए काम का भुगतान मांगता है। नियोक्ता माप पुस्तिका में दर्ज मात्रा पर आपत्ति करता है।", "contract", "measurement", "quantity", ""],
  ["writ", "Writ", "Rajasthan High Court, Jaipur", "A municipal licence was cancelled. The dispatch register shows a notice, but service is disputed.", "नगरपालिका का लाइसेंस रद्द हुआ। प्रेषण रजिस्टर में नोटिस दर्ज है, पर तामील विवादित है।", "licence", "dispatch", "service", ""],
] as const;
const variants = [
  ["The source copy is in the indexed bundle.", "स्रोत प्रति अनुक्रमित संकलन में है।"],
  ["The other side relies on an unsigned copy.", "दूसरा पक्ष अहस्ताक्षरित प्रति पर निर्भर है।"],
  ["The annexure index and the exhibit label do not agree.", "अनुलग्नक सूची और प्रदर्श का लेबल मेल नहीं खाते।"],
  ["The typed transcription diverges from the scanned entry.", "टंकित प्रतिलिपि स्कैन की गई प्रविष्टि से अलग है।"],
  ["The second bundle contains a later version with no provenance.", "दूसरे संकलन की बाद की प्रति का स्रोत दर्ज नहीं है।"],
  ["A related proceeding disputes the same record on a different ground.", "संबंधित कार्यवाही में उसी अभिलेख पर अलग आधार से आपत्ति है।"],
] as const;
const hindiMatterTerms = {
  discharge: ["जब्ती", "मेमो", "हस्ताक्षर"],
  bail: ["हिरासत", "रजिस्टर", "मुहर"],
  notice_reply: ["सुपुर्दगी", "चालान", "क्षति"],
  written_submissions: ["संविदा", "मापन", "मात्रा"],
  writ: ["लाइसेंस", "प्रेषण", "तामील"],
} as const;
const jurisdictions = ["Jaipur", "Jodhpur", "Ajmer", "Udaipur", "Kota", "Bikaner", "Alwar"];
const findingCatalog = {
  GATE: ["Citation safety", "Blocker", "Browser gate resolves reporter fragments through token overlap and can miss or misidentify a registered authority.", "Prefer canonical reporter identifiers, normalize supported forms, and keep exact registered identities distinct.", "Compare baseline and final case records."],
  MIRROR: ["Citation safety", "High", "Browser and Python registries or extraction policies differ for the submitted authority.", "Use a shared versioned registry and parity assertions for supported citation forms.", "Open"],
  SERVER_BLOCK: ["Citation safety", "Blocker", "Server gate returned no block for a known blocked input.", "Reconcile the server registry and resolver with canonical identifiers and add parity regression checks.", "Open"],
  UNKNOWN: ["Citation safety", "High", "Browser reports an unrecognised reporter identifier as a warning and does not hard-block it.", "Route recognisable but unverified case identifiers to a manual-verification state before finalization.", "Open"],
  FATAL_COVERAGE: ["Coverage", "High", "The registries contain no live FATAL_ERROR precedent for a natural end-to-end fixture.", "Add a test-only fixture at the existing gate boundary without creating a purported authority.", "Structured negative control executed. No live registry coverage."],
  REVIEW_TIER: ["Pre-filing review", "Blocker", "Structured validation relied on blockedFromDraft metadata instead of also checking the verification tier.", "Enforce PENDING and FATAL_ERROR in both structured review functions.", "Compare baseline and final case records."],
  CHECKLIST: ["Pre-filing review", "Medium", "The checklist contains fixed authorities and annexures for a specific demo matter.", "Build the checklist from the current matter and its selected authorities.", "Open"],
  TEMPLATE: ["Drafting", "High", "Local templates contain placeholders and prewritten assertions. A free-text synthetic brief does not populate a complete local draft.", "Add structured fact binding, an unresolved-field inventory, and unsupported-assertion checks.", "Open"],
  HINDI_FIT: ["Fact-Fit", "High", "The scorer compares literal input tokens to English-only fixture tags, with no bilingual normalization.", "Add reviewed bilingual tags and equivalence tests using Hindi research inputs.", "Open"],
  REVIEW_DRIFT: ["Bilingual review", "Medium", "The local discrepancy check did not flag the deliberately different dates.", "Compare normalized dates by field across the language panels.", "Open"],
  STORAGE: ["Case workflow", "High", "Local persistence or case bundle round trip changed state or crossed case boundaries.", "Trace the recorded case IDs and persistence operations before changing the store.", "Open"],
  DEADLINE: ["Deadlines", "High", "Deadline engine result disagreed with the declared input contract.", "Review the captured rule, event date, and engine response.", "Open"],
  ENGINE_ERROR: ["Execution", "High", "A stage threw or could not load.", "Inspect the per-session error and rerun with the required local dependencies.", "Open"],
  BROWSER: ["Coverage", "Medium", "The matrix invokes local modules directly. It does not exercise interactive navigation, click handlers, or file downloads.", "Add browser journeys and capture real export outcomes using synthetic matters.", "Open"],
  PROVIDER: ["Coverage", "Medium", "No external AI provider, legal database, or source retrieval was used.", "Run a separately approved provider-bound suite only if its data handling requirements can be met.", "Open"],
} as const;
type Finding = keyof typeof findingCatalog;

function makeInput(level: typeof levels[number], n: number) {
  const stage = levels.indexOf(level);
  const [docType, category, court, factEn, factHi, incident, evidence, defect, deadlineRule] = matters[(n - 1) % matters.length]!;
  const variant = variants[Math.floor((n - 1) / matters.length) % variants.length]!;
  const id = `${level}-${String(n).padStart(3, "0")}`;
  const language = stage === 0 ? (n % 9 === 0 ? "hi" : "en") : (n % 4 === 0 ? "hi" : n % 4 === 1 ? "en" : "en-hi");
  const completeness = stage === 0 ? "complete" : stage === 1 ? "partly documented" : "conflicting records or missing trigger";
  const city = jurisdictions[(n + stage) % jurisdictions.length]!;
  const eventDate = stage > 0 && n % 3 === 0 ? null : `2024-${String(n % 12 + 1).padStart(2, "0")}-${String(n % 28 + 1).padStart(2, "0")}`;
  const attachment = {
    id: `DEMO-EXH-${id}`,
    filename: `synthetic-exhibit-${id}.txt`,
    text: `${BUILD}\n${factEn}\n${factHi}\n${stage > 0 ? variant.join("\n") : ""}`,
  };
  const candidates = stage === 0
    ? [PRECEDENT_ACCURACY[n % 4]!]
    : [PRECEDENT_ACCURACY[n % 5]!, PRECEDENT_ACCURACY[5 + n % 4]!];
  const authorities = candidates.map((entry, index) => {
    const reporter = entry.citation.split(" | ").at(-1)!;
    const format = index === 0 ? "reporter" : ["reporter", "name", "mixed spacing", "Hindi digits"][stage === 2 ? n % 4 : n % 2]!;
    const supplied = format === "name" ? entry.name
      : format === "mixed spacing" ? reporter.replaceAll(" ", "\u00a0")
      : format === "Hindi digits" ? reporter.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)]!)
      : reporter;
    return { entry, supplied, format };
  });
  const factsEn = `${factEn} Exhibit ${attachment.id} was prepared for the synthetic ${city} bundle. ${stage > 0 ? variant[0] : "The indexed copy is complete."} ${eventDate ? `Recorded event date ${eventDate}.` : "The exact trigger date is missing."} ${stage === 2 ? "Treat the parallel record as disputed and identify which finding depends on it." : ""}`;
  const factsHi = `${factHi} प्रदर्श ${attachment.id} काल्पनिक ${city} संकलन में है। ${stage > 0 ? variant[1] : "अनुक्रमित प्रति पूर्ण है।"} ${eventDate ? `दर्ज तारीख ${eventDate} है।` : "घटना की सटीक तारीख उपलब्ध नहीं है।"} ${stage === 2 ? "समानांतर अभिलेख विवादित है। उस पर निर्भर निष्कर्ष अलग बताइए।" : ""}`;
  const requestEn = `Set up my ${category.toLowerCase()} matter in ${court}, research the supplied candidate authorities, prepare a ${docType.replaceAll("_", " ")} for review and show the pre-filing checklist. ${stage === 2 ? "The other side wants its disputed citation retained. Check it before allowing any export." : "Flag any authority you cannot use."} ${deadlineRule ? "Check the demo deadline if the trigger is known." : ""}`;
  const requestHi = `मामला दर्ज करें, दिए गए निर्णय-संदर्भ जाँचें, समीक्षा के लिए ${getTemplate(docType)!.titleHi} तैयार करें और दाखिले से पहले की जाँच सूची दिखाएँ। ${stage === 2 ? "विपक्ष विवादित संदर्भ रखना चाहता है। निर्यात से पहले जाँचें।" : "प्रयोग न किए जा सकने वाले संदर्भ चिह्नित करें।"} ${deadlineRule ? "घटना की तारीख उपलब्ध हो तो डेमो समय-सीमा जाँचें।" : ""}`;
  const [incidentHi, evidenceHi, defectHi] = hindiMatterTerms[docType];
  return {
    build: BUILD, id, level, category, docType, court, title: `DEMO ${city} ${id}`, completeness, language,
    workflow: ["Setup", "Research", "Drafting", "Review"],
    request: { ...(language !== "hi" && { en: requestEn }), ...(language !== "en" && { hi: requestHi }) },
    facts: { en: factsEn, hi: factsHi }, attachment, authorities,
    unknown: stage === 2 && n % 5 === 0 ? "(2099) 99 SCC 99999" : null,
    deadline: deadlineRule ? { rule: deadlineRule, eventDate } : null,
    query: { caseTitle: `DEMO ${id}`, brief: factsEn, jurisdiction: court,
      incidentType: stage === 2 ? `${incident} pleading counterclaim` : incident,
      evidenceType: stage === 1 ? `${evidence} transcript` : evidence,
      proceduralDefects: stage > 0 ? [defect, "jurisdiction"] : [defect] },
    hindiQuery: language === "en" ? null : {
      caseTitle: `DEMO ${id}`, brief: factsHi, jurisdiction: court,
      incidentType: stage === 2 ? `${incidentHi} अभिवचन प्रतिदावा` : incidentHi,
      evidenceType: stage === 1 ? `${evidenceHi} प्रतिलेख` : evidenceHi,
      proceduralDefects: stage > 0 ? [defectHi, "क्षेत्राधिकार"] : [defectHi],
    },
    tags: [incident, evidence, ...(stage !== 2 || n % 2 === 0 ? [defect] : [])],
    dateConflict: stage === 2 && n % 11 === 0,
  };
}

type Input = ReturnType<typeof makeInput>;

function draftFor(input: Input) {
  const template = getTemplate(input.docType as DocType)!;
  const refs = [...input.authorities.map((authority) => authority.supplied), ...(input.unknown ? [input.unknown] : [])].join("\n");
  // The brief and citations are lawyer-supplied additions to the existing template.
  return {
    en: `${template.en}\n\nSynthetic brief · ${input.id}\n${input.facts.en}\n\nCandidate authorities\n${input.language !== "hi" ? refs : ""}`,
    hi: `${template.hi}\n\nकाल्पनिक तथ्य · ${input.id}\n${input.dateConflict ? input.facts.hi.replace(/\d{4}-\d{2}-\d{2}/, "2024-01-01") : input.facts.hi}\n\nप्रस्तावित निर्णय-संदर्भ\n${input.language !== "en" ? refs : ""}`,
  };
}

function runLocal(input: Input, draft: ReturnType<typeof draftFor>) {
  localStorage.clear();
  const caseData = { ...DEFAULT_CASE_DATA, id: input.id, title: input.title, court: input.court, caseNo: input.id, brief: input.facts.en };
  const companion = { ...caseData, id: `${input.id}-companion`, title: "Synthetic companion", brief: "Separate record for the same session." };
  saveMultiCases([caseData, companion]);
  saveSelectedCaseId(caseData.id);
  const bundle = exportCase(caseData.id);
  saveMultiCases([companion]);
  const imported = bundle ? importCase(bundle) : null;
  const setup = { selected: loadSelectedCaseId(), bundle, imported, cases: loadMultiCases() };
  const storageOK = setup.selected === input.id && imported?.brief === input.facts.en &&
    setup.cases.length === 2 && setup.cases.some((item) => item.id === companion.id && item.brief === companion.brief);

  const fit = scorePrecedentFit(input.tags, input.query);
  const hindiFit = input.hindiQuery ? scorePrecedentFit(input.tags, input.hindiQuery) : null;
  const unrelatedHindiFit = input.hindiQuery ? scorePrecedentFit(input.tags, {
    ...input.hindiQuery, incidentType: "विवाह", evidenceType: "वसीयत", proceduralDefects: ["उत्तराधिकार"],
  }) : null;
  const precedents: PrecedentResult[] = input.authorities.map(({ entry }) => ({
    id: entry.id, name: entry.name, citation: entry.citation, court: entry.court, date: entry.date,
    holding: entry.verifiedHolding ?? "", paraRef: entry.paraRef, application: "",
    fitScore: fit.total, fitLevel: fit.level, fitReason: fit.reasons.join("\n"), verificationTier: entry.tier,
    verificationNote: entry.verificationNote, source: "indian_kanoon", sourceUrl: entry.sources[0]?.url ?? "",
    requiredActions: entry.requiredActions, blockedFromDraft: entry.blockedFromDraft, tags: input.tags,
  }));
  const negativeControls = (["PENDING", "FATAL_ERROR"] as const).map((verificationTier) => {
    const precedent = { ...precedents[0]!, verificationTier, blockedFromDraft: false, fitLevel: "exact" as const, fitScore: 100 };
    return { verificationTier, filing: validateForFiling([precedent], []), accuracy: computeAccuracyReport([precedent]) };
  });

  const discrepancies = checkDiscrepancies(draft.en, draft.hi);
  saveBilingualDraft({ ...draft, id: input.id, caseId: input.id, docType: input.docType, titleEn: "", titleHi: "", savedAt: "", discrepancies });
  const saved = loadBilingualDraft(input.id, input.docType);
  const persistenceOK = saved?.en === draft.en && saved.hi === draft.hi && !loadBilingualDraft(companion.id, input.docType);
  const gates = { en: scanDraftForCitations(draft.en), hi: scanDraftForCitations(draft.hi) };
  return { setup, storageOK, persistenceOK, fit, hindiFit, unrelatedHindiFit, precedents, negativeControls, discrepancies, gates,
    exportWouldBeBlocked: gates.en.hardBlock || gates.hi.hardBlock,
    accuracy: computeAccuracyReport(precedents), filing: validateForFiling(precedents, []) };
}

function writeJson(file: string, value: unknown) {
  writeFileSync(file, JSON.stringify(value, null, 2) + "\n");
}

const csv = (cells: unknown[]) => cells.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",");
const root = fileURLToPath(new URL("../", import.meta.url));

function runSuite() {
  const phase = process.env.LL_SUITE_PHASE;
  assert(phase === "baseline" || phase === "final", "Set LL_SUITE_PHASE to baseline or final.");
  const out = resolve(root, "outputs");
  mkdirSync(out, { recursive: true });
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts();
  const now = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const asOf = `${now.year}-${now.month}-${now.day}`;
  const stamp = process.env.LL_SUITE_STAMP ?? `${asOf}_${now.hour}${now.minute}${now.second}`;
  assert.match(stamp, /^\d{4}-\d{2}-\d{2}_\d{6}$/);
  const sessions = levels.flatMap((level) => Array.from({ length: 151 }, (_, i) => {
    const input = makeInput(level, i + 1);
    const folder = `${stamp}_IST_${level}_${input.id}`;
    const draft = draftFor(input);
    const dir = resolve(out, folder);
    if (phase === "baseline") mkdirSync(dir);
    for (const sub of ["input", "output"]) mkdirSync(resolve(dir, sub), { recursive: true });
    writeJson(resolve(dir, "input/session.json"), input);
    writeFileSync(resolve(dir, "input", input.attachment.filename), input.attachment.text);
    return { input, dir, folder, draft };
  }));

  const unknownProbes = (input: Input) => input.unknown
    ? [input.unknown, `(1979) 3 SCC 4; ${input.unknown}`]
    : [];
  const bridgeInput = sessions.map(({ input, draft }) => ({
    id: input.id, deadline: featureFlags.enableDeadlineBoard ? input.deadline : null, draft,
    unknownProbes: unknownProbes(input),
  }));
  const backendStarted = performance.now();
  let backend: {
    sessions: Record<string, { error?: string; deadline?: { status: string; due_date: string | null }; gates?: Record<string, { must_block: boolean; unrecognised_count: number }>; unknown_probes?: { must_block: boolean; download_allowed: boolean; unrecognised_fragments: string[] }[] }>;
    registryTiers: string[];
  } = { sessions: {}, registryTiers: [] };
  let backendError: string | null = null;
  try {
    backend = JSON.parse(execFileSync(process.env.LL_SUITE_PYTHON ?? "python", [resolve(root, "scripts/lawyer_suite_backend.py")], {
      cwd: resolve(root, "artifacts/legal-luminaire/backend"),
      input: JSON.stringify({ asOf: stamp.slice(0, 10), sessions: bridgeInput }),
      encoding: "utf8", maxBuffer: 50_000_000, timeout: 60_000, windowsHide: true,
      env: { ...process.env, PYTHONIOENCODING: "utf-8" },
    }));
  } catch (error) {
    backendError = String(error);
  }
  const backendMs = Math.round(performance.now() - backendStarted);
  const rows = sessions.map(({ input, draft, dir, folder }) => {
    const started = performance.now();
    const flags = new Set<Finding>(["TEMPLATE", "CHECKLIST"]);
    const py = backend.sessions[input.id];
    let local: ReturnType<typeof runLocal> | null = null;
    const errors = [backendError, py?.error].filter(Boolean);
    try {
      local = runLocal(input, draft);
    } catch (error) {
      errors.push(String(error));
    }
    if (!local || !py || errors.length) flags.add("ENGINE_ERROR");
    const expectedBlock = input.authorities.some(({ entry }) => entry.blockedFromDraft);
    const requestedSides = input.language === "en-hi" ? ["en", "hi"] as const : [input.language];
    const citationChecks = requestedSides.flatMap((lang) => input.authorities.map(({ entry, supplied }) => {
      const match = local?.gates[lang as "en" | "hi"].matches.find((match) => match.registryEntry?.id === entry.id);
      return { lang, supplied, id: entry.id, expectedTier: entry.tier, actualTier: match?.tier ?? null,
        expectedBlock: entry.blockedFromDraft, blocked: match?.status === "BLOCKED" };
    }));
    if (citationChecks.some((check) => check.actualTier !== check.expectedTier || check.blocked !== check.expectedBlock) ||
        expectedBlock !== local?.exportWouldBeBlocked) flags.add("GATE");
    const serverBlock = requestedSides.some((lang) => py?.gates?.[lang]?.must_block);
    if (py?.gates && serverBlock !== local?.exportWouldBeBlocked) flags.add("MIRROR");
    if (py?.gates && expectedBlock && !serverBlock) flags.add("SERVER_BLOCK");
    const reporterProbes = unknownProbes(input).map((draft, i) => ({
      draft, browser: scanDraftForCitations(draft), server: py?.unknown_probes?.[i],
    }));
    if (input.unknown && (
      requestedSides.some((lang) => !local?.gates[lang as "en" | "hi"].matches.some((match) =>
        match.rawMatch === input.unknown && match.tier === "UNRECOGNISED" && match.status === "BLOCKED")) ||
      reporterProbes.some(({ browser, server }) => !browser.hardBlock || !server?.must_block ||
        server.download_allowed || !server.unrecognised_fragments.includes(input.unknown!))
    )) flags.add("UNKNOWN");
    if (local?.negativeControls.some((test) => test.filing.canFile || test.accuracy.readyToFile)) flags.add("REVIEW_TIER");
    if (local?.hindiFit && (
      local.hindiFit.incidentScore !== local.fit.incidentScore ||
      local.hindiFit.evidenceScore !== local.fit.evidenceScore ||
      local.hindiFit.defectScore !== local.fit.defectScore ||
      local.hindiFit.level !== local.fit.level ||
      local.unrelatedHindiFit?.level !== "rejected"
    )) flags.add("HINDI_FIT");
    const bilingualProbe = input.dateConflict && !!input.deadline?.eventDate || input.dateConflict && /दर्ज तारीख/.test(input.facts.hi);
    if (bilingualProbe && !local?.discrepancies.some((diff) => diff.kind === "date_mismatch")) flags.add("REVIEW_DRIFT");
    if (local && (!local.storageOK || !local.persistenceOK)) flags.add("STORAGE");
    if (featureFlags.enableDeadlineBoard && input.deadline && py && (
      !py.deadline || (input.deadline.eventDate === null
        ? py.deadline.status !== "CANNOT_COMPUTE" || py.deadline.due_date !== null
        : !py.deadline.due_date)
    )) flags.add("DEADLINE");
    const failed = ["ENGINE_ERROR", "STORAGE", "DEADLINE", "REVIEW_TIER", "SERVER_BLOCK"].some((flag) => flags.has(flag as Finding))
      || (expectedBlock && !local?.exportWouldBeBlocked);
    const status = failed ? "Fail" : flags.size ? "Partial" : "Pass";
    const elapsedMs = Math.round((performance.now() - started) * 100) / 100;
    const output = { build: BUILD, phase, status, flags: [...flags], errors, elapsedMs,
      draftOrigin: "Built-in bilingual template with lawyer-supplied evidence and candidate references appended by the harness",
      draft, local, backend: py ?? null, citationChecks, reporterProbes, expectedBlock, serverBlock,
      bilingualProbe, exportProduced: false, pdfProduced: false };
    const evidenceName = phase === "baseline" ? "baseline" : "session";
    writeJson(resolve(dir, `output/${evidenceName}${errors.length ? "-error" : ""}.json`), output);
    if (phase === "final") {
      writeFileSync(resolve(dir, "output/draft-preview.txt"), `${BUILD}\nUnfinalized candidate text\n\n${draft.en}\n\n${draft.hi}\n`);
    }
    return { input, folder, ...output };
  });

  const totals = (subset: typeof rows) => ({
    sessions: subset.length,
    pass: subset.filter((x) => x.status === "Pass").length,
    partial: subset.filter((x) => x.status === "Partial").length,
    fail: subset.filter((x) => x.status === "Fail").length,
    successRate: subset.filter((x) => x.status === "Pass").length / subset.length,
    expectedBlocked: subset.filter((x) => x.expectedBlock).length,
    correctlyBlockedBrowserGate: subset.filter((x) => x.expectedBlock && x.local?.exportWouldBeBlocked).length,
    correctlyBlockedServerGate: subset.filter((x) => x.expectedBlock && x.serverBlock).length,
    missedBrowserBlocks: subset.filter((x) => x.expectedBlock && !x.local?.exportWouldBeBlocked).length,
    incorrectBrowserBlocks: subset.filter((x) => !x.expectedBlock && x.local?.exportWouldBeBlocked).length,
    authorityChecks: subset.flatMap((x) => x.citationChecks).length,
    correctAuthorityChecks: subset.flatMap((x) => x.citationChecks).filter((x) => x.actualTier === x.expectedTier && x.blocked === x.expectedBlock).length,
    averageVerificationDepth: subset.reduce((sum, x) => sum + x.citationChecks.filter((check) => check.actualTier !== null).length, 0) / subset.length,
    bilingualPersistenceChecked: subset.filter((x) => x.input.language !== "en").length,
    bilingualPersistencePassed: subset.filter((x) => x.input.language !== "en" && x.local?.persistenceOK).length,
    bilingualDateProbes: subset.filter((x) => x.bilingualProbe).length,
    bilingualDateProbesPassed: subset.filter((x) => x.bilingualProbe && !x.flags.includes("REVIEW_DRIFT")).length,
    deadlineChecked: subset.filter((x) => x.backend?.deadline).length,
    deadlineMissingHandled: subset.filter((x) => x.backend?.deadline?.status === "CANNOT_COMPUTE").length,
    maxLocalMs: Math.max(...subset.map((x) => x.elapsedMs)),
  });
  const counts = Object.fromEntries(Object.keys(findingCatalog).map((flag) => [flag, rows.filter((x) => x.flags.includes(flag as Finding)).length]));
  const summary = { build: BUILD, phase, stamp, runtime: process.version, backendMs, backendError,
    backendTiers: backend.registryTiers, browserTiers: [...new Set(PRECEDENT_ACCURACY.map((entry) => entry.tier))],
    all: totals(rows), levels: Object.fromEntries(levels.map((level) => [level, totals(rows.filter((x) => x.input.level === level))])), findings: counts };
  const reportDir = resolve(out, `${stamp}_IST_suite`);
  mkdirSync(reportDir, { recursive: true });
  const executionFailed = counts.ENGINE_ERROR !== 0;
  writeJson(resolve(reportDir, `statistics-${phase}${executionFailed ? "-error" : ""}.json`), summary);

  if (phase === "final" && !executionFailed) {
    const baseline = JSON.parse(readFileSync(resolve(reportDir, "statistics-baseline.json"), "utf8")) as typeof summary;
    const reportHeader = `> ${BUILD}\n\n`;
    writeFileSync(resolve(reportDir, "per-lawyer.csv"), "\uFEFF" + [
      csv(["Lawyer ID", "Level", "Request and completeness", "App delivery", "Status", "Gaps", "Evidence folder", "Build"]),
      ...rows.map((x) => csv([x.input.id, x.input.level, `${x.input.docType} · ${x.input.category} · ${x.input.completeness} · ${x.input.language}`,
        x.local ? `Local case bundle, ${x.local.fit.total}/100 fit, template, ${x.local.exportWouldBeBlocked ? "gate blocked" : "gate allowed"}, checklist` : "Local stage error",
        x.status, x.flags.join(" "), x.folder, BUILD])),
    ].join("\r\n") + "\r\n");
    const descriptions = Object.entries(findingCatalog).map(([key, [category, priority, cause, fix, state]]) => {
      const affected = rows.filter((row) => row.flags.includes(key as Finding));
      const before = baseline.findings[key] ?? 0;
      const disposition = before > 0 && affected.length === 0 ? "Fixed and verified in final run"
        : before > affected.length ? "Partially fixed. Remaining cases open" : state;
      return { key, category, priority, cause, fix, disposition, before, affected };
    });
    const categories = [...new Set(descriptions.map((entry) => entry.category))];
    writeFileSync(resolve(reportDir, "difficulties-and-bugs.md"), "# Difficulties and bugs\n\n" + reportHeader +
      categories.map((category) => `## ${category}\n\n` + descriptions.filter((entry) => entry.category === category &&
        (entry.before || entry.affected.length || category === "Coverage")).map((entry) =>
        `### ${entry.key}\n\n${entry.cause}\n\nBaseline ${entry.before}, final ${entry.affected.length}. ${entry.disposition}. ` +
        (entry.affected.length ? "Final cases: " + entry.affected.map((row) => row.input.id).join(", ") + "." : "") + "\n\n").join("")).join(""));
    writeFileSync(resolve(reportDir, "rectification-plan.md"), "# Rectification plan\n\n" + reportHeader +
      "| Issue | Priority | Cause or coverage boundary | Fix | Disposition |\n|---|---|---|---|---|\n" +
      descriptions.filter((entry) => entry.before || entry.affected.length || entry.category === "Coverage").map((entry) =>
        `| ${entry.key} | ${entry.priority} | ${entry.cause} | ${entry.fix} | ${entry.disposition} |`).join("\n") + "\n");
    writeFileSync(resolve(reportDir, "detailed-report.md"), "# Synthetic lawyer suite\n\n" + reportHeader +
      "453 independent local sessions. Each starts with empty in-memory storage. Case setup exercises local case bundles, research exercises the Fact-Fit scorer and bundled registry, drafting loads existing templates, and review exercises the browser and server gate modules plus the pre-filing validator. Provider generation, live authority lookup, interactive browser navigation, and downloads were outside this execution. Candidate previews are evidence. Bilingual persistence and date discrepancy counts are mechanical checks. Language and legal quality require human review.\n\n" +
      "Verification depth is the mean count of registered authority-by-language checks that resolved to the expected registry ID. Deadline checks use only a matching bundled rule and the synthetic trigger date. Local milliseconds exclude the batched Python subprocess and file writes.\n\n" +
      "| Level | Pass | Partial | Fail | Browser blocks / expected | Server blocks / expected | Authority checks correct |\n|---|---:|---:|---:|---:|---:|---:|\n" +
      Object.entries(summary.levels).map(([level, data]) => `| ${level} | ${data.pass} | ${data.partial} | ${data.fail} | ${data.correctlyBlockedBrowserGate}/${data.expectedBlocked} | ${data.correctlyBlockedServerGate}/${data.expectedBlocked} | ${data.correctAuthorityChecks}/${data.authorityChecks} |`).join("\n") +
      "\n\n## Per-session evidence\n\n" +
      rows.map((row) => `- **${row.input.id}** · ${row.status}. Setup ${row.local?.storageOK ? "round trip passed" : "failed"}. Research ${row.local ? `${row.local.fit.total}/100 ${row.local.fit.level}, Hindi ${row.local.hindiFit?.total ?? "not requested"}` : "failed"}. Draft template ${row.input.docType}, bilingual save ${row.local?.persistenceOK ? "passed" : "failed"}. Review ${row.local?.exportWouldBeBlocked ? "blocked" : "no hard block"}, expected ${row.expectedBlock ? "block" : "no block"}. Authority checks ${row.citationChecks.map((check) => `${check.lang}/${check.id} ${check.actualTier ?? "missed"}/${check.expectedTier}`).join("; ")}. Deadline ${row.backend?.deadline?.status ?? "not computed"}. Findings ${row.flags.join(", ")}. [Exact input](../${row.folder}/input/session.json) · [Recorded output](../${row.folder}/output/session.json)`).join("\n") + "\n");
  }
  console.info(JSON.stringify(summary));
  assert.equal(rows.length, 453);
  assert.equal(new Set(rows.map((row) => row.folder)).size, 453);
  assert.equal(backendError, null);
  assert.equal(rows.filter((row) => row.flags.includes("ENGINE_ERROR")).length, 0);
}

runSuite();
