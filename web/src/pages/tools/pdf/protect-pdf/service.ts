import { EncryptedPDFError, PDFDocument } from 'pdf-lib';
import { InitialValuesType } from './types';

/** Mengunci PDF dengan AES-256 memakai pdf-lib (cabang Cantoo, MIT), menggantikan Ghostscript. */
export async function protectPdf(pdfFile: File, options: InitialValuesType): Promise<File> {
  if (pdfFile.type !== 'application/pdf') throw new Error('The provided file is not a PDF');
  if (options.password !== options.confirmPassword) throw new Error('Passwords do not match');
  if (!options.password) throw new Error('Password cannot be empty');
  let dok: PDFDocument;
  try {
    dok = await PDFDocument.load(await pdfFile.arrayBuffer(), { updateMetadata: false });
  } catch (e) {
    if (e instanceof EncryptedPDFError) throw new Error('This PDF is locked. Remove its password first.');
    throw e;
  }
  dok.encrypt({
    userPassword: options.password,
    ownerPassword: options.password,
    permissions: { printing: 'highResolution', modifying: true, copying: true, annotating: true, fillingForms: true, contentAccessibility: true, documentAssembly: true }
  });
  const isi = await dok.save();
  return new File([new Uint8Array(isi)], pdfFile.name.replace(/\.pdf$/i, '') + '-terkunci.pdf', { type: 'application/pdf' });
}
