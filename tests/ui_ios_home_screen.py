"""Check the installed iPhone layout with real CSS safe-area values, including after rotation."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

page_path = str(Path(__file__).resolve().parents[1] / "index.html")


def check_screen(page, inset, installed):
    strip = page.locator(".system-status-bar")
    offset = max(12, inset) if installed else 0
    if installed:
        expect(strip).to_have_css("position", "fixed")
        expect(strip).to_have_css("background-color", "rgb(16, 15, 14)")
        expect(strip).to_have_css("pointer-events", "none")
        assert strip.bounding_box() == {"x": 0, "y": 0, "width": page.viewport_size["width"], "height": offset}
    else:
        expect(strip).to_be_hidden()
    game = page.locator("#game").bounding_box()
    assert game["y"] == offset
    assert game["y"] + game["height"] == page.viewport_size["height"]


def set_insets(session, top, bottom):
    session.send("Emulation.setSafeAreaInsetsOverride", {"insets": {"top": top, "bottom": bottom}})


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox"])
    for installed, top in [(True, 59), (True, 47), (True, 0), (False, 59), (False, 0)]:
        page = browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True, reduced_motion="reduce")
        page.add_init_script(f"Object.defineProperty(navigator, 'standalone', {{value: {str(installed).lower()}}})")
        session = page.context.new_cdp_session(page)
        set_insets(session, top, 34)
        page.goto(os.environ.get("GAME_URL", "file://" + page_path))
        check_screen(page, top, installed)
        page.get_by_role("button", name="Begin campaign").click()
        page.locator("[data-a=vow]").first.click()
        page.get_by_role("button", name="Open the shop").click()
        gold = page.locator(".gold-res")
        expect(gold).to_be_visible()
        assert gold.bounding_box()["y"] == (max(12, top) + 6 if installed else max(6, top))
        page.locator(".bookb").click()
        expect(page.get_by_role("dialog", name="The book")).to_be_visible()
        assert page.locator(".book .xbtn").bounding_box()["y"] >= top
        page.get_by_role("button", name="Close the book").click()
        page.set_viewport_size({"width": 852, "height": 393})
        set_insets(session, 0, 21)
        check_screen(page, 0, installed)
        page.locator("[data-a=buy]").click()
        expect(page.locator(".stamp")).to_have_text("Bought")
        page.close()
    browser.close()
print("Home Screen and browser layouts passed with 0, 47 and 59px top insets and portrait-to-landscape rotation.")
