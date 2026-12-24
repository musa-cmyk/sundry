import { Box } from '@mui/material';
import { useEffect, useState } from 'react';
import PratinjauPdf from '../PratinjauPdf';
import { Ikon } from 'sundry/Ikon';

export const jenis = (f: Blob) =>
  f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video'
    : f.type.startsWith('audio/') ? 'audio' : f.type.startsWith('application/pdf') ? 'pdf' : 'lain';

const KOTAK = 'repeating-conic-gradient(#d5d8df 0% 25%, #fff 0% 50%) 50% / 18px 18px';

export default function PratinjauBerkas({ file, tinggi = 340 }: { file: File; tinggi?: number }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  const j = jenis(file);
  return (
    <Box sx={{ borderRadius: 4, overflow: 'hidden', bgcolor: 'background.lightSecondary', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 90 }}>
      {j === 'image' && url && <img src={url} alt={file.name} style={{ maxWidth: '100%', maxHeight: tinggi, background: /png|webp|gif/.test(file.type) ? KOTAK : undefined, display: 'block' }} />}
      {j === 'video' && url && <video src={url} controls playsInline style={{ maxWidth: '100%', maxHeight: tinggi, display: 'block' }} />}
      {j === 'audio' && url && <audio src={url} controls style={{ width: '94%' }} />}
      {j === 'pdf' && <PratinjauPdf file={file} />}
      {j === 'lain' && <Ikon nama="file" ukuran={44} />}
    </Box>
  );
}
