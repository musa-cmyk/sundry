import { Box, Button, CircularProgress, Drawer, LinearProgress, Paper, Slide, Typography } from '@mui/material';
import { useContext, useEffect, useReducer, useState } from 'react';
import { BarisAlat } from './BarisAlat';
import { bagikanTersimpan, bukaTersimpan, saatGagalSimpan, saatTersimpan, type Tersimpan } from './berkas';
import { alatUntuk } from './katalog';
import { lihatKiriman, saatKiriman, terimaKiriman } from './masuk';
import { useSibuk } from './sibuk';
import { dwi, pesanGalat } from './tx';
import { Ikon } from './Ikon';
import { diAndroid } from './native';
import { CustomSnackBarContext } from '../contexts/CustomSnackBarContext';
import { useLocation } from 'react-router-dom';

const LACI = { sx: { borderRadius: '24px 24px 0 0', maxHeight: '82vh', px: 2.5, pt: 2.5, pb: 3, maxWidth: 640, mx: 'auto', '& > *': { flexShrink: 0 } } };

/** Setelah menyimpan: tempat berkasnya, tombol Buka dan Bagikan. */
export function LembarTersimpan() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [t, setT] = useState<Tersimpan | null>(null);
  const [tampil, setTampil] = useState(false);
  useEffect(() => saatTersimpan((x) => { setT(x); setTampil(true); }), []);
  useEffect(() => saatGagalSimpan((p) => showSnackBar(p, 'error')), [showSnackBar]);
  useEffect(() => {
    if (!tampil) return;
    const j = setTimeout(() => setTampil(false), 9000);
    return () => clearTimeout(j);
  }, [tampil, t]);
  const coba = (f: (t: Tersimpan) => Promise<unknown>) => t && f(t).catch((e) => showSnackBar(pesanGalat(e), 'error'));
  return (
    <Slide in={tampil} direction="up" unmountOnExit>
      <Paper role="status" elevation={8} data-tersimpan
        sx={{ position: 'fixed', left: 12, right: 12, bottom: 'calc(12px + env(safe-area-inset-bottom))', zIndex: 1500, borderRadius: 4, p: 2, maxWidth: 520, mx: 'auto' }}>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Box sx={{ color: 'success.main' }}><Ikon nama="check-circle" ukuran={28} /></Box>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="h3">{dwi('Tersimpan di Download/Olahin', 'Saved to Download/Olahin')}</Typography>
            <Typography variant="body2" color="text.secondary" noWrap>{t?.nama}</Typography>
          </Box>
        </Box>
        {diAndroid && (
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
            <Button fullWidth variant="contained" onClick={() => void coba(bukaTersimpan)}>{dwi('Buka', 'Open')}</Button>
            <Button fullWidth variant="outlined" onClick={() => void coba(bagikanTersimpan)}>{dwi('Bagikan', 'Share')}</Button>
          </Box>
        )}
      </Paper>
    </Slide>
  );
}

/** Pekerjaan video dan audio bisa lama: tampilkan kemajuan dan beri jalan untuk membatalkan. */
export function LembarSibuk() {
  const s = useSibuk();
  return (
    <Slide in={!!s} direction="up" unmountOnExit>
      <Paper elevation={8} role="status"
        sx={{ position: 'fixed', left: 12, right: 12, bottom: 'calc(12px + env(safe-area-inset-bottom))', zIndex: 1450, borderRadius: 4, p: 2, maxWidth: 520, mx: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <CircularProgress size={24} />
          <Typography sx={{ flex: 1 }}>
            {s?.persen == null ? dwi('Menyiapkan…', 'Getting ready…') : dwi(`Memproses ${s.persen}%`, `Working ${s.persen}%`)}
          </Typography>
          {s?.batal && <Button onClick={s.batal}>{dwi('Batalkan', 'Cancel')}</Button>}
        </Box>
        <LinearProgress variant={s?.persen == null ? 'indeterminate' : 'determinate'} value={s?.persen ?? 0} sx={{ mt: 1.5, borderRadius: 2, height: 6 }} />
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
          {dwi('Biarkan aplikasi terbuka sampai selesai.', 'Keep the app open until it finishes.')}
        </Typography>
      </Paper>
    </Slide>
  );
}

/** Berkas datang dari menu Bagikan aplikasi lain: tanyakan mau diapakan. */
export function LembarKiriman() {
  const [, segarkan] = useReducer((n: number) => n + 1, 0);
  const lokasi = useLocation();
  useEffect(() => saatKiriman(segarkan), []);
  const k = lihatKiriman();
  const buka = !!k && lokasi.pathname === '/';
  const pertama = k?.berkas[0];
  const alat = !k ? [] : alatUntuk(pertama?.mime ?? 'text/plain', pertama?.nama ?? '', (k.berkas.length ?? 0) > 1);
  const judul = !k ? '' : k.berkas.length > 1 ? dwi(`${k.berkas.length} berkas`, `${k.berkas.length} files`) : pertama?.nama ?? dwi('Teks yang dibagikan', 'Shared text');
  return (
    <Drawer anchor="bottom" open={buka} onClose={() => terimaKiriman(null)} PaperProps={LACI}>
      <Typography variant="h2">{dwi('Mau diapakan?', 'What would you like to do?')}</Typography>
      <Typography variant="body2" color="text.secondary" noWrap sx={{ mb: 1 }}>{judul}</Typography>
      {alat.map((a) => <BarisAlat key={a.jalur} alat={a} ringkas />)}
      {!alat.length && <Typography sx={{ py: 3 }}>{dwi('Belum ada alat untuk berkas ini.', 'There is no tool for this file yet.')}</Typography>}
    </Drawer>
  );
}
