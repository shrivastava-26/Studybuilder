import { Box, Typography } from '@mui/material';
import { NEUTRAL } from '../../theme/theme';

const Footer = () => (
  <Box
    component="footer"
    sx={{
      height: 44,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      px: 3,
      borderTop: `1px solid ${NEUTRAL[200]}`,
      bgcolor: 'background.paper',
      flexShrink: 0,
    }}
  >
    <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.72rem' }}>
      © {new Date().getFullYear()} StudyBuilder · Clinical Research Platform
    </Typography>
    <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.72rem' }}>
      v1.0.0
    </Typography>
  </Box>
);

export default Footer;
