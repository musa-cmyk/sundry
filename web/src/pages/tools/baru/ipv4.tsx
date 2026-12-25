import { useState } from 'react';
import ToolTextResult from '@components/result/ToolTextResult';
import { Alat, BarisSalin, Berjajar, Galat, Kolom, Pilihan, coba } from 'sundry/Alat';
import { bacaIpBebas, bentukIp, hitungSubnet, rentangKeCidr, tulisIp } from 'sundry/alat/jaringan';
import { tulisAngka } from 'sundry/alat/angka';
import { dwi } from 'sundry/tx';

export default function Ipv4() {
  const [mode, setMode] = useState<'subnet' | 'rentang' | 'bentuk'>('subnet');
  const [s, setS] = useState('192.168.1.10/24'), [a, setA] = useState('192.168.0.0'), [b, setB] = useState('192.168.1.255');
  const [h, galat] = coba(() => hitungSubnet(mode === 'bentuk' ? bacaIpBebas(s) : s));
  const [r, galatR] = coba(() => rentangKeCidr(a, b));
  return (
    <Alat>
      <Pilihan label={dwi('Yang dihitung', 'What to work out')} nilai={mode} pilih={setMode} isi={[['subnet', 'Subnet'], ['rentang', dwi('Rentang ke CIDR', 'Range to CIDR')], ['bentuk', dwi('Ubah bentuk', 'Other forms')]]} />
      {mode === 'rentang' ? (
        <>
          <Berjajar><Kolom kode label={dwi('Dari', 'From')} nilai={a} ubah={setA} /><Kolom kode label={dwi('Sampai', 'To')} nilai={b} ubah={setB} /></Berjajar>
          <div id="hasil">{galatR ? <Galat>{galatR}</Galat> : <ToolTextResult mentah kode title="CIDR" value={r!.join('\n')} />}</div>
        </>
      ) : (
        <>
          <Kolom kode label={mode === 'subnet' ? dwi('Alamat dan panjang awalan', 'Address and prefix') : dwi('Alamat, angka desimal, atau 0x…', 'Address, decimal number or 0x…')} nilai={s} ubah={setS} placeholder="192.168.1.10/24" />
          {galat ? <Galat>{galat}</Galat> : mode === 'bentuk' ? <BarisSalin isi={[['IPv4', tulisIp(h!.alamat)], ...bentukIp(h!.alamat)]} /> : (
            <BarisSalin isi={[
              [dwi('Alamat yang bisa dipakai', 'Usable addresses'), `${tulisIp(h!.pertama)} – ${tulisIp(h!.terakhir)}`, dwi(`${tulisAngka(h!.pakai)} alamat`, `${tulisAngka(h!.pakai)} addresses`)],
              [dwi('Jaringan', 'Network'), `${tulisIp(h!.jaringan)}/${h!.awalan}`], ['Broadcast', tulisIp(h!.siaran)], ['Subnet mask', tulisIp(h!.topeng)], ['Wildcard mask', tulisIp(2 ** 32 - 1 - h!.topeng)], [dwi('Jenis alamat', 'Kind of address'), h!.jenis]
            ]} />
          )}
        </>
      )}
    </Alat>
  );
}
