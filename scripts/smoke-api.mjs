import { parseArgs } from "node:util";

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { "require-auth": { type: "boolean" } },
  });
  if (positionals.length !== 1) {
    throw new Error("Usage: node scripts/smoke-api.mjs <frontend-origin> [--require-auth]");
  }

  const target = new URL(positionals[0]);
  const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
  if ((target.protocol !== "https:" && !(isLoopback && target.protocol === "http:")) ||
      target.username || target.password || target.pathname !== "/" || target.search || target.hash) {
    throw new Error("Provide an HTTPS origin or an HTTP loopback origin without credentials or a path.");
  }

  const request = (path) => fetch(new URL(path, target), {
    headers: { Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });

  const health = await request("/api/v1/health");
  if (health.status !== 200 || !health.headers.get("content-type")?.includes("application/json")) {
    throw new Error(`Expected JSON from /api/v1/health. Received HTTP ${health.status}; check API proxy routing.`);
  }
  const body = await health.json();
  if (body?.status !== "ok" || body.openai_configured !== true || body.chroma_ready !== true) {
    throw new Error("Health response must report status=ok, openai_configured=true, and chroma_ready=true.");
  }

  if (values["require-auth"]) {
    const cases = await request("/api/v1/cases");
    if (![401, 403].includes(cases.status)) {
      throw new Error(`Expected anonymous case access to return 401 or 403. Received HTTP ${cases.status}.`);
    }
    await cases.body?.cancel();
  }

  console.log(`API deployment smoke check passed for ${target.origin}.`);
}

main().catch((error) => {
  console.error(`API smoke check failed: ${error.message}`);
  process.exitCode = 1;
});
