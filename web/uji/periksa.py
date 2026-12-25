"""Membuka kembali setiap berkas hasil semua.mjs untuk memastikan tidak rusak dan isinya sesuai."""
import glob, io, json, os, re, subprocess, sys, zipfile
from PIL import Image
import pikepdf

D = os.environ.get("HASIL", "/tmp/hasil")
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "berkas")
gagal = []

def probe(p):
    o = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", p], capture_output=True, text=True).stdout or "{}")
    # Dekode seluruh isi: berkas yang terpotong ketahuan di sini.
    e = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "null", "-"], capture_output=True, text=True).stderr
    s = o.get("streams", [])
    v = next((x for x in s if x["codec_type"] == "video"), {})
    a = next((x for x in s if x["codec_type"] == "audio"), {})
    return dict(durasi=round(float(o["format"].get("duration", 0)), 2), w=v.get("width"), h=v.get("height"), v=v.get("codec_name"), a=a.get("codec_name")), e.strip()

HARAP = {
    "pdf/merge-pdf": lambda i: i["hal"] == 12, "pdf/split-pdf": lambda i: i["hal"] == 3, "pdf/convert-to-pdf": lambda i: i["hal"] == 2,
    "pdf/protect-pdf": lambda i: i["kunci"], "pdf/compress-pdf": lambda i: i["hal"] == 6 and i["kb"] < 700 and "Halaman 1 & contoh <teks>" in i["teks"],
    "pdf/rotate-pdf": lambda i: i["hal"] == 6 and i["putar"] == 90, "pdf/form-pdf": lambda i: i["isian"] == 4,
    "image-generic/remove-background": lambda i: i["mode"] == "RGBA" and i["alfa"][0] == 0 and i["alfa"][1] == 255,
    "converters/convert-to-jpg": lambda i: i["fmt"] == "JPEG" and i["ukuran"] == (2000, 1500), "converters/convert-to-webp": lambda i: i["fmt"] == "WEBP",
    "png/convert-jgp-to-png": lambda i: i["fmt"] == "PNG", "png/compress-png": lambda i: i["ukuran"] == (400, 300), "image-generic/compress": lambda i: i["kb"] < 1363 and i["ukuran"][0] > 100,
    "video/trim": lambda i: i["w"] == 640 and i["a"] and 3.8 < i["durasi"] < 4.2, "image-generic/create-transparent": lambda i: i["alfa"][0] == 0,
    "image-generic/change-opacity": lambda i: i["fmt"] == "PNG" and i["alfa"][0] < 250,
    "video/merge-video": lambda i: 7.5 < i["durasi"] < 8.6, "video/loop": lambda i: i["durasi"] > 7, "video/rotate": lambda i: (i["w"], i["h"]) in [(360, 640), (640, 360)],
    "video/compress": lambda i: i["w"] == 480 and i["a"], "video/add-audio": lambda i: i["a"] and i["w"] == 640, "audio/extract-audio": lambda i: i["a"] and not i["v"],
    "audio/merge-audio": lambda i: 9.5 < i["durasi"] < 10.6, "audio/loop": lambda i: i["durasi"] > 9, "converters/video-to-gif": lambda i: i["fmt"] == "GIF" and i["bingkai"] > 5,
    "gif/images-to-gif": lambda i: i["bingkai"] in (2, 3) and i["ukuran"][0] == 800, "gif/change-speed": lambda i: i["bingkai"] > 5,
}
SANDI = "Rahasia123"
for p in sorted(glob.glob(D + "/*__[0-9]*.*")):
    n = os.path.basename(p)
    if n.startswith("GAGAL"): continue
    alat = n.rsplit("__", 1)[0].replace("__", "/")
    x = n.rsplit(".", 1)[-1].lower()
    i, salah = {"kb": os.path.getsize(p) // 1024}, ""
    try:
        if x in ("mp4", "mkv", "webm", "mov", "mp3", "wav", "aac", "m4a", "ogg"):
            d, salah = probe(p); i.update(d)
            if d["durasi"] <= 0: salah += " durasi nol"
        elif x in ("png", "jpg", "jpeg", "webp", "gif", "bmp"):
            im = Image.open(p); im.load()
            i.update(fmt=im.format, ukuran=im.size, mode=im.mode, bingkai=getattr(im, "n_frames", 1))
            if "A" in im.mode: i["alfa"] = im.getchannel("A").getextrema()
        elif x == "pdf":
            salah = "" if subprocess.run(["qpdf", "--check", "--password=" + SANDI, p], capture_output=True).returncode == 0 else "qpdf menolak"
            try:
                pikepdf.open(p); i["kunci"] = False
            except pikepdf.PasswordError: i["kunci"] = True
            with pikepdf.open(p, password=SANDI if i["kunci"] else "") as d:
                i.update(hal=len(d.pages), putar=int(d.pages[0].get("/Rotate", 0)), isian=len(d.Root.AcroForm.Fields) if "/AcroForm" in d.Root else 0)
            i["teks"] = subprocess.run(["pdftotext", "-upw", SANDI, p, "-"], capture_output=True, text=True).stdout[:200]
        elif x in ("zip", "epub"):
            z = zipfile.ZipFile(p)
            if z.testzip(): salah = "zip rusak"
            i["isi"] = len(z.namelist())
            if x == "epub":
                import xml.dom.minidom as m
                for f in z.namelist():
                    if f.endswith(("xhtml", "opf", "ncx")): m.parseString(z.read(f))
            for f in z.namelist():
                if f.endswith((".png", ".jpg", ".webp")): Image.open(io.BytesIO(z.read(f))).load()
        else:
            i["teks"] = open(p, encoding="utf8").read()[:60]
            if not i["teks"]: salah = "kosong"
        if alat in HARAP and not HARAP[alat](i): salah += " TIDAK SESUAI"
    except Exception as e:
        salah = repr(e)
    if salah: gagal.append(alat)
    if salah or x not in ("txt", "json", "csv", "xml", "yaml", "tsv"): print("SALAH" if salah else "ok   ", alat, {k: v for k, v in i.items() if k != "teks"}, salah)
# Jawaban alat hitung dan teks dibandingkan dengan yang seharusnya.
H = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "harapan.json"), encoding="utf8"))
L = {r["alat"]: r for r in json.load(open(os.path.join(D, "laporan.json"), encoding="utf8"))["laporan"]}
for alat, pola in H.items():
    if alat not in L: continue
    t = re.sub(r"[\u200b\ufeff]", "", L[alat].get("teks") or ""); t2 = re.sub(r"\n{2,}", "\n", t)
    benar = bool(re.search(pola, t) or re.search(pola, t2))
    print("ok   " if benar else "SALAH", alat, "" if benar else repr(t[:200]))
    if not benar: gagal.append(alat)
