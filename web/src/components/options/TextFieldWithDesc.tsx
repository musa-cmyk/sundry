import { Box, TextField, TextFieldProps, Typography } from '@mui/material';

type OwnProps = {
  description?: string;
  value: string | number;
  onOwnChange: (value: string) => void;
  placeholder?: string;
};

const TextFieldWithDesc = ({ description, value, onOwnChange, placeholder, sx: _sx, ...props }: TextFieldProps & OwnProps) => (
  <Box sx={{ mb: 1.75, '&:last-child': { mb: 0.5 } }}>
    <TextField
      placeholder={placeholder} value={value} size="small"
      onChange={(event) => onOwnChange(event.target.value)}
      {...props}
      inputProps={{ autoCapitalize: 'none', autoCorrect: 'off', ...(props.type === 'number' ? { inputMode: 'decimal' } : {}), ...props.inputProps }}
    />
    {description && <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.75 }}>{description}</Typography>}
  </Box>
);

export default TextFieldWithDesc;
