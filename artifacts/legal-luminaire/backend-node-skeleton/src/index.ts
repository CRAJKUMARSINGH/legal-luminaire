/**
 * Server entry point — mirrors the `lifespan` startup + `__main__` block in
 * backend/main.py.
 *
 * Part of the Node + Express skeleton migrated from the FastAPI backend. NOT
 * the canonical runtime (see docs/adr/ADR-009-canonical-runtime.md).
 */
import { mkdir } from "node:fs/promises";

import { createApp } from "./app";
import { settings } from "./config";
import { runtimeState } from "./runtimeState";

/**
 * Validate the configured OpenAI key with a real API call.
 * TODO(port): mirror `_probe_openai` in main.py (call `models.list` and cache
 * the result on `runtimeState`). For now this is a presence-only check.
 */
async function probeOpenAI(): Promise<boolean> {
  if (!settings.openaiApiKey) return false;
  return true;
}

/** Mirrors the FastAPI `lifespan` startup phase. */
async function startup(): Promise<void> {
  settings.checkProductionCors();
  settings.checkAuthMode();

  await mkdir(settings.chromaPath, { recursive: true });
  await mkdir(settings.caseDocsPath, { recursive: true });
  console.info(`ChromaDB path: ${settings.chromaPath}`);
  console.info(`Case docs path: ${settings.caseDocsPath}`);
  console.info(`OpenAI configured: ${settings.openaiApiKey !== ""}`);
  console.info(`Tavily configured: ${settings.tavilyApiKey !== ""}`);

  const openaiOk = await probeOpenAI();
  runtimeState.openai_checked = true;
  runtimeState.openai_ready = openaiOk;
  console.info(`OpenAI key validated: ${openaiOk}`);

  if (openaiOk) {
    // TODO(port): preload Case 01 documents (preload_case01.py) once embeddings
    // are available in the Node runtime.
  } else {
    console.info("OpenAI not configured — skipping Case01 preload");
  }
}

async function main(): Promise<void> {
  await startup();
  const app = createApp();
  app.listen(settings.apiPort, settings.apiHost, () => {
    console.info(
      `Legal Luminaire API (Node skeleton) listening on http://${settings.apiHost}:${settings.apiPort}`,
    );
  });
}

main().catch((err: unknown) => {
  console.error("Failed to start server:", err);
  process.exitCode = 1;
});
