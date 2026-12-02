"""Play the counter tutorial and four practice drills with a returning player’s saved week."""
import argparse, json, os, subprocess, sys
from playwright.sync_api import expect, sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get("CHROME") or None  # set CHROME=/path/to/chrome to use a system browser
ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument("--out", default=os.path.join(ROOT, "shots"), help="folder for screenshots")
ap.add_argument("--sizes", default="390x844:phone,1280x860:laptop", help="comma list of WIDTHxHEIGHT:name")
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
page_path, out, sizes = os.path.join(ROOT, "index.html"), A.out, A.sizes.split(",")
shots = {0: "intro", 2: "name", 5: "codex", 7: "appraisal", 12: "haggle", 18: "pick", 23: "streak", 34: "license", 38: "stolenpick", 44: "wear", 49: "repair", 52: "shelf", 54: "nib", 56: "crier", 57: "end"}
real = subprocess.run(["node", os.path.join(ROOT, "tests", "mkstate.js"), page_path, "3", "4242"], capture_output=True, text=True, check=True).stdout
errors, fails = [], []


def vis(pg, sel):
    return pg.locator(sel + ":visible")


def jsclick(pg, sel):
    pg.evaluate("s=>[...document.querySelectorAll(s)].find(e=>e.getClientRects().length).click()", sel)


def coach(pg):
    c = pg.locator("#coach")
    if c.is_hidden():
        return None
    return {k: c.get_attribute("data-" + k) for k in ("step", "wait", "at")}


TSEL = {"mark": '.tip [data-f="k"]', "slip": ".slip"}


def target(at):
    return TSEL.get(at, f'.tip [data-f="{at}"]')


def persistent_state(pg):
    campaign = json.loads(pg.evaluate("localStorage.getItem('fence-demo-2')"))
    # Opening menus updates presentation flags. Compare every part of the trading week.
    for field in ("ui", "anim", "cine", "fx", "shake", "bub", "copied", "sure", "charterSealed"):
        campaign.pop(field, None)
    return {
        "campaign": campaign,
        "auction": pg.evaluate("localStorage.getItem('wirt-midnight-auction-1')"),
        "chronicle": pg.evaluate("localStorage.getItem('wirts-folly-chronicle-1')"),
    }


def open_school(pg):
    vis(pg, "[data-a=tlearn]").click()
    expect(vis(pg, "[data-a=lesson]")).to_have_count(5)


def enter_lesson(pg, lesson):
    vis(pg, f"[data-a=lesson][data-k={lesson}]").click()


def move(pg, command, value=None):
    selector = f'[data-a=drill][data-do="{command}"]'
    if value is not None:
        selector += f'[data-value="{value}"]'
    vis(pg, selector).click()


def play_auction_drill(pg):
    for command in ("bid", "test", "bid"):
        move(pg, command)
    expect(vis(pg, ".drill-result")).to_contain_text("+25g")
    move(pg, "next")
    for lot in range(2, 6):
        expect(vis(pg, ".drill-card")).to_contain_text(f"Lot {lot} of 5")
        move(pg, "pass")
        move(pg, "next")
    expect(vis(pg, ".drill-card")).to_contain_text("325g")
    move(pg, "finish")


