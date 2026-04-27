export type AssignmentStatus = 'ACTIVE' | 'INACTIVE';

export interface StudySite {
  id:               string;
  studyId:          string;
  siteId:           string;
  assignmentStatus: AssignmentStatus;
  activeFrom:       string;
  activeTo:         string | null;
  assignedBy:       string | null;
  createdAt:        string;
  updatedAt:        string;
}

export interface SiteExaminer {
  id:               string;
  siteId:           string;
  examinerId:       string;
  assignmentStatus: AssignmentStatus;
  isPrimaryAtSite:  number;
  activeFrom:       string;
  activeTo:         string | null;
  assignedBy:       string | null;
  createdAt:        string;
  updatedAt:        string;
}

export interface StudySiteExaminerAssignment {
  id:                    string;
  studySiteId:           string;
  siteExaminerId:        string;
  assignmentStatus:      AssignmentStatus;
  isPrimaryForStudySite: number;
  activeFrom:            string;
  activeTo:              string | null;
  assignedBy:            string | null;
  createdAt:             string;
  updatedAt:             string;
}
