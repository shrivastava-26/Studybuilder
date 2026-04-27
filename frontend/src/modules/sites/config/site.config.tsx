import type { GridColDef } from '@mui/x-data-grid';
import type { FieldDef } from '../../../components/ui/types';
import type { Site } from '../../../graphql/types';
import { StatusChip } from '../../../components/ui';
import { SITE_STATUSES } from '../../../constants';

export const SITE_MODAL_FIELDS: FieldDef[] = [
  { key: 'siteName', label: 'Name' },
  { key: 'city',     label: 'City' },
  { key: 'country',  label: 'Country' },
  { key: 'status',   label: 'Status', type: 'select', options: [...SITE_STATUSES] },
];

export const SITE_COLUMNS: GridColDef<Site>[] = [
  { field: 'siteName',      headerName: 'Name',      flex: 1, minWidth: 180 },
  { field: 'city',          headerName: 'City',      width: 130 },
  { field: 'country',       headerName: 'Country',   width: 130 },
  { field: 'examinerCount', headerName: 'Examiners', width: 90, type: 'number' },
  {
    field: 'status', headerName: 'Status', width: 110,
    renderCell: ({ value }) => <StatusChip status={value} />,
  },
];

export const SITE_SUGGESTION_GROUPS: { field: keyof Site; group: string }[] = [
  { field: 'siteName', group: 'Site' },
  { field: 'city',     group: 'City' },
  { field: 'country',  group: 'Country' },
];
