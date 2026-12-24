import { tx } from 'sundry/tx';
import React, { useState } from 'react';
import ToolTextInput from '@components/input/ToolTextInput';
import ToolTextResult from '@components/result/ToolTextResult';
import { GetGroupsType } from '@components/options/ToolOptions';
import { createPalindromeList } from './service';
import CheckboxWithDesc from '@components/options/CheckboxWithDesc';
import { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import ToolContent from '@components/ToolContent';

const initialValues = {
  lastChar: true,
  multiLine: false
};

const exampleCards: CardExampleType<typeof initialValues>[] = [
  {
    title: tx("Create Simple Palindrome"),
    description:
      tx("Creates a palindrome by repeating the text in reverse order, including the last character."),
    sampleText: 'level',
    sampleResult: 'levellevel',
    sampleOptions: {
      ...initialValues,
      lastChar: true
    }
  },
  {
    title: tx("Create Palindrome Without Last Character Duplication"),
    description:
      tx("Creates a palindrome without repeating the last character in the reverse part."),
    sampleText: 'radar',
    sampleResult: 'radarada',
    sampleOptions: {
      ...initialValues,
      lastChar: false
    }
  },
  {
    title: tx("Multi-line Palindrome Creation"),
    description: tx("Creates palindromes for each line independently."),
    sampleText: 'mom\ndad\nwow',
    sampleResult: 'mommom\ndaddad\nwowwow',
    sampleOptions: {
      ...initialValues,
      lastChar: true,
      multiLine: true
    }
  }
];

export default function CreatePalindrome({
  title,
  longDescription
}: ToolComponentProps) {
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const computeExternal = (
    optionsValues: typeof initialValues,
    input: string
  ) => {
    const { lastChar, multiLine } = optionsValues;
    setResult(createPalindromeList(input, lastChar, multiLine));
  };

  const getGroups: GetGroupsType<typeof initialValues> = ({
    values,
    updateField
  }) => [
    {
      title: tx("Palindrome options"),
      component: [
        <CheckboxWithDesc
          key="lastChar"
          checked={values.lastChar}
          title={tx("Include last character")}
          description={tx("Repeat the last character in the reversed part")}
          onChange={(val) => updateField('lastChar', val)}
        />,
        <CheckboxWithDesc
          key="multiLine"
          checked={values.multiLine}
          title={tx("Process multi-line text")}
          description={tx("Create palindromes for each line independently")}
          onChange={(val) => updateField('multiLine', val)}
        />
      ]
    }
  ];

  return (
    <ToolContent
      title={title}
      initialValues={initialValues}
      getGroups={getGroups}
      compute={computeExternal}
      input={input}
      setInput={setInput}
      inputComponent={
        <ToolTextInput title={tx("Input text")} value={input} onChange={setInput} />
      }
      resultComponent={
        <ToolTextResult title={tx("Palindrome text")} value={result} />
      }
      toolInfo={{
        title: tx("What Is a String Palindrome Creator?"),
        description: longDescription
      }}
      exampleCards={exampleCards}
    />
  );
}
