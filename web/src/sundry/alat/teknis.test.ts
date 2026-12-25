import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { FORMAT, tebak, ubahData } from './data';
import { dockerKeCompose, pecahPerintah } from './docker';
import { angkaIzin, bacaIzin, hurufIzin } from './izin';
import { acakMac, bacaIpBebas, bentukIp, buatUla, bukaDataMac, cariPembuat, hitungSubnet, jenisIp, periksaMac, rentangKeCidr, tulisIp, tulisMac } from './jaringan';
import { bacaAgen } from './perangkat';
import { cariRegex } from './regex';
import { bacaBasic, bacaJwt, base64KeBerkas, buatBasic, dariHtml, keHtml, kenaliBerkas } from './web';

const J = '{"nama":"Budi","umur":12,"nip":198503152010011002,"nilai":[90,85.5],"aktif":true,"alamat":{"kota":"Boyolali"}}';
describe('ubah data', () => {
  it('bolak-balik tanpa kehilangan isi, termasuk NIP 18 angka', () => {
    for (const f of FORMAT) {
      const t = ubahData(J, 'json', f);
      expect(t, f).toContain('198503152010011002');
      if (f !== 'xml') expect(ubahData(t, f, 'json', true), f).toBe(J);
    }
    expect(ubahData(ubahData(J, 'json', 'xml'), 'xml', 'json', true)).toContain('"nip":"198503152010011002"');
  });
  it('rapikan mempertahankan komentar dan urutan', () => {
    expect(ubahData('# catatan\na:   1 # ini\nb: [1,  2]', 'yaml', 'yaml')).toBe('# catatan\na: 1 # ini\nb: [ 1, 2 ]');
    expect(ubahData('<a><!-- x --><b k="1">&lt;0812</b><c/><b>2</b></a>', 'xml', 'xml')).toBe('<a>\n  <!-- x -->\n  <b k="1">&lt;0812</b>\n  <c/>\n  <b>2</b>\n</a>');
    expect(ubahData('<a>\n <b>1</b>\n</a>', 'xml', 'xml', true)).toBe('<a><b>1</b></a>');
    expect(ubahData('{"a":1.5,"b":-12345678901234567890}', 'json', 'json', true)).toBe('{"a":1.5,"b":-12345678901234567890}');
  });
  it('nol di depan tidak hilang dari XML', () => {
    expect(ubahData('<d><hp>081234</hp><n>12</n><v>1.10</v></d>', 'xml', 'json', true)).toBe('{"d":{"hp":"081234","n":12,"v":"1.10"}}');
  });
  it('nama yang tidak boleh di XML diperbaiki, daftar dibungkus', () => {
    expect(ubahData('{"1 a":1}', 'json', 'xml', true)).toContain('<_1_a>1</_1_a>');
    expect(ubahData('[1,2]', 'json', 'xml', true)).toContain('<data><item>1</item><item>2</item></data>');
    expect(ubahData('{"a":"<b> & c"}', 'json', 'xml', true)).toContain('<a>&lt;b&gt; &amp; c</a>');
  });
  it('tanggal TOML dan beberapa dokumen YAML', () => {
    expect(ubahData('t = 2026-12-25', 'toml', 'json', true)).toBe('{"t":"2026-12-25"}');
    expect(ubahData('a: 1\n---\nb: 2', 'yaml', 'json', true)).toBe('[{"a":1},{"b":2}]');
  });
  it('menebak format', () => {
    for (const f of FORMAT) expect(tebak(ubahData(J, 'json', f)), f).toBe(f);
    expect(tebak('[server]\nport = 80')).toBe('toml');
    expect(tebak('- a\n- b')).toBe('yaml');
    for (const s of ['', 'halo dunia', 'السلام عليكم']) expect(tebak(s)).toBeNull();
  });
  it('kesalahan menyebut barisnya', () => {
    expect(() => ubahData('{\n "a": 1,\n}', 'json', 'yaml')).toThrow(/JSON/);
    expect(() => ubahData('a: 1\n b: 2', 'yaml', 'json')).toThrow(/line [12]/);
    expect(() => ubahData('a = ', 'toml', 'json')).toThrow(/TOML.*line 1/);
    expect(() => ubahData('<a><b></a>', 'xml', 'json')).toThrow(/XML.*line 1/);
    expect(() => ubahData('{"a":{"b":null}}', 'json', 'toml')).toThrow(/a\.b/);
    expect(() => ubahData('a: &x [*x]\nb: *zz', 'yaml', 'json')).toThrow();
  });
  it('kunci __proto__ tidak merusak', () => { expect(ubahData('{"__proto__":{"x":1}}', 'json', 'yaml')).toContain('__proto__'); expect(({} as never)['x']).toBeUndefined(); });
});

