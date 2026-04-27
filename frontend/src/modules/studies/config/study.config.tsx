import type { GridColDef } from '@mui/x-data-grid';
import type { FieldDef } from '../../../components/ui/types';
import type { Study, Site, Examiner } from '../../../graphql/types';
import { StatusChip } from '../../../components/ui';
import { STUDY_PHASES, STUDY_STATUSES } from '../../../constants';

export const STUDY_MODAL_FIELDS: FieldDef[] = [
  { key: 'protocolId', label: 'Protocol ID' },
  { key: 'name',       label: 'Name' },
  { key: 'sponsor',    label: 'Sponsor' },
  { key: 'phase',      label: 'Phase',  type: 'select', options: [...STUDY_PHASES] },
  { key: 'startDate',  label: 'Start Date' },
  { key: 'endDate',    label: 'End Date' },
];

export const STUDY_COLUMNS: GridColDef<Study>[] = [
  { field: 'protocolId',    headerName: 'Protocol ID', width: 120 },
  { field: 'name',          headerName: 'Name',        flex: 1, minWidth: 160 },
  { field: 'sponsor',       headerName: 'Sponsor',     width: 140 },
  { field: 'phase',         headerName: 'Phase',       width: 100 },
  { field: 'startDate',     headerName: 'Start',       width: 100 },
  { field: 'endDate',       headerName: 'End',         width: 100 },
  { field: 'siteCount',     headerName: 'Sites',       width: 70,  type: 'number' },
  { field: 'examinerCount', headerName: 'Examiners',   width: 90,  type: 'number' },
  {
    field: 'status', headerName: 'Status', width: 110,
    renderCell: ({ value }) => <StatusChip status={value} />,
  },
];

export const STUDY_DETAIL_SITE_COLS: GridColDef<Site>[] = [
  { field: 'name',          headerName: 'Name',      flex: 1 },
  { field: 'city',          headerName: 'City',      width: 120 },
  { field: 'country',       headerName: 'Country',   width: 120 },
  { field: 'examinerCount', headerName: 'Examiners', width: 100, type: 'number' },
  {
    field: 'status', headerName: 'Status', width: 110,
    renderCell: ({ value }) => <StatusChip status={value} />,
  },
];

export const STUDY_DETAIL_EXAMINER_COLS: GridColDef<Examiner>[] = [
  { field: 'fullName', headerName: 'Name', flex: 1 },
  { field: 'role',     headerName: 'Role', width: 200 },
  { field: 'siteId',   headerName: 'Site ID', width: 120 },
];

export const STUDY_OVERVIEW_FIELDS: { label: string; key: keyof Study }[] = [
  { label: 'Protocol ID', key: 'protocolId' },
  { label: 'Sponsor',     key: 'sponsor' },
  { label: 'Phase',       key: 'phase' },
  { label: 'Start Date',  key: 'startDate' },
  { label: 'End Date',    key: 'endDate' },
  { label: 'Sites',       key: 'siteCount' },
  { label: 'Examiners',   key: 'examinerCount' },
];

export const STUDY_SUGGESTION_GROUPS: { field: keyof Study; group: string }[] = [
  { field: 'name',       group: 'Name' },
  { field: 'protocolId', group: 'Protocol' },
  { field: 'sponsor',    group: 'Sponsor' },
];
