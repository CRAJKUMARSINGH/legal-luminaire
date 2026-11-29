"""
Backend Search Routes — Week 6 Intelligent Search
Fuzzy and semantic search across statutes, standards, and precedents.
"""
from fastapi import APIRouter, Query
from typing import List, Dict, Any
import json
import re
from pathlib import Path
import os
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

LAW_DB_PATH = Path(__file__).parent.parent / "rag" / "law_db.json"

_WORD = re.compile(r"[a-z0-9]+")


def _tokens(q: str) -> List[str]:
    """Lowercase alphanumeric tokens of the query."""
    return _WORD.findall(q.lower())


def _record_haystack(record: Dict[str, Any]) -> str:
    """All searchable text of a record joined into one lowercase string."""
    return " ".join(
        str(v) for v in record.values() if isinstance(v, str)
    ).lower()


def _matches(record: Dict[str, Any], tokens: List[str]) -> bool:
    """AND-over-tokens match with token boundaries.

    Every query token must appear as a whole word somewhere in the record —
    substring-per-token would let '456' hit 'IS 4560' or 'act' hit 'contract'.
    Single-token queries behave exactly as before.
    """
    if not tokens:
        return False
    haystack = _record_haystack(record)
    for t in tokens:
        if not re.search(rf"(?<![a-z0-9]){re.escape(t)}(?![a-z0-9])", haystack):
            return False
    return True


def _load_law_db() -> Dict[str, Any]:
    if not LAW_DB_PATH.exists():
        return {"standards": [], "precedents": [], "statutes": []}
    with LAW_DB_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)

@router.get("/legal-search", response_model=Dict[str, Any])
async def legal_search(
    q: str = Query(..., min_length=2),
    limit: int = Query(25, ge=1, le=100),
    kind: str = Query("all", pattern="^(all|precedent|statute|standard)$"),
):
    """Search for relevant law, standards, and precedents."""
    db = _load_law_db()
    query = q
    toks = _tokens(q)

    results = {
        "statutes": [],
        "standards": [],
        "precedents": []
    }

    for s in db.get("statutes", []):
        if _matches(s, toks):
            results["statutes"].append(s)

    for std in db.get("standards", []):
        if _matches(std, toks):
            results["standards"].append(std)

    for p in db.get("precedents", []):
        if _matches(p, toks):
            results["precedents"].append(p)

    if kind != "all":
        key = {"precedent": "precedents", "statute": "statutes", "standard": "standards"}[kind]
        results[key] = results[key][:limit]
    else:
        for key in results:
            results[key] = results[key][:limit]

    total = sum(len(items) for items in results.values())
    return {
        "query": query,
        "tokens": query.split(),
        "total": total,
        "precedents": results["precedents"],
        "statutes": results["statutes"],
        "standards": results["standards"],
        "summary": f"Found {total} matching legal records. / {total} मिलान रिकॉर्ड मिले।",
    }


@router.get("/legal-search/corpus-stats")
async def legal_search_corpus_stats() -> Dict[str, Any]:
    """Return corpus totals for the canonical legal-search client."""
    db = _load_law_db()
    breakdown = {
        "precedents": len(db.get("precedents", [])),
        "statutes": len(db.get("statutes", [])),
        "standards": len(db.get("standards", [])),
    }
    return {"totalItems": sum(breakdown.values()), "breakdown": breakdown}

@router.get("/legal-db", response_model=Dict[str, List[Any]])
async def get_legal_db():
    """Return the entire law database (for offline/browsing)."""
    return _load_law_db()
