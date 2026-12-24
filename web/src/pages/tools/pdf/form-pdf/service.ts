import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export interface Isian {
  id: string;
  type: 'text' | 'textarea' | 'checkbox' | 'radio' | 'label';
  /** Halaman, mulai dari 1. Posisi dan ukuran dalam pecahan halaman (0-1) dari kiri atas. */
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value?: string;
}

export async function buatFormulir(file: File, isian: Isian[]): Promise<File> {
  const dok = await PDFDocument.load(await file.arrayBuffer());
  const form = dok.getForm();
  const font = await dok.embedFont(StandardFonts.Helvetica);
  const pilihan = isian.some((f) => f.type === 'radio') ? form.createRadioGroup('pilihan_' + Date.now().toString(36)) : null;
  isian.forEach((f, i) => {
    const hal = dok.getPage(f.page - 1);
    if (hal.getRotation().angle % 360 !== 0) throw new Error('This page is rotated. Use Rotate PDF first.');
    const L = hal.getWidth(), T = hal.getHeight();
    const lebar = f.width * L, tinggi = f.height * T, x = f.x * L, y = T - f.y * T - tinggi;
    const kotak = Math.min(lebar, tinggi);
    if (f.type === 'text' || f.type === 'textarea') {
      const t = form.createTextField('isian_' + (i + 1) + '_' + f.id);
      if (f.type === 'textarea') t.enableMultiline();
      if (f.value) t.setText(f.value);
      t.addToPage(hal, { x, y, width: lebar, height: tinggi, font, borderWidth: 0.75 });
      t.setFontSize(Math.min(12, Math.max(6, f.type === 'textarea' ? 11 : tinggi * 0.6)));
    } else if (f.type === 'checkbox') {
      form.createCheckBox('centang_' + (i + 1) + '_' + f.id).addToPage(hal, { x, y, width: kotak, height: kotak, borderWidth: 0.75 });
    } else if (f.type === 'radio') {
      pilihan!.addOptionToPage('pilihan_' + (i + 1), hal, { x, y, width: kotak, height: kotak, borderWidth: 0.75 });
    } else {
      const ukuran = Math.min(14, tinggi * 0.62);
      // Helvetica bawaan PDF hanya memuat huruf Latin.
      const teks = (f.value || 'Label').replace(/[^\x20-\x7e\xa0-\xff]/g, '?');
      hal.drawText(teks, { x: x + 2, y: y + (tinggi - ukuran * 0.72) / 2, size: ukuran, font, color: rgb(0, 0, 0) });
    }
  });
  const isi = await dok.save();
  return new File([new Uint8Array(isi)], file.name.replace(/\.pdf$/i, '') + '-formulir.pdf', { type: 'application/pdf' });
}
