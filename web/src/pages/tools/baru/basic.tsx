import { useState } from 'react';
import { Alat, BarisSalin, Catatan, Galat, Jawaban, Kolom, Pilihan, coba } from 'sundry/Alat';
import { bacaBasic, buatBasic } from 'sundry/alat/web';
import { dwi } from 'sundry/tx';

export default function BasicAuth() {
  const [arah, setArah] = useState<'buat' | 'baca'>('buat');
  const [nama, setNama] = useState(''), [sandi, setSandi] = useState(''), [kepala, setKepala] = useState('');
  const [h, galat] = coba(() => (nama || sandi ? buatBasic(nama, sandi) : ''));
  const [b, galatBaca] = coba(() => (kepala.trim() ? bacaBasic(kepala) : null));
  return (
    <Alat>
      <Pilihan label={dwi('Arah', 'Direction')} nilai={arah} pilih={setArah} isi={[['buat', dwi('Buat header', 'Make a header')], ['baca', dwi('Baca header', 'Read a header')]]} />
      {arah === 'buat' ? (
        <>
          <Kolom kode label={dwi('Nama pengguna', 'User name')} nilai={nama} ubah={setNama} />
          <Kolom kode label={dwi('Sandi', 'Password')} nilai={sandi} ubah={setSandi} />
          <Jawaban rahasia kode label="Header" nilai={h ?? ''} galat={galat} />
        </>
      ) : (
        <>
          <Kolom kode label="Authorization" nilai={kepala} ubah={setKepala} placeholder="Basic QnVkaTpyYWhhc2lh" />
          {galatBaca ? <Galat>{galatBaca}</Galat> : <BarisSalin rahasia isi={[[dwi('Nama pengguna', 'User name'), b?.nama ?? ''], [dwi('Sandi', 'Password'), b?.sandi ?? '']]} />}
        </>
      )}
      <Catatan>{dwi('Header ini hanya disamarkan, tidak dikunci. Siapa pun yang melihatnya bisa membaca sandinya, jadi pakai hanya lewat HTTPS.', 'This header is only disguised, not encrypted. Anyone who sees it can read the password, so use it over HTTPS only.')}</Catatan>
    </Alat>
  );
}
