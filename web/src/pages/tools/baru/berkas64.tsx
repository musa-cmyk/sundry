import { Box, Button, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolFileResult from '@components/result/ToolFileResult';
import { Alat, Galat, MONO, Pilihan, PilihBerkas, TombolSalin, coba, usePesan } from 'sundry/Alat';
import { base64KeBerkas } from 'sundry/alat/web';
import { simpan, ukuranTeks } from 'sundry/berkas';
import { dwi } from 'sundry/tx';

const BATAS = 20 * 1024 * 1024, BATAS_SALIN = 400_000;
export default function BerkasBase64() {
  const [arah, setArah] = useState<'ke' | 'dari'>('ke');
  const [berkas, setBerkas] = useState<File | null>(null);
  const [url, setUrl] = useState(''), [denganJenis, setDenganJenis] = useState(false), [s, setS] = useState('');
  const pesan = usePesan();
  useEffect(() => {
    setUrl('');
    if (!berkas) return;
    if (berkas.size > BATAS) { pesan(new Error(dwi('Berkasnya paling besar 20 MB. Base64 membuat ukurannya bertambah sepertiga.', 'The file can be 20 MB at most. Base64 makes it a third larger.'))); return setBerkas(null); }
    let batal = false;
    const r = new FileReader();
    r.onload = () => { if (!batal) setUrl(String(r.result)); };
    r.onerror = () => pesan(new Error(dwi('Berkasnya tidak bisa dibaca. Pilih lagi.', 'The file could not be read. Choose it again.')));
    r.readAsDataURL(berkas);
    return () => { batal = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [berkas]);
  const h = denganJenis ? url : url.slice(url.indexOf(',') + 1);
  const [jadi, galat] = useMemo(() => coba(() => { if (!s.trim()) return null; const d = base64KeBerkas(s); return new File([d.isi as BlobPart], `berkas.${d.ext}`, { type: d.mime }); }), [s]);
  return (
    <Alat>
      <Pilihan label={dwi('Arah', 'Direction')} nilai={arah} pilih={setArah} isi={[['ke', dwi('Berkas ke Base64', 'File to Base64')], ['dari', dwi('Base64 ke berkas', 'Base64 to file')]]} />
      {arah === 'ke' ? (
        <>
          <PilihBerkas berkas={berkas} pilih={setBerkas} />
          <CheckboxWithDesc title={dwi('Tambahkan awalan data:', 'Add the data: prefix')} description={dwi('Untuk ditempel langsung di HTML atau CSS', 'To paste straight into HTML or CSS')} checked={denganJenis} onChange={setDenganJenis} />
          {h && (
            <Box id="hasil">
              <Typography color="text.secondary">Base64 · {ukuranTeks(h.length)}</Typography>
              <Box data-nilai sx={{ fontFamily: MONO, fontSize: 13.5, wordBreak: 'break-all', bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 3, p: 1.5, my: 1.5 }}>{h.slice(0, 600)}{h.length > 600 && '…'}</Box>
              {h.length <= BATAS_SALIN ? <TombolSalin teks={h} /> : <Typography variant="body2" color="text.secondary">{dwi('Terlalu panjang untuk disalin, jadi simpan sebagai berkas teks.', 'Too long to copy, so save it as a text file.')}</Typography>}
              <Button id="simpan" fullWidth sx={{ mt: 1, minHeight: 50 }} variant={h.length <= BATAS_SALIN ? 'outlined' : 'contained'} onClick={() => void simpan(new Blob([h], { type: 'text/plain' }), `${berkas?.name ?? 'berkas'}.txt`)}>{dwi('Simpan sebagai .txt', 'Save as .txt')}</Button>
            </Box>
          )}
        </>
      ) : (
        <>
          <ToolTextInput kode title="Base64" value={s} onChange={setS} placeholder="data:image/png;base64,iVBORw0KGgo…" />
          {galat ? <div id="hasil"><Galat>{galat}</Galat></div> : <div id="hasil"><ToolFileResult title={dwi('Berkas', 'File')} value={jadi} /></div>}
        </>
      )}
    </Alat>
  );
}
