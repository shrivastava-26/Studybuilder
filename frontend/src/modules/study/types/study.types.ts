export interface StudyRow {
  id: string;
  protocolId: string;
  name: string;
  sponsor: string;
  phase: string;
  startDate: string;
  endDate: string;
  status: string;
}

export interface RowAction {
  key: string;
  label: string;
}
