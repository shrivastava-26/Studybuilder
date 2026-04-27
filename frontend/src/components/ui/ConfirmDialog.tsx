import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, Box, Typography } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

interface Props {
  open:        boolean;
  title:       string;
  description: string;
  confirmLabel?: string;
  loading?:    boolean;
  onClose:     () => void;
  onConfirm:   () => void;
}

const ConfirmDialog = ({ open, title, description, confirmLabel = 'Delete', loading = false, onClose, onConfirm }: Props) => (
  <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
    <DialogTitle sx={{ pb: 1.5 }}>
      <Stack direction="row" alignItems="center" gap={1.5}>
        <Box sx={{
          width: 32, height: 32, borderRadius: 1.5, flexShrink: 0,
          bgcolor: 'error.light',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <WarningAmberIcon sx={{ fontSize: 16, color: 'error.main' }} />
        </Box>
        <Typography variant="h6">{title}</Typography>
      </Stack>
    </DialogTitle>
    <Divider />
    <DialogContent>
      <Typography variant="body2" color="text.secondary" sx={{ pt: 0.5 }}>
        {description}
      </Typography>
    </DialogContent>
    <Divider />
    <DialogActions>
      <Button variant="outlined" size="small" onClick={onClose} disabled={loading}>
        Cancel
      </Button>
      <Button variant="contained" size="small" color="error" onClick={onConfirm} disabled={loading}>
        {loading ? 'Deleting…' : confirmLabel}
      </Button>
    </DialogActions>
  </Dialog>
);

export default ConfirmDialog;
