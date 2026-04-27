import { useRef, useEffect } from 'react';
import {
  Box, Chip, Grid, List, ListItem, ListItemText,
  Paper, Skeleton, Typography, Avatar,
} from '@mui/material';
import ScienceIcon      from '@mui/icons-material/Science';
import LocationOnIcon   from '@mui/icons-material/LocationOn';
import PeopleIcon       from '@mui/icons-material/People';
import CheckCircleIcon  from '@mui/icons-material/CheckCircle';
import TrendingUpIcon   from '@mui/icons-material/TrendingUp';
import ScheduleIcon     from '@mui/icons-material/Schedule';
import DoneAllIcon      from '@mui/icons-material/DoneAll';
import PublicIcon       from '@mui/icons-material/Public';
import {
  Chart as ChartJS,
  ArcElement, Tooltip as CJTooltip, Legend as CJLegend,
  CategoryScale, LinearScale, BarElement, Title,
  DoughnutController, BarController,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import WorldMap from './WorldMap';
import type { DashboardStats } from '../../../graphql/types';
import { NEUTRAL, BRAND } from '../../../theme/theme';

ChartJS.register(
  ArcElement, CJTooltip, CJLegend,
  CategoryScale, LinearScale, BarElement, Title,
  DoughnutController, BarController,
);

const PALETTE = ['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899'];

interface Props { stats: DashboardStats; loading: boolean }

// ── KPI card with gradient accent ────────────────────────────────────────────
const KpiCard = ({ title, value, icon, color, sub }: {
  title: string; value: number; icon: React.ReactNode; color: string; sub?: string;
}) => (
  <Paper elevation={0} sx={{
    p: 2.5, borderRadius: 3, position: 'relative', overflow: 'hidden',
    border: `1px solid ${NEUTRAL[200]}`,
    background: `linear-gradient(135deg, #fff 60%, ${color}18 100%)`,
    transition: 'transform 0.2s, box-shadow 0.2s',
    '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}28` },
  }}>
    <Box sx={{
      position: 'absolute', top: -18, right: -18,
      width: 80, height: 80, borderRadius: '50%',
      background: `${color}14`,
    }} />
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
      <Avatar sx={{ bgcolor: `${color}18`, color, width: 44, height: 44, borderRadius: 2 }}>
        {icon}
      </Avatar>
      <Box>
        <Typography fontSize="1.9rem" fontWeight={800} lineHeight={1.1} color="text.primary" letterSpacing="-0.02em">
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={500} display="block" mt={0.25}>
          {title}
        </Typography>
        {sub && <Typography variant="caption" sx={{ color, fontWeight: 600, fontSize: '0.68rem' }}>{sub}</Typography>}
      </Box>
    </Box>
  </Paper>
);

const KpiSkeleton = () => (
  <Paper elevation={0} sx={{ p: 2.5, height: 108, borderRadius: 3, border: `1px solid ${NEUTRAL[200]}` }}>
    <Box sx={{ display: 'flex', gap: 1.5 }}>
      <Skeleton variant="rectangular" width={44} height={44} sx={{ borderRadius: 2 }} />
      <Box sx={{ flex: 1 }}>
        <Skeleton width={56} height={30} sx={{ mb: 0.5 }} />
        <Skeleton width={100} height={14} />
      </Box>
    </Box>
  </Paper>
);

// ── Section card wrapper ──────────────────────────────────────────────────────
const Card = ({ title, icon, children, accent }: {
  title: string; icon?: React.ReactNode; children: React.ReactNode; accent?: string;
}) => (
  <Paper elevation={0} sx={{
    p: 3, borderRadius: 3, height: '100%',
    border: `1px solid ${NEUTRAL[200]}`,
    display: 'flex', flexDirection: 'column',
    position: 'relative', overflow: 'hidden',
  }}>
    {accent && (
      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, bgcolor: accent, borderRadius: '12px 12px 0 0' }} />
    )}
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5, mt: accent ? 0.5 : 0 }}>
      {icon && <Box sx={{ color: accent ?? BRAND[500], display: 'flex' }}>{icon}</Box>}
      <Typography variant="overline" color="text.secondary" sx={{ fontSize: '0.68rem', letterSpacing: '0.1em' }}>
        {title}
      </Typography>
    </Box>
    <Box sx={{ flex: 1 }}>{children}</Box>
  </Paper>
);

