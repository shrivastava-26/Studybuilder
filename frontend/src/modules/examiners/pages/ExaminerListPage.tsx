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
import { useGetExaminers, useCreateExaminer, useUpdateExaminer } from '../services/examiner.service';
import { EXAMINER_ROLES } from '../../../constants';
import { useAuth } from '../../../store';
import type { Examiner } from '../../../graphql/types';
import { NEUTRAL, BRAND } from '../../../theme/theme';
import { EXAMINER_MODAL_FIELDS, EXAMINER_COLUMNS, EXAMINER_SUGGESTION_GROUPS } from '../config/examiner.config.tsx';
import AssignExaminerDialog from '../components/AssignExaminerDialog';

type ModalState = { mode: ModalMode; row: Examiner } | null;

const ExaminerListPage = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [modal,          setModal]          = useState<ModalState>(null);
  const [assignExaminer, setAssignExaminer] = useState<Examiner | null>(null);
  const [search,         setSearch]         = useState('');
  const [pagination,     setPagination]     = useState({ page: 0, pageSize: 10 });
  const [filterAnchor,   setFilterAnchor]   = useState<null | HTMLElement>(null);
  const [filter, setFilter] = useState({ role: '' });
  const [draft,  setDraft]  = useState({ role: '' });

  const [createExaminer] = useCreateExaminer();
  const [updateExaminer] = useUpdateExaminer();

  const { data, loading, error } = useGetExaminers({ role: filter.role || undefined });

  const allRows = data?.examiners ?? [];

  const rows = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return allRows;
    return allRows.filter(r =>
      EXAMINER_SUGGESTION_GROUPS.some(({ field }) =>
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
    const empty = { role: '' };
    setDraft(empty); setFilter(empty); setPagination(p => ({ ...p, page: 0 })); setFilterAnchor(null);
  };

  const columns: GridColDef<Examiner>[] = [
    ...EXAMINER_COLUMNS,
    {
      field: '__actions', headerName: 'Actions', width: 70, sortable: false, disableColumnMenu: true,
      renderCell: (p: GridRenderCellParams<Examiner>) => (
        <RowActionsCell
          onAction={(mode) => setModal({ mode, row: p.row })}
          onAssign={() => setAssignExaminer(p.row)}
          assignLabel="Assign to site"
        />
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5, gap: 2, flexWrap: 'wrap' }}>
        <AppBreadcrumbs crumbs={[{ label: 'Examiners' }]} />
        {isAdmin && (
          <Button variant="contained" size="small" startIcon={<AddIcon />}
            onClick={() => setModal({ mode: 'create', row: {} as Examiner })}>
            New Examiner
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
        <SearchBox placeholder="Search name or role…" onSearch={handleSearch} />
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
        anchor={filterAnchor} title="Filter Examiners" activeCount={activeCount}
        onClose={() => setFilterAnchor(null)} onReset={resetFilter} onApply={applyFilter}
      >
        <TextField select size="small" label="Role" fullWidth value={draft.role} onChange={e => setDraft(d => ({ ...d, role: e.target.value }))}>
          <MenuItem value=""><em>All roles</em></MenuItem>
          {EXAMINER_ROLES.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}
        </TextField>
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
            onRowClick={({ row }) => navigate(`/examiners/${row.id}`)}
            slots={{ noRowsOverlay: () => <EmptyState message="No examiners found." /> }}
            sx={{ border: 'none', '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          />
        </Paper>
      )}

      {modal && (
        <RecordModal
          open mode={modal.mode} title="Examiner"
          fields={EXAMINER_MODAL_FIELDS}
          data={modal.row as unknown as Record<string, unknown>}
          onClose={() => setModal(null)}
          onSave={async (vals) => {
            try {
              if (modal.mode === 'create') {
                await createExaminer({ variables: { input: { firstName: String(vals.firstName), lastName: String(vals.lastName), role: String(vals.role), siteId: String(vals.siteId), studyId: String(vals.studyId) } } });
                enqueueSnackbar('Examiner created successfully.', { variant: 'success' });
              } else {
                await updateExaminer({ variables: { id: String(modal.row.id), input: { firstName: String(vals.firstName), lastName: String(vals.lastName), role: String(vals.role), siteId: String(vals.siteId), studyId: String(vals.studyId) } } });
                enqueueSnackbar('Examiner updated successfully.', { variant: 'success' });
              }
            } catch (e: unknown) {
              enqueueSnackbar(e instanceof Error ? e.message : 'Save failed. Please try again.', { variant: 'error' });
            }
            setModal(null);
          }}
        />
      )}

      {assignExaminer && (
        <AssignExaminerDialog
          open
          examinerId={assignExaminer.id}
          examinerName={assignExaminer.fullName}
          onClose={() => setAssignExaminer(null)}
        />
      )}
    </Box>
  );
};

export default ExaminerListPage;
