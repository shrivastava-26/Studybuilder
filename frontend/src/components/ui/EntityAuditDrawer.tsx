import { useState } from 'react';
import {
  Box, Chip, Drawer, IconButton, Skeleton, Stack,
  Table, TableBody, TableCell, TableHead, TableRow,
  TablePagination, Tooltip, Typography,
} from '@mui/material';
import CloseIcon    from '@mui/icons-material/Close';
import HistoryIcon  from '@mui/icons-material/History';
import { useGetEntityAuditHistory } from '../../modules/admin/services/audit.service';
import { NEUTRAL } from '../../theme/theme';

const OUTCOME_COLOR: Record<string, 'success' | 'error' | 'warning' | 'default'> = {
  SUCCESS: 'success',
  FAILURE: 'error',
  DENIED:  'warning',
};

const fmt = (ts: string) => { try { return new Date(ts).toLocaleString(); } catch { return ts; } };

interface Props {
  open:       boolean;
  onClose:    () => void;
  entityType: string;
  entityId:   string;
  entityName: string;
}

const EntityAuditDrawer = ({ open, onClose, entityType, entityId, entityName }: Props) => {
  const [page, setPage] = useState(0);
  const pageSize = 15;

  const { data, loading } = useGetEntityAuditHistory(entityType, entityId, page + 1, pageSize);
  const logs  = data?.entityAuditHistory.items ?? [];
  const total = data?.entityAuditHistory.total ?? 0;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100vw', sm: 680 }, display: 'flex', flexDirection: 'column' } }}
    >
      {/* Header */}
      <Box sx={{
        px: 3, py: 2, display: 'flex', alignItems: 'center', gap: 1.5,
        borderBottom: `1px solid ${NEUTRAL[200]}`, flexShrink: 0,
      }}>
        <HistoryIcon sx={{ color: 'primary.main', fontSize: 20 }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={700} noWrap>Change History</Typography>
          <Typography variant="caption" color="text.secondary" noWrap>{entityName}</Typography>
        </Box>
        <IconButton size="small" onClick={onClose}><CloseIcon fontSize="small" /></IconButton>
      </Box>

      {/* Table */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <Box sx={{ p: 3 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} height={40} sx={{ mb: 0.5 }} />
            ))}
          </Box>
        ) : logs.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <HistoryIcon sx={{ fontSize: 40, color: NEUTRAL[300], mb: 1 }} />
            <Typography variant="body2" color="text.secondary">No history recorded yet.</Typography>
          </Box>
        ) : (
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', color: 'text.secondary', bgcolor: NEUTRAL[50] }}>Time</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', color: 'text.secondary', bgcolor: NEUTRAL[50] }}>Action</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', color: 'text.secondary', bgcolor: NEUTRAL[50] }}>Actor</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', color: 'text.secondary', bgcolor: NEUTRAL[50] }}>Outcome</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', color: 'text.secondary', bgcolor: NEUTRAL[50] }}>Changes</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {logs.map(log => (
                <TableRow key={log.id} hover>
                  <TableCell sx={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>{fmt(log.createdAt)}</TableCell>
                  <TableCell sx={{ fontSize: '0.75rem' }}>
                    <Typography variant="caption" fontWeight={600} sx={{ fontFamily: 'monospace' }}>
                      {log.action}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.75rem' }}>
                    <Stack>
                      <Typography variant="caption" noWrap>{log.actorEmail ?? '—'}</Typography>
                      {log.actorRole && (
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>{log.actorRole}</Typography>
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={log.outcome}
                      size="small"
                      color={OUTCOME_COLOR[log.outcome] ?? 'default'}
                      sx={{ fontWeight: 700, fontSize: '0.65rem', height: 18, '& .MuiChip-label': { px: 0.75 } }}
                    />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 200 }}>
                    {log.afterState ? (
                      <Tooltip
                        title={
                          <Box component="pre" sx={{ fontSize: '0.7rem', m: 0, maxHeight: 300, overflow: 'auto' }}>
                            {JSON.stringify(JSON.parse(log.afterState), null, 2)}
                          </Box>
                        }
                        placement="left"
                      >
                        <Typography variant="caption" color="primary.main" sx={{ cursor: 'pointer', textDecoration: 'underline dotted' }}>
                          View
                        </Typography>
                      </Tooltip>
                    ) : '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Box>

      {/* Pagination */}
      {total > pageSize && (
        <Box sx={{ borderTop: `1px solid ${NEUTRAL[200]}`, flexShrink: 0 }}>
          <TablePagination
            component="div"
            count={total}
            page={page}
            rowsPerPage={pageSize}
            rowsPerPageOptions={[pageSize]}
            onPageChange={(_, p) => setPage(p)}
          />
        </Box>
      )}
    </Drawer>
  );
};

export default EntityAuditDrawer;
