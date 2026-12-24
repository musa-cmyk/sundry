import { useEffect, useMemo, useState } from 'react';
import { Box, Button, Typography, useTheme } from '@mui/material';
import { PDFViewer } from '@embedpdf/react-pdf-viewer';
import ToolPdfInput from '@components/input/ToolPdfInput';
import { bahasa, dwi } from 'sundry/tx';
import { Ikon } from 'sundry/Ikon';
import teksId from './id.json';

const WARNA = '#000000';
const alat = [
  { id: 'freeText', defaults: { fontColor: WARNA } },
  { id: 'freeTextCallout', defaults: { fontColor: WARNA } },
  { id: 'ink', defaults: { strokeColor: WARNA, color: WARNA, strokeWidth: 2, opacity: 1 } }
];
const vendor = () => new URL(import.meta.env.BASE_URL + 'vendor/embedpdf/', location.href).href;
const huruf = (nama: string, tebal: number) => ({ url: vendor() + 'fonts/' + nama, weight: tebal });

export default function PdfEditor() {
  const tema = useTheme();
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return setSrc(null);
    const u = URL.createObjectURL(file);
    setSrc(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  // Semua yang biasanya diambil EmbedPDF dari internet (mesin, font, stempel, webfont) dialihkan ke APK.
  const config = useMemo(() => {
    const latin = [huruf('NotoSans-Regular.ttf', 400), huruf('NotoSans-Bold.ttf', 700)];
    const arab = [huruf('NotoNaskhArabic-Regular.ttf', 400), huruf('NotoNaskhArabic-Bold.ttf', 700)];
    return {
      src: src ?? undefined,
      wasmUrl: vendor() + 'pdfium.wasm',
      // Nomor = kode charset PDFium: 161 Yunani, 163 Vietnam, 178 Arab, 204 Kiril.
      fontFallback: { fonts: { 161: latin, 163: latin, 178: arab, 204: latin }, defaultFont: latin },
      stamp: { manifests: [] },
      fonts: { ui: null, signature: null },
      tabBar: 'never',
      theme: { preference: tema.palette.mode },
      annotations: { tools: alat },
      disabledCategories: ['document-print', 'document-open', 'document-close', 'document-fullscreen'],
      export: { defaultFileName: (file?.name.replace(/\.pdf$/i, '') ?? 'dokumen') + '-sunting.pdf' },
      i18n: bahasa() === 'id'
        ? { defaultLocale: 'id', fallbackLocale: 'en', locales: [{ code: 'id', name: 'Indonesia', translations: teksId }] }
        : { defaultLocale: 'en' }
    };
  }, [src, file, tema.palette.mode]);

  if (!src) {
    return (
      <Box id="tool">
        <ToolPdfInput value={file} onChange={setFile} accept={['application/pdf']} title={dwi('PDF asal', 'Input PDF')} />
        <Typography color="text.secondary" sx={{ mt: 2 }}>
          {dwi('Bisa untuk menulis catatan, menyorot, menggambar, mengisi formulir, dan membubuhkan tanda tangan.',
            'Write notes, highlight, draw, fill in forms and add your signature.')}
        </Typography>
      </Box>
    );
  }
  return (
    <Box id="tool" sx={{ mx: -2 }}>
      <Box sx={{ px: 2, pb: 1, display: 'flex', gap: 1, alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          {dwi('Selesai? Buka menu dokumen lalu pilih Simpan PDF.', 'Done? Open the document menu and choose Export.')}
        </Typography>
        <Button size="small" onClick={() => setFile(null)} startIcon={<Ikon nama="x" ukuran={18} />}>{dwi('Tutup', 'Close')}</Button>
      </Box>
      <Box data-editor-pdf sx={{ height: 'calc(100dvh - 130px)', minHeight: 420, borderTop: 1, borderColor: 'divider' }}>
        <PDFViewer key={src} config={config as never} style={{ height: '100%' }} />
      </Box>
    </Box>
  );
}
