import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from '@mui/material';
import { Fragment, useState } from 'react';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Berjajar, Benar, Galat, Kolom, MONO } from 'sundry/Alat';
import { Ikon } from 'sundry/Ikon';
import type { Cocok, HasilRegex } from 'sundry/alat/regex';
import { REGEX } from 'sundry/data/git';
import { usePekerja } from 'sundry/pekerja';
import { dwi } from 'sundry/tx';

const TAMPIL = 50;
function Sorot({ teks, cocok }: { teks: string; cocok: Cocok[] }) {
  let i = 0; const batas = 4000;
  const isi = cocok.filter((c) => c.akhir > c.awal && c.awal < batas).slice(0, 300).map((c, n) => {
    const x = <Fragment key={n}>{teks.slice(i, c.awal)}<Box component="mark" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', borderRadius: 0.75, px: 0.25 }}>{teks.slice(c.awal, Math.min(c.akhir, batas))}</Box></Fragment>;
    i = Math.min(c.akhir, batas); return x;
  });
  return <Box sx={{ fontFamily: MONO, fontSize: 14.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.7, bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 3, p: 1.5 }}>{isi}{teks.slice(i, batas)}{teks.length > batas && '…'}</Box>;
}
export default function UjiRegex() {
  const [pola, setPola] = useState(''), [teks, setTeks] = useState(''), [ganti, setGanti] = useState('');
  const [t, setT] = useState({ g: true, i: false, m: false, s: false, u: true });
  const tanda = (Object.keys(t) as (keyof typeof t)[]).filter((k) => t[k]).join('');
  const { hasil: h, galat } = usePekerja<HasilRegex>(pola && teks ? { jenis: 'regex', pola, tanda, teks, ganti: ganti || undefined } : null, 2500);
  const centang = (k: keyof typeof t, nama: string) => <CheckboxWithDesc title={nama} checked={t[k]} onChange={(v) => setT({ ...t, [k]: v })} />;
  return (
    <Alat>
      <Kolom kode label={dwi('Pola regex', 'Regex pattern')} nilai={pola} ubah={setPola} placeholder="\d{4}-\d{2}" />
      <Berjajar>{centang('g', dwi('Cari semua (g)', 'Find all (g)'))}{centang('i', dwi('Abaikan besar kecil (i)', 'Ignore case (i)'))}{centang('m', dwi('Per baris (m)', 'Line by line (m)'))}{centang('s', dwi('Titik lintas baris (s)', 'Dot spans lines (s)'))}</Berjajar>
      <ToolTextInput title={dwi('Teks yang diperiksa', 'Text to check')} value={teks} onChange={setTeks} />
      <Kolom kode label={dwi('Ganti dengan (boleh kosong)', 'Replace with (optional)')} nilai={ganti} ubah={setGanti} placeholder="$1" />
      <Box id="hasil" aria-live="polite" sx={{ display: 'grid', gap: 2, '& > *': { minWidth: 0 } }}>
        {galat && <Galat>{/Invalid regular/.test(galat) ? dwi(`Polanya belum benar. ${galat.split(': ').pop()}`, `The pattern is not valid. ${galat.split(': ').pop()}`) : galat}</Galat>}
        {h && (h.cocok.length ? <Benar>{h.lebih ? dwi(`Lebih dari ${h.cocok.length} cocok`, `More than ${h.cocok.length} matches`) : dwi(`${h.cocok.length} cocok`, h.cocok.length === 1 ? '1 match' : `${h.cocok.length} matches`)}</Benar> : <Typography color="text.secondary">{dwi('Tidak ada yang cocok.', 'No match.')}</Typography>)}
        {h && !!h.cocok.length && <Sorot teks={teks} cocok={h.cocok} />}
        {h && h.cocok.some((c) => c.kelompok.length) && (
          <Box>
            <Typography variant="h2" component="h2" sx={{ mb: 1 }}>{dwi('Isi kelompok', 'Groups')}</Typography>
            {h.cocok.slice(0, TAMPIL).map((c, n) => (
              <Box key={n} sx={{ py: 1.25, borderTop: 1, borderColor: 'divider' }}>
                <Typography sx={{ fontFamily: MONO, fontSize: 14.5, overflowWrap: 'anywhere' }}>{c.teks.slice(0, 300)}</Typography>
                {c.kelompok.map(([k, v]) => <Typography key={k} variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{k}: {v === null ? dwi('kosong', 'empty') : v.slice(0, 300)}</Typography>)}
              </Box>
            ))}
            {h.cocok.length > TAMPIL && <Typography variant="body2" color="text.secondary">{dwi(`Yang tampil ${TAMPIL} pertama.`, `Showing the first ${TAMPIL}.`)}</Typography>}
          </Box>
        )}
        {h?.ganti !== undefined && <ToolTextResult mentah title={dwi('Setelah diganti', 'After replacing')} value={h.ganti} />}
      </Box>
      <Accordion disableGutters elevation={0} sx={{ bgcolor: 'transparent', borderTop: 1, borderBottom: 1, borderColor: 'divider', '&:before': { display: 'none' } }}>
        <AccordionSummary expandIcon={<Ikon nama="caret-down" ukuran={20} />} sx={{ px: 0 }}><Typography fontWeight={650}>{dwi('Contekan', 'Cheat sheet')}</Typography></AccordionSummary>
        <AccordionDetails sx={{ px: 0 }}>
          {REGEX.map(([k, id, en]) => (
            <Box key={k} sx={{ display: 'grid', gridTemplateColumns: '118px 1fr', gap: 1.5, py: 0.75 }}><Typography sx={{ fontFamily: MONO, fontSize: 14.5 }}>{k}</Typography><Typography variant="body2">{dwi(id, en)}</Typography></Box>
          ))}
        </AccordionDetails>
      </Accordion>
    </Alat>
  );
}
