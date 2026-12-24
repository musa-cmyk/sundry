import { Box, ButtonBase, Typography } from '@mui/material';
import React from 'react';
import { GetGroupsType } from '@components/options/ToolOptions';
import { useFormikContext } from 'formik';
import { Ikon } from 'sundry/Ikon';

export interface CardExampleType<T> {
  title: string;
  description: string;
  sampleText?: string;
  sampleResult: string;
  sampleOptions: T;
}

export default function ToolExamples<T>({ exampleCards, setInput }: {
  title: string;
  exampleCards: CardExampleType<T>[];
  getGroups: GetGroupsType<T> | null;
  setInput?: React.Dispatch<React.SetStateAction<any>>;
}) {
  const { setValues } = useFormikContext<T>();
  return (
    <Box>
      {exampleCards.map((c, i) => (
        <ButtonBase
          key={i} data-contoh={i}
          onClick={() => {
            if (c.sampleText !== undefined) setInput?.(c.sampleText);
            void setValues(c.sampleOptions as never);
            document.getElementById('tool')?.scrollIntoView({ behavior: 'smooth' });
          }}
          sx={{ width: '100%', textAlign: 'left', gap: 1.5, py: 1.5, justifyContent: 'flex-start', alignItems: 'flex-start', borderRadius: 2 }}
        >
          <Box sx={{ color: 'primary.main', pt: 0.2 }}><Ikon nama="play" ukuran={20} /></Box>
          <Box>
            <Typography variant="h3" component="span" display="block">{c.title}</Typography>
            <Typography variant="body2" color="text.secondary">{c.description}</Typography>
          </Box>
        </ButtonBase>
      ))}
    </Box>
  );
}
