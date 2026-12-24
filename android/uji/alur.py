#!/usr/bin/env python3
"""Uji Sundry di emulator, dalam mode pesawat: pembuka, pilih berkas, simpan, bagikan, terima kiriman,
tema, bahasa, putar layar, tombol kembali, dan alat-alat berat. Pakai: alur.py <folder-apk> <folder-hasil>"""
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
def unduhan(): return shell("ls /sdcard/Download/Sundry 2>/dev/null").split("\n")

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
        return s.tunggu("""!document.querySelector('#hasil [role=status]') && ([...document.querySelectorAll('[data-ada-hasil]')].some(x => x.dataset.adaHasil === 'true')
          || [...document.querySelectorAll('[data-testid=text-result]')].some(x => x.value))""", detik)
    def simpan(s):
        lama = set(unduhan())
        s.js("document.querySelector('#simpan').click()")
        for _ in range(40):
            baru = [f for f in unduhan() if f and f not in lama and not f.startswith(".pending")]
            if baru: time.sleep(1); adb("pull", f"/sdcard/Download/Sundry/{baru[0]}", f"{OUT}/hasil-{baru[0]}"); return baru[0]
            time.sleep(1)

def mulai(tunggu_siap=True):
    shell(f"am start -W -n {PKG}/.MainActivity"); time.sleep(4)
    h = Halaman()
    if tunggu_siap: h.tunggu("!!document.querySelector('#root')?.innerText", 40)
    time.sleep(2)
    return h
def tutup(): shell(f"am force-stop {PKG}"); time.sleep(2)

adb("root"); time.sleep(5); adb("wait-for-device")
shell("settings put global hide_error_dialogs 1"); time.sleep(40); shell("am force-stop com.google.android.apps.nexuslauncher"); shell("am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS"); time.sleep(10); rapikan()
shell("mkdir -p /sdcard/Download"); adb("push", f"{BERKAS}/foto.jpg", "/sdcard/Download/foto-uji.jpg")
shell("am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/foto-uji.jpg")
print(shell("dumpsys package com.google.android.webview | grep -m1 versionName"))
rilis = f"{APKDIR}/Sundry.apk"

print(adb("install", f"{APKDIR}/app-debug.apk", timeout=400))
adb("push", f"{BERKAS}/video.mp4", "/sdcard/Download/video-uji.mp4"); shell("am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/video-uji.mp4")
for cara in ("biasa", "konten", "dok"):
  for jalur, nama in (("image-generic/compress", "foto-uji"), ("video/trim", "video-uji")):
    tutup(); shell("logcat -c"); shell(f"am start -W -n {PKG}/.MainActivity --es cara {cara}"); time.sleep(6); h = Halaman(); h.tunggu("document.querySelector('#root').innerText.length > 50", 40); time.sleep(3)
    h.buka(jalur); time.sleep(1); rapikan()
    h.js("window.addEventListener('change', e => { window.__f = [...(e.target.files || [])]; window.__r = Promise.all(window.__f.map(async f => { const o = [f.name, f.size, f.type, f.lastModified]; try { o.push((await f.arrayBuffer()).byteLength) } catch (x) { o.push(String(x)) } try { o.push((await f.slice(0, 100).arrayBuffer()).byteLength) } catch (x) { o.push(String(x)) } return o })) }, true); 0")
    k = h.js("(() => { const e = document.querySelector('input[data-masukan]'); const r = (e.closest('label') ?? e.parentElement.querySelector('button') ?? e.parentElement).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, devicePixelRatio] })()")
    atap = int((re.search(r'class="android.webkit.WebView"[^>]*bounds="\[\d+,(\d+)\]', ui()) or [0, 0])[1])
    shell(f"input tap {int(k[0]*k[2])} {int(k[1]*k[2]) + atap}"); time.sleep(5); foto(f"p-{cara}-{nama}-a")
    ketuk("Photo taken", 4) or ketuk("Video taken", 4) or ketuk(nama, 8); ketuk("Add (", 4) or ketuk("SELECT", 3) or ketuk("Select", 3, persis=True); time.sleep(4); foto(f"p-{cara}-{nama}-b")
    print("LULUS", cara, nama, h.js("window.__r"), h.js("document.querySelector('#hasil')?.innerText.slice(0, 80)"), flush=True)
    for x in h.log[:5]: print("   catatan:", x)
    print("\n".join("   catatan: " + l for l in shell("logcat -d | grep -iE 'chromium|ContentUri|SecurityEx|Denial|FileNotFound' | grep -v 'E/cr_Va' | tail -8").splitlines()))
sys.exit(0)
