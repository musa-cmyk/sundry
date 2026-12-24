import { Box, MenuItem, Select, SelectChangeEvent, Typography } from '@mui/material';

interface Option<T extends string | boolean> {
  label: string;
  value: T;
}

const SelectWithDesc = <T extends string | boolean>({ selected, options, onChange, description }: {
  selected: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  description: string;
}) => {
  const handleChange = (event: SelectChangeEvent<string>) => {
    const baru = typeof selected === 'boolean' ? event.target.value === 'true' : event.target.value;
    onChange(baru as T);
  };
  return (
    <Box sx={{ mb: 1.75, '&:last-child': { mb: 0.5 } }}>
      <Select size="small" displayEmpty value={String(selected)} onChange={handleChange} inputProps={{ 'aria-label': description }}>
        {options.map((o) => <MenuItem key={o.label} value={o.value.toString()} sx={{ minHeight: 46 }}>{o.label}</MenuItem>)}
      </Select>
      {description && <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.75 }}>{description}</Typography>}
    </Box>
  );
};

export default SelectWithDesc;
