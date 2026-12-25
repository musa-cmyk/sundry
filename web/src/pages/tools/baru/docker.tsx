import { useMemo, useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, Catatan, Galat, coba } from 'sundry/Alat';
import { dockerKeCompose } from 'sundry/alat/docker';
import { dwi } from 'sundry/tx';

export default function DockerCompose() {
  const [s, setS] = useState('');
  const [h, galat] = useMemo(() => coba(() => (s.trim() ? dockerKeCompose(s) : null)), [s]);
  return (
    <Alat>
      <ToolTextInput kode title={dwi('Perintah docker run', 'docker run command')} value={s} onChange={setS} placeholder={'docker run -d --name web -p 8080:80 nginx'} />
      <div id="hasil">{galat ? <Galat>{galat}</Galat> : <ToolTextResult mentah kode title="compose.yaml" value={h?.yaml ?? ''} namaBerkas="compose.yaml" />}</div>
      {!galat && h?.catatan.slice(0, 20).map((c) => <Catatan key={c}>{c.length > 400 ? `${c.slice(0, 400)}…` : c}</Catatan>)}
    </Alat>
  );
}