describe('web', () => {
  it('karakter HTML', () => {
    expect(keHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
    expect(keHtml('é🌙', true)).toBe('&#233;&#127769;');
    expect(dariHtml('&lt;b&gt; &amp;amp; &#127769; &#x41;')).toBe('<b> &amp; 🌙 A');
  });
  it('JWT contoh RFC 7519', () => {
    const t = 'eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLA0KICJleHAiOjEzMDA4MTkzODAsDQogImh0dHA6Ly9leGFtcGxlLmNvbS9pc19yb290Ijp0cnVlfQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
    const j = bacaJwt('Bearer ' + t);
    expect(j.kepala).toEqual({ typ: 'JWT', alg: 'HS256' });
    expect(j.isi).toEqual({ iss: 'joe', exp: 1300819380, 'http://example.com/is_root': true });
    expect(j.status).toBe('habis'); expect(j.tanpaKunci).toBe(false);
    expect(bacaJwt(t, 1300819379_000).status).toBe('berlaku');
    for (const s of ['abc', 'a.b.c', '....']) expect(() => bacaJwt(s)).toThrow();
  });
  it('Basic Auth contoh RFC 7617', () => {
    expect(buatBasic('Aladdin', 'open sesame')).toBe('Authorization: Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==');
    expect(buatBasic('test', '123£')).toBe('Authorization: Basic dGVzdDoxMjPCow==');
    expect(bacaBasic('Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==')).toEqual({ nama: 'Aladdin', sandi: 'open sesame' });
    expect(() => buatBasic('a:b', '')).toThrow(); expect(() => bacaBasic('zzz')).toThrow();
  });
  it('Base64 ke berkas', () => {
    expect(base64KeBerkas('data:image/png;base64,iVBORw0KGgo=').ext).toBe('png');
    expect(new TextDecoder().decode(base64KeBerkas('Zm9v\nYmFy').isi)).toBe('foobar');
    expect(kenaliBerkas(new Uint8Array([0, 1, 2]))[0]).toBe('bin');
    for (const s of ['', '!!', 'a']) expect(() => base64KeBerkas(s)).toThrow();
  });
});

describe('jaringan', () => {
  const s = (x: string) => { const h = hitungSubnet(x); return [h.jaringan, h.siaran, h.topeng, h.pertama, h.terakhir].map(tulisIp).concat(String(h.pakai)); };
  it('subnet', () => {
    expect(s('192.168.1.10/24')).toEqual(['192.168.1.0', '192.168.1.255', '255.255.255.0', '192.168.1.1', '192.168.1.254', '254']);
    expect(s('10.0.5.7 255.255.240.0')).toEqual(['10.0.0.0', '10.0.15.255', '255.255.240.0', '10.0.0.1', '10.0.15.254', '4094']);
    expect(s('200.1.1.1/31')[5]).toBe('2'); expect(s('1.1.1.1')[5]).toBe('1'); expect(s('0.0.0.0/0')).toEqual(['0.0.0.0', '255.255.255.255', '0.0.0.0', '0.0.0.1', '255.255.255.254', '4294967294']);
    for (const x of ['', '256.1.1.1', '1.1.1.1/33', '1.1.1.1 255.0.255.0', 'abc', '1.2.3']) expect(() => hitungSubnet(x), x).toThrow();
  });
  it('bentuk dan jenis', () => {
    expect(bentukIp(3232235777).map((x) => x[1])).toEqual(['3232235777', '0xC0A80101', '11000000.10101000.00000001.00000001', '::ffff:192.168.1.1']);
    expect(bacaIpBebas('3232235777')).toBe('192.168.1.1'); expect(bacaIpBebas('0xC0A80101')).toBe('192.168.1.1');
    expect(jenisIp(hitungSubnet('172.31.0.1').alamat)).toMatch(/Private/); expect(jenisIp(hitungSubnet('172.32.0.1').alamat)).toMatch(/Public/);
  });
  it('rentang ke CIDR', () => {
    expect(rentangKeCidr('192.168.0.0', '192.168.1.255')).toEqual(['192.168.0.0/23']);
    expect(rentangKeCidr('10.0.0.1', '10.0.0.6')).toEqual(['10.0.0.1/32', '10.0.0.2/31', '10.0.0.4/31', '10.0.0.6/32']);
    expect(rentangKeCidr('0.0.0.0', '255.255.255.255')).toEqual(['0.0.0.0/0']);
    expect(() => rentangKeCidr('2.0.0.0', '1.0.0.0')).toThrow();
  });
  it('IPv6 lokal', () => {
    expect(buatUla(new Uint8Array([0x12, 0, 0x0a, 0xff, 1]))).toEqual({ awalan: 'fd12:a:ff01::/48', subnet: 'fd12:a:ff01:1::/64', contoh: 'fd12:a:ff01:1::1' });
    for (let i = 0; i < 200; i++) expect(buatUla().awalan).toMatch(/^fd[\da-f]{2}:[\da-f]{1,4}:[\da-f]{1,4}::\/48$/);
  });
  it('MAC', () => {
    for (let i = 0; i < 200; i++) { const p = periksaMac(acakMac()); expect(p.lokal && !p.kelompok).toBe(true); }
    expect(tulisMac('3C5AB4123456', ':')).toBe('3C:5A:B4:12:34:56'); expect(tulisMac('3C5AB4123456', '.', false)).toBe('3c5a.b412.3456');
    const d = bukaDataMac(fs.readFileSync('src/sundry/data/mac.txt', 'utf8'));
    expect(d.size).toBeGreaterThan(50000);
    expect(cariPembuat(periksaMac('3c:5a:b4:12:34:56').hex, d)).toMatch(/Google/); expect(cariPembuat('000393', d)).toMatch(/Apple/); expect(cariPembuat('FFFFFF', d)).toBeNull();
    for (const x of ['', 'xyz', '12:34']) expect(() => periksaMac(x)).toThrow();
  });
});

describe('server dan perangkat', () => {
  it('chmod', () => {
    for (let n = 0; n < 4096; n++) { expect(bacaIzin(hurufIzin(n))).toBe(n); expect(bacaIzin(angkaIzin(n))).toBe(n); }
    expect(hurufIzin(0o755)).toBe('rwxr-xr-x'); expect(hurufIzin(0o4644)).toBe('rwSr--r--'); expect(hurufIzin(0o1777)).toBe('rwxrwxrwt');
    expect(bacaIzin('chmod 640 a.txt')).toBe(0o640); expect(bacaIzin('drwxr-x---')).toBe(0o750);
    for (const s of ['', '9', '888', 'rwx']) expect(() => bacaIzin(s)).toThrow();
  });
  it('perintah dipecah seperti terminal', () => {
    expect(pecahPerintah(`a "b c" 'd "e' f\\ g \\\n h ""`)).toEqual(['a', 'b c', 'd "e', 'f g', 'h', '']);
    expect(() => pecahPerintah('a "b')).toThrow();
  });
  it('docker run ke compose', () => {
    const { yaml, catatan } = dockerKeCompose(`$ sudo docker run -d --name db -p 5432:5432 -e POSTGRES_PASSWORD='pa$s w' -v data:/var/lib/postgresql/data -v ./a:/a:ro --restart=unless-stopped --memory 512m --network kantor -it --rm --health-cmd "pg_isready" --ulimit nofile=1024:2048 --aneh x postgres:16 -c max_connections=200`);
    expect(parse(yaml)).toEqual({
      services: { db: { image: 'postgres:16', container_name: 'db', ports: ['5432:5432'], environment: ['POSTGRES_PASSWORD=pa$$s w'], volumes: ['data:/var/lib/postgresql/data', './a:/a:ro'], restart: 'unless-stopped', mem_limit: '512m', stdin_open: true, tty: true, healthcheck: { test: 'pg_isready' }, ulimits: { nofile: { soft: 1024, hard: 2048 } }, networks: ['kantor'], command: ['-c', 'max_connections=200'] } },
      networks: { kantor: { external: true } }, volumes: { data: {} }
    });
    expect(catatan.join(' ')).toMatch(/--rm[\s\S]*--aneh[\s\S]*kantor[\s\S]*data/);
    expect(parse(dockerKeCompose('docker run -p80:80 -dit --gpus all --net host nginx').yaml).services.nginx).toMatchObject({ network_mode: 'host', ports: ['80:80'], tty: true });
    expect(parse(dockerKeCompose('docker run --mount type=bind,src=/a,dst=/b,readonly ghcr.io/x/Y_z:1 sh').yaml).services.y_z).toEqual({ image: 'ghcr.io/x/Y_z:1', volumes: [{ type: 'bind', source: '/a', target: '/b', read_only: true }], command: 'sh' });
    expect(dockerKeCompose('docker run -p 22:22 a').yaml).toContain('"22:22"');
    for (const s of ['', 'ls', 'docker ps', 'docker run', 'docker run -p']) expect(() => dockerKeCompose(s), s).toThrow();
  });
  it('regex', () => {
    const r = cariRegex('(?<thn>\\d{4})-(\\d\\d)', 'g', 'a 2026-12 b 2025-01', '$2/$<thn>');
    expect(r.cocok.map((c) => [c.teks, c.awal])).toEqual([['2026-12', 2], ['2025-01', 12]]);
    expect(r.cocok[0].kelompok).toEqual([['1', '2026'], ['2', '12'], ['thn', '2026']]);
    expect(r.ganti).toBe('a 12/2026 b 01/2025');
    expect(cariRegex('', 'gu', '🌙a').cocok.length).toBe(3); expect(cariRegex('a', '', 'aaa').cocok.length).toBe(1); expect(cariRegex('.', 'g', 'x'.repeat(3000)).lebih).toBe(true);
  });
  it('info perangkat', () => {
    expect(bacaAgen('Mozilla/5.0 (Linux; Android 14; Pixel 6 Build/UQ1A.240205.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/113.0.5672.136 Mobile Safari/537.36')).toEqual({ android: '14', model: 'Pixel 6', webview: '113.0.5672.136' });
    expect(bacaAgen('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile')).toEqual({ android: '10', model: undefined, webview: '131.0.0.0' });
    expect(bacaAgen('x')).toEqual({ android: undefined, model: undefined, webview: undefined });
  });
});
