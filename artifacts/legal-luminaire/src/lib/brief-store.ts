/**
 * Brief Drafting — user-managed example pairs and UI language preference.
 *
 * Separated from case-store.ts deliberately:
 *   - Different key namespace (ll.userPairs.v1, ll.lang)
 *   - Different concern (brief examples vs. matter records)
 *   - No version envelope needed yet — pairs are display-only, not legal records.
 *     If the shape ever needs migration, add a v2 envelope following case-store.ts.
 */
import { useEffect, useState } from "react";
import type { ExamplePair } from "./legal";
import { SEED_PAIRS } from "./seed-pairs";

const PAIRS_KEY = "ll.userPairs.v1";
const LANG_KEY  = "ll.lang";

export type BriefLang = "en" | "hi";

// ── Pairs store ───────────────────────────────────────────────────────────

export function usePairs() {
  const [userPairs, setUserPairs] = useState<ExamplePair[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PAIRS_KEY);
      if (raw) setUserPairs(JSON.parse(raw) as ExamplePair[]);
    } catch {
      /* corrupt store — ignore, user pairs are not critical */
    }
  }, []);

  const save = (next: ExamplePair[]) => {
    setUserPairs(next);
    try { localStorage.setItem(PAIRS_KEY, JSON.stringify(next)); } catch { /* quota */ }
  };

  return {
    pairs: [...SEED_PAIRS, ...userPairs] as ExamplePair[],
    addPair:    (p: ExamplePair)  => save([...userPairs, p]),
    removePair: (id: string)      => save(userPairs.filter((p) => p.id !== id)),
  };
}

// ── Language preference ───────────────────────────────────────────────────

export function useBriefLang() {
  const [lang, setLangState] = useState<BriefLang>("en");

  useEffect(() => {
    const v = localStorage.getItem(LANG_KEY);
    if (v === "hi" || v === "en") setLangState(v);
  }, []);

  const setLang = (l: BriefLang) => {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch { /* quota */ }
  };

  return { lang, setLang };
}
