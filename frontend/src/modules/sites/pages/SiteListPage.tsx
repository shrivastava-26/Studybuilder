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
import { useGetSites, useCreateSite, useUpdateSite } from '../services/site.service';
import { SITE_STATUSES } from '../../../constants';
import { useAuth } from '../../../store';
import type { Site } from '../../../graphql/types';
import { NEUTRAL, BRAND } from '../../../theme/theme';
import { SITE_MODAL_FIELDS, SITE_COLUMNS, SITE_SUGGESTION_GROUPS } from '../config/site.config.tsx';

type ModalState = { mode: ModalMode; row: Site } | null;

const SiteListPage = () => {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [modal,        setModal]        = useState<ModalState>(null);
  const [search,       setSearch]       = useState('');
  const [pagination,   setPagination]   = useState({ page: 0, pageSize: 10 });
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [filter, setFilter] = useState({ status: '', country: '' });
  const [draft,  setDraft]  = useState({ status: '', country: '' });

  const [createSite] = useCreateSite();
  const [updateSite] = useUpdateSite();

  const { data, loading, error } = useGetSites({
    status:  filter.status  || undefined,
    country: filter.country || undefined,
  });

  const allRows = data?.sites ?? [];

  const rows = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return allRows;
    return allRows.filter(r =>
      SITE_SUGGESTION_GROUPS.some(({ field }) =>
        String(r[field] ?? '').toLowerCase().includes(q)
      )
    );
  }, [allRows, search]);

  const handleSearch = (q: string) => {
    setSearch(q);
    setPagination(p => ({ ...p, page: 0 }));
  };

  const countries   = useMemo(() => [...new Set(allRows.map(r => r.country))].sort(), [allRows]);
  const activeCount = Object.values(filter).filter(Boolean).length;

  const openFilter  = (e: React.MouseEvent<HTMLElement>) => { setDraft(filter); setFilterAnchor(e.currentTarget); };
  const applyFilter = () => { setFilter(draft); setPagination(p => ({ ...p, page: 0 })); setFilterAnchor(null); };
  const resetFilter = () => {
    const empty = { status: '', country: '' };
    setDraft(empty); setFilter(empty); setPagination(p => ({ ...p, page: 0 })); setFilterAnchor(null);
  };

  const columns: GridColDef<Site>[] = [
    ...SITE_COLUMNS,
    {
      field: '__actions', headerName: 'Actions', width: 70, sortable: false, disableColumnMenu: true,
      renderCell: (p: GridRenderCellParams<Site>) => (
        <RowActionsCell
          onAction={(mode) => setModal({ mode, row: p.row })}
        />
      ),
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5, gap: 2, flexWrap: 'wrap' }}>
        <AppBreadcrumbs crumbs={[{ label: 'Sites' }]} />
        {isAdmin && (
          <Button variant="contained" size="small" startIcon={<AddIcon />}
            onClick={() => setModal({ mode: 'create', row: {} as Site })}>
            New Site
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
        <SearchBox placeholder="Search name, city, country…" onSearch={handleSearch} />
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
        anchor={filterAnchor} title="Filter Sites" activeCount={activeCount}
        onClose={() => setFilterAnchor(null)} onReset={resetFilter} onApply={applyFilter}
      >
        <TextField select size="small" label="Status" fullWidth value={draft.status} onChange={e => setDraft(d => ({ ...d, status: e.target.value }))}>
          <MenuItem value=""><em>All</em></MenuItem>
          {SITE_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Country" fullWidth value={draft.country} onChange={e => setDraft(d => ({ ...d, country: e.target.value }))}>
          <MenuItem value=""><em>All</em></MenuItem>
          {countries.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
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
            onRowClick={({ row }) => navigate(`/sites/${row.id}`)}
            slots={{ noRowsOverlay: () => <EmptyState message="No sites found." /> }}
            sx={{ border: 'none', '& .MuiDataGrid-row': { cursor: 'pointer' } }}
          />
        </Paper>
      )}

      {modal && (
        <RecordModal
          open mode={modal.mode} title="Site"
          fields={SITE_MODAL_FIELDS}
          data={modal.row as unknown as Record<string, unknown>}
          onClose={() => setModal(null)}
          onSave={async (vals) => {
            try {
              if (modal.mode === 'create') {
                await createSite({ variables: { input: { name: String(vals.name), city: String(vals.city), country: String(vals.country), status: String(vals.status), studyId: String(vals.studyId) } } });
                enqueueSnackbar('Site created successfully.', { variant: 'success' });
              } else {
                await updateSite({ variables: { id: String(modal.row.id), input: { name: String(vals.name), city: String(vals.city), country: String(vals.country), status: String(vals.status), studyId: String(vals.studyId) } } });
                enqueueSnackbar('Site updated successfully.', { variant: 'success' });
              }
            } catch (e: unknown) {
              enqueueSnackbar(e instanceof Error ? e.message : 'Save failed. Please try again.', { variant: 'error' });
            }
            setModal(null);
          }}
        />
      )}
    </Box>
  );
};

export default SiteListPage;