# Kalkulator rumus: angka hasil di layar dihitung ulang di sini dari angka masukannya.
pi = 3.141592653589793
RUMUS = {
    "number/generic-calc/ohms-law": lambda a: (a[2], a[0] / a[1]),
    "number/generic-calc/area-sphere": lambda a: (a[0], 4 * pi * a[1] ** 2),
    "number/generic-calc/volume-sphere": lambda a: (a[0], 4 / 3 * pi * a[1] ** 3),
    "number/generic-calc/cable-voltage-drop": lambda a: (a[4], 2 * a[0] * a[3] * 1e-9 / (a[1] * 1e-6) * a[2]),
    "number/generic-calc/slackline-tension": lambda a: (a[3], a[1] * (a[2] ** 2 + (a[0] / 2) ** 2) ** 0.5 / (2 * a[2])),
}
for alat, f in RUMUS.items():
    if alat not in L: continue
    a = L[alat].get("angka") or []
    try: dapat, harus = f([float(x) for x in a]); benar = abs(dapat - harus) <= abs(harus) * 1e-6
    except Exception as e: dapat, harus, benar = repr(e), a, False
    print("ok   " if benar else "SALAH", alat, dapat, harus)
    if not benar: gagal.append(alat)
print(f"\n{len(gagal)} hasil bermasalah", gagal)
sys.exit(bool(gagal))
