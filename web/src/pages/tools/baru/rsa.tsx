import { Box, Button, Typography } from '@mui/material';
import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Catatan, Pilihan, usePesan } from 'sundry/Alat';
import { pasanganRsa } from 'sundry/alat/keamanan';
import { dwi } from 'sundry/tx';

export default function KunciRsa() {
  const [bit, setBit] = useState('3072');
  const [k, setK] = useState<{ umum: string; rahasia: string } | null>(null);
  const [jalan, setJalan] = useState(false);
  const galat = usePesan();
  return (
    <Alat>
      <Pilihan label={dwi('Ukuran kunci', 'Key size')} nilai={bit} pilih={(b) => { setBit(b); setK(null); }} isi={[['2048', '2048 bit'], ['3072', dwi('3072 bit, disarankan', '3072 bit, recommended')], ['4096', '4096 bit']]} />
      <Button id="proses" variant="contained" disabled={jalan} sx={{ minHeight: 54, fontSize: 17 }}
        onClick={() => { setJalan(true); void pasanganRsa(Number(bit)).then(setK).catch(galat).finally(() => setJalan(false)); }}>
        {jalan ? dwi('Membuat kunci…', 'Making keys…') : dwi('Buat pasangan kunci', 'Make a key pair')}
      </Button>
      <Catatan>{dwi('Kunci umum boleh dibagikan. Kunci pribadi jangan pernah dikirim ke siapa pun, dan tidak disimpan oleh Olahin.', 'You can share the public key. Never send the private key to anyone. Olahin does not keep it.')}</Catatan>
      <Box id="hasil" sx={{ display: 'grid', gap: 3 }}>
        {k ? <><ToolTextResult mentah kode title={dwi('Kunci umum', 'Public key')} value={k.umum} extension="pem" namaBerkas="kunci-umum.pem" /><ToolTextResult mentah kode rahasia title={dwi('Kunci pribadi', 'Private key')} value={k.rahasia} extension="pem" namaBerkas="kunci-pribadi.pem" /></>
          : <Typography color="text.secondary">{dwi('Kuncinya muncul di sini.', 'The keys appear here.')}</Typography>}
      </Box>
    </Alat>
  );
}
