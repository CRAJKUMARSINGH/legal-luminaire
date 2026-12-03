import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const expectedPnpm = manifest.packageManager.split("@").at(-1);
const supportedNode = process.versions.node.startsWith("22.");
const pnpm = spawnSync("pnpm", ["--version"], {
  encoding: "utf8", shell: process.platform === "win32", timeout: 10_000,
});
const installedPnpm = pnpm.status === 0 ? pnpm.stdout.trim() : "unavailable";

console.log(`Node ${process.versions.node} (supported: ${manifest.engines.node})`);
console.log(`pnpm ${installedPnpm} (required: ${expectedPnpm})`);
if (!supportedNode) console.error("Use Node 22 LTS for the repository toolchain.");
if (installedPnpm !== expectedPnpm) {
  console.error(`With Node 22 active, run: corepack enable && corepack prepare pnpm@${expectedPnpm} --activate`);
}
if (!supportedNode || installedPnpm !== expectedPnpm) process.exitCode = 1;
