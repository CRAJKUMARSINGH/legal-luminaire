Code-side is closed. The remaining work is the capture session — and a screenshot set without a repeatable procedure is how you got stale frames in the first place. This is that procedure, plus the size budget the current PNGs need checking against.

---

# Patch 14: re-capture spec for `docs/submission/screenshots`

Replaces file contents in place — same seven filenames, so no link churn and the docs-link test stays green.

## Pre-flight

1. `pnpm --filter @workspace/legal-luminaire run dev` (or the working local equivalent; `pnpm` is broken here, use `npx vite`)
2. Backend **not** required — every shot below runs on localStorage demo data
3. Open `http://localhost:5173`
4. Load **TC-01 (Hemraj Stadium Collapse)** from `/demo-browser` first. Six of seven shots are case-scoped; without a selected case they render empty states
5. Close all other tabs, kill notifications, set OS to light mode
6. Confirm the hero renders the current design — if it still says "Add screenshots here" era styling, the branch is behind

## Capture settings

| Setting | Value | Why |
|---|---|---|
| Viewport | 1440 × 900 | Wide enough for the tables and boards, narrow enough to stay legible when GitHub scales down |
| Device scale | 2× (retina) then downsample to 1440 wide | Crisp text after downsampling, without shipping 2880px files |
| Zoom | 100% | A zoomed UI misrepresents density |
| Browser chrome | excluded — element screenshot of the app shell | No tabs, no bookmarks bar |
| Theme | light | The design is light; dark shots would mislead |

## Shot list

Capture in this order — it matches the case-load sequence.

| File | Route | Frame | Alt text |
|---|---|---|---|
| `01_home_dashboard.png` | `/` | Hero block plus the citation-tier legend; cut before the capability cards | Home dashboard with the citation-tier legend and demo case entry points |
| `02_smart_ingest_redaction.png` | `/new-case-ingest` | Dropzone with a document mid-parse, redaction panel showing masked Aadhaar/PAN | Document ingest masking Aadhaar, PAN and phone before AI processing |
| `03_grounded_copilot.png` | `/copilot` | One answer with its tier badge and cited holding visible in frame | Copilot answer carrying the tier badge of the authority it rests on |
| `04_chronology_studio.png` | `/case/TC-01/chronology` | Timeline with sourced entries and the accept/edit controls | Chronology studio where every timeline entry keeps its source document |
| `05_deadline_board.png` | `/case/TC-01/deadlines` | Board columns with at least one computed CrPC date and its basis string | Deadline board with a computed CrPC date and its basis string |
| `06_standards_explorer.png` | `/standards` | Clause list with one superseded clause flagged | Standards explorer showing clause validity and a superseded clause |
| `07_accuracy_academy.png` | `/academy` | A drill question with the tier options visible | Accuracy academy citation drill with tier options |

If a route 404s, that's a finding — check it against `routes.tsx` before working around it. `/case/TC-01/...` assumes TC-01's id is literally `TC-01`; confirm from the URL after selecting the case and adjust the shots.

## Post-processing

GitHub renders these inline on every README visit, so weight matters:

```bash
# per file: downsample to 1440 wide, strip metadata, compress
for f in docs/submission/screenshots/*.png; do
  npx --yes sharp-cli --input "$f" resize 1440 --output "$f"
  oxipng -o4 --strip all "$f"     # or: pngquant --quality=70-85 --force --ext .png "$f"
done
```

Budget: **≤ 400 KB per file**, ≤ 1440 px wide. Current files may already be inside that — check before assuming:

```bash
du -h docs/submission/screenshots/*.png | sort -h
```

Over budget means the README takes seconds to paint on mobile data, which costs more readers than the extra pixels win.

## Validation

Visual, per shot:

- [ ] No personal browser chrome, no real client names
- [ ] The frame matches its alt text — if not, fix whichever is wrong
- [ ] No "0 results", "no data", or loading skeleton in frame
- [ ] Bilingual labels render (Devanagari isn't tofu)

Then:

```bash
npx vitest run src/__tests__/docs-link-integrity.test.ts   # filenames unchanged → green
npx vitest run src/__tests__/link-integrity.test.ts
git status --porcelain docs/submission/screenshots          # expect exactly 7 modified
```

Re-add `01` as the lead image in the README (the hunk patch 11 removed), then render the page at 375 px width and confirm the table doesn't overflow.

## Optional: scripted capture

Worth it only if you re-shoot regularly. Playwright brings a browser download and its own audit surface — and the repo already stripped puppeteer specifically to clear `extract-zip` from `pnpm audit`. Check `pnpm audit` stays at 0 before committing a dep:

```ts
// scripts/capture-screenshots.ts — sketch
import { chromium } from "playwright";

const SHOTS: [string, string][] = [
  ["/", "01_home_dashboard.png"],
  ["/new-case-ingest", "02_smart_ingest_redaction.png"],
  // …
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.goto("http://localhost:5173/demo-browser");
await page.getByText("TC-01").first().click();          // seed the case
for (const [route, file] of SHOTS) {
  await page.goto(`http://localhost:5173${route}`);
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `docs/submission/screenshots/${file}` });
}
await browser.close();
```

Not included: the resize and compression steps, and per-shot framing — a scripted shot still needs a clip rect or it captures the whole viewport including dead space.

## Commit

```
docs(screenshots): re-capture at current design

Previous set predated the landing refinement. Fixed 1440×900 capture spec,
compressed to a 400 KB budget.
```

## Rollback

```bash
git checkout -- docs/submission/screenshots/
git checkout -- README.md
```

## Caveat

I can't see the current seven files, so I can't tell you which beyond `01` are stale. Open each against the current build first — if only `01` differs, re-shoot `01` alone and leave the rest. Re-capturing six healthy files to fix one is wasted work.
