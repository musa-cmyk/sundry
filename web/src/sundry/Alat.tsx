/** Bagian tampilan bersama untuk alat buatan Olahin: hasil langsung saat mengetik, tombol Salin besar. */
import { Box, Button, ButtonBase, TextField, type TextFieldProps, Typography } from '@mui/material';
import { ReactNode, useContext, useRef } from 'react';
import { CustomSnackBarContext } from '../contexts/CustomSnackBarContext';
import { Ikon } from './Ikon';
import { salinTeks, ukuranTeks } from './berkas';
import { dwi, pesanGalat } from './tx';

/** Yang tampil dipotong supaya layar tidak tersendat; yang disalin tetap utuh. */
const ringkas = (s: string) => (s.length > 600 ? `${s.slice(0, 600)}…` : s);

export const MONO = 'ui-monospace, monospace';

/** Salin ke papan klip. `rahasia` untuk sandi, kunci, dan kode: Android menyembunyikan pratinjaunya. */
export function useSalin() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  return (teks: string, rahasia = false) =>
    void salinTeks(teks, rahasia)
      .then(() => showSnackBar(dwi('Disalin', 'Copied'), 'success'))
      .catch((e) => showSnackBar(pesanGalat(e), 'error'));
}
export function usePesan() {
  const { showSnackBar } = useContext(CustomSnackBarContext);
  return (e: unknown) => showSnackBar(pesanGalat(e), 'error');
}
/** [hasil, pesan]: kesalahan masukan ditulis di layar, bukan membuat alatnya berhenti. */
export function coba<T>(f: () => T): [T | null, string] {
  try {
    return [f(), ''];
  } catch (e) {
    const p = pesanGalat(e);
    return [null, p.length > 300 ? `${p.slice(0, 300)}…` : p];
  }
}

export const Alat = ({ children }: { children: ReactNode }) => <Box id="tool" sx={{ display: 'grid', gap: 2, '& > *': { minWidth: 0 } }}>{children}</Box>;

/** Pilihan cara kerja. Membungkus ke baris berikutnya, tidak digeser ke samping. */
export function Pilihan<T extends string>({ nilai, pilih, isi, label }: { nilai: T; pilih: (v: T) => void; isi: readonly (readonly [T, string])[]; label: string }) {
  return (
    <Box role="radiogroup" aria-label={label} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      {isi.map(([v, nama]) => (
        <ButtonBase
          key={v} role="radio" aria-checked={v === nilai} data-pilih={v} onClick={() => pilih(v)}
          sx={{
            typography: 'button', minHeight: 44, px: 1.75, borderRadius: 3, border: 1,
            borderColor: v === nilai ? 'primary.main' : 'divider',
            bgcolor: v === nilai ? 'primary.main' : 'background.paper',
            color: v === nilai ? 'primary.contrastText' : 'text.primary'
          }}
        >
          {nama}
        </ButtonBase>
      ))}
    </Box>
  );
}

export function Kolom({ label, nilai, ubah, kode, angka, besar, ...lain }: { label: string; nilai: string; ubah: (v: string) => void; kode?: boolean; angka?: boolean; besar?: boolean } & Omit<TextFieldProps, 'label' | 'value' | 'onChange'>) {
  return (
    <TextField
      label={label} value={nilai} onChange={(e) => ubah(e.target.value)} autoComplete="off" {...lain}
      inputProps={{
        'data-kolom': '', ...(angka ? { inputMode: 'decimal' } : {}), spellCheck: !kode && !angka,
        ...(kode ? { autoCapitalize: 'none', autoCorrect: 'off' } : {}), ...lain.inputProps,
        style: { fontSize: besar ? 20 : 16, ...(kode ? { fontFamily: MONO, fontSize: 15 } : {}) }
      }}
    />
  );
}

export const TombolSalin = ({ teks, rahasia, label = dwi('Salin', 'Copy') }: { teks: string; rahasia?: boolean; label?: string }) => {
  const s = useSalin();
  return (
    <Button id="salin" variant="contained" fullWidth disabled={!teks} onClick={() => s(teks, rahasia)} startIcon={<Ikon nama="copy" ukuran={20} />} sx={{ minHeight: 54, fontSize: 17 }}>
      {label}
    </Button>
  );
};

/** Satu jawaban utama: tulisan besar, penjelasan, lalu tombol Salin selebar layar. */
export function Jawaban({ label, nilai, catatan, galat, salin, rahasia, kode }: { label: string; nilai: string; catatan?: ReactNode; galat?: string; salin?: string; rahasia?: boolean; kode?: boolean }) {
  const pendek = nilai.length <= 14;
  return (
    <Box id="hasil" aria-live="polite" sx={{ mt: 1 }}>
      <Typography color="text.secondary">{label}</Typography>
      {galat ? <Galat>{galat}</Galat> : (
        <Typography data-nilai sx={{ fontSize: pendek ? 40 : 22, fontWeight: 700, letterSpacing: pendek ? '-0.03em' : '-0.01em', lineHeight: 1.2, overflowWrap: 'anywhere', ...(kode ? { fontFamily: MONO } : {}) }}>
          {ringkas(nilai) || '–'}
        </Typography>
      )}
      {catatan && !galat && <Typography component="div" color="text.secondary" sx={{ mt: 0.75 }}>{catatan}</Typography>}
      <Box sx={{ mt: 2 }}><TombolSalin teks={galat ? '' : salin ?? nilai} rahasia={rahasia} /></Box>
    </Box>
  );
}

