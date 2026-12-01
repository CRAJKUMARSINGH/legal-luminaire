import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(__dirname, "../../..");

const PROTECTED = [
  "src/App.tsx",
  "src/main.tsx",
  "src/context/CaseContext.tsx",
  "src/lib/citation-gate.ts",
  "src/lib/verification-engine.ts",
  "src/lib/case-store.ts",
];

describe("protected files exist", () => {
  it.each(PROTECTED)("%s is present", (f) => {
    expect(existsSync(resolve(ROOT, f))).toBe(true);
  });
});

it("CaseContext uses loadCasesWithReport for safe store reads", () => {
  const src = readFileSync(resolve(ROOT, "src/context/CaseContext.tsx"), "utf8");
  expect(src).toContain("loadCasesWithReport");
});

it("case-store uses versioned envelope key ll.cases.v2", () => {
  const src = readFileSync(resolve(ROOT, "src/lib/case-store.ts"), "utf8");
  expect(src).toContain("ll.cases.v2");
  expect(src).toContain("legal_luminaire_cases_v1"); // migration path
});
