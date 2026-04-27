import type { Site } from '../../../graphql/types';
export type { Site };

export interface SiteFilters {
  status?:  string;
  country?: string;
  city?:    string;
  studyId?: string;
  search?:  string;
  page?:    string;
}
