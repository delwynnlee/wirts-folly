"""Trade a genuine unique, compare a forgery, and browse Cain's register on phone and desktop."""
import argparse
import json
import os
import subprocess
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
page_path = str(root / "index.html")
args = argparse.ArgumentParser(description=__doc__)
args.add_argument("--out", type=Path, default=root / "shots")
out = args.parse_args().out
out.mkdir(exist_ok=True, parents=True)


def load_week(page, day, seed):
    state = subprocess.check_output(["node", str(root / "tests/mkstate.js"), page_path, str(day), str(seed)], text=True)
    page.evaluate("s => localStorage.setItem('fence-demo-2', s)", state)
    page.reload()


def game_state(page):
    return json.loads(page.evaluate("localStorage.getItem('fence-demo-2')"))


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROME"), args=["--no-sandbox"])
    for w, h, tag, seed in [(375, 667, "phone", 1), (1280, 860, "desktop", 4)]:
        page = browser.new_page(viewport={"width": w, "height": h}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto("file://" + page_path)
        load_week(page, 1, seed)
        page.get_by_role("button", name="Unique items", exact=True).click()
        expect(page.locator("#unique-count")).to_have_text("90 of 90")
        page.locator(".relic-row img").first.evaluate("el => el.decode()")
        page.screenshot(path=out / f"{tag}-unique-register.png")
        search = page.get_by_role("searchbox")
        search.fill("Ogden")
        expect(page.locator(".relic-row:visible")).to_have_count(1)
        expect(page.locator(".relic-row:visible")).to_contain_text("Harlequin Crest")
        search.fill("fake relic")
        expect(page.locator(".register-empty")).to_be_visible()
        search.fill("Butcher’s")
        page.locator(".relic-row:visible").click()
        expect(page.get_by_role("heading", name="The Butcher's Cleaver")).to_be_visible()
        expect(page.locator(".relic-record ul")).to_contain_text("+10 Strength")
        expect(page.locator(".relic-record ul")).to_contain_text("4–24 damage")
        expect(page.locator(".relic-values")).to_contain_text("240g")
        page.locator(".relic-heading img").evaluate("el => el.decode()")
        page.screenshot(path=out / f"{tag}-cleaver-entry.png")
        page.locator(".entry-back").click()
        expect(search).to_have_value("Butcher’s")
        page.keyboard.press("Escape")
        expect(page.get_by_role("button", name="Unique items", exact=True)).to_be_focused()

        page.locator("[data-a=continue]").click()
        page.locator("[data-a=open]").click()
        name = page.locator(".tip .nm").inner_text()
        assert name in ("The Butcher's Cleaver", "Ring of Truth")
        page.locator(".nm button").click()
        expect(page.locator(".relic-heading h2")).to_have_text(name)
        page.keyboard.press("Escape")
        expect(page.locator(".nm button")).to_be_focused()
        page.locator("[data-a=buy]").click()
        bought = game_state(page)
        page.reload()
        page.locator("[data-a=continue]").click()
        assert game_state(page)["ledger"] == bought["ledger"]
        page.locator(".bookb").click()
        page.get_by_role("tab", name="Ledger (1)").click()
        expect(page.locator(".led")).to_contain_text(name)
        page.locator(".led img").evaluate("el => el.decode()")
        page.locator(".led .ink-link").click()
        expect(page.locator(".relic-heading h2")).to_have_text(name)
        page.keyboard.press("Escape")
        page.locator("[data-a=next]").click()
        while page.locator("[data-a=refuse]").is_visible():
            page.locator("[data-a=refuse]").click()
            page.locator("[data-a=next]").click()
        expect(page.locator(".shelf")).to_contain_text(name)
        page.locator(".shelf .sock img").evaluate("el => el.decode()")
        page.locator("[data-a=settle]").click()
        expect(page.locator(".crier")).to_contain_text("for 1 clean item")
        assert game_state(page)["cit"] == 0

        load_week(page, 2, 13)
        page.locator("[data-a=continue]").click()
        page.locator("[data-a=open]").click()
        page.locator(".nm button").click()
        expected = page.locator(".relic-record li").all_inner_texts()
        page.keyboard.press("Escape")
        claims = page.locator(".tip .ln").all_inner_texts()
        differences = [claim for claim in claims if claim not in expected]
        assert len(claims) == 6 and len(differences) == 1
        page.screenshot(path=out / f"{tag}-unique-counter.png")
        page.locator("[data-a=report]").click()
        assert page.locator("#desk").evaluate("d => d.scrollHeight - d.clientHeight") <= 1
        page.get_by_role("button", name=differences[0], exact=True).click()
        expect(page.locator(".stamp")).to_have_text("Nailed")
        assert game_state(page)["q"][0]["done"]["act"] == "nailed"
        assert not errors, errors
        page.close()
        print(f"{tag} passed the register, resume, ledger, night sale and six-power forgery checks.")
    browser.close()