// ── Action label map ──────────────────────────────────────────────────────────
const ACTION_LABEL: Record<string, string> = {
  LOGIN_SUCCESS: 'Logged in', LOGIN_FAILURE: 'Login failed',
  CREATE_STUDY: 'Created study', UPDATE_STUDY: 'Updated study', DELETE_STUDY: 'Deleted study',
  CREATE_SITE: 'Created site', UPDATE_SITE: 'Updated site', DELETE_SITE: 'Deleted site',
  CREATE_EXAMINER: 'Created examiner', UPDATE_EXAMINER: 'Updated examiner', DELETE_EXAMINER: 'Deleted examiner',
  VIEW_DASHBOARD: 'Viewed dashboard', GLOBAL_SEARCH: 'Searched',
  PERMISSION_DENIED: 'Permission denied',
  ASSIGN_SITE_TO_STUDY: 'Assigned site', ASSIGN_EXAMINER_TO_SITE: 'Assigned examiner',
};

const ACTION_COLOR: Record<string, string> = {
  CREATE_STUDY: '#10b981', CREATE_SITE: '#10b981', CREATE_EXAMINER: '#10b981',
  DELETE_STUDY: '#ef4444', DELETE_SITE: '#ef4444', DELETE_EXAMINER: '#ef4444',
  UPDATE_STUDY: '#6366f1', UPDATE_SITE: '#6366f1', UPDATE_EXAMINER: '#6366f1',
  LOGIN_SUCCESS: '#0ea5e9', PERMISSION_DENIED: '#f59e0b',
};

const formatTs = (ts: string) => {
  try { return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return ts; }
};

