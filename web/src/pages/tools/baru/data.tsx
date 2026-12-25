import { useDeferredValue, useMemo, useState } from 'react';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Galat, Pilihan, coba } from 'sundry/Alat';
import { FORMAT, tebak, ubahData, type Format } from 'sundry/alat/data';
import { Typography } from '@mui/material';
import { dwi } from 'sundry/tx';

const NAMA: Record<Format, string> = { json: 'JSON', yaml: 'YAML', toml: 'TOML', xml: 'XML' };
const pilihan = FORMAT.map((f) => [f, NAMA[f]] as const);
export default function UbahData() {
  const [s, setS] = useState('');
  const [pilihAsal, setAsal] = useState<Format | 'otomatis'>('otomatis');
  const [tujuan, setTujuan] = useState<Format>('json');
  const [rapat, setRapat] = useState(false);
  const isi = useDeferredValue(s);
  const asal = useMemo(() => (pilihAsal === 'otomatis' ? tebak(isi) : pilihAsal), [isi, pilihAsal]);
  const [h, galat] = useMemo(() => coba(() => {
    if (!isi.trim()) return '';
    if (!asal) throw new Error(dwi('Formatnya belum dikenali. Pilih format asalnya di atas.', 'The format is not recognised. Choose it above.'));
    return ubahData(isi, asal, tujuan, rapat);
  }), [isi, asal, tujuan, rapat]);
  return (
    <Alat>
      <ToolTextInput kode title={dwi('Data asal', 'Original data')} value={s} onChange={setS} placeholder={'nama: Budi\nkelas: 4A'} />
      <Typography variant="body2" color="text.secondary">{dwi('Format asal', 'From')}{pilihAsal === 'otomatis' && asal ? `: ${NAMA[asal]}` : ''}</Typography>
      <Pilihan label={dwi('Format asal', 'From')} nilai={pilihAsal} pilih={setAsal} isi={[['otomatis', dwi('Otomatis', 'Automatic')], ...pilihan]} />
      <Typography variant="body2" color="text.secondary">{dwi('Ubah menjadi. Pilih format yang sama untuk merapikan saja.', 'Change to. Choose the same format to only tidy it.')}</Typography>
      <Pilihan label={dwi('Ubah menjadi', 'Change to')} nilai={tujuan} pilih={setTujuan} isi={pilihan} />
      {(tujuan === 'json' || tujuan === 'xml') && <CheckboxWithDesc title={dwi('Rapatkan jadi satu baris', 'Squeeze into one line')} checked={rapat} onChange={setRapat} />}
      <div id="hasil">{galat ? <Galat>{galat}</Galat> : <ToolTextResult mentah kode title={NAMA[tujuan]} value={h ?? ''} namaBerkas={`data.${tujuan}`} />}</div>
    </Alat>
  );
}
