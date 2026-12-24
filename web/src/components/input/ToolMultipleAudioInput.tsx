import MasukanBanyak, { MasukanUrut } from './MasukanBanyak';

export type MultiAudioInput = MasukanUrut;

export default function ToolMultipleAudioInput(props: {
  accept: string[];
  title?: string;
  type: 'audio';
  value: MultiAudioInput[];
  onChange: (files: MultiAudioInput[]) => void;
}) {
  return <MasukanBanyak {...props} />;
}
