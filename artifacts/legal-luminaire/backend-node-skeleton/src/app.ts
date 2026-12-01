/**
 * Express application factory — mirrors backend/main.py (the FastAPI `app`).
 *
 * Middleware order mirrors Starlette's registration order:
 *   CORS -> body parsing -> auth -> case-body authorisation -> rate limit.
 *
 * Part of the Node + Express skeleton migrated from the FastAPI backend. NOT
 * the canonical runtime (see docs/adr/ADR-009-canonical-runtime.md).
 */
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express, type NextFunction, type Request, type Response } from "express";

import { HttpError, requireCaseBodyAccess } from "./auth/dependencies";
import { settings } from "./config";
import { authMiddleware } from "./middleware/auth";
import { rateLimitMiddleware } from "./middleware/rateLimit";
import { registerApiRoutes } from "./routes";

export const API_PREFIX = "/api/v1";

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");

  // CORS — mirrors CORSMiddleware in main.py.
  app.use(
    cors({
      origin: settings.corsOriginsList,
      credentials: true,
      methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    }),
  );

  // Body parsing (bodies are needed by the case-body authorisation check).
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Authentication middleware — mirrors api/auth.py auth_middleware.
  app.use(authMiddleware);

  // App-level dependency: authorise `case_id` carried in the JSON body.
  app.use(requireCaseBodyAccess);

  // Rate-limit middleware — mirrors main.py rate_limit_middleware.
  app.use(rateLimitMiddleware);

  // Root info — mirrors GET / in main.py.
  app.get("/", (_req: Request, res: Response) => {
    res.json({
      service: "Legal Luminaire API",
      version: "2.0.0",
      docs: "/docs",
      health: `${API_PREFIX}/health`,
    });
  });

  // All product routers are mounted under the /api/v1 prefix.
  const api = express.Router();
  registerApiRoutes(api);
  app.use(API_PREFIX, api);

  // 404 fallback.
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ detail: "Not found." });
  });

  // Error handler — maps HttpError (403/404) to the FastAPI JSON envelope.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ detail: err.message });
      return;
    }
    console.error("Unhandled error:", err);
    res.status(500).json({ detail: "Internal server error." });
  });

  return app;
}
