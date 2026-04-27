import { ReactNode } from 'react';
import { Box, Button, Drawer, IconButton, Stack, Typography } from '@mui/material';
import CloseIcon      from '@mui/icons-material/Close';
import FilterListIcon from '@mui/icons-material/FilterList';
import { NEUTRAL } from '../../theme/theme';

interface Props {
  open: boolean;
  onClose: () => void;
  onReset: () => void;
  onApply: () => void;
  children: ReactNode;
  activeCount?: number;
}

const FilterDrawer = ({ open, onClose, onReset, onApply, children, activeCount = 0 }: Props) => (
  <Drawer anchor="right" open={open} onClose={onClose}
    PaperProps={{ sx: { width: 320, display: 'flex', flexDirection: 'column' } }}>
    {/* Header */}
    <Stack direction="row" alignItems="center" justifyContent="space-between"
      sx={{ px: 3, py: 2, borderBottom: `1px solid ${NEUTRAL[200]}`, flexShrink: 0 }}>
      <Stack direction="row" alignItems="center" gap={1}>
        <FilterListIcon sx={{ fontSize: 18, color: 'primary.main' }} />
        <Typography variant="subtitle1" fontWeight={700}>
          Filters {activeCount > 0 && (
            <Box component="span" sx={{
              ml: 0.75, px: 0.75, py: 0.1, borderRadius: 1,
              bgcolor: 'primary.light', color: 'primary.dark',
              fontSize: '0.7rem', fontWeight: 700,
            }}>
              {activeCount}
            </Box>
          )}
        </Typography>
      </Stack>
      <IconButton size="small" onClick={onClose} sx={{ color: NEUTRAL[400] }}>
        <CloseIcon fontSize="small" />
      </IconButton>
    </Stack>

    {/* Body */}
    <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {children}
    </Box>

    {/* Footer */}
    <Stack direction="row" gap={1.5}
      sx={{ px: 3, py: 2, borderTop: `1px solid ${NEUTRAL[200]}`, flexShrink: 0 }}>
      <Button variant="outlined" fullWidth onClick={onReset} size="small">Reset</Button>
      <Button variant="contained" fullWidth onClick={onApply} size="small">Apply filters</Button>
    </Stack>
  </Drawer>
);

export default FilterDrawer;
