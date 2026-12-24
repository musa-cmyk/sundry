import ToolTextInput from './ToolTextInput';

/**
 * OmniTools memakai Monaco Editor, yang tidak mendukung layar sentuh dan diambil dari CDN.
 * Di HP, kotak teks bawaan lebih ringan dan papan ketiknya bekerja normal.
 */
export default function ToolCodeInput({ value, onChange, title }: {
  title?: string;
  value: string;
  language: string;
  onChange: (value: string) => void;
}) {
  return <ToolTextInput kode value={value} onChange={onChange} title={title} />;
}
