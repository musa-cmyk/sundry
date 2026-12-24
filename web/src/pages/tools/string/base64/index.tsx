import { dwi, tx } from 'sundry/tx';
import { useState } from 'react';
import ToolContent from '@components/ToolContent';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { base64 } from './service';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { GetGroupsType } from '@components/options/ToolOptions';
import { Box } from '@mui/material';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import SimpleRadio from '@components/options/SimpleRadio';
import { InitialValuesType } from './types';
import { useTranslation } from 'react-i18next';

const initialValues: InitialValuesType = {
  mode: 'encode',
  amanLink: false
};

const exampleCards: CardExampleType<InitialValuesType>[] = [
  {
    title: tx("Encode data in UTF-8 with Base64"),
    description: tx("This example shows how to encode a simple text using Base64."),
    sampleText: 'Hello, World!',
    sampleResult: 'SGVsbG8sIFdvcmxkIQ==',
    sampleOptions: { mode: 'encode', amanLink: false }
  },
  {
    title: tx("Decode Base64-encoded data to UTF-8"),
    description:
      tx("This example shows how to decode data that was encoded with Base64."),
    sampleText: 'SGVsbG8sIFdvcmxkIQ==',
    sampleResult: 'Hello, World!',
    sampleOptions: { mode: 'decode', amanLink: false }
  }
];

export default function Base64({ title }: ToolComponentProps) {
  const { t } = useTranslation('string');
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const compute = (optionsValues: InitialValuesType, input: string) => {
    setResult(base64(input, optionsValues.mode === 'encode', optionsValues.amanLink));
  };

  const getGroups: GetGroupsType<InitialValuesType> = ({
    values,
    updateField
  }) => [
    {
      title: t('base64.optionsTitle'),
      component: (
        <Box>
          <SimpleRadio
            onClick={() => updateField('mode', 'encode')}
            checked={values.mode === 'encode'}
            title={t('base64.encode')}
          />
          <SimpleRadio
            onClick={() => updateField('mode', 'decode')}
            checked={values.mode === 'decode'}
            title={t('base64.decode')}
          />
          {values.mode === 'encode' && (
            <CheckboxWithDesc
              checked={!!values.amanLink}
              onChange={(v) => updateField('amanLink', v)}
              title={dwi('Aman untuk link', 'Safe for links')}
              description={dwi('Memakai - dan _ sebagai ganti + dan /, tanpa = di akhir (base64url)', 'Uses - and _ instead of + and /, with no = at the end (base64url)')}
            />
          )}
        </Box>
      )
    }
  ];

  return (
    <ToolContent
      title={title}
      inputComponent={
        <ToolTextInput
          title={t('base64.inputTitle')}
          value={input}
          onChange={setInput}
        />
      }
      resultComponent={
        <ToolTextResult title={t('base64.resultTitle')} value={result} />
      }
      initialValues={initialValues}
      getGroups={getGroups}
      toolInfo={{
        title: t('base64.toolInfo.title'),
        description: t('base64.toolInfo.description')
      }}
      exampleCards={exampleCards}
      input={input}
      setInput={setInput}
      compute={compute}
    />
  );
}
