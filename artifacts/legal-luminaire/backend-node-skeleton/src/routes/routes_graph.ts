/**
 * Mirrors backend/api/routes_graph.py — case knowledge graph.
 * Python declares APIRouter(prefix="/graph"); the inner router preserves it.
 */
import { Router } from "express";

const graph = Router();

// TODO(port): handlers from routes_graph.py.

export const router = Router();
router.use("/graph", graph);
