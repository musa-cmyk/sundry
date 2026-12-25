/** Versi Android, model HP, dan WebView dibaca dari tanda pengenal browser di HP ini. Tidak ada yang dikirim. */
export function bacaAgen(ua: string): { android?: string; model?: string; webview?: string } {
  const a = /Android (\d[\d.]*)(?:;\s*([^;)]+?))?(?:\s+Build\/[^;)]*)?(?:;\s*wv)?\)/.exec(ua);
  const model = a?.[2]?.trim();
  return { android: a?.[1], model: model && model !== 'K' && model !== 'wv' ? model : undefined, webview: /Chrome\/([\d.]+)/.exec(ua)?.[1] };
}
