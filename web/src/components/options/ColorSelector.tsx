import { Box, ButtonBase, InputAdornment, TextField, Typography } from '@mui/material';
import { dwi } from 'sundry/tx';

const CONTOH = ['#ffffff', '#000000', '#808080', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];

/** Pemilih warna untuk jari: contoh warna, kode warna, dan pemilih bawaan HP. */
export default function ColorSelector({ value = '#ffffff', onColorChange, description, inputProps, hex: hexTampil }: {
  value: string;
  onColorChange: (val: string) => void;
  description: string;
  inputProps?: Record<string, string>;
  /** Warna untuk kotak pemilih, kalau `value` bukan kode HEX (misalnya "merah"). */
  hex?: string;
}) {
  const hex = /^#[0-9a-f]{6}$/i.test(value) ? value : hexTampil ?? '#ffffff';
  return (
    <Box sx={{ mb: 1.75, '&:last-child': { mb: 0.5 } }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 0.5, mb: 1 }}>
        {CONTOH.map((w) => (
          <ButtonBase key={w} onClick={() => onColorChange(w)} aria-label={w} aria-pressed={value.toLowerCase() === w}
            sx={{ aspectRatio: '1', borderRadius: '50%', bgcolor: w, border: 1, borderColor: 'divider', minWidth: 0,
              outline: value.toLowerCase() === w ? '2px solid' : 'none', outlineColor: 'primary.main', outlineOffset: 2 }} />
        ))}
      </Box>
      <TextField size="small" value={value} onChange={(e) => onColorChange(e.target.value)}
        inputProps={{ autoCapitalize: 'none', spellCheck: false, 'aria-label': description, ...inputProps }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Box component="input" type="color" value={hex} aria-label={dwi('Pilih warna lain', 'Pick another colour')}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => onColorChange(e.target.value)}
                sx={{ width: 30, height: 30, p: 0, border: 0, bgcolor: 'transparent' }} />
            </InputAdornment>
          )
        }} />
      {description && <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.75 }}>{description}</Typography>}
    </Box>
  );
}