/** Beberapa bentuk jawaban sekaligus. Seluruh barisnya bisa diketuk untuk menyalin. */
export function BarisSalin({ isi, rahasia, kode = true, tambahan }: { tambahan?: boolean; isi: (readonly [nama: string, nilai: string, catatan?: string])[]; rahasia?: boolean; kode?: boolean }) {
  const s = useSalin();
  return (
    <Box id={tambahan ? undefined : 'hasil'} aria-live="polite" sx={{ borderBottom: 1, borderColor: 'divider' }}>
      {isi.map(([nama, nilai, catatan]) => (
        <ButtonBase key={nama} disabled={!nilai} onClick={() => s(nilai, rahasia)} aria-label={dwi(`Salin ${nama}: ${ringkas(nilai)}`, `Copy ${nama}: ${ringkas(nilai)}`)}
          sx={{ width: '100%', textAlign: 'left', gap: 1.5, py: 1.25, borderTop: 1, borderColor: 'divider', alignItems: 'center' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary">{nama}</Typography>
            <Typography data-nilai sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap', fontWeight: kode ? 400 : 600, ...(kode ? { fontFamily: MONO, fontSize: 14.5 } : {}) }}>{ringkas(nilai) || '–'}</Typography>
            {catatan && <Typography variant="caption" color="text.secondary" display="block">{catatan}</Typography>}
          </Box>
          <Box sx={{ color: nilai ? 'primary.main' : 'text.disabled', p: 1 }}><Ikon nama="copy" ukuran={22} /></Box>
        </ButtonBase>
      ))}
    </Box>
  );
}

export const Galat = ({ children }: { children: ReactNode }) => (
  <Box role="alert" sx={{ display: 'flex', gap: 1, color: 'error.main', py: 0.5 }}>
    <Box sx={{ pt: 0.2 }}><Ikon nama="warning-circle" ukuran={20} /></Box><Typography sx={{ overflowWrap: 'anywhere', minWidth: 0 }}>{children}</Typography>
  </Box>
);
export const Benar = ({ children }: { children: ReactNode }) => (
  <Box role="status" data-benar sx={{ display: 'flex', gap: 1, color: 'success.main', py: 0.5 }}>
    <Box sx={{ pt: 0.2 }}><Ikon nama="check-circle" ukuran={20} /></Box><Typography fontWeight={600}>{children}</Typography>
  </Box>
);
export const Catatan = ({ children }: { children: ReactNode }) => (
  <Box sx={{ bgcolor: 'background.lightSecondary', borderRadius: 3, px: 1.75, py: 1.25 }}><Typography variant="body2">{children}</Typography></Box>
);
export const Berjajar = ({ children, kolom = '1fr 1fr' }: { children: ReactNode; kolom?: string }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: kolom, gap: 1.25, '& > *': { minWidth: 0 } }}>{children}</Box>
);

/** Tombol besar untuk memilih berkas apa pun. */
export function PilihBerkas({ berkas, pilih }: { berkas: File | null; pilih: (f: File | null) => void }) {
  const r = useRef<HTMLInputElement>(null);
  return (
    <>
      <ButtonBase onClick={() => r.current?.click()} sx={{ width: '100%', justifyContent: 'flex-start', textAlign: 'left', gap: 1.75, p: 1.75, borderRadius: 3.5, border: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Box sx={{ color: 'primary.main' }}><Ikon nama="folder-open" ukuran={26} /></Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="h3" noWrap>{berkas?.name ?? dwi('Pilih berkas', 'Choose a file')}</Typography>
          <Typography variant="body2" color="text.secondary">{berkas ? ukuranTeks(berkas.size) : dwi('Berkas apa pun. Tidak dikirim ke mana pun.', 'Any file. It never leaves your phone.')}</Typography>
        </Box>
      </ButtonBase>
      <input ref={r} hidden type="file" data-masukan="sidik" onChange={(e) => { pilih(e.target.files?.[0] ?? null); e.target.value = ''; }} />
    </>
  );
}

/** Daftar yang bisa dicari. Seluruh barisnya bisa diketuk untuk menyalin. */
export function DaftarSalin({ isi }: { isi: { judul: string; isi: string; salin: string; kode?: boolean; kepala?: string }[] }) {
  const s = useSalin();
  return (
    <Box id="hasil" aria-live="polite">
      {isi.map((x, i) => (
        <Box key={x.salin + i}>
          {x.kepala && x.kepala !== isi[i - 1]?.kepala && <Typography variant="h2" component="h2" sx={{ mt: i ? 3 : 0.5, mb: 1 }}>{x.kepala}</Typography>}
          <ButtonBase onClick={() => s(x.salin)} aria-label={dwi(`Salin ${x.salin}`, `Copy ${x.salin}`)} sx={{ width: '100%', textAlign: 'left', gap: 1.5, py: 1.25, borderTop: 1, borderColor: 'divider' }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography data-nilai sx={{ overflowWrap: 'anywhere', fontWeight: x.kode ? 500 : 650, ...(x.kode ? { fontFamily: MONO, fontSize: 14.5 } : {}) }}>{x.judul}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{x.isi}</Typography>
            </Box>
            <Box sx={{ color: 'primary.main', p: 1 }}><Ikon nama="copy" ukuran={20} /></Box>
          </ButtonBase>
        </Box>
      ))}
      {!isi.length && <Typography color="text.secondary" sx={{ py: 2 }}>{dwi('Tidak ditemukan. Coba kata lain.', 'Nothing found. Try another word.')}</Typography>}
    </Box>
  );
}
