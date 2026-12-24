import { Box, IconButton, InputAdornment, Typography } from '@mui/material';
import { useState } from 'react';
import { Alat, Catatan, Kolom } from 'sundry/Alat';
import { Ikon } from 'sundry/Ikon';
import { kekuatanSandi } from 'sundry/alat/keamanan';
import { tulisAngka } from 'sundry/alat/angka';
import { dwi } from 'sundry/tx';

const NAMA = [dwi('Sangat lemah', 'Very weak'), dwi('Lemah', 'Weak'), dwi('Cukup', 'Fair'), dwi('Kuat', 'Strong'), dwi('Sangat kuat', 'Very strong')];
const WARNA = ['error.main', 'error.main', '#B7791F', 'success.main', 'success.main'];
const waktu = (d: number) => {
  if (d < 1) return dwi('kurang dari sedetik', 'less than a second');
  for (const [b, id, en] of [[31557600, 'tahun', 'years'], [86400, 'hari', 'days'], [3600, 'jam', 'hours'], [60, 'menit', 'minutes'], [1, 'detik', 'seconds']] as const)
    if (d >= b) return d / b > 1e6 ? dwi('jutaan tahun', 'millions of years') : `${tulisAngka(Math.round(d / b), 0)} ${dwi(id, en)}`;
  return '';
};
export function KolomSandi({ label, nilai, ubah }: { label: string; nilai: string; ubah: (v: string) => void }) {
  const [buka, setBuka] = useState(false);
  return (
    <Kolom kode label={label} nilai={nilai} ubah={ubah} type={buka ? 'text' : 'password'} autoComplete="new-password" inputProps={{ 'data-sandi': '' }}
      InputProps={{ endAdornment: <InputAdornment position="end"><IconButton onClick={() => setBuka(!buka)} aria-label={buka ? dwi('Sembunyikan', 'Hide') : dwi('Tampilkan', 'Show')}><Ikon nama={buka ? 'eye-slash' : 'eye'} ukuran={22} /></IconButton></InputAdornment> }} />
  );
}
export default function KekuatanSandi() {
  const [s, setS] = useState('');
  const k = kekuatanSandi(s);
  return (
    <Alat>
      <KolomSandi label={dwi('Kata sandi', 'Password')} nilai={s} ubah={setS} />
      <Box id="hasil" aria-live="polite">
        <Box aria-hidden sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 0.75, mb: 1.5 }}>
          {NAMA.map((n, i) => <Box key={n} sx={{ height: 8, borderRadius: 4, bgcolor: s && i <= k.tingkat ? WARNA[k.tingkat] : 'divider' }} />)}
        </Box>
        <Typography data-nilai sx={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.025em' }}>{s ? NAMA[k.tingkat] : '–'}</Typography>
        {s && <Typography color="text.secondary">{dwi(`Perkiraan waktu untuk menebaknya: ${waktu(k.detik)}`, `Estimated time to guess it: ${waktu(k.detik)}`)}</Typography>}
        {s && k.saran.length > 0 && <Box component="ul" sx={{ pl: 2.5, my: 1.5, listStyle: 'disc', '& li': { mb: 0.75 } }}>{k.saran.map((x) => <li key={x}>{x}</li>)}</Box>}
      </Box>
      <Catatan>{dwi('Sandi hanya dihitung di HP ini, tidak disimpan dan tidak dikirim. Hasilnya perkiraan. Sandi yang pernah bocor tetap berbahaya walau terlihat kuat.', 'The password is only checked on this phone, never saved or sent. This is an estimate: a leaked password is unsafe even if it looks strong.')}</Catatan>
    </Alat>
  );
}
