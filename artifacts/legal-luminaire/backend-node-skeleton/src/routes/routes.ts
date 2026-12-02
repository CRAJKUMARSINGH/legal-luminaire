/**
 * Mirrors backend/api/routes.py — core endpoints (upload/research/drafting/ingest)
 * plus the health probe. No prefix (mounted at /api/v1).
 */
import { mkdirSync } from "node:fs";

import { Router } from "express";

import { settings } from "../config";
import { runtimeState } from "../runtimeState";

export const router = Router();

// GET /api/v1/health
router.get("/health", (_req, res) => {
  let chromaOk = true;
  try {
    mkdirSync(settings.chromaPath, { recursive: true });
  } catch {
    chromaOk = false;
  }

  // openai_ready is set by the startup probe; before startup completes it
  // stays false.
  const openaiOk = settings.openaiApiKey !== "" && Boolean(runtimeState.openai_ready);

  res.json({
    status: "ok",
    openai_configured: openaiOk,
    tavily_configured: settings.tavilyApiKey !== "",
    chroma_ready: chromaOk,
  });
});

// TODO(port): upload-document, detect-contradictions, research, ai-draft,
// drafting job polling, ingest / preview-document handlers from routes.py.
