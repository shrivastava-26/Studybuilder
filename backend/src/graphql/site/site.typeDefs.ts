export const siteTypeDefs = `#graphql
  enum SiteStatus { Active Inactive }

  type Site {
    id:            ID!
    siteName:      String!
    city:          String!
    country:       String!
    status:        SiteStatus!
    createdAt:     String!
    updatedAt:     String!
    createdBy:     ID
    updatedBy:     ID
    examinerCount: Int!
    examiners:     [Examiner!]!
    studies:       [Study!]!
  }

  input SiteInput {
    siteName: String!
    city:     String!
    country:  String!
    status:   SiteStatus
  }

  input SiteUpdateInput {
    siteName: String
    city:     String
    country:  String
    status:   SiteStatus
  }

  extend type Query {
    site(id: ID!): Site
    sites(status: String, country: String, city: String, studyId: ID, search: String): [Site!]!
  }

  extend type Mutation {
    createSite(input: SiteInput!):              Site!
    updateSite(id: ID!, input: SiteUpdateInput!): Site!
    deleteSite(id: ID!):                        Boolean!
  }
`;
