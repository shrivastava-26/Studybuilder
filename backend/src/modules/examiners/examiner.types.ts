export interface Examiner {
  id:        string;
  fullName:  string;
  role:      string;
  isActive:  number; // 0 | 1 (SQLite boolean)
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface ExaminerInput {
  fullName: string;
  role:     string;
}

export interface ExaminerFilter {
  search?:  string;
  role?:    string;
  siteId?:  string;
  studyId?: string;
}
