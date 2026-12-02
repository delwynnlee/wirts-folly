"""Plays the whole tutorial like a player, probes wrong moves, and checks the real save survives."""
import argparse, json, os, subprocess, sys
from playwright.sync_api import sync_playwright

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


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for spec in sizes:
        dims, tag = spec.split(":")
        w, h = map(int, dims.split("x"))
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.on("pageerror", lambda e, tag=tag: errors.append(f"{tag}: {e}"))
        pg.on("console", lambda m, tag=tag: errors.append(f"{tag} console: {m.text}") if m.type == "error" and "fonts" not in m.text else None)
        # first visit: no save, tutorial not done -> Learn the trade is the main button
        pg.goto("file://" + page_path)
        pg.evaluate("localStorage.clear()")
        pg.reload()
        pg.wait_for_timeout(1400)
        if not vis(pg, ".btn.gold[data-a=tlearn]").count():
            fails.append(f"{tag}: Learn the trade is not the main button on a first visit")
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
        vis(pg, "[data-a=tlearn]").click()
        pg.wait_for_timeout(2300)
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
                pg.wait_for_timeout(650)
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
            pg.wait_for_timeout(160)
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
        if not vis(pg, "[data-a=open]").count():
            fails.append(f"{tag}: after the tutorial the Day 3 notice is not showing")
        print(tag, "steps seen", len(seen), "max step", max(seen), "| probes", probes, "| scrollWidth", pg.evaluate("document.documentElement.scrollWidth"))
        # skip from the middle returns to the title with the save intact
        if not vis(pg, "[data-a=open]").count():
            pg.close()
            continue
        vis(pg, "[data-a=open]").click(); pg.wait_for_timeout(200)
        vis(pg, "[data-a=book]").click(); pg.wait_for_timeout(300)
        vis(pg, "[data-a=tlearn]").click(); pg.wait_for_timeout(2200)
        vis(pg, "#coach [data-a=tnext]").click(); pg.wait_for_timeout(200)
        vis(pg, "[data-a=tskip]").click(); pg.wait_for_timeout(600)
        if not vis(pg, ".titlecard").count() or "Continue Day 3" not in vis(pg, ".titlecard").inner_text():
            fails.append(f"{tag}: skipping did not return to the title with Continue Day 3")
        pg.close()
    b.close()
print("errors:", errors or "none")
print("fails:", fails or "none")
if errors or fails:
    sys.exit(1)
