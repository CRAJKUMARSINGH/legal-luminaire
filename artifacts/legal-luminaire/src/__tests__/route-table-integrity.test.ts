import { describe, expect, it } from "vitest";
import { DRAFTING_EXAMPLE_IDS, LEGACY_FLAT_PATHS } from "@/config/navigation";
import { declaredPaths, read, resolves } from "./helpers/route-universe";

describe("route table", () => {
  it("declares no path twice", () => {
    const counts = new Map<string, number>();
    for (const p of declaredPaths) {
      counts.set(p, (counts.get(p) ?? 0) + 1);
    }

    const duplicated = [...counts].filter(([, n]) => n > 1).map(([p]) => p);
    expect(duplicated).toEqual([]);
  });

  it("registers concrete destinations for legacy case and drafting-example aliases", () => {
    expect(LEGACY_FLAT_PATHS.filter((path) => !declaredPaths.includes(`/case/:id${path}`))).toEqual([]);
    expect(DRAFTING_EXAMPLE_IDS.filter((id) => !resolves(`/example/${id}`))).toEqual([]);
  });

  it("points published sitemap entries at real application routes", () => {
    const urls = [...read("../public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)];
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.map(([, url]) => new URL(url).pathname).filter((path) => !resolves(path))).toEqual([]);
  });
});
