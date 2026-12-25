import { MenuItem, TextField } from '@mui/material';
import { useMemo, useState } from 'react';
import type { CountryCode } from 'libphonenumber-js/max';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Pilihan } from 'sundry/Alat';
import { daftarNegara, rapikanSemua, type BentukTelepon } from 'sundry/alat/telepon';
import { dwi } from 'sundry/tx';

export default function Telepon() {
  const [s, setS] = useState('');
  const [negara, setNegara] = useState<CountryCode>('ID');
  const [bentuk, setBentuk] = useState<BentukTelepon>('rapi');
  const daftar = useMemo(daftarNegara, []);
  const { hasil, benar, salah } = useMemo(() => rapikanSemua(s, negara, bentuk), [s, negara, bentuk]);
  return (
    <Alat>
      <ToolTextInput title={dwi('Nomor telepon, satu per baris', 'Phone numbers, one per line')} value={s} onChange={setS} placeholder={'0812 3456 7890\n6281234567891'} />
      <TextField select label={dwi('Negara', 'Country')} value={negara} onChange={(e) => setNegara(e.target.value as CountryCode)}>
        {daftar.map(([k, n]) => <MenuItem key={k} value={k}>{n}</MenuItem>)}
      </TextField>
      <Pilihan label={dwi('Bentuk', 'Format')} nilai={bentuk} pilih={setBentuk} isi={[['rapi', '+62 812…'], ['padat', '+62812…'], ['lokal', '0812…'], ['wa', dwi('Link WhatsApp', 'WhatsApp link')]]} />
      <div id="hasil"><ToolTextResult mentah title={benar + salah > 1 ? dwi(`${benar} rapi, ${salah} tidak dikenali`, `${benar} tidied, ${salah} not recognised`) : dwi('Hasil', 'Result')} value={hasil} /></div>
    </Alat>
  );
}
