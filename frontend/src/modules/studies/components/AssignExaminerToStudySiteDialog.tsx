import { useState } from 'react';
import {
  Autocomplete, Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useSnackbar } from 'notistack';
import { useGetExaminers } from '../../examiners/services/examiner.service';
import { useAssignExaminerToStudySite } from '../services/studySiteExaminer.service';
import type { Examiner } from '../../../graphql/types';

interface Props {
  open:      boolean;
  studyId:   string;
  siteId:    string;
  siteName:  string;
  /** IDs of examiners already actively assigned to this study-site */
  assignedExaminerIds: string[];
  onClose:   () => void;
}

const AssignExaminerToStudySiteDialog = ({
  open, studyId, siteId, siteName, assignedExaminerIds, onClose,
}: Props) => {
  const [selected, setSelected] = useState<Examiner | null>(null);
  const { enqueueSnackbar } = useSnackbar();

  // Only fetch examiners belonging to this site
  const { data, loading: examinersLoading } = useGetExaminers({ siteId });
  const [assign, { loading }] = useAssignExaminerToStudySite();

  const available = (data?.examiners ?? []).filter(
    e => !assignedExaminerIds.includes(e.id),
  );

  const handleAssign = async () => {
    if (!selected) return;
    try {
      await assign({ variables: { studyId, siteId, examinerId: selected.id } });
      enqueueSnackbar(`${selected.fullName} assigned to ${siteName}`, { variant: 'success' });
      setSelected(null);
      onClose();
    } catch (e: unknown) {
      enqueueSnackbar(e instanceof Error ? e.message : 'Assignment failed', { variant: 'error' });
    }
  };

  const handleClose = () => { setSelected(null); onClose(); };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1.5 }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Box sx={{
            width: 32, height: 32, borderRadius: 1.5, flexShrink: 0,
            bgcolor: 'primary.light', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <PersonAddIcon sx={{ fontSize: 16, color: 'primary.main' }} />
          </Box>
          <Box>
            <Typography variant="h6">Assign Examiner to Study-Site</Typography>
            <Typography variant="caption" color="text.secondary">
              Assign an examiner from <strong>{siteName}</strong> to this study
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Autocomplete<Examiner>
          options={available}
          loading={examinersLoading}
          value={selected}
          onChange={(_, v) => setSelected(v)}
          getOptionLabel={(o) => `${o.fullName} — ${o.role}`}
          renderOption={(props, o) => (
            <Box component="li" {...props}>
              <Box>
                <Typography variant="body2" fontWeight={600}>{o.fullName}</Typography>
                <Typography variant="caption" color="text.secondary">{o.role}</Typography>
              </Box>
            </Box>
          )}
          renderInput={(params) => (
            <TextField {...params} label="Select examiner" size="small" fullWidth />
          )}
          noOptionsText={
            (data?.examiners ?? []).length === 0
              ? 'No examiners at this site'
              : 'All site examiners already assigned'
          }
        />
      </DialogContent>
      <Divider />
      <DialogActions>
        <Button variant="outlined" size="small" onClick={handleClose} disabled={loading}>Cancel</Button>
        <Tooltip title={!selected ? 'Select an examiner first' : ''}>
          <span>
            <Button variant="contained" size="small" disabled={!selected || loading} onClick={handleAssign}>
              {loading ? 'Assigning…' : 'Assign examiner'}
            </Button>
          </span>
        </Tooltip>
      </DialogActions>
    </Dialog>
  );
};

export default AssignExaminerToStudySiteDialog;
