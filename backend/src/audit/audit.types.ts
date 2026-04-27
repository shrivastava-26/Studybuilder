export type AuditOutcome = 'SUCCESS' | 'FAILURE' | 'DENIED';

export type AuditAction =
  | 'LOGIN_SUCCESS' | 'LOGIN_FAILURE' | 'LOGOUT'
  | 'VIEW_DASHBOARD'
  | 'VIEW_STUDY_LIST' | 'VIEW_STUDY_DETAIL'
  | 'VIEW_SITE_LIST'  | 'VIEW_SITE_DETAIL'
  | 'VIEW_EXAMINER_LIST' | 'VIEW_EXAMINER_DETAIL'
  | 'GLOBAL_SEARCH' | 'FILTER_APPLIED'
  | 'PERMISSION_DENIED'
  | 'CREATE_STUDY' | 'UPDATE_STUDY' | 'DELETE_STUDY'
  | 'CREATE_SITE'  | 'UPDATE_SITE'  | 'DELETE_SITE'
  | 'CREATE_EXAMINER' | 'UPDATE_EXAMINER' | 'DELETE_EXAMINER'
  | 'ASSIGN_SITE_TO_STUDY' | 'ASSIGN_EXAMINER_TO_SITE'
  | 'ASSIGN_EXAMINER_TO_STUDY_SITE' | 'DEACTIVATE_STUDY_SITE_EXAMINER';

export interface AuditLog {
  id:            string;
  actorUserId:   string | null;
  actorEmail:    string | null;
  actorRole:     string | null;
  entityType:    string | null;
  entityId:      string | null;
  action:        AuditAction;
  beforeState:   string | null;
  afterState:    string | null;
  outcome:       AuditOutcome;
  requestId:     string | null;
  operationName: string | null;
  createdAt:     string;
}

export interface CreateAuditInput {
  actorId?:       string | number;
  actorEmail?:    string;
  actorRole?:     string;
  action:         AuditAction;
  entityType?:    string;
  entityId?:      string;
  outcome:        AuditOutcome;
  requestId?:     string;
  ipAddress?:     string;
  userAgent?:     string;
  route?:         string;
  operationName?: string;
  metadata?:      Record<string, unknown>;
  beforeState?:   Record<string, unknown>;
  afterState?:    Record<string, unknown>;
}

export interface AuditFilter {
  action?:      string;
  actorId?:     string;
  actorRole?:   string;
  entityType?:  string;
  entityId?:    string;
  outcome?:     string;
  search?:      string;
  dateFrom?:    string;
  dateTo?:      string;
}
