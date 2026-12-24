/** heic-to besar (libheif, LGPL-3.0), jadi hanya dimuat kalau berkasnya memang HEIC. */
export async function heicKeJpeg(file: File, type: 'image/jpeg' | 'image/png' = 'image/jpeg'): Promise<File> {
  if (!/hei[cf]/i.test(file.type) && !/\.hei[cf]$/i.test(file.name)) return file;
  const { heicTo, isHeic } = await import('heic-to/csp');
  if (!(await isHeic(file))) return file;
  const blob = await heicTo({ blob: file, type });
  return new File([blob], file.name.replace(/\.[^/.]+$/, '') + (type === 'image/png' ? '.png' : '.jpg'), { type });
}
