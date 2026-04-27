import type { Study } from '../../../graphql/types';

export type { Study };

export interface StudyFilters {
  status?:  string;
  phase?:   string;
  sponsor?: string;
  search?:  string;
  page?:    string;
  pageSize?: string;
}
