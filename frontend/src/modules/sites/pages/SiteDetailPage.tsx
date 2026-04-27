import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Button, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';\nimport HistoryIcon from '@mui/icons-material/History';
import { AppBreadcrumbs, DetailSkeleton, EmptyState, EntityAuditDrawer, ErrorState, StatusChip } from '../../../components/ui';
import { useGetSite } from '../services/site.service';
import type { Examiner } from '../../../graphql/types';
import { NEUTRAL } from '../../../theme/theme';

const EXAM_COLS: GridColDef<Examiner>[] = [
  { field: 'fullName', headerName: 'Name', flex: 1 },
  { field: 'role',     headerName: 'Role', width: 200 },
];

const InfoField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Box>
    <Typography variant="overline" color="text.disabled" display="block" sx={{ mb: 0.25 }}>{label}</Typography>
    <Typography variant="body2" fontWeight={600} color="text.primary">{value}</Typography>
  </Box>
);

const SiteDetailPage = () => {
  const { id = '' } = useParams();
  const navigate    = useNavigate();
  const [tab,         setTab]         = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { data, loading, error } = useGetSite(id);
  const site = data?.site;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1, gap: 2, flexWrap: 'wrap' }}>
        <AppBreadcrumbs crumbs={[{ label: 'Sites', to: '/sites' }, { label: site?.siteName ?? id }]} />
        {site && (
          <Button variant="outlined" size="small" startIcon={<HistoryIcon />} onClick={() => setHistoryOpen(true)}>
            History
          </Button>
        )}
      </Box>

      {loading && <DetailSkeleton />}
      {error   && <ErrorState message={error.message} />}

      {site && (
        <>
          <Stack direction="row" alignItems="center" gap={1.5} mb={0.75} flexWrap="wrap">
            <StatusChip status={site.status} />
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={3}>{site.city}, {site.country}</Typography>

          <Paper elevation={0} sx={{ p: 3, mb: 2.5, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.72rem' }}>
              Overview
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={3}>
              <InfoField label="City"      value={site.city} />
              <InfoField label="Country"   value={site.country} />
              <InfoField label="Status"    value={<StatusChip status={site.status} />} />
              <InfoField label="Examiners" value={site.examinerCount} />
            </Stack>
          </Paper>

          <Box sx={{ borderBottom: `1px solid ${NEUTRAL[200]}`, mb: 2 }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)}>
              <Tab label="Study" />
              <Tab label={`Examiners (${site.examiners?.length ?? 0})`} />
            </Tabs>
          </Box>

          {tab === 0 && site.study && (
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }}>
              <Stack direction="row" flexWrap="wrap" gap={3} mb={2}>
                <InfoField label="Protocol ID" value={site.study.protocolId} />
                <InfoField label="Sponsor"     value={site.study.sponsor} />
                <InfoField label="Phase"       value={site.study.phase} />
                <InfoField label="Status"      value={<StatusChip status={site.study.status} />} />
                <InfoField label="Start"       value={site.study.startDate} />
                <InfoField label="End"         value={site.study.endDate} />
              </Stack>
              <Typography
                variant="body2" color="primary.main" fontWeight={600}
                sx={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5,
                  '&:hover': { textDecoration: 'underline' } }}
                onClick={() => navigate(`/studies/${site.study!.id}`)}
              >
                View full study →
              </Typography>
            </Paper>
          )}

          {tab === 1 && (
            <Paper elevation={0} sx={{ borderRadius: 2, overflow: 'hidden', border: `1px solid ${NEUTRAL[200]}` }}>
              <DataGrid
                rows={site.examiners ?? []} columns={EXAM_COLS} pageSizeOptions={[10, 25]}
                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                autoHeight rowHeight={48} columnHeaderHeight={44}
                onRowClick={({ row }) => navigate(`/examiners/${row.id}`)}
                slots={{ noRowsOverlay: () => <EmptyState message="No examiners." /> }}
                sx={{ border: 'none', '& .MuiDataGrid-row': { cursor: 'pointer' } }}
              />
            </Paper>
          )}

          <EntityAuditDrawer
            open={historyOpen}
            onClose={() => setHistoryOpen(false)}
            entityType="Site"
            entityId={site.id}
            entityName={site.siteName}
          />
        </>
      )}
    </Box>
  );
};

export default SiteDetailPage;
