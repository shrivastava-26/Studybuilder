import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Chip, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import { AppBreadcrumbs, DetailSkeleton, ErrorState, StatusChip } from '../../../components/ui';
import { useGetExaminer } from '../services/examiner.service';
import { NEUTRAL } from '../../../theme/theme';

const InfoField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Box>
    <Typography variant="overline" color="text.disabled" display="block" sx={{ mb: 0.25 }}>{label}</Typography>
    <Typography variant="body2" fontWeight={600} color="text.primary">{value}</Typography>
  </Box>
);

const ExaminerDetailPage = () => {
  const { id = '' } = useParams();
  const navigate    = useNavigate();
  const [tab, setTab] = useState(0);
  const { data, loading, error } = useGetExaminer(id);
  const examiner = data?.examiner;

  return (
    <Box>
      <AppBreadcrumbs crumbs={[{ label: 'Examiners', to: '/examiners' }, { label: examiner?.fullName ?? id }]} />

      {loading && <DetailSkeleton />}
      {error   && <ErrorState message={error.message} />}

      {examiner && (
        <>
          <Stack direction="row" alignItems="center" gap={1} mb={0.75} flexWrap="wrap">
            <Chip label={examiner.role} size="small" color="primary" variant="outlined"
              sx={{ borderColor: NEUTRAL[300], color: 'primary.dark' }} />
          </Stack>
          <Typography variant="body2" color="text.secondary" mb={3}>
            {examiner.firstName} {examiner.lastName}
          </Typography>

          {/* Overview */}
          <Paper elevation={0} sx={{ p: 3, mb: 2.5, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.72rem' }}>
              Overview
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={3}>
              <InfoField label="First Name" value={examiner.firstName} />
              <InfoField label="Last Name"  value={examiner.lastName} />
              <InfoField label="Role"       value={examiner.role} />
              <InfoField label="Site ID"    value={examiner.siteId} />
              <InfoField label="Study ID"   value={examiner.studyId} />
            </Stack>
          </Paper>

          {/* Tabs */}
          <Box sx={{ borderBottom: `1px solid ${NEUTRAL[200]}`, mb: 2 }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)}>
              <Tab label="Site" />
              <Tab label="Study" />
            </Tabs>
          </Box>

          {tab === 0 && examiner.site && (
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }}>
              <Stack direction="row" flexWrap="wrap" gap={3} mb={2}>
                <InfoField label="Site Name" value={examiner.site.name} />
                <InfoField label="City"      value={examiner.site.city} />
                <InfoField label="Country"   value={examiner.site.country} />
                <InfoField label="Status"    value={<StatusChip status={examiner.site.status} />} />
              </Stack>
              <Typography
                variant="body2" color="primary.main" fontWeight={600}
                sx={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5,
                  '&:hover': { textDecoration: 'underline' } }}
                onClick={() => navigate(`/sites/${examiner.site!.id}`)}
              >
                View full site →
              </Typography>
            </Paper>
          )}

          {tab === 1 && examiner.study && (
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: `1px solid ${NEUTRAL[200]}` }}>
              <Stack direction="row" flexWrap="wrap" gap={3} mb={2}>
                <InfoField label="Protocol ID" value={examiner.study.protocolId} />
                <InfoField label="Sponsor"     value={examiner.study.sponsor} />
                <InfoField label="Phase"       value={examiner.study.phase} />
                <InfoField label="Status"      value={<StatusChip status={examiner.study.status} />} />
              </Stack>
              <Typography
                variant="body2" color="primary.main" fontWeight={600}
                sx={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 0.5,
                  '&:hover': { textDecoration: 'underline' } }}
                onClick={() => navigate(`/studies/${examiner.study!.id}`)}
              >
                View full study →
              </Typography>
            </Paper>
          )}
        </>
      )}
    </Box>
  );
};

export default ExaminerDetailPage;
