import { Box, Typography } from '@mui/material';
import { useState } from 'react';
import { Alat, Kolom, TombolSalin } from 'sundry/Alat';
import { ejaRadio } from 'sundry/alat/teks';
import { bahasa, dwi } from 'sundry/tx';

export default function EjaanRadio() {
  const [s, setS] = useState('');
  const h = ejaRadio(s, bahasa() === 'en');
  return (
    <Alat>
      <Kolom besar label={dwi('Nama, kode, atau pelat nomor', 'Name, code or number plate')} nilai={s} ubah={(v) => setS(v.slice(0, 500))} placeholder="AD 4321 BC" inputProps={{ spellCheck: false }} />
      <Box id="hasil" aria-live="polite">
        {h.map(([c, k], i) => (
          <Box key={i} sx={{ display: 'flex', alignItems: 'baseline', gap: 2, py: 0.9, borderTop: 1, borderColor: 'divider' }}>
            <Typography sx={{ width: 32, fontSize: 22, fontWeight: 700, color: 'primary.main' }}>{c}</Typography>
            <Typography sx={{ fontSize: 19 }}>{k}</Typography>
          </Box>
        ))}
        <Box sx={{ mt: 2 }}><TombolSalin teks={h.map((x) => x[1]).join(' ')} /></Box>
      </Box>
    </Alat>
  );
}
