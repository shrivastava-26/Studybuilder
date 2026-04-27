export const studyTypeDefs = `#graphql
  enum StudyStatus { Planned Active Completed }
  enum SortDirection { ASC DESC }

  input SortInput {
    field:     String!
    direction: SortDirection
  }

  input PaginationInput {
    page:     Int
    pageSize: Int
  }

  type Study {
    id:            ID!
    protocolId:    String!
    name:          String!
    sponsor:       String!
    phase:         String!
    startDate:     String!
    endDate:       String!
    status:        StudyStatus!
    activatedAt:   String
    completedAt:   String
    siteCount:     Int!
    examinerCount: Int!
    sites:         [Site!]!
  }

  input StudyInput {
    protocolId: String!
    name:       String!
    sponsor:    String!
    phase:      String!
    startDate:  String!
    endDate:    String!
  }

  input StudyUpdateInput {
    protocolId: String
    name:       String
    sponsor:    String
    phase:      String
    startDate:  String
    endDate:    String
  }

  extend type Query {
    study(id: ID!): Study
    studies(status: String, phase: String, sponsor: String, search: String): [Study!]!
  }

  extend type Mutation {
    createStudy(input: StudyInput!): Study!
    updateStudy(id: ID!, input: StudyUpdateInput!): Study!
    deleteStudy(id: ID!): Boolean!
  }
`;
