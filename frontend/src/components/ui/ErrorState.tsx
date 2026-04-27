import { Alert, Box, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';

interface Props { message?: string }

const ErrorState = ({ message = 'Something went wrong.' }: Props) => (
  <Box py={3}>
    <Alert severity="error" icon={<ErrorOutlineIcon fontSize="small" />} sx={{ alignItems: 'flex-start' }}>
      <Typography variant="body2" fontWeight={600} gutterBottom>Unable to load data</Typography>
      <Typography variant="caption" color="inherit" sx={{ opacity: 0.85 }}>{message}</Typography>
    </Alert>
  </Box>
);

export default ErrorState;
