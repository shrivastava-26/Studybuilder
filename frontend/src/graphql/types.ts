export type StudyStatus = 'Planned' | 'Active' | 'Completed';
export type SiteStatus  = 'Active' | 'Inactive';
export type ExaminerRole =
  | 'Principal Investigator'
  | 'Sub-Investigator'
  | 'Study Coordinator'
  | 'Data Manager'
  | 'Pharmacist';

export interface Study {
  id: string;
  protocolId: string;
  name: string;
  sponsor: string;
  phase: string;
  startDate: string;
  endDate: string;
  status: StudyStatus;
  activatedAt?: string | null;
  completedAt?: string | null;
  siteCount: number;
  examinerCount: number;
}

export interface Site {
  id: string;
  siteName: string;
  city: string;
  country: string;
  status: SiteStatus;
  examinerCount: number;
  studies?: Study[];
  examiners?: Examiner[];
}

export interface Examiner {
  id: string;
  fullName: string;
  role: ExaminerRole;
  isActive: boolean;
  sites?: Site[];
  studies?: Study[];
}

export interface RecentActivity {
  action:     string;
  entityType: string | null;
  entityId:   string | null;
  actorEmail: string | null;
  timestamp:  string;
}

export interface DashboardStats {
  totalStudies:      number;
  activeStudies:     number;
  completedStudies:  number;
  plannedStudies:    number;
  totalSites:        number;
  activeSites:       number;
  totalExaminers:    number;
  studiesByStatus:   { status: string; count: number }[];
  studiesByPhase:    { phase: string; count: number }[];
  sitesByCountry:    { country: string; count: number }[];
  examinersByRole:   { role: string; count: number }[];
  sitesPerStudy:     { study: string; count: number }[];
  examinersPerStudy: { study: string; count: number }[];
  recentActivity:    RecentActivity[];
}

export interface StudySiteExaminerAssignment {
  id:            string;
  studyId:       string;
  siteId:        string;
  examinerId:    string;
  status:        'ACTIVE' | 'INACTIVE';
  assignedAt:    string;
  deactivatedAt: string | null;
  examiner?:     Examiner;
}

export interface SearchResult {
  studies:   Study[];
  sites:     Site[];
  examiners: Examiner[];
}
