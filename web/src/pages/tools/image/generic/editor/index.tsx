import { bahasa, tx } from 'sundry/tx';
import { simpan } from 'sundry/berkas';
import { heicKeJpeg } from 'lib/heic';
import teksId from './id.json';
import { useTheme } from '@mui/material';
import React, { useCallback, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import ToolImageInput from '@components/input/ToolImageInput';
import ToolContent from '@components/ToolContent';
import { ToolComponentProps } from '@tools/defineTool';

// Import the image editor with proper typing
import FilerobotImageEditor, {
  FilerobotImageEditorConfig
} from 'react-filerobot-image-editor';

/** Warna editor mengikuti tema aplikasi. */
const temaEditor = (gelap: boolean) => ({
  palette: gelap
    ? {
        'bg-primary': '#161B27', 'bg-primary-active': '#222C4E', 'bg-secondary': '#0E121B', 'bg-stateless': '#0E121B',
        'accent-primary': '#A9BBFF', 'accent-primary-active': '#A9BBFF', 'icons-primary': '#E8EBF3', 'icons-secondary': '#9AA3B7',
        'icon-primary': '#E8EBF3', 'borders-secondary': '#2A3142', 'borders-primary': '#2A3142', 'borders-strong': '#5A6274',
        'txt-primary': '#E8EBF3', 'txt-secondary': '#9AA3B7', 'bg-hover': '#1E2432', 'active-secondary': '#222C4E',
        'btn-primary-text': '#0E1840', 'light-shadow': 'rgba(0,0,0,.4)'
      }
    : { 'accent-primary': '#2747C7', 'accent-primary-active': '#2747C7' },
  typography: { fontFamily: '"Schibsted Grotesk Variable", system-ui, sans-serif' }
});

export default function ImageEditor({ title }: ToolComponentProps) {
  const gelap = useTheme().palette.mode === 'dark';
  const tema = useMemo(() => temaEditor(gelap), [gelap]);
  const [input, setInput] = useState<File | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // Handle file input change
  const handleInputChange = useCallback(async (asli: File | null) => {
    const file = asli && (await heicKeJpeg(asli));
    setInput(file);
    if (file) {
      // Create object URL for the image editor
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      setIsEditorOpen(true);
    } else {
      setImageUrl(null);
    }
  }, []);

  const onCloseEditor = (reason: string) => {
    setIsEditorOpen(false);
    setImageUrl(null);
  };

  // Handle save from image editor
  const handleSave: FilerobotImageEditorConfig['onSave'] = (
    editedImageObject,
    designState
  ) => {
    if (editedImageObject && editedImageObject.imageBase64) {
      // Convert base64 to blob
      const base64Data = editedImageObject.imageBase64.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);

      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: editedImageObject.mimeType });

      const editedFile = new File(
        [blob],
        editedImageObject.fullName ?? 'edited.png',
        {
          type: editedImageObject.mimeType
        }
      );
      void simpan(editedFile, editedFile.name);
    }
  };

  const getDefaultImageName = () => {
    if (!input) return;
    const originalName = input?.name || 'edited-image';
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    const editedFileName = `${nameWithoutExt}-edited`;
    return editedFileName;
  };

  return (
    <ToolContent
      title={title}
      initialValues={{}}
      getGroups={null}
      input={input}
      inputComponent={
        isEditorOpen ? (
          imageUrl && (
            <Box data-editor-gambar sx={{ mx: -2, height: 'calc(100dvh - 140px)', minHeight: 460 }}>
              <FilerobotImageEditor
                source={imageUrl}
                onSave={handleSave}
                useBackendTranslations={false}
                translations={bahasa() === 'id' ? teksId : undefined}
                language={bahasa()}
                theme={tema}
                onClose={onCloseEditor}
                annotationsCommon={{
                  fill: 'blue'
                }}
                defaultSavedImageName={getDefaultImageName()}
                Rotate={{ angle: 90, componentType: 'slider' }}
                savingPixelRatio={1}
                previewPixelRatio={1}
              />
            </Box>
          )
        ) : (
          <ToolImageInput
            value={input}
            onChange={handleInputChange}
            accept={['image/*']}
            title={tx("Upload Image to Edit")}
          />
        )
      }
      toolInfo={{
        title: tx("Image Editor"),
        description:
          tx("A powerful image editing tool that provides professional-grade features including cropping, rotating, color adjustments, text annotations, drawing tools, and watermarking. Edit your images directly in your browser without the need for external software.")
      }}
      compute={() => {}}
    />
  );
}
