import { Box, Button, IconButton, Typography } from '@mui/material';
import { useContext, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import InputHeader from '../InputHeader';
import useFileDrop from '../../hooks/useFileDrop';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import { Ikon } from 'sundry/Ikon';
import { IKON_JENIS, JenisMasukan, ZonaPilih } from './ZonaPilih';
import { terlaluBesar, ukuranTeks } from 'sundry/berkas';
import { useKirimanBerkas } from 'sundry/masuk';
import { dwi } from 'sundry/tx';

export interface MasukanUrut {
  file: File;
  order: number;
  preview?: string;
}

/** Satu daftar untuk semua masukan banyak berkas: pilih, urutkan dengan tombol, hapus. */
export default function MasukanBanyak<M extends MasukanUrut>({ value, onChange, accept, title, type, siapkan }: {
  accept: string[];
  title?: string;
  type: JenisMasukan;
  value: M[];
  onChange: (files: M[]) => void;
  siapkan?: (f: File) => Promise<{ file: File; preview?: string }>;
}) {
  const { t } = useTranslation();
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const pilih = useRef<HTMLInputElement>(null);
  const urutkan = (d: MasukanUrut[]) => onChange(d.map((x, i) => ({ ...x, order: i })) as M[]);

  const { addFiles } = useFileDrop({
    accept,
    onFiles: async (files) => {
      const besar = terlaluBesar([...value.map((v) => v.file), ...files]);
      if (besar) return showSnackBar(besar, 'error');
      const baru: MasukanUrut[] = [];
      // Satu per satu: banyak foto HEIC sekaligus bisa menghabiskan memori HP.
      for (const f of files) baru.push({ order: 0, ...(siapkan ? await siapkan(f) : { file: f }) });
      urutkan([...value, ...baru]);
    }
  });
  useKirimanBerkas((_n, m) => (type === 'pdf' ? m === 'application/pdf' : m.startsWith(type + '/')), (f) => void addFiles(f), true);

  const pindah = (i: number, ke: number) => {
    const d = [...value];
    d.splice(ke, 0, d.splice(i, 1)[0]);
    urutkan(d);
  };
  const buang = (d: MasukanUrut[]) => d.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));

  return (
    <Box component="section">
      <InputHeader title={title || t('toolMultipleInput.inputTitle', { type })} />
      {value.map((v, i) => (
        <Box key={v.file.name + v.file.size + i} sx={{ display: 'flex', alignItems: 'center', gap: 1, borderBottom: 1, borderColor: 'divider', py: 0.75 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: 2, overflow: 'hidden', bgcolor: 'background.lightSecondary', color: 'primary.main', display: 'grid', placeItems: 'center', flex: 'none' }}>
            {v.preview ? <Box component="img" src={v.preview} alt="" sx={{ width: 44, height: 44, objectFit: 'cover' }} /> : <Ikon nama={IKON_JENIS[type]} ukuran={22} />}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" noWrap>{v.file.name}</Typography>
            <Typography variant="caption" color="text.secondary">{ukuranTeks(v.file.size)}</Typography>
          </Box>
          {i > 0 && (
            <IconButton onClick={() => pindah(i, i - 1)} aria-label={dwi(`Naikkan ${v.file.name}`, `Move ${v.file.name} up`)}><Ikon nama="arrow-up" ukuran={19} /></IconButton>
          )}
          <IconButton onClick={() => { buang([v]); urutkan(value.filter((_, k) => k !== i)); }} aria-label={t('toolMultipleInput.deleteFile') + ' ' + v.file.name}>
            <Ikon nama="x" ukuran={19} />
          </IconButton>
        </Box>
      ))}
      {value.length ? (
        <Box sx={{ display: 'flex', gap: 0.5, mt: 1, ml: -1 }}>
          <Button size="small" startIcon={<Ikon nama="plus" ukuran={18} />} onClick={() => pilih.current?.click()}>{dwi('Tambah', 'Add more')}</Button>
          <Button size="small" startIcon={<Ikon nama="x" ukuran={18} />} onClick={() => { buang(value); onChange([]); }}>{dwi('Kosongkan', 'Clear')}</Button>
        </Box>
      ) : (
        <ZonaPilih type={type} banyak onClick={() => pilih.current?.click()} />
      )}
      <input ref={pilih} hidden type="file" multiple accept={accept.join(',')} data-masukan={type}
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (files.length) await addFiles(files);
        }} />
    </Box>
  );
}
