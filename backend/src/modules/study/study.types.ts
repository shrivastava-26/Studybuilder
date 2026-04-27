export interface Study {
  id:           string;
  studyName:    string;
  sponsor:      string;
  phase:        string;
  protocolId:   string;
  startDate:    string;
  endDate:      string;
  status:       'Planned' | 'Active' | 'Completed';
  activatedAt?: string | null;
  completedAt?: string | null;
  createdAt?:   string;
  updatedAt?:   string;
  createdBy?:   string | null;
  updatedBy?:   string | null;
}

export interface StudyInput {
  studyName:  string;
  sponsor:    string;
  phase:      string;
  protocolId: string;
  startDate:  string;
  endDate:    string;
}

export interface StudyFilter {
  search?:  string;
  status?:  'Planned' | 'Active' | 'Completed';
  phase?:   string;
  sponsor?: string;
}
