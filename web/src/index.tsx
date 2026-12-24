import { createRoot } from 'react-dom/client';
import 'components/index.css';
import { pasangPengalih } from 'sundry/berkas';

// Android memberi tahu tema dan bahasa lewat alamat awal, supaya tidak ada kedipan warna.
const awal = new URLSearchParams(location.search);
if (awal.has('bahasa')) localStorage.setItem('lang', awal.get('bahasa')!);
if (awal.has('tema')) localStorage.setItem('theme', awal.get('tema')!);
if (location.search && awal.has('tema')) history.replaceState(null, '', location.pathname);
document.documentElement.lang = localStorage.getItem('lang') === 'en' ? 'en' : 'id';

pasangPengalih();
// Dimuat setelah bahasa ditetapkan, karena banyak teks alat dibaca saat modulnya dimuat.
void import('components/App').then(({ default: App }) =>
  createRoot(document.getElementById('root')!).render(<App />)
);
