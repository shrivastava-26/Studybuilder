export const assignmentTypeDefs = `#graphql
  type AssignSiteResult {
    success:        Boolean!
    studyActivated: Boolean!
  }

  type StudySite {
    id:               ID!
    studyId:          ID!
    siteId:           ID!
    assignmentStatus: String!
    activeFrom:       String!
    activeTo:         String
    assignedBy:       ID
    study:            Study
    site:             Site
  }

  type SiteExaminer {
    id:               ID!
    siteId:           ID!
    examinerId:       ID!
    assignmentStatus: String!
    isPrimaryAtSite:  Boolean!
    activeFrom:       String!
    activeTo:         String
    assignedBy:       ID
    site:             Site
    examiner:         Examiner
  }

  extend type Query {
    studySites(studyId: ID!): [StudySite!]!
    siteExaminers(siteId: ID!): [SiteExaminer!]!
  }

  extend type Mutation {
    assignSiteToStudy(studyId: ID!, siteId: ID!):                          AssignSiteResult!
    removeSiteFromStudy(studyId: ID!, siteId: ID!):                        Boolean!
    assignExaminerToSite(siteId: ID!, examinerId: ID!, isPrimary: Boolean): SiteExaminer!
    removeExaminerFromSite(siteId: ID!, examinerId: ID!):                  Boolean!
  }
`;
