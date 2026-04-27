export const ROUTES = {
  LOGIN:            '/login',
  DASHBOARD:        '/dashboard',
  STUDIES:          '/studies',
  STUDY_DETAIL:     '/studies/:id',
  SITES:            '/sites',
  SITE_DETAIL:      '/sites/:id',
  EXAMINERS:        '/examiners',
  EXAMINER_DETAIL:  '/examiners/:id',
  SEARCH:           '/search',
  ADMIN_AUDIT:      '/admin/audit',
  ADMIN_LOGS:       '/admin/logs',
} as const;

export const SESSION_KEY = 'isLoggedIn';

export const STUDY_STATUSES = ['Planned', 'Active', 'Completed'] as const;
export const STUDY_PHASES   = ['Phase I', 'Phase II', 'Phase III', 'Phase IV'] as const;
export const SITE_STATUSES  = ['Active', 'Inactive'] as const;
export const EXAMINER_ROLES = [
  'Principal Investigator',
  'Sub-Investigator',
  'Study Coordinator',
  'Data Manager',
  'Pharmacist',
] as const;
