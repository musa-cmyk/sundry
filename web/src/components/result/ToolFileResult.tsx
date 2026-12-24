import { Box, Typography } from '@mui/material';
import { useContext } from 'react';
import InputHeader from '../InputHeader';
import ResultFooter from './ResultFooter';
import PratinjauBerkas, { jenis } from './PratinjauBerkas';
import { Kosong, Tunggu } from './Tunggu';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import { useTranslation } from 'react-i18next';
import { tx, pesanGalat } from 'sundry/tx';
import { bagikan, simpan, ukuranTeks } from 'sundry/berkas';

const denganEkstensi = (nama: string, ext?: string) =>
  ext ? `${nama.includes('.') ? nama.slice(0, nama.lastIndexOf('.')) : nama}.${ext}` : nama;

export default function ToolFileResult({ title = tx('Result'), value, extension, loading, loadingText }: {
  title?: string;
  value: File | null;
  extension?: string;
  loading?: boolean;
  loadingText?: string;
}) {
  const { t } = useTranslation();
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const galat = (e: unknown) => showSnackBar(pesanGalat(e), 'error');
  const nama = value ? denganEkstensi(value.name, extension) : '';

  const salin = async () => {
    if (!value) return;
    await navigator.clipboard.write([new ClipboardItem({ [value.type]: new Blob([value], { type: value.type }) })]);
    showSnackBar(t('toolFileResult.copied'), 'success');
  };
  return (
    <Box component="section" data-ada-hasil={!!value && !loading}>
      <InputHeader title={title || t('toolFileResult.result')} />
      {loading ? <Tunggu teks={loadingText} /> : value ? (
        <>
          <PratinjauBerkas file={value} />
          <Typography variant="body2" color="text.secondary" noWrap sx={{ mt: 0.75 }}>{nama} · {ukuranTeks(value.size)}</Typography>
          <ResultFooter
            handleDownload={() => void simpan(value, nama)}
            handleShare={() => void bagikan(value, nama).catch(galat)}
            handleCopy={() => void salin().catch(galat)}
            hideCopy={jenis(value) !== 'image'}
          />
        </>
      ) : <Kosong />}
    </Box>
  );
}
