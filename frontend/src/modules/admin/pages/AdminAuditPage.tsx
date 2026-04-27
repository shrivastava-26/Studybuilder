import { useState } from 'react';
import {
  Box, Button, Chip, Divider, MenuItem, Paper,
  Stack, TextField, Typography, Grid,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import FilterListIcon  from '@mui/icons-material/FilterList';
import RefreshIcon     from '@mui/icons-material/Refresh';
import SecurityIcon    from '@mui/icons-material/Security';
import BlockIcon       from '@mui/icons-material/Block';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { AppBreadcrumbs, ErrorState, KpiCard } from '../../../components/ui';
import { useGetAuditLogs, useGetAuditSummary } from '../services/audit.service';
import type { AuditLog, AuditFilter } from '../services/audit.service';
import { NEUTRAL } from '../../../theme/theme';

const OUTCOME_COLORS: Record<string, 'success' | 'error' | 'warning' | 'default'> = {
  SUCCESS: 'success',
  FAILURE: 'error',
  DENIED:  'warning',
};

const OUTCOME_OPTIONS = ['SUCCESS', 'FAILURE', 'DENIED'];
const ROLE_OPTIONS    = ['ADMIN', 'VIEWER'];
const ENTITY_OPTIONS  = ['Study', 'Site', 'Examiner'];

const formatTs = (ts: string) => {
  try { return new Date(ts).toLocaleString(); } catch { return ts; }
};

const COLUMNS: GridColDef<AuditLog>[] = [
  { field: 'timestamp',     headerName: 'Time',        width: 160, valueFormatter: (v) => formatTs(String(v)) },
  { field: 'actorEmail',    headerName: 'Actor',        width: 180, valueFormatter: (v) => v ?? '—' },
  { field: 'actorRole',     headerName: 'Role',         width: 90,  valueFormatter: (v) => v ?? '—' },
  { field: 'action',        headerName: 'Action',       flex: 1, minWidth: 180 },
  { field: 'entityType',    headerName: 'Entity',       width: 100, valueFormatter: (v) => v ?? '—' },
  { field: 'entityId',      headerName: 'Entity ID',    width: 90,  valueFormatter: (v) => v ?? '—' },
  {
    field: 'outcome', headerName: 'Outcome', width: 100,
    renderCell: ({ value }) => (
      <Chip
        label={value}
        size="small"
        color={OUTCOME_COLORS[value as string] ?? 'default'}
        sx={{ fontWeight: 700, fontSize: '0.7rem' }}
      />
    ),
  },
  { field: 'requestId',     headerName: 'Request ID',   width: 130, valueFormatter: (v) => v ? String(v).slice(0, 8) + '…' : '—' },
  { field: 'operationName', headerName: 'Operation',    width: 160, valueFormatter: (v) => v ?? '—' },
];

const AdminAuditPage = () => {
  const [page,     setPage]     = useState(0);   // DataGrid is 0-indexed
  const [pageSize, setPageSize] = useState(25);
  const [filter,   setFilter]   = useState<AuditFilter>({});
  const [draft,    setDraft]    = useState<AuditFilter>({});
  const [showFilter, setShowFilter] = useState(false);

  const { data, loading, error, refetch } = useGetAuditLogs({
    page:     page + 1,
    pageSize,
    sortField: 'timestamp',
    sortDir:   'DESC',
    filter,
  });

  const { data: summaryData, loading: summaryLoading } = useGetAuditSummary();
  const summary = summaryData?.auditSummary;

  const applyFilter = () => { setFilter(draft); setPage(0); setShowFilter(false); };
  const resetFilter = () => { setDraft({}); setFilter({}); setPage(0); setShowFilter(false); };

  const activeCount = Object.values(filter).filter(Boolean).length;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5, gap: 2, flexWrap: 'wrap' }}>
        <AppBreadcrumbs crumbs={[{ label: 'Admin' }, { label: 'Audit Logs' }]} />
        <Button variant="outlined" size="small" startIcon={<RefreshIcon />} onClick={() => refetch()}>
          Refresh
        </Button>
      </Box>

      {/* Summary KPIs */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          {summaryLoading
            ? <Paper elevation={0} sx={{ p: 2.5, height: 108, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }} />
            : <KpiCard title="Events Today"     value={summary?.totalToday ?? 0} icon={<SecurityIcon />}    color="#6366f1" />
          }
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          {summaryLoading
            ? <Paper elevation={0} sx={{ p: 2.5, height: 108, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }} />
            : <KpiCard title="Permission Denied" value={summary?.denied ?? 0}     icon={<BlockIcon />}       color="#ef4444" />
          }
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          {summaryLoading
            ? <Paper elevation={0} sx={{ p: 2.5, height: 108, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }} />
            : <KpiCard title="Unique Actors"     value={summary?.byActor.length ?? 0} icon={<CheckCircleIcon />} color="#10b981" />
          }
        </Grid>
      </Grid>

      {/* Toolbar */}
      <Paper elevation={0} sx={{
        display: 'flex', alignItems: 'center', gap: 1.5,
        px: 2, py: 1.5, mb: 2, borderRadius: 2,
        border: `1px solid ${NEUTRAL[200]}`, bgcolor: 'background.paper',
      }}>
        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          {data?.auditLogs.total ?? 0} total events
        </Typography>
        <Button
          variant={activeCount > 0 ? 'contained' : 'outlined'}
          startIcon={<FilterListIcon />}
          size="small"
          onClick={() => { setDraft(filter); setShowFilter(v => !v); }}
        >
          Filters{activeCount > 0 ? ` · ${activeCount}` : ''}
        </Button>
      </Paper>

      {/* Filter panel */}
      {showFilter && (
        <Paper elevation={0} sx={{ p: 2.5, mb: 2, borderRadius: 2, border: `1px solid ${NEUTRAL[200]}` }}>
          <Typography variant="subtitle2" fontWeight={700} mb={2}>Filter Audit Logs</Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField select size="small" label="Outcome" fullWidth value={draft.outcome ?? ''}
                onChange={e => setDraft(d => ({ ...d, outcome: e.target.value || undefined }))}>
                <MenuItem value=""><em>All</em></MenuItem>
                {OUTCOME_OPTIONS.map(o => <MenuItem key={o} value={o}>{o}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField select size="small" label="Role" fullWidth value={draft.actorRole ?? ''}
                onChange={e => setDraft(d => ({ ...d, actorRole: e.target.value || undefined }))}>
                <MenuItem value=""><em>All</em></MenuItem>
                {ROLE_OPTIONS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField select size="small" label="Entity Type" fullWidth value={draft.entityType ?? ''}
                onChange={e => setDraft(d => ({ ...d, entityType: e.target.value || undefined }))}>
                <MenuItem value=""><em>All</em></MenuItem>
                {ENTITY_OPTIONS.map(e => <MenuItem key={e} value={e}>{e}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField size="small" label="Search" fullWidth value={draft.search ?? ''}
                placeholder="action, email, entity…"
                onChange={e => setDraft(d => ({ ...d, search: e.target.value || undefined }))} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField size="small" label="From date" type="date" fullWidth
                value={draft.dateFrom ?? ''}
                slotProps={{ inputLabel: { shrink: true } }}
                onChange={e => setDraft(d => ({ ...d, dateFrom: e.target.value || undefined }))} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField size="small" label="To date" type="date" fullWidth
                value={draft.dateTo ?? ''}
                slotProps={{ inputLabel: { shrink: true } }}
                onChange={e => setDraft(d => ({ ...d, dateTo: e.target.value || undefined }))} />
            </Grid>
          </Grid>
          <Divider sx={{ my: 2 }} />
          <Stack direction="row" gap={1} justifyContent="flex-end">
            <Button size="small" variant="outlined" onClick={resetFilter}>Reset</Button>
            <Button size="small" variant="contained" onClick={applyFilter}>Apply</Button>
          </Stack>
        </Paper>
      )}

      {error && <ErrorState message={error.message} />}

      {!error && (
        <Paper elevation={0} sx={{ borderRadius: 2, overflow: 'hidden', border: `1px solid ${NEUTRAL[200]}` }}>
          <DataGrid
            rows={data?.auditLogs.items ?? []}
            columns={COLUMNS}
            loading={loading}
            rowCount={data?.auditLogs.total ?? 0}
            paginationMode="server"
            paginationModel={{ page, pageSize }}
            onPaginationModelChange={({ page: p, pageSize: ps }) => { setPage(p); setPageSize(ps); }}
            pageSizeOptions={[25, 50, 100]}
            autoHeight
            rowHeight={48}
            columnHeaderHeight={44}
            disableRowSelectionOnClick
            sx={{ border: 'none' }}
          />
        </Paper>
      )}
    </Box>
  );
};

export default AdminAuditPage;
