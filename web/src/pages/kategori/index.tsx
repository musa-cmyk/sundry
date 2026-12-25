import { Box, Typography } from '@mui/material';
import { Navigate, useParams } from 'react-router-dom';
import { ALAT, KATEGORI, bagianAlat } from 'sundry/katalog';
import { BarisAlat } from 'sundry/BarisAlat';
import { KepalaDalam } from 'sundry/Kepala';
import { bahasa } from 'sundry/tx';

export default function HalamanKategori() {
  const { id } = useParams();
  const k = KATEGORI.find((x) => x.id === id);
  if (!k) return <Navigate to="/" replace />;
  const isi = ALAT.filter((a) => a.kategori === k.id);
  return (
    <Box component="main" sx={{ maxWidth: 640, mx: 'auto', pb: 6 }}>
      <KepalaDalam />
      <Box sx={{ px: 2.5 }}>
        <Typography variant="h1" sx={{ mt: 1, mb: 1.5 }}>{k.nama[bahasa() === 'en' ? 1 : 0]}</Typography>
        {[...new Set(isi.map(bagianAlat))].map((b) => (
          <Box key={b} component="section">
            {b && <Typography variant="h2" sx={{ mt: 3, mb: 0.25 }}>{b}</Typography>}
            {isi.filter((a) => bagianAlat(a) === b).map((a) => <BarisAlat key={a.jalur} alat={a} />)}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
