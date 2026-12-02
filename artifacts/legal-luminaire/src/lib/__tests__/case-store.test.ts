import { describe, it, expect, beforeEach } from "vitest";
import { loadCases, loadCasesWithReport, saveCases, isReadOnly } from "@/lib/case-store";

function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() { return m.size; },
    clear: () => m.clear(),
    getItem: (k) => m.get(k) ?? null,
    key: (i) => Array.from(m.keys())[i] ?? null,
    removeItem: (k) => { m.delete(k); },
    setItem: (k, v) => { m.set(k, String(v)); },
  };
}

const good = { id: "c1", title: "Test Case", createdAt: new Date().toISOString(), files: [], caseLaw: [], timeline: [], citations: [], court: "Test Court", caseNo: "T-1/2026", brief: "Test brief" };

beforeEach(() => {
  Object.defineProperty(globalThis, "localStorage", { value: memoryStorage(), configurable: true, writable: true });
});

describe("case-store v2", () => {
  it("migrates a v1 bare array to v2 envelope", () => {
    localStorage.setItem("legal_luminaire_cases_v1", JSON.stringify([good]));
    expect(loadCases()[0].id).toBe("c1");
    // After migration the v2 key exists
    expect(localStorage.getItem("ll.cases.v2")).toContain('"v":2');
  });

  it("salvages good records and reports bad ones", () => {
    localStorage.setItem("ll.cases.v2", JSON.stringify({ v: 2, cases: [good, { id: "", title: "bad" }] }));
    const { loaded, dropped } = loadCasesWithReport();
    expect(loaded).toHaveLength(1);
    expect(dropped[0]?.id).toBe("unknown");
  });

  it("quarantines invalid JSON instead of throwing", () => {
    localStorage.setItem("ll.cases.v2", "{nope");
    expect(loadCasesWithReport().loaded).toEqual([]);  // returns [] not throws; loadCases wrapper adds defaultCase
    expect(localStorage.getItem("ll.cases.quarantine")).toBeTruthy();
  });

  it("refuses a newer store without wiping it", () => {
    localStorage.setItem("ll.cases.v2", JSON.stringify({ v: 99, cases: [good] }));
    loadCasesWithReport(); // sets readOnly
    expect(() => saveCases([good as never])).toThrow(/newer build/);
    // Data must still be intact
    expect(localStorage.getItem("ll.cases.v2")).toContain('"v":99');
  });

  it("repairs a string charges field to array", () => {
    localStorage.setItem("ll.cases.v2", JSON.stringify({ v: 2, cases: [{ ...good, charges: "302 IPC" }] }));
    expect(loadCases()[0].charges).toEqual(["302 IPC"]);
  });

  it("slims non-demo file payloads on QuotaExceededError", () => {
    const demo = { ...good, id: "demo1", isDemo: true, files: [{ name: "f.pdf", size: 1000, type: "application/pdf" }] };
    const real = { ...good, id: "real1", isDemo: false, files: [{ name: "f.pdf", size: 1000, type: "application/pdf" }] };
    let calls = 0;
    const origSet = localStorage.setItem.bind(localStorage);
    localStorage.setItem = (k: string, v: string) => {
      calls++;
      if (calls === 1 && k === "ll.cases.v2") {
        const err = new DOMException("QuotaExceeded", "QuotaExceededError");
        throw err;
      }
      origSet(k, v);
    };
    saveCases([demo, real]);
    const stored = JSON.parse(localStorage.getItem("ll.cases.v2")!);
    const realStored = stored.cases.find((c: { id: string }) => c.id === "real1");
    expect(realStored.files).toHaveLength(0); // slimmed
    const demoStored = stored.cases.find((c: { id: string }) => c.id === "demo1");
    expect(demoStored.files).toHaveLength(1); // kept
  });
});
