import { Box, Chip, Divider, List, ListItemButton, ListItemText, Paper, Skeleton, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useQueryParams } from '../../../hooks';
import { useSearch } from '../services/search.service';
import { AppBreadcrumbs, EmptyState, ErrorState, StatusChip } from '../../../components/ui';
import { NEUTRAL } from '../../../theme/theme';

const SectionSkeleton = () => (
  <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}`, mb: 2 }}>
    <Skeleton width={140} height={24} sx={{ mb: 1.5 }} />
    {[1, 2, 3].map((i) => <Skeleton key={i} height={52} sx={{ mb: 0.5, borderRadius: 1 }} />)}
  </Paper>
);

const SectionHeader = ({ label, count }: { label: string; count: number }) => (
  <Stack direction="row" alignItems="center" gap={1.5} mb={1.5}>
    <Typography variant="subtitle1" fontWeight={700}>{label}</Typography>
    <Chip label={count} size="small" sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }} />
  </Stack>
);

const SearchPage = () => {
  const navigate = useNavigate();
  const { params } = useQueryParams<{ q: string }>();
  const q = params.q ?? '';
  const { data, loading, error } = useSearch(q);

  const studies   = data?.search.studies   ?? [];
  const sites     = data?.search.sites     ?? [];
  const examiners = data?.search.examiners ?? [];
  const total     = studies.length + sites.length + examiners.length;

  return (
    <Box>
      <AppBreadcrumbs crumbs={[{ label: 'Search Results' }]} />
      {q && (
        <Typography variant="body2" color="text.secondary" mb={3}>
          {loading ? 'Searching…' : `${total} result${total !== 1 ? 's' : ''} for `}
          {!loading && <Typography component="span" fontWeight={700} color="text.primary">"{q}"</Typography>}
        </Typography>
      )}

      {error   && <ErrorState message={error.message} />}
      {loading && <><SectionSkeleton /><SectionSkeleton /><SectionSkeleton /></>}

      {!loading && !error && total === 0 && q && (
        <EmptyState message={`No results found for "${q}".`} />
      )}

      {!loading && !error && (
        <Stack gap={2}>
          {studies.length > 0 && (
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }}>
              <SectionHeader label="Studies" count={studies.length} />
              <Divider sx={{ mb: 1 }} />
              <List dense disablePadding>
                {studies.map((s) => (
                  <ListItemButton key={s.id} onClick={() => navigate(`/studies/${s.id}`)}
                    sx={{ borderRadius: 1.5, mb: 0.25 }}>
                    <ListItemText
                      primary={<Typography variant="body2" fontWeight={600}>{s.name}</Typography>}
                      secondary={`${s.protocolId} · ${s.sponsor} · ${s.phase}`}
                    />
                    <StatusChip status={s.status} />
                  </ListItemButton>
                ))}
              </List>
            </Paper>
          )}

          {sites.length > 0 && (
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }}>
              <SectionHeader label="Sites" count={sites.length} />
              <Divider sx={{ mb: 1 }} />
              <List dense disablePadding>
                {sites.map((s) => (
                  <ListItemButton key={s.id} onClick={() => navigate(`/sites/${s.id}`)}
                    sx={{ borderRadius: 1.5, mb: 0.25 }}>
                    <ListItemText
                      primary={<Typography variant="body2" fontWeight={600}>{s.name}</Typography>}
                      secondary={`${s.city}, ${s.country}`}
                    />
                    <StatusChip status={s.status} />
                  </ListItemButton>
                ))}
              </List>
            </Paper>
          )}

          {examiners.length > 0 && (
            <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }}>
              <SectionHeader label="Examiners" count={examiners.length} />
              <Divider sx={{ mb: 1 }} />
              <List dense disablePadding>
                {examiners.map((e) => (
                  <ListItemButton key={e.id} onClick={() => navigate(`/examiners/${e.id}`)}
                    sx={{ borderRadius: 1.5, mb: 0.25 }}>
                    <ListItemText
                      primary={<Typography variant="body2" fontWeight={600}>{e.fullName}</Typography>}
                      secondary={e.role}
                    />
                  </ListItemButton>
                ))}
              </List>
            </Paper>
          )}
        </Stack>
      )}
    </Box>
  );
};

export default SearchPage;
