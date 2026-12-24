import React, { ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import InputHeader from '../InputHeader';
import InputFooter from './InputFooter';
import { BaseFileInputProps } from './file-input-utils';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';
import { isAcceptedFile } from '../../hooks/useFileDrop';
import { Bingkai, JenisMasukan, ZonaPilih } from './ZonaPilih';
import { terlaluBesar, ukuranTeks } from 'sundry/berkas';
import { useKirimanBerkas } from 'sundry/masuk';
import { useTranslation } from 'react-i18next';

interface Props extends BaseFileInputProps {
  children: (props: { preview: string | undefined }) => ReactNode;
  type: JenisMasukan;
}

const EKSTENSI: Record<JenisMasukan, RegExp> = {
  image: /\.(png|jpe?g|webp|gif|bmp|svg|hei[cf]|avif)$/i, video: /\.(mp4|mkv|mov|webm|avi|3gp|m4v|ogv)$/i,
  audio: /\.(mp3|wav|aac|m4a|ogg|opus|flac|wma|amr|aiff?)$/i, pdf: /\.pdf$/i
};

export default function BaseFileInput({ value, onChange, accept, title, children, type }: Props) {
  const { t } = useTranslation();
  const [preview, setPreview] = useState<string | null>(null);
  const pilih = useRef<HTMLInputElement>(null);
  const { showSnackBar } = useContext(CustomSnackBarContext);

  useEffect(() => {
    if (!value) return setPreview(null);
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const terima = (file?: File) => {
    if (!file) return;
    // Pemilih Android kadang mengirim jenis kosong atau umum, jadi nama berkasnya ikut diperiksa.
    const umum = !file.type || file.type === 'application/octet-stream';
    if (!isAcceptedFile(file, accept) && !(umum && EKSTENSI[type].test(file.name)))
      return showSnackBar(t('toolMultipleInput.invalidFileType'), 'error');
    const besar = terlaluBesar([file]);
    if (besar) return showSnackBar(besar, 'error');
    onChange(umum && type === 'pdf' ? new File([file], file.name, { type: 'application/pdf' }) : file);
  };
  useKirimanBerkas(
    (nama, mime) => (type === 'pdf' ? mime === 'application/pdf' : mime.startsWith(type + '/')) || EKSTENSI[type].test(nama),
    (f) => terima(f[0])
  );
  const buka = () => pilih.current?.click();

  return (
    <Box component="section">
      <InputHeader title={title || t('toolMultipleInput.inputTitle', { type })} />
      {preview && value ? (
        <>
          <Bingkai>{children({ preview })}</Bingkai>
          <Typography variant="body2" color="text.secondary" noWrap sx={{ mt: 0.75 }}>{value.name} · {ukuranTeks(value.size)}</Typography>
          <InputFooter handleImport={buka} handleClear={() => onChange(null)} terisi />
        </>
      ) : (
        <ZonaPilih type={type} onClick={buka} />
      )}
      <input
        ref={pilih} hidden type="file" accept={accept.join(',')} data-masukan={type}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          terima(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </Box>
  );
}
