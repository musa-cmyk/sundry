import { useEffect, useState } from 'react';
import { Alat, BarisSalin, Catatan } from 'sundry/Alat';
import { bacaAgen } from 'sundry/alat/perangkat';
import { dwi } from 'sundry/tx';

export default function InfoPerangkat() {
  const [, segarkan] = useState(0);
  useEffect(() => { const f = () => segarkan((n) => n + 1); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  const a = bacaAgen(navigator.userAgent), r = devicePixelRatio, tidak = dwi('Tidak diketahui', 'Unknown');
  return (
    <Alat>
      <BarisSalin kode={false} isi={[
        ['Android', a.android ?? tidak], [dwi('Model', 'Model'), a.model ?? tidak], ['Android System WebView', a.webview ?? tidak, dwi('Diperbarui lewat Play Store', 'Updated through the Play Store')],
        [dwi('Layar', 'Screen'), `${Math.round(screen.width * r)} × ${Math.round(screen.height * r)} ${dwi('piksel', 'pixels')}`], [dwi('Ruang tampilan', 'Viewport'), `${innerWidth} × ${innerHeight}`, dwi('Ukuran yang dipakai pembuat web, dalam piksel CSS', 'The size web makers work with, in CSS pixels')], [dwi('Kepadatan', 'Density'), `${Math.round(r * 100) / 100}×`],
        [dwi('Inti prosesor', 'Processor cores'), String(navigator.hardwareConcurrency || tidak)], [dwi('Bahasa', 'Language'), navigator.language], [dwi('Zona waktu', 'Time zone'), Intl.DateTimeFormat().resolvedOptions().timeZone || tidak]
      ]} />
      <Catatan>{dwi('Hanya ditampilkan di layar ini. Tidak ada yang dikirim atau disimpan.', 'Shown on this screen only. Nothing is sent or stored.')}</Catatan>
    </Alat>
  );
}
