import { Box, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { dwi } from 'sundry/tx';

/** WebView tidak punya penampil PDF, jadi halaman pertama digambar sendiri dengan pdf.js. */
export default function PratinjauPdf({ file }: { file: Blob }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [ket, setKet] = useState('');
  useEffect(() => {
    let batal = false;
    let tutup = () => {};
    setKet('');
    (async () => {
      const { bukaPdf } = await import('../lib/pdfjs');
      const tugas = bukaPdf(await file.arrayBuffer());
      tutup = () => void tugas.destroy();
      tugas.onPassword = () => {
        if (!batal) setKet(dwi('PDF ini terkunci dengan kata sandi', 'This PDF is locked with a password'));
        void tugas.destroy();
      };
      const dok = await tugas.promise;
      const hal = await dok.getPage(1);
      const asal = hal.getViewport({ scale: 1 });
      const vp = hal.getViewport({ scale: Math.min(2, (320 * Math.min(devicePixelRatio, 2)) / asal.width) });
      const c = kanvas.current;
      if (batal || !c) return;
      c.width = vp.width;
      c.height = vp.height;
      await hal.render({ canvas: c, canvasContext: c.getContext('2d')!, viewport: vp }).promise;
      if (!batal) setKet(dwi(`${dok.numPages} halaman`, `${dok.numPages} page${dok.numPages > 1 ? 's' : ''}`));
    })().catch(() => {
      if (!batal) setKet((k) => k || dwi('Pratinjau tidak tersedia', 'No preview'));
    });
    return () => {
      batal = true;
      tutup();
    };
  }, [file]);
  return (
    <Box sx={{ py: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
      <canvas ref={kanvas} width={0} height={0} style={{ maxWidth: 'min(80%, 260px)', maxHeight: 320, boxShadow: '0 1px 6px rgba(0,0,0,.25)', background: '#fff' }} />
      <Typography variant="body2" data-hal>{ket || ' '}</Typography>
    </Box>
  );
}