def practice_drills(pg, before, out, tag):
    def finish(lesson):
        expect(vis(pg, ".training-finish")).to_be_visible()
        pg.screenshot(path=f"{out}/{tag}-drill-{lesson}.png")
        vis(pg, "[data-a=lessons]").last.click()
        expect(vis(pg, "[data-a=lesson]")).to_have_count(5)
        expect(vis(pg, f"[data-a=lesson][data-k={lesson}] [aria-label=Completed]")).to_be_visible()
        assert persistent_state(pg) == before, f"{tag}: {lesson} changed the real game"

    enter_lesson(pg, "bench")
    move(pg, "read-name")
    move(pg, "gauge")
    expect(vis(pg, "[role=status]")).to_contain_text("witchlight")
    for command in ("flame", "clear", "read-ledger", "seal", "fault", "report", "power"):
        move(pg, command)
    expect(vis(pg, "[role=status]")).to_contain_text("copied mark")
    move(pg, "mark")
    expect(vis(pg, ".drill-result")).to_contain_text("30g")
    finish("bench")

    enter_lesson(pg, "campaign")
    for command in ("inn", "report", "ship", "witness", "cain"):
        move(pg, command)
    expect(vis(pg, ".drill-result")).to_contain_text("evidence")
    finish("campaign")

    enter_lesson(pg, "chronicle")
    move(pg, "terms", "nightmare")
    move(pg, "balance", "220")
    expect(vis(pg, ".drill-note")).to_contain_text("upkeep")
    move(pg, "balance", "75")
    for page in ("weeks", "relics", "seals"):
        move(pg, "file", page)
    finish("chronicle")

    enter_lesson(pg, "auction")
    play_auction_drill(pg)
    finish("auction")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for spec in sizes:
        dims, tag = spec.split(":")
        w, h = map(int, dims.split("x"))
        pg = b.new_page(viewport={"width": w, "height": h}, reduced_motion="reduce")
        pg.on("pageerror", lambda e, tag=tag: errors.append(f"{tag}: {e}"))
        pg.on("console", lambda m, tag=tag: errors.append(f"{tag} console: {m.text}") if m.type == "error" and "fonts" not in m.text else None)
        # First visit exposes both the campaign and the school.
        pg.goto(os.environ.get("GAME_URL", "file://" + page_path))
        pg.evaluate("localStorage.clear()")
        pg.reload()
        pg.wait_for_timeout(1400)
        expect(vis(pg, "[data-a=tlearn]")).to_be_visible()
        expect(vis(pg, "[data-a=continue]")).to_contain_text("Begin campaign")
        pg.screenshot(path=f"{out}/{tag}-t00-title.png")
        # Title controls work before opening the stall and remember the sound setting.
        pg.get_by_role("heading", name="Wirt’s Folly").wait_for()
        sound = pg.get_by_role("button", name="Game sound")
        sound.click()
        pg.reload()
        if sound.get_attribute("aria-pressed") != "false":
            fails.append(f"{tag}: sound setting was lost on reload")
        vis(pg, ".title-foot [data-a=book]").click()
        pg.get_by_role("tab", name="Codex").click()
        pg.get_by_role("heading", name="Cain’s Codex").wait_for()
        pg.keyboard.press("Escape")
        if not vis(pg, ".title-foot [data-a=book]").evaluate("el => document.activeElement === el"):
            fails.append(f"{tag}: closing the book did not restore keyboard focus")
        pg.keyboard.press("b")
        pg.get_by_role("dialog", name="The book").wait_for()
        pg.keyboard.press("Escape")
        # now a returning player with a Day 3 save
        pg.evaluate("s=>localStorage.setItem('fence-demo-2',s)", real)
        pg.reload()
        pg.wait_for_timeout(1200)
        # Reserve a real auction lot and remember its paid loupe before entering practice.
        vis(pg, "[data-a=auction]").click()
        vis(pg, "[data-a=auction-test]").click()
        vis(pg, "[data-a=auction-close]").click()
        before = persistent_state(pg)
        assert before["auction"] and before["chronicle"]
        open_school(pg)
        enter_lesson(pg, "auction")
        move(pg, "bid")
        vis(pg, "[data-a=training-close]").click()
        expect(vis(pg, ".titlecard [data-a=continue]")).to_contain_text("Day 3")
        assert persistent_state(pg) == before, f"{tag}: abandoning a drill changed a live save"
        open_school(pg)
        expect(vis(pg, "[data-a=lesson] [aria-label=Completed]")).to_have_count(0)
        pg.screenshot(path=f"{out}/{tag}-school.png")
        practice_drills(pg, before, out, tag)
        enter_lesson(pg, "counter")
        pg.wait_for_timeout(300)
        pg.get_by_role("img", name="Wirt", exact=True).wait_for()
        if vis(pg, "#coach .chead b").inner_text() != "Wirt":
            fails.append(f"{tag}: the practice day has the wrong shopkeeper")
        probes = {"look": False, "pick": False, "refuse": False}
        seen = set()
        for i in range(140):
            st = coach(pg)
            if not st:
                fails.append(f"{tag}: coach vanished at loop {i}")
                break
            step, wait, at = int(st["step"]), st["wait"], st["at"]
            if step in shots and step not in seen:
                pg.wait_for_timeout(80)
                pg.screenshot(path=f"{out}/{tag}-t{step:02d}-{shots[step]}.png")
            seen.add(step)
            # wrong-move probes
            if wait == "look" and not probes["look"]:
                jsclick(pg, "[data-a=buy]"); pg.wait_for_timeout(120)
                s2 = coach(pg)
                if int(s2["step"]) != step or not vis(pg, ".chint").count():
                    fails.append(f"{tag}: buying during a look step was not blocked")
                probes["look"] = True
            if wait == "pick" and not probes["pick"]:
                jsclick(pg, '.tip [data-f="b"]'); pg.wait_for_timeout(120)
                s2 = coach(pg)
                if int(s2["step"]) != step or not vis(pg, ".chint").count() or not vis(pg, "[data-a=pick]").count():
                    fails.append(f"{tag}: a wrong pick was not caught")
                pg.screenshot(path=f"{out}/{tag}-t{step:02d}-wrongpick.png")
                probes["pick"] = True
            if wait == "refuse" and not probes["refuse"]:
                jsclick(pg, "[data-a=report]"); pg.wait_for_timeout(120)
                hint = vis(pg, ".chint").inner_text() if vis(pg, ".chint").count() else ""
                if "isn't a crime" not in hint:
                    fails.append(f"{tag}: reporting the lapsed license gave hint {hint!r}")
                probes["refuse"] = True
            # do the expected move
            if wait == "tnext":
                tray_free = vis(pg, "[data-a=next]").count() and pg.evaluate("""(()=>{const b=[...document.querySelectorAll('[data-a=next]')].find(e=>e.getClientRects().length);if(!b)return false;const r=b.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!e&&b.contains(e)})()""")
                if tray_free and step % 2:
                    vis(pg, "[data-a=next]").click()      # the tray's own Next seller works too
                else:
                    vis(pg, "#coach [data-a=tnext]").click()
            elif wait == "end":
                pg.wait_for_timeout(600)
                pg.screenshot(path=f"{out}/{tag}-t{step:02d}-end.png")
                label = vis(pg, "#coach [data-a=tbegin]").inner_text()
                if "Continue Day 3" not in label:
                    fails.append(f"{tag}: end button says {label!r}, expected Continue Day 3")
                vis(pg, "#coach [data-a=tbegin]").click()
                break
            elif wait in ("look", "pick"):
                vis(pg, target(at)).first.click()
            elif wait == "offer":
                vis(pg, "[data-a=offer]").click()
            elif wait == "deal,nodeal":
                vis(pg, "[data-a=deal]").click()
            else:
                vis(pg, f"[data-a={wait}]").click()
            pg.wait_for_timeout(40)
            s2 = coach(pg)
            if s2 and int(s2["step"]) == step:
                fails.append(f"{tag}: step {step} ({wait} at {at}) did not advance")
                break
        pg.wait_for_timeout(2300)
        pg.screenshot(path=f"{out}/{tag}-t99-after.png")
        saved = json.loads(pg.evaluate("localStorage.getItem('fence-demo-2')"))
        if saved.get("tut") or saved["day"] != 3:
            fails.append(f"{tag}: real save changed: day {saved['day']} tut {saved.get('tut')}")
        if pg.evaluate("localStorage.getItem('fence-tut')") != "1":
            fails.append(f"{tag}: tutorial completion flag not set")
        expect(vis(pg, "[data-a=vow]")).to_have_count(2)
        assert persistent_state(pg) == before, f"{tag}: practice changed the real week, auction or Chronicle"
        print(tag, "steps seen", len(seen), "max step", max(seen), "| probes", probes, "| scrollWidth", pg.evaluate("document.documentElement.scrollWidth"))
        # skip from the middle returns to the title with the save intact
        vis(pg, "[data-a=vow]").last.click()
        vis(pg, "[data-a=open]").click()
        progressed = persistent_state(pg)
        vis(pg, "[data-a=book]").click(); pg.wait_for_timeout(300)
        open_school(pg)
        enter_lesson(pg, "counter")
        vis(pg, "#coach [data-a=tnext]").click(); pg.wait_for_timeout(200)
        vis(pg, "[data-a=tskip]").click(); pg.wait_for_timeout(600)
        expect(vis(pg, ".titlecard [data-a=continue]")).to_contain_text("Day 3")
        assert persistent_state(pg) == progressed, f"{tag}: skipping changed the real game"
        pg.reload()
        open_school(pg)
        expect(vis(pg, "[data-a=lesson] [aria-label=Completed]")).to_have_count(5)
        pg.close()
    b.close()
print("errors:", errors or "none")
print("fails:", fails or "none")
if errors or fails:
    sys.exit(1)
