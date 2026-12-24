import { BrowserRouter, useNavigate, useRoutes } from 'react-router-dom';
import routesConfig from '../config/routesConfig';
import Loading from './Loading';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { createElement, Suspense, useEffect, useMemo, useState } from 'react';
import { CustomSnackBarProvider } from '../contexts/CustomSnackBarContext';
import { SnackbarProvider } from 'notistack';
import { tools } from '../tools';
import { darkTheme, lightTheme } from '../config/muiConfig';
import { I18nextProvider } from 'react-i18next';
import i18n from '../i18n';
import { KonteksTema } from 'sundry/Kepala';
import { dengar, diAndroid, panggil } from 'sundry/native';
import { kembali, pasangNavigasi } from 'sundry/navigasi';
import { terimaKiriman } from 'sundry/masuk';
import { LembarKiriman, LembarSibuk, LembarTersimpan } from 'sundry/Lembar';

const rute = [...routesConfig, ...tools.map((t) => ({ path: t.path, element: createElement(t.component) }))];
const Rute = () => useRoutes(rute);

function Penghubung() {
  const pergi = useNavigate();
  useEffect(() => {
    pasangNavigasi(pergi);
    const lepas = [
      dengar('kembali', () => void panggil(kembali() ? 'tetap' : 'keluar')),
      dengar('masuk', (k) => {
        pergi('/');
        terimaKiriman({ berkas: k.berkas, teks: k.teks });
      })
    ];
    void panggil('siap');
    return () => lepas.forEach((f) => f());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

const sistemGelap = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
const awalGelap = () => {
  const t = localStorage.getItem('theme');
  return t === 'gelap' || (t !== 'terang' && sistemGelap());
};

export default function App() {
  const [gelap, setGelap] = useState(awalGelap);
  useEffect(() => dengar('tema', (k) => {
    localStorage.setItem('theme', k.gelap ? 'gelap' : 'terang');
    setGelap(k.gelap);
  }), []);
  useEffect(() => {
    if (diAndroid) return;
    const q = window.matchMedia('(prefers-color-scheme: dark)');
    const f = () => !localStorage.getItem('theme') && setGelap(q.matches);
    q.addEventListener('change', f);
    return () => q.removeEventListener('change', f);
  }, []);
  const tema = useMemo(() => ({
    gelap,
    ganti: () => {
      const baru = !gelap;
      localStorage.setItem('theme', baru ? 'gelap' : 'terang');
      setGelap(baru);
      void panggil('tema', { gelap: baru });
    }
  }), [gelap]);

  return (
    <I18nextProvider i18n={i18n}>
      <KonteksTema.Provider value={tema}>
        <ThemeProvider theme={gelap ? darkTheme : lightTheme}>
          <CssBaseline />
          <SnackbarProvider maxSnack={2} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
            <CustomSnackBarProvider>
              <BrowserRouter>
                <Penghubung />
                <Suspense fallback={<Loading />}><Rute /></Suspense>
                <LembarKiriman />
              </BrowserRouter>
              <LembarSibuk />
              <LembarTersimpan />
            </CustomSnackBarProvider>
          </SnackbarProvider>
        </ThemeProvider>
      </KonteksTema.Provider>
    </I18nextProvider>
  );
}
