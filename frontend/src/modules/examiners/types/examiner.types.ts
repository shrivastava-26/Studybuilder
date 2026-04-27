import type { Examiner } from '../../../graphql/types';
export type { Examiner };

export interface ExaminerFilters {
  role?:    string;
  studyId?: string;
  siteId?:  string;
  search?:  string;
  page?:    string;
}
