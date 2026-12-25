#!/usr/bin/env python3
"""Uji Olahin di emulator, dalam mode pesawat: pembuka, pilih berkas, simpan, bagikan, terima kiriman,
tema, bahasa, putar layar, tombol kembali, alat berat, alat baru, sidik berkas 500 MB, dan pembaruan dari versi lama. Pesan commit berisi [besar] hanya menjalankan uji 500 MB. Pakai: alur.py <folder-apk> <folder-hasil>"""
import base64, json, os, re, subprocess, sys, time, urllib.request
import websocket
from PIL import Image

APKDIR, OUT = sys.argv[1], sys.argv[2]
PKG = "com.musacmyk.sundry"
BERKAS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../web/uji/berkas")
os.makedirs(OUT, exist_ok=True)
gagal = []

def adb(*a, timeout=180):
    return subprocess.run(["adb", *a], capture_output=True, text=True, timeout=timeout, errors="replace").stdout
def shell(c, **k): return adb("shell", c, **k)
def foto(n):
    with open(f"{OUT}/{n}.png", "wb") as f: subprocess.run(["adb", "exec-out", "screencap", "-p"], stdout=f)
def rapikan():
    """Emulator yang baru menyala sering memunculkan "Pixel Launcher isn't responding" di atas aplikasi."""
    for _ in range(4):
        shell("uiautomator dump /sdcard/u.xml"); x = adb("exec-out", "cat", "/sdcard/u.xml")
        m = re.search(r'text="Wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x)
        if "responding" not in x or not m: return x
        shell(f"input tap {(int(m[1]) + int(m[3])) // 2} {(int(m[2]) + int(m[4])) // 2}"); time.sleep(2)
    return x
def ui():
    return rapikan()
def cari(teks, persis=False):
    p = re.escape(teks) if persis else r'[^"]*' + re.escape(teks) + r'[^"]*'
    m = re.search(r'(?:text|content-desc)="' + p + r'"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', ui())
    return m and ((int(m[1]) + int(m[3])) // 2, (int(m[2]) + int(m[4])) // 2)
def tunggu(teks, detik=30, **k):
    habis = time.time() + detik
    while time.time() < habis:
        p = cari(teks, **k)
        if p: return p
        time.sleep(1)
def ketuk(teks, detik=30, **k):
    p = tunggu(teks, detik, **k)
    if p: shell(f"input tap {p[0]} {p[1]}")
    return bool(p)
def cek(nama, ok, info=""):
    print(("LULUS " if ok else "GAGAL ") + nama, str(info)[:300], flush=True)
    if not ok: gagal.append(nama); foto("GAGAL-" + re.sub(r"\W+", "-", nama))
def atas(): return shell("dumpsys activity activities | grep -m1 -E 'topResumedActivity|ResumedActivity'").strip()
def pilih_app(): return any(x in atas() for x in ("Chooser", "intentresolver", "Resolver"))
def unduhan(): return shell("ls /sdcard/Download/Olahin 2>/dev/null").split("\n")

class Halaman:
    """Bicara dengan halaman di dalam WebView (hanya build uji yang mengizinkannya)."""
    def __init__(s):
        pid = shell(f"pidof {PKG}").strip()
        adb("forward", "tcp:9333", f"localabstract:webview_devtools_remote_{pid}")
        for _ in range(20):
            try:
                h = [t for t in json.load(urllib.request.urlopen("http://127.0.0.1:9333/json", timeout=5)) if t["type"] == "page"]
                if h: break
            except Exception: pass
            time.sleep(1)
        s.ws = websocket.create_connection(h[0]["webSocketDebuggerUrl"], suppress_origin=True, timeout=400); s.n = 0; s.log = []
        for d in ('Runtime.enable', 'Log.enable'): s.n += 1; s.ws.send(json.dumps({'id': s.n, 'method': d}))
    def js(s, kode):
        s.n += 1
        s.ws.send(json.dumps({"id": s.n, "method": "Runtime.evaluate", "params": {"expression": kode, "awaitPromise": True, "returnByValue": True, "userGesture": True}}))
        while True:
            r = json.loads(s.ws.recv()); m = r.get("method", ""); q = r.get("params", {})
            if m == "Runtime.consoleAPICalled" and q["type"] in ("error", "warning"): s.log.append(" ".join(str(a.get("description", a.get("value"))) for a in q["args"])[:500])
            if m == "Runtime.exceptionThrown": s.log.append("PENGECUALIAN " + str(q["exceptionDetails"].get("exception", {}).get("description", q["exceptionDetails"].get("text")))[:500])
            if m == "Log.entryAdded": s.log.append(q["entry"]["text"][:300] + " " + str(q["entry"].get("url")))
            if r.get("id") == s.n:
                r = r.get("result", {})
                if "exceptionDetails" in r: return "GALAT " + str(r["exceptionDetails"].get("exception", {}).get("description"))[:300]
                return r.get("result", {}).get("value")
    def tunggu(s, kode, detik=30):
        habis = time.time() + detik
        while time.time() < habis:
            v = s.js(kode)
            if v and not str(v).startswith("GALAT"): return v
            time.sleep(1)
    def buka(s, jalur):
        s.js("history.pushState({}, '', '/'); dispatchEvent(new PopStateEvent('popstate', {state: {}}))"); s.tunggu("!document.querySelector('#tool')", 10)
        s.js(f"history.pushState({{}}, '', '/{jalur}'); dispatchEvent(new PopStateEvent('popstate', {{state: {{}}}}))")
        return s.tunggu(f"location.pathname === '/{jalur}' && !!document.querySelector('#tool')", 20)
    def isi(s, *berkas):
        """Memberi berkas ke alat, seolah-olah dipilih pengguna."""
        s.js("window.__b = []")
        for f in berkas:
            d = base64.b64encode(open(os.path.join(BERKAS, f), "rb").read()).decode()
            s.js("window.__p = ''")
            for i in range(0, len(d), 500_000): s.js(f"window.__p += '{d[i:i+500000]}'; 0")
            j = {"jpg": "image/jpeg", "png": "image/png", "pdf": "application/pdf", "mp4": "video/mp4", "mp3": "audio/mpeg"}[f.rsplit(".", 1)[1]]
            s.js(f"window.__b.push(new File([Uint8Array.from(atob(window.__p), c => c.charCodeAt(0))], '{f}', {{type: '{j}'}})); 0")
        return s.js("""(() => { const m = [...document.querySelectorAll('input[data-masukan]:not([data-masukan=teks])')];
          const beri = (e, b) => { const d = new DataTransfer(); b.forEach(x => d.items.add(x)); e.files = d.files; e.dispatchEvent(new Event('change', {bubbles: true})); };
          if (m.length === 1) beri(m[0], window.__b); else m.forEach((e, i) => beri(e, [window.__b[i]])); return m.length; })()""")
    def proses(s, detik=240):
        time.sleep(2)
        if s.js("!!document.querySelector('#proses')"):
            s.tunggu("!document.querySelector('#proses').disabled", 15); s.js("document.querySelector('#proses').click()"); time.sleep(1)
        return s.tunggu("""!document.querySelector('#hasil [role=status]:not([data-benar])') && ([...document.querySelectorAll('[data-ada-hasil]')].some(x => x.dataset.adaHasil === 'true')
          || [...document.querySelectorAll('[data-testid=text-result]')].some(x => x.value))""", detik)
    def simpan(s):
        lama = set(unduhan())
        s.js("document.querySelector('#simpan').click()")
        for _ in range(40):
            baru = [f for f in unduhan() if f and f not in lama and not f.startswith(".pending")]
            if baru: time.sleep(1); adb("pull", f"/sdcard/Download/Olahin/{baru[0]}", f"{OUT}/hasil-{baru[0]}"); return baru[0]
            time.sleep(1)

def mulai(tunggu_siap=True):
    shell(f"am start -W -n {PKG}/.MainActivity"); time.sleep(4)
    h = Halaman()
    if tunggu_siap: h.tunggu("!!document.querySelector('#root')?.innerText", 40)
    time.sleep(2)
    return h
def tutup(): shell(f"am force-stop {PKG}"); time.sleep(2)

def sidik_besar(h):
    """Berkas 500 MB dipilih lewat pemilih Android. Aplikasi harus tetap menjawab, tidak ditutup, dan sidiknya benar."""
    F = "/sdcard/Download/besar-uji.bin"
    shell(f"dd if=/dev/urandom of={F} bs=1048576 count=500", timeout=400); benar = shell(f"sha256sum {F}", timeout=400).split()[0]
    h.buka("keamanan/sidik"); time.sleep(1); pid = shell(f"pidof {PKG}").strip()
    ketuk("Pilih berkas"); time.sleep(5)
    if not cari("besar-uji.bin", persis=True): ketuk("Show roots", 5); time.sleep(1); ketuk("Downloads", 8); time.sleep(3)
    foto("9d-pemilih"); ketemu = ketuk("besar-uji.bin", 15, persis=True); t0 = time.time(); time.sleep(3)
    cek("berkas besar terpilih", ketemu and PKG in atas(), atas()[-90:])
    foto("9d-sidik-mulai"); ok = False; diam = 0
    h.ws.settimeout(15)
    while time.time() - t0 < 420 and not ok:
        a = time.time()
        try: v = h.js("document.querySelector('#tool')?.innerText || ''")
        except Exception as e:  # sambungan lama tidak dipakai lagi setelah lewat waktu
            v = None; print("catatan: halaman tidak menjawab", type(e).__name__, f"{a - t0:.0f} dtk", atas()[-60:], shell("top -b -n1 -m 6 | tail -6"), shell("logcat -d | grep -iE 'chromium|cr_|lowmemory|Olahin' | tail -8"))
            try: h = Halaman(); h.ws.settimeout(15)
            except Exception: pass
        diam = max(diam, time.time() - a); ok = bool(v and benar in v)
        if not ok: time.sleep(3)
        if v and not ok: print("catatan:", f"{time.time() - t0:.0f} dtk", repr(re.sub(r"\s+", " ", v)[60:200]))
    pss = re.search(r"TOTAL PSS:\s+(\d+)", shell("dumpsys meminfo " + PKG))
    cek("sidik berkas 500 MB benar", ok, f"{time.time() - t0:.0f} dtk, memori aplikasi {int(pss[1]) // 1024 if pss else '?'} MB, jeda jawab terlama {diam:.1f} dtk")
    cek("aplikasi tidak ditutup Android", shell(f"pidof {PKG}").strip() == pid); foto("9d-sidik"); shell("rm " + F); h.ws.settimeout(400)
    return h

adb("root"); time.sleep(5); adb("wait-for-device")
shell("settings put global hide_error_dialogs 1"); time.sleep(40); shell("am force-stop com.google.android.apps.nexuslauncher"); shell("am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS"); time.sleep(10); rapikan()
shell("mkdir -p /sdcard/Download"); adb("push", f"{BERKAS}/foto.jpg", "/sdcard/Download/foto-uji.jpg")
shell("am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/foto-uji.jpg")
print(shell("dumpsys package com.google.android.webview | grep -m1 versionName"))
rilis = f"{APKDIR}/Olahin.apk"

# 0. APK rilis bertanda tangan tetap terpasang dan terbuka
if os.path.exists(rilis):
    print(adb("install", rilis, timeout=400)); shell(f"am start -W -n {PKG}/.MainActivity"); time.sleep(12)
    if PKG not in atas():  # layar awal emulator kadang merebut layar; kalau aplikasinya yang mati, pemeriksaan crash di akhir tetap gagal
        print("catatan: dibuka ulang,", shell(f"pidof {PKG}").strip() or "proses tidak ada", shell("logcat -d -b events | grep -E 'am_(proc_died|kill|crash|anr)|wm_(pause|resume)' | tail -8")); shell(f"am start -W -n {PKG}/.MainActivity"); time.sleep(5)
    ada = tunggu("Olahin", 40); foto("0-rilis"); cek("APK rilis terbuka", PKG in atas() and bool(ada), atas()[-80:]); adb("uninstall", PKG)
# 0b. Versi baru dipasang di atas versi lama yang benar-benar sudah dirilis: favorit dan pengaturan harus tetap ada
lama = f"{APKDIR}/lama.apk"
if os.path.exists(rilis) and os.path.exists(lama):
    print(adb("install", lama, timeout=400)); shell(f"am start -W -n {PKG}/.MainActivity"); tunggu("Mau mengerjakan apa", 60)
    versi = lambda: re.search(r"versionName=(\S+)", shell(f"dumpsys package {PKG}"))[1]
    v1 = versi(); ketuk("Pakai tema gelap"); time.sleep(2); ketuk("PDF", persis=True) or ketuk("PDF"); ketuk("Gabung PDF"); time.sleep(3); ketuk("Tambah ke favorit"); time.sleep(2); foto("0c-lama")
    shell("input keyevent BACK"); time.sleep(2); tutup()
    print(adb("install", "-r", rilis, timeout=400)); v2 = versi(); cek("versi baru menimpa versi lama", v1 != v2, f"{v1} -> {v2}")
    shell(f"am start -W -n {PKG}/.MainActivity"); ada = tunggu("Olahin", 60); time.sleep(3); foto("0d-baru")
    cek("nama baru tampil", bool(ada)); cek("favorit tetap ada setelah pembaruan", bool(cari("Favorit")) and bool(cari("Gabung PDF"))); cek("tema tetap gelap setelah pembaruan", bool(cari("Pakai tema terang")))
    adb("uninstall", PKG)
print(adb("install", f"{APKDIR}/app-debug.apk", timeout=400))
shell("cmd connectivity airplane-mode enable"); time.sleep(3)
cek("mode pesawat aktif", "enabled" in shell("cmd connectivity airplane-mode"))

if "[besar]" in os.environ.get("PESAN", ""):  # menyelidiki satu bagian saja
    h = mulai(); sidik_besar(h); print("HASIL:", gagal or "SEMUA LULUS"); sys.exit(bool(gagal))

# 1. Animasi pembuka, direkam dari keadaan mati
shell(f"am start -W -n {PKG}/.MainActivity"); time.sleep(10); tutup()
shell("settings put global animator_duration_scale 1"); rapikan()
rek = subprocess.Popen(["adb", "shell", "screenrecord --time-limit 7 --size 540x1200 /sdcard/buka.mp4"]); time.sleep(1.5)
shell(f"am start -n {PKG}/.MainActivity"); rek.wait(); adb("pull", "/sdcard/buka.mp4", f"{OUT}/buka.mp4")
shell("settings put global animator_duration_scale 0")
h = Halaman()
cek("beranda tampil setelah pembuka", bool(h.tunggu("document.querySelector('#root').innerText.includes('Gambar')", 20)), h.js("document.querySelector('#root').innerText.slice(0,120)"))
foto("1-beranda")
cek("tidak ada yang lebih lebar dari layar", h.js("document.documentElement.scrollWidth <= innerWidth"), h.js("[document.documentElement.scrollWidth, innerWidth].join('/')"))

# 2. Memilih berkas lewat pemilih Android, menyimpan, membagikan
h.buka("image-generic/compress"); time.sleep(1); rapikan(); foto("2-alat")
kotak = h.js("(() => { const e = document.querySelector('input[data-masukan]'); const r = (e.closest('label') ?? e.parentElement.querySelector('button') ?? e.parentElement).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, devicePixelRatio, screen.height * devicePixelRatio, innerHeight * devicePixelRatio] })()")
atap = int((re.search(r'class="android.webkit.WebView"[^>]*bounds="\[\d+,(\d+)\]', ui()) or [0, 0])[1])
shell(f"input tap {int(kotak[0]*kotak[2])} {int(kotak[1]*kotak[2]) + atap}"); time.sleep(5)
cek("pemilih berkas Android terbuka", "documentsui" in atas().lower() or "picker" in atas().lower(), atas()[-90:]); foto("2b-pemilih")
if not ketuk("foto-uji", 10):
    ketuk("Show roots", 5); time.sleep(1); ketuk("Downloads", 8); time.sleep(3); ketuk("foto-uji", 10)
time.sleep(4)
cek("foto terpilih masuk ke alat", bool(h.tunggu("document.querySelector('#tool').innerText.includes('foto-uji.jpg')", 20)), h.js("document.querySelector('#tool').innerText.slice(0,120)"))
print("   baca:", h.js("fetch(document.querySelector('#tool img').src).then(r => r.arrayBuffer()).then(b => b.byteLength, e => String(e))"), h.log[:5])
cek("foto selesai dikompres", bool(h.proses())); nama = h.simpan()
def gambar(n):
    try: i = Image.open(f"{OUT}/hasil-{n}"); i.load(); return i.format, i.size, os.path.getsize(f"{OUT}/hasil-{n}")
    except Exception as e: return str(e)
cek("hasil tersimpan di Download/Olahin dan bisa dibuka", bool(nama) and isinstance(gambar(nama), tuple) and gambar(nama)[2] < 1395296, (nama, gambar(nama)))
time.sleep(1); foto("3-tersimpan")
h.js("[...document.querySelectorAll('#hasil button')].find(b => /Bagikan/.test(b.innerText)).click()"); time.sleep(6)
cek("Bagikan membuka pilihan aplikasi", pilih_app(), atas()[-90:]); foto("4-bagikan"); shell("input keyevent BACK"); time.sleep(3)

# 3. Putar layar dan keluar sebentar: pekerjaan tetap ada
shell("settings put system accelerometer_rotation 0; settings put system user_rotation 1"); time.sleep(4); foto("5-mendatar")
cek("hasil masih ada setelah layar diputar", h.js("document.querySelector('#simpan')?.disabled === false"))
shell("settings put system user_rotation 0"); time.sleep(2); shell("input keyevent HOME"); time.sleep(4); shell(f"am start -n {PKG}/.MainActivity"); time.sleep(3)
cek("hasil masih ada setelah keluar sebentar", h.js("document.querySelector('#simpan')?.disabled === false"))

# 4. Tombol kembali: alat, beranda, keluar
h.js("history.length"); shell("input keyevent BACK"); time.sleep(2)
cek("kembali dari alat", not h.js("!!document.querySelector('#tool')"), h.js("location.pathname"))
for _ in range(3):
    if PKG not in atas(): break
    if h.js("location.pathname") == "/": break
    shell("input keyevent BACK"); time.sleep(2)
shell("input keyevent BACK"); time.sleep(3); cek("kembali dari beranda keluar", PKG not in atas(), atas()[-80:])
shell(f"am start -n {PKG}/.MainActivity"); time.sleep(3)

# 5. Tema dan bahasa
def gelap(): return h.js("getComputedStyle(document.body).backgroundColor")
awal = gelap(); shell("cmd uimode night yes"); time.sleep(3); cek("tema mengikuti HP", gelap() != awal, (awal, gelap())); foto("6-gelap")
h.js("document.querySelector('[aria-label=\"Pakai tema terang\"]').click()"); time.sleep(2); cek("tombol tema", gelap() == awal, gelap())
tutup(); h = mulai(); cek("pilihan tema diingat", gelap() == awal, gelap()); shell("cmd uimode night no")
h.js("document.querySelector('[aria-label^=\"Ganti bahasa\"]').click()"); time.sleep(3)
cek("bahasa Inggris", "Images" in h.js("document.body.innerText") or "Image" in h.js("document.body.innerText")); foto("7-inggris")
h.js("document.querySelector('[aria-label^=\"Switch language\"]').click()"); time.sleep(2)

# 6. Layar bawaan
for layar, teks in (("notif", "Notifikasi"), ("dukung", "Saweria"), ("bagikan", "Kirim aplikasinya"), ("tentang", "Berbasis OmniTools")):
    h.js(f"window.SundryBridge.postMessage(JSON.stringify({{id: 0, cmd: 'layar', layar: '{layar}'}}))"); time.sleep(3)
    cek(f"layar {layar}", bool(tunggu(teks, 10))); foto(f"8-{layar}")
    if layar == "tentang":
        ketuk("Lisensi komponen", 5, persis=True); cek("lisensi komponen", bool(tunggu("LISENSI KOMPONEN", 15))); foto("8-lisensi"); shell("input keyevent BACK"); time.sleep(2)
    if layar == "bagikan":
        ketuk("Kirim aplikasinya"); time.sleep(10); cek("mengirim APK membuka pilihan aplikasi", pilih_app(), atas()[-90:])
        kirim = shell(f"sha256sum /data/data/{PKG}/cache/bagikan/*.apk").split(); punya = shell(f"sha256sum $(pm path {PKG} | sed 's/package://')").split()
        cek("APK yang dikirim sama dengan yang terpasang", bool(kirim and punya) and kirim[0] == punya[0])
    if pilih_app(): shell("input keyevent BACK"); time.sleep(2)
    if cari("Tutup", persis=True): ketuk("Tutup", persis=True)
    time.sleep(1)

# 7. Alat berat, semuanya dalam mode pesawat
def alat(jalur, *berkas, detik=150):
    t = time.time(); h.log = []; h.buka(jalur); h.isi(*berkas); ok = h.proses(detik)
    n = h.simpan() if ok else None
    info = h.js("(document.querySelector('.notistack-SnackbarContainer')?.innerText || '') + ' ' + (document.querySelector('#hasil')?.innerText || '').slice(0, 150)")
    cek(f"{jalur}", bool(n) and os.path.getsize(f"{OUT}/hasil-{n}") > 20, f"{n} {time.time()-t:.0f} dtk {info!r}")
    for x in h.log[:8]: print("   catatan:", x, flush=True)
    foto("9-" + jalur.replace("/", "-")); return n
alat("pdf/merge-pdf", "dokumen.pdf", "dokumen.pdf")
alat("pdf/compress-pdf", "dokumen.pdf")
n = alat("image-generic/image-to-text", "tulisan.png")
if n: cek("isi OCR benar", "Selamat pagi" in open(f"{OUT}/hasil-{n}").read())
n = alat("image-generic/remove-background", "orang.jpg")
if n: a = Image.open(f"{OUT}/hasil-{n}").convert("RGBA").getchannel("A").getextrema(); cek("latar benar-benar hilang", a == (0, 255), a)
alat("video/trim", "video.mp4")
alat("video/compress", "video.mp4")
alat("audio/change-speed", "audio.mp3")
alat("converters/video-to-gif", "video.mp4")

# 7b. Alat baru, masih dalam mode pesawat
time.sleep(2); cek('ajakan dukungan muncul setelah 10 pekerjaan dan bisa ditutup', ketuk('Nanti saja', 15) and not (time.sleep(2) or cari('Nanti saja')))
def tulis(*isi): return h.js("(" + """(isi) => { const k = [...document.querySelectorAll('#tool [data-testid=text-input], #tool [data-kolom]')];
  isi.forEach((v, i) => { const e = k[i], s = Object.getOwnPropertyDescriptor(e.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set; s.call(e, v); e.dispatchEvent(new Event('input', {bubbles: true})); }); return k.length }""" + f")({json.dumps(isi)})")
def isi(): return h.js("[...document.querySelectorAll('[data-testid=text-result]')].map(e => e.value).join('\\n') || document.querySelector('#hasil')?.innerText || ''")
for jalur, masuk, harap in (("number/persen", ("150.000", "20"), "120.000"), ("number/rumus", ("(25.000 × 3) + 10%",), "82.500"), ("time/format-tanggal", ("25 Desember 2026 14.30",), "Jumat, 25 Desember 2026"),
        ("string/telepon", ("0812-3456-7890",), "+62 812"), ("string/teks-biner", ("Hai",), "01001000 01100001 01101001"), ("string/emoji", ("kucing",), "🐈"), ("image-generic/kode-warna", ("merah",), "#FF0000"), ("keamanan/otp", ("JBSW Y3DP EHPK 3PXP",), "Kode sekarang"),
        ("teknis/ubah-data", ("nip: 198503152010011002",), '"nip": 198503152010011002'), ("teknis/regex", ("\\d+", "kelas 4", "5"), "kelas 5"), ("teknis/sql", ("select a from b",), "SELECT"), ("teknis/mac", ("00:03:93:12:34:56",), "Apple"),
        ("teknis/docker-compose", ("docker run -p 80:80 nginx",), "image: nginx"), ("teknis/jwt", ("eyJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLCJleHAiOjEzMDA4MTkzODB9.x",), "sudah habis"), ("teknis/ipv4", ("10.0.5.7/20",), "10.0.15.255"), ("teknis/info-perangkat", (), "14")):
    h.log = []; h.buka(jalur); tulis(*masuk); time.sleep(2); t = isi(); cek(jalur, harap in t, repr(t[:120])); foto("9b-" + jalur.replace("/", "-"))
h.buka("keamanan/kunci-teks"); tulis("rahasia 🌙", "sandi uji"); h.proses(60); kunci = isi(); cek("teks terkunci", kunci.startswith("OLAHIN1.600000."), kunci[:60])
h.js("document.querySelector('[data-pilih=buka]').click()"); time.sleep(1); tulis(kunci, "sandi uji"); h.proses(60); cek("teks terbuka lagi", isi() == "rahasia 🌙", repr(isi()))
h.buka("keamanan/otp"); tulis("JBSW Y3DP EHPK 3PXP"); time.sleep(1); h.js("document.querySelector('#salin').click()"); time.sleep(2); foto("9c-salin-rahasia")
h.buka("keamanan/rsa"); cek("pasangan kunci RSA", bool(h.proses(90)) and "BEGIN PRIVATE KEY" in isi())
h.buka("time/stopwatch"); h.js("document.querySelector('[data-pilih=turun]').click()"); time.sleep(1); tulis("", "0", "3"); h.js("document.querySelector('#utama').click()"); time.sleep(5); cek("hitung mundur selesai", "Waktu habis" in h.js("document.querySelector('#tool').innerText"))

# 7c. Sidik berkas 500 MB lewat pemilih berkas Android
h = sidik_besar(h)

# 8. Menerima berkas dari menu Bagikan aplikasi lain
tutup(); baris = shell("content query --uri content://media/external/images/media --projection _id:_display_name")
idm = re.search(r"_id=(\d+), _display_name=foto-uji", baris)
cek("foto uji terdaftar di galeri", bool(idm), baris[:200])
if idm:
    u = f"content://media/external/images/media/{idm[1]}"
    # Bukan sebagai root: Android menolak izin baca yang diberikan oleh root.
    shell(f"su shell am start -n {PKG}/.MainActivity -a android.intent.action.SEND -d {u} -t image/jpeg --eu android.intent.extra.STREAM {u} --grant-read-uri-permission"); time.sleep(6)
    h = Halaman(); cek("kiriman diterima", bool(h.tunggu("document.body.innerText.includes('foto-uji')", 20)), repr(h.js("document.body.innerText.slice(-400)"))); foto("10-kiriman")
    print(shell("logcat -d | grep -iE 'Permission Denial|SecurityException' | tail -4"))
    h.js("document.querySelector('.MuiDrawer-root [data-alat]').click()"); cek("kiriman terisi di alat", bool(h.tunggu("document.querySelector('#tool img')?.naturalWidth > 100", 20)), h.js("location.pathname")); foto("10b-kiriman")

# 9. Tidak ada jalan ke internet dari halaman alat
shell("cmd connectivity airplane-mode disable"); time.sleep(8)
cek("halaman tidak bisa menghubungi internet", h.js("fetch('https://example.com', {mode: 'no-cors'}).then(() => 'bisa', () => 'ditolak')") == "ditolak")

mati = shell("logcat -d -b crash | grep -A15 -E 'sundry|FATAL' | tail -50")
cek("tidak ada aplikasi berhenti mendadak", PKG not in mati, mati)
print("HASIL:", "SEMUA LULUS" if not gagal else "GAGAL: " + ", ".join(gagal))
sys.exit(1 if gagal else 0)
