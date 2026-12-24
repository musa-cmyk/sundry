import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material';

const CheckboxWithDesc = ({ title, description, checked, onChange, disabled }: {
  title: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) => (
  <Box sx={{ mb: 0.75 }}>
    <FormControlLabel
      control={<Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />}
      label={title} sx={{ mr: 0 }}
    />
    {description && <Typography variant="caption" color="text.secondary" display="block" sx={{ pl: 3.75, mt: -0.75 }}>{description}</Typography>}
  </Box>
);

export default CheckboxWithDesc;
