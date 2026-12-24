import ikon from './ikon.json';

const isi = ikon as Record<string, string>;

/** Ikon Phosphor (MIT). Hanya yang dipakai yang ikut dibawa, lihat scripts/sundry/ikon.mjs. */
export function Ikon({ nama, ukuran = 24, warna = 'currentColor' }: {
  nama: string;
  ukuran?: number;
  warna?: string;
}) {
  return (
    <svg
      width={ukuran} height={ukuran} viewBox="0 0 256 256" color={warna}
      aria-hidden="true" style={{ flex: 'none', display: 'block' }}
      dangerouslySetInnerHTML={{ __html: isi[nama] ?? isi['puzzle-piece'] }}
    />
  );
}
