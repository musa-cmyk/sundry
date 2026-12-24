"""Mencetak tangkapan layar yang dikecilkan ke log Actions, supaya bisa dilihat tanpa mengunduh artefak."""
import base64, glob, io, os, subprocess, sys
from PIL import Image

D = sys.argv[1]
subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"{D}/buka.mp4", "-vf", "fps=6,scale=270:-2", f"{D}/0-buka-%02d.png"])
for f in sorted(glob.glob(f"{D}/*.png")):
    n = os.path.basename(f)
    if n.startswith("hasil-"): continue
    try: im = Image.open(f).convert("RGB")
    except Exception as e: print("rusak", n, e); continue
    im.thumbnail((440, 980)); b = io.BytesIO(); im.save(b, "WEBP", quality=60)
    t = base64.b64encode(b.getvalue()).decode()
    for i in range(0, len(t), 3000): print(f"IMG|{n}|{i//3000}|{t[i:i+3000]}")
