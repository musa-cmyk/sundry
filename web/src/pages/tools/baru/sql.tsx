import { MenuItem, TextField } from '@mui/material';
import { useState } from 'react';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import type { SqlLanguage } from 'sql-formatter';
import { Alat, Galat } from 'sundry/Alat';
import { usePekerja } from 'sundry/pekerja';
import { dwi } from 'sundry/tx';

const BAHASA: [SqlLanguage, string][] = [['sql', 'Umum'], ['mysql', 'MySQL'], ['mariadb', 'MariaDB'], ['postgresql', 'PostgreSQL'], ['sqlite', 'SQLite'], ['transactsql', 'SQL Server'], ['plsql', 'Oracle PL/SQL'], ['bigquery', 'BigQuery']];
export default function RapikanSql() {
  const [s, setS] = useState(''), [b, setB] = useState<SqlLanguage>('sql'), [besar, setBesar] = useState(true);
  const { hasil, galat, sibuk } = usePekerja<string>(s.trim() ? { jenis: 'sql', teks: s, bahasa: b, besar, spasi: 2 } : null);
  const baris = /line (\d+) column (\d+)/.exec(galat);
  return (
    <Alat>
      <ToolTextInput kode title="SQL" value={s} onChange={setS} placeholder="select nama, nilai from siswa where kelas='4A' order by nama" />
      <TextField select label={dwi('Jenis basis data', 'Database')} value={b} onChange={(e) => setB(e.target.value as SqlLanguage)}>
        {BAHASA.map(([k, n]) => <MenuItem key={k} value={k}>{k === 'sql' ? dwi('Umum', 'General') : n}</MenuItem>)}
      </TextField>
      <CheckboxWithDesc title={dwi('Kata perintah huruf besar', 'Capitalise keywords')} checked={besar} onChange={setBesar} />
      <div id="hasil">{galat ? <Galat>{baris ? dwi(`Ada bagian yang tidak dikenali di baris ${baris[1]}, huruf ke-${baris[2]}. Periksa lagi, atau pilih jenis basis datanya.`, `Something at line ${baris[1]}, column ${baris[2]} is not recognised. Check it, or choose the database.`) : galat}</Galat> : <ToolTextResult mentah kode loading={sibuk && !hasil} title={dwi('SQL rapi', 'Tidy SQL')} value={hasil ?? ''} namaBerkas="rapi.sql" />}</div>
    </Alat>
  );
}
