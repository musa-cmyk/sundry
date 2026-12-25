import { Button } from '@mui/material';
import { useState } from 'react';
import { Alat, BarisSalin, Catatan } from 'sundry/Alat';
import { buatUla } from 'sundry/alat/jaringan';
import { dwi } from 'sundry/tx';

export default function Ipv6Lokal() {
  const [u, setU] = useState(() => buatUla());
  return (
    <Alat>
      <Catatan>{dwi('Alamat ini untuk jaringan di rumah atau kantor saja. Angkanya acak, jadi hampir pasti tidak sama dengan jaringan lain.', 'These addresses are only for a home or office network. They are random, so they almost certainly match no other network.')}</Catatan>
      <BarisSalin isi={[[dwi('Awalan jaringan', 'Network prefix'), u.awalan, dwi('Simpan yang ini. Cukup dibuat sekali untuk satu jaringan.', 'Keep this one. Make it once per network.')], [dwi('Subnet pertama', 'First subnet'), u.subnet], [dwi('Contoh alamat router', 'Example router address'), u.contoh]]} />
      <Button variant="outlined" onClick={() => setU(buatUla())} sx={{ minHeight: 50 }}>{dwi('Buat yang baru', 'Make a new one')}</Button>
    </Alat>
  );
}
