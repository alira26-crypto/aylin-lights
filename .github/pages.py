"""Used by the Pages job: put the newest lights, prices and texts from the Sheet into the pages.

Without this a light added in /admin would show in the shop, but Google would not find a page for it.
If the Sheet does not answer, or answers with nothing, every page stays as it is.
"""
import json
import re
import shutil
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import seo  # noqa: E402

root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
home = (root / "index.html").read_text(encoding="utf-8")
base = re.search(r'<link rel="canonical" href="(https?://[^"]+/)">', home)[1]
sheet = re.search(r'window\.SHEET="([^"]+)"', home)[1]
try:
    req = urllib.request.Request(sheet, data=json.dumps(dict(fn="shop", args=[])).encode(), headers={"Content-Type": "text/plain"})
    d = json.load(urllib.request.urlopen(req, timeout=90))["ok"]
    assert d["products"] and d["categories"] and d["settings"]["seoTitle"]
except Exception as e:
    print("The Sheet did not give the lights, so nothing is changed:", e)
    sys.exit()
ok = lambda x: re.fullmatch(r"[\w-]{1,120}", x["id"])
d["categories"] = [c for c in d["categories"] if ok(c)]
d["products"] = [p for p in d["products"] if ok(p) and any(c["id"] == p["cat"] for c in d["categories"])]
site = seo.Site(d, base, seo.load(root / "static"), slash=True)


def put(path, text):
    f = root / path
    if not f.exists() or f.read_text(encoding="utf-8") != text:
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(text, encoding="utf-8")
        print("changed", path)


def part(html, pattern, new):
    html, n = re.subn(pattern, lambda _: new, html, count=1, flags=re.S)
    assert n == 1, pattern
    return html


def fresh(html):
    return part(html, r"window\.DATA=.*?</script>", f"window.DATA={seo.js(d)}</script>")


home, made = fresh(home), set()
used = {p["cat"] for p in d["products"]}
for x, index in [(x, True) for x in site.pages()] + [(site.sale(), any(p["disc"] for p in d["products"]))] + [(site.category(c), False) for c in d["categories"] if c["id"] not in used]:
    f = f"{x['path']}/index.html".lstrip("/")
    made.add(f)
    put(f, part(part(home, r"<!--seo-->.*?<!--/seo-->", site.head(x, index)), r"<!--first-->.*?<!--/first-->", site.first(x)))
for f in root.rglob("*.html"):
    path = f.relative_to(root).as_posix()
    if path in made or path.startswith("google") or re.match(r"catalog/.+/index|designs/", path):  # the notebooks and design pages hold no lights or prices from the shop
        continue
    if re.match(r"[cp]/", path):  # a light or category that is gone
        shutil.rmtree(f.parent)
        print("removed", path)
    else:
        put(path, fresh(f.read_text(encoding="utf-8")))
put("sitemap.xml", site.sitemap())
