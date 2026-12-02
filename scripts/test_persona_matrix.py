"""Exercise seeded browser journeys against the production build."""

import argparse
import asyncio
from pathlib import Path
from random import Random
from urllib.parse import urlsplit

from playwright.async_api import async_playwright, expect

from test_launch_browser import CASE_URL, ORIGIN

GROUPS = {"beginner": 125, "intermediate": 75, "advanced": 51}
ROUTES = (
    "/", "/cases", "/demo-browser", "/tutorial-pairs", "/academy", "/how-to-use",
    "/brief-workspace", "/case/case-01/dashboard", "/case/case-01/drafting",
    "/case/case-01/verification", "/case/case-01/filing-checklist", "/case/case-01/deadlines",
)


async def run(args) -> None:
    site = Path(__file__).resolve().parents[1] / "artifacts/legal-luminaire/dist/public"
    index = site / "index.html"
    if not index.is_file():
        raise SystemExit("Build the frontend before running persona tests.")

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
        workers = asyncio.Semaphore(args.workers)

        async def journey(level, number, seed):
            async with workers:
                mobile = level == "beginner" and number % 3 == 1
                context = await browser.new_context(viewport={
                    "width": 390 if mobile else 1440, "height": 844 if mobile else 900,
                })
                try:
                    await context.route("**/*", serve)
                    await context.add_init_script("window.printCalls = 0; window.print = () => window.printCalls++;")
                    page = await context.new_page()
                    errors = []
                    page.on("pageerror", lambda error: errors.append(str(error)))

                    selected = Random(seed).sample(ROUTES, 11)
                    for path in selected:
                        await page.goto(ORIGIN + path, wait_until="load")
                        await expect(page.get_by_role("main")).to_have_count(1)
                        await page.wait_for_function("document.querySelector('main')?.innerText.trim().length > 40")
                        await expect(page.get_by_role("heading", name="404 Page Not Found")).to_have_count(0)
                        await expect(page.get_by_role("heading", name="Something went wrong")).to_have_count(0)

                    await page.goto(f"{CASE_URL}/safe-draft", wait_until="load")
                    await page.get_by_placeholder("Draft the letter body here.", exact=False).fill("Synthetic persona draft for review.")
                    await page.get_by_role("button", name="Print A4").click()
                    assert await page.evaluate("window.printCalls") == 1

                    await page.goto(f"{ORIGIN}/case/undefined/dashboard", wait_until="load")
                    await expect(page).to_have_url(f"{CASE_URL}/dashboard")
                    for path in ("/missing-persona-page", "/case/case-01/citation-graph"):
                        await page.goto(ORIGIN + path, wait_until="load")
                        await page.get_by_role("link", name="Return to Home").click()
                        await expect(page).to_have_url(f"{ORIGIN}/")
                    assert not errors, errors
                except Exception as error:
                    raise AssertionError(f"{level} #{number} with seed {seed}: {error}") from error
                finally:
                    await context.close()

        for group_index, (level, total) in enumerate(GROUPS.items()):
            count = min(args.samples_per_group, total) if args.samples_per_group else total
            journeys = [journey(level, index, group_index * 1000 + index) for index in range(count)]
            for completed, run_journey in enumerate(asyncio.as_completed(journeys), start=1):
                await run_journey
                if completed < count and completed % 25 == 0:
                    print(f"{level}: {completed}/{count} journeys finished", flush=True)
            print(f"{level}: {count}/{total} journeys passed", flush=True)
        await browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser-path")
    parser.add_argument("--samples-per-group", type=int, default=0, help="Run a smaller matrix locally")
    parser.add_argument("--workers", type=int, default=4)
    options = parser.parse_args()
    if options.workers < 1 or options.samples_per_group < 0:
        parser.error("Use at least one worker and a nonnegative sample size.")
    asyncio.run(run(options))
