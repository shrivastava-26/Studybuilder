import { createTheme, alpha } from '@mui/material/styles';

export const SIDEBAR_WIDTH       = 220;
export const SIDEBAR_COLLAPSED_W = 56;
export const FOOTER_HEIGHT       = 44;
export const NAVBAR_HEIGHT       = 64;

// Deep indigo-blue — clinical, trustworthy, premium
export const BRAND = {
  50:  '#eef2ff',
  100: '#e0e7ff',
  200: '#c7d2fe',
  300: '#a5b4fc',
  400: '#818cf8',
  500: '#6366f1',
  600: '#4f46e5',
  700: '#4338ca',
  800: '#3730a3',
  900: '#312e81',
  950: '#1e1b4b',
};

// Cool slate — neutral, clean, clinical
export const NEUTRAL = {
  50:  '#f8fafc',
  100: '#f1f5f9',
  200: '#e2e8f0',
  300: '#cbd5e1',
  400: '#94a3b8',
  500: '#64748b',
  600: '#475569',
  700: '#334155',
  800: '#1e293b',
  900: '#0f172a',
};

// Deep navy navbar — premium eCRF feel
export const NAVBAR_BG = '#0f172a';

const theme = createTheme({
  palette: {
    primary:    { main: BRAND[600], light: BRAND[100], dark: BRAND[800], contrastText: '#fff' },
    secondary:  { main: '#0284c7', light: '#e0f2fe', dark: '#075985', contrastText: '#fff' },
    background: { default: '#f0f4f8', paper: '#ffffff' },
    text:       { primary: NEUTRAL[900], secondary: NEUTRAL[500] },
    divider:    NEUTRAL[200],
    success:    { main: '#059669', light: '#ecfdf5', dark: '#065f46', contrastText: '#fff' },
    warning:    { main: '#d97706', light: '#fffbeb', dark: '#92400e', contrastText: '#fff' },
    error:      { main: '#dc2626', light: '#fef2f2', dark: '#991b1b', contrastText: '#fff' },
    info:       { main: '#0284c7', light: '#e0f2fe', dark: '#075985', contrastText: '#fff' },
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h4:       { fontSize: '1.5rem',    fontWeight: 700, lineHeight: 1.3, letterSpacing: '-0.02em' },
    h5:       { fontSize: '1.25rem',   fontWeight: 700, lineHeight: 1.4, letterSpacing: '-0.015em' },
    h6:       { fontSize: '1.0625rem', fontWeight: 700, lineHeight: 1.4, letterSpacing: '-0.01em' },
    subtitle1: { fontSize: '0.9375rem', fontWeight: 600, lineHeight: 1.5 },
    subtitle2: { fontSize: '0.8125rem', fontWeight: 600, lineHeight: 1.5, letterSpacing: '0.01em' },
    body1:    { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2:    { fontSize: '0.875rem',  lineHeight: 1.6 },
    caption:  { fontSize: '0.75rem',   lineHeight: 1.5, letterSpacing: '0.01em' },
    overline: { fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' },
  },
  shape: { borderRadius: 10 },
  shadows: [
    'none',
    '0 1px 2px rgba(15,23,42,0.05)',
    '0 1px 4px rgba(15,23,42,0.07)',
    '0 2px 8px rgba(15,23,42,0.09)',
    '0 4px 16px rgba(15,23,42,0.11)',
    '0 8px 24px rgba(15,23,42,0.13)',
    '0 12px 32px rgba(15,23,42,0.15)',
    ...Array(18).fill('none'),
  ] as import('@mui/material/styles').Shadows,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '*':     { boxSizing: 'border-box' },
        html:    { height: '100%' },
        body:    { height: '100%', margin: 0 },
        '#root': { height: '100%' },
      },
    },

    MuiAppBar: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: NAVBAR_BG,
          color: '#ffffff',
          height: NAVBAR_HEIGHT,
          borderBottom: `1px solid rgba(255,255,255,0.05)`,
          boxShadow: '0 1px 0 rgba(255,255,255,0.04), 0 4px 20px rgba(0,0,0,0.3)',
        },
      },
    },

    MuiToolbar: {
      styleOverrides: {
        root: {
          minHeight: `${NAVBAR_HEIGHT}px !important`,
          height: NAVBAR_HEIGHT,
          paddingLeft:  '16px !important',
          paddingRight: '16px !important',
        },
      },
    },

    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#ffffff',
          borderRight: `1px solid ${NEUTRAL[200]}`,
          boxShadow: 'none',
        },
      },
    },

    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          letterSpacing: '0.01em',
          transition: 'all 0.15s',
        },
        sizeSmall:  { fontSize: '0.8125rem', padding: '5px 14px' },
        sizeMedium: { fontSize: '0.875rem',  padding: '8px 20px' },
        containedPrimary: {
          background: `linear-gradient(135deg, ${BRAND[500]} 0%, ${BRAND[700]} 100%)`,
          '&:hover': {
            background: `linear-gradient(135deg, ${BRAND[600]} 0%, ${BRAND[800]} 100%)`,
            boxShadow: `0 4px 12px ${alpha(BRAND[600], 0.4)}`,
          },
        },
      },
    },

    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${NEUTRAL[200]}`,
          boxShadow: '0 1px 4px rgba(15,23,42,0.06)',
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root:      { fontWeight: 600, fontSize: '0.75rem', borderRadius: 6, height: 24 },
        sizeSmall: { height: 22, fontSize: '0.7rem' },
      },
    },

    MuiDataGrid: {
      defaultProps: { disableRowSelectionOnClick: true },
      styleOverrides: {
        root: {
          border: 'none',
          '--DataGrid-rowBorderColor': NEUTRAL[100],
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: NEUTRAL[50],
            borderBottom: `1px solid ${NEUTRAL[200]}`,
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 700,
            fontSize: '0.7rem',
            color: NEUTRAL[500],
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
          },
          '& .MuiDataGrid-cell': {
            fontSize: '0.875rem',
            color: NEUTRAL[800],
            borderBottom: `1px solid ${NEUTRAL[100]}`,
            alignItems: 'center',
          },
          '& .MuiDataGrid-row:hover': {
            backgroundColor: alpha(BRAND[50], 0.8),
          },
          '& .MuiDataGrid-row:last-child .MuiDataGrid-cell': { borderBottom: 'none' },
          '& .MuiDataGrid-footerContainer': {
            borderTop: `1px solid ${NEUTRAL[200]}`,
            backgroundColor: NEUTRAL[50],
          },
          '& .MuiDataGrid-virtualScroller': { backgroundColor: '#fff' },
        },
      },
    },

    MuiSkeleton: {
      styleOverrides: { root: { borderRadius: 8, backgroundColor: NEUTRAL[100] } },
    },

    MuiTableHead: {
      styleOverrides: { root: { backgroundColor: NEUTRAL[50] } },
    },

    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          fontSize: '0.7rem',
          color: NEUTRAL[500],
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          borderBottom: `1px solid ${NEUTRAL[200]}`,
          padding: '10px 16px',
          backgroundColor: NEUTRAL[50],
        },
        body: {
          fontSize: '0.875rem',
          color: NEUTRAL[800],
          borderBottom: `1px solid ${NEUTRAL[100]}`,
          padding: '12px 16px',
        },
      },
    },

    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover td': { backgroundColor: alpha(BRAND[50], 0.7) },
          '&:last-child td': { borderBottom: 'none' },
          transition: 'background-color 0.15s',
        },
      },
    },

    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.875rem',
          minHeight: 44,
          padding: '10px 20px',
          color: NEUTRAL[500],
          '&.Mui-selected': { color: BRAND[600] },
        },
      },
    },

    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44 },
        indicator: { height: 2, borderRadius: 2, backgroundColor: BRAND[600] },
      },
    },

    MuiTextField: {
      defaultProps: { size: 'small' },
    },

    MuiInputBase: {
      styleOverrides: { root: { fontSize: '0.875rem' } },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: '#fff',
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: BRAND[300] },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: BRAND[500], borderWidth: 1.5 },
        },
        notchedOutline: { borderColor: NEUTRAL[200] },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16, boxShadow: '0 24px 64px rgba(15,23,42,0.2)' },
      },
    },

    MuiDialogTitle: {
      styleOverrides: { root: { padding: '20px 24px 16px' } },
    },

    MuiDialogContent: {
      styleOverrides: { root: { padding: '16px 24px' } },
    },

    MuiDialogActions: {
      styleOverrides: { root: { padding: '12px 24px 20px', gap: 8 } },
    },

    MuiAccordion: {
      styleOverrides: {
        root: {
          border: `1px solid ${NEUTRAL[200]}`,
          boxShadow: 'none',
          '&:before': { display: 'none' },
          borderRadius: '10px !important',
          '&.Mui-expanded': { margin: 0 },
          overflow: 'hidden',
        },
      },
    },

    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          backgroundColor: NEUTRAL[50],
          minHeight: 52,
          '&.Mui-expanded': { minHeight: 52 },
          padding: '0 20px',
        },
        content: { margin: '14px 0', '&.Mui-expanded': { margin: '14px 0' } },
      },
    },

    MuiAccordionDetails: {
      styleOverrides: { root: { padding: '20px' } },
    },

    MuiBreadcrumbs: {
      styleOverrides: {
        separator: { color: NEUTRAL[300], margin: '0 4px' },
      },
    },

    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: 'background-color 0.15s, color 0.15s',
        },
      },
    },

    MuiDivider: {
      styleOverrides: { root: { borderColor: NEUTRAL[200] } },
    },

    MuiAlert: {
      styleOverrides: {
        root:            { borderRadius: 10, fontSize: '0.875rem' },
        standardError:   { backgroundColor: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' },
        standardWarning: { backgroundColor: '#fffbeb', color: '#92400e', border: '1px solid #fde68a' },
        standardSuccess: { backgroundColor: '#f0fdf4', color: '#065f46', border: '1px solid #bbf7d0' },
        standardInfo:    { backgroundColor: '#f0f9ff', color: '#075985', border: '1px solid #bae6fd' },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: NEUTRAL[900],
          fontSize: '0.75rem',
          borderRadius: 6,
          padding: '6px 10px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
        },
      },
    },

    MuiPopover: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          boxShadow: '0 8px 32px rgba(15,23,42,0.14)',
          border: `1px solid ${NEUTRAL[200]}`,
        },
      },
    },

    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 10,
          boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
          border: `1px solid ${NEUTRAL[200]}`,
        },
      },
    },

    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          borderRadius: 6,
          margin: '2px 6px',
          padding: '8px 12px',
          '&:hover': { backgroundColor: BRAND[50] },
          '&.Mui-selected': {
            backgroundColor: BRAND[50],
            color: BRAND[700],
            '&:hover': { backgroundColor: BRAND[100] },
          },
        },
      },
    },
  },
});

export default theme;
