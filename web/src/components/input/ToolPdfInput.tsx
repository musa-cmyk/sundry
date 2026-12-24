import BaseFileInput from './BaseFileInput';
import { BaseFileInputProps } from './file-input-utils';
import PratinjauPdf from '../PratinjauPdf';

export default function ToolPdfInput(props: BaseFileInputProps) {
  return (
    <BaseFileInput {...props} type="pdf">
      {() => (props.value ? <PratinjauPdf file={props.value} /> : null)}
    </BaseFileInput>
  );
}
