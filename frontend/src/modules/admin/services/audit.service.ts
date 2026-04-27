import { gql, useQuery } from '@apollo/client';

export interface AuditLog {
  id:            string;
  actorUserId:   string | null;
  actorEmail:    string | null;
  actorRole:     string | null;
  entityType:    string | null;
  entityId:      string | null;
  action:        string;
  beforeState:   string | null;
  afterState:    string | null;
  outcome:       string;
  requestId:     string | null;
  operationName: string | null;
  createdAt:     string;
}

export interface AuditLogPage {
  items:       AuditLog[];
  total:       number;
  page:        number;
  pageSize:    number;
  totalPages:  number;
  hasNextPage: boolean;
}

export interface AuditSummary {
  totalToday:  number;
  denied:      number;
  byAction:    { action: string; count: number }[];
  byEntity:    { entityType: string; count: number }[];
  byActor:     { actorEmail: string; count: number }[];
  activityDay: { day: string; count: number }[];
}

export interface AuditFilter {
  action?:     string;
  actorRole?:  string;
  entityType?: string;
  entityId?:   string;
  outcome?:    string;
  search?:     string;
  dateFrom?:   string;
  dateTo?:     string;
}

const AUDIT_LOG_FIELDS = `
  id actorUserId actorEmail actorRole
  entityType entityId action
  beforeState afterState outcome
  requestId operationName createdAt
`;

const GET_AUDIT_LOGS = gql`
  query GetAuditLogs(
    $page: Int, $pageSize: Int,
    $sortField: String, $sortDir: String,
    $filter: AuditLogFilterInput
  ) {
    auditLogs(page: $page, pageSize: $pageSize, sortField: $sortField, sortDir: $sortDir, filter: $filter) {
      items { ${AUDIT_LOG_FIELDS} }
      total page pageSize totalPages hasNextPage
    }
  }
`;

const GET_AUDIT_SUMMARY = gql`
  query GetAuditSummary {
    auditSummary {
      totalToday denied
      byAction    { action count }
      byEntity    { entityType count }
      byActor     { actorEmail count }
      activityDay { day count }
    }
  }
`;

const GET_ENTITY_AUDIT_HISTORY = gql`
  query GetEntityAuditHistory($entityType: String!, $entityId: ID!, $page: Int, $pageSize: Int) {
    entityAuditHistory(entityType: $entityType, entityId: $entityId, page: $page, pageSize: $pageSize) {
      items { ${AUDIT_LOG_FIELDS} }
      total page pageSize totalPages hasNextPage
    }
  }
`;

interface AuditLogsVars {
  page?:      number;
  pageSize?:  number;
  sortField?: string;
  sortDir?:   'ASC' | 'DESC';
  filter?:    AuditFilter;
}

export const useGetAuditLogs = (vars: AuditLogsVars = {}) =>
  useQuery<{ auditLogs: AuditLogPage }>(GET_AUDIT_LOGS, {
    variables: vars,
    fetchPolicy: 'network-only',
  });

export const useGetAuditSummary = () =>
  useQuery<{ auditSummary: AuditSummary }>(GET_AUDIT_SUMMARY, { fetchPolicy: 'network-only' });

export const useGetEntityAuditHistory = (entityType: string, entityId: string, page = 1, pageSize = 20) =>
  useQuery<{ entityAuditHistory: AuditLogPage }>(GET_ENTITY_AUDIT_HISTORY, {
    variables: { entityType, entityId, page, pageSize },
    skip: !entityId,
    fetchPolicy: 'network-only',
  });
