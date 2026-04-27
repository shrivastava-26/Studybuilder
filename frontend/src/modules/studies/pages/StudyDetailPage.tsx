import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useBlocker } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Alert, Avatar, Box, Button, Chip, Collapse, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, FormHelperText, Grid, IconButton, InputAdornment,
  ListItemIcon, Menu, MenuItem, Paper, Skeleton, Stack,
  Tab, Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import ScienceIcon        from '@mui/icons-material/Science';
import LocationOnIcon     from '@mui/icons-material/LocationOn';
import PeopleIcon         from '@mui/icons-material/People';
import CalendarTodayIcon  from '@mui/icons-material/CalendarToday';
import EditIcon           from '@mui/icons-material/Edit';
import HistoryIcon        from '@mui/icons-material/History';
import LinkIcon           from '@mui/icons-material/Link';
import MoreVertIcon       from '@mui/icons-material/MoreVert';
import SearchIcon         from '@mui/icons-material/Search';
import CloseIcon          from '@mui/icons-material/Close';
import PersonAddIcon      from '@mui/icons-material/PersonAdd';
import ExpandMoreIcon     from '@mui/icons-material/ExpandMore';
import BlockIcon          from '@mui/icons-material/Block';
import { useSnackbar } from 'notistack';
import { AppBreadcrumbs, DetailSkeleton, EmptyState, ErrorState, StatusChip } from '../../../components/ui';
import { useGetStudy, useUpdateStudy } from '../services/study.service';
import { useGetStudySiteAssignments, useDeactivateAssignment } from '../services/studySiteExaminer.service';
import { useAuth } from '../../../store';
import { BRAND, NEUTRAL } from '../../../theme/theme';
import { STUDY_MODAL_FIELDS, STUDY_DETAIL_SITE_COLS, STUDY_DETAIL_EXAMINER_COLS } from '../config/study.config.tsx';
import AssignSiteDialog from '../components/AssignSiteDialog';
import AssignExaminerToStudySiteDialog from '../components/AssignExaminerToStudySiteDialog';
import { EntityAuditDrawer } from '../../../components/ui';
import type { StudySiteExaminerAssignment } from '../../../graphql/types';

// ── SiteExaminerPanel — per-site examiner assignment panel ────────────────────

interface SiteExaminerPanelProps {
  studyId:     string;
  siteId:      string;
  siteName:    string;
  canAssign:   boolean;
  studyStatus: string;
}

