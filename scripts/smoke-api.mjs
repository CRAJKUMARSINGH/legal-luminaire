#!/usr/bin/env node
import { parseArgs } from "node:util";

const APP_ROOT = /<div\b[^>]*\sid\s*=\s*(?:"root"|'root')[^>]*>/i;

async function checkShell(response, requireAppRoot) {
  const type = response.headers.get("content-type") ?? "(missing content type)";
  if (response.status !== 200 || type.split(";")[0].trim().toLowerCase() !== "text/html") {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status} ${type}, expected HTTP 200 HTML.`);
  }
  if (!requireAppRoot) {
    await response.body?.cancel();
    return;
  }
  if (!APP_ROOT.test(await response.text())) {
    throw new Error("HTML response is missing the app root.");
  }
}

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      "require-auth": { type: "boolean" },
      "require-oidc": { type: "boolean" },
      hosted: { type: "boolean" },
      "allow-offline": { type: "boolean" },
    },
  });
  const origin = positionals[0] ?? process.env.PROXY_ORIGIN;
  if (!origin || positionals.length > 1) {
    throw new Error("Usage: node scripts/smoke-api.mjs <frontend-origin> [--hosted] [--allow-offline] [--require-auth] [--require-oidc]");
  }
  const target = new URL(origin);
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
  if ((target.protocol !== "https:" && !(loopback && target.protocol === "http:")) ||
      target.username || target.password || target.pathname !== "/" || target.search || target.hash) {
    throw new Error("Provide an HTTPS origin or an HTTP loopback origin without credentials or a path.");
  }

  const request = (path, accept) => fetch(new URL(path, target), {
    headers: { Accept: accept },
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });

  const checks = [
    ["/api/v1/health", async () => {
      const health = await request("/api/v1/health", "application/json");
      const type = health.headers.get("content-type") ?? "(missing content type)";
      if (type.split(";")[0].trim().toLowerCase() !== "application/json") {
        const html = health.status === 200 && type.toLowerCase().startsWith("text/html");
        const spa = html && APP_ROOT.test(await health.text());
        if (!html) await health.body?.cancel();
        const detail = spa ? " The SPA shell answered the API request. Check the /api/* rewrite and deployed gateway." : "";
        throw new Error(`HTTP ${health.status} ${type}, expected API JSON.${detail}`);
      }
      const body = await health.json();
      const offline = values["allow-offline"] && !values["require-auth"] && !values["require-oidc"] &&
        health.status === 503 && body?.error === "backend_not_configured";
      if (offline) return "frontend-only demo";
      if (health.status !== 200 || body?.status !== "ok" || body.openai_configured !== true ||
          body.chroma_ready !== true || typeof body.tavily_configured !== "boolean") {
        throw new Error("Expected HTTP 200, OpenAI and ChromaDB ready, and a boolean Tavily status.");
      }
      if (typeof body.revision === "string" && /^[a-z0-9._-]{1,64}$/i.test(body.revision)) {
        return `backend ${body.revision}`;
      }
    }],
    ["/case/case-01/drafting", async () => {
      await checkShell(await request("/case/case-01/drafting", "text/html"), values.hosted);
    }],
  ];

  if (values.hosted) checks.push(
    ["/", async () => {
      const home = await request("/", "text/html");
      await checkShell(home, true);
      const csp = home.headers.get("content-security-policy") ?? "";
      const directives = new Map();
      for (const directive of csp.split(";")) {
        const [name, ...sources] = directive.trim().split(/\s+/);
        if (!directives.has(name)) directives.set(name, sources);
      }
      const differences = [];
      if (!directives.get("default-src")?.includes("'self'")) differences.push("default-src must include 'self'");
      const connect = directives.get("connect-src");
      if (connect?.length !== 1 || connect[0] !== "'self'") differences.push("connect-src must be 'self' only");
      if (!directives.get("style-src")?.includes("https://fonts.googleapis.com")) differences.push("style-src missing fonts.googleapis.com");
      if (!directives.get("font-src")?.includes("https://fonts.gstatic.com")) differences.push("font-src missing fonts.gstatic.com");
      if (home.headers.get("x-content-type-options") !== "nosniff") differences.push("X-Content-Type-Options must be nosniff");
      if (differences.length) throw new Error(`Hosted homepage headers differ from policy: ${differences.join("; ")}.`);
    }],
    ["/index.html", async () => {
      const index = await request("/index.html", "text/html");
      await checkShell(index, true);
      const cache = index.headers.get("cache-control") ?? "";
      if (!/(?:^|,\s*)(?:max-age=0|no-cache|no-store)(?:,|$)/i.test(cache)) {
        throw new Error("The hosted app shell must require revalidation or disable caching.");
      }
    }],
  );

  const results = await Promise.allSettled(checks.map(([, check]) => check()));
  results.forEach((result, index) => {
    const [path] = checks[index];
    if (result.status === "fulfilled") {
      console.log(`PASS ${path}${result.value ? ` (${result.value})` : ""}`);
    } else {
      console.error(`FAIL ${path}: ${result.reason.message}`);
    }
  });
  if (results.some(result => result.status === "rejected")) {
    process.exitCode = 1;
    return;
  }

  if (values["require-auth"] || values["require-oidc"]) {
    const cases = await request("/api/v1/cases", "application/json");
    if (![401, 403].includes(cases.status)) {
      throw new Error("Anonymous case access must return HTTP 401 or 403.");
    }
    await cases.body?.cancel();
  }

  if (values["require-oidc"]) {
    const login = await request("/api/v1/auth/login?return_to=%2F", "text/html");
    const cookies = login.headers.getSetCookie();
    if (login.status < 300 || login.status >= 400 || !cookies.length ||
        cookies.some(cookie => /;\s*domain=/i.test(cookie) || !/;\s*secure(?:;|$)/i.test(cookie))) {
      throw new Error("OIDC login must redirect and issue Secure, host-only cookies.");
    }
    await login.body?.cancel();
  }

  console.log(`Deployment smoke checks passed for ${target.origin}.`);
}

main().catch(error => {
  console.error("Deployment smoke check failed: " + error.message);
  process.exitCode = 1;
});
