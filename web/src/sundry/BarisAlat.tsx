import { Box, ButtonBase, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { validNamespaces } from '../i18n';
import { Ikon } from './Ikon';
import type { Alat } from './katalog';

export function BarisAlat({ alat, ringkas = false }: { alat: Alat; ringkas?: boolean }) {
  const { t } = useTranslation(validNamespaces);
  const pergi = useNavigate();
  return (
    <ButtonBase
      onClick={() => pergi('/' + alat.jalur)}
      data-alat={alat.jalur}
      sx={{
        width: '100%', textAlign: 'left', justifyContent: 'flex-start', gap: 2,
        py: ringkas ? 1.25 : 1.6, borderBottom: 1, borderColor: 'divider', alignItems: 'center'
      }}
    >
      <Box sx={{ color: 'primary.main' }}><Ikon nama={alat.ikon} ukuran={26} /></Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="h3" component="span" display="block">{t(alat.asli.name)}</Typography>
        {!ringkas && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.2 }}>
            {t(alat.asli.shortDescription)}
          </Typography>
        )}
      </Box>
    </ButtonBase>
  );
}
