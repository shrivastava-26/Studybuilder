import { useState, useMemo } from 'react';
import { Box, Button, MenuItem, Paper, TextField } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import AddIcon        from '@mui/icons-material/Add';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useSnackbar } from 'notistack';
import {
  AppBreadcrumbs, EmptyState, ErrorState,
  FilterPopover, RecordModal, RowActionsCell, SearchBox,
} from '../../../components/ui';
import type { ModalMode } from '../../../components/ui';
import { useGetStudies, useCreateStudy, useUpdateStudy } from '../services/study.service';
import { STUDY_STATUSES, STUDY_PHASES } from '../../../constants';
import { useAuth } from '../../../store';
import type { Study } from '../../../graphql/types';
import { NEUTRAL, BRAND } from '../../../theme/theme';
import { STUDY_MODAL_FIELDS, STUDY_COLUMNS, STUDY_SUGGESTION_GROUPS } from '../config/study.config.tsx';
import AssignSiteDialog from '../components/AssignSiteDialog';

type ModalState = { mode: ModalMode; row: Study } | null;

const StudyListPage = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [modal,        setModal]        = useState<ModalState>(null);
  const [assignStudy,  setAssignStudy]  = useState<Study | null>(null);
  const [search,       setSearch]       = useState('');
  const [pagination,   setPagination]   = useState({ page: 0, pageSize: 10 });
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [filter, setFilter] = useState({ status: '', phase: '', sponsor: '' });
  const [draft,  setDraft]  = useState({ status: '', phase: '', sponsor: '' });

  const [createStudy] = useCreateStudy();
  const [updateStudy] = useUpdateStudy();

  const { data, loading, error } = useGetStudies({
    status:  filter.status  || undefined,
    phase:   filter.phase   || undefined,
    sponsor: filter.sponsor || undefined,
  });

  const allRows = data?.studies ?? [];

  const rows = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return allRows;
    return allRows.filter(r =>
      STUDY_SUGGESTION_GROUPS.some(({ field }) =>
        String(r[field] ?? '').toLowerCase().includes(q)
      )
    );
  }, [allRows, search]);

  const handleSearch = (q: string) => {
    setSearch(q);
    setPagination(p => ({ ...p, page: 0 }));
  };

  const activeCount = Object.values(filter).filter(Boolean).length;
  const openFilter  = (e: React.MouseEvent<HTMLElement>) => { setDraft(filter); setFilterAnchor(e.currentTarget); };
  const applyFilter = () => { setFilter(draft); setPagination(p => ({ ...p, page: 0 })); setFilterAnchor(null); };
  const resetFilter = () => {
    const empty = { status: '', phase: '', sponsor: '' };
    setDraft(empty); setFilter(empty); setPagination(p => ({ ...p, page: 0 })); setFilterAnchor(null);
  };

  const columns: GridColDef<Study>[] = [
    ...STUDY_COLUMNS,
    {
      field: '__actions',
      headerName: 'Actions',
      width: 70,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (p: GridRenderCellParams<Study>) => {
        const isCompleted = p.row.status === 'Completed';
        return (
          <RowActionsCell
            onAction={(mode) => setModal({ mode, row: p.row })}
            onAssign={() => setAssignStudy(p.row)}
            assignLabel="Assign site"
            assignDisabled={isCompleted}
            assignDisabledReason="Sites cannot be assigned to a completed study."
          />
        );
      },
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5, gap: 2, flexWrap: 'wrap' }}>
        <AppBreadcrumbs crumbs={[{ label: 'Studies' }]} />
        {isAdmin && (
          <Button variant="contained" size="small" startIcon={<AddIcon />}
            onClick={() => setModal({ mode: 'create', row: {} as Study })}>
            New Study
          </Button>
        )}
      </Box>

      <Box sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        mb: 2.5, px: 2, py: 1.5,
        bgcolor: 'background.paper',
        borderRadius: 2.5,
        boxShadow: '0 1px 4px rgba(15,23,42,0.07)',
        border: `1px solid ${NEUTRAL[100]}`,
      }}>
        <SearchBox placeholder="Search name, protocol, sponsor…" onSearch={handleSearch} />
        <Button
          variant={activeCount > 0 ? 'contained' : 'outlined'}
          startIcon={<FilterListIcon sx={{ fontSize: 16 }} />}
          onClick={openFilter}
          size="small"
          sx={{
            borderRadius: 2, px: 2, py: 0.875, fontWeight: 600, fontSize: '0.8125rem',
            ...(activeCount > 0
              ? {}
              : { borderColor: NEUTRAL[300], color: NEUTRAL[600], '&:hover': { borderColor: BRAND[400], color: BRAND[600], bgcolor: BRAND[50] } }
            ),
          }}
        >
          Filters{activeCount > 0 ? ` · ${activeCount}` : ''}
        </Button>
      </Box>

      <FilterPopover
        anchor={filterAnchor} title="Filter Studies" activeCount={activeCount}
        onClose={() => setFilterAnchor(null)} onReset={resetFilter} onApply={applyFilter}
      >
        <TextField select size="small" label="Status" fullWidth value={draft.status}
          onChange={e => setDraft(d => ({ ...d, status: e.target.value }))}>
          <MenuItem value=""><em>All statuses</em></MenuItem>
          {STUDY_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Phase" fullWidth value={draft.phase}
          onChange={e => setDraft(d => ({ ...d, phase: e.target.value }))}>
          <MenuItem value=""><em>All phases</em></MenuItem>
          {STUDY_PHASES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
        </TextField>
        <TextField size="small" label="Sponsor" fullWidth value={draft.sponsor}
          onChange={e => setDraft(d => ({ ...d, sponsor: e.target.value }))} placeholder="e.g. Pfizer" />
      </FilterPopover>

      {error && <ErrorState message={error.message} />}

      {!error && (
        <Paper elevation={0} sx={{ borderRadius: 2, overflow: 'hidden', border: `1px solid ${NEUTRAL[200]}` }}>
          <DataGrid
            rows={rows} columns={columns} loading={loading}
            autoHeight rowHeight={48} columnHeaderHeight={44}
            pageSizeOptions={[10, 25, 50]}
            paginationModel={pagination}
            onPaginationModelChange={setPagination}
            onRowClick={({ row }) => navigate(`/studies/${row.id}`)}
            slots={{ noRowsOverlay: () => <EmptyState message="No studies found." /> }}
            sx={{ border: 'none', '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          />
        </Paper>
      )}

      {modal && (
        <RecordModal
          open mode={modal.mode} title="Study"
          fields={STUDY_MODAL_FIELDS}
          data={modal.row as unknown as Record<string, unknown>}
          onClose={() => setModal(null)}
          onSave={async (vals) => {
            try {
              if (modal.mode === 'create') {
                await createStudy({ variables: { input: {
                  protocolId: String(vals.protocolId), name: String(vals.name),
                  sponsor: String(vals.sponsor), phase: String(vals.phase),
                  startDate: String(vals.startDate), endDate: String(vals.endDate),
                }}});
                enqueueSnackbar('Study created in Planned status.', { variant: 'success' });
              } else {
                await updateStudy({ variables: { id: String(modal.row.id), input: {
                  protocolId: String(vals.protocolId), name: String(vals.name),
                  sponsor: String(vals.sponsor), phase: String(vals.phase),
                  startDate: String(vals.startDate), endDate: String(vals.endDate),
                }}});
                enqueueSnackbar('Study updated successfully.', { variant: 'success' });
              }
            } catch (e: unknown) {
              enqueueSnackbar(e instanceof Error ? e.message : 'Save failed. Please try again.', { variant: 'error' });
            }
            setModal(null);
          }}
        />
      )}

      {assignStudy && (
        <AssignSiteDialog
          open
          studyId={assignStudy.id}
          studyName={assignStudy.name}
          onClose={() => setAssignStudy(null)}
        />
      )}
    </Box>
  );
};

export default StudyListPage;
