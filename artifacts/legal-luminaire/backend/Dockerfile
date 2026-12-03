# Legal Luminaire — Backend Dockerfile (P-08)
#
# Two-stage build: `base` installs deps, `runtime` runs as non-root with /data
# as the mutable-state volume mount point (LL_DATA_DIR=/data).
#
# fly.toml must set:
#   [[mounts]]
#     source      = "ll_data"
#     destination = "/data"
#   auto_stop_machines  = false   # Chroma preload takes ~40 s
#   min_machines_running = 1
#
# --workers 1: the rate limiter is per-process in-memory (see P-18 / E18 for the
# Redis migration that unlocks multiple workers).

FROM python:3.11-slim AS base
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1
WORKDIR /app
RUN apt-get update \
 && apt-get install -y --no-install-recommends build-essential curl \
 && rm -rf /var/lib/apt/lists/*
COPY requirements.txt constraints.txt ./
RUN pip install --upgrade pip && pip install -r requirements.txt

FROM base AS runtime
COPY . .
RUN useradd -m -u 10001 appuser \
 && mkdir -p /data \
 && chown -R appuser /data /app
USER appuser
ENV LL_DATA_DIR=/data
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8000/api/v1/health || exit 1
CMD ["uvicorn", "main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000", \
     "--workers", "1", \
     "--proxy-headers", \
     "--forwarded-allow-ips", "*"]
