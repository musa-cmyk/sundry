/** Mengubah perintah `docker run` menjadi compose.yaml. */
import { stringify } from 'yaml';
import { dwi } from '../tx';

/** Memecah perintah seperti yang dilakukan terminal: kutip, garis miring terbalik, dan sambungan baris. */
export function pecahPerintah(s: string): string[] {
  const h: string[] = []; let kini = '', ada = false, kutip = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (kutip) {
      if (c === kutip) kutip = '';
      else if (c === '\\' && kutip === '"' && /["\\$`\n]/.test(s[i + 1] ?? '')) { i++; if (s[i] !== '\n') kini += s[i]; }
      else kini += c;
    } else if (c === '"' || c === "'") { kutip = c; ada = true; }
    else if (c === '\\') { const n = s[++i]; if (n === '\r') i++; else if (n !== undefined && n !== '\n') { kini += n; ada = true; } }
    else if (/\s/.test(c)) { if (ada || kini) h.push(kini); kini = ''; ada = false; }
    else { kini += c; ada = true; }
  }
  if (kutip) throw new Error(dwi('Ada tanda kutip yang belum ditutup.', 'A quote is not closed.'));
  if (ada || kini) h.push(kini);
  return h;
}

type Isi = Record<string, unknown>;
const daftar = (k: string) => (l: Isi, v: string) => void ((l[k] ??= []) as string[]).push(v);
const satu = (k: string, ubah: (v: string) => unknown = (v) => v) => (l: Isi, v: string) => void (l[k] = ubah(v));
const dalam = (k: string, sub: string, ubah: (v: string) => unknown = (v) => v) => (l: Isi, v: string) => void (((l[k] ??= {}) as Isi)[sub] = ubah(v));
const pasangan = (k: string) => (l: Isi, v: string) => { const i = v.indexOf('='); ((l[k] ??= {}) as Isi)[i < 0 ? v : v.slice(0, i)] = i < 0 ? '' : v.slice(i + 1); };
const angka = (v: string) => (/^\d+$/.test(v) && Number.isSafeInteger(+v) ? +v : v);

const BERNILAI: Record<string, (l: Isi, v: string) => void> = {
  name: satu('container_name'), publish: daftar('ports'), volume: daftar('volumes'), env: daftar('environment'), 'env-file': daftar('env_file'), restart: satu('restart'), workdir: satu('working_dir'),
  user: satu('user'), entrypoint: satu('entrypoint'), hostname: satu('hostname'), domainname: satu('domainname'), label: daftar('labels'), 'label-file': daftar('label_file'), link: daftar('links'), 'cap-add': daftar('cap_add'), 'cap-drop': daftar('cap_drop'),
  device: daftar('devices'), dns: daftar('dns'), 'dns-search': daftar('dns_search'), 'dns-option': daftar('dns_opt'), 'add-host': daftar('extra_hosts'), memory: satu('mem_limit'), 'memory-reservation': satu('mem_reservation'), 'memory-swap': satu('memswap_limit'), cpus: satu('cpus', (v) => (Number.isFinite(+v) && v ? +v : v)), 'cpu-shares': satu('cpu_shares', angka), 'cpuset-cpus': satu('cpuset'),
  'shm-size': satu('shm_size'), 'log-driver': dalam('logging', 'driver'), 'security-opt': daftar('security_opt'), pid: satu('pid'), ipc: satu('ipc'), platform: satu('platform'), pull: satu('pull_policy'),
  'stop-signal': satu('stop_signal'), 'stop-timeout': satu('stop_grace_period', (v) => `${v}s`), expose: daftar('expose'), 'group-add': daftar('group_add'), tmpfs: daftar('tmpfs'), sysctl: daftar('sysctls'), 'volumes-from': daftar('volumes_from'), runtime: satu('runtime'), 'pids-limit': satu('pids_limit', angka), userns: satu('userns_mode'), uts: satu('uts'), 'cgroup-parent': satu('cgroup_parent'), isolation: satu('isolation'), 'mac-address': satu('mac_address'), 'oom-score-adj': satu('oom_score_adj', angka),
  'health-cmd': dalam('healthcheck', 'test'), 'health-interval': dalam('healthcheck', 'interval'), 'health-timeout': dalam('healthcheck', 'timeout'), 'health-retries': dalam('healthcheck', 'retries', angka), 'health-start-period': dalam('healthcheck', 'start_period'),
  'log-opt': (l, v) => pasangan('options')((l.logging ??= {}) as Isi, v),
  ulimit: (l, v) => { const [k, x = ''] = v.split('='); const [a, b] = x.split(':'); ((l.ulimits ??= {}) as Isi)[k] = b ? { soft: angka(a), hard: angka(b) } : angka(a); },
  gpus: (l, v) => { l.deploy = { resources: { reservations: { devices: [{ driver: 'nvidia', ...(v === 'all' ? { count: 'all' } : /^\d+$/.test(v) ? { count: +v } : { device_ids: v.replace(/^"?device=|"$/g, '').split(',') }), capabilities: ['gpu'] }] } } }; },
  mount: (l, v) => {
    const o = Object.fromEntries(v.split(',').map((x) => { const i = x.indexOf('='); return i < 0 ? [x, true] : [x.slice(0, i), x.slice(i + 1)]; })) as Isi;
    const target = o.target ?? o.dst ?? o.destination, source = o.source ?? o.src;
    ((l.volumes ??= []) as unknown[]).push({ type: o.type ?? 'volume', ...(source ? { source } : {}), target, ...(o.readonly || o.ro ? { read_only: true } : {}) });
  }
};
const SAKLAR: Record<string, (l: Isi) => void> = {
  interactive: (l) => void (l.stdin_open = true), tty: (l) => void (l.tty = true), privileged: (l) => void (l.privileged = true), init: (l) => void (l.init = true), 'read-only': (l) => void (l.read_only = true), 'no-healthcheck': (l) => void (l.healthcheck = { disable: true }), 'oom-kill-disable': (l) => void (l.oom_kill_disable = true)
};
const PENDEK: Record<string, string> = { p: 'publish', v: 'volume', e: 'env', w: 'workdir', u: 'user', h: 'hostname', l: 'label', m: 'memory', c: 'cpu-shares', d: 'detach', i: 'interactive', t: 'tty', P: 'publish-all', q: 'quiet' };
/** Tidak punya padanan di Compose, tapi juga tidak mengubah hasilnya. */
const DIABAIKAN = new Set(['detach', 'quiet', 'sig-proxy']);
const SAKLAR_LAIN = new Set(['rm', 'publish-all']);
const JARINGAN = new Set(['network', 'net', 'network-alias', 'net-alias', 'ip', 'ip6']);

export function dockerKeCompose(perintah: string): { yaml: string; catatan: string[] } {
  const t = pecahPerintah(perintah.trim().replace(/^[$#>]\s+/, ''));
  if (t[0] === 'sudo') t.shift();
  if (/(^|\/)(docker|podman)$/.test(t[0] ?? '')) { t.shift(); if (t[0] === 'container') t.shift(); }
  else throw new Error(dwi('Perintahnya harus dimulai dengan docker run.', 'The command must start with docker run.'));
  if (t[0] !== 'run' && t[0] !== 'create') throw new Error(dwi('Perintahnya harus dimulai dengan docker run.', 'The command must start with docker run.'));
  t.shift();
  const l: Isi = {}, catatan: string[] = []; let jaringan: string[] = []; const alias: string[] = []; const ip: Isi = {};
  const nilai = (nama: string) => { const v = t.shift(); if (v === undefined) throw new Error(dwi(`Pilihan ${nama} belum ada isinya.`, `Option ${nama} has no value.`)); return v; };
  const pakai = (nama: string, tulis: string, isi?: string) => {
    if (JARINGAN.has(nama)) {
      const v = isi ?? nilai(tulis);
      if (/alias/.test(nama)) alias.push(v); else if (nama === 'ip') ip.ipv4_address = v; else if (nama === 'ip6') ip.ipv6_address = v; else jaringan.push(v);
    } else if (BERNILAI[nama]) BERNILAI[nama](l, isi ?? nilai(tulis));
    else if (SAKLAR[nama]) { if (isi !== 'false') SAKLAR[nama](l); }
    else if (DIABAIKAN.has(nama)) return;
    else if (nama === 'rm') catatan.push(dwi('--rm tidak ada di Compose. Pakai "docker compose down" untuk menghapus kontainernya.', '--rm does not exist in Compose. Use "docker compose down" to remove the container.'));
    else if (nama === 'publish-all') catatan.push(dwi('-P tidak ada di Compose. Tulis portnya satu per satu di bagian ports.', '-P does not exist in Compose. List each port under ports.'));
    else { if (isi === undefined && t.length > 1 && !t[0].startsWith('-')) t.shift(); catatan.push(dwi(`${tulis} belum dikenali, jadi tidak ikut diubah.`, `${tulis} is not recognised and was left out.`)); }
  };
  while (t.length) {
    if ((t[0] as string) === '--') { t.shift(); break; }
    if (!/^-./.test(t[0])) break;
    const o = t.shift()!;
    if (o.startsWith('--')) { const i = o.indexOf('='); pakai(i < 0 ? o.slice(2) : o.slice(2, i), i < 0 ? o : o.slice(0, i), i < 0 ? undefined : o.slice(i + 1)); continue; }
    for (let i = 1; i < o.length; i++) {
      const nama = PENDEK[o[i]] ?? o[i];
      if (BERNILAI[nama]) { const sisa = o.slice(i + 1).replace(/^=/, ''); pakai(nama, `-${o[i]}`, sisa || undefined); break; }
      pakai(nama, `-${o[i]}`);
      if (!SAKLAR[nama] && !DIABAIKAN.has(nama) && !SAKLAR_LAIN.has(nama)) break;
    }
  }
  const image = t.shift();
  if (!image) throw new Error(dwi('Nama image belum ada di akhir perintah.', 'The image name is missing at the end of the command.'));
  const atas: Isi = {};
  const mode = jaringan.find((x) => /^(host|none|bridge|container:.+)$/.test(x));
  if (mode) { l.network_mode = mode; jaringan = []; }
  if (jaringan.length) {
    l.networks = alias.length || Object.keys(ip).length ? Object.fromEntries(jaringan.map((x, i) => [x, i ? null : { ...(alias.length ? { aliases: alias } : {}), ...ip }])) : jaringan;
    atas.networks = Object.fromEntries(jaringan.map((x) => [x, { external: true }]));
    catatan.push(dwi(`Jaringan ${jaringan.join(', ')} harus sudah dibuat dengan "docker network create".`, `Network ${jaringan.join(', ')} must already exist ("docker network create").`));
  }
  const bernama = ((l.volumes ?? []) as (string | Isi)[]).flatMap((v) => { const n = typeof v === 'string' ? (v.includes(':') ? v.split(':')[0] : '') : v.type === 'volume' ? String(v.source ?? '') : ''; return /^[\w][\w.-]+$/.test(n) ? [n] : []; });
  if (bernama.length) {
    atas.volumes = Object.fromEntries(bernama.map((x) => [x, {}]));
    catatan.push(dwi(`Volume ${[...new Set(bernama)].join(', ')} akan dibuat baru. Kalau volumenya sudah ada dan berisi data, tambahkan "external: true" di bawah namanya.`, `Volume ${[...new Set(bernama)].join(', ')} will be created. If it already exists with data in it, add "external: true" under its name.`));
  }
  if (t.length) l.command = t.length === 1 ? t[0] : t;
  const nama = String(l.container_name ?? image.split('/').pop()!.split(/[:@]/)[0]).toLowerCase().replace(/[^a-z\d_-]+/g, '-').replace(/^-+|-+$/g, '') || 'app';
  // Tanda dolar punya arti khusus di Compose, jadi digandakan supaya terbaca apa adanya.
  const dolar = (v: unknown): unknown => (typeof v === 'string' ? v.replace(/\$/g, '$$$$') : Array.isArray(v) ? v.map(dolar) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dolar(x)])) : v);
  const yaml = stringify({ services: { [nama]: dolar({ image, ...l }) }, ...atas }, { lineWidth: 0, version: '1.1' }).trim();
  return { yaml, catatan: [...new Set(catatan)] };
}
