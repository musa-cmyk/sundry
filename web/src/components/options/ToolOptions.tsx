import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { FormikProps, FormikValues, useFormikContext } from 'formik';
import { useTranslation } from 'react-i18next';

export interface ToolOptionGroup {
  title: string;
  component: ReactNode;
}
export type UpdateField<T> = <Y extends keyof T>(field: Y, value: T[Y]) => void;
type NonEmptyArray<T> = [T, ...T[]];
export type GetGroupsType<T> = (
  formikProps: FormikProps<T> & { updateField: UpdateField<T> }
) => NonEmptyArray<ToolOptionGroup>;

export default function ToolOptions<T extends FormikValues>({ getGroups }: { getGroups: GetGroupsType<T> | null }) {
  const { t } = useTranslation();
  const formik = useFormikContext<T>();
  if (!getGroups) return null;
  const updateField: UpdateField<T> = (field, value) => void formik.setFieldValue(field as string, value);
  const grup = getGroups({ ...formik, updateField }) ?? [];
  return (
    <Box component="section" sx={{ mt: 3 }}>
      <Typography variant="h2" component="h2" sx={{ mb: 1 }}>{t('toolOptions.title')}</Typography>
      <Box sx={{ bgcolor: 'background.lightSecondary', borderRadius: 4, px: 2, py: 0.5 }}>
        {grup.map((g, i) => (
          <Box key={g.title} sx={{ py: 1.75, borderTop: i ? 1 : 0, borderColor: 'divider' }}>
            <Typography variant="h3" component="h3" sx={{ mb: 1.25 }}>{g.title}</Typography>
            {g.component}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
