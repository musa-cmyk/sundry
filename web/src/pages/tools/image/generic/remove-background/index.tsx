import { useState } from 'react';
import ToolFileResult from '@components/result/ToolFileResult';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';
import ToolImageInput from '@components/input/ToolImageInput';
import { heicKeJpeg } from 'lib/heic';
import { tx } from 'sundry/tx';

export default function RemoveBackgroundFromImage({ title }: ToolComponentProps) {
  const [input, setInput] = useState<File | null>(null);
  const [result, setResult] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const compute = async (_values: object, file: File | null) => {
    if (!file) return;
    setIsProcessing(true);
    setResult(null);
    try {
      const { hapusLatar } = await import('lib/latar');
      const blob = await hapusLatar(await heicKeJpeg(file));
      setResult(new File([blob], file.name.replace(/\.[^/.]+$/, '') + '-tanpa-latar.png', { type: 'image/png' }));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolContent
      title={title} initialValues={{}} getGroups={null} compute={compute} input={input}
      inputComponent={<ToolImageInput value={input} onChange={setInput} accept={['image/*']} title={tx('Input Image')} />}
      resultComponent={<ToolFileResult title={tx('Transparent PNG')} value={result} extension="png" loading={isProcessing} loadingText={tx('Removing background')} />}
      toolInfo={{
        title: tx('Remove Background from Image'),
        description: tx('This tool uses AI to automatically remove the background from your images, creating a transparent PNG. Perfect for product photos, profile pictures, and design assets.')
      }}
    />
  );
}
