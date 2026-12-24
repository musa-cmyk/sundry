import puppeteer from 'puppeteer-core';
import { mulai } from './server.mjs';

export async function buka({ port = 4173, tema = 'terang', bahasa = 'id' } = {}) {
  const server = await mulai(port);
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: true,
    args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--autoplay-policy=no-user-gesture-required']
  });
  const luar = [];
  const halaman = async () => {
    const p = await browser.newPage();
    await p.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluateOnNewDocument((t, b) => { window.__hasil = []; if (!localStorage.getItem('lang')) { localStorage.setItem('lang', b); localStorage.setItem('theme', t); } }, tema, bahasa);
    p.on('request', (r) => { const u = r.url(); if (/^https?:/.test(u) && !u.startsWith('http://localhost')) luar.push(u); });
    p.galat = [];
    p.on('pageerror', (e) => p.galat.push('pageerror: ' + (e.message ?? e)));
    p.on('console', (m) => { if (m.type() === 'error' || /Content Security/.test(m.text())) p.galat.push(m.text().slice(0, 400)); });
    return p;
  };
  return { browser, halaman, luar, dasar: `http://localhost:${port}`, tutup: async () => { await browser.close(); server.close(); } };
}
