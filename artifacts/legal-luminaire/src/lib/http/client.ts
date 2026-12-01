import { z } from "zod";
import { API_BASE } from "@/lib/api-client";
import { AbortError, ApiError, NetworkError, ResponseParseError, TimeoutError } from "./errors";

type Hooks = {
  onUnauthorized?: (nextPath: string) => void;
  onForbidden?: (detail: string) => void;
};

const hooks: Hooks = {};
export function configureHttp(next: Hooks): void { Object.assign(hooks, next); }

export type RequestOptions<T> = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  schema?: z.ZodType<T>;
  signal?: AbortSignal;
  timeoutMs?: number;
  retries?: number;
  /** opt in for non-GET verbs only when the operation is safe to repeat */
  idempotent?: boolean;
  headers?: Record<string, string>;
};

const DEFAULT_TIMEOUT = 20_000;
const DEFAULT_RETRIES = 2;

function backoff(attempt: number): number {
  return Math.min(8_000, 300 * 2 ** attempt) + Math.random() * 200;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => { clearTimeout(t); reject(signal.reason); }, { once: true });
  });
}

async function readDetail(res: Response): Promise<string> {
  const type = res.headers.get("content-type") ?? "";
  try {
    if (type.includes("json")) {
      const j = (await res.json()) as { detail?: unknown; message?: unknown };
      return String(j.detail ?? j.message ?? res.statusText).slice(0, 500);
    }
    return (await res.text()).slice(0, 500);
  } catch {
    return res.statusText;
  }
}

/**
 * apiFetch — the only way the app talks to the backend.
 * Cookies always travel, timeouts always fire, retries only when safe,
 * and a JSON endpoint that returns HTML is reported as such instead of
 * being parsed into nonsense.
 */
export async function apiFetch<T = unknown>(path: string, opts: RequestOptions<T> = {}): Promise<T> {
  const {
    method = "GET", body, schema, signal, timeoutMs = DEFAULT_TIMEOUT,
    retries = DEFAULT_RETRIES, idempotent = false, headers = {},
  } = opts;

  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const requestId = crypto.randomUUID();
  const maxAttempts = (method === "GET" || idempotent ? retries : 0) + 1;

  let lastError: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (attempt > 0) await sleep(backoff(attempt - 1), signal);

    const timeoutSignal = AbortSignal.timeout(timeoutMs);
    const composed = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

    let res: Response;
    try {
      res = await fetch(url, {
        method,
        credentials: "include",
        signal: composed,
        headers: {
          "X-Request-Id": requestId,
          ...(body !== undefined && !(body instanceof FormData)
            ? { "Content-Type": "application/json" }
            : {}),
          ...headers,
        },
        body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
      });
    } catch (err) {
      if (signal?.aborted) throw new AbortError(url, err);
      if (timeoutSignal.aborted) {
        lastError = new TimeoutError(url, timeoutMs);
        continue;
      }
      lastError = new NetworkError(url, err);
      continue;
    }

    if (res.status === 401) {
      hooks.onUnauthorized?.(window.location.pathname + window.location.search);
      throw new ApiError({ status: 401, code: "UNAUTHENTICATED", detail: await readDetail(res), requestId, url });
    }

    if (res.status === 403) {
      const detail = await readDetail(res);
      hooks.onForbidden?.(detail);
      throw new ApiError({ status: 403, code: "FORBIDDEN", detail, requestId, url });
    }

    if (!res.ok) {
      const error = new ApiError({
        status: res.status, code: `HTTP_${res.status}`, detail: await readDetail(res), requestId, url,
      });
      if (error.isTransient && attempt + 1 < maxAttempts) { lastError = error; continue; }
      throw error;
    }

    // SPA catch-all: Netlify answers unknown paths with index.html + 200.
    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("text/html")) {
      throw new ApiError({
        status: res.status,
        code: "SPA_FALLBACK",
        detail: `${url} returned HTML, not JSON — backend unreachable. Set VITE_API_URL or run the FastAPI service.`,
        requestId, url,
      });
    }

    if (res.status === 204) return undefined as T;

    const payload: unknown = await res.json().catch(() => {
      throw new ResponseParseError(url, res.status, ["body was not valid JSON"]);
    });

    if (!schema) return payload as T;

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new ResponseParseError(url, res.status, parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`));
    }
    return parsed.data;
  }

  throw lastError;
}
