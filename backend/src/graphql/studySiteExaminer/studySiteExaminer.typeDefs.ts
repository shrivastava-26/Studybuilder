export const studySiteExaminerTypeDefs = `#graphql
  type StudySiteExaminerAssignment {
    id:                    ID!
    studySiteId:           ID!
    siteExaminerId:        ID!
    assignmentStatus:      String!
    isPrimaryForStudySite: Boolean!
    activeFrom:            String!
    activeTo:              String
    assignedBy:            ID
    examiner:              Examiner
    site:                  Site
    study:                 Study
  }

  extend type Query {
    studySiteExaminerAssignments(studyId: ID!, siteId: ID!): [StudySiteExaminerAssignment!]!
    studyExaminerAssignments(studyId: ID!):                  [StudySiteExaminerAssignment!]!
  }

  extend type Mutation {
    assignExaminerToStudySite(studyId: ID!, siteId: ID!, examinerId: ID!, isPrimary: Boolean): StudySiteExaminerAssignment!
    deactivateStudySiteExaminerAssignment(id: ID!):                                            StudySiteExaminerAssignment!
  }
`;
