"""
Legal Luminaire â€” FastAPI Backend
Multi-agent legal research + RAG + zero-hallucination drafting
"""
from __future__ import annotations

import asyncio
import logging
import re
import secrets
import time
from collections import defaultdict
from contextlib import asynccontextmanager
from pathlib import Path
from secrets import token_hex

from fastapi import Depends, FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config import settings
from api.runtime_state import runtime_state
from api.routes import router
from api.routes_omni import router as omni_router
from api.routes_cases import router as cases_router
from api.routes_drafting import router as drafting_router
from api.routes_search import router as search_router
from api.routes_oral import router as oral_router
from api.routes_lab import router as lab_router
from api.routes_collision import router as collision_router
from api.routes_auto_research import router as auto_research_router
from api.routes_verify import router as verify_router
from api.routes_legal_stream import router as legal_stream_router
from api.routes_similarity import router as similarity_router
from api.routes_analytics import router as analytics_router
from api.routes_graph import router as graph_router
# Week 5: Ask Copilot — read-only, citation-or-refuse, flag-gated
from api.routes_copilot import router as copilot_router
# Week 9: Limitation & Deadline Engine — deterministic, no LLM, flag-gated
from api.routes_deadlines import router as deadlines_router
# Week 10: Chronology Studio — source-cited timeline generation, flag-gated
from api.routes_chronology import router as chronology_router
# Draft Multiplication — derivative drafts (document family)
from api.routes_derivative import router as derivative_router
# SE-01: OIDC BFF auth routes (login/callback/logout/me + membership admin)
from api.routes_auth import router as auth_router
from auth.dependencies import require_case_body_access

_harvey_router_available = False
try:
    from api.routes_harvey import router as harvey_router
    _harvey_router_available = True
except ImportError:
    logger = logging.getLogger(__name__)
    logger.info("routes_harvey not available (gitignored optional module) — skipping harvey router registration")

# â”€â”€ Logging â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


# â”€â”€ Rate limiter (simple in-memory) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
_request_counts: dict[str, list[float]] = defaultdict(list)


# Cheap-but-slow GETs worth limiting; all other GET/HEAD traffic is exempt.
_GET_HEAVY_MARKERS = (
    "/chronology",
    "/family",
    "/research/",
    "/preview",
)


def _is_expensive_endpoint(path: str, method: str | None = None) -> bool:
    """Week 3: classify endpoints that deserve rate limiting (research, drafting, heavy RAG).

    GET/HEAD requests are only limited when they hit genuinely expensive read
    paths — status checks, rule listings and registry dumps stay unlimited.
    ``method=None`` (unknown) is treated conservatively as expensive-eligible.
    """
    heavy_markers = (
        "/research",
        "/ai-draft",
        "/drafting",
        "/legal/brief",
        "/discharge",
        "/chat",
        "/detect-contradictions",
        "/auto-research",
        "/upload-document",
        "/cases/",
        "/omni-ingest",
        "/preview-document",
        "/ingest",
        "/copilot",          # Week 5: Ask Copilot (expensive RAG + synthesis)
        "/deadlines",        # Week 9: Deadline Engine (rule computation per case)
        "/chronology",       # Week 10: Chronology Studio (document parsing + merging)
        "/derivative",       # Draft Multiplication (LLM family generation)
    )
    if method in ("GET", "HEAD"):
        if path.endswith("/health"):
            return False          # health check is never rate-limited
        return any(m in path for m in _GET_HEAVY_MARKERS)
    return any(m in path for m in heavy_markers)  # POST/PUT/DELETE or unknown method


def _check_rate_limit(client_ip: str) -> tuple[bool, int]:
    """Returns (allowed, retry_after_seconds)."""
    now = time.time()
    window = 60.0
    limit = settings.max_requests_per_minute
    timestamps = _request_counts[client_ip]
    _request_counts[client_ip] = [t for t in timestamps if now - t < window]
    if len(_request_counts[client_ip]) >= limit:
        oldest = _request_counts[client_ip][0]
        retry_after = int(window - (now - oldest)) + 1
        return False, max(1, retry_after)
    _request_counts[client_ip].append(now)
    return True, 0


async def _probe_openai() -> bool:
    """Validate the configured OpenAI key with a real API call.

    Result is cached on ``app.state.openai_key_valid`` so /health and the
    startup preload share one probe. Returns False when no key is set.
    """
    cached = getattr(app.state, "openai_key_valid", None)
    if cached is not None:
        return cached
    if not settings.openai_api_key:
        app.state.openai_key_valid = False
        return False
    try:
        import openai

        client = openai.OpenAI(
            api_key=settings.openai_api_key, timeout=5.0, max_retries=0
        )
        await asyncio.to_thread(client.models.list)
        app.state.openai_key_valid = True
    except Exception as exc:  # noqa: BLE001
        logger.warning("OpenAI key probe failed: %s", exc)
        app.state.openai_key_valid = False
    return app.state.openai_key_valid


