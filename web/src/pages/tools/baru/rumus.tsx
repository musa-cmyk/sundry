import { Box, ButtonBase } from '@mui/material';
import { useRef, useState } from 'react';
import { Alat, Catatan, Jawaban, Kolom, coba } from 'sundry/Alat';
import { siapkanRumus, tulisAngka } from 'sundry/alat/angka';
import { hitungRumus } from 'sundry/alat/rumus';
import { dwi } from 'sundry/tx';

const TOMBOL = ['+', '−', '×', '÷', '(', ')', '√(', '²', '^', '%', 'π', dwi(';', ',')];
export default function Rumus() {
  const [r, setR] = useState('');
  const kotak = useRef<HTMLInputElement>(null);
  const [h, galat] = coba(() => (r.trim() ? hitungRumus(r) : null));
  const sisip = (t: string) => {
    const e = kotak.current, i = e?.selectionStart ?? r.length, j = e?.selectionEnd ?? i;
    setR(r.slice(0, i) + t + r.slice(j));
    requestAnimationFrame(() => { e?.focus(); e?.setSelectionRange(i + t.length, i + t.length); });
  };
  const dibaca = siapkanRumus(r);
  return (
    <Alat>
      <Kolom besar kode label={dwi('Rumus', 'Formula')} nilai={r} ubah={setR} inputRef={kotak} placeholder={dwi('(25.000 × 3) + 10%', '(25,000 × 3) + 10%')} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 0.75 }}>
        {TOMBOL.map((t) => (
          <ButtonBase key={t} onMouseDown={(e) => e.preventDefault()} onClick={() => sisip(t)} sx={{ minHeight: 46, borderRadius: 2.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper', fontSize: 19, fontFamily: 'inherit' }}>{t}</ButtonBase>
        ))}
      </Box>
      <Jawaban label={dwi('Hasil', 'Result')} nilai={h === null ? '' : tulisAngka(h, 10)} galat={galat} salin={h === null ? '' : tulisAngka(h, 10)}
        catatan={h !== null && dibaca.replace(/\s/g, '') !== r.replace(/\s/g, '') ? dwi('Dibaca sebagai ', 'Read as ') + dibaca : ''} />
      <Catatan>{dwi('Bisa juga memakai sqrt, sin, cos, log, round, min, dan max. Pisahkan beberapa nilai dengan titik koma, misalnya max(1,5; 2). Sudut memakai radian.', 'You can also use sqrt, sin, cos, log, round, min and max. Angles are in radians.')}</Catatan>
    </Alat>
  );
}
