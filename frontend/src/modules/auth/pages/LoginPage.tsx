import { Box, Typography } from '@mui/material';
import ScienceIcon from '@mui/icons-material/Science';
import LoginForm from '../components/LoginForm';
import { BRAND, NEUTRAL } from '../../../theme/theme';

const LoginPage = () => (
  <Box sx={{
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: `linear-gradient(135deg, ${NEUTRAL[50]} 0%, ${BRAND[50]} 50%, #e0e7ff 100%)`,
    px: 2,
  }}>
    <Box sx={{ width: '100%', maxWidth: 420 }}>
      {/* Brand header */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Box sx={{
          width: 52, height: 52, borderRadius: 2.5, mx: 'auto', mb: 2,
          background: `linear-gradient(135deg, ${BRAND[500]} 0%, ${BRAND[700]} 100%)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 8px 24px ${BRAND[300]}50`,
        }}>
          <ScienceIcon sx={{ fontSize: 26, color: '#fff' }} />
        </Box>
        <Typography variant="h5" fontWeight={800} color="text.primary" letterSpacing="-0.02em">
          StudyBuilder
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Clinical Research Management Platform
        </Typography>
      </Box>

      {/* Card */}
      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: 3,
        px: { xs: 3, sm: 4 },
        py: 4,
        boxShadow: '0 4px 24px rgba(15,23,42,0.10)',
        border: `1px solid ${NEUTRAL[200]}`,
      }}>
        <Typography variant="h6" fontWeight={700} mb={0.5}>Sign in</Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Enter your credentials to access the platform
        </Typography>
        <LoginForm />
      </Box>

      <Typography variant="caption" color="text.disabled" display="block" textAlign="center" mt={3}>
        © {new Date().getFullYear()} StudyBuilder · All rights reserved
      </Typography>
    </Box>
  </Box>
);

export default LoginPage;
