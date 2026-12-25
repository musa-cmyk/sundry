import { Typography } from '@mui/material';
import { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import { Alat, BarisSalin, Catatan, Galat } from 'sundry/Alat';
import { bukaSafelinks } from 'sundry/alat/teks';
import { dwi } from 'sundry/tx';

export default function Safelinks() {
  const [s, setS] = useState('');
  const h = bukaSafelinks(s);
  return (
    <Alat>
      <ToolTextInput kode title={dwi('Link atau isi email', 'Link or email text')} value={s} onChange={setS} placeholder="https://….safelinks.protection.outlook.com/?url=…" />
      {s.trim() && !h.length ? <Galat>{dwi('Tidak ada link Safelinks di teks ini.', 'There is no Safelinks link in this text.')}</Galat>
        : h.length > 0 && <><Typography variant="h2">{dwi('Link aslinya', 'Original link')}</Typography><BarisSalin isi={h.map((x, i) => [h.length > 1 ? `${i + 1}. ${x.situs}` : dwi('Situs: ', 'Site: ') + x.situs, x.asli])} /></>}
      <Catatan>{dwi('Periksa nama situsnya sebelum dibuka. Alat ini hanya menampilkan tujuan link, tidak memastikan situsnya aman.', 'Check the site name before opening it. This tool only shows where the link goes, not whether it is safe.')}</Catatan>
    </Alat>
  );
}
