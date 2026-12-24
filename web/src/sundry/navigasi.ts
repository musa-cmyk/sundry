import type { NavigateFunction } from 'react-router-dom';

let pergi: NavigateFunction | null = null;
export const pasangNavigasi = (n: NavigateFunction) => {
  pergi = n;
};

/** Mundur satu layar: dialog, lalu alat ke daftar, lalu beranda. Mengembalikan false kalau sudah di beranda. */
export function kembali(): boolean {
  const dialog = document.querySelector('.MuiModal-root:not(.MuiModal-hidden):not([aria-hidden="true"])');
  if (dialog) {
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    return true;
  }
  if (location.pathname !== '/') {
    const i = (history.state as { idx?: number } | null)?.idx ?? 0;
    if (i > 0) pergi?.(-1);
    else pergi?.('/', { replace: true });
    return true;
  }
  if (sessionStorage.getItem('cari')) {
    window.dispatchEvent(new Event('sundry:kosongkan'));
    return true;
  }
  return false;
}
