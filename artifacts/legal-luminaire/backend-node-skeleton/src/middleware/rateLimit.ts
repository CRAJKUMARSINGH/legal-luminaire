/**
 * In-memory rate limiter — mirrors the limiter in backend/main.py.
 *
 * Cheap-but-slow GETs are limited only when they hit genuinely expensive read
 * paths; all other GET/HEAD traffic is exempt.
 */
import type { NextFunction, Request, Response } from "express";

import { settings } from "../config";

const requestCounts = new Map<string, number[]>();

// Cheap-but-slow GETs worth limiting; all other GET/HEAD traffic is exempt.
const GET_HEAVY_MARKERS = ["/chronology", "/family", "/research/", "/preview"];

const HEAVY_MARKERS = [
  "/research",
  "/ai-draft",
  "/drafting",
  "/discharge",
  "/chat",
  "/detect-contradictions",
  "/auto-research",
  "/upload-document",
  "/cases/",
  "/omni-ingest",
  "/preview-document",
  "/ingest",
  "/copilot", // Week 5: Ask Copilot
  "/deadlines", // Week 9: Deadline Engine
  "/chronology", // Week 10: Chronology Studio
  "/derivative", // Draft Multiplication
];

/**
 * Classify endpoints that deserve rate limiting (research, drafting, heavy RAG).
 * `method` undefined (unknown) is treated conservatively as expensive-eligible.
 */
export function isExpensiveEndpoint(path: string, method?: string): boolean {
  if (method === "GET" || method === "HEAD") {
    return GET_HEAVY_MARKERS.some((marker) => path.includes(marker));
  }
  return HEAVY_MARKERS.some((marker) => path.includes(marker));
}

export function checkRateLimit(clientIp: string): { allowed: boolean; retryAfter: number } {
  const now = Date.now() / 1000;
  const windowSeconds = 60;
  const limit = settings.maxRequestsPerMinute;

  const timestamps = (requestCounts.get(clientIp) ?? []).filter((t) => now - t < windowSeconds);
  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    const retryAfter = Math.max(1, Math.floor(windowSeconds - (now - oldest)) + 1);
    requestCounts.set(clientIp, timestamps);
    return { allowed: false, retryAfter };
  }

  timestamps.push(now);
  requestCounts.set(clientIp, timestamps);
  return { allowed: true, retryAfter: 0 };
}

export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (isExpensiveEndpoint(req.path, req.method)) {
    const clientIp = req.ip ?? "unknown";
    const { allowed, retryAfter } = checkRateLimit(clientIp);
    if (!allowed) {
      res.setHeader("Retry-After", String(retryAfter));
      res.status(429).json({
        detail: `Rate limit exceeded: max ${settings.maxRequestsPerMinute} expensive requests/minute. Retry after ${retryAfter}s.`,
        retry_after_seconds: retryAfter,
      });
      return;
    }
  }
  next();
}
