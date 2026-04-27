import { Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import HomeIcon from '@mui/icons-material/Home';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { ROUTES } from '../../constants';
import styles from './error.module.css';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.root}>
      <div className={styles.card}>

        <div className={`${styles.badge} ${styles.badge404}`}>
          <SearchOffIcon sx={{ fontSize: 40, color: '#4f46e5' }} />
        </div>

        <Typography className={`${styles.code} ${styles.code404}`}>
          404
        </Typography>

        <div className={`${styles.pill} ${styles.pill404}`} />

        <Typography variant="h5" fontWeight={700} color="text.primary" gutterBottom>
          Page not found
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
          The page you're looking for doesn't exist or has been moved. Check the URL or navigate back to safety.
        </Typography>

        <div className={styles.actions}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(-1)}
            sx={{ borderRadius: 2, px: 3, py: 1 }}
          >
            Go back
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

export default NotFoundPage;
