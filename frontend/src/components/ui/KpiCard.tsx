import { Box, Paper, Skeleton, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { NEUTRAL } from '../../theme/theme';

interface Props {
  title: string;
  value: number | string;
  icon: ReactNode;
  color?: string;
  loading?: boolean;
  trend?: string;
}

const KpiCard = ({ title, value, icon, color = '#4f46e5', loading = false, trend }: Props) => (
  <Paper elevation={0} sx={{
    p: 2.5,
    display: 'flex',
    alignItems: 'flex-start',
    gap: 2,
    height: 108,
    borderRadius: 2.5,
    border: `1px solid ${NEUTRAL[200]}`,
    position: 'relative',
    overflow: 'hidden',
    bgcolor: 'background.paper',
    transition: 'box-shadow 0.2s, transform 0.2s',
    '&:hover': { boxShadow: 4, transform: 'translateY(-1px)' },
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0, left: 0, right: 0,
      height: 3,
      bgcolor: color,
      borderRadius: '10px 10px 0 0',
    },
  }}>
    <Box sx={{
      width: 44, height: 44, borderRadius: 2,
      bgcolor: `${color}14`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color, flexShrink: 0, mt: 0.25,
      '& svg': { fontSize: 22 },
    }}>
      {icon}
    </Box>
    <Box sx={{ minWidth: 0, flex: 1 }}>
      {loading
        ? <Skeleton width={56} height={32} sx={{ mb: 0.5 }} />
        : <Typography fontSize="1.875rem" fontWeight={800} lineHeight={1.1} color="text.primary" letterSpacing="-0.02em">
            {value}
          </Typography>
      }
      <Typography variant="caption" color="text.secondary" display="block" mt={0.5} noWrap fontWeight={500}>
        {title}
      </Typography>
      {trend && !loading && (
        <Typography variant="caption" sx={{ color, fontWeight: 600, fontSize: '0.7rem' }}>{trend}</Typography>
      )}
    </Box>
  </Paper>
);

export default KpiCard;
