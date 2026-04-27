import {
  Box, Drawer, IconButton, List, ListItemButton, ListItemIcon,
  ListItemText, Tooltip, Typography, Divider, useMediaQuery, useTheme,
} from '@mui/material';
import DashboardIcon   from '@mui/icons-material/Dashboard';
import ScienceIcon     from '@mui/icons-material/Science';
import LocationOnIcon  from '@mui/icons-material/LocationOn';
import PeopleIcon      from '@mui/icons-material/People';
import SecurityIcon    from '@mui/icons-material/Security';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import MenuIcon        from '@mui/icons-material/Menu';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../store';
import { ROUTES } from '../../constants';
import { SIDEBAR_WIDTH, SIDEBAR_COLLAPSED_W, BRAND, NEUTRAL } from '../../theme/theme';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: <DashboardIcon />,  path: ROUTES.DASHBOARD },
  { label: 'Studies',   icon: <ScienceIcon />,    path: ROUTES.STUDIES   },
  { label: 'Sites',     icon: <LocationOnIcon />, path: ROUTES.SITES     },
  { label: 'Examiners', icon: <PeopleIcon />,     path: ROUTES.EXAMINERS },
];

const ADMIN_NAV_ITEMS = [
  { label: 'Audit Logs', icon: <SecurityIcon />, path: ROUTES.ADMIN_AUDIT },
];

interface Props { open: boolean; mobileOpen: boolean; onToggle: () => void; onMobileClose: () => void }

const SidebarContent = ({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();

  const renderNavItem = ({ label, icon, path }: { label: string; icon: React.ReactNode; path: string }) => {
    const active = pathname === path || pathname.startsWith(path + '/');
    const btn = (
      <ListItemButton
        key={label}
        selected={active}
        onClick={() => navigate(path)}
        sx={{
          borderRadius: 1.5,
          mb: 0.5,
          minHeight: 40,
          justifyContent: collapsed ? 'center' : 'flex-start',
          px: collapsed ? 1 : 1.5,
          '&.Mui-selected': {
            bgcolor: BRAND[50],
            color: BRAND[700],
            '&:hover': { bgcolor: BRAND[100] },
          },
          '&.Mui-selected .MuiListItemIcon-root': { color: BRAND[600] },
          '&:not(.Mui-selected):hover': { bgcolor: NEUTRAL[100] },
        }}
      >
        <ListItemIcon sx={{
          minWidth: collapsed ? 0 : 32,
          color: active ? BRAND[600] : NEUTRAL[400],
          '& svg': { fontSize: 19 },
        }}>
          {icon}
        </ListItemIcon>
        {!collapsed && (
          <ListItemText
            primary={label}
            primaryTypographyProps={{
              fontWeight: active ? 700 : 500,
              fontSize: '0.875rem',
              noWrap: true,
              color: active ? BRAND[700] : NEUTRAL[700],
            }}
          />
        )}
      </ListItemButton>
    );
    return collapsed
      ? <Tooltip key={label} title={label} placement="right">{btn}</Tooltip>
      : btn;
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Toggle button */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        px: collapsed ? 0 : 2,
        py: 1,
        borderBottom: `1px solid ${NEUTRAL[200]}`,
        flexShrink: 0,
        minHeight: 48,
      }}>
        {!collapsed && (
          <Typography variant="overline" sx={{ fontSize: '0.6rem', color: NEUTRAL[400], letterSpacing: '0.1em' }}>
            Navigation
          </Typography>
        )}
        <IconButton onClick={onToggle} size="small" sx={{ color: NEUTRAL[400], '&:hover': { color: NEUTRAL[700], bgcolor: NEUTRAL[100] } }}>
          {collapsed ? <MenuIcon sx={{ fontSize: 18 }} /> : <ChevronLeftIcon sx={{ fontSize: 18 }} />}
        </IconButton>
      </Box>

      {/* Nav items */}
      <List dense sx={{ flex: 1, px: 1, pt: 1.5, pb: 1 }}>
        {NAV_ITEMS.map(renderNavItem)}

        {isAdmin && (
          <>
            <Divider sx={{ my: 1 }} />
            {!collapsed && (
              <Typography variant="overline" sx={{ px: 1.5, fontSize: '0.6rem', color: NEUTRAL[400], letterSpacing: '0.08em' }}>
                Admin
              </Typography>
            )}
            {ADMIN_NAV_ITEMS.map(renderNavItem)}
          </>
        )}
      </List>

      {/* Version badge */}
      {!collapsed && (
        <Box sx={{ px: 2, pb: 2 }}>
          <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>
            v1.0.0 · Clinical Research
          </Typography>
        </Box>
      )}
    </Box>
  );
};

const Sidebar = ({ open, mobileOpen, onToggle, onMobileClose }: Props) => {
  const theme    = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const width    = open ? SIDEBAR_WIDTH : SIDEBAR_COLLAPSED_W;

  if (isMobile) {
    return (
      <Drawer variant="temporary" open={mobileOpen} onClose={onMobileClose}
        sx={{ '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH } }}>
        <SidebarContent collapsed={false} onToggle={onMobileClose} />
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width,
          overflowX: 'hidden',
          position: 'relative',
          height: '100%',
          transition: theme.transitions.create('width', { duration: 200 }),
        },
      }}
    >
      <SidebarContent collapsed={!open} onToggle={onToggle} />
    </Drawer>
  );
};

export default Sidebar;
