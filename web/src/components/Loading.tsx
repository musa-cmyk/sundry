import { Box, CircularProgress } from '@mui/material';
import { dwi } from 'sundry/tx';

export default function Loading() {
  return (
    <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
      <CircularProgress size={32} aria-label={dwi('Memuat', 'Loading')} />
    </Box>
  );
}
