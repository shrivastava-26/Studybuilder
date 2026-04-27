export const dashboardTypeDefs = `#graphql
  type StatusCount    { status:  String! count: Int! }
  type PhaseCount     { phase:   String! count: Int! }
  type CountryCount   { country: String! count: Int! }
  type RoleCount      { role:    String! count: Int! }
  type StudySiteCount { study:   String! count: Int! }

  type RecentActivity {
    action:     String!
    entityType: String
    entityId:   String
    actorEmail: String
    timestamp:  String!
  }

  type DistributionCount { siteCount: Int! studyCount: Int! }

  type DashboardStats {
    totalStudies:           Int!
    activeStudies:          Int!
    completedStudies:       Int!
    plannedStudies:         Int!
    totalSites:             Int!
    activeSites:            Int!
    totalExaminers:         Int!
    studiesByStatus:        [StatusCount!]!
    studiesByPhase:         [PhaseCount!]!
    sitesByCountry:         [CountryCount!]!
    examinersByRole:        [RoleCount!]!
    sitesPerStudy:          [StudySiteCount!]!
    examinersPerStudy:      [StudySiteCount!]!
    studySiteDistribution:  [DistributionCount!]!
    recentActivity:         [RecentActivity!]!
  }

  extend type Query {
    dashboardStats: DashboardStats!
  }
`;
