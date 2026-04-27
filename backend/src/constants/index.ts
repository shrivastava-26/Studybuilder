export { Role, canWrite, canRead } from './roles';
export type { Role as RoleType } from './roles';

export const ERROR_MESSAGES = {
  UNAUTHORIZED:        'Unauthorized',
  FORBIDDEN:           'Insufficient permissions',
  INVALID_CREDENTIALS: 'Invalid credentials',
  STUDY_NOT_FOUND:     'Study not found',
  SITE_NOT_FOUND:      'Site not found',
  EXAMINER_NOT_FOUND:  'Examiner not found',
  DUPLICATE_PROTOCOL:  'A study with this protocol ID already exists',
} as const;

export const ERROR_CODES = {
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN:       'FORBIDDEN',
  NOT_FOUND:       'NOT_FOUND',
  CONFLICT:        'CONFLICT',
  BAD_USER_INPUT:  'BAD_USER_INPUT',
} as const;

/** Typed audit action strings — single source of truth shared by audit.types.ts and resolvers. */
export const AUDIT_ACTIONS = {
  // Auth
  LOGIN_SUCCESS:  'LOGIN_SUCCESS',
  LOGIN_FAILURE:  'LOGIN_FAILURE',
  LOGOUT:         'LOGOUT',
  // Dashboard
  VIEW_DASHBOARD: 'VIEW_DASHBOARD',
  // Studies
  VIEW_STUDY_LIST:   'VIEW_STUDY_LIST',
  VIEW_STUDY_DETAIL: 'VIEW_STUDY_DETAIL',
  CREATE_STUDY:      'CREATE_STUDY',
  UPDATE_STUDY:      'UPDATE_STUDY',
  DELETE_STUDY:      'DELETE_STUDY',
  // Sites
  VIEW_SITE_LIST:   'VIEW_SITE_LIST',
  VIEW_SITE_DETAIL: 'VIEW_SITE_DETAIL',
  CREATE_SITE:      'CREATE_SITE',
  UPDATE_SITE:      'UPDATE_SITE',
  DELETE_SITE:      'DELETE_SITE',
  // Examiners
  VIEW_EXAMINER_LIST:   'VIEW_EXAMINER_LIST',
  VIEW_EXAMINER_DETAIL: 'VIEW_EXAMINER_DETAIL',
  CREATE_EXAMINER:      'CREATE_EXAMINER',
  UPDATE_EXAMINER:      'UPDATE_EXAMINER',
  DELETE_EXAMINER:      'DELETE_EXAMINER',
  // Assignments
  ASSIGN_SITE_TO_STUDY:              'ASSIGN_SITE_TO_STUDY',
  ASSIGN_EXAMINER_TO_SITE:            'ASSIGN_EXAMINER_TO_SITE',
  ASSIGN_EXAMINER_TO_STUDY_SITE:      'ASSIGN_EXAMINER_TO_STUDY_SITE',
  DEACTIVATE_STUDY_SITE_EXAMINER:     'DEACTIVATE_STUDY_SITE_EXAMINER',
  // Search
  GLOBAL_SEARCH:   'GLOBAL_SEARCH',
  FILTER_APPLIED:  'FILTER_APPLIED',
  // Access control
  PERMISSION_DENIED: 'PERMISSION_DENIED',
} as const;

export type AuditActionKey = keyof typeof AUDIT_ACTIONS;
