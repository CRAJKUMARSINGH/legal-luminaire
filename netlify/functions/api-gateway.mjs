/**
 * api-gateway — Netlify Function (v2, Node) that owns every /api/* request.
 *
 * WHY THIS EXISTS (audit finding F3):
 *   The SPA catch-all `/* -> /index.html 200` also swallowed /api/*, so the
 *   documented health endpoint answered `200 text/html`. Every uptime check
 *   therefore reported "healthy" for an origin with no backend behind it.
 *
 * BEHAVIOUR:
 *   - LEGAL_LUMINAIRE_API_URL set  -> reverse-proxy the request to it and
 *     return the upstream status, body and content-type untouched.
 *   - not set                      -> answer 503 application/json with a
 *     machine-readable body. Never HTML, never a fake 200.
 */
const configuredOrigin = process.env.LEGAL_LUMINAIRE_API_URL?.trim();

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

export default async (request) => {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/\.netlify\/functions\/api-gateway(?=\/)/, "");
  if (!path.startsWith("/api/")) return json(404, { error: "not_found" });
  if (!configuredOrigin) {
    return json(503, {
      ok: false,
      service: "legal-luminaire-api",
      path,
      error: "backend_not_configured",
      detail:
        "LEGAL_LUMINAIRE_API_URL is not set for this deploy, so no drafting " +
        "backend is attached. Set it to the FastAPI origin to enable AI routes.",
    });
  }

  let origin;
  try {
    origin = new URL(configuredOrigin);
    if (origin.protocol !== "https:" || origin.username || origin.password ||
        origin.pathname !== "/" || origin.search || origin.hash || origin.origin === url.origin) {
      return json(503, { error: "invalid_backend_configuration", detail: "Configure a separate HTTPS backend origin." });
    }
  } catch {
    return json(503, { error: "invalid_backend_configuration", detail: "Configure a valid HTTPS backend origin." });
  }

  const target = new URL(origin);
  target.pathname = path;
  target.search = url.search;
  const requestHeaders = new Headers(request.headers);
  for (const name of ["connection", "host", "content-length", "transfer-encoding", "upgrade"]) {
    requestHeaders.delete(name);
  }

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers: requestHeaders,
      redirect: "manual",
      signal: AbortSignal.timeout(25_000),
      body: request.body ?? undefined,
      duplex: request.body ? "half" : undefined,
    });
    const headers = new Headers();
    for (const key of ["content-type", "cache-control", "etag", "last-modified", "retry-after", "x-request-id"]) {
      const value = upstream.headers.get(key);
      if (value) headers.set(key, value);
    }
    const location = upstream.headers.get("location");
    if (location) {
      const redirect = new URL(location, target);
      headers.set("location", redirect.origin === origin.origin
        ? `${redirect.pathname}${redirect.search}${redirect.hash}` : redirect.href);
    }
    for (const cookie of upstream.headers.getSetCookie()) headers.append("set-cookie", cookie);
    headers.set("x-proxied-by", "legal-luminaire-api-gateway");
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch (error) {
    const timeout = error?.name === "TimeoutError";
    return json(timeout ? 504 : 502, {
      ok: false,
      service: "legal-luminaire-api",
      path,
      error: timeout ? "upstream_timeout" : "upstream_unreachable",
      detail: timeout ? "The drafting backend timed out." : "The drafting backend could not be reached.",
    });
  }
};
