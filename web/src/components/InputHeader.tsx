import Typography from '@mui/material/Typography';

export default function InputHeader({ title }: { title: string }) {
  return <Typography variant="h2" component="h2" sx={{ mb: 1 }}>{title}</Typography>;
}
