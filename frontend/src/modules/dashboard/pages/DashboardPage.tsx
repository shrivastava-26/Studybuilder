import { Box, Typography, Chip } from '@mui/material';
import ScienceIcon from '@mui/icons-material/Science';
import { ErrorState } from '../../../components/ui';
import { useGetDashboard } from '../services/dashboard.service';
import DashboardWidgets from '../components/DashboardWidgets';
import type { DashboardStats } from '../../../graphql/types';
import { BRAND, NEUTRAL } from '../../../theme/theme';

const EMPTY_STATS: DashboardStats = {
  totalStudies: 0, activeStudies: 0, completedStudies: 0, plannedStudies: 0,
  totalSites: 0, activeSites: 0, totalExaminers: 0,
  studiesByStatus: [], studiesByPhase: [], sitesByCountry: [],
  examinersByRole: [], sitesPerStudy: [], examinersPerStudy: [],
  recentActivity: [],
};

const DashboardPage = () => {
  const { data, loading, error } = useGetDashboard();
  const now = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <Box>
      {/* ── eCRF Header Banner ── */}
      <Box sx={{
        mb: 3, p: 3, borderRadius: 3,
        background: `linear-gradient(135deg, ${BRAND[800]} 0%, ${BRAND[600]} 60%, ${BRAND[400]} 100%)`,
        position: 'relative', overflow: 'hidden',
      }}>
        {/* decorative circles */}
        <Box sx={{ position: 'absolute', top: -40, right: -40, width: 180, height: 180, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.06)' }} />
        <Box sx={{ position: 'absolute', bottom: -30, right: 80, width: 120, height: 120, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.04)' }} />

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, position: 'relative' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{
              width: 48, height: 48, borderRadius: 2.5,
              bgcolor: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ScienceIcon sx={{ fontSize: 26, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant="h5" fontWeight={800} color="#fff" letterSpacing="-0.01em">
                Clinical Research Dashboard
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 0.25 }}>
                {now}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip label="eCRF Platform" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: '#fff', fontWeight: 600, border: '1px solid rgba(255,255,255,0.2)' }} />
            <Chip label="Live Data" size="small" sx={{ bgcolor: '#10b98130', color: '#6ee7b7', fontWeight: 600, border: '1px solid #10b98150' }}
              icon={<Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#10b981', ml: 1 }} />}
            />
          </Box>
        </Box>
      </Box>

      {error && <ErrorState message={error.message} />}
      {!error && <DashboardWidgets stats={data?.dashboardStats ?? EMPTY_STATS} loading={loading} />}
    </Box>
  );
};

export default DashboardPage;
