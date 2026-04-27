import { useState, ReactNode } from 'react';
import { Box, useMediaQuery, useTheme } from '@mui/material';
import Navbar  from './Navbar';
import Sidebar from './Sidebar';
import Footer  from './Footer';

const AppShell = ({ children }: { children: ReactNode }) => {
  const theme    = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen,  setMobileOpen]  = useState(false);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', bgcolor: 'background.default' }}>
      {/* Navbar — full width across the top */}
      <Navbar onMenuClick={() => setMobileOpen(true)} />

      {/* Body row: sidebar + main content */}
      <Box sx={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <Sidebar
          open={sidebarOpen}
          mobileOpen={mobileOpen}
          onToggle={() => setSidebarOpen(p => !p)}
          onMobileClose={() => setMobileOpen(false)}
        />

        {/* Main content + footer */}
        <Box
          component="main"
          sx={{
            flex: 1,
            minWidth: 0,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ flex: 1, p: { xs: 2, sm: 2.5, md: 3 } }}>
            {children}
          </Box>
          <Footer />
        </Box>
      </Box>
    </Box>
  );
};

export { AppShell };
export default AppShell;
