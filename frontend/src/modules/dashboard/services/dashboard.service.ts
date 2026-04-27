import { gql, useQuery } from '@apollo/client';
import type { DashboardStats } from '../../../graphql/types';

const GET_DASHBOARD = gql`
  query GetDashboard {
    dashboardStats {
      totalStudies
      activeStudies
      completedStudies
      plannedStudies
      totalSites
      activeSites
      totalExaminers
      studiesByStatus   { status count }
      studiesByPhase    { phase count }
      sitesByCountry    { country count }
      examinersByRole   { role count }
      sitesPerStudy     { study count }
      examinersPerStudy { study count }
      recentActivity    { action entityType entityId actorEmail timestamp }
    }
  }
`;

export const useGetDashboard = () =>
  useQuery<{ dashboardStats: DashboardStats }>(GET_DASHBOARD);
