import { Accordion, AccordionDetails, AccordionSummary, Box, Button, ButtonBase, Typography } from '@mui/material';
import { useState } from 'react';
import { Berjajar, Kolom, Pilihan } from 'sundry/Alat';
import { Ikon } from 'sundry/Ikon';
import { susunCron, type Jadwal } from 'sundry/alat/waktu';
import { dwi } from 'sundry/tx';

const HARI = dwi('Min Sen Sel Rab Kam Jum Sab', 'Sun Mon Tue Wed Thu Fri Sat').split(' ');
/** Menyusun jadwal cron dari pilihan biasa, lalu mengisikannya ke kotak di bawahnya. */
export default function SusunJadwal({ pakai }: { pakai: (cron: string) => void }) {
  const [tiap, setTiap] = useState<Jadwal['tiap']>('hari');
  const [jam, setJam] = useState('7'), [menit, setMenit] = useState('0'), [selang, setSelang] = useState('5'), [tanggal, setTanggal] = useState('1');
  const [hari, setHari] = useState<number[]>([1]);
  const n = (s: string, a: number, b: number) => Math.min(b, Math.max(a, Number(s.replace(/\D/g, '')) || a));
  const k = (label: string, v: string, f: (s: string) => void) => <Kolom angka besar label={label} nilai={v} ubah={f} />;
  return (
    <Accordion sx={{ mb: 2 }}>
      <AccordionSummary expandIcon={<Ikon nama="caret-down" ukuran={18} />}><Typography variant="h3">{dwi('Susun jadwal baru', 'Build a schedule')}</Typography></AccordionSummary>
      <AccordionDetails>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <Pilihan label={dwi('Setiap', 'Every')} nilai={tiap} pilih={setTiap} isi={[['menit', dwi('Menit', 'Minutes')], ['jam', dwi('Jam', 'Hours')], ['hari', dwi('Hari', 'Day')], ['minggu', dwi('Minggu', 'Week')], ['bulan', dwi('Bulan', 'Month')]]} />
          <Berjajar>
            {(tiap === 'menit' || tiap === 'jam') && k(tiap === 'menit' ? dwi('Setiap berapa menit', 'Every how many minutes') : dwi('Setiap berapa jam', 'Every how many hours'), selang, setSelang)}
            {tiap === 'bulan' && k(dwi('Tanggal', 'Day of month'), tanggal, setTanggal)}
            {tiap !== 'menit' && tiap !== 'jam' && k(dwi('Pukul', 'Hour'), jam, setJam)}
            {tiap !== 'menit' && k(dwi('Menit ke', 'Minute'), menit, setMenit)}
          </Berjajar>
          {tiap === 'minggu' && (
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.5 }}>
              {HARI.map((h, i) => {
                const ada = hari.includes(i);
                return <ButtonBase key={h} aria-pressed={ada} onClick={() => setHari(ada ? hari.filter((x) => x !== i) : [...hari, i])} sx={{ typography: 'body2', fontWeight: 600, minHeight: 44, borderRadius: 2, border: 1, borderColor: ada ? 'primary.main' : 'divider', bgcolor: ada ? 'primary.main' : 'background.paper', color: ada ? 'primary.contrastText' : 'text.primary' }}>{h}</ButtonBase>;
              })}
            </Box>
          )}
          <Button data-susun variant="outlined" onClick={() => pakai(susunCron({ tiap, selang: n(selang, 1, tiap === 'menit' ? 59 : 23), jam: n(jam, 0, 23), menit: n(menit, 0, 59), hari, tanggal: n(tanggal, 1, 31) }))}>{dwi('Pakai jadwal ini', 'Use this schedule')}</Button>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}
