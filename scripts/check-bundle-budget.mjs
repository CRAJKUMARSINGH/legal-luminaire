import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const output = new URL("../artifacts/legal-luminaire/dist/public/", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL(".vite/manifest.json", output), "utf8"));
const entry = Object.entries(manifest).find(([, chunk]) => chunk.isEntry);
if (!entry) throw new Error("The frontend build manifest has no entry point.");

const files = new Map();
for (const { file } of Object.values(manifest)) {
  if (!file.endsWith(".js") || files.has(file)) continue;
  const source = readFileSync(new URL(file, output));
  files.set(file, { raw: source.length, gzip: gzipSync(source).length });
}

const visited = new Set();
const initialFiles = new Set();
function collect(key) {
  if (visited.has(key)) return;
  visited.add(key);
  const chunk = manifest[key];
  if (!chunk) throw new Error(`Build manifest refers to a missing chunk: ${key}`);
  if (files.has(chunk.file)) initialFiles.add(chunk.file);
  for (const imported of chunk.imports ?? []) collect(imported);
}
collect(entry[0]);

const kib = bytes => `${(bytes / 1024).toFixed(1)} KiB`;
const initialGzip = [...initialFiles].reduce((sum, file) => sum + files.get(file).gzip, 0);
const entryGzip = files.get(entry[1].file).gzip;
console.log(`Entry: ${kib(entryGzip)} gzip. Initial JavaScript: ${kib(initialGzip)} gzip across ${initialFiles.size} files.`);

const oversize = [...files].filter(([, size]) => size.raw > 400 * 1024);
for (const [file, size] of oversize) console.error(`${file}: ${kib(size.raw)} exceeds 400 KiB.`);
if (entryGzip > 150 * 1024) console.error("Entry gzip exceeds 150 KiB.");
if (initialGzip > 230 * 1024) console.error("Initial JavaScript gzip exceeds 230 KiB.");
if (oversize.length || entryGzip > 150 * 1024 || initialGzip > 230 * 1024) process.exitCode = 1;
