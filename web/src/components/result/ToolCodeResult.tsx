import ToolTextResult from './ToolTextResult';

export default function ToolCodeResult({ language, extension = language, ...sisa }: {
  title?: string;
  value: string;
  language: string;
  extension?: string;
  loading?: boolean;
}) {
  return <ToolTextResult {...sisa} extension={extension} keepSpecialCharacters kode />;
}
