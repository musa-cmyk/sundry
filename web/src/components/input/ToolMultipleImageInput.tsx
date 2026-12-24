import MasukanBanyak, { MasukanUrut } from './MasukanBanyak';
import { heicKeJpeg } from '../../lib/heic';

export type MultiImageInput = MasukanUrut;

const siapkan = async (asli: File) => {
  const file = await heicKeJpeg(asli).catch(() => asli);
  return { file, preview: URL.createObjectURL(file) };
};

export default function ToolMultiImageInput(props: {
  accept: string[];
  title?: string;
  type: 'image';
  value: MultiImageInput[];
  onChange: (files: MultiImageInput[]) => void;
}) {
  return <MasukanBanyak {...props} siapkan={siapkan} />;
}
