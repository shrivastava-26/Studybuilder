import { Button, Typography } from '@mui/material';
import { useNavigate, useRouteError } from 'react-router-dom';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import HomeIcon from '@mui/icons-material/Home';
import RefreshIcon from '@mui/icons-material/Refresh';
import { ROUTES } from '../../constants';
import styles from './error.module.css';

const ErrorPage = () => {
  const error    = useRouteError() as { message?: string } | null;
  const navigate = useNavigate();

  return (
    <div className={styles.root}>
      <div className={styles.card}>

        <div className={`${styles.badge} ${styles.badge500}`}>
          <ErrorOutlineIcon sx={{ fontSize: 40, color: '#ef4444' }} />
        </div>

        <Typography className={`${styles.code} ${styles.code500}`}>
          500
        </Typography>

        <div className={`${styles.pill} ${styles.pill500}`} />

        <Typography variant="h5" fontWeight={700} color="text.primary" gutterBottom>
          Something went wrong
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
          An unexpected error occurred. Try refreshing the page or head back to the dashboard.
        </Typography>

        {error?.message && (
          <div className={styles.errorBox}>
            <Typography variant="caption" color="error.main" fontWeight={700} display="block" mb={0.5}>
              Error details
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
              {error.message}
            </Typography>
          </div>
        )}

        <div className={styles.actions}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => window.location.reload()}
            sx={{ borderRadius: 2, px: 3, py: 1 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={() => navigate(ROUTES.DASHBOARD)}
            sx={{ borderRadius: 2, px: 3, py: 1 }}
          >
            Dashboard
          </Button>
        </div>

      </div>
    </div>
  );
};

export default ErrorPage;
