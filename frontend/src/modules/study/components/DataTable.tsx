import { useState } from 'react';
import {
  Paper, Skeleton, Table, TableBody, TableCell,
  TableContainer, TableHead, TablePagination, TableRow,
} from '@mui/material';
import { STUDY_COLUMNS } from '../config/study.config';
import type { StudyRow } from '../types/study.types';
import RowActionsMenu from './RowActionsMenu';

interface Props {
  rows: StudyRow[];
  loading: boolean;
}

const ROWS_PER_PAGE_OPTIONS = [5, 10, 25];
const SKELETON_COUNT = 4;

const SkeletonRows = () => (
  <>
    {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
      <TableRow key={i}>
        {STUDY_COLUMNS.map(({ field }) => (
          <TableCell key={field}><Skeleton variant="text" width="80%" /></TableCell>
        ))}
        <TableCell><Skeleton variant="circular" width={28} height={28} /></TableCell>
      </TableRow>
    ))}
  </>
);

const DataTable = ({ rows, loading }: Props) => {
  const [page, setPage]               = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(ROWS_PER_PAGE_OPTIONS[1]);

  const handleChangePage = (_: unknown, next: number) => setPage(next);
  const handleChangeRows = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  const visible = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Paper elevation={2}>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {STUDY_COLUMNS.map(({ field, headerName }) => (
                <TableCell key={field}>{headerName}</TableCell>
              ))}
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? <SkeletonRows /> : visible.map((row) => (
              <TableRow key={row.id}>
                {STUDY_COLUMNS.map(({ field }) => (
                  <TableCell key={field}>{row[field]}</TableCell>
                ))}
                <TableCell align="center"><RowActionsMenu /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={rows.length}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRows}
      />
    </Paper>
  );
};

export default DataTable;
