import { Box, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import { Alat, BarisSalin, Benar, Catatan, Galat, MONO, coba } from 'sundry/Alat';
import { bacaJwt } from 'sundry/alat/web';
import { dwi } from 'sundry/tx';

const Kotak = ({ judul, isi }: { judul: string; isi: unknown }) => (
  <Box>
    <Typography variant="h2" component="h2" sx={{ mb: 1 }}>{judul}</Typography>
    <Box component="pre" sx={{ m: 0, fontFamily: MONO, fontSize: 14, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 3, p: 1.5 }}>{JSON.stringify(isi, null, 2)}</Box>
  </Box>
);
export default function Jwt() {
  const [s, setS] = useState('');
  const [j, galat] = useMemo(() => coba(() => (s.trim() ? bacaJwt(s) : null)), [s]);
  return (
    <Alat>
      <ToolTextInput kode title={dwi('Token JWT', 'JWT')} value={s} onChange={setS} placeholder="eyJhbGciOi…" />
      <Catatan>{dwi('Alat ini hanya membaca isi token. Keasliannya tidak diperiksa, jadi jangan dipakai untuk memutuskan boleh masuk atau tidak.', 'This tool only reads the token. It does not check that it is genuine, so never use it to decide who may sign in.')}</Catatan>
      {galat && <Galat>{galat}</Galat>}
      {j && (
        <Box id="hasil" sx={{ display: 'grid', gap: 2, '& > *': { minWidth: 0 } }}>
          {j.status === 'berlaku' && <Benar>{dwi('Masa berlakunya belum habis', 'Not expired yet')}</Benar>}
          {j.status === 'habis' && <Galat>{dwi('Masa berlakunya sudah habis', 'This token has expired')}</Galat>}
          {j.status === 'belum' && <Galat>{dwi('Token ini belum mulai berlaku', 'This token is not valid yet')}</Galat>}
          {j.status === 'tanpa' && <Typography color="text.secondary">{dwi('Token ini tidak menyebut masa berlaku.', 'This token states no expiry.')}</Typography>}
          {j.tanpaKunci && <Galat>{dwi('Token ini tidak bertanda tangan, jadi siapa pun bisa membuatnya.', 'This token is unsigned, so anyone could have made it.')}</Galat>}
          {!!j.waktu.length && <BarisSalin tambahan kode={false} isi={j.waktu.map((x) => [x.nama, x.nilai] as const)} />}
          <Kotak judul={dwi('Isi', 'Content')} isi={j.isi} />
          <Kotak judul={dwi('Kepala', 'Header')} isi={j.kepala} />
        </Box>
      )}
    </Alat>
  );
}
