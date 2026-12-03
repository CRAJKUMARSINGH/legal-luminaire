import { URL } from "node:url";

async function main() {
  if (process.argv.length !== 3) throw new Error("Usage: node scripts/check-netlify-release.mjs <origin>");
  const origin = new URL(process.argv[2]);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
  if ((origin.protocol !== "https:" && !(local && origin.protocol === "http:")) ||
      origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) {
    throw new Error("Provide an HTTPS origin or HTTP loopback origin without credentials or a path.");
  }

  const probes = [
    { path: "/", contentType: "text/html", frontend: true },
    { path: "/case/case-01/drafting", contentType: "text/html", frontend: true },
    { path: "/api/v1/health", contentType: "application/json", frontend: false },
  ];
  const results = await Promise.allSettled(probes.map(async ({ path, contentType, frontend }) => {
    const response = await fetch(new URL(path, origin), {
      headers: { accept: contentType }, redirect: "error", signal: AbortSignal.timeout(12_000),
    });
    const type = response.headers.get("content-type") ?? "(missing content type)";
    if (response.status !== 200 || type.split(";")[0].trim().toLowerCase() !== contentType) {
      await response.body?.cancel();
      throw new Error("HTTP " + response.status + " " + type + "; expected 200 " + contentType);
    }
    if (frontend) {
      const html = await response.text();
      if (!/<div\b[^>]*\bid=(?:"root"|'root')[^>]*>/i.test(html)) {
        throw new Error("HTML response is missing the app root.");
      }
    } else {
      const health = await response.json();
      if (health?.status !== "ok" || health.openai_configured !== true || health.chroma_ready !== true) {
        throw new Error("API JSON present, but the provider or index is unready.");
      }
    }
    return "HTTP 200 " + contentType;
  }));
  results.forEach((result, index) => {
    const passed = result.status === "fulfilled";
    const detail = passed ? result.value : result.reason.message;
    console[passed ? "log" : "error"]((passed ? "PASS " : "FAIL ") + probes[index].path + " — " + detail);
  });
  if (results.some(result => result.status === "rejected")) process.exitCode = 1;
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
