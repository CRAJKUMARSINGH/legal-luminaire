import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
const src = new URL("artifacts/legal-luminaire/src/", root);
const baselineSources = new Set(["lib/citation-gate.ts", "lib/ai-research.ts"]);
const baselineRef = process.env.LL_SUITE_BASELINE_REF;
registerHooks({
  resolve(specifier, context, nextResolve) {
    const candidate = specifier.startsWith("@/") ? new URL(specifier.slice(2), src)
      : specifier.startsWith(".") && context.parentURL?.startsWith(src.href) ? new URL(specifier, context.parentURL) : null;
    if (candidate && existsSync(fileURLToPath(candidate) + ".ts")) {
      return nextResolve(pathToFileURL(fileURLToPath(candidate) + ".ts").href, context);
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    const relative = url.slice(src.href.length);
    if (baselineRef && url.startsWith(src.href) && baselineSources.has(relative)) {
      const source = execFileSync("git", ["show", `${baselineRef}:artifacts/legal-luminaire/src/${relative}`], {
        cwd: fileURLToPath(root), encoding: "utf8",
      });
      return { format: "module-typescript", source, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const entries = new Map();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, String(value)),
    removeItem: (key) => entries.delete(key),
    clear: () => entries.clear(),
  },
});

await import("./lawyer-suite.ts");
