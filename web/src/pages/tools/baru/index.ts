import { lazy } from 'react';
import { defineTool, type ToolCategory } from '@tools/defineTool';
import { ALAT_BARU } from 'sundry/daftarBaru';

export const alatBaru = ALAT_BARU.map((a) => {
  const [jenis, jalan] = a.jalur.split('/');
  const k = `baru:${a.jalur}`;
  return defineTool(jenis as ToolCategory, {
    path: jalan, icon: '', keywords: [], component: lazy(a.muat) as never,
    i18n: { name: `${k}.judul`, description: `${k}.pendek`, shortDescription: `${k}.pendek` } as never
  });
});
