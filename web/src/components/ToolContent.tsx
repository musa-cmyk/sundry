import React, { ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Typography } from '@mui/material';
import { Formik, FormikValues, useFormikContext } from 'formik';
import ToolOptions, { GetGroupsType } from '@components/options/ToolOptions';
import ToolExamples, { CardExampleType } from '@components/examples/ToolExamples';
import { ToolComponentProps } from '@tools/defineTool';
import { CustomSnackBarContext } from '../contexts/CustomSnackBarContext';
import { AlatAktif } from 'sundry/AlatAktif';
import { alatBerat } from 'sundry/katalog';
import { Dibatalkan } from 'sundry/sibuk';
import { Ikon } from 'sundry/Ikon';
import { dwi, pesanGalat } from 'sundry/tx';

const adaIsi = (input: unknown) =>
  Array.isArray(input) ? input.length > 0 : input !== null && input !== undefined && input !== '';

function Penghitung<T>({
  input, compute, onValuesChange, berat, punyaInput
}: {
  input: unknown;
  compute: (optionsValues: T, input: never) => void | Promise<void>;
  onValuesChange?: (values: T) => void;
  berat: boolean;
  punyaInput: boolean;
}) {
  const { values } = useFormikContext<T>();
  const { showSnackBar } = useContext(CustomSnackBarContext);
  const [jalan, setJalan] = useState(false);
  const terbaru = useRef(compute);
  terbaru.current = compute;

  const kerjakan = useCallback(async () => {
    setJalan(true);
    try {
      await terbaru.current(values, input as never);
    } catch (galat) {
      if (!(galat instanceof Dibatalkan)) {
        console.error(galat);
        showSnackBar(pesanGalat(galat), 'error');
      }
    } finally {
      setJalan(false);
    }
  }, [values, input, showSnackBar]);

  useEffect(() => {
    if (!berat) void kerjakan();
  }, [berat, kerjakan]);

  useEffect(() => {
    onValuesChange?.(values);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  if (!berat) return null;
  const siap = !punyaInput || adaIsi(input);
  return (
    <Button
      id="proses" variant="contained" fullWidth disabled={!siap || jalan}
      onClick={() => {
        void kerjakan();
        document.getElementById('hasil')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }}
      sx={{ minHeight: 54, fontSize: 17, mt: 2 }}
    >
      {jalan ? dwi('Memproses…', 'Working…') : dwi('Proses', 'Start')}
    </Button>
  );
}

interface ToolContentProps<Options, Input> extends ToolComponentProps {
  inputComponent?: ReactNode;
  resultComponent?: ReactNode;
  renderCustomInput?: (values: Options, setFieldValue: (fieldName: string, value: any) => void) => ReactNode;
  initialValues: Options;
  /** should return non-empty array or null */
  getGroups: GetGroupsType<Options> | null;
  compute: (optionsValues: Options, input: Input) => void | Promise<void>;
  toolInfo?: { title: string; description?: string };
  input?: Input;
  exampleCards?: CardExampleType<Options>[];
  setInput?: React.Dispatch<React.SetStateAction<Input>>;
  validationSchema?: any;
  onValuesChange?: (values: Options) => void;
  verticalGroups?: boolean;
}

export default function ToolContent<T extends FormikValues, I>({
  title, inputComponent, resultComponent, initialValues, getGroups, compute, toolInfo, exampleCards,
  input, setInput, validationSchema, renderCustomInput, onValuesChange
}: ToolContentProps<T, I>) {
  const berat = alatBerat(useContext(AlatAktif));
  return (
    <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={() => {}}>
      {({ values, setFieldValue }) => (
        <Box id="tool">
          {inputComponent ?? renderCustomInput?.(values, setFieldValue)}
          <ToolOptions getGroups={getGroups} />
          <Penghitung<T>
            compute={compute as never} input={input} onValuesChange={onValuesChange}
            berat={berat} punyaInput={inputComponent !== undefined || renderCustomInput !== undefined}
          />
          {resultComponent && <Box id="hasil" sx={{ mt: 3 }}>{resultComponent}</Box>}
          <Box sx={{ mt: 4 }}>
            {exampleCards && exampleCards.length > 0 && (
              <Lipat judul={dwi('Contoh', 'Examples')}>
                <ToolExamples title={title} exampleCards={exampleCards} getGroups={getGroups} setInput={setInput} />
              </Lipat>
            )}
            {toolInfo?.title && toolInfo.description && (
              <Lipat judul={toolInfo.title.replace(/^What is (?:an? )?(.+)\?$/, (_, n) => dwi(`Tentang ${n}`, `About ${n}`))}>
                <Typography color="text.secondary">{toolInfo.description}</Typography>
              </Lipat>
            )}
          </Box>
        </Box>
      )}
    </Formik>
  );
}

export function Lipat({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <Accordion TransitionProps={{ unmountOnExit: true }}>
      <AccordionSummary expandIcon={<Ikon nama="caret-down" ukuran={18} />}>
        <Typography variant="h3" component="h2">{judul}</Typography>
      </AccordionSummary>
      <AccordionDetails>{children}</AccordionDetails>
    </Accordion>
  );
}
