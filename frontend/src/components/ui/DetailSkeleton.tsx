import { Box, Skeleton } from '@mui/material';
import { NEUTRAL } from '../../theme/theme';

const DetailSkeleton = () => (
  <Box display="flex" flexDirection="column" gap={2.5}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Skeleton variant="rectangular" height={28} width={80} sx={{ borderRadius: 1.5 }} />
      <Skeleton variant="rectangular" height={28} width={100} sx={{ borderRadius: 1.5 }} />
    </Box>
    <Skeleton variant="rectangular" height={20} width={240} />
    <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
    <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
  </Box>
);

export default DetailSkeleton;
