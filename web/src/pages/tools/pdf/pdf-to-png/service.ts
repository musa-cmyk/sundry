import { bukaPdf } from 'lib/pdfjs';
import JSZip from 'jszip';


type ImagePreview = {
  blob: Blob;
  url: string;
  filename: string;
};

export async function convertPdfToPngImages(pdfFile: File): Promise<{
  images: ImagePreview[];
  zipFile: File;
}> {
  const arrayBuffer = await pdfFile.arrayBuffer();
  const pdf = await bukaPdf(arrayBuffer).promise;
  const zip = new JSZip();
  const images: ImagePreview[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    // Paling besar 2600 piksel per sisi, supaya halaman poster tidak menghabiskan memori HP.
    const asal = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({
      scale: Math.min(2, 2600 / Math.max(asal.width, asal.height))
    });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d')!;
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvas, canvasContext: context, viewport }).promise;

    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => b && resolve(b), 'image/png')
    );

    const filename = `page-${i}.png`;
    const url = URL.createObjectURL(blob);
    canvas.width = 0; // langsung mengembalikan memori kanvas
    images.push({ blob, url, filename });
    zip.file(filename, blob);
  }

  const zipBuffer = await zip.generateAsync({ type: 'arraybuffer' });
  const zipFile = new File(
    [zipBuffer],
    pdfFile.name.replace(/\.pdf$/i, '-pages.zip'),
    { type: 'application/zip' }
  );

  return { images, zipFile };
}
