"""Late-week screens from generated saves: a Day 5 counter with a license, Nib's night, the Day 7 morning."""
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
errors = []
st5 = subprocess.run(["node", os.path.join(ROOT, "tests", "mkstate.js"), page_path, "5", "777"], capture_output=True, text=True, check=True).stdout
st7 = subprocess.run(["node", os.path.join(ROOT, "tests", "mkstate.js"), page_path, "7", "777"], capture_output=True, text=True, check=True).stdout


def vis(pg, sel):
    return pg.locator(sel + ":visible")


def click(pg, sel, n=0, wait=150):
    vis(pg, sel).nth(n).click()
    pg.wait_for_timeout(wait)


def load(pg, state):
    pg.goto("file://" + page_path)
    pg.evaluate("s=>localStorage.setItem('fence-demo-2',s)", state)
    pg.reload()
    pg.wait_for_timeout(1500)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for spec in sizes:
        dims, tag = spec.split(":")
        w, h = map(int, dims.split("x"))
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.on("pageerror", lambda e, tag=tag: errors.append(f"{tag}: {e}"))
        pg.on("console", lambda m, tag=tag: errors.append(f"{tag} console: {m.text}") if m.type == "error" and "fonts" not in m.text else None)
        load(pg, st5)
        pg.screenshot(path=f"{out}/{tag}-b0-continue.png")
        click(pg, "[data-a=continue]", wait=700)
        pg.screenshot(path=f"{out}/{tag}-b1-cine.png")
        pg.wait_for_timeout(1700)
        click(pg, "[data-a=open]", wait=900)
        pg.screenshot(path=f"{out}/{tag}-b2-day5.png")
        bought = 0
        for step in range(40):
            if vis(pg, ".err").count():
                click(pg, "[data-a=refuse]") if vis(pg, "[data-a=refuse]").count() else None
                continue
            if vis(pg, "[data-a=next]").count():
                click(pg, "[data-a=next]")
                continue
            if vis(pg, "[data-a=buy]").count():
                click(pg, "[data-a=buy]" if bought < 3 else "[data-a=refuse]")
                bought += 1
                continue
            break
        pg.wait_for_timeout(2100)
        pg.screenshot(path=f"{out}/{tag}-b3-shelf5.png")
        if vis(pg, "[data-a=route][data-r=back]").count():
            click(pg, "[data-a=route][data-r=back]", wait=300)
        pg.screenshot(path=f"{out}/{tag}-b4-nib.png")
        click(pg, "[data-a=settle]", wait=800)
        pg.screenshot(path=f"{out}/{tag}-b5-crier5.png")
        load(pg, st7)
        click(pg, "[data-a=continue]", wait=2400)
        pg.screenshot(path=f"{out}/{tag}-b6-day7.png")
        pg.close()
    b.close()
print("errors:", errors or "none")