const SiteExaminerPanel = ({ studyId, siteId, siteName, canAssign, studyStatus }: SiteExaminerPanelProps) => {
  const [open, setOpen]           = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { enqueueSnackbar }       = useSnackbar();
  const { data, loading }         = useGetStudySiteAssignments(studyId, siteId);
  const [deactivate]              = useDeactivateAssignment();

  const assignments = data?.studySiteExaminerAssignments ?? [];
  const assignedIds = assignments.map(a => a.examinerId);

  const handleDeactivate = async (a: StudySiteExaminerAssignment) => {
    try {
      await deactivate({ variables: { id: a.id } });
      enqueueSnackbar(`${a.examiner?.fullName ?? 'Examiner'} removed from ${siteName}`, { variant: 'success' });
    } catch (e: unknown) {
      enqueueSnackbar(e instanceof Error ? e.message : 'Failed to remove assignment', { variant: 'error' });
    }
  };

  const cols: GridColDef<StudySiteExaminerAssignment>[] = [
    { field: 'fullName',   headerName: 'Examiner', flex: 1,   valueGetter: (_v, row) => row.examiner?.fullName ?? row.examinerId },
    { field: 'role',       headerName: 'Role',     width: 200, valueGetter: (_v, row) => row.examiner?.role ?? '—' },
    { field: 'assignedAt', headerName: 'Assigned', width: 180 },
    {
      field: 'actions', headerName: '', width: 80, sortable: false,
      renderCell: ({ row }) => canAssign ? (
        <Tooltip title="Remove from study-site">
          <IconButton size="small" color="error" onClick={e => { e.stopPropagation(); handleDeactivate(row); }}>
            <BlockIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      ) : null,
    },
  ];

  return (
    <Box sx={{ border: `1px solid ${NEUTRAL[200]}`, borderRadius: 2, overflow: 'hidden', mb: 1 }}>
      <Box
        sx={{
          px: 2, py: 1.25, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          cursor: 'pointer', bgcolor: open ? NEUTRAL[50] : '#fff',
          '&:hover': { bgcolor: NEUTRAL[50] },
        }}
        onClick={() => setOpen(v => !v)}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <LocationOnIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography variant="body2" fontWeight={600}>{siteName}</Typography>
          <Chip
            label={loading ? '…' : assignments.length}
            size="small"
            sx={{ height: 18, fontSize: '0.68rem', bgcolor: BRAND[100], color: BRAND[700], '& .MuiChip-label': { px: 1 } }}
          />
        </Stack>
        <Stack direction="row" alignItems="center" gap={0.5}>
          {canAssign && (
            <Tooltip title="Assign examiner to this study-site">
              <IconButton
                size="small"
                onClick={e => { e.stopPropagation(); setDialogOpen(true); }}
                sx={{ color: 'primary.main' }}
              >
                <PersonAddIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          )}
          <ExpandMoreIcon
            sx={{ fontSize: 18, color: 'text.secondary', transform: open ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
          />
        </Stack>
      </Box>

      <Collapse in={open}>
        <Box sx={{ borderTop: `1px solid ${NEUTRAL[200]}` }}>
          <DataGrid
            rows={assignments} columns={cols}
            pageSizeOptions={[5, 10]}
            initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
            autoHeight rowHeight={44} columnHeaderHeight={40}
            slots={{ noRowsOverlay: () => <EmptyState message="No examiners assigned to this study-site yet." /> }}
            sx={{ border: 'none' }}
          />
        </Box>
      </Collapse>

      <AssignExaminerToStudySiteDialog
        open={dialogOpen}
        studyId={studyId}
        siteId={siteId}
        siteName={siteName}
        assignedExaminerIds={assignedIds}
        onClose={() => setDialogOpen(false)}
      />
    </Box>
  );
};

// ── Sub-components ─────────────────────────────────────────────────────────────

const StatCard = ({ icon, label, value, color }: {
  icon: React.ReactNode; label: string; value: React.ReactNode; color: string;
}) => (
  <Paper elevation={0} sx={{
    p: 2.5, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}`,
    display: 'flex', alignItems: 'center', gap: 2,
    background: `linear-gradient(135deg, #fff 55%, ${color}0c 100%)`,
    transition: 'box-shadow 0.2s, transform 0.15s',
    '&:hover': { boxShadow: `0 6px 20px ${color}20`, transform: 'translateY(-1px)' },
  }}>
    <Avatar sx={{ width: 42, height: 42, bgcolor: `${color}18`, color, borderRadius: 2, flexShrink: 0 }}>
      {icon}
    </Avatar>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" fontWeight={500} display="block" noWrap>{label}</Typography>
      <Typography variant="h6" fontWeight={800} color="text.primary" lineHeight={1.2}>{value}</Typography>
    </Box>
  </Paper>
);

const InfoField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Box>
    <Typography variant="overline" color="text.disabled" display="block"
      sx={{ mb: 0.5, fontSize: '0.6rem', letterSpacing: '0.1em', lineHeight: 1.4 }}>
      {label}
    </Typography>
    <Box sx={{ minHeight: 24, display: 'flex', alignItems: 'center' }}>
      {typeof value === 'string' || typeof value === 'number'
        ? <Typography variant="body2" fontWeight={600} color="text.primary">{value}</Typography>
        : value}
    </Box>
  </Box>
);

// ── Page ───────────────────────────────────────────────────────────────────────

type EditValues = Record<string, string>;

const StudyDetailPage = () => {
  const { id = '' }   = useParams();
  const navigate      = useNavigate();
  const { isAdmin }   = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [tab,          setTab]          = useState(0);
  const [editOpen,     setEditOpen]     = useState(false);
  const [assignOpen,   setAssignOpen]   = useState(false);
  const [historyOpen,  setHistoryOpen]  = useState(false);
  const [menuAnchor,   setMenuAnchor]   = useState<null | HTMLElement>(null);
  const [siteSearch,   setSiteSearch]   = useState('');
  const [saving,       setSaving]       = useState(false);
  const savingRef = useRef(false);

  const { data, loading, error, refetch } = useGetStudy(id);
  const [updateStudy] = useUpdateStudy();

  const study = data?.study;

  // ── Single source of truth for assign permission ───────────────────────────
  const isCompleted = study?.status === 'Completed';
  const canAssign   = isAdmin && !isCompleted;
  const assignTooltip = !isAdmin
    ? "You don't have permission to assign"
    : isCompleted
      ? 'Sites cannot be assigned to a completed study.'
      : '';

  // ── Edit form ──────────────────────────────────────────────────────────────
  const defaultValues: EditValues = STUDY_MODAL_FIELDS.reduce<EditValues>(
    (acc, f) => ({ ...acc, [f.key]: String((study as unknown as Record<string, unknown>)?.[f.key] ?? '') }),
    {}
  );

  const { control, handleSubmit, reset, formState: { errors, isDirty } } = useForm<EditValues>({
    defaultValues,
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  useEffect(() => {
    if (study) reset(defaultValues);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [study?.id, editOpen]);

  // ── Poll for auto-completion (endDate passed while user is on page) ────────
  const prevStatusRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!study) return;
    if (prevStatusRef.current && prevStatusRef.current !== 'Completed' && study.status === 'Completed') {
      enqueueSnackbar('Study has been completed automatically.', { variant: 'info' });
    }
    prevStatusRef.current = study.status;
  }, [study?.status, enqueueSnackbar]);

  // ── Unsaved-changes blocker ────────────────────────────────────────────────
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    editOpen && isDirty && currentLocation.pathname !== nextLocation.pathname
  );

  const handleSave = useCallback(async (vals: EditValues) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      await updateStudy({ variables: { id, input: {
        protocolId: vals.protocolId, name: vals.name, sponsor: vals.sponsor,
        phase: vals.phase, startDate: vals.startDate, endDate: vals.endDate,
      }}});
      enqueueSnackbar('Study updated successfully.', { variant: 'success' });
      setEditOpen(false);
    } catch (e: unknown) {
      enqueueSnackbar(e instanceof Error ? e.message : 'Unable to update study. Please try again.', { variant: 'error' });
    } finally {
      setSaving(false);
      savingRef.current = false;
    }
  }, [id, updateStudy, enqueueSnackbar]);

  const openMenu  = (e: React.MouseEvent<HTMLElement>) => { e.stopPropagation(); setMenuAnchor(e.currentTarget); };
  const closeMenu = () => setMenuAnchor(null);

  const filteredSites = (study?.sites ?? []).filter(s =>
    !siteSearch ||
    s.name.toLowerCase().includes(siteSearch.toLowerCase()) ||
    s.city.toLowerCase().includes(siteSearch.toLowerCase()) ||
    s.country.toLowerCase().includes(siteSearch.toLowerCase())
  );

  // ── Loading / error / not-found states ────────────────────────────────────
  if (loading && !study) return (
    <Box>
      <Box sx={{ mb: 2.5 }}>
        <Skeleton width={200} height={20} sx={{ mb: 1 }} />
        <Skeleton width={320} height={32} />
      </Box>
      <DetailSkeleton />
    </Box>
  );

  if (error) return (
    <Box>
      <AppBreadcrumbs crumbs={[{ label: 'Studies', to: '/studies' }, { label: 'Error' }]} />
      <ErrorState message={error.message} />
      <Button size="small" variant="outlined" sx={{ mt: 2 }} onClick={() => refetch()}>Retry</Button>
    </Box>
  );

  if (!loading && !study) return (
    <Box>
      <AppBreadcrumbs crumbs={[{ label: 'Studies', to: '/studies' }, { label: 'Not found' }]} />
      <Alert severity="warning" sx={{ mt: 2 }}>
        This study could not be found. It may have been removed or you may not have access.
      </Alert>
      <Button size="small" variant="outlined" sx={{ mt: 2 }} onClick={() => navigate('/studies')}>
        Back to Studies
      </Button>
    </Box>
  );

  return (
    <Box>
      {/* ── Header: breadcrumb + actions ── */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5, gap: 2, flexWrap: 'wrap' }}>
        <AppBreadcrumbs crumbs={[{ label: 'Studies', to: '/studies' }, { label: study!.name }]} />

        <Stack direction="row" gap={1} alignItems="center">
          <Button
            variant="outlined" size="small" startIcon={<HistoryIcon />}
            onClick={() => setHistoryOpen(true)}
          >
            History
          </Button>

          {/* Assign Site — single entry point, driven by canAssign */}
          <Tooltip title={assignTooltip}>
            <span>
              <Button
                variant="outlined" size="small" startIcon={<LinkIcon />}
                disabled={!canAssign}
                onClick={() => setAssignOpen(true)}
                sx={{ '&.Mui-disabled': { opacity: 0.45 } }}
              >
                Assign Site
              </Button>
            </span>
          </Tooltip>

          <IconButton size="small" onClick={openMenu}
            sx={{ border: `1px solid ${NEUTRAL[200]}`, borderRadius: 1.5, color: 'text.secondary' }}>
            <MoreVertIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Stack>
      </Box>

      {/* ── Ellipsis menu — Edit only (Assign is the header button above) ── */}
      <Menu
        anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 160 } } }}
      >
        {isAdmin ? (
          <MenuItem onClick={() => { closeMenu(); setEditOpen(true); }} sx={{ gap: 1.5 }}>
            <ListItemIcon sx={{ minWidth: 0 }}><EditIcon fontSize="small" color="primary" /></ListItemIcon>
            <Typography variant="body2">Edit study</Typography>
          </MenuItem>
        ) : (
          <Tooltip title="You don't have permission to edit" placement="left">
            <span>
              <MenuItem disabled sx={{ opacity: 0.45, pointerEvents: 'none', gap: 1.5 }}>
                <ListItemIcon sx={{ minWidth: 0 }}><EditIcon fontSize="small" /></ListItemIcon>
                <Typography variant="body2">Edit study</Typography>
              </MenuItem>
            </span>
          </Tooltip>
        )}
      </Menu>

      {study && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>

          {/* ── Completed banner ── */}
          {isCompleted && (
            <Alert severity="info" sx={{ borderRadius: 2 }}>
              This study is completed. Site assignment is no longer allowed.
            </Alert>
          )}

          {/* ── Hero Banner ── */}
          <Paper elevation={0} sx={{
            borderRadius: 3, overflow: 'hidden', position: 'relative',
            background: `linear-gradient(135deg, ${BRAND[950]} 0%, ${BRAND[800]} 50%, ${BRAND[600]} 100%)`,
            border: `1px solid ${BRAND[900]}`,
          }}>
            <Box sx={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
            <Box sx={{ position: 'absolute', bottom: -30, right: 120, width: 130, height: 130, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />

            <Box sx={{ p: { xs: 2.5, sm: 3 }, position: 'relative' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent="space-between" gap={2}>
                <Stack direction="row" alignItems="center" gap={2} sx={{ minWidth: 0, flex: 1 }}>
                  <Box sx={{
                    width: 48, height: 48, borderRadius: 2.5, flexShrink: 0,
                    bgcolor: 'rgba(255,255,255,0.12)', border: '1.5px solid rgba(255,255,255,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <ScienceIcon sx={{ fontSize: 24, color: '#fff' }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Tooltip title={study.name} placement="bottom-start">
                      <Typography variant="h5" fontWeight={800} color="#fff"
                        letterSpacing="-0.02em" lineHeight={1.25}
                        sx={{ wordBreak: 'break-word', overflow: 'hidden', textOverflow: 'ellipsis',
                          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                        {study.name}
                      </Typography>
                    </Tooltip>
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', mt: 0.5 }} noWrap>
                      {study.protocolId} · {study.sponsor}
                    </Typography>
                  </Box>
                </Stack>
                <Stack direction="row" gap={1} flexShrink={0} flexWrap="wrap">
                  <StatusChip status={study.status} />
                  <Chip label={study.phase} size="small" sx={{
                    bgcolor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.9)',
                    border: '1px solid rgba(255,255,255,0.2)', fontWeight: 700,
                    fontSize: '0.7rem', height: 22, '& .MuiChip-label': { px: 1.25 },
                  }} />
                </Stack>
              </Stack>

              <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.1)' }} />
              <Stack direction="row" gap={3} flexWrap="wrap">
                {[
                  { label: 'Start',     value: study.startDate },
                  { label: 'End',       value: study.endDate },
                  { label: 'Sites',     value: study.siteCount },
                  { label: 'Examiners', value: study.examinerCount },
                ].map(({ label, value }) => (
                  <Box key={label}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.62rem', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block' }}>
                      {label}
                    </Typography>
                    <Typography variant="body2" fontWeight={700} color="rgba(255,255,255,0.9)">{value}</Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
          </Paper>

          {/* ── Stat Cards ── */}
          <Grid container spacing={2}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <StatCard icon={<LocationOnIcon sx={{ fontSize: 20 }} />}    label="Total Sites"     value={study.siteCount}    color="#ef4444" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <StatCard icon={<PeopleIcon sx={{ fontSize: 20 }} />}        label="Total Examiners" value={study.examinerCount} color="#8b5cf6" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <StatCard icon={<CalendarTodayIcon sx={{ fontSize: 20 }} />} label="Start Date"      value={study.startDate}    color="#0ea5e9" />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <StatCard icon={<CalendarTodayIcon sx={{ fontSize: 20 }} />} label="End Date"        value={study.endDate}      color="#10b981" />
            </Grid>
          </Grid>

          {/* ── Overview Card ── */}
          <Paper elevation={0} sx={{ borderRadius: 2.5, overflow: 'hidden', border: `1px solid ${NEUTRAL[200]}` }}>
            <Box sx={{
              px: 3, py: 2,
              background: `linear-gradient(90deg, ${BRAND[50]} 0%, #fff 100%)`,
              borderBottom: `1px solid ${NEUTRAL[200]}`,
              display: 'flex', alignItems: 'center', gap: 1.5,
            }}>
              <Box sx={{ width: 3, height: 18, borderRadius: 2, bgcolor: BRAND[500], flexShrink: 0 }} />
              <Typography variant="overline" color="text.secondary" sx={{ fontSize: '0.65rem', letterSpacing: '0.1em' }}>
                Study Overview
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Grid container spacing={{ xs: 2.5, sm: 3 }}>
                {[
                  { label: 'Protocol ID',     value: study.protocolId },
                  { label: 'Sponsor',         value: study.sponsor },
                  { label: 'Phase',           value: <Chip label={study.phase} size="small" variant="outlined" sx={{ borderColor: BRAND[200], color: BRAND[700], fontWeight: 700, fontSize: '0.72rem', height: 22 }} /> },
                  { label: 'Status',          value: <StatusChip status={study.status} /> },
                  { label: 'Start Date',      value: study.startDate },
                  { label: 'End Date',        value: study.endDate },
                  { label: 'Total Sites',     value: study.siteCount },
                  { label: 'Total Examiners', value: study.examinerCount },
                ].map(({ label, value }) => (
                  <Grid key={label} size={{ xs: 6, sm: 4, md: 3 }}>
                    <InfoField label={label} value={value} />
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Paper>

          {/* ── Tabs: Sites & Examiners ── */}
          <Paper elevation={0} sx={{ borderRadius: 2.5, overflow: 'hidden', border: `1px solid ${NEUTRAL[200]}` }}>
            <Box sx={{
              borderBottom: `1px solid ${NEUTRAL[200]}`,
              background: `linear-gradient(90deg, ${NEUTRAL[50]} 0%, #fff 100%)`,
              px: 1,
            }}>
              <Tabs value={tab} onChange={(_, v) => setTab(v)}>
                <Tab label={
                  <Stack direction="row" alignItems="center" gap={0.75}>
                    <LocationOnIcon sx={{ fontSize: 15 }} />
                    <span>Sites ({study.sites?.length ?? 0})</span>
                  </Stack>
                } />
                <Tab label={
                  <Stack direction="row" alignItems="center" gap={0.75}>
                    <PeopleIcon sx={{ fontSize: 15 }} />
                    <span>Examiners ({study.examiners?.length ?? 0})</span>
                  </Stack>
                } />
              </Tabs>
            </Box>

            {tab === 0 && (
              <Box>
                {(study.sites?.length ?? 0) > 0 && (
                  <Box sx={{ px: 2, pt: 2, pb: 1 }}>
                    <TextField
                      size="small" placeholder="Search sites…"
                      value={siteSearch} onChange={e => setSiteSearch(e.target.value)}
                      sx={{ maxWidth: 320 }}
                      slotProps={{
                        input: {
                          startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: NEUTRAL[400] }} /></InputAdornment>,
                          endAdornment: siteSearch ? (
                            <InputAdornment position="end">
                              <IconButton size="small" onClick={() => setSiteSearch('')}><CloseIcon sx={{ fontSize: 14 }} /></IconButton>
                            </InputAdornment>
                          ) : null,
                        },
                      }}
                    />
                  </Box>
                )}
                <DataGrid
                  rows={filteredSites} columns={STUDY_DETAIL_SITE_COLS}
                  pageSizeOptions={[5, 10]}
                  initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                  autoHeight rowHeight={48} columnHeaderHeight={44}
                  onRowClick={({ row }) => navigate(`/sites/${row.id}`)}
                  slots={{ noRowsOverlay: () => (
                    <EmptyState message={siteSearch ? `No sites match "${siteSearch}".` : 'No sites assigned yet.'} />
                  )}}
                  sx={{ border: 'none', '& .MuiDataGrid-row': { cursor: 'pointer' } }}
                />

                {/* ── Per-site examiner allocation (FR-6) ── */}
                {filteredSites.length > 0 && (
                  <Box sx={{ px: 2, pb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, mt: 1 }}>
                      <Box sx={{ width: 3, height: 16, borderRadius: 1, bgcolor: BRAND[500] }} />
                      <Typography variant="overline" color="text.secondary" sx={{ fontSize: '0.62rem', letterSpacing: '0.1em' }}>
                        Examiner Allocations per Site
                      </Typography>
                    </Box>
                    {filteredSites.map(site => (
                      <SiteExaminerPanel
                        key={site.id}
                        studyId={study!.id}
                        siteId={site.id}
                        siteName={site.name}
                        canAssign={canAssign}
                        studyStatus={study!.status}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            )}

            {tab === 1 && (
              <DataGrid
                rows={study.examiners ?? []} columns={STUDY_DETAIL_EXAMINER_COLS}
                pageSizeOptions={[5, 10]}
                initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                autoHeight rowHeight={48} columnHeaderHeight={44}
                onRowClick={({ row }) => navigate(`/examiners/${row.id}`)}
                slots={{ noRowsOverlay: () => <EmptyState message="No examiners assigned yet." /> }}
                sx={{ border: 'none', '& .MuiDataGrid-row': { cursor: 'pointer' } }}
              />
            )}
          </Paper>

        </Box>
      )}

      {/* ── Edit Dialog ── */}
      <Dialog open={editOpen} onClose={() => !saving && setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ pb: 1.5 }}>
          <Stack direction="row" alignItems="center" gap={1.5}>
            <Box sx={{
              width: 32, height: 32, borderRadius: 1.5, flexShrink: 0,
              bgcolor: 'primary.light', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <EditIcon sx={{ fontSize: 16, color: 'primary.main' }} />
            </Box>
            <Box>
              <Typography variant="h6">Edit Study</Typography>
              <Typography variant="caption" color="text.secondary">Update record fields below</Typography>
            </Box>
          </Stack>
        </DialogTitle>
        <Divider />
        <DialogContent>
          <Box component="form" id="study-edit-form" onSubmit={handleSubmit(handleSave)} sx={{ pt: 0.5 }}>
            <Grid container spacing={2}>
              {STUDY_MODAL_FIELDS.map(({ key, label, type, options }) => (
                <Grid key={key} size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name={key as keyof EditValues}
                    control={control}
                    rules={{
                      required: `${label} is required.`,
                      ...(key === 'endDate' ? {
                        validate: (v: string) => {
                          const start = (control._formValues as EditValues)['startDate'];
                          if (start && v && v < start) return 'End date cannot be earlier than start date.';
                          return true;
                        },
                      } : {}),
                    }}
                    render={({ field }) => (
                      <>
                        {type === 'select' && options ? (
                          <TextField
                            {...field} value={String(field.value ?? '')}
                            select label={label} size="small" fullWidth
                            error={!!errors[key as keyof EditValues]}
                          >
                            {options.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
                          </TextField>
                        ) : (
                          <TextField
                            {...field} value={String(field.value ?? '')}
                            label={label} size="small" fullWidth
                            error={!!errors[key as keyof EditValues]}
                          />
                        )}
                        {errors[key as keyof EditValues] && (
                          <FormHelperText error sx={{ mx: 0, mt: 0.5, fontSize: '0.75rem' }}>
                            {String(errors[key as keyof EditValues]?.message ?? '')}
                          </FormHelperText>
                        )}
                      </>
                    )}
                  />
                </Grid>
              ))}
              {/* Status is system-driven — shown read-only */}
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Status" size="small" fullWidth
                  value={study?.status ?? ''}
                  disabled
                  helperText="Status is managed automatically by the system."
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <Divider />
        <DialogActions>
          <Button variant="outlined" size="small" onClick={() => setEditOpen(false)} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained" size="small" type="submit" form="study-edit-form"
            disabled={!isDirty || saving}
          >
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Assign Site Dialog — rendered once, opened via canAssign gate ── */}
      {study && (
        <AssignSiteDialog
          open={assignOpen}
          studyId={study.id}
          studyName={study.name}
          onClose={() => setAssignOpen(false)}
        />
      )}

      {study && (
        <EntityAuditDrawer
          open={historyOpen}
          onClose={() => setHistoryOpen(false)}
          entityType="Study"
          entityId={study.id}
          entityName={study.name}
        />
      )}

      {/* ── Unsaved changes blocker ── */}
      {blocker.state === 'blocked' && (
        <Dialog open onClose={() => blocker.reset()} maxWidth="xs" fullWidth>
          <DialogTitle>Unsaved changes</DialogTitle>
          <Divider />
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              You have unsaved changes. Are you sure you want to leave? Your changes will be lost.
            </Typography>
          </DialogContent>
          <Divider />
          <DialogActions>
            <Button variant="outlined" size="small" onClick={() => blocker.reset()}>Stay</Button>
            <Button variant="contained" size="small" color="error" onClick={() => blocker.proceed()}>Leave</Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default StudyDetailPage;
