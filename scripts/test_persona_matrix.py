"""Exercise seeded browser journeys against the production build."""

import argparse
import asyncio
import json
import platform
import subprocess
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path
from random import Random
from time import monotonic
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

from playwright.async_api import async_playwright, expect

from test_launch_browser import CASE_URL, ORIGIN

GROUPS = {"beginner": 125, "intermediate": 75, "advanced": 51}
RELEASE_GROUPS = {"beginner": 50, "intermediate": 100, "advanced": 150}
CASES = (
    ("contract-payment", "Pre-litigation / Notice", "General", "A contractor delivered repaired pumps. Two invoices are disputed. Draft a notice that separates admitted work from contested extras."),
    ("consumer-defect", "FIR / Complaint", "General", "A retailer declined to replace a faulty refrigerator. Outline a complaint using the receipt, repair visits, and requested remedy."),
    ("criminal-bail", "Bail", "General", "A fictional accused has a fixed residence and no prior record. The prosecution alleges witness contact. Summarize both sides of a bail request."),
    ("criminal-discharge", "Charge / Discharge", "General", "An employee was named in a records case. The file gives no date or assigned act for that employee. Identify issues and missing material for discharge review."),
    ("family-maintenance", "Trial / Evidence", "General", "Two parents dispute school costs and monthly income. Organize the documents needed for a maintenance hearing."),
    ("public-procurement", "Arguments", "Writ", "A tender committee rejected a technical bid after changing its interpretation of a certificate. Summarize the record and each party's position."),
    ("property-possession", "Judgment", "General", "Neighbors disputed possession of a courtyard. The court accepted a surveyed boundary. Summarize findings, relief, and unresolved questions from the fictional order."),
    ("construction-arbitration", "Appeal", "Arbitration", "An award allowed delay costs for two of four extensions. Outline possible challenge issues and distinguish the record from assumptions."),
    ("employment-wages", "Pre-litigation / Notice", "General", "A worker alleges three missed wage payments. Compare attendance records with payroll and draft a request for reconciliation."),
    ("environmental-review", "Trial / Evidence", "Writ", "Residents allege runoff after a site expansion. Organize inspection dates, sampling records, and gaps in the chain of custody."),
    ("insurance-claim", "Arguments", "General", "An insurer disputes notice timing after a warehouse flood. Set out the chronology and competing readings of the notification clause."),
    ("commercial-delivery", "Appeal", "General", "The fictional trial order found only part of a shipment late. Identify issues for appeal and list the documents needed to check the deadline."),
)
ROUTES = (
    "/", "/cases", "/demo-browser", "/tutorial-pairs", "/academy", "/how-to-use",
    "/brief-workspace", "/case/case-01/dashboard", "/case/case-01/drafting",
    "/case/case-01/verification", "/case/case-01/filing-checklist", "/case/case-01/deadlines",
)


def write_json(path: Path, payload) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


async def exercise_brief(page, case, result, output: Path, engine: str) -> None:
    request_payloads = result["captured_requests"] = []
    language = case["language"]
    english = f"Synthetic review brief for {case['genre']}. Confirm the chronology and supporting records before review."
    hindi = "काल्पनिक प्रकरण का समीक्षा मसौदा। समीक्षा से पहले घटनाक्रम और दस्तावेज़ की पुष्टि करें।"
    fixture = {"English": english, "Hindi": hindi, "Bilingual": f"{english}\n\n{hindi}"}[language]
    if engine == "mock":
        result["mock_api_response"] = {"draft": fixture}

    async def generate(route):
        request_payloads.append(route.request.post_data_json)
        if engine == "mock":
            await route.fulfill(json={"draft": fixture})
        else:
            await route.abort()

    await page.route("**/api/v1/legal/brief", generate)
    await page.goto(f"{ORIGIN}/brief-workspace", wait_until="load")
    await page.get_by_label("Output language").select_option("English")
    await page.get_by_role("button", name=case["stage"], exact=True).click()
    await page.get_by_label("Matter type").select_option(case["matter_type"])
    await page.get_by_label("Output language").select_option(language)
    await page.get_by_label("Case facts").fill(case["facts"])
    preview = page.get_by_role("region", name="Draft text")
    if engine == "mock":
        await page.get_by_role("button", name="Generate AI brief").click()
        await expect(preview).to_have_text(fixture)
        assert request_payloads == [{
            "facts": case["facts"], "stage": case["stage"], "matter_type": case["matter_type"],
            "language": language, "example_input": "", "example_output": "",
        }], request_payloads
    else:
        await page.get_by_role("button", name="Create local review brief").click()
        await expect(preview).to_contain_text(case["facts"])
        if language != "Hindi":
            await expect(preview).to_contain_text("English · Local review brief")
            await expect(preview).to_contain_text(f"Stage review · {case['stage']}")
        if language != "English":
            await expect(preview).to_contain_text("हिंदी · स्थानीय समीक्षा सार")
            await expect(preview).to_contain_text("इस चरण की समीक्षा")
    result["rendered_draft"] = await preview.inner_text()
    export = page.get_by_role("button", name="Download review Markdown")
    if case["level"] == "advanced":
        await page.get_by_label("Source name").fill("Fictional unverified source")
        await page.get_by_label("Source type").select_option("Rule")
        await page.get_by_role("button", name="Add as pending").click()
        await expect(export).to_be_disabled()
        result["pending_source_blocked_export"] = True
        await page.get_by_role("button", name="Remove Fictional unverified source").click()
    async with page.expect_download() as event:
        await export.click()
    exported = await event.value
    await exported.save_as(output / "brief.md")
    file_text = (output / "brief.md").read_text(encoding="utf-8")
    if engine == "mock":
        assert fixture in file_text
    else:
        assert not request_payloads, "Local generation attempted to send case facts to the backend."
        assert result["rendered_draft"] in file_text.strip(), "The export differs from the locally generated draft."


