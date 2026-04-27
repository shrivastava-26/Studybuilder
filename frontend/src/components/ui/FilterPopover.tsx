import { ReactNode } from 'react';
import { Box, Button, Chip, Divider, Popover, Stack, Typography } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { NEUTRAL, BRAND } from '../../theme/theme';

interface Props {
  anchor:     HTMLElement | null;
  title:      string;
  activeCount: number;
  onClose:    () => void;
  onReset:    () => void;
  onApply:    () => void;
  children:   ReactNode;
}

const FilterPopover = ({ anchor, title, activeCount, onClose, onReset, onApply, children }: Props) => (
  <Popover
    open={Boolean(anchor)}
    anchorEl={anchor}
    onClose={onClose}
    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
    slotProps={{
      paper: {
        sx: {
          mt: 1,
          width: 300,
          borderRadius: 2.5,
          border: `1px solid ${NEUTRAL[200]}`,
          boxShadow: '0 12px 40px rgba(15,23,42,0.16)',
          overflow: 'hidden',
        },
      },
    }}
  >
    {/* Header */}
    <Box sx={{
      px: 2.5, py: 2,
      background: `linear-gradient(135deg, ${BRAND[50]} 0%, #fff 100%)`,
      borderBottom: `1px solid ${NEUTRAL[200]}`,
    }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" alignItems="center" gap={1}>
          <Box sx={{
            width: 28, height: 28, borderRadius: 1.5,
            bgcolor: BRAND[100],
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FilterListIcon sx={{ fontSize: 15, color: BRAND[600] }} />
          </Box>
          <Typography variant="subtitle2" fontWeight={700} color="text.primary">
            {title}
          </Typography>
        </Stack>
        {activeCount > 0 && (
          <Chip
            label={`${activeCount} active`}
            size="small"
            sx={{
              height: 20, fontSize: '0.68rem', fontWeight: 700,
              bgcolor: BRAND[600], color: '#fff',
              borderRadius: 1,
            }}
          />
        )}
      </Stack>
    </Box>

    {/* Body */}
    <Stack gap={2} sx={{ px: 2.5, py: 2.5 }}>
      {children}
    </Stack>

    {/* Footer */}
    <Box sx={{ borderTop: `1px solid ${NEUTRAL[200]}`, px: 2.5, py: 2, bgcolor: NEUTRAL[50] }}>
      <Stack direction="row" gap={1.5}>
        <Button
          size="small" variant="outlined" onClick={onReset} fullWidth
          sx={{ borderColor: NEUTRAL[300], color: 'text.secondary', '&:hover': { borderColor: NEUTRAL[400], bgcolor: NEUTRAL[100] } }}
        >
          Reset
        </Button>
        <Button size="small" variant="contained" onClick={onApply} fullWidth>
          Apply filters
        </Button>
      </Stack>
    </Box>
  </Popover>
);

export default FilterPopover;
