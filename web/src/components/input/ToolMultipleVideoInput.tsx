import MasukanBanyak, { MasukanUrut } from './MasukanBanyak';

export type MultiVideoInput = MasukanUrut;

export default function ToolMultipleVideoInput(props: {
  accept: string[];
  title?: string;
  type: 'video';
  value: MultiVideoInput[];
  onChange: (files: MultiVideoInput[]) => void;
}) {
  return <MasukanBanyak {...props} />;
}
