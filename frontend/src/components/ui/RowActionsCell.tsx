import { useState, useCallback, useRef } from 'react';
import { IconButton, ListItemIcon, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon     from '@mui/icons-material/Edit';
import LinkIcon     from '@mui/icons-material/Link';
import { useAuth } from '../../store';
import type { ModalMode } from './types';

interface Props {
  onAction:              (mode: ModalMode) => void;
  onAssign?:             () => void;
  assignLabel?:          string;
  assignDisabled?:       boolean;
  assignDisabledReason?: string;
}

const RowActionsCell = ({
  onAction,
  onAssign,
  assignLabel          = 'Assign site',
  assignDisabled       = false,
  assignDisabledReason = 'Action not available',
}: Props) => {
  const { isAdmin } = useAuth();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const openingRef = useRef(false);

  const open = useCallback((e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (openingRef.current) return;
    openingRef.current = true;
    setAnchor(e.currentTarget);
    setTimeout(() => { openingRef.current = false; }, 300);
  }, []);

  const close = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    setAnchor(null);
  }, []);

  const pick = useCallback((e: React.MouseEvent, fn: () => void) => {
    e.stopPropagation();
    setAnchor(null);
    fn();
  }, []);

  const disabledItemSx = {
    opacity: 0.45,
    cursor: 'not-allowed',
    pointerEvents: 'none' as const,
    '&:hover': { bgcolor: 'transparent' },
  };

  return (
    <>
      <IconButton
        size="small"
        onClick={open}
        aria-label="row actions"
        sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary', bgcolor: 'action.hover' } }}
      >
        <MoreVertIcon sx={{ fontSize: 18 }} />
      </IconButton>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 160 } } }}
      >
        {/* Edit */}
        {isAdmin ? (
          <MenuItem onClick={(e) => pick(e, () => onAction('edit'))} sx={{ gap: 1.5 }}>
            <ListItemIcon sx={{ minWidth: 0 }}><EditIcon fontSize="small" color="primary" /></ListItemIcon>
            <Typography variant="body2">Edit</Typography>
          </MenuItem>
        ) : (
          <Tooltip title="You don't have permission to edit" placement="left">
            <span>
              <MenuItem disabled sx={disabledItemSx}>
                <ListItemIcon sx={{ minWidth: 0, mr: 1.5 }}><EditIcon fontSize="small" /></ListItemIcon>
                <Typography variant="body2">Edit</Typography>
              </MenuItem>
            </span>
          </Tooltip>
        )}

        {/* Assign */}
        {onAssign && (
          isAdmin && !assignDisabled ? (
            <MenuItem onClick={(e) => pick(e, onAssign)} sx={{ gap: 1.5 }}>
              <ListItemIcon sx={{ minWidth: 0 }}><LinkIcon fontSize="small" color="success" /></ListItemIcon>
              <Typography variant="body2">{assignLabel}</Typography>
            </MenuItem>
          ) : (
            <Tooltip
              title={!isAdmin ? "You don't have permission to assign" : assignDisabledReason}
              placement="left"
            >
              <span>
                <MenuItem disabled sx={disabledItemSx}>
                  <ListItemIcon sx={{ minWidth: 0, mr: 1.5 }}><LinkIcon fontSize="small" /></ListItemIcon>
                  <Typography variant="body2">{assignLabel}</Typography>
                </MenuItem>
              </span>
            </Tooltip>
          )
        )}

      </Menu>
    </>
  );
};

export default RowActionsCell;
