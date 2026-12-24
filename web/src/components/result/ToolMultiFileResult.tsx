import { Box, IconButton, Typography } from '@mui/material';
import InputHeader from '../InputHeader';
import ResultFooter from './ResultFooter';
import PratinjauBerkas from './PratinjauBerkas';
import { Kosong, Tunggu } from './Tunggu';
import { useTranslation } from 'react-i18next';
import { Ikon } from 'sundry/Ikon';
import { dwi, tx } from 'sundry/tx';
import { bagikan, simpan, ukuranTeks } from 'sundry/berkas';

export default function ToolMultiFileResult({ title = tx('Result'), value, zipFile, loading, loadingText }: {
  title?: string;
  value: File[];
  zipFile?: File | null;
  loading?: boolean;
  loadingText?: string;
}) {
  const { t } = useTranslation();
  const satu = value.length === 1 ? value[0] : null;
  const berkas = satu ?? zipFile;
  return (
    <Box component="section" data-ada-hasil={value.length > 0 && !loading}>
      <InputHeader title={title || t('toolMultiFileResult.result')} />
      {loading ? <Tunggu teks={loadingText || t('toolMultiFileResult.loading')} /> : value.length ? (
        <>
          {value.slice(0, 40).map((f, i) => (
            <Box key={f.name + i} sx={{ mb: 1.5 }}>
              <PratinjauBerkas file={f} tinggi={satu ? 340 : 200} />
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="body2" color="text.secondary" noWrap sx={{ flex: 1 }}>{f.name} · {ukuranTeks(f.size)}</Typography>
                {!satu && (
                  <IconButton data-simpan-satu onClick={() => void simpan(f, f.name)} aria-label={dwi(`Simpan ${f.name}`, `Save ${f.name}`)}>
                    <Ikon nama="download-simple" ukuran={20} />
                  </IconButton>
                )}
              </Box>
            </Box>
          ))}
          {value.length > 40 && <Typography variant="body2" sx={{ mb: 1 }}>{dwi(`dan ${value.length - 40} berkas lain di dalam ZIP`, `and ${value.length - 40} more in the ZIP`)}</Typography>}
          <ResultFooter
            downloadLabel={satu ? undefined : dwi('Simpan semua (ZIP)', 'Save all (ZIP)')}
            hideCopy disabled={!berkas}
            handleDownload={() => berkas && void simpan(berkas, berkas.name)}
            handleShare={() => berkas && void bagikan(berkas, berkas.name)}
          />
        </>
      ) : <Kosong />}
    </Box>
  );
}
