import MasukanBanyak, { MasukanUrut } from './MasukanBanyak';

export type MultiPdfInput = MasukanUrut;

export default function ToolMultiPdfInput(props: {
  accept: string[];
  title?: string;
  type: 'pdf';
  value: MultiPdfInput[];
  onChange: (files: MultiPdfInput[]) => void;
}) {
  return <MasukanBanyak {...props} />;
}
