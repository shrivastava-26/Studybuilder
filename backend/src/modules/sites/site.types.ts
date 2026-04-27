export interface Site {
  id:        string;
  siteName:  string;
  city:      string;
  country:   string;
  status:    'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface SiteInput {
  siteName: string;
  city:     string;
  country:  string;
  status?:  'Active' | 'Inactive';
}

export interface SiteFilter {
  search?:  string;
  country?: string;
  city?:    string;
  status?:  'Active' | 'Inactive';
  studyId?: string;
}
