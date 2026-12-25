import { Box, TextField } from '@mui/material';
import { useContext } from 'react';
import mime from 'mime';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import InputHeader from '../InputHeader';
import ResultFooter from './ResultFooter';
import { Tunggu } from './Tunggu';
import { replaceSpecialCharacters } from '@utils/string';
import { useTranslation } from 'react-i18next';
import { tinggiKotak } from 'sundry/tinggi';
import { tx, pesanGalat } from 'sundry/tx';
import { bagikan, salinTeks, simpan } from 'sundry/berkas';

export default function ToolTextResult({ title = tx('Result'), value, extension = 'txt', keepSpecialCharacters, loading, kode = false, rahasia = false, mentah = false, namaBerkas, simpanSebagai }: {
  title?: string;
  value: string;
  extension?: string;
  keepSpecialCharacters?: boolean;
  loading?: boolean;
  kode?: boolean;
  /** Sandi, kunci, dan kode: disembunyikan dari pratinjau papan klip Android. */
  rahasia?: boolean;
  /** Isi milik pengguna: ditampilkan persis, tanpa diterjemahkan atau dirapikan. */
  mentah?: boolean;
  namaBerkas?: string;
  /** Isi berkas yang disimpan kalau berbeda dari yang tampil. */
  simpanSebagai?: { isi: string; nama: string };
}) {
  const { t } = useTranslation();
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const teks = mentah ? value ?? '' : tx(value ?? '');
  const tampil = keepSpecialCharacters || mentah ? teks : replaceSpecialCharacters(teks);
  const nama = simpanSebagai?.nama ?? namaBerkas ?? `olahin.${extension}`;
  const blob = () => new Blob([simpanSebagai?.isi ?? teks], { type: mime.getType(nama) || 'text/plain' });
  const galat = (e: unknown) => showSnackBar(pesanGalat(e), 'error');

  return (
    <Box component="section">
      <InputHeader title={title || t('toolTextResult.result')} />
      {loading ? <Tunggu teks={t('toolTextResult.loading')} /> : (
        <TextField
          value={tampil} multiline {...tinggiKotak(tampil, 4, 16)}
          inputProps={{ readOnly: true, 'data-testid': 'text-result', 'aria-label': title, ...(kode ? { style: { fontFamily: 'ui-monospace, monospace', fontSize: 14, lineHeight: 1.55 } } : {}) }}
        />
      )}
      <ResultFooter
        utama="salin" disabled={!value || loading}
        handleCopy={() => salinTeks(teks, rahasia).then(() => showSnackBar(t('toolTextResult.copied'), 'success')).catch(galat)}
        handleDownload={() => void simpan(blob(), nama)}
        handleShare={() => void bagikan(blob(), nama).catch(galat)}
      />
    </Box>
  );
}
