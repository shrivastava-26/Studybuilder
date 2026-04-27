import type { GridColDef } from '@mui/x-data-grid';
import type { FieldDef } from '../../../components/ui/types';
import type { Examiner } from '../../../graphql/types';
import { EXAMINER_ROLES } from '../../../constants';

export const EXAMINER_MODAL_FIELDS: FieldDef[] = [
  { key: 'fullName', label: 'Full Name' },
  { key: 'role',     label: 'Role', type: 'select', options: [...EXAMINER_ROLES] },
];

export const EXAMINER_COLUMNS: GridColDef<Examiner>[] = [
  { field: 'fullName', headerName: 'Name', flex: 1, minWidth: 140 },
  { field: 'role',     headerName: 'Role', width: 210 },
];

export const EXAMINER_SUGGESTION_GROUPS: { field: keyof Examiner; group: string }[] = [
  { field: 'fullName', group: 'Name' },
  { field: 'role',     group: 'Role' },
];
