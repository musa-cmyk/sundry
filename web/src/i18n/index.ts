import i18n, { Namespace, ParseKeys, Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';
import { bahasa } from 'sundry/tx';
import { teksBaru } from 'sundry/daftarBaru';

export const validNamespaces = [
  'string', 'number', 'video', 'list', 'json', 'time', 'csv', 'pdf',
  'audio', 'xml', 'translation', 'image', 'converters'
] as const satisfies readonly Namespace[];

export type I18nNamespaces = (typeof validNamespaces)[number];
export type FullI18nKey = {
  [K in I18nNamespaces]: `${K}:${ParseKeys<K>}`;
}[I18nNamespaces];

// Kedua bahasa ikut di dalam aplikasi, jadi tidak ada yang diambil dari internet.
const berkas = import.meta.glob<Record<string, unknown>>('../locales/*/*.json', { eager: true, import: 'default' });
const resources: Record<string, Record<string, unknown>> = {};
for (const [jalur, isi] of Object.entries(berkas)) {
  const [, bhs, ns] = jalur.match(/locales\/(\w+)\/(\w+)\.json$/)!;
  (resources[bhs] ??= {})[ns] = isi;
}
for (const b of ['id', 'en'] as const) (resources[b] ??= {}).baru = teksBaru(b);

i18n.use(initReactI18next).init({
  resources: resources as Resource,
  lng: bahasa(),
  supportedLngs: ['id', 'en'],
  fallbackLng: 'en',
  ns: [...validNamespaces, 'baru'],
  defaultNS: 'translation',
  showSupportNotice: false,
  interpolation: { escapeValue: false }
} as Parameters<typeof i18n.init>[0]);

export default i18n;
