import { createTheme, Theme } from '@mui/material';

/** Palet Olahin: kertas dingin, tinta biru-hitam, satu aksen kobalt. Sama dengan ui/Tema.kt di Android. */
const TERANG = {
  latar: '#F5F6F8', kertas: '#FFFFFF', lembut: '#ECEEF3', tinta: '#141A29',
  redup: '#5A6274', garis: '#DDE1E9', aksen: '#2747C7', diAksen: '#FFFFFF', aksenLembut: '#E6EBFB'
};
const GELAP = {
  latar: '#0E121B', kertas: '#161B27', lembut: '#1E2432', tinta: '#E8EBF3',
  redup: '#9AA3B7', garis: '#2A3142', aksen: '#A9BBFF', diAksen: '#0E1840', aksenLembut: '#222C4E'
};

const buat = (gelap: boolean): Theme => {
  const w = gelap ? GELAP : TERANG;
  return createTheme({
    palette: {
      mode: gelap ? 'dark' : 'light',
      primary: { main: w.aksen, contrastText: w.diAksen },
      secondary: { main: w.redup },
      error: { main: gelap ? '#FFB0A6' : '#B3261E' },
      success: { main: gelap ? '#8FD6A8' : '#1D6B3C' },
      text: { primary: w.tinta, secondary: w.redup },
      divider: w.garis,
      background: {
        default: w.latar, paper: w.kertas, hover: w.lembut,
        lightSecondary: w.lembut, darkSecondary: w.aksenLembut
      }
    },
    shape: { borderRadius: 4 },
    typography: {
      fontFamily: '"Schibsted Grotesk Variable", system-ui, sans-serif',
      fontSize: 14.5,
      h1: { fontSize: 30, fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.12 },
      h2: { fontSize: 18, fontWeight: 650, letterSpacing: '-0.01em', lineHeight: 1.3 },
      h3: { fontSize: 15, fontWeight: 650, lineHeight: 1.35 },
      body1: { fontSize: 15.5, lineHeight: 1.5 },
      body2: { fontSize: 13.5, lineHeight: 1.5 },
      caption: { fontSize: 12.5, lineHeight: 1.45 },
      button: { textTransform: 'none', fontWeight: 600, fontSize: 15, letterSpacing: 0 }
    },
    zIndex: { snackbar: 1600 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { WebkitTextSizeAdjust: '100%', scrollPaddingTop: 72 },
          body: { overscrollBehaviorY: 'none', WebkitTapHighlightColor: 'transparent', overflowX: 'hidden' }
        }
      },
      MuiButtonBase: { defaultProps: { disableRipple: false } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { minHeight: 46, borderRadius: 12, paddingInline: 16 },
          outlined: { borderColor: w.garis, color: w.tinta }
        }
      },
      MuiIconButton: { styleOverrides: { root: { width: 44, height: 44 } } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { backgroundColor: w.kertas, borderRadius: 12, fontSize: 16 },
          notchedOutline: { borderColor: w.garis }
        }
      },
      MuiTextField: { defaultProps: { fullWidth: true } },
      MuiSelect: { defaultProps: { fullWidth: true } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: `1px solid ${w.garis}` } } },
      MuiAccordion: {
        defaultProps: { disableGutters: true, elevation: 0, square: true },
        styleOverrides: { root: { background: 'transparent', borderTop: `1px solid ${w.garis}`, '&:before': { display: 'none' } } }
      },
      MuiAccordionSummary: { styleOverrides: { root: { paddingInline: 0, minHeight: 56 } } },
      MuiAccordionDetails: { styleOverrides: { root: { paddingInline: 0, paddingBottom: 20 } } }
    }
  });
};

export const lightTheme = buat(false);
export const darkTheme = buat(true);
