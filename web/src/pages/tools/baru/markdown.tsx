import { Box } from '@mui/material';
import DOMPurify from 'dompurify';
import MarkdownIt from 'markdown-it';
import { useMemo, useState } from 'react';
import InputHeader from '@components/InputHeader';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Pilihan } from 'sundry/Alat';
import { bahasa, dwi } from 'sundry/tx';

const md = new MarkdownIt({ html: false, linkify: true, breaks: false });
const ubah = (s: string) => { md.set({ linkify: s.length < 30_000 }); return DOMPurify.sanitize(md.render(s)); };
const halaman = (isi: string) => `<!DOCTYPE html>\n<html lang="${bahasa()}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>body{max-width:42rem;margin:2rem auto;padding:0 1rem;font:1rem/1.6 system-ui,sans-serif}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:.4rem .7rem}pre{overflow:auto;background:#f4f4f6;padding:1rem}</style>\n</head>\n<body>\n${isi}</body>\n</html>\n`;
export default function Markdown() {
  const [s, setS] = useState('');
  const [lihat, setLihat] = useState<'rapi' | 'html'>('rapi');
  const h = useMemo(() => ubah(s), [s]);
  const lihatan = useMemo(() => (s.length > 30_000 ? ubah(s.slice(0, 20_000)) : h), [s, h]);
  return (
    <Alat>
      <ToolTextInput title="Markdown" value={s} onChange={setS} placeholder={dwi('# Judul\n\nTulisan **tebal** dan *miring*.\n\n- satu\n- dua', '# Title\n\n**Bold** and *italic* text.\n\n- one\n- two')} />
      <Pilihan label={dwi('Tampilan', 'View')} nilai={lihat} pilih={setLihat} isi={[['rapi', dwi('Pratinjau', 'Preview')], ['html', dwi('Kode HTML', 'HTML code')]]} />
      <div id="hasil">
        {lihat === 'rapi' && (
          <Box sx={{ mb: 3 }}>
            <InputHeader title={dwi('Pratinjau', 'Preview')} />
            <Box data-pratinjau dangerouslySetInnerHTML={{ __html: lihatan }} sx={{
              bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 3, px: 2, py: 0.5, minHeight: 90, overflowX: 'auto', overflowWrap: 'anywhere', wordBreak: /\S{2000}/.test(s) ? 'break-all' : 'normal', lineHeight: 1.6,
              '& h1, & h2, & h3': { lineHeight: 1.25, letterSpacing: '-0.015em', fontWeight: 700, my: 1.5 }, '& h1': { fontSize: 25 }, '& h2': { fontSize: 20 }, '& h3': { fontSize: 17 }, '& p': { my: 1.25 },
              '& ul': { listStyle: 'disc', pl: 3 }, '& ol': { listStyle: 'decimal', pl: 3 }, '& a': { color: 'primary.main' }, '& img': { maxWidth: '100%' }, '& blockquote': { m: 0, pl: 1.75, borderLeft: 3, borderColor: 'divider', color: 'text.secondary' },
              '& pre, & code': { fontFamily: 'ui-monospace, monospace', fontSize: 14 }, '& pre': { overflowX: 'auto', bgcolor: 'background.default', p: 1.25, borderRadius: 2 }, '& table': { borderCollapse: 'collapse' }, '& td, & th': { border: 1, borderColor: 'divider', px: 1, py: 0.5 }
            }} />
          </Box>
        )}
        <ToolTextResult mentah kode title={dwi('Kode HTML', 'HTML code')} value={h} simpanSebagai={h ? { isi: halaman(h), nama: 'markdown.html' } : undefined} />
      </div>
    </Alat>
  );
}
