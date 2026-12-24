import { Box, Button, Typography } from '@mui/material';
import { useEffect, useReducer, useState } from 'react';
import { Alat, Berjajar, Catatan, Kolom, Pilihan, TombolSalin } from 'sundry/Alat';
import { jarum } from 'sundry/alat/waktu';
import { panggil } from 'sundry/native';
import { dwi } from 'sundry/tx';

/** Disimpan di luar tampilan dan memakai jam HP, jadi tetap tepat walau pindah alat atau layar mati sebentar. */
const w = { mulai: 0, simpanan: 0, putaran: [] as number[] };
const m = { akhir: 0, sisa: 0, bunyi: false, waktu: 0 as unknown as ReturnType<typeof setTimeout> };
const lewat = () => w.simpanan + (w.mulai ? Date.now() - w.mulai : 0);
const sisa = () => (m.akhir ? Math.max(0, m.akhir - Date.now()) : m.sisa);
const jaga = () => void panggil('sibuk', { ya: !!w.mulai || !!m.akhir }).catch(() => {});
let suara: AudioContext | null = null;
function bunyikan() {
  m.akhir = 0; m.sisa = 0; m.bunyi = true; jaga();
  if (!suara) return;
  for (let i = 0; i < 12; i++) {
    const o = suara.createOscillator(), g = suara.createGain(), t = suara.currentTime + i * 0.35;
    o.frequency.value = i % 2 ? 880 : 1174;
    g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g).connect(suara.destination); o.start(t); o.stop(t + 0.3);
  }
}
const Besar = ({ children }: { children: string }) => (
  <Typography data-nilai role="timer" sx={{ fontSize: 'min(17vw, 84px)', fontWeight: 700, letterSpacing: '-0.04em', textAlign: 'center', my: 3, lineHeight: 1 }}>
    {[...children].map((c, i) => <Box key={i} component="span" sx={{ display: 'inline-block', width: /\d/.test(c) ? '0.62em' : '0.28em' }}>{c}</Box>)}
  </Typography>
);

export default function Stopwatch() {
  const [cara, setCara] = useState<'naik' | 'turun'>(m.akhir || m.sisa ? 'turun' : 'naik');
  const [j, setJ] = useState(''), [mn, setMn] = useState('5'), [d, setD] = useState('');
  const [, segar] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    const t = setInterval(() => { if (w.mulai || m.akhir || m.bunyi) segar(); }, 50);
    return () => clearInterval(t);
  }, []);
  const lama = (Number(j) * 3600 + Number(mn) * 60 + Number(d)) * 1000;
  const mulaiTurun = (ms: number) => {
    suara ??= new AudioContext(); void suara.resume();
    m.akhir = Date.now() + ms; m.sisa = 0; m.bunyi = false;
    clearTimeout(m.waktu); m.waktu = setTimeout(bunyikan, ms); jaga(); segar();
  };
  const T = { sx: { minHeight: 56, fontSize: 17 }, fullWidth: true } as const;
  const jalan = !!w.mulai, turun = !!m.akhir;
  return (
    <Alat>
      <Pilihan label={dwi('Jenis', 'Mode')} nilai={cara} pilih={setCara} isi={[['naik', 'Stopwatch'], ['turun', dwi('Hitung mundur', 'Countdown')]]} />
      {cara === 'naik' ? (
        <Box id="hasil">
          <Besar>{jarum(lewat())}</Besar>
          <Berjajar>
            <Button id="utama" {...T} variant="contained" onClick={() => { if (jalan) { w.simpanan = lewat(); w.mulai = 0; } else w.mulai = Date.now(); jaga(); segar(); }}>
              {jalan ? dwi('Berhenti', 'Stop') : w.simpanan ? dwi('Lanjut', 'Resume') : dwi('Mulai', 'Start')}
            </Button>
            <Button {...T} variant="outlined" disabled={!jalan && !w.simpanan} onClick={() => { if (jalan) w.putaran.unshift(lewat()); else { w.simpanan = 0; w.putaran = []; } segar(); }}>
              {jalan ? dwi('Putaran', 'Lap') : dwi('Ulang', 'Reset')}
            </Button>
          </Berjajar>
          {w.putaran.length > 0 && (
            <Box sx={{ mt: 2.5 }}>
              {w.putaran.map((p, i) => {
                const n = w.putaran.length - i;
                return (
                  <Box key={n} sx={{ display: 'flex', justifyContent: 'space-between', py: 1.1, borderTop: 1, borderColor: 'divider' }}>
                    <Typography color="text.secondary">{dwi('Putaran', 'Lap')} {n}</Typography>
                    <Typography>{jarum(p - (w.putaran[i + 1] ?? 0))}</Typography><Typography fontWeight={600}>{jarum(p)}</Typography>
                  </Box>
                );
              })}
              <Box sx={{ mt: 1.5 }}><TombolSalin label={dwi('Salin semua putaran', 'Copy all laps')} teks={[...w.putaran].reverse().map((p, i) => `${i + 1}\t${jarum(p)}`).join('\n')} /></Box>
            </Box>
          )}
        </Box>
      ) : (
        <Box id="hasil">
          {turun || m.sisa || m.bunyi ? <Besar>{jarum(Math.ceil(sisa() / 1000) * 1000, false)}</Besar> : (
            <Berjajar kolom="1fr 1fr 1fr">
              <Kolom angka besar label={dwi('Jam', 'Hours')} nilai={j} ubah={(v) => setJ(v.replace(/\D/g, '').slice(0, 2))} />
              <Kolom angka besar label={dwi('Menit', 'Minutes')} nilai={mn} ubah={(v) => setMn(v.replace(/\D/g, '').slice(0, 3))} />
              <Kolom angka besar label={dwi('Detik', 'Seconds')} nilai={d} ubah={(v) => setD(v.replace(/\D/g, '').slice(0, 3))} />
            </Berjajar>
          )}
          {m.bunyi && <Typography role="alert" align="center" fontWeight={700} fontSize={20} sx={{ mb: 2 }}>{dwi('Waktu habis', "Time's up")}</Typography>}
          <Box sx={{ mt: 2 }}>
            <Berjajar>
              <Button id="utama" {...T} variant="contained" disabled={!turun && !m.sisa && !m.bunyi && !lama}
                onClick={() => { if (turun) { m.sisa = sisa(); m.akhir = 0; clearTimeout(m.waktu); jaga(); segar(); } else mulaiTurun(m.sisa || lama); }}>
                {turun ? dwi('Jeda', 'Pause') : m.sisa ? dwi('Lanjut', 'Resume') : m.bunyi ? dwi('Ulangi', 'Repeat') : dwi('Mulai', 'Start')}
              </Button>
              <Button {...T} variant="outlined" disabled={!turun && !m.sisa && !m.bunyi} onClick={() => { m.akhir = 0; m.sisa = 0; m.bunyi = false; clearTimeout(m.waktu); jaga(); segar(); }}>{dwi('Atur ulang', 'Reset')}</Button>
            </Berjajar>
          </Box>
          <Box sx={{ mt: 2 }}><Catatan>{dwi('Biarkan Olahin terbuka supaya bunyinya terdengar saat waktunya habis.', 'Keep Olahin open so you can hear the alarm.')}</Catatan></Box>
        </Box>
      )}
    </Alat>
  );
}