// ── Chart.js shared options ───────────────────────────────────────────────────
const doughnutOpts = (title: string): Parameters<typeof Doughnut>[0]['options'] => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '68%',
  plugins: {
    legend: { position: 'bottom', labels: { boxWidth: 10, padding: 14, font: { size: 11 } } },
    title:  { display: false },
    tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.parsed}` } },
  },
});

const barOpts: Parameters<typeof Bar>[0]['options'] = {
  responsive: true,
  maintainAspectRatio: false,
  indexAxis: 'y' as const,
  plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => ` ${ctx.parsed.x} sites` } } },
  scales: {
    x: { grid: { color: NEUTRAL[100] }, ticks: { font: { size: 11 } } },
    y: { grid: { display: false }, ticks: { font: { size: 11 } } },
  },
};

const vertBarOpts: Parameters<typeof Bar>[0]['options'] = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 35 } },
    y: { grid: { color: NEUTRAL[100] }, ticks: { font: { size: 11 } } },
  },
};

// ── Main component ────────────────────────────────────────────────────────────
const DashboardWidgets = ({ stats, loading }: Props) => {
  const kpis = [
    { title: 'Total Studies',     value: stats.totalStudies,     icon: <ScienceIcon sx={{ fontSize: 22 }} />,     color: '#6366f1', sub: `${stats.activeStudies} active` },
    { title: 'Active Studies',    value: stats.activeStudies,    icon: <CheckCircleIcon sx={{ fontSize: 22 }} />, color: '#10b981' },
    { title: 'Completed',         value: stats.completedStudies, icon: <DoneAllIcon sx={{ fontSize: 22 }} />,     color: '#0ea5e9' },
    { title: 'Planned',           value: stats.plannedStudies,   icon: <ScheduleIcon sx={{ fontSize: 22 }} />,    color: '#f59e0b' },
    { title: 'Total Sites',       value: stats.totalSites,       icon: <LocationOnIcon sx={{ fontSize: 22 }} />,  color: '#ef4444', sub: `${stats.activeSites} active` },
    { title: 'Active Sites',      value: stats.activeSites,      icon: <TrendingUpIcon sx={{ fontSize: 22 }} />,  color: '#8b5cf6' },
    { title: 'Total Examiners',   value: stats.totalExaminers,   icon: <PeopleIcon sx={{ fontSize: 22 }} />,      color: '#ec4899' },
  ];

  const statusChart = {
    labels: stats.studiesByStatus.map(d => d.status),
    datasets: [{ data: stats.studiesByStatus.map(d => d.count), backgroundColor: PALETTE, borderWidth: 0, hoverOffset: 6 }],
  };

  const phaseChart = {
    labels: stats.studiesByPhase.map(d => d.phase),
    datasets: [{ data: stats.studiesByPhase.map(d => d.count), backgroundColor: PALETTE.slice(2), borderWidth: 0, hoverOffset: 6 }],
  };

  const roleChart = {
    labels: stats.examinersByRole.map(d => d.role),
    datasets: [{ data: stats.examinersByRole.map(d => d.count), backgroundColor: PALETTE.slice(1), borderWidth: 0, hoverOffset: 6 }],
  };

  const countryChart = {
    labels: stats.sitesByCountry.map(d => d.country),
    datasets: [{
      data: stats.sitesByCountry.map(d => d.count),
      backgroundColor: BRAND[400] + 'cc',
      borderColor: BRAND[600],
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const sitesPerStudyChart = {
    labels: stats.sitesPerStudy.slice(0, 10).map(d => d.study.length > 18 ? d.study.slice(0, 18) + '…' : d.study),
    datasets: [{
      data: stats.sitesPerStudy.slice(0, 10).map(d => d.count),
      backgroundColor: '#10b981cc',
      borderColor: '#10b981',
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  return (
    <Box>
      {/* ── KPI Row ── */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {kpis.map((kpi) => (
          <Grid key={kpi.title} size={{ xs: 12, sm: 6, md: 12 / 7 }}>
            {loading ? <KpiSkeleton /> : <KpiCard {...kpi} />}
          </Grid>
        ))}
      </Grid>

      {/* ── World Map ── */}
      <Card title="Global Study Site Distribution" icon={<PublicIcon sx={{ fontSize: 16 }} />} accent={BRAND[500]}>
        {loading
          ? <Skeleton variant="rectangular" height={340} sx={{ borderRadius: 2 }} />
          : (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                {stats.sitesByCountry.slice(0, 8).map(({ country, count }) => (
                  <Chip key={country} label={`${country} · ${count}`} size="small"
                    sx={{ bgcolor: BRAND[50], color: BRAND[700], fontWeight: 600, fontSize: '0.72rem', border: `1px solid ${BRAND[200]}` }} />
                ))}
              </Box>
              <WorldMap data={stats.sitesByCountry} />
            </Box>
          )
        }
      </Card>

      {/* ── Charts Row 1: Status | Phase | Roles ── */}
      <Grid container spacing={2} sx={{ mt: 2, mb: 2 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card title="Studies by Status" accent="#6366f1">
            {loading
              ? <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 2 }} />
              : <Box sx={{ height: 240 }}><Doughnut data={statusChart} options={doughnutOpts('Studies by Status')} /></Box>
            }
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card title="Studies by Phase" accent="#0ea5e9">
            {loading
              ? <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 2 }} />
              : <Box sx={{ height: 240 }}><Doughnut data={phaseChart} options={doughnutOpts('Studies by Phase')} /></Box>
            }
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card title="Examiner Roles" accent="#8b5cf6">
            {loading
              ? <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 2 }} />
              : <Box sx={{ height: 240 }}><Doughnut data={roleChart} options={doughnutOpts('Examiner Roles')} /></Box>
            }
          </Card>
        </Grid>
      </Grid>

      {/* ── Charts Row 2: Sites by Country | Sites per Study ── */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card title="Sites by Country" accent="#ef4444">
            {loading
              ? <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />
              : <Box sx={{ height: 280 }}><Bar data={countryChart} options={barOpts} /></Box>
            }
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card title="Sites per Study (Top 10)" accent="#10b981">
            {loading
              ? <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} />
              : <Box sx={{ height: 280 }}><Bar data={sitesPerStudyChart} options={vertBarOpts} /></Box>
            }
          </Card>
        </Grid>
      </Grid>

      {/* ── Recent Activity ── */}
      <Card title="Recent Activity" accent={BRAND[400]}>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {[1,2,3,4,5].map(i => <Skeleton key={i} height={52} sx={{ borderRadius: 1.5 }} />)}
          </Box>
        ) : stats.recentActivity.length === 0 ? (
          <Typography variant="body2" color="text.disabled" sx={{ py: 2, textAlign: 'center' }}>
            No recent activity yet.
          </Typography>
        ) : (
          <List dense disablePadding>
            {stats.recentActivity.map((a, i) => {
              const dot = ACTION_COLOR[a.action] ?? NEUTRAL[400];
              return (
                <ListItem key={i} disablePadding sx={{
                  py: 0.75, px: 1.5, borderRadius: 2, mb: 0.5,
                  bgcolor: i % 2 === 0 ? NEUTRAL[50] : 'transparent',
                  '&:hover': { bgcolor: BRAND[50] },
                  transition: 'background 0.15s',
                }}>
                  <Box sx={{
                    width: 8, height: 8, borderRadius: '50%',
                    bgcolor: dot, flexShrink: 0, mr: 1.5,
                  }} />
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight={600} sx={{ flex: 1 }}>
                          {ACTION_LABEL[a.action] ?? a.action}
                        </Typography>
                        {a.entityType && (
                          <Chip label={a.entityType} size="small" sx={{
                            height: 18, fontSize: '0.62rem', fontWeight: 700,
                            bgcolor: BRAND[50], color: BRAND[700], border: `1px solid ${BRAND[200]}`,
                          }} />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.25 }}>
                        <Typography variant="caption" color="text.disabled">
                          {a.actorEmail ?? 'system'}
                        </Typography>
                        <Typography variant="caption" color="text.disabled">
                          {formatTs(a.timestamp)}
                        </Typography>
                      </Box>
                    }
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </Card>
    </Box>
  );
};

export default DashboardWidgets;
