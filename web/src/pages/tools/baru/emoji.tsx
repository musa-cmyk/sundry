import { Box, ButtonBase, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Alat, Kolom, useSalin } from 'sundry/Alat';
import { akar } from 'sundry/cari';
import { bahasa, dwi } from 'sundry/tx';

type E = [emoji: string, grup: number, nama: string, kata: string, namaEn: string, kataEn: string];
const GRUP = [dwi('Wajah dan perasaan', 'Faces'), dwi('Orang', 'People'), dwi('Hewan dan alam', 'Animals and nature'), dwi('Makanan', 'Food'), dwi('Tempat dan perjalanan', 'Travel'), dwi('Kegiatan', 'Activities'), dwi('Benda', 'Objects'), dwi('Simbol', 'Symbols'), dwi('Bendera', 'Flags')];
/** Kata sehari-hari yang tidak dipakai CLDR. */
const SAMA: Record<string, string> = { ketawa: 'tertawa', ngakak: 'tertawa', nangis: 'menangis', cinta: 'hati', love: 'hati', jempol: 'jempol', oke: 'ok', motor: 'sepeda motor', hp: 'ponsel', duit: 'uang', capek: 'lelah', ngantuk: 'mengantuk', masjid: 'masjid', sholat: 'sujud', doa: 'tangan', rumah: 'rumah', guru: 'guru' };

export default function CariEmoji() {
  const [data, setData] = useState<E[] | null>(null);
  const [q, setQ] = useState('');
  const salin = useSalin();
  const en = bahasa() === 'en';
  useEffect(() => { void import('sundry/data/emoji.json').then((m) => setData(m.default as unknown as E[])); }, []);
  const hasil = useMemo(() => {
    if (!data) return [];
    const kata = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!kata.length) return data;
    return data.map((e) => {
      const nama = `${en ? e[4] : e[2]}`.toLowerCase().split(/[\s-]+/), semua = `${e[3]} ${e[5]} ${e[2]} ${e[4]}`.toLowerCase().split(/[\s-]+/);
      let n = 0;
      for (const k of kata) {
        const b = [...akar(k), ...(SAMA[k]?.split(' ') ?? [])];
        const s = Math.max(...b.map((x) => (nama.includes(x) ? 4 : semua.includes(x) ? 3 : x.length > 2 && nama.some((y) => y.startsWith(x)) ? 2 : x.length > 2 && semua.some((y) => y.startsWith(x)) ? 1 : 0)));
        if (!s) return null;
        n += s;
      }
      return [n - nama.length / 20, e] as const;
    }).filter((x) => x !== null).sort((a, b) => b![0] - a![0]).slice(0, 200).map((x) => x![1]);
  }, [data, q, en]);
  const kisi = (isi: E[]) => (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(50px, 1fr))', contentVisibility: 'auto', containIntrinsicSize: `auto ${Math.ceil(isi.length / 6) * 52}px` }}>
      {isi.map((e) => <ButtonBase key={e[0]} title={en ? e[4] : e[2]} aria-label={dwi(`Salin ${e[2]}`, `Copy ${e[4]}`)} onClick={() => salin(e[0])} sx={{ height: 52, fontSize: 30, borderRadius: 2, fontFamily: 'inherit' }}>{e[0]}</ButtonBase>)}
    </Box>
  );
  return (
    <Alat>
      <Kolom besar label={dwi('Cari emoji', 'Search emoji')} nilai={q} ubah={setQ} placeholder={dwi('senang, kucing, kue ulang tahun', 'happy, cat, birthday cake')} />
      <Box id="hasil" aria-live="polite">
        {q.trim() ? (hasil.length ? kisi(hasil) : data && <Typography color="text.secondary">{dwi('Belum ketemu. Coba kata lain.', 'Nothing found. Try another word.')}</Typography>)
          : GRUP.map((g, i) => <Box key={g}><Typography variant="h2" sx={{ mt: i ? 2.5 : 0, mb: 0.5 }}>{g}</Typography>{kisi(hasil.filter((e) => e[1] === i))}</Box>)}
      </Box>
    </Alat>
  );
}
