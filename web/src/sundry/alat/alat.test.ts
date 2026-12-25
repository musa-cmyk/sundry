import { describe, expect, it } from 'vitest';
import { acakBulat, acakTeks, ulid, uuid } from './acak';
import { bacaAngka, bacaBasis, dariRomawi, keRomawi, siapkanRumus, tulisBasis, ubahSuhu } from './angka';
import { hitungRumus } from './rumus';
import { bacaTanggal, isoLokal, lama, susunCron } from './waktu';
import { GAYA, bukaSafelinks, dariBiner, dariMorse, ejaRadio, keBiner, teksContoh } from './teks';
import { bacaWarna, bentukWarna } from './warna';
import { JENIS_SIDIK, bacaKunciOtp, bukaTeks, dariBase32, keBase32, kekuatanSandi, kunciTeks, otp, pasanganRsa, sidik } from './keamanan';
import { rapikanNomor, rapikanSemua } from './telepon';

const u = (s: string) => new TextEncoder().encode(s);
const h = (s: string) => Uint8Array.from(s.match(/../g)!, (x) => parseInt(x, 16));

describe('sidik: contoh resmi NIST (FIPS 180-4, FIPS 202), RFC 1321, dan RFC 4231', () => {
  const s = async (t: string) => Object.fromEntries((await sidik(new Blob([t]), JENIS_SIDIK)).map((x, i) => [JENIS_SIDIK[i], x]));
  it('"abc"', async () => {
    const a = await s('abc');
    expect(a['SHA-1']).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(a['SHA-224']).toBe('23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7');
    expect(a['SHA-256']).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(a['SHA-384']).toBe('cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7');
    expect(a['SHA-512']).toBe('ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f');
    expect(a['SHA3-256']).toBe('3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532');
    expect(a['SHA3-512']).toBe('b751850b1a57168a5693cd924b6b096e08f621827444f70d884f5d0240d2712e10e116e9192af3c91a7ec57647e3934057340b4cf408d5a56592f8274eec53f0');
    expect(a.MD5).toBe('900150983cd24fb0d6963f7d28e17f72');
  });
  it('kosong dan lebih dari satu blok', async () => {
    expect((await s(''))['SHA-256']).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect((await s(''))['MD5']).toBe('d41d8cd98f00b204e9800998ecf8427e');
    expect((await s('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'))['SHA-256']).toBe('248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
  });
  it('dipotong-potong sama dengan sekaligus', async () => {
    const b = new Uint8Array(9 * 1024 * 1024).map((_, i) => i % 251);
    const [a] = await sidik(new Blob([b]), ['SHA-256']);
    const c = new Uint8Array(await crypto.subtle.digest('SHA-256', b));
    expect(a).toBe(Array.from(c, (x) => x.toString(16).padStart(2, '0')).join(''));
  });
  it.each([
    ['0b'.repeat(20), 'Hi There', 'b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7'],
    ['4a656665', 'what do ya want for nothing?', '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843'],
    ['aa'.repeat(131), 'Test Using Larger Than Block-Size Key - Hash Key First', '60e431591ee0b67f0d8a26aacbf5b77f8e0bc6213728c5140546040f0ee37f54']
  ])('HMAC-SHA-256 %#', async (k, t, r) => expect((await sidik(new Blob([t]), ['SHA-256'], h(k)))[0]).toBe(r));
});

describe('OTP: RFC 6238 lampiran B dan RFC 4648', () => {
  const k = '12345678901234567890';
  it.each([[59, '94287082', '46119246', '90693936'], [1111111109, '07081804', '68084774', '25091201'], [1111111111, '14050471', '67062674', '99943326'], [1234567890, '89005924', '91819424', '93441116'], [2000000000, '69279037', '90698825', '38618901'], [20000000000, '65353130', '77737706', '47863826']])('detik %i', (t, a, b, c) => {
    expect(otp(u(k), t, 8)).toBe(a);
    expect(otp(u((k + k).slice(0, 32)), t, 8, 'SHA-256')).toBe(b);
    expect(otp(u((k + k + k + k).slice(0, 64)), t, 8, 'SHA-512')).toBe(c);
  });
  it.each([['', ''], ['f', 'MY'], ['fo', 'MZXQ'], ['foo', 'MZXW6'], ['foob', 'MZXW6YQ'], ['fooba', 'MZXW6YTB'], ['foobar', 'MZXW6YTBOI']])('Base32 %j', (a, b) => {
    expect(keBase32(u(a))).toBe(b);
    expect(new TextDecoder().decode(dariBase32(b + '==='))).toBe(a);
  });
  it('alamat otpauth', () => {
    expect(bacaKunciOtp('otpauth://totp/Contoh:guru?secret=JBSWY3DPEHPK3PXP&digits=8&algorithm=SHA256&period=60')).toEqual({ rahasia: 'JBSWY3DPEHPK3PXP', digit: 8, jenis: 'SHA-256', periode: 60 });
    expect(() => bacaKunciOtp('otpauth://hotp/x?secret=A')).toThrow();
    expect(() => dariBase32('abc1')).toThrow();
  });
});

describe('kunci teks', () => {
  it.each(['halo', 'السلام عليكم 🌙', 'x'.repeat(200_000)])('bolak-balik %#', async (t) => {
    const a = await kunciTeks(t, 'sandi é', 1000);
    expect(a).not.toContain('halo');
    expect(await bukaTeks(a, 'sandi e\u0301')).toBe(t);
    await expect(bukaTeks(a, 'salah')).rejects.toThrow();
    await expect(bukaTeks(a.replace('.1000.', '.1001.'), 'sandi é')).rejects.toThrow();
  });
  it('memakai 600.000 putaran dan garam yang selalu baru', async () => {
    const [a, b] = [await kunciTeks('a', 'b'), await kunciTeks('a', 'b')];
    expect(a).toMatch(/^OLAHIN1\.600000\./);
    expect(a).not.toBe(b);
    expect(await bukaTeks('  ' + a.slice(0, 40) + '\n' + a.slice(40), 'b')).toBe('a');
    await expect(bukaTeks('halo', 'b')).rejects.toThrow();
  });
  it('RSA', async () => {
    const k = await pasanganRsa(2048);
    expect(k.umum).toMatch(/^-----BEGIN PUBLIC KEY-----\n[\s\S]+-----END PUBLIC KEY-----\n$/);
    expect(k.rahasia).toContain('BEGIN PRIVATE KEY');
  });
});

describe('pengacak', () => {
  it('merata: uji khi-kuadrat untuk 62 huruf', () => {
    const n = 62_000, k = new Array(62).fill(0);
    for (let i = 0; i < n; i++) k[acakBulat(62)]++;
    expect(k.reduce((a, x) => a + (x - 1000) ** 2 / 1000, 0)).toBeLessThan(120); // peluang meleset < 0,001%
  });
  it('bentuk UUID v4 dan ULID', () => {
    expect(uuid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(ulid(1469918176385)).toMatch(/^01ARYZ6S41[0-9A-HJKMNP-TV-Z]{16}$/); // contoh dari spesifikasi ULID
    expect(new Set(Array.from({ length: 2000 }, () => uuid())).size).toBe(2000);
    expect(acakTeks(40, 'ab')).toMatch(/^[ab]{40}$/);
  });
  it('tidak ada Math.random di kode aplikasi', () => {
    const isi = import.meta.glob<string>(['../../**/*.{ts,tsx}', '!../../**/*.test.*', '!../../**/form-pdf/**'], { eager: true, query: '?raw', import: 'default' });
    expect(Object.entries(isi).filter(([, s]) => /Math\.random\(/.test(s)).map(([k]) => k)).toEqual([]);
  });
});

describe('angka', () => {
  it.each([['150.000', 150000], ['12,5', 12.5], ['1.250.000,75', 1250000.75], ['Rp 15.000', 15000], ['0.5', 0.5], ['0.500', 0.5], ['-3', -3], ['', NaN], ['abc', NaN], ['1,2,3', NaN], ['٣', NaN]])('baca %j', (a, b) => expect(bacaAngka(a, false)).toEqual(b));
  it('Inggris', () => expect(bacaAngka('150,000.5', true)).toBe(150000.5));
  it('suhu', () => {
    expect(ubahSuhu(100, 'C')).toEqual({ C: 100, F: 212, K: 373.15, R: 80 });
    expect(ubahSuhu(-40, 'F').C).toBe(-40);
    expect(() => ubahSuhu(-1, 'K')).toThrow();
  });
  it('Romawi bolak-balik 1 sampai 3999', () => {
    for (let i = 1; i < 4000; i++) expect(dariRomawi(keRomawi(i))).toBe(i);
    expect(keRomawi(2026)).toBe('MMXXVI');
    for (const s of ['IIII', 'VX', 'IC', '', 'ABC', 'MMMM']) expect(() => dariRomawi(s), s).toThrow();
    expect(() => keRomawi(0)).toThrow();
  });
  it('basis', () => {
    expect(tulisBasis(bacaBasis('255', 10), 16)).toBe('FF');
    expect(tulisBasis(bacaBasis('0b1010 1010', 2), 10)).toBe('170');
    expect(tulisBasis(bacaBasis('-zz', 36), 10)).toBe('-1295');
    expect(bacaBasis('9'.repeat(200), 10).toString()).toBe('9'.repeat(200));
    expect(() => bacaBasis('12', 2)).toThrow();
  });
  it.each([['2 + 3 × 4', 14], ['150.000 x 3', 450000], ['12,5 ÷ 5', 2.5], ['√16 + 3²', 13], ['0,1 + 0,2', 0.3], ['(5+3) x 2', 16], ['200 + 10%', 220], ['max(1,5; 2)', 2], ['2^10', 1024], ['sqrt(2)^2', 2], ['sin(pi/2)', 1], ['-5 - -3', -2]])('rumus %s', (a, b) => expect(hitungRumus(a, false)).toBeCloseTo(b, 10));
  it.each(['', '2 +', '1/0', 'import({})', 'evaluate("1")', 'createUnit("x")', 'f(x)=x', '"a"', 'halo', '((1)', '😀'])('rumus ditolak: %s', (a) => expect(() => hitungRumus(a, false)).toThrow());
  it('titik ribuan tidak mengubah pecahan', () => expect(siapkanRumus('0.125 + 1.5', false)).toBe('0.125 + 1.5'));
});

describe('waktu', () => {
  it.each(['25/12/2026 14.30', '25-12-2026 14:30', '2026-12-25 14:30', '25 Desember 2026 14.30', 'Jumat, 25 Desember 2026, 14:30', '25 Des 2026 14:30', '25 December 2026 14:30', '2026-12-25T14:30:00'])('baca %s', (s) => expect(isoLokal(bacaTanggal(s))).toMatch(/^2026-12-25T14:30:00/));
  it('Unix dan zona', () => {
    expect(bacaTanggal('1700000000').toISOString()).toBe('2023-11-14T22:13:20.000Z');
    expect(bacaTanggal('1700000000000').toISOString()).toBe('2023-11-14T22:13:20.000Z');
    expect(bacaTanggal('2026-12-25T14:30:00+07:00').toISOString()).toBe('2026-12-25T07:30:00.000Z');
  });
  it.each(['', '31/02/2026', '32/12/2026', 'besok', '2026-13-01', '25/12/2026 25.00'])('ditolak: %j', (s) => expect(() => bacaTanggal(s)).toThrow());
  it('lama', () => expect(lama(3725)).toBe('1 hour 2 minutes 5 seconds'));
  it('cron', () => {
    const j = { selang: 5, jam: 7, menit: 30, hari: [5, 1], tanggal: 10 };
    expect((['menit', 'jam', 'hari', 'minggu', 'bulan'] as const).map((tiap) => susunCron({ tiap, ...j }))).toEqual(['*/5 * * * *', '30 */5 * * *', '30 7 * * *', '30 7 * * 1,5', '30 7 10 * *']);
  });
});

describe('teks', () => {
  const g = (n: string, s: string) => GAYA.find((x) => x[1] === n)![2](s);
  it('gaya huruf', () => {
    expect(GAYA.slice(4).map((x) => x[2]('Nama lengkap siswaBaru 4A'))).toEqual(['namaLengkapSiswaBaru4a', 'NamaLengkapSiswaBaru4a', 'nama_lengkap_siswa_baru_4a', 'NAMA_LENGKAP_SISWA_BARU_4A', 'nama-lengkap-siswa-baru-4a', 'nama.lengkap.siswa.baru.4a']);
    expect(g('Capital Each Word', "hari JUM'AT di éropa")).toBe("Hari Jum'at Di Éropa");
    expect(g('Sentence case', 'HALO SEMUA. apa kabar? baik')).toBe('Halo semua. Apa kabar? Baik');
    expect(g('snake_case', '')).toBe('');
    expect(g('snake_case', 'السلام عليكم')).toBe('السلام_عليكم');
  });
  it('radio', () => expect(ejaRadio('Bé 7!', false)).toEqual([['B', 'Bravo'], ['E', 'Echo'], ['7', 'tujuh'], ['!', '!']]));
  it.each(['Hai', 'é😀', 'سلام', ''])('biner bolak-balik %j', (s) => expect(dariBiner(keBiner(s))).toBe(s));
  it('biner', () => {
    expect(keBiner('Hi')).toBe('01001000 01101001');
    for (const s of ['012', '0101', '11111111']) expect(() => dariBiner(s)).toThrow();
  });
  it('morse', () => {
    expect(dariMorse('... --- ... / .- -...')).toBe('SOS AB');
    expect(dariMorse('•−   −•••')).toBe('A B');
    expect(dariMorse('...---...')).toBe('\ufffd');
  });
  it('teks contoh', () => {
    const t = teksContoh('id', 3, 4);
    expect(t.split('\n\n')).toHaveLength(3);
    expect(new Set(t.split(/(?<=\.)\s+/)).size).toBe(12);
    expect(teksContoh('latin', 1, 1)).toBe('Lorem ipsum dolor sit amet consectetur adipiscing elit.');
  });
  it('safelinks', () => {
    const a = 'https://nam02.safelinks.protection.outlook.com/?url=https%3A%2F%2Fcontoh.id%2Fa%3Fx%3D1%26y%3D2&amp;data=05%7C01&amp;reserved=0';
    expect(bukaSafelinks(`Lihat ${a} ya`)).toEqual([{ asli: 'https://contoh.id/a?x=1&y=2', situs: 'contoh.id' }]);
    expect(bukaSafelinks('https://contoh.id/?url=https://jahat.id')).toEqual([]);
    expect(bukaSafelinks('https://a.safelinks.protection.outlook.com/?url=javascript:alert(1)')).toEqual([]);
    expect(bukaSafelinks('https://safelinks.protection.outlook.com.jahat.id/?url=https%3A%2F%2Fa.id')).toEqual([]);
  });
});

describe('warna, telepon, sandi', () => {
  it('warna', () => {
    expect(bentukWarna(bacaWarna('#2747c7')).map((x) => x[1])).toEqual(['#2747C7', 'rgb(39, 71, 199)', 'hsl(228, 67%, 47%)', 'cmyk(80%, 64%, 0%, 22%)', 'royalblue']);
    for (const s of ['merah', 'red', 'f00', '255, 0, 0', 'hsl(0, 100%, 50%)', 'cmyk(0%, 100%, 100%, 0%)']) expect(bacaWarna(s), s).toEqual([255, 0, 0]);
    for (const s of ['', 'zzz', '#12', 'rgb(1)', '😀']) expect(() => bacaWarna(s), s).toThrow();
    expect(bentukWarna([0, 0, 0])[3][1]).toBe('cmyk(0%, 0%, 0%, 100%)');
  });
  it.each(['081234567890', '0812-3456-7890', '+62 812 3456 7890', '6281234567890', '0062 81234567890', '(0812) 3456 7890'])('nomor %s', (s) => {
    expect(rapikanNomor(s, 'ID', 'padat')).toBe('+6281234567890');
    expect(rapikanNomor(s, 'ID', 'wa')).toBe('https://wa.me/6281234567890');
    expect(rapikanNomor(s, 'ID', 'rapi')).toMatch(/^\+62 812/);
  });
  it('nomor salah dan banyak', () => {
    for (const s of ['123', 'halo', '😀', '٠٨١']) expect(rapikanNomor(s, 'ID', 'padat')).toBeNull();
    expect(rapikanSemua('081234567890\n\n123', 'ID', 'padat')).toMatchObject({ benar: 1, salah: 1 });
  });
  it('kekuatan sandi', () => {
    const t = (s: string) => kekuatanSandi(s).tingkat;
    for (const s of ['', '123456', 'password', 'sayang123', 'P@ssw0rd', 'aaaaaaaa', 'qwerty2024']) expect(t(s), s).toBeLessThanOrEqual(1);
    expect(t('kuda-baterai-jendela-awan')).toBe(4);
    expect(t('xK9$mQ2vLp7&')).toBeGreaterThanOrEqual(3);
    expect(kekuatanSandi('x'.repeat(100_000)).bit).toBeGreaterThanOrEqual(0);
  });
});
