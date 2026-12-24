import { Button, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Ikon } from 'sundry/Ikon';
import { dwi } from 'sundry/tx';

export default function ResultFooter({ handleDownload, handleShare, handleCopy, disabled, hideCopy, downloadLabel, utama = 'simpan' }: {
  handleDownload: () => void;
  handleShare?: () => void;
  handleCopy?: () => void;
  disabled?: boolean;
  hideCopy?: boolean;
  downloadLabel?: string;
  utama?: 'simpan' | 'salin';
}) {
  const { t } = useTranslation();
  const simpan = (
    <Button key="s" id="simpan" variant={utama === 'simpan' ? 'contained' : 'outlined'} disabled={disabled} onClick={handleDownload} sx={{ flex: '1 1 auto' }}
      startIcon={<Ikon nama="download-simple" ukuran={20} />}>{downloadLabel || t('resultFooter.download')}</Button>
  );
  const salin = !hideCopy && handleCopy && (
    <Button key="c" id="salin" variant={utama === 'salin' ? 'contained' : 'outlined'} disabled={disabled} onClick={handleCopy} sx={{ flex: '1 1 auto' }}
      startIcon={<Ikon nama="copy" ukuran={20} />}>{t('resultFooter.copy')}</Button>
  );
  return (
    <Stack direction="row" useFlexGap flexWrap="wrap" spacing={1} sx={{ mt: 1.25 }}>
      {utama === 'salin' ? [salin, simpan] : [simpan, salin]}
      {handleShare && (
        <Button variant="outlined" disabled={disabled} onClick={handleShare} sx={{ flex: '1 1 auto' }}
          startIcon={<Ikon nama="share-network" ukuran={20} />}>{dwi('Bagikan', 'Share')}</Button>
      )}
    </Stack>
  );
}
