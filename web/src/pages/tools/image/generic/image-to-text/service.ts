import { createWorker } from 'tesseract.js';
import { InitialValuesType } from './types';
import { dwi } from 'sundry/tx';

/** Mesin, inti, dan data bahasa Tesseract (Apache-2.0) semuanya dari dalam APK. */
const dasar = () =>
  new URL(import.meta.env.BASE_URL + 'vendor/tesseract', location.href).href;

export const extractTextFromImage = async (
  file: File,
  options: InitialValuesType
): Promise<string> => {
  try {
    const { language, detectParagraphs } = options;

    // Create a Tesseract worker
    const worker = await createWorker(language, 1, {
      workerPath: dasar() + '/worker.min.js',
      corePath: dasar(),
      langPath: dasar() + '/bahasa',
      workerBlobURL: false,
      cacheMethod: 'none',
      gzip: false
    });

    // Convert file to URL
    const imageUrl = URL.createObjectURL(file);

    // Recognize text
    const { data } = await worker.recognize(imageUrl);

    // Clean up
    URL.revokeObjectURL(imageUrl);
    await worker.terminate();

    // Process the result based on options
    if (detectParagraphs) {
      // Return text with paragraph structure preserved
      return data.text;
    } else {
      // Satukan baris yang terpotong lebar kertas menjadi kalimat biasa
      return data.text.replace(/\s*\n\s*/g, ' ').trim();
    }
  } catch (error) {
    console.error('Error extracting text from image:', error);
    throw new Error(
      'Failed to extract text from image. Please try again with a clearer image.'
    );
  }
};

// Helper function to get available languages
export const getAvailableLanguages = (): { value: string; label: string }[] => {
  return [
    { value: 'ind', label: 'Indonesia' },
    { value: 'eng', label: dwi('Inggris', 'English') },
    { value: 'ara', label: dwi('Arab', 'Arabic') },
    { value: 'ind+eng', label: dwi('Indonesia + Inggris', 'Indonesian + English') },
    { value: 'ind+ara', label: dwi('Indonesia + Arab', 'Indonesian + Arabic') }
  ];
};
