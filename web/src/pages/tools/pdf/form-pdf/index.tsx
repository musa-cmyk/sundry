import { Box, Button, TextField, Typography } from '@mui/material';
import { useContext, useEffect, useRef, useState } from 'react';
import { Rnd } from 'react-rnd';
import { useTranslation } from 'react-i18next';
import ToolPdfInput from '@components/input/ToolPdfInput';
import ToolFileResult from '@components/result/ToolFileResult';
import { CustomSnackBarContext } from '../../../../contexts/CustomSnackBarContext';
import { Ikon } from 'sundry/Ikon';
import { dwi, pesanGalat } from 'sundry/tx';
import { bukaPdf } from 'lib/pdfjs';
import { buatFormulir, Isian } from './service';

/**
 * OmniTools memakai seret-dan-lepas HTML5 yang tidak bekerja di layar sentuh. Di sini isian ditambahkan
 * dengan ketukan, lalu digeser dan diubah ukurannya dengan jari.
 */
const JENIS: { type: Isian['type']; ikon: string; kunci: string; w: number; h: number }[] = [
  { type: 'text', ikon: 'textbox', kunci: 'text', w: 0.4, h: 0.035 },
  { type: 'textarea', ikon: 'paragraph', kunci: 'textarea', w: 0.55, h: 0.1 },
  { type: 'checkbox', ikon: 'check-square', kunci: 'checkbox', w: 0.05, h: 0.035 },
  { type: 'radio', ikon: 'radio-button', kunci: 'radio', w: 0.05, h: 0.035 },
  { type: 'label', ikon: 'text-t', kunci: 'label', w: 0.35, h: 0.035 }
];

