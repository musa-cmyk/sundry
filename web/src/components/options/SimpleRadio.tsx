import React from 'react';
import { Box, ButtonBase, Radio, Typography } from '@mui/material';

interface SimpleRadioProps {
  title: string;
  description?: string;
  checked: boolean;
  onClick: () => void;
}

const SimpleRadio: React.FC<SimpleRadioProps> = ({ onClick, title, description, checked }) => (
  <ButtonBase onClick={onClick} role="radio" aria-checked={checked} component="div"
    sx={{ width: '100%', justifyContent: 'flex-start', textAlign: 'left', borderRadius: 2, py: 0.25, alignItems: 'flex-start' }}>
    <Radio checked={checked} tabIndex={-1} disableRipple sx={{ ml: -1.25 }} />
    <Box sx={{ pt: 1.1, pb: 0.75 }}>
      <Typography>{title}</Typography>
      {description && <Typography variant="caption" color="text.secondary" display="block">{description}</Typography>}
    </Box>
  </ButtonBase>
);

export default SimpleRadio;
