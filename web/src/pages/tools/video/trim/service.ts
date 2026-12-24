import { InitialValuesType } from './types';
import { fetchFile } from '@ffmpeg/util';
import { runFFmpegTask } from 'lib/ffmpeg';

export async function trimVideo(
  input: File,
  options: InitialValuesType
): Promise<File> {
  return runFFmpegTask(async ({ ffmpeg, tempFile }) => {
    const { start, end } = options;

    const inputName = tempFile('.mp4');
    const outputName = tempFile('.mp4');

    await ffmpeg.writeFile(inputName, await fetchFile(input));

    // OmniTools memakai "-c copy", yang membuang gambar video sampai bingkai kunci berikutnya.
    // Menyandikan ulang membuat potongannya tepat dan gambarnya selalu ada.
    await ffmpeg.exec([
      '-ss',
      start.toString(),
      '-i',
      inputName,
      '-t',
      Math.max(0.1, Number(end) - Number(start)).toString(),
      '-c:v',
      'libx264',
      '-crf',
      '21',
      '-c:a',
      'aac',
      outputName
    ]);

    const trimmedData = await ffmpeg.readFile(outputName);

    const blob = new Blob([new Uint8Array(trimmedData as Uint8Array)], {
      type: 'video/mp4'
    });
    return new File(
      [blob],
      `${input.name.replace(/\.[^/.]+$/, '')}_trimmed.mp4`,
      {
        type: 'video/mp4'
      }
    );
  });
}
