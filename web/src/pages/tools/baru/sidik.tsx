import { Box, Button, LinearProgress, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import { Alat, BarisSalin, Benar, Galat, Kolom, MONO, Pilihan, PilihBerkas, usePesan } from 'sundry/Alat';
import { JENIS_SIDIK, lemah, type JenisSidik } from 'sundry/alat/keamanan';
import type { Jawab, Tugas } from 'sundry/alat/sidik.worker';
import { panggil } from 'sundry/native';
import { dwi } from 'sundry/tx';

const aturLayar = (ya: boolean) => void panggil('sibuk', { ya }).catch(() => {});
const BESAR = 30 * 1024 * 1024;
export default function Sidik() {
  const [asal, setAsal] = useState<'berkas' | 'teks' | 'hmac'>('berkas');
  const [teks, setTeks] = useState(''), [kunci, setKunci] = useState(''), [cocok, setCocok] = useState('');
  const [berkas, setBerkas] = useState<File | null>(null);
  const [lengkap, setLengkap] = useState(false);
  const [hasil, setHasil] = useState<Partial<Record<JenisSidik, string>> | null>(null);
  const [maju, setMaju] = useState<number | null>(null);
  const galat = usePesan();
  const besar = asal === 'berkas' && !!berkas && berkas.size > BESAR;

  useEffect(() => {
    setHasil(null); setMaju(null);
    const isi = asal === 'berkas' ? berkas : teks || asal === 'hmac' && kunci ? new Blob([teks]) : null;
    if (!isi) return;
    // Dihitung di pekerja terpisah, supaya layar tetap lancar untuk berkas ratusan MB.
    const p = new Worker(new URL('../../../sundry/alat/sidik.worker.ts', import.meta.url), { type: 'module' });
    p.onmessage = (e: MessageEvent<Jawab>) => {
      if (e.data.maju !== undefined) setMaju(e.data.maju);
      if (e.data.hasil) { setHasil(e.data.hasil); setMaju(null); p.terminate(); }
      if (e.data.galat) { galat(new Error(dwi('Berkasnya tidak bisa dibaca. Pilih lagi, lalu coba sekali lagi.', 'The file could not be read. Choose it again and retry.'))); setMaju(null); }
    };
    p.onerror = () => { galat(new Error(dwi('Sidiknya gagal dihitung. Coba lagi.', 'That did not work. Try again.'))); setMaju(null); };
    const jenis: JenisSidik[] = besar && !lengkap ? ['SHA-256', 'MD5', 'SHA-1'] : JENIS_SIDIK;
    p.postMessage({ isi, jenis, kunci: asal === 'hmac' ? new TextEncoder().encode(kunci) : undefined } satisfies Tugas);
    return () => p.terminate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asal, teks, kunci, berkas, lengkap]);
  useEffect(() => { setLengkap(false); }, [berkas]);
  useEffect(() => { if (!besar) return; const s = maju !== null; aturLayar(s); return () => aturLayar(false); }, [besar, maju !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  const cari = cocok.replace(/[^0-9a-f]/gi, '').toLowerCase();
  const kena = hasil && cari ? (Object.keys(hasil) as JenisSidik[]).find((j) => hasil[j] === cari) : undefined;
  return (
    <Alat>
      <Pilihan label={dwi('Yang diperiksa', 'What to check')} nilai={asal} pilih={setAsal} isi={[['berkas', dwi('Berkas', 'File')], ['teks', dwi('Teks', 'Text')], ['hmac', dwi('Teks dengan kunci (HMAC)', 'Text with a key (HMAC)')]]} />
      {asal === 'berkas' ? (
        <PilihBerkas berkas={berkas} pilih={setBerkas} />
      ) : <ToolTextInput title={dwi('Teks', 'Text')} value={teks} onChange={setTeks} />}
      {asal === 'hmac' && <Kolom kode label={dwi('Kunci', 'Key')} nilai={kunci} ubah={setKunci} />}
      {maju !== null && (
        <Box role="status"><Typography sx={{ mb: 1 }}>{dwi('Membaca berkas…', 'Reading the file…')} {Math.round(maju * 100)}%</Typography><LinearProgress variant="determinate" value={maju * 100} sx={{ height: 8, borderRadius: 4 }} /></Box>
      )}
      <TextField label={dwi('Cocokkan dengan sidik dari pengirim', "Compare with the sender's fingerprint")} value={cocok} onChange={(e) => setCocok(e.target.value)} autoComplete="off"
        inputProps={{ 'data-cocok': '', spellCheck: false, autoCapitalize: 'none', style: { fontFamily: MONO, fontSize: 14 } }} />
      {hasil && cari && (kena ? <Benar>{dwi(`Cocok (${kena}). Isinya sama persis.`, `Match (${kena}). The content is identical.`)}</Benar> : <Galat>{dwi('Tidak cocok. Isinya berbeda, atau jenis sidiknya lain.', 'No match. The content differs, or it is another kind of fingerprint.')}</Galat>)}
      {hasil && <BarisSalin isi={(Object.keys(hasil) as JenisSidik[]).map((j) => [asal === 'hmac' ? `HMAC-${j}` : j, hasil[j]!, lemah(j) ? dwi('Hanya untuk mencocokkan berkas, bukan untuk keamanan', 'Only for comparing files, not for security') : undefined])} />}
      {hasil && besar && !lengkap && <Button variant="outlined" onClick={() => setLengkap(true)}>{dwi('Hitung semua jenis', 'Work out every kind')}</Button>}
    </Alat>
  );
}
