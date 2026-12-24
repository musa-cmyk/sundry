import { Box, ButtonBase, IconButton, InputBase, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { validNamespaces } from '../../i18n';
import { ALAT, KATEGORI, cariAlat, type Alat } from 'sundry/katalog';
import { cari } from 'sundry/cari';
import { BarisAlat } from 'sundry/BarisAlat';
import { Ikon } from 'sundry/Ikon';
import { favorit, terakhir } from 'sundry/simpanan';
import { bahasa, dwi } from 'sundry/tx';
import { bukaLayar } from 'sundry/native';
import { KepalaUtama } from 'sundry/Kepala';

const Judul = ({ children }: { children: string }) => (
  <Typography variant="h2" component="h2" sx={{ mt: 4, mb: 0.5 }}>{children}</Typography>
);

const pilih = (jalur: string[]) =>
  jalur.map(cariAlat).filter((a): a is Alat => !!a);

export default function Home() {
  const { t } = useTranslation(validNamespaces);
  const pergi = useNavigate();
  // Kata pencarian disimpan di sesi supaya tetap ada setelah kembali dari alat.
  const [kata, setKata] = useState(() => sessionStorage.getItem('cari') ?? '');
  useEffect(() => sessionStorage.setItem('cari', kata), [kata]);
  useEffect(() => {
    const kosongkan = () => setKata('');
    window.addEventListener('sundry:kosongkan', kosongkan);
    return () => window.removeEventListener('sundry:kosongkan', kosongkan);
  }, []);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const hasil = useMemo(() => (kata.trim() ? cari(kata, t as any) : null), [kata, t]);
  const suka = pilih(favorit());
  const baru = pilih(terakhir()).slice(0, 4);
  const en = bahasa() === 'en';

  return (
    <Box component="main" sx={{ maxWidth: 640, mx: 'auto', px: 2.5, pb: 6 }}>
      <KepalaUtama />
      <Typography variant="h1" sx={{ mt: 2.5, mb: 2, maxWidth: '11em' }}>
        {dwi('Mau mengerjakan apa?', 'What do you need done?')}
      </Typography>
      <Box
        sx={{
          display: 'flex', alignItems: 'center', gap: 1, bgcolor: 'background.paper', borderRadius: 3.5,
          border: 1.5, borderColor: 'text.primary', pl: 1.75, pr: 0.5, height: 56,
          '&:focus-within': { borderColor: 'primary.main', outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -1 }
        }}
      >
        <Ikon nama="magnifying-glass" ukuran={22} />
        <InputBase
          fullWidth value={kata} onChange={(e) => setKata(e.target.value)}
          placeholder={dwi('Aku mau mengecilkan foto', 'Make a photo smaller')}
          inputProps={{ 'aria-label': dwi('Cari alat', 'Search tools'), enterKeyHint: 'search', autoCapitalize: 'none', autoComplete: 'off' }}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLElement).blur()}
          sx={{ fontSize: 17 }}
        />
        {kata && (
          <IconButton onClick={() => setKata('')} aria-label={dwi('Kosongkan pencarian', 'Clear search')}>
            <Ikon nama="x" ukuran={20} />
          </IconButton>
        )}
      </Box>

      {hasil ? (
        <Box sx={{ mt: 1.5 }} aria-live="polite">
          {hasil.map((a) => <BarisAlat key={a.jalur} alat={a} />)}
          {!hasil.length && (
            <Box sx={{ py: 5 }}>
              <Typography variant="h2">{dwi('Belum ketemu', 'Nothing found')}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {dwi('Coba kata yang lebih pendek, misalnya "potong video" atau "gabung pdf".',
                  'Try fewer words, such as "trim video" or "merge pdf".')}
              </Typography>
            </Box>
          )}
        </Box>
      ) : (
        <>
          {suka.length > 0 && (
            <>
              <Judul>{dwi('Favorit', 'Favourites')}</Judul>
              {suka.map((a) => <BarisAlat key={a.jalur} alat={a} ringkas />)}
            </>
          )}
          {baru.length > 0 && (
            <>
              <Judul>{dwi('Terakhir dipakai', 'Recently used')}</Judul>
              {baru.map((a) => <BarisAlat key={a.jalur} alat={a} ringkas />)}
            </>
          )}
          <Judul>{dwi('Kategori', 'Categories')}</Judul>
          <Box component="nav">
            {KATEGORI.map((k) => {
              const jumlah = ALAT.filter((a) => a.kategori === k.id).length;
              return (
                <ButtonBase
                  key={k.id} onClick={() => pergi('/kategori/' + k.id)} data-kategori={k.id}
                  sx={{ width: '100%', justifyContent: 'flex-start', gap: 2, py: 1.6, borderBottom: 1, borderColor: 'divider' }}
                >
                  <Box sx={{ color: 'primary.main' }}><Ikon nama={k.ikon} ukuran={26} /></Box>
                  <Typography sx={{ flex: 1, textAlign: 'left', fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em' }}>
                    {k.nama[en ? 1 : 0]}
                  </Typography>
                  <Typography color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>{jumlah}</Typography>
                  <Box sx={{ color: 'text.secondary' }}><Ikon nama="caret-right" ukuran={18} /></Box>
                </ButtonBase>
              );
            })}
          </Box>
          <Box sx={{ mt: 4 }}>
            {([['dukung', 'coffee', dwi('Dukung Pengembang', 'Support the developer')],
              ['tentang', 'info', dwi('Tentang dan lisensi', 'About and licences')]] as const).map(([layar, ikon, nama]) => (
              <ButtonBase key={layar} onClick={() => bukaLayar(layar)}
                sx={{ width: '100%', justifyContent: 'flex-start', gap: 2, py: 1.4, borderRadius: 2 }}>
                <Box sx={{ color: 'text.secondary' }}><Ikon nama={ikon} ukuran={24} /></Box>
                <Typography>{nama}</Typography>
              </ButtonBase>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
