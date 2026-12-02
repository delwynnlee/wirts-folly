"""Checks the desk never needs scrolling, across 66 sellers and both counter states."""
import argparse, json, os, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get("CHROME") or None  # set CHROME=/path/to/chrome to use a system browser
ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument("--out", default=os.path.join(ROOT, "shots"), help="folder for screenshots")
ap.add_argument("--sizes", default="390x844:phone,375x667:se,360x800:android,1280x860:laptop,1280x720:laptop720,820x1180:tablet", help="comma list of WIDTHxHEIGHT:name")
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
page_path, out, sizes = os.path.join(ROOT, "index.html"), A.out, A.sizes.split(",")
states = []
for seed in [11, 222, 3333]:
    for day in [1, 3, 5, 7]:
        states.append(subprocess.run(["node", os.path.join(ROOT, "tests", "mkstate.js"), page_path, str(day), str(seed)], capture_output=True, text=True, check=True).stdout)

over = "(()=>{const d=document.querySelector('#desk');return d.scrollHeight-d.clientHeight})()"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for spec in sizes:
        dims, tag = spec.split(":")
        w, h = map(int, dims.split("x"))
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.add_init_script("matchMedia=(q=>()=>({matches:true,addListener(){},removeListener(){}}))()")
        worst = {"fresh": (0, ""), "done": (0, "")}
        n = 0
        for st in states:
            pg.goto("file://" + page_path)
            pg.evaluate("s=>localStorage.setItem('fence-demo-2',s)", st)
            pg.reload()
            pg.wait_for_timeout(250)
            pg.locator("[data-a=continue]:visible").click()
            pg.locator("[data-a=open]:visible").click()
            pg.wait_for_timeout(100)
            for k in range(8):
                if not pg.locator("[data-a=refuse]:visible").count():
                    break
                o = pg.evaluate(over)
                nm = pg.inner_text(".nm")
                if o > worst["fresh"][0]: worst["fresh"] = (o, nm)
                pg.locator("[data-a=refuse]:visible").click()
                pg.wait_for_timeout(30)
                o = pg.evaluate(over)
                if o > worst["done"][0]: worst["done"] = (o, nm)
                n += 1
                pg.locator("[data-a=next]:visible").click()
                pg.wait_for_timeout(30)
        print(tag, f"sellers {n}", "worst overflow px:", worst)
        pg.close()
    b.close()
