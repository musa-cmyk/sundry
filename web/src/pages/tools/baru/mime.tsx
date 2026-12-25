import { Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import mime from 'mime';
import standar from 'mime/types/standard.js';
import lain from 'mime/types/other.js';
import { Alat, DaftarSalin, Kolom } from 'sundry/Alat';
import { dwi } from 'sundry/tx';

const UTAMA = ['pdf', 'docx', 'xlsx', 'pptx', 'doc', 'xls', 'ppt', 'csv', 'txt', 'jpg', 'png', 'webp', 'heic', 'gif', 'svg', 'mp3', 'm4a', 'ogg', 'wav', 'mp4', 'webm', 'zip', 'rar', '7z', 'apk', 'json', 'xml', 'html', 'css', 'js', 'epub', 'ttf', 'woff2'];
const TAMPIL = 60;
export default function JenisMime() {
  const [s, setS] = useState('');
  const semua = useMemo(() => Object.entries({ ...(lain as Record<string, string[]>), ...(standar as Record<string, string[]>) }).map(([j, e]) => [j, e.map((x) => x.replace('*', ''))] as const), []);
  const k = s.trim().toLowerCase().replace(/^.*(?=\.[\w]+$)/, '').replace(/^\./, '');
  const isi = useMemo(() => {
    if (!k) return UTAMA.flatMap((e) => { const j = mime.getType(e); return j ? [[j, [e]] as const] : []; });
    const nilai = ([j, e]: readonly [string, string[]]) => (mime.getType(k) === j ? 0 : e.includes(k) ? 1 : j === k ? 0 : e.some((x) => x.startsWith(k)) ? 2 : j.includes(k) ? 3 : 9);
    return semua.map((x) => [nilai(x), x] as const).filter(([n]) => n < 9).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  }, [k, semua]);
  return (
    <Alat>
      <Kolom kode label={dwi('Akhiran berkas atau jenisnya', 'File ending or type')} nilai={s} ubah={setS} placeholder="docx" />
      <DaftarSalin isi={isi.slice(0, TAMPIL).map(([j, e]) => ({ judul: j, isi: e.map((x) => `.${x}`).join('  '), salin: j, kode: true, kepala: k ? undefined : dwi('Sering dipakai', 'Common') }))} />
      {isi.length > TAMPIL && <Typography variant="body2" color="text.secondary">{dwi(`${isi.length - TAMPIL} lainnya. Tulis lebih lengkap untuk mempersempit.`, `${isi.length - TAMPIL} more. Type more to narrow it down.`)}</Typography>}
    </Alat>
  );
}
