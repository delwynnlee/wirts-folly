"""Plays a full week through the UI at each screen size, with screenshots of each screen."""
import argparse, json, os, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get("CHROME") or None  # set CHROME=/path/to/chrome to use a system browser
ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument("--out", default=os.path.join(ROOT, "shots"), help="folder for screenshots")
ap.add_argument("--sizes", default="390x844:phone,1280x860:laptop", help="comma list of WIDTHxHEIGHT:name")
ap.add_argument("--quick", action="store_true", help="stop after the first seller")
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
page_path, out, sizes = os.path.join(ROOT, "index.html"), A.out, A.sizes.split(",")
full = not A.quick
errors = []


def vis(pg, sel):
    return pg.locator(sel + ":visible")


def click(pg, sel, n=0, wait=120):
    loc = vis(pg, sel)
    loc.nth(n).click()
    pg.wait_for_timeout(wait)


def desk_fit(pg):
    return pg.evaluate("(()=>{const d=document.querySelector('#desk');return d.scrollHeight+'/'+d.clientHeight})()")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for spec in sizes:
        dims, tag = spec.split(":")
        w, h = map(int, dims.split("x"))
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        pg.on("pageerror", lambda e, tag=tag: errors.append(f"{tag}: {e}"))
        pg.on("console", lambda m, tag=tag: errors.append(f"{tag} console: {m.text}") if m.type == "error" and "fonts" not in m.text else None)
        pg.goto("file://" + page_path)
        pg.evaluate("localStorage.clear()")
        pg.reload()
        pg.wait_for_timeout(1600)
        pg.screenshot(path=f"{out}/{tag}-0-title.png")
        click(pg, "[data-a=continue]", wait=2300)
        pg.screenshot(path=f"{out}/{tag}-1-morning.png")
        click(pg, "[data-a=open]", wait=900)
        pg.screenshot(path=f"{out}/{tag}-2-counter.png")
        print(tag, "counter desk scroll/client:", desk_fit(pg))
        click(pg, "[data-a=look]", wait=150)
        pg.screenshot(path=f"{out}/{tag}-2b-look.png")
        if pg.locator(".relic-record:visible").count():
            click(pg, ".xbtn")
        click(pg, "[data-a=report]", wait=200)
        pg.screenshot(path=f"{out}/{tag}-3-pick.png")
        click(pg, "[data-a=pick]", wait=450)
        pg.screenshot(path=f"{out}/{tag}-4-stamped.png")
        pg.wait_for_timeout(700)
        print(tag, "stamped desk scroll/client:", desk_fit(pg))
        if not full:
            pg.close()
            continue
        click(pg, "[data-a=book]", wait=600)
        pg.screenshot(path=f"{out}/{tag}-7-book.png")
        click(pg, ".xbtn", wait=200)
        shots = {"shelf": False, "crier": False, "nib": False, "haggle": False}
        for step in range(600):
            if vis(pg, ".err").count():
                for sel in ["[data-a=nodeal]", "[data-a=cancel]", "[data-a=refuse]"]:
                    if vis(pg, sel).count():
                        click(pg, sel)
                        break
                continue
            if vis(pg, "[data-a=next]").count():
                click(pg, "[data-a=next]", wait=150)
                continue
            if vis(pg, "[data-a=pick]").count():
                n = vis(pg, "[data-a=pick]").count()
                click(pg, "[data-a=pick]", n=step % n)
                continue
            if vis(pg, "[data-a=deal]").count():
                click(pg, "[data-a=deal]")
                continue
            if vis(pg, "[data-a=offer]").count():
                if not shots["haggle"]:
                    pg.screenshot(path=f"{out}/{tag}-3b-haggle.png")
                    shots["haggle"] = True
                click(pg, "[data-a=offer]")
                continue
            if vis(pg, "[data-a=buy]").count():
                click(pg, ["[data-a=report]", "[data-a=counter]", "[data-a=refuse]", "[data-a=buy]"][step % 4])
                continue
            if vis(pg, "[data-a=settle]").count():
                if vis(pg, "[data-a=route][data-r=back]").count():
                    click(pg, "[data-a=route][data-r=back]")
                    if not shots["nib"]:
                        pg.wait_for_timeout(2000)
                        pg.screenshot(path=f"{out}/{tag}-5n-nib.png")
                        shots["nib"] = True
                if not shots["shelf"]:
                    pg.wait_for_timeout(2000)
                    pg.screenshot(path=f"{out}/{tag}-5a-shelf.png")
                    shots["shelf"] = True
                click(pg, "[data-a=settle]", wait=300)
                if not shots["crier"]:
                    pg.wait_for_timeout(500)
                    pg.screenshot(path=f"{out}/{tag}-5-crier.png")
                    shots["crier"] = True
                continue
            if vis(pg, "[data-a=morning]").count():
                click(pg, "[data-a=morning]")
                continue
            if vis(pg, "[data-a=open]").count():
                click(pg, "[data-a=open]")
                continue
            if vis(pg, "[data-a=end]").count():
                click(pg, "[data-a=end]", wait=900)
                continue
            break
        pg.screenshot(path=f"{out}/{tag}-6-end.png")
        print(tag, "ended on:", pg.inner_text("#ov h2") if pg.locator("#ov h2").count() else "?", "| scrollWidth", pg.evaluate("document.documentElement.scrollWidth"), "vs", w,
              "| broken images:", pg.evaluate("[...document.images].filter(i=>!i.naturalWidth).length"), "| steps", step)
        pg.close()
    b.close()
print("errors:", errors or "none")
