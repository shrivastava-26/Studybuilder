import { useState } from 'react';
import {
  Autocomplete, Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useSnackbar } from 'notistack';
import { useApolloClient } from '@apollo/client';
import { useGetSites } from '../../sites/services/site.service';
import { useAssignExaminerToSite, GET_EXAMINER_QUERY } from '../services/examiner.service';
import type { Site } from '../../../graphql/types';

interface Props {
  open:         boolean;
  examinerId:   string;
  examinerName: string;
  onClose:      () => void;
}

const AssignExaminerDialog = ({ open, examinerId, examinerName, onClose }: Props) => {
  const [selected, setSelected] = useState<Site | null>(null);
  const { enqueueSnackbar } = useSnackbar();
  const client = useApolloClient();
  const { data, loading: sitesLoading } = useGetSites();
  const [assignExaminer, { loading }] = useAssignExaminerToSite();

  const sites = data?.sites ?? [];

  const handleAssign = async () => {
    if (!selected) return;
    try {
      await assignExaminer({ variables: { siteId: selected.id, examinerId } });
      await client.refetchQueries({
        include: [{ query: GET_EXAMINER_QUERY, variables: { id: examinerId } }],
      });
      enqueueSnackbar(`"${examinerName}" assigned to "${selected.name}"`, { variant: 'success' });
      setSelected(null);
      onClose();
    } catch (e: unknown) {
      enqueueSnackbar(e instanceof Error ? e.message : 'Assignment failed', { variant: 'error' });
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1.5 }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Box sx={{
            width: 32, height: 32, borderRadius: 1.5, flexShrink: 0,
            bgcolor: 'primary.light',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <PersonAddIcon sx={{ fontSize: 16, color: 'primary.main' }} />
          </Box>
          <Box>
            <Typography variant="h6">Assign to Site</Typography>
            <Typography variant="caption" color="text.secondary">
              Assign <strong>{examinerName}</strong> to a site
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Autocomplete<Site>
          options={sites}
          loading={sitesLoading}
          value={selected}
          onChange={(_, v) => setSelected(v)}
          getOptionLabel={(o) => `${o.name} — ${o.city}, ${o.country}`}
          renderOption={(props, o) => (
            <Box component="li" {...props}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={600}>{o.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {o.city}, {o.country} · {o.examinerCount} examiner{o.examinerCount !== 1 ? 's' : ''}
                </Typography>
              </Box>
            </Box>
          )}
          renderInput={(params) => <TextField {...params} label="Select site" size="small" fullWidth />}
          noOptionsText="No sites available"
        />
      </DialogContent>
      <Divider />
      <DialogActions>
        <Button variant="outlined" size="small" onClick={onClose}>Cancel</Button>
        <Tooltip title={!selected ? 'Select a site first' : ''}>
          <span>
            <Button variant="contained" size="small" disabled={!selected || loading} onClick={handleAssign}>
              {loading ? 'Assigning…' : 'Assign to site'}
            </Button>
          </span>
        </Tooltip>
      </DialogActions>
    </Dialog>
  );
};

export default AssignExaminerDialog;
