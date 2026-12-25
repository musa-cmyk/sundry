import { Button } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Catatan, Galat, Jawaban, Kolom, Pilihan, coba } from 'sundry/Alat';
import { acakMac, bukaDataMac, cariPembuat, periksaMac, tulisMac, type Pemisah } from 'sundry/alat/jaringan';
import { dwi } from 'sundry/tx';

export default function AlamatMac() {
  const [mode, setMode] = useState<'cari' | 'acak'>('cari');
  const [s, setS] = useState(''), [jumlah, setJumlah] = useState('1'), [pemisah, setPemisah] = useState<Pemisah>(':'), [n, setN] = useState(0);
  const [data, setData] = useState<Map<string, string> | null>(null);
  useEffect(() => { let batal = false; void import('sundry/data/mac.txt?raw').then((m) => { if (!batal) setData(bukaDataMac(m.default)); }); return () => { batal = true; }; }, []);
  const [p, galat] = coba(() => (s.trim() ? periksaMac(s) : null));
  const pembuat = p && data ? cariPembuat(p.hex, data) : null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const acak = useMemo(() => Array.from({ length: Math.min(1000, Math.max(1, Number(jumlah.slice(0, 6).replace(/\D/g, '')) || 1)) }, () => acakMac()), [jumlah, n]);
  const jawab = !p ? '' : p.lokal ? dwi('Alamat acak', 'Random address') : pembuat === 'Private' ? dwi('Dirahasiakan pembuatnya', 'Kept private by its maker') : pembuat ?? (data ? dwi('Tidak terdaftar', 'Not listed') : '…');
  return (
    <Alat>
      <Pilihan label={dwi('Pekerjaan', 'Task')} nilai={mode} pilih={setMode} isi={[['cari', dwi('Cari pembuatnya', 'Find the maker')], ['acak', dwi('Buat acak', 'Make random ones')]]} />
      {mode === 'cari' ? (
        <>
          <Kolom kode label={dwi('Alamat MAC', 'MAC address')} nilai={s} ubah={setS} placeholder="3C:5A:B4:12:34:56" />
          {galat ? <Galat>{galat}</Galat> : <Jawaban label={dwi('Pembuat perangkat', 'Device maker')} nilai={jawab} catatan={p?.lokal ? dwi('Alamat ini dibuat sendiri oleh perangkatnya, jadi pembuatnya tidak bisa diketahui. HP masa kini memakainya untuk menjaga privasi.', 'The device made this address itself, so its maker cannot be known. Modern phones do this for privacy.') : undefined} />}
          <Catatan>{dwi('Dicari dari daftar IEEE yang disimpan di aplikasi. Merek yang sangat baru mungkin belum ada.', 'Looked up in the IEEE list stored in the app. Very new brands may be missing.')}</Catatan>
        </>
      ) : (
        <>
          <Kolom angka besar label={dwi('Jumlah', 'How many')} nilai={jumlah} ubah={setJumlah} />
          <Pilihan label={dwi('Bentuk', 'Format')} nilai={pemisah} pilih={setPemisah} isi={[[':', 'AA:BB'], ['-', 'AA-BB'], ['.', 'AABB.CC'], ['', 'AABBCC']]} />
          <Button variant="outlined" onClick={() => setN(n + 1)}>{dwi('Buat yang baru', 'Make new ones')}</Button>
          <div id="hasil"><ToolTextResult mentah kode title={dwi('Alamat MAC', 'MAC addresses')} value={acak.map((x) => tulisMac(x, pemisah)).join('\n')} /></div>
        </>
      )}
    </Alat>
  );
}
