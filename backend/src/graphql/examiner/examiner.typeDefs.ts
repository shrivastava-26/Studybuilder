export const examinerTypeDefs = `#graphql
  type Examiner {
    id:        ID!
    fullName:  String!
    role:      String!
    isActive:  Boolean!
    createdAt: String!
    updatedAt: String!
    createdBy: ID
    updatedBy: ID
    sites:     [Site!]!
    studies:   [Study!]!
  }

  input ExaminerInput {
    fullName: String!
    role:     String!
  }

  input ExaminerUpdateInput {
    fullName: String
    role:     String
  }

  extend type Query {
    examiner(id: ID!): Examiner
    examiners(role: String, studyId: ID, siteId: ID, search: String): [Examiner!]!
  }

  extend type Mutation {
    createExaminer(input: ExaminerInput!):                Examiner!
    updateExaminer(id: ID!, input: ExaminerUpdateInput!): Examiner!
    deleteExaminer(id: ID!):                             Boolean!
  }
`;
