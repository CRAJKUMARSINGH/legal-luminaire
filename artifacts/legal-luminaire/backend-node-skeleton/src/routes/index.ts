/**
 * API router registry — mirrors the `include_router(...)` block in
 * backend/main.py. Every router is mounted under the /api/v1 prefix (see app.ts).
 *
 * Mount order is preserved to match the FastAPI registration order.
 */
import type { Router } from "express";

import { router as autoResearchRouter } from "./routes_auto_research";
import { router as authRouter } from "./routes_auth";
import { router as analyticsRouter } from "./routes_analytics";
import { router as casesRouter } from "./routes_cases";
import { router as chronologyRouter } from "./routes_chronology";
import { router as collisionRouter } from "./routes_collision";
import { router as copilotRouter } from "./routes_copilot";
import { router as coreRouter } from "./routes";
import { router as deadlinesRouter } from "./routes_deadlines";
import { router as derivativeRouter } from "./routes_derivative";
import { router as draftingRouter } from "./routes_drafting";
import { router as graphRouter } from "./routes_graph";
import { router as harveyRouter } from "./routes_harvey";
import { router as labRouter } from "./routes_lab";
import { router as legalStreamRouter } from "./routes_legal_stream";
import { router as omniRouter } from "./routes_omni";
import { router as oralRouter } from "./routes_oral";
import { router as searchRouter } from "./routes_search";
import { router as similarityRouter } from "./routes_similarity";
import { router as verifyRouter } from "./routes_verify";

export function registerApiRoutes(api: Router): void {
  api.use(coreRouter); // routes.py
  api.use(omniRouter); // routes_omni.py
  api.use(casesRouter); // routes_cases.py
  api.use(draftingRouter); // routes_drafting.py
  api.use(searchRouter); // routes_search.py
  api.use(oralRouter); // routes_oral.py
  api.use(labRouter); // routes_lab.py
  api.use(collisionRouter); // routes_collision.py
  api.use(autoResearchRouter); // routes_auto_research.py
  api.use(verifyRouter); // routes_verify.py
  api.use(legalStreamRouter); // routes_legal_stream.py
  api.use(similarityRouter); // routes_similarity.py (prefix /similarity)
  api.use(analyticsRouter); // routes_analytics.py (prefix /analytics)
  api.use(graphRouter); // routes_graph.py (prefix /graph)
  api.use(copilotRouter); // routes_copilot.py (Week 5 — flag-gated)
  api.use(deadlinesRouter); // routes_deadlines.py (Week 9 — flag-gated)
  api.use(chronologyRouter); // routes_chronology.py (Week 10 — flag-gated)
  api.use(harveyRouter); // routes_harvey.py (optional in main.py)
  api.use(derivativeRouter); // routes_derivative.py (Draft Multiplication)
  api.use(authRouter); // routes_auth.py (SE-01 BFF auth)
}
