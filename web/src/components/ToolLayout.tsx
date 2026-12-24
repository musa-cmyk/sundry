import { Box, IconButton, Typography } from '@mui/material';
import { ReactNode, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { validNamespaces } from '../i18n';
import type { FullI18nKey } from '../i18n';
import type { ToolCategory } from '@tools/defineTool';
import { KepalaDalam } from 'sundry/Kepala';
import { Ikon } from 'sundry/Ikon';
import { adalahFavorit, catatPakai, gantiFavorit } from 'sundry/simpanan';
import { AlatAktif } from 'sundry/AlatAktif';
import { dwi } from 'sundry/tx';

export default function ToolLayout({
  children,
  i18n,
  fullPath
}: {
  type: ToolCategory;
  fullPath: string;
  children: ReactNode;
  i18n?: { name: FullI18nKey; description: FullI18nKey; shortDescription: FullI18nKey };
}) {
  const { t } = useTranslation(validNamespaces);
  const [suka, setSuka] = useState(() => adalahFavorit(fullPath));
  useEffect(() => {
    catatPakai(fullPath);
    window.scrollTo(0, 0);
  }, [fullPath]);
  const judul = i18n ? t(i18n.name) : '';

  return (
    <AlatAktif.Provider value={fullPath}>
      <Box component="main" sx={{ maxWidth: 720, mx: 'auto', pb: 8 }}>
        <KepalaDalam judul={judul}>
          <IconButton
            onClick={() => { gantiFavorit(fullPath); setSuka(!suka); }}
            aria-pressed={suka}
            aria-label={suka ? dwi('Hapus dari favorit', 'Remove from favourites') : dwi('Tambah ke favorit', 'Add to favourites')}
            sx={{ color: suka ? 'primary.main' : 'text.secondary' }}
          >
            <Ikon nama={suka ? 'star-fill' : 'star'} ukuran={22} />
          </IconButton>
        </KepalaDalam>
        <Box sx={{ px: 2 }}>
          {i18n && (
            <Typography color="text.secondary" sx={{ mb: 2.5 }}>{t(i18n.shortDescription)}</Typography>
          )}
          {children}
        </Box>
      </Box>
    </AlatAktif.Provider>
  );
}
