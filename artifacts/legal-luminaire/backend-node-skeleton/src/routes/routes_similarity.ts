/**
 * Mirrors backend/api/routes_similarity.py — similarity search.
 * Python declares APIRouter(prefix="/similarity"); the inner router preserves it.
 */
import { Router } from "express";

const similarity = Router();

// TODO(port): handlers from routes_similarity.py.

export const router = Router();
router.use("/similarity", similarity);
