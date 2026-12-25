import { bukaPdf } from 'lib/pdfjs';
import JSZip from 'jszip';
import { escapeMarkup } from '@utils/string';
import { dwi } from 'sundry/tx';


interface Potongan {
  str?: string;
  hasEOL?: boolean;
  height?: number;
  transform?: number[];
}

/** Menyusun ulang baris dan paragraf dari potongan teks PDF: jarak antarbaris yang lebar berarti paragraf baru. */
export function susunParagraf(items: Potongan[]): string[] {
  const paragraf: string[] = [];
  let kini = '';
  let y: number | null = null;
  for (const it of items) {
    if (it.str === undefined) continue;
    const yBaru: number | null = it.transform?.[5] ?? y;
    if (y !== null && yBaru !== null && it.str.trim()) {
      const jarak = Math.abs(y - yBaru);
      if (jarak > (it.height || 10) * 1.75 && kini.trim()) {
        paragraf.push(kini.trim());
        kini = '';
      }
    }
    if (it.str.trim()) y = yBaru;
    kini += it.str + (it.hasEOL ? ' ' : '');
  }
  if (kini.trim()) paragraf.push(kini.trim());
  return paragraf.map((p) => p.replace(/\s+/g, ' '));
}

export async function convertPdfToEpub(pdfFile: File): Promise<File> {
  const arrayBuffer = await pdfFile.arrayBuffer();

  const loadingTask = bukaPdf(arrayBuffer);
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;

  // Extracting text
  const pages: string[] = [];
  for (let i = 1; i <= numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();

    pages.push(
      susunParagraf(textContent.items as Potongan[])
        .map((p) => `<p dir="auto">${escapeMarkup(p)}</p>`)
        .join('\n')
    );
  }

  const zip = new JSZip();

  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });

  const metaInf = zip.folder('META-INF');
  metaInf!.file(
    'container.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  const oebps = zip.folder('OEBPS');
  const bookTitle = escapeMarkup(pdfFile.name.replace(/\.pdf$/i, ''));
  const halaman = dwi('Halaman', 'Page');

  const contentOpf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="2.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>${bookTitle}</dc:title>
    <dc:creator>Olahin</dc:creator>
    <dc:identifier id="bookid">${Date.now()}</dc:identifier>
    <dc:language>${dwi('id', 'en')}</dc:language>
  </metadata>
  <manifest>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    ${pages
      .map(
        (_, index) =>
          `<item id="chapter${index + 1}" href="chapter${
            index + 1
          }.xhtml" media-type="application/xhtml+xml"/>`
      )
      .join('\n    ')}
  </manifest>
  <spine toc="ncx">
    ${pages
      .map((_, index) => `<itemref idref="chapter${index + 1}"/>`)
      .join('\n    ')}
  </spine>
</package>`;

  oebps!.file('content.opf', contentOpf);

  const tocNcx = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="${Date.now()}"/>
    <meta name="dtb:depth" content="1"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle>
    <text>${bookTitle}</text>
  </docTitle>
  <navMap>
    ${pages
      .map(
        (_, index) =>
          `<navPoint id="navpoint-${index + 1}" playOrder="${index + 1}">
        <navLabel>
          <text>${halaman} ${index + 1}</text>
        </navLabel>
        <content src="chapter${index + 1}.xhtml"/>
      </navPoint>`
      )
      .join('\n    ')}
  </navMap>
</ncx>`;

  oebps!.file('toc.ncx', tocNcx);

  pages.forEach((pageText, index) => {
    const formattedBody = pageText;

    const chapterXhtml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <title>${halaman} ${index + 1}</title>
  <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
  <style>
    body {
      font-family: serif;
      line-height: 1.6;
      margin: 1em;
    }
    p {
      margin-bottom: 1em;
      text-align: justify;
    }
  </style>
</head>
<body>
  <h1>${halaman} ${index + 1}</h1>
  ${formattedBody}
</body>
</html>`;

    oebps!.file(`chapter${index + 1}.xhtml`, chapterXhtml);
  });

  const epubBuffer = await zip.generateAsync({ type: 'arraybuffer' });

  return new File([epubBuffer], pdfFile.name.replace(/\.pdf$/i, '.epub'), {
    type: 'application/epub+zip'
  });
}
