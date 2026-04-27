import { Box, Typography } from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';
import { NEUTRAL } from '../../theme/theme';

interface Props { message?: string }

const EmptyState = ({ message = 'No data found.' }: Props) => (
  <Box display="flex" flexDirection="column" alignItems="center" py={8} gap={1.5} color="text.secondary">
    <Box sx={{
      width: 56, height: 56, borderRadius: 3,
      bgcolor: NEUTRAL[100],
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <InboxIcon sx={{ fontSize: 28, color: NEUTRAL[400] }} />
    </Box>
    <Typography variant="body2" color="text.secondary" fontWeight={500}>{message}</Typography>
    <Typography variant="caption" color="text.disabled">Try adjusting your filters or search terms</Typography>
  </Box>
);

export default EmptyState;
