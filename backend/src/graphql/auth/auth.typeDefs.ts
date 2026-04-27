export const authTypeDefs = `#graphql
  type User {
    id: ID!
    email: String!
    role: String!
  }

  type Query {
    me: User
  }

  type Mutation {
    login(email: String!, password: String!): Boolean!
    logout: Boolean!
  }
`;
