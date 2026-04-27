import { Chip } from '@mui/material';

const STATUS_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  Active:    { bg: '#ecfdf5', color: '#065f46', border: '#a7f3d0' },
  Planned:   { bg: '#fffbeb', color: '#92400e', border: '#fde68a' },
  Completed: { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
  Inactive:  { bg: '#f8fafc', color: '#475569', border: '#cbd5e1' },
};

interface Props { status: string; size?: 'small' | 'medium' }

const StatusChip = ({ status, size = 'small' }: Props) => {
  const s = STATUS_STYLES[status] ?? { bg: '#f8fafc', color: '#475569', border: '#cbd5e1' };
  return (
    <Chip
      label={status}
      size={size}
      sx={{
        bgcolor:      s.bg,
        color:        s.color,
        border:       `1px solid ${s.border}`,
        fontWeight:   600,
        fontSize:     size === 'small' ? '0.7rem' : '0.75rem',
        height:       size === 'small' ? 22 : 26,
        borderRadius: '6px',
        letterSpacing: '0.01em',
        '& .MuiChip-label': { px: 1.25 },
      }}
    />
  );
};

export default StatusChip;
