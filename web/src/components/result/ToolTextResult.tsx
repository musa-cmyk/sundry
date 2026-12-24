import { Box, TextField } from '@mui/material';
import { useContext } from 'react';
import mime from 'mime';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import InputHeader from '../InputHeader';
import ResultFooter from './ResultFooter';
import { Tunggu } from './Tunggu';
import { replaceSpecialCharacters } from '@utils/string';
import { useTranslation } from 'react-i18next';
import { tx, pesanGalat } from 'sundry/tx';
import { bagikan, salinTeks, simpan } from 'sundry/berkas';

export default function ToolTextResult({ title = tx('Result'), value, extension = 'txt', keepSpecialCharacters, loading, kode = false }: {
  title?: string;
  value: string;
  extension?: string;
  keepSpecialCharacters?: boolean;
  loading?: boolean;
  kode?: boolean;
}) {
  const { t } = useTranslation();
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const teks = tx(value ?? '');
  const tampil = keepSpecialCharacters ? teks : replaceSpecialCharacters(teks);
  const blob = () => new Blob([teks], { type: mime.getType(extension) || 'text/plain' });
  const nama = `sundry.${extension}`;
  const galat = (e: unknown) => showSnackBar(pesanGalat(e), 'error');

  return (
    <Box component="section">
      <InputHeader title={title || t('toolTextResult.result')} />
      {loading ? <Tunggu teks={t('toolTextResult.loading')} /> : (
        <TextField
          value={tampil} multiline minRows={4} maxRows={16}
          inputProps={{ readOnly: true, 'data-testid': 'text-result', 'aria-label': title, ...(kode ? { style: { fontFamily: 'ui-monospace, monospace', fontSize: 14, lineHeight: 1.55 } } : {}) }}
        />
      )}
      <ResultFooter
        utama="salin" disabled={!value || loading}
        handleCopy={() => salinTeks(teks).then(() => showSnackBar(t('toolTextResult.copied'), 'success')).catch(galat)}
        handleDownload={() => void simpan(blob(), nama)}
        handleShare={() => void bagikan(blob(), nama).catch(galat)}
      />
    </Box>
  );
}
