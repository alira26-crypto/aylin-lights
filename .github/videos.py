"""Used by the Videos job: find the videos of the shop that are not in media/ yet, and copy them here."""
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent
media = root / "media"
sheet = re.search(r'window\.SHEET="(https://script\.google\.com/macros/s/[\w-]+/exec)"', (root / "index.html").read_text(encoding="utf-8"))
if not sheet:
    sys.exit("This site has no Sheet.")
req = urllib.request.Request(sheet[1], data=json.dumps(dict(fn="shop", args=[])).encode(), headers={"Content-Type": "text/plain"})
shop = json.load(urllib.request.urlopen(req, timeout=90))["ok"]
links = [m.get("url") for p in shop["products"] + (shop["settings"].get("home") or []) for m in p.get("media", []) if m.get("type") == "video"] + [r.get("video") for r in shop["reels"] + shop["slides"]]
ids = list(dict.fromkeys(m[1] for u in links if (m := re.fullmatch(r"https://drive\.google\.com/file/d/([\w-]{20,60})/view", u or ""))))
new = [i for i in ids if not (media / f"{i}.mp4").exists()]
print(len(ids), "videos from admin,", len(new), "new")
if sys.argv[1] == "find":
    with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as f:
        f.write(f"new={int(bool(new))}\n")
    sys.exit()
media.mkdir(exist_ok=True)
failed = 0
for i in new:
    with tempfile.TemporaryDirectory() as t:
        try:
            raw, out = Path(t, "raw"), Path(t, "out.mp4")
            with urllib.request.urlopen(f"https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t", timeout=180) as r:
                raw.write_bytes(r.read(60_000_000))
            ff = ["ffmpeg", "-y", "-loglevel", "error"]
            # 720 wide at most, H.264 and AAC: plays on every phone and starts at once. Sides must be even numbers.
            size = "scale='if(gt(iw,ih),min(1280,iw),min(720,iw))':-2,crop=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p"
            subprocess.run([*ff, "-i", raw, "-map", "0:v:0", "-map", "0:a:0?", "-vf", size, "-r", "30", "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-profile:v", "high", "-level", "4.0", "-c:a", "aac", "-b:a", "96k", "-ac", "2", "-map_metadata", "-1", "-movflags", "+faststart", out], check=True)
            subprocess.run([*ff, "-ss", "0.5", "-i", out, "-frames:v", "1", "-vf", "scale='min(540,iw)':-2", media / f"{i}.webp"], check=False)
            (media / f"{i}.mp4").write_bytes(out.read_bytes())
            print("copied", i, out.stat().st_size // 1024, "KB")
        except Exception as e:  # one bad file must not stop the others
            failed += 1
            print("could not copy", i, e)
sys.exit(1 if failed and failed == len(new) else 0)
