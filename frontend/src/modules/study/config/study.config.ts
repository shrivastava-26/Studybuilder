import type { StudyRow, RowAction } from '../types/study.types';

export const STUDY_COLUMNS: { field: keyof StudyRow; headerName: string }[] = [
  { field: 'protocolId', headerName: 'Protocol ID' },
  { field: 'name',       headerName: 'Name'        },
  { field: 'sponsor',    headerName: 'Sponsor'     },
  { field: 'phase',      headerName: 'Phase'       },
  { field: 'startDate',  headerName: 'Start Date'  },
  { field: 'endDate',    headerName: 'End Date'    },
  { field: 'status',     headerName: 'Status'      },
];

export const STUDY_ROW_ACTIONS: RowAction[] = [
  { key: 'edit', label: 'Edit' },
];
