"""Run the synthetic-case browser smoke tests against a built frontend."""

import argparse
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ORIGIN = "http://legal-luminaire.test"
CASE_URL = f"{ORIGIN}/case/case-01"
PENDING_CITATION = "State of Gujarat v. Mohanbhai (2003) 4 GLR 3121"


def check_accessibility(page, axe_script: Path) -> None:
    for path in ("/", "/brief-workspace", "/tutorial-pairs/TP-RJ-33", "/case/case-01/drafting"):
        page.goto(f"{ORIGIN}{path}", wait_until="load")
        main = page.get_by_role("main")
        expect(main).to_have_count(1)
        expect(main).to_have_text(re.compile(r"\S.{40}", re.S))
        page.add_script_tag(path=axe_script)
        failures = page.evaluate("""async () => (await axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
        })).violations.map(({id, nodes}) => ({id, targets: nodes.map(node => node.target)}))""")
        assert not failures, f"{path}: {failures}"
    print("Axe and main-landmark checks passed on four pages.")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser-path", type=Path, help="Use an installed Chromium browser")
    parser.add_argument("--axe-script", type=Path, help="Run the accessibility gate with a local axe.min.js")
    args = parser.parse_args()
    site = Path(__file__).resolve().parents[1] / "artifacts/legal-luminaire/dist/public"
    if not (site / "index.html").is_file():
        parser.error("Build the frontend before running the browser smoke tests.")

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=str(args.browser_path) if args.browser_path else None
        )
        page = browser.new_page()
        errors: list[str] = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script("window.printCalls = 0; window.print = () => window.printCalls++;")

        def serve_build(route) -> None:
            request = urlsplit(route.request.url)
            if request.netloc != "legal-luminaire.test":
                route.abort()
                return

            asset = (site / request.path.lstrip("/")).resolve()
            if asset.is_relative_to(site) and asset.is_file():
                route.fulfill(path=asset)
            elif route.request.is_navigation_request():
                route.fulfill(path=site / "index.html")
            else:
                route.fulfill(status=404)

        page.route("**/*", serve_build)
        brief_requests = []
        hindi_brief = "अधिवक्ता की समीक्षा हेतु काल्पनिक प्रकरण का सार।"
        hindi_facts = "प्रशिक्षण के लिए काल्पनिक तथ्य।"

        def generate_brief(route) -> None:
            brief_requests.append(route.request.post_data_json)
            route.fulfill(json={"draft": hindi_brief})

        page.route("**/api/v1/legal/brief", generate_brief)
        page.add_init_script("""localStorage.setItem('ll.userPairs.v1', JSON.stringify([
            {id: 'legacy-pair', title: 'Imported example', input: 'Demo facts', output: 'Demo output'}
        ]));""")
        page.goto(f"{ORIGIN}/brief-workspace", wait_until="commit")
        expect(page).to_have_url(f"{ORIGIN}/brief-workspace")
        expect(page.get_by_role("main")).to_have_count(1)
        page.get_by_label("Paired example").select_option("legacy-pair")
        page.get_by_label("Paired example").select_option("TP-RJ-33")
        page.get_by_label("Paired example").select_option("TC-E07")
        page.get_by_text("View example input and expected output").click()
        expect(page.get_by_role("heading", name="Expected output")).to_be_visible()
        page.get_by_text("Add an example pair", exact=True).click()
        page.get_by_label("Example title").fill("Local synthetic pair")
        page.get_by_label("Example input facts").fill("Synthetic example facts")
        page.get_by_label("Example expected output").fill("Synthetic expected format")
        page.get_by_role("button", name="Save example").click()
        page.reload(wait_until="commit")
        page.get_by_label("Paired example").select_option(label="Local synthetic pair")
        with page.expect_download() as library_download:
            page.get_by_role("button", name="Download example library").click()
        library = library_download.value.path().read_text(encoding="utf-8")
        assert "Training examples" in library
        assert "Local synthetic pair" in library
        assert "Synthetic expected format" in library
        page.get_by_role("button", name="Bail", exact=True).click()
        page.get_by_label("Matter type").select_option("Writ")
        page.get_by_label("Output language").select_option("Hindi")
        page.get_by_label("Case facts").fill(hindi_facts)
        page.get_by_role("button", name="Generate AI brief").click()
        expect(page.get_by_role("region", name="Draft text")).to_have_text(hindi_brief)
        expect(page.get_by_text("Draft source: Generated by the configured AI provider.", exact=True)).to_be_visible()
        assert brief_requests[-1] == {
            "facts": hindi_facts, "stage": "Bail", "matter_type": "Writ",
            "language": "Hindi", "example_input": "Synthetic example facts",
            "example_output": "Synthetic expected format",
        }
        page.get_by_label("Source name").fill("Unverified source")
        page.get_by_label("Source type").select_option("Statute")
        page.get_by_role("button", name="Add as pending").click()
        export_brief = page.get_by_role("button", name="Download review Markdown")
        expect(export_brief).to_be_disabled()
        page.get_by_role("button", name="Remove Unverified source").click()
        with page.expect_download() as brief_download:
            export_brief.click()
        ai_markdown = brief_download.value.path().read_text(encoding="utf-8")
        assert hindi_brief in ai_markdown
        assert "Draft source: Generated by the configured AI provider." in ai_markdown

        def brief_error(status, detail):
            return lambda route: route.fulfill(status=status, json={"detail": detail})

        for status, detail, fallback in (
            (401, "Authorization required.", "AI drafting requires backend access."),
            (502, "Brief generation failed. Try again.", "AI drafting is unavailable."),
            (428, "Citation Gate withheld the brief.", None),
        ):
            page.route("**/api/v1/legal/brief", brief_error(status, detail))
            page.get_by_role("button", name="Generate AI brief").click()
            if fallback:
                expect(page.get_by_role("region", name="Draft text")).to_contain_text(hindi_facts)
                expect(page.get_by_text(fallback, exact=False)).to_be_visible()
                expect(page.get_by_text("Draft source: Generated in this browser from a review template.", exact=True)).to_be_visible()
                expect(export_brief).to_be_enabled()
            else:
                expect(page.get_by_role("alert").filter(has_text=detail)).to_be_visible()
                expect(export_brief).to_be_disabled()
            page.unroute("**/api/v1/legal/brief")
            page.route("**/api/v1/legal/brief", generate_brief)

        page.get_by_role("button", name="Create local review brief").click()
        expect(page.get_by_role("region", name="Draft text")).to_contain_text(hindi_facts)
        with page.expect_download() as local_download:
            export_brief.click()
        local_markdown = local_download.value.path().read_text(encoding="utf-8")
        assert "Draft source: Generated in this browser from a review template." in local_markdown
        assert hindi_facts in local_markdown

        stages = (
            ("पूर्व-वाद / नोटिस", "Pre-litigation / Notice"), ("प्राथमिकी / परिवाद", "FIR / Complaint"),
            ("जमानत", "Bail"), ("आरोप / उन्मोचन", "Charge / Discharge"),
            ("विचारण / साक्ष्य", "Trial / Evidence"), ("बहस", "Arguments"),
            ("निर्णय", "Judgment"), ("अपील", "Appeal"),
        )
        for label, stage in stages:
            selected = page.get_by_role("button", name=label, exact=True)
            selected.click()
            expect(selected).to_have_attribute("aria-current", "step")
            page.get_by_role("button", name="Generate AI brief").click()
            expect(page.get_by_role("region", name="Draft text")).to_have_text(hindi_brief)
            assert brief_requests[-1]["stage"] == stage
            assert brief_requests[-1]["language"] == "Hindi"

        pairs = page.get_by_label("Paired example")
        for pair_label in ("Local synthetic pair", "Imported example"):
            pairs.select_option(label=pair_label)
            page.once("dialog", lambda dialog: dialog.accept())
            page.get_by_role("button", name="Remove selected example").click()
            expect(pairs.get_by_role("option", name=pair_label, exact=True)).to_have_count(0)
        page.reload(wait_until="commit")
        for pair_label in ("Local synthetic pair", "Imported example"):
            expect(page.get_by_label("Paired example").get_by_role("option", name=pair_label, exact=True)).to_have_count(0)
        page.get_by_label("Paired example").select_option("TC-E07")
        expect(page.get_by_role("button", name="Remove selected example")).to_have_count(0)

        page.goto(f"{ORIGIN}/demo-browser", wait_until="commit")
        expect(page.get_by_test_id("load-demo-TC-01")).to_be_visible()
        page.get_by_test_id("load-demo-TC-01").click()
        expect(page).to_have_url(f"{CASE_URL}/dashboard")

        page.goto(f"{CASE_URL}/verification", wait_until="commit")
        expect(page.get_by_role("heading", name="Citation Accuracy & Verification Panel")).to_be_visible()
        page.goto(f"{CASE_URL}/deadlines", wait_until="commit")
        expect(page.get_by_role("heading", name="Deadline Board")).to_be_visible()

        for route, title in (
            ("citation-graph", "Citation Graph"), ("case-similarity", "Case Similarity"),
            ("judge-analytics", "Judge Analytics"),
        ):
            page.goto(f"{CASE_URL}/{route}", wait_until="commit")
            expect(page.get_by_role("heading", name=title, exact=True)).to_be_visible()
            expect(page.get_by_text("This feature is disabled in this deployment.")).to_be_visible()
        page.get_by_role("link", name="Return to Home").click()
        expect(page).to_have_url(f"{ORIGIN}/")

        page.set_viewport_size({"width": 1440, "height": 900})
        page.goto(f"{CASE_URL}/matter-drafting-studio", wait_until="commit")
        editor = page.get_by_role("textbox", name="Editable draft")
        preview = page.get_by_role("region", name="Output preview")
        expect(preview.get_by_text("Approve the source text", exact=False)).to_be_visible()
        page.get_by_text("I reviewed and approved the visible source text", exact=False).click()
        page.get_by_role("button", name="Create a Matter-Specific Draft").click()
        expect(preview.get_by_role("region", name="Draft text")).to_be_visible()
        editor.fill(f"Synthetic preview: {PENDING_CITATION}")
        expect(preview.get_by_text(PENDING_CITATION, exact=False)).to_be_visible()
        page.get_by_text("I reviewed the editable draft", exact=False).click()
        expect(page.get_by_role("button", name="Export reviewed text")).to_be_disabled()
        assert preview.bounding_box()["x"] > editor.bounding_box()["x"]
        page.set_viewport_size({"width": 390, "height": 844})
        assert preview.bounding_box()["y"] > editor.bounding_box()["y"]

        page.set_viewport_size({"width": 1440, "height": 900})
        health_route = "**/api/v1/health"
        page.route(health_route, lambda route: route.fulfill(path=site / "index.html"))
        page.goto(f"{ORIGIN}/tutorial-pairs/TP-RJ-33", wait_until="commit")
        expect(page.get_by_text("The legal engine is not reachable right now", exact=False)).to_be_visible()
        expect(page.get_by_text("What the user typed", exact=True)).to_be_visible()
        expect(page.get_by_role("button", name="Generate draft for review")).to_have_count(0)
        page.unroute(health_route)
        page.route(health_route, lambda route: route.fulfill(json={
            "status": "ok", "openai_configured": True, "tavily_configured": False, "chroma_ready": True,
        }))
        page.get_by_role("button", name="Retry", exact=False).click()
        expect(page.get_by_role("button", name="Generate draft for review")).to_be_visible()
        expect(page).to_have_url(f"{ORIGIN}/tutorial-pairs/TP-RJ-33")
        page.goto(f"{CASE_URL}/ai-draft-engine", wait_until="commit")
        ai_query = page.get_by_role("heading", name="Research / Draft Query")
        ai_preview = page.get_by_role("region", name="Output preview")
        expect(ai_preview).to_be_visible()
        assert ai_preview.bounding_box()["x"] > ai_query.bounding_box()["x"]

        generated = "Synthetic tutorial output for advocate review."
        event = json.dumps({"stage": "complete", "content": generated, "draftId": 1, "done": True})
        page.route("**/legal/draft", lambda route: route.fulfill(
            status=200, content_type="text/event-stream", body=f"data: {event}\n\n"
        ))
        page.goto(f"{ORIGIN}/tutorial-pairs/TP-RJ-01", wait_until="commit")
        generate = page.get_by_role("button", name="Generate draft for review")
        preview = page.get_by_role("region", name="Output preview")
        expect(preview).to_be_visible()
        assert preview.bounding_box()["x"] > generate.bounding_box()["x"]
        generate.click()
        expect(page.get_by_role("region", name="Draft text")).to_have_text(generated)
        expect(page).to_have_url(f"{ORIGIN}/tutorial-pairs/TP-RJ-01")
        page.unroute("**/legal/draft")
        page.set_viewport_size({"width": 1280, "height": 720})

        page.goto(f"{CASE_URL}/draft-family", wait_until="commit")
        page.get_by_role("button", name="Reply / rejoinder", exact=False).click()
        page.get_by_role("button", name="Open Safe Draft").click()
        expect(page).to_have_url(f"{CASE_URL}/safe-draft")
        draft_body = page.get_by_placeholder("Draft the letter body here.", exact=False)
        print_button = page.get_by_role("button", name="Print A4")
        mark_final = page.get_by_role("button", name="Mark Final")
        draft_body.fill(f"Synthetic draft citing {PENDING_CITATION}.")
        expect(print_button).to_be_disabled(timeout=500)
        expect(mark_final).to_be_disabled(timeout=500)
        page.emulate_media(media="print")
        expect(draft_body).to_be_hidden()
        expect(page.get_by_text("Printing blocked by the Citation Gate.")).to_be_visible()
        expect(page.get_by_role("article")).to_have_count(0)

        page.emulate_media(media="screen")
        cleared_draft = "Synthetic draft with the unverified citation removed."
        draft_body.fill(cleared_draft)
        expect(print_button).to_be_enabled(timeout=500)
        expect(mark_final).to_be_enabled(timeout=500)
        page.emulate_media(media="print")
        expect(page.get_by_role("article").get_by_text(cleared_draft)).to_be_visible()
        page.emulate_media(media="screen")
        print_button.click()
        assert page.evaluate("window.printCalls") == 1

        page.goto(f"{CASE_URL}/bilingual-draft", wait_until="commit")
        english_draft = page.get_by_role("textbox", name="English Draft text area", exact=False)
        hindi_draft = page.get_by_role("textbox", name="हिंदी प्रारूप text area", exact=False)
        export_button = page.get_by_role("button", name="Export .txt")
        for draft, text in ((english_draft, "Synthetic English draft."), (hindi_draft, "सिंथेटिक हिंदी मसौदा।")):
            draft.fill(PENDING_CITATION)
            expect(export_button).to_be_disabled(timeout=500)
            draft.fill(text)
            expect(export_button).to_be_enabled(timeout=500)

        with page.expect_download() as download:
            export_button.click()
        exported_text = download.value.path().read_text(encoding="utf-8")
        assert "Synthetic English draft." in exported_text
        assert "सिंथेटिक हिंदी मसौदा।" in exported_text
        assert "Fact-Fit Gate — English: SAFE | Hindi: SAFE" in exported_text
        assert PENDING_CITATION not in exported_text

        variant_requests = []
        page.on("request", lambda request: variant_requests.append(request.url) if "/variants/" in request.url else None)
        page.goto(f"{CASE_URL}/draft-variants", wait_until="commit")
        expect(page.get_by_role("heading", name="Pleading Chain has been retired")).to_be_visible()
        page.get_by_role("link", name="Open Safe Draft", exact=False).click()
        expect(page).to_have_url(f"{CASE_URL}/safe-draft")
        assert not variant_requests, variant_requests

        page.goto(ORIGIN, wait_until="load")
        skip_link = page.get_by_role("link", name="Skip to content", exact=False)
        skip_link.focus()
        page.keyboard.press("Enter")
        expect(page.locator("#main-content")).to_be_focused()
        if args.axe_script:
            page.set_viewport_size({"width": 1440, "height": 900})
            check_accessibility(page, args.axe_script)
        assert not errors, errors
        browser.close()
        print("Brief Workspace, offline tutorials, drafting previews, Safe Draft, bilingual export, and legacy routes passed.")


if __name__ == "__main__":
    main()
