import { Box, Breadcrumbs, Link, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { NEUTRAL } from '../../theme/theme';

export interface Crumb { label: string; to?: string }

const AppBreadcrumbs = ({ crumbs }: { crumbs: Crumb[] }) => {
  const parents = crumbs.slice(0, -1);
  const current = crumbs[crumbs.length - 1];

  return (
    <Box mb={2}>
      {parents.length > 0 && (
        <Breadcrumbs
          separator={<NavigateNextIcon sx={{ fontSize: 13, color: NEUTRAL[300] }} />}
          sx={{ mb: 0.75 }}
        >
          {parents.map((c) => (
            <Link
              key={c.label}
              component={RouterLink}
              to={c.to ?? '#'}
              underline="hover"
              color="text.secondary"
              variant="caption"
              sx={{ fontWeight: 500, '&:hover': { color: 'primary.main' }, transition: 'color 0.15s' }}
            >
              {c.label}
            </Link>
          ))}
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {current.label}
          </Typography>
        </Breadcrumbs>
      )}
      <Typography variant="h5" fontWeight={700} color="text.primary" lineHeight={1.3} letterSpacing="-0.01em">
        {current.label}
      </Typography>
    </Box>
  );
};

export default AppBreadcrumbs;
