/**
 * Brief Drafting — UI strings (English + Hindi).
 * Kept separate from the main app's i18n to stay self-contained.
 */
import type { BriefLang } from "./brief-store";

const T = {
  draft:        { en: "Draft a brief",             hi: "प्रारूप तैयार करें" },
  examples:     { en: "Paired examples",           hi: "युग्मित उदाहरण" },
  stage:        { en: "Case stage",                hi: "प्रकरण चरण" },
  matter:       { en: "Matter type",               hi: "मामले का प्रकार" },
  title:        { en: "Case title",                hi: "प्रकरण शीर्षक" },
  facts:        { en: "Case facts",                hi: "प्रकरण के तथ्य" },
  sources:      { en: "Legal sources",             hi: "विधिक स्रोत" },
  addSource:    { en: "Add source",                hi: "स्रोत जोड़ें" },
  useExamples:  { en: "Guide with examples (max 4)", hi: "उदाहरणों से मार्गदर्शन (अधिकतम 4)" },
  generate:     { en: "Generate draft",            hi: "प्रारूप बनाएं" },
  generating:   { en: "Drafting…",                 hi: "तैयार हो रहा है…" },
  output:       { en: "Draft",                     hi: "प्रारूप" },
  dlDraft:      { en: "Download draft (.md)",      hi: "प्रारूप डाउनलोड (.md)" },
  dlCourt:      { en: "Download court-ready (.md)", hi: "न्यायालय-योग्य डाउनलोड (.md)" },
  pendingBlock: {
    en: "Court-ready export is blocked while any source is PENDING.",
    hi: "कोई स्रोत PENDING होने पर न्यायालय-योग्य निर्यात अवरुद्ध है।",
  },
  draftLang:    { en: "Draft language",            hi: "प्रारूप भाषा" },
  addPair:      { en: "Add a new pair",            hi: "नया युग्म जोड़ें" },
  input:        { en: "Input facts",               hi: "इनपुट तथ्य" },
  expected:     { en: "Expected output",           hi: "अपेक्षित आउटपुट" },
  save:         { en: "Save pair",                 hi: "युग्म सहेजें" },
  all:          { en: "All stages",                hi: "सभी चरण" },
  dlAll:        { en: "Download all (.md)",        hi: "सभी डाउनलोड (.md)" },
  none:         { en: "No examples at this stage yet.", hi: "इस चरण में अभी कोई उदाहरण नहीं।" },
} as const;

export type TKey = keyof typeof T;
export const t = (k: TKey, l: BriefLang): string => T[k][l];
