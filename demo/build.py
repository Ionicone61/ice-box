#!/usr/bin/env python3
"""Build the browser-only demo (GitHub Pages) from icebox/static + demo/.

    python3 demo/build.py [OUT_DIR]      # default: ./site

The real front end is copied unchanged except for: absolute "/x" paths become relative (Pages serves
the site under /ice-box/), demo.js is loaded first to answer /api/* in the browser, and the service
worker is not registered. Data comes from icebox/config.example.json and icebox/guides/*.json.
"""
import json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "icebox", "static")
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "site"))

shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns("sw.js", "kiosk.html"))
for f in ("demo.js", "demo-frame.html"):
    shutil.copy(os.path.join(ROOT, "demo", f), OUT)

cfg = json.load(open(os.path.join(ROOT, "icebox", "config.example.json")))
gdir = os.path.join(ROOT, "icebox", "guides")
guides = [json.load(open(os.path.join(gdir, n))) for n in sorted(os.listdir(gdir)) if n.endswith(".json")]
with open(os.path.join(OUT, "demo-data.js"), "w") as f:
    f.write("window.ICEBOX_DEMO_DATA = " + json.dumps({"config": cfg, "guides": guides}) + ";\n")

def rel(html):
    html = re.sub(r'(href|src)="/(?=[^/])', r'\1="', html)
    html = html.replace('href="/"', 'href="./"')
    return html

DEMO_TAGS = '<script src="demo-data.js"></script>\n<script src="demo.js"{}></script>\n'
for page, controls in (("index.html", True), ("print.html", False), ("ops.html", False)):
    p = os.path.join(OUT, page)
    html = rel(open(p).read())
    html = html.replace("<head>", "<head>\n" + DEMO_TAGS.format(' data-controls="1"' if controls else ""), 1)
    if page == "index.html":
        html = html.replace("<title>", '<meta name="description" content="Live demo of ICE BOX: an offline-first homelab '
                            'front end with Frosty the yeti. Fake data, runs in your browser.">\n<title>', 1)
    open(p, "w").write(html)

p = os.path.join(OUT, "app.js")
js = open(p).read()
js = js.replace('window.open("/print"', 'window.open("print.html"').replace('location.href = "/ops"', 'location.href = "ops.html"')
js = re.sub(r'navigator\.serviceWorker\.register\("/sw\.js"\)', "Promise.resolve()", js)
open(p, "w").write(js)
p = os.path.join(OUT, "manifest.json")
m = json.load(open(p))
m["start_url"] = "./"
for i in m.get("icons", []):
    i["src"] = i["src"].lstrip("/")
json.dump(m, open(p, "w"), indent=2)
open(os.path.join(OUT, ".nojekyll"), "w").close()

left = [f"{n}: {l.strip()[:80]}" for n in os.listdir(OUT) if n.endswith((".html", ".js"))
        for l in open(os.path.join(OUT, n)) if re.search(r'["\'`]/(?!/|api/)[a-z]', l)]
print(f"built {OUT}")
if left:
    print("absolute paths still present (check these):\n  " + "\n  ".join(left))
