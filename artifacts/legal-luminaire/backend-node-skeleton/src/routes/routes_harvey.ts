/**
 * Mirrors backend/api/routes_harvey.py — Harvey.ai integration.
 * Optional in main.py (gitignored Python module, guarded by _harvey_router_available).
 * No prefix.
 */
import { Router } from "express";

export const router = Router();

// TODO(port): Harvey handlers from routes_harvey.py (optional module).
