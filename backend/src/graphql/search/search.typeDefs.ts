export const searchTypeDefs = `#graphql
  input SearchFilterInput {
    studyStatus:  String
    studyPhase:   String
    siteCountry:  String
    examinerRole: String
  }

  type SearchResult {
    studies:        [Study!]!
    sites:          [Site!]!
    examiners:      [Examiner!]!
    totalStudies:   Int!
    totalSites:     Int!
    totalExaminers: Int!
  }

  extend type Query {
    search(q: String!, filters: SearchFilterInput): SearchResult!
  }
`;
