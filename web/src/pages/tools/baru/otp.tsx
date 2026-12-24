import { Box, Button, LinearProgress, Typography } from '@mui/material';
import QRCode from 'qrcode';
import { useEffect, useMemo, useState } from 'react';
import { Alat, Benar, BarisSalin, Catatan, Galat, Kolom, TombolSalin, coba } from 'sundry/Alat';
import { bacaKunciOtp, dariBase32, keBase32, otp } from 'sundry/alat/keamanan';
import { acakBita } from 'sundry/alat/acak';
import { dwi } from 'sundry/tx';

export default function KodeOtp() {
  const [s, setS] = useState(''), [periksa, setPeriksa] = useState(''), [qr, setQr] = useState('');
  const [kini, setKini] = useState(Date.now() / 1000);
  useEffect(() => { const t = setInterval(() => setKini(Date.now() / 1000), 250); return () => clearInterval(t); }, []);
  const [k, galat] = useMemo(() => coba(() => {
    if (!s.trim()) return null;
    const p = bacaKunciOtp(s), kunci = dariBase32(p.rahasia);
    if (kunci.length < 5) throw new Error(dwi('Kuncinya terlalu pendek.', 'The key is too short.'));
    if (kunci.length > 128) throw new Error(dwi('Kuncinya terlalu panjang.', 'The key is too long.'));
    return { ...p, kunci };
  }), [s]);
  const kode = k ? otp(k.kunci, kini, k.digit, k.jenis, k.periode) : '';
  const sisa = k ? k.periode - (Math.floor(kini) % k.periode) : 0;
  const diketik = periksa.replace(/\D/g, '');
  // Satu kode sebelum dan sesudahnya ikut diterima, karena jam dua perangkat jarang sama persis.
  const benar = !!k && [-1, 0, 1].some((i) => otp(k.kunci, kini + i * k.periode, k.digit, k.jenis, k.periode) === diketik);
  const alamat = k ? `otpauth://totp/Olahin?secret=${keBase32(k.kunci)}&digits=${k.digit}&algorithm=${k.jenis.replace('-', '')}&period=${k.periode}` : '';
  useEffect(() => { let b = false; if (alamat) void QRCode.toDataURL(alamat, { margin: 2, width: 480 }).then((q) => !b && setQr(q)).catch(() => setQr('')); else setQr(''); return () => { b = true; }; }, [alamat]);
  return (
    <Alat>
      <Kolom kode label={dwi('Kunci OTP atau alamat otpauth://', 'OTP key or otpauth:// address')} nilai={s} ubah={setS} placeholder="JBSW Y3DP EHPK 3PXP" multiline maxRows={4} />
      <Button variant="outlined" onClick={() => setS(keBase32(acakBita(20)).match(/.{4}/g)!.join(' '))}>{dwi('Buat kunci baru', 'Make a new key')}</Button>
      {galat && <Galat>{galat}</Galat>}
      {k && (
        <>
          <Box id="hasil">
            <Typography color="text.secondary">{dwi(`Kode sekarang, berganti dalam ${sisa} detik`, `Current code, changes in ${sisa} seconds`)}</Typography>
            <Typography data-nilai sx={{ fontSize: 46, fontWeight: 700, letterSpacing: '0.02em', lineHeight: 1.25 }}>{kode.slice(0, kode.length / 2)} {kode.slice(kode.length / 2)}</Typography>
            <LinearProgress variant="determinate" value={(sisa / k.periode) * 100} sx={{ height: 6, borderRadius: 3, mb: 2 }} aria-hidden />
            <TombolSalin teks={kode} rahasia />
          </Box>
          <Kolom angka label={dwi('Periksa kode', 'Check a code')} nilai={periksa} ubah={setPeriksa} placeholder="123456" />
          {diketik.length === k.digit && (benar ? <Benar>{dwi('Kodenya benar.', 'The code is right.')}</Benar> : <Galat>{dwi('Kodenya salah atau sudah lewat.', 'The code is wrong or has expired.')}</Galat>)}
          <Box>
            <Typography variant="h2" sx={{ mb: 1 }}>{dwi('Pasang di aplikasi OTP lain', 'Add to another OTP app')}</Typography>
            {qr && <Box component="img" src={qr} alt={dwi('Kode QR kunci OTP', 'QR code with the OTP key')} sx={{ width: 220, display: 'block', borderRadius: 3, mb: 1.5 }} />}
          </Box>
          <BarisSalin tambahan rahasia isi={[[dwi('Alamat otpauth', 'otpauth address'), alamat]]} />
        </>
      )}
      <Catatan>{dwi('Kunci ini tidak disimpan. Setelah alat ditutup, kuncinya hilang, jadi simpan dulu di tempat lain. Untuk dipakai sehari-hari, pakailah aplikasi OTP.', 'The key is not saved. It is gone once you leave this tool, so keep it somewhere else first. For daily use, use a proper OTP app.')}</Catatan>
    </Alat>
  );
}
