/**
 * Count-drift guard (D-5).
 *
 * The 26 → 61 demo-count fix showed that entity counts written as bare JSX
 * literals drift from the underlying data arrays. This test fails when a
 * 2+-digit number sits directly next to "cases", "standards", "templates" or
 * "precedents" in page/component JSX. Derive the number from the data instead
 * (e.g. `{ALL_DEMO_CASES.length}`).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROOTS = ["pages", "components"];

/** `>61 Demo Cases`, `>23 standards`, `>100 templates` … */
const LITERAL = />\s*\d{2,}\+?\s+(?:demo\s+)?(?:cases|standards|templates|precedents)\b/gi;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) return walk(p);
    return p.endsWith(".tsx") ? [p] : [];
  });
}

describe("no hard-coded entity counts in JSX", () => {
  it("numeric literals next to cases/standards/templates/precedents", () => {
    const bad: string[] = [];
    for (const abs of ROOTS.flatMap((r) => walk(join(SRC, r)))) {
      const file = abs.slice(SRC.length + 1);
      for (const m of readFileSync(abs, "utf8").matchAll(LITERAL)) {
        bad.push(`${file}: ${m[0].trim()}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
