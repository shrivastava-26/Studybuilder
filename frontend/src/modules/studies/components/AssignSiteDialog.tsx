import { useState } from 'react';
import {
  Autocomplete, Box, Button, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, FormHelperText, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import LinkIcon     from '@mui/icons-material/Link';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import { useSnackbar } from 'notistack';
import { useApolloClient } from '@apollo/client';
import { useGetSites } from '../../sites/services/site.service';
import { useAssignSiteToStudy, GET_STUDY } from '../services/study.service';
import type { Site } from '../../../graphql/types';

interface Props { open: boolean; studyId: string; studyName: string; onClose: () => void }

const AssignSiteDialog = ({ open, studyId, studyName, onClose }: Props) => {
  const [selected,    setSelected]    = useState<Site | null>(null);
  const [submitError, setSubmitError] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  const client = useApolloClient();
  const { data, loading: sitesLoading } = useGetSites();
  const [assignSite, { loading }] = useAssignSiteToStudy();

  const eligible   = (data?.sites ?? []).filter(s => s.examinerCount >= 1);
  const ineligible = (data?.sites ?? []).filter(s => s.examinerCount < 1);

  const handleAssign = async () => {
    if (!selected) {
      setSubmitError('Please select a site before assigning.');
      return;
    }
    setSubmitError('');
    try {
      const res = await assignSite({ variables: { studyId, siteId: selected.id } });
      await client.refetchQueries({ include: [{ query: GET_STUDY, variables: { id: studyId } }] });
      if (res.data?.assignSiteToStudy.studyActivated) {
        enqueueSnackbar('Study is now Active.', { variant: 'success' });
      } else {
        enqueueSnackbar(`"${selected.name}" assigned to "${studyName}"`, { variant: 'success' });
      }
      setSelected(null);
      onClose();
    } catch (e: unknown) {
      // Preserve selected state — do not reset on failure
      enqueueSnackbar(
        e instanceof Error ? e.message : 'Sites could not be assigned. Please try again.',
        { variant: 'error' }
      );
    }
  };

  const handleClose = () => {
    setSelected(null);
    setSubmitError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 1.5 }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Box sx={{
            width: 32, height: 32, borderRadius: 1.5, flexShrink: 0,
            bgcolor: 'success.light', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <LinkIcon sx={{ fontSize: 16, color: 'success.main' }} />
          </Box>
          <Box>
            <Typography variant="h6">Assign Site</Typography>
            <Typography variant="caption" color="text.secondary">
              Assign an eligible site to <strong>{studyName}</strong>
            </Typography>
          </Box>
        </Stack>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2.5 }}>
        <Autocomplete<Site>
          options={eligible}
          loading={sitesLoading}
          value={selected}
          onChange={(_, v) => { setSelected(v); if (v) setSubmitError(''); }}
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
          renderInput={(params) => (
            <TextField
              {...params} label="Select site" size="small" fullWidth
              error={!!submitError}
            />
          )}
          noOptionsText="No eligible sites — all require ≥1 examiner"
        />
        {submitError && (
          <FormHelperText error sx={{ mx: 0, mt: 0.75, fontSize: '0.75rem' }}>
            {submitError}
          </FormHelperText>
        )}
        {ineligible.length > 0 && (
          <Stack direction="row" alignItems="center" gap={0.75} mt={1.5}>
            <InfoOutlined sx={{ fontSize: 14, color: 'warning.main' }} />
            <Typography variant="caption" color="text.secondary">
              {ineligible.length} site{ineligible.length !== 1 ? 's' : ''} hidden — no examiners assigned yet
            </Typography>
          </Stack>
        )}
      </DialogContent>
      <Divider />
      <DialogActions>
        <Button variant="outlined" size="small" onClick={handleClose} disabled={loading}>Cancel</Button>
        <Tooltip title={!selected ? 'Select a site first' : ''}>
          <span>
            <Button variant="contained" size="small" color="success" disabled={loading} onClick={handleAssign}>
              {loading ? 'Assigning…' : 'Assign site'}
            </Button>
          </span>
        </Tooltip>
      </DialogActions>
    </Dialog>
  );
};

export default AssignSiteDialog;
