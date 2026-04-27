import { useState } from 'react';
import { IconButton, Menu, MenuItem, Typography } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { STUDY_ROW_ACTIONS } from '../config/study.config';

const RowActionsMenu = () => {
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  const open  = (e: React.MouseEvent<HTMLElement>) => { e.stopPropagation(); setAnchor(e.currentTarget); };
  const close = () => setAnchor(null);

  return (
    <>
      <IconButton size="small" onClick={open} aria-label="row actions">
        <MoreVertIcon fontSize="small" />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 140, boxShadow: 4, borderRadius: 2 } } }}
      >
        {STUDY_ROW_ACTIONS.map(({ key, label }) => (
          <MenuItem key={key} disabled sx={{ gap: 1, pointerEvents: 'auto', cursor: 'not-allowed' }}>
            <Typography variant="body2">{label}</Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default RowActionsMenu;
