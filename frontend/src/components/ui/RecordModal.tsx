import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, FormHelperText, Grid, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon       from '@mui/icons-material/Edit';
import AddIcon        from '@mui/icons-material/Add';
import { useAuth } from '../../store';
import type { FieldDef, ModalMode } from './types';
import { NEUTRAL } from '../../theme/theme';

interface Props {
  open:    boolean;
  mode:    ModalMode;
  title:   string;
  fields:  FieldDef[];
  data:    Record<string, unknown>;
  onClose: () => void;
  onSave?: (values: Record<string, unknown>) => void;
}

const MODE_CONFIG = {
  view:   { icon: VisibilityIcon, color: NEUTRAL[100],    iconColor: NEUTRAL[500],   label: 'View',   sub: 'Read-only record details' },
  edit:   { icon: EditIcon,       color: 'primary.light', iconColor: 'primary.main', label: 'Edit',   sub: 'Update record fields below' },
  create: { icon: AddIcon,        color: 'success.light', iconColor: 'success.main', label: 'New',    sub: 'Fill in the details below' },
  delete: { icon: EditIcon,       color: NEUTRAL[100],    iconColor: NEUTRAL[500],   label: 'Delete', sub: '' },
};

const RecordModal = ({ open, mode, title, fields, data, onClose, onSave }: Props) => {
  const { isAdmin } = useAuth();
  const isStudy     = title.toLowerCase() === 'study';
  const emptyDefaults = Object.fromEntries(fields.map(f => [f.key, '']));

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: mode === 'create' ? emptyDefaults : data,
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  useEffect(() => {
    if (open) reset(mode === 'create' ? emptyDefaults : data);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode]);

  const onSubmit = (values: Record<string, unknown>) => { onSave?.(values); onClose(); };
  const isReadOnly  = mode === 'edit' && !isAdmin;
  const cfg         = MODE_CONFIG[mode] ?? MODE_CONFIG.view;
  const IconComp    = cfg.icon;
  const isFormMode  = mode === 'edit' || mode === 'create';

  const getRules = (key: string, label: string) => ({
    required: `${label} is required.`,
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth
      disableAutoFocus={mode === 'view'}
      disableEnforceFocus={mode === 'view'}
    >
      <DialogTitle sx={{ pb: 1.5 }}>
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Box sx={{
            width: 32, height: 32, borderRadius: 1.5, flexShrink: 0,
            bgcolor: cfg.color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <IconComp sx={{ fontSize: 16, color: cfg.iconColor }} />
          </Box>
          <Box>
            <Typography variant="h6">{cfg.label} {title}</Typography>
            {cfg.sub && <Typography variant="caption" color="text.secondary">{cfg.sub}</Typography>}
          </Box>
        </Stack>
      </DialogTitle>
      <Divider />

      <DialogContent>
        {mode === 'view' ? (
          <Grid container spacing={2.5} sx={{ pt: 0.5 }}>
            {fields.map(({ key, label }) => (
              <Grid key={key} size={{ xs: 12, sm: 6 }}>
                <Typography variant="overline" color="text.disabled" display="block" sx={{ mb: 0.5 }}>
                  {label}
                </Typography>
                <Typography variant="body2" fontWeight={600} color="text.primary">
                  {String(data[key] ?? '—')}
                </Typography>
              </Grid>
            ))}
          </Grid>
        ) : isFormMode ? (
          <Box component="form" id="record-form" onSubmit={handleSubmit(onSubmit)} sx={{ pt: 0.5 }}>
            <Grid container spacing={2}>
              {fields.map(({ key, label, type, options }) => {
                return (
                  <Grid key={key} size={{ xs: 12, sm: 6 }}>
                    <Controller
                      name={key}
                      control={control}
                      rules={getRules(key, label)}
                      render={({ field }) => (
                        <>
                          {type === 'select' && options ? (
                            <TextField
                              {...field}
                              value={String(field.value ?? '')}
                              select label={label} size="small" fullWidth
                              disabled={isReadOnly}
                              error={!!errors[key]}
                            >
                              {options.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                            </TextField>
                          ) : (
                            <TextField
                              {...field}
                              value={String(field.value ?? '')}
                              label={label} size="small" fullWidth
                              disabled={isReadOnly}
                              error={!!errors[key]}
                            />
                          )}
                          {errors[key] && (
                            <FormHelperText error sx={{ mx: 0, mt: 0.5, fontSize: '0.75rem' }}>
                              {String(errors[key]?.message ?? '')}
                            </FormHelperText>
                          )}
                        </>
                      )}
                    />
                  </Grid>
                );
              })}
              {/* Status is system-driven — shown read-only */}
              {isStudy && (
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Status" size="small" fullWidth
                    value={mode === 'create' ? 'Planned' : String(data['status'] ?? '')}
                    disabled
                    helperText={mode === 'create' ? 'Study will move to Active once sites are assigned.' : 'Status is managed automatically by the system.'}
                  />
                </Grid>
              )}
            </Grid>
          </Box>
        ) : null}
      </DialogContent>

      <Divider />
      <DialogActions>
        <Button variant="outlined" onClick={onClose} size="small">
          {mode === 'view' ? 'Close' : 'Cancel'}
        </Button>
        {mode === 'create' && (
          <Button variant="contained" type="submit" form="record-form" size="small" color="success">
            Create
          </Button>
        )}
        {mode === 'edit' && !isReadOnly && (
          <Button variant="contained" type="submit" form="record-form" size="small">
            Save changes
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default RecordModal;