async def run(args) -> None:
    root = Path(__file__).resolve().parents[1]
    site = args.site.resolve() if args.site else root / "artifacts/legal-luminaire/dist/public"
    index = site / "index.html"
    if not index.is_file():
        raise SystemExit("Build the frontend before running persona tests.")
    groups = RELEASE_GROUPS if args.release_matrix else GROUPS
    planned = {level: min(args.samples_per_group, count) if args.samples_per_group else count
               for level, count in groups.items()}
    started_at = datetime.now(timezone.utc)
    evidence = None
    revision = None
    if args.release_matrix:
        revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
        local = started_at.astimezone(ZoneInfo("Asia/Kolkata"))
        evidence = args.output_dir.resolve() / f"{local:%Y-%m-%d_%H%M%S_%f}_IST_browser-personas-{args.draft_engine}"
        evidence.mkdir(parents=True, exist_ok=False)
        print(f"Evidence: {evidence}", flush=True)
    results = []

    async def serve(route):
        url = urlsplit(route.request.url)
        if url.netloc != urlsplit(ORIGIN).netloc:
            await route.abort()
            return
        asset = (site / url.path.lstrip("/")).resolve()
        if asset.is_relative_to(site) and asset.is_file():
            await route.fulfill(path=asset)
        elif route.request.is_navigation_request():
            await route.fulfill(path=index)
        else:
            await route.fulfill(status=404, json={"detail": "Offline persona test"})

    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(executable_path=args.browser_path)
        browser_version = browser.version
        workers = asyncio.Semaphore(args.workers)

        async def journey(level, number, seed):
            async with workers:
                started = monotonic()
                rng = Random(seed)
                route_count = 3 if evidence and args.draft_engine == "local" else 11
                selected = rng.sample(ROUTES, route_count)
                mobile = number % 3 == 1 and (evidence is not None or level == "beginner")
                viewport = {
                    "width": 390 if mobile else 1440, "height": 844 if mobile else 900,
                }
                case = result = output = None
                if evidence:
                    genre, stage, matter, query = CASES[number % len(CASES)]
                    test_id = f"{level}-{number + 1:03d}"
                    case = {"id": test_id, "level": level, "seed": seed, "genre": genre,
                            "stage": stage, "matter_type": matter,
                            "language": ("English", "Hindi", "Bilingual")[(number // len(CASES) + seed) % 3],
                            "facts": f"Synthetic case {test_id}. {query} Fictional record contains {rng.randint(3, 25)} indexed items.",
                            "viewport": viewport, "sampled_routes": selected, "draft_engine": args.draft_engine}
                    folder = evidence / level / test_id
                    write_json(folder / "input" / "case.json", case)
                    output = folder / "output"
                    output.mkdir()
                    result = {"id": test_id, "status": "failed", "routes_rendered": [], "page_errors": []}
                context = None
                try:
                    context = await browser.new_context(viewport=viewport)
                    await context.route("**/*", serve)
                    await context.add_init_script("window.printCalls = 0; window.print = () => window.printCalls++;")
                    page = await context.new_page()
                    errors = result["page_errors"] if result is not None else []
                    page.on("pageerror", lambda error: errors.append(str(error)))

                    for path in selected:
                        await page.goto(ORIGIN + path, wait_until="load")
                        await expect(page.get_by_role("main")).to_have_count(1)
                        await page.wait_for_function("document.querySelector('main')?.innerText.trim().length > 40")
                        await expect(page.get_by_role("heading", name="404 Page Not Found")).to_have_count(0)
                        await expect(page.get_by_role("heading", name="Something went wrong")).to_have_count(0)
                        if result is not None:
                            result["routes_rendered"].append(path)

                    if case is not None:
                        await exercise_brief(page, case, result, output, args.draft_engine)

                    await page.goto(f"{CASE_URL}/safe-draft", wait_until="load")
                    await page.get_by_placeholder("Draft the letter body here.", exact=False).fill(
                        case["facts"] if case else "Synthetic persona draft for review."
                    )
                    await page.get_by_role("button", name="Print A4").click()
                    assert await page.evaluate("window.printCalls") == 1

                    await page.goto(f"{ORIGIN}/case/undefined/dashboard", wait_until="load")
                    await expect(page).to_have_url(f"{CASE_URL}/dashboard")
                    for path in ("/missing-persona-page", "/case/case-01/citation-graph"):
                        await page.goto(ORIGIN + path, wait_until="load")
                        await page.get_by_role("link", name="Return to Home").click()
                        await expect(page).to_have_url(f"{ORIGIN}/")
                    assert not errors, errors
                    if result is not None:
                        result.update(status="passed", safe_draft_print_calls=1, recovery_checks=3)
                except Exception as error:
                    if result is None:
                        raise AssertionError(f"{level} #{number} with seed {seed}: {error}") from error
                    result["error"] = str(error)
                finally:
                    if result is not None:
                        result["elapsed_seconds"] = round(monotonic() - started, 3)
                        write_json(output / "result.json", result)
                    if context is not None:
                        await context.close()
                return result

        for group_index, (level, count) in enumerate(planned.items()):
            journeys = [journey(level, index, group_index * 1000 + index) for index in range(count)]
            for completed, run_journey in enumerate(asyncio.as_completed(journeys), start=1):
                result = await run_journey
                if result is not None:
                    results.append(result)
                if completed < count and completed % 25 == 0:
                    print(f"{level}: {completed}/{count} journeys finished", flush=True)
            passed = sum(item["status"] == "passed" for item in results if item["id"].startswith(level)) if evidence else count
            print(f"{level}: {passed}/{count} journeys passed", flush=True)
        await browser.close()
    if evidence:
        failed = [item["id"] for item in results if item["status"] != "passed"]
        write_json(evidence / "summary.json", {
            "started_at": started_at.isoformat(), "finished_at": datetime.now(timezone.utc).isoformat(),
            "revision": revision,
            "environment": {"os": platform.platform(), "python": platform.python_version(),
                            "chromium": browser_version, "workers": args.workers},
            "build_index_sha256": sha256(index.read_bytes()).hexdigest(),
            "draft_engine": args.draft_engine,
            "data": ("Synthetic case facts and mocked brief responses." if args.draft_engine == "mock" else
                     "Synthetic case facts. The repository generated and exported the review outlines in Chromium, with no provider response."),
            "planned_by_level": planned, "completed": len(results), "passed": len(results) - len(failed), "failed": sorted(failed),
        })
        if failed:
            raise SystemExit(f"{len(failed)} browser journeys failed. See {evidence / 'summary.json'}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser-path")
    parser.add_argument("--samples-per-group", type=int, default=0, help="Run a smaller matrix locally")
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--release-matrix", action="store_true", help="Run 50 beginner, 100 intermediate, and 150 advanced journeys with per-test evidence")
    parser.add_argument("--draft-engine", choices=("local", "mock"), default="local")
    parser.add_argument("--site", type=Path, help="Use an isolated production build directory")
    parser.add_argument("--output-dir", type=Path, default=Path("test-output"), help="Directory for dated release-matrix evidence")
    options = parser.parse_args()
    if options.workers < 1 or options.samples_per_group < 0:
        parser.error("Use at least one worker and a nonnegative sample size.")
    asyncio.run(run(options))