export default function PembuatFormulir() {
  const { t } = useTranslation('pdf');
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [file, setFile] = useState<File | null>(null);
  const [jumlah, setJumlah] = useState(0);
  const [hal, setHal] = useState(1);
  const [ukuran, setUkuran] = useState<{ w: number; h: number } | null>(null);
  const [isian, setIsian] = useState<Isian[]>([]);
  const [pilih, setPilih] = useState<string | null>(null);
  const [hasil, setHasil] = useState<File | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setIsian([]);
    setHal(1);
    setHasil(null);
    setUkuran(null);
    setJumlah(0);
  }, [file]);

  useEffect(() => {
    if (!file) return;
    let batal = false;
    let tutup = () => {};
    (async () => {
      const tugas = bukaPdf(await file.arrayBuffer());
      tutup = () => void tugas.destroy();
      const dok = await tugas.promise;
      const h = await dok.getPage(hal);
      const lebar = wadah.current?.clientWidth ?? 320;
      const asal = h.getViewport({ scale: 1 });
      const tampil = h.getViewport({ scale: lebar / asal.width });
      const vp = h.getViewport({ scale: (lebar / asal.width) * Math.min(2, devicePixelRatio) });
      const c = kanvas.current;
      if (batal || !c) return;
      c.width = vp.width;
      c.height = vp.height;
      await h.render({ canvas: c, canvasContext: c.getContext('2d')!, viewport: vp }).promise;
      if (batal) return;
      setJumlah(dok.numPages);
      setUkuran({ w: tampil.width, h: tampil.height });
    })().catch((e) => {
      if (!batal) showSnackBar(pesanGalat(e), 'error');
    });
    return () => {
      batal = true;
      tutup();
    };
  }, [file, hal, showSnackBar]);

  const ubah = (id: string, p: Partial<Isian>) => {
    setHasil(null);
    setIsian((d) => d.map((f) => (f.id === id ? { ...f, ...p } : f)));
  };
  const tambah = (j: (typeof JENIS)[number]) => {
    // Diletakkan di bagian halaman yang sedang terlihat, berurutan ke bawah.
    const r = wadah.current?.getBoundingClientRect();
    const terlihat = r && ukuran ? Math.max(0, (innerHeight * 0.35 - r.top) / ukuran.h) : 0.1;
    const id = Math.random().toString(36).slice(2, 8);
    const y = Math.min(0.88, Math.max(0.03, terlihat) + (isian.filter((f) => f.page === hal).length % 6) * 0.045);
    setHasil(null);
    setIsian((d) => [...d, { id, type: j.type, page: hal, x: 0.1, y, width: j.w, height: j.h }]);
    setPilih(id);
  };
  const aktif = isian.find((f) => f.id === pilih);
  const proses = async () => {
    if (!file) return;
    setSibuk(true);
    try {
      setHasil(await buatFormulir(file, isian));
    } catch (e) {
      showSnackBar(pesanGalat(e), 'error');
    } finally {
      setSibuk(false);
    }
  };

  return (
    <Box id="tool">
      <ToolPdfInput value={file} onChange={setFile} accept={['application/pdf']} title={dwi('PDF asal', 'Input PDF')} />
      {file && (
        <>
          <Typography variant="h2" sx={{ mt: 3, mb: 1 }}>{dwi('Ketuk untuk menambah isian', 'Tap to add a field')}</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, position: 'sticky', top: 56, zIndex: 15, bgcolor: 'background.default', py: 1 }}>
            {JENIS.map((j) => (
              <Button key={j.type} size="small" variant="outlined" data-isian={j.type} onClick={() => tambah(j)} disabled={!ukuran} startIcon={<Ikon nama={j.ikon} ukuran={18} />}>
                {t(`formBuilder.toolbox.${j.kunci}` as never)}
              </Button>
            ))}
          </Box>
          {aktif && (
            <Box sx={{ display: 'flex', gap: 1, my: 1, alignItems: 'center' }}>
              {aktif.type === 'checkbox' || aktif.type === 'radio' ? <Typography sx={{ flex: 1 }} variant="body2">{dwi('Geser ke tempatnya', 'Drag it into place')}</Typography> : (
                <TextField size="small" value={aktif.value ?? ''} onChange={(e) => ubah(aktif.id, { value: e.target.value })}
                  placeholder={aktif.type === 'label' ? dwi('Tulisan label', 'Label text') : dwi('Isi awal (opsional)', 'Initial value (optional)')} />
              )}
              <Button variant="outlined" color="error" onClick={() => { setIsian((d) => d.filter((f) => f.id !== aktif.id)); setPilih(null); }} aria-label={dwi('Hapus isian', 'Delete field')}>
                <Ikon nama="trash" ukuran={20} />
              </Button>
            </Box>
          )}
          <Box ref={wadah} onClick={() => setPilih(null)} sx={{ position: 'relative', bgcolor: '#fff', boxShadow: '0 1px 6px rgba(0,0,0,.3)', minHeight: 200, color: '#111' }}>
            <canvas ref={kanvas} style={{ width: '100%', display: 'block' }} />
            {ukuran && isian.filter((f) => f.page === hal).map((f) => (
              <Rnd
                key={f.id} bounds="parent" minWidth={18} minHeight={16}
                size={{ width: f.width * ukuran.w, height: f.height * ukuran.h }}
                position={{ x: f.x * ukuran.w, y: f.y * ukuran.h }}
                onDragStart={() => setPilih(f.id)}
                onDragStop={(_e, d) => ubah(f.id, { x: d.x / ukuran.w, y: d.y / ukuran.h })}
                onResizeStop={(_e, _d, ref, _x, pos) => ubah(f.id, { width: ref.offsetWidth / ukuran.w, height: ref.offsetHeight / ukuran.h, x: pos.x / ukuran.w, y: pos.y / ukuran.h })}
                resizeHandleStyles={{ bottomRight: { width: 28, height: 28, right: -14, bottom: -14 } }}
                enableResizing={{ bottomRight: true }}
                style={{ zIndex: pilih === f.id ? 3 : 2, touchAction: 'none' }}
              >
                <Box onClick={(e) => { e.stopPropagation(); setPilih(f.id); }} data-isian-di-halaman={f.type}
                  sx={{ width: '100%', height: '100%', border: pilih === f.id ? '2px solid #2747C7' : '1px solid #2747C7', borderRadius: f.type === 'radio' ? '50%' : '3px',
                    bgcolor: f.type === 'label' ? 'transparent' : 'rgba(39,71,199,.12)', fontSize: 11, overflow: 'hidden', whiteSpace: 'nowrap', px: 0.4, display: 'flex', alignItems: 'center', position: 'relative' }}>
                  {f.type === 'checkbox' || f.type === 'radio' ? '' : f.value || (f.type === 'label' ? 'Label' : '')}
                  {pilih === f.id && <Box sx={{ position: 'absolute', right: -1, bottom: -1, width: 9, height: 9, bgcolor: '#2747C7' }} />}
                </Box>
              </Rnd>
            ))}
          </Box>
          {jumlah > 1 && (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mt: 1 }}>
              <Button disabled={hal <= 1} onClick={() => { setHal(hal - 1); setPilih(null); }}>{dwi('Sebelumnya', 'Previous')}</Button>
              <Typography variant="body2">{hal} / {jumlah}</Typography>
              <Button disabled={hal >= jumlah} onClick={() => { setHal(hal + 1); setPilih(null); }}>{dwi('Berikutnya', 'Next')}</Button>
            </Box>
          )}
          <Button id="proses" variant="contained" fullWidth disabled={!isian.length || sibuk} onClick={() => void proses()} sx={{ mt: 2, minHeight: 54, fontSize: 17 }}>
            {dwi('Buat formulir', 'Create form')}
          </Button>
          {(hasil || sibuk) && <Box id="hasil" sx={{ mt: 3 }}><ToolFileResult title={dwi('Formulir PDF', 'PDF form')} value={hasil} loading={sibuk} /></Box>}
        </>
      )}
    </Box>
  );
}
