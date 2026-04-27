import { Box, Skeleton } from '@mui/material';

const PageFallback = () => (
  <Box display="flex" flexDirection="column" gap={2} p={3} maxWidth={900} mx="auto">
    <Skeleton variant="rectangular" height={32} width={220} sx={{ borderRadius: 1.5 }} />
    <Skeleton variant="rectangular" height={20} width={160} sx={{ borderRadius: 1 }} />
    <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
      {[56, 56, 56, 56, 56].map((h, i) => (
        <Skeleton key={i} variant="rectangular" height={h} sx={{ borderRadius: 1 }} />
      ))}
    </Box>
  </Box>
);

export default PageFallback;
