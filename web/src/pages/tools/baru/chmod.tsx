import { Box, ButtonBase, Typography } from '@mui/material';
import { useState } from 'react';
import { Alat, BarisSalin, Galat, Kolom, coba } from 'sundry/Alat';
import { angkaIzin, bacaIzin, hurufIzin } from 'sundry/alat/izin';
import { dwi } from 'sundry/tx';

export default function Chmod() {
  const [s, setS] = useState('755');
  const [n, galat] = coba(() => bacaIzin(s));
  const v = n ?? 0;
  const siapa: [string, string, number][] = [[dwi('Pemilik', 'Owner'), 'u', 6], [dwi('Kelompok', 'Group'), 'g', 3], [dwi('Orang lain', 'Others'), 'o', 0]];
  const apa: [string, number][] = [[dwi('Baca', 'Read'), 4], [dwi('Tulis', 'Write'), 2], [dwi('Jalankan', 'Run'), 1]];
  const khusus: [string, number][] = [['setuid', 2048], ['setgid', 1024], ['sticky', 512]];
  const Tombol = ({ nama, bit, label }: { nama: string; bit: number; label: string }) => (
    <ButtonBase role="checkbox" aria-checked={!!(v & bit)} aria-label={label} onClick={() => setS(angkaIzin(v ^ bit))}
      sx={{ minHeight: 48, borderRadius: 3, border: 1, typography: 'body2', fontWeight: 600, borderColor: v & bit ? 'primary.main' : 'divider', bgcolor: v & bit ? 'primary.main' : 'background.paper', color: v & bit ? 'primary.contrastText' : 'text.primary' }}>{nama}</ButtonBase>
  );
  const jelas = siapa.map(([w, , g]) => { const b = apa.filter(([, x]) => v & (x << g)).map(([a]) => a.toLowerCase()); return `${w}: ${b.length ? b.join(', ') : dwi('tidak boleh apa pun', 'nothing')}`; }).join('. ');
  return (
    <Alat>
      <Kolom kode label={dwi('Angka atau huruf izin', 'Permission number or letters')} nilai={s} ubah={setS} placeholder="755" />
      {galat && <Galat>{galat}</Galat>}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(82px, auto) repeat(3, 1fr)', gap: 1, alignItems: 'center' }}>
        {siapa.map(([w, , g]) => [<Typography key={w} variant="body2" fontWeight={600}>{w}</Typography>, ...apa.map(([a, x]) => <Tombol key={w + a} nama={a} label={`${w}: ${a}`} bit={x << g} />)])}
        <Typography variant="body2" color="text.secondary">{dwi('Khusus', 'Special')}</Typography>{khusus.map(([a, b]) => <Tombol key={a} nama={a} label={a} bit={b} />)}
      </Box>
      {!galat && <Typography color="text.secondary">{jelas}.</Typography>}
      <BarisSalin isi={galat ? [[dwi('Angka', 'Number'), '']] : [[dwi('Angka', 'Number'), angkaIzin(v)], [dwi('Huruf', 'Letters'), hurufIzin(v)], [dwi('Perintah', 'Command'), `chmod ${angkaIzin(v)} ${dwi('nama-berkas', 'file-name')}`]]} />
    </Alat>
  );
}
