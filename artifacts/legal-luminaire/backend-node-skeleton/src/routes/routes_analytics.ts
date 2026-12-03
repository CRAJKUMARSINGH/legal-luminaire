/**
 * Mirrors backend/api/routes_analytics.py — analytics.
 * Python declares APIRouter(prefix="/analytics"); the inner router preserves it.
 */
import { Router } from "express";

const analytics = Router();

// TODO(port): handlers from routes_analytics.py.

export const router = Router();
router.use("/analytics", analytics);
