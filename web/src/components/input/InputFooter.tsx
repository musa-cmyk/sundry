import { Button, Stack } from '@mui/material';
import { Ikon } from 'sundry/Ikon';
import { dwi } from 'sundry/tx';

export default function InputFooter({ handleImport, handlePaste, handleClear, terisi }: {
  handleImport: () => void;
  handlePaste?: () => void;
  handleCopy?: () => void;
  handleClear?: () => void;
  terisi?: boolean;
}) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ mt: 0.5, ml: -1, '& .MuiButton-root': { whiteSpace: 'nowrap', px: 1.25, minWidth: 0 } }}>
      {handlePaste && <Button size="small" onClick={handlePaste} startIcon={<Ikon nama="clipboard-text" ukuran={18} />}>{dwi('Tempel', 'Paste')}</Button>}
      <Button size="small" onClick={handleImport} startIcon={<Ikon nama="folder-open" ukuran={18} />}>
        {terisi ? dwi('Ganti', 'Change') : dwi('Berkas', 'File')}
      </Button>
      {handleClear && <Button size="small" onClick={handleClear} startIcon={<Ikon nama="x" ukuran={18} />}>{dwi('Kosongkan', 'Clear')}</Button>}
    </Stack>
  );
}