# â”€â”€ Startup â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
@asynccontextmanager
async def lifespan(app: FastAPI):
    settings.check_production_cors()
    settings.check_auth_mode()
    # Ensure directories exist
    settings.chroma_path.mkdir(parents=True, exist_ok=True)
    settings.case_docs_path.mkdir(parents=True, exist_ok=True)
    logger.info(f"ChromaDB path: {settings.chroma_path.resolve()}")
    logger.info(f"Case docs path: {settings.case_docs_path.resolve()}")
    logger.info(f"OpenAI configured: {bool(settings.openai_api_key)}")
    logger.info(f"Tavily configured: {bool(settings.tavily_api_key)}")

    # Probe the key once — an invalid key must not look 'configured'.
    openai_ok = await _probe_openai()
    runtime_state["openai_checked"] = True
    runtime_state["openai_ready"] = openai_ok
    logger.info(f"OpenAI key validated: {openai_ok}")

    # Auto-preload Case 01 documents only when embeddings will actually work.
    if openai_ok:
        try:
            from preload_case01 import preload_hemraj_case
            result = preload_hemraj_case()
            if result.get("success"):
                logger.info(
                    f"Case01 preloaded: {result['files_indexed']} files, "
                    f"{result['total_chunks']} chunks"
                )
            else:
                logger.warning(f"Case01 preload skipped: {result.get('error')}")
        except Exception as e:
            logger.warning(f"Case01 preload failed (non-fatal): {e}")
    else:
        logger.info("OpenAI not configured â€” skipping Case01 preload")

    yield
    logger.info("Shutting down Legal Luminaire backend.")


# â”€â”€ App â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app = FastAPI(
    title="Legal Luminaire API",
    description="Zero-hallucination multi-agent legal research and drafting",
    version="2.0.0",
    lifespan=lifespan,
    # SE-01: authorise case_id carried in JSON bodies on every route.
    dependencies=[Depends(require_case_body_access)],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-Id"],
)

# ── Authentication middleware (P2: backend security) ──────────────────────────
# When LL_API_KEY is set, all non-health endpoints require X-API-Key header.
# When LL_API_KEY is empty (development), auth is disabled — backward compatible.
from api.auth import auth_middleware  # noqa: E402


@app.middleware("http")
async def _auth_middleware_wrapper(request: Request, call_next):
    return await auth_middleware(request, call_next)


# P-07 — propagate / generate a request id on every response so that
# ApiError.requestId is never null and a bug report can be traced.
@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    rid = request.headers.get("x-request-id") or secrets.token_hex(8)
    response = await call_next(request)
    response.headers["X-Request-Id"] = rid
    return response


@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    # Week 3: Rate limit all expensive endpoints (research, drafting, heavy RAG, uploads)
    path = request.url.path
    if _is_expensive_endpoint(path, getattr(request, "method", None)):
        client_ip = request.client.host if request.client else "unknown"
        allowed, retry_after = _check_rate_limit(client_ip)
        if not allowed:
            headers = {"Retry-After": str(retry_after)}
            return JSONResponse(
                status_code=429,
                content={
                    "detail": (
                        f"Rate limit exceeded: max {settings.max_requests_per_minute} "
                        f"expensive requests/minute. Retry after {retry_after}s."
                    ),
                    "retry_after_seconds": retry_after,
                },
                headers=headers,
            )
    return await call_next(request)


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    supplied_id = request.headers.get("X-Request-Id", "")
    request_id = supplied_id if re.fullmatch(r"[A-Za-z0-9._-]{1,64}", supplied_id) else token_hex(16)
    request.state.request_id = request_id
    response = await call_next(request)
    response.headers["X-Request-Id"] = request_id
    return response


app.include_router(router, prefix="/api/v1")
app.include_router(omni_router, prefix="/api/v1")
app.include_router(cases_router, prefix="/api/v1")
app.include_router(drafting_router, prefix="/api/v1")
app.include_router(search_router, prefix="/api/v1")
app.include_router(oral_router, prefix="/api/v1")
app.include_router(lab_router, prefix="/api/v1")
app.include_router(collision_router, prefix="/api/v1")
app.include_router(auto_research_router, prefix="/api/v1")
app.include_router(verify_router, prefix="/api/v1")
app.include_router(legal_stream_router, prefix="/api/v1")
app.include_router(similarity_router, prefix="/api/v1")
app.include_router(analytics_router, prefix="/api/v1")
app.include_router(graph_router, prefix="/api/v1")
# Week 5: Ask Copilot — POST /api/v1/copilot/ask
app.include_router(copilot_router, prefix="/api/v1")
# Week 9: Deadline Engine — GET /api/v1/case/{id}/deadlines + /api/v1/deadlines/rules
app.include_router(deadlines_router, prefix="/api/v1")
# Week 10: Chronology Studio — POST /api/v1/case/{id}/chronology/propose + actions
app.include_router(chronology_router, prefix="/api/v1")
if _harvey_router_available:
    app.include_router(harvey_router, prefix="/api/v1")
# Draft Multiplication — GET /api/v1/derivative/* + POST /api/v1/case/{id}/derivative/*
app.include_router(derivative_router, prefix="/api/v1")
# SE-01: BFF auth — /api/v1/auth/{login,callback,logout,me} + membership admin
app.include_router(auth_router, prefix="/api/v1")


@app.get("/")
async def root():
    return {
        "service": "Legal Luminaire API",
        "version": "2.0.0",
        "docs": "/docs",
        "health": "/api/v1/health",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=True,
        log_level="info",
    )
