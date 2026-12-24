import { Box, CircularProgress, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { dwi } from 'sundry/tx';

export function Tunggu({ teks }: { teks?: string }) {
  const { t } = useTranslation();
  return (
    <Box role="status" sx={{ minHeight: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 4, bgcolor: 'background.lightSecondary', px: 3, textAlign: 'center' }}>
      <CircularProgress size={30} />
      <Typography variant="body2">{teks || t('toolFileResult.loading')}</Typography>
    </Box>
  );
}
export const Kosong = () => (
  <Box sx={{ minHeight: 84, display: 'grid', placeItems: 'center', borderRadius: 4, border: 1, borderColor: 'divider' }}>
    <Typography variant="body2" color="text.secondary">{dwi('Hasilnya muncul di sini', 'The result appears here')}</Typography>
  </Box>
);
