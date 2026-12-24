import { Box, ButtonBase, Typography } from '@mui/material';
import { Ikon } from 'sundry/Ikon';
import { dwi } from 'sundry/tx';

export type JenisMasukan = 'image' | 'video' | 'audio' | 'pdf';
export const NAMA_JENIS: Record<JenisMasukan, string> = {
  image: dwi('gambar', 'image'), video: dwi('video', 'video'), audio: dwi('audio', 'audio'), pdf: 'PDF'
};
export const IKON_JENIS: Record<JenisMasukan, string> = {
  image: 'image', video: 'film-strip', audio: 'music-notes', pdf: 'file-pdf'
};

/** Bidang besar untuk memilih berkas dengan jempol. */
export function ZonaPilih({ type, onClick, banyak = false }: { type: JenisMasukan; onClick: () => void; banyak?: boolean }) {
  return (
    <ButtonBase
      onClick={onClick} data-pilih={type}
      sx={{
        width: '100%', minHeight: banyak ? 132 : 172, borderRadius: 4, border: '1.5px dashed', borderColor: 'primary.main',
        bgcolor: 'background.darkSecondary', color: 'primary.main', flexDirection: 'column', gap: 1.25, px: 3
      }}
    >
      <Ikon nama={IKON_JENIS[type]} ukuran={36} />
      <Typography sx={{ fontWeight: 650, fontSize: 17 }}>
        {dwi(`Pilih ${NAMA_JENIS[type]}`, `Choose ${banyak ? NAMA_JENIS[type] + ' files' : /^[ai]/.test(NAMA_JENIS[type]) ? 'an ' + NAMA_JENIS[type] : 'a ' + NAMA_JENIS[type]}`)}
      </Typography>
      {banyak && <Typography variant="body2">{dwi('Bisa beberapa sekaligus', 'You can pick several')}</Typography>}
    </ButtonBase>
  );
}
export const Bingkai = ({ children }: { children: React.ReactNode }) => (
  <Box sx={{ borderRadius: 4, overflow: 'hidden', bgcolor: 'background.lightSecondary', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 120 }}>
    {children}
  </Box>
);
