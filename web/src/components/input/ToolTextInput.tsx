import { Box, TextField } from '@mui/material';
import { useContext, useRef } from 'react';
import InputHeader from '../InputHeader';
import InputFooter from './InputFooter';
import { useTranslation } from 'react-i18next';
import { tinggiKotak } from 'sundry/tinggi';
import { tx, dwi } from 'sundry/tx';
import { useKirimanTeks } from 'sundry/masuk';
import { terlaluBesar } from 'sundry/berkas';
import { diAndroid, panggil } from 'sundry/native';
import { CustomSnackBarContext } from '../../contexts/CustomSnackBarContext';

export default function ToolTextInput({ value, onChange, title = tx('Input text'), placeholder, kode = false }: {
  title?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  kode?: boolean;
}) {
  const { t } = useTranslation();
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const pilih = useRef<HTMLInputElement>(null);
  useKirimanTeks(onChange);

  const tempel = async () => {
    try {
      const teks = diAndroid ? String((await panggil('tempel')).teks ?? '') : await navigator.clipboard.readText();
      if (teks) onChange(teks);
      else showSnackBar(dwi('Papan klip kosong.', 'The clipboard is empty.'), 'error');
    } catch {
      showSnackBar(dwi('Papan klip tidak bisa dibaca. Tekan lama di kotak teks lalu pilih Tempel.', 'Cannot read the clipboard. Long-press the box and choose Paste.'), 'error');
    }
  };

  return (
    <Box component="section">
      <InputHeader title={title || t('toolTextInput.input')} />
      <TextField
        value={value ?? ''} onChange={(e) => onChange(e.target.value)} multiline {...tinggiKotak(value, 5, 14)}
        placeholder={placeholder || t('toolTextInput.placeholder')}
        inputProps={{
          'data-testid': 'text-input', 'aria-label': title,
          ...(kode ? { spellCheck: false, autoCapitalize: 'none', autoCorrect: 'off', style: { fontFamily: 'ui-monospace, monospace', fontSize: 14, lineHeight: 1.55 } } : {})
        }}
      />
      <InputFooter handlePaste={() => void tempel()} handleImport={() => pilih.current?.click()} handleClear={value ? () => onChange('') : undefined} />
      <input ref={pilih} hidden type="file" data-masukan="teks"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          if (f.size > 20 * 1024 * 1024) return showSnackBar(terlaluBesar([new File([f], f.name)]) ?? '', 'error');
          onChange(await f.text());
        }} />
    </Box>
  );
}
