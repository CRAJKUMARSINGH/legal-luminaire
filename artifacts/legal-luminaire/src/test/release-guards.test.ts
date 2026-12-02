import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const source = fileURLToPath(new URL("../", import.meta.url));
const readAppFile = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

describe("release guards", () => {
  it("allows browser zoom", () => {
    const html = readAppFile("index.html");
    expect(html).not.toMatch(/maximum-scale|user-scalable\s*=\s*(?:no|0)/i);
  });

  it("declares the main landmark in Layout only", () => {
    const landmarks = readdirSync(source, { recursive: true, encoding: "utf8" })
      .filter((path) => path.endsWith(".tsx") && !path.endsWith(".test.tsx"))
      .flatMap((path) => {
        const matches = readAppFile(`src/${path}`).match(/<main(?:\s|>)/g) ?? [];
        return matches.map(() => path.replaceAll("\\", "/"));
      });
    expect(landmarks).toEqual(["components/layout/Layout.tsx"]);
  });

  it("forces API requests through the gateway before the SPA fallback", () => {
    const rows = readAppFile("public/_redirects").split(/\r?\n/).map((line) => line.trim().split(/\s+/));
    const api = rows.findIndex(([pattern]) => pattern === "/api/*");
    const spa = rows.findIndex(([pattern]) => pattern === "/*");
    expect(rows[api]).toEqual(["/api/*", "/.netlify/functions/api-gateway/api/:splat", "200!"]);
    expect(api).toBeLessThan(spa);
  });

  it("keeps the same forced gateway fallback in Netlify production configuration", () => {
    const config = readAppFile("../../netlify.toml");
    const redirects = config.split("[[redirects]]").slice(1);
    const api = redirects.findIndex((rule) => /from\s*=\s*"\/api\/\*"/.test(rule));
    const spa = redirects.findIndex((rule) => /from\s*=\s*"\/\*"/.test(rule));
    expect(api).toBeGreaterThanOrEqual(0);
    expect(api).toBeLessThan(spa);
    expect(redirects[api]).toMatch(/to\s*=\s*"\/\.netlify\/functions\/api-gateway\/api\/:splat"/);
    expect(redirects[api]).toMatch(/status\s*=\s*200/);
    expect(redirects[api]).toMatch(/force\s*=\s*true/);
  });
});
