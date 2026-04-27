export const adminAuditTypeDefs = `#graphql
  type AuditLog {
    id:            ID!
    actorUserId:   ID
    actorEmail:    String
    actorRole:     String
    entityType:    String
    entityId:      String
    action:        String!
    beforeState:   String
    afterState:    String
    outcome:       String!
    requestId:     String
    operationName: String
    createdAt:     String!
  }

  type AuditLogPage {
    items:       [AuditLog!]!
    total:       Int!
    page:        Int!
    pageSize:    Int!
    totalPages:  Int!
    hasNextPage: Boolean!
  }

  type AuditActionCount  { action:     String! count: Int! }
  type AuditEntityCount  { entityType: String! count: Int! }
  type AuditActorCount   { actorEmail: String! count: Int! }
  type AuditDayCount     { day:        String! count: Int! }

  type AuditSummary {
    totalToday:  Int!
    denied:      Int!
    byAction:    [AuditActionCount!]!
    byEntity:    [AuditEntityCount!]!
    byActor:     [AuditActorCount!]!
    activityDay: [AuditDayCount!]!
  }

  input AuditLogFilterInput {
    action:     String
    actorId:    String
    actorRole:  String
    entityType: String
    entityId:   String
    outcome:    String
    search:     String
    dateFrom:   String
    dateTo:     String
  }

  extend type Query {
    auditLogs(filter: AuditLogFilterInput, page: Int, pageSize: Int, sortField: String, sortDir: String): AuditLogPage!
    auditLog(id: ID!): AuditLog
    auditSummary: AuditSummary!
    entityAuditHistory(entityType: String!, entityId: ID!, page: Int, pageSize: Int): AuditLogPage!
  }
`;
