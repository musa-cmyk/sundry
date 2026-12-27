import { Badge, Box, ButtonBase, IconButton, Typography } from '@mui/material';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Ikon } from './Ikon';
import { bukaLayar, dengar, diAndroid, panggil } from './native';
import { bahasa, dwi } from './tx';
import { kembali } from './navigasi';

export const KonteksTema = createContext<{ gelap: boolean; ganti: () => void }>({ gelap: false, ganti: () => {} });

let lencana = 0;

export function KepalaUtama() {
  const { gelap, ganti } = useContext(KonteksTema);
  const [n, setN] = useState(lencana);
  useEffect(() => dengar('lencana', (k) => { lencana = k.jumlah; setN(k.jumlah); }), []);
  const id = bahasa() === 'id';
  const gantiBahasa = async () => {
    const baru = id ? 'en' : 'id';
    localStorage.setItem('lang', baru);
    await panggil('bahasa', { bahasa: baru });
    location.reload();
  };
  return (
    <Box component="header" sx={{ display: 'flex', alignItems: 'center', pt: 1.25, mr: -1.25 }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 750, fontSize: 20, letterSpacing: '-0.03em', lineHeight: 1.1 }}>Olahin</Typography>
        <Typography sx={{ fontSize: 11.5, color: 'text.secondary', lineHeight: 1.3 }}>by musa-cmyk · <Box component="a" href="https://ruangdigital-id.vercel.app/" sx={{ color: 'inherit' }}>Ruang Digital</Box></Typography>
      </Box>
      <ButtonBase onClick={() => void gantiBahasa()} aria-label={dwi('Ganti bahasa ke Inggris', 'Switch language to Indonesian')}
        sx={{ height: 44, px: 1, borderRadius: 3, gap: 0.6, fontSize: 13.5, fontWeight: 650 }}>
        <Bendera id={id} />{id ? 'ID' : 'EN'}
      </ButtonBase>
      <IconButton onClick={ganti} aria-label={gelap ? dwi('Pakai tema terang', 'Use light theme') : dwi('Pakai tema gelap', 'Use dark theme')}>
        <Ikon nama={gelap ? 'sun' : 'moon'} ukuran={22} />
      </IconButton>
      <IconButton onClick={() => bukaLayar('bagikan')} aria-label={dwi('Bagikan aplikasi', 'Share the app')}>
        <Ikon nama="share-network" ukuran={22} />
      </IconButton>
      <IconButton onClick={() => bukaLayar('notif')} aria-label={dwi(`Notifikasi, ${n} belum dibaca`, `Notifications, ${n} unread`)}>
        <Badge badgeContent={n} color="error" max={9}><Ikon nama="bell" ukuran={22} /></Badge>
      </IconButton>
    </Box>
  );
}

/** Digambar sendiri karena emoji bendera tidak ada di semua HP. */
const Bendera = ({ id }: { id: boolean }) => (
  <svg width="20" height="14" viewBox="0 0 60 42" aria-hidden="true" style={{ borderRadius: 2, boxShadow: '0 0 0 1px rgba(128,128,128,.45)' }}>
    {id ? (
      <><path fill="#fff" d="M0 0h60v42H0z" /><path fill="#CE1126" d="M0 0h60v21H0z" /></>
    ) : (
      <><path fill="#012169" d="M0 0h60v42H0z" /><path stroke="#fff" strokeWidth="9" d="m0 0 60 42M60 0 0 42" />
        <path stroke="#C8102E" strokeWidth="4" d="m0 0 60 42M60 0 0 42" /><path stroke="#fff" strokeWidth="15" d="M30 0v42M0 21h60" />
        <path stroke="#C8102E" strokeWidth="9" d="M30 0v42M0 21h60" /></>
    )}
  </svg>
);

export function KepalaDalam({ judul, children }: { judul?: string; children?: ReactNode }) {
  return (
    <Box component="header"
      sx={{ position: 'sticky', top: 0, zIndex: 20, bgcolor: 'background.default', display: 'flex', alignItems: 'center', px: 1, minHeight: 56, gap: 0.5 }}>
      <IconButton onClick={kembali} aria-label={dwi('Kembali', 'Back')}><Ikon nama="arrow-left" ukuran={24} /></IconButton>
      <Typography noWrap sx={{ flex: 1, fontWeight: 650, fontSize: 16 }}>{judul}</Typography>
      {children}
    </Box>
  );
}
export { diAndroid };
