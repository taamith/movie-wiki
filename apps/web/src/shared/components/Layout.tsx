import { useState } from 'react';
import { Outlet, useNavigate, Link as RouterLink } from 'react-router-dom';
import * as Mui from '@/shared/ui/mui';
import * as Icons from '@/shared/ui/icons';
import { useAuth } from '@/shared/hooks/useAuth';

const DRAWER_WIDTH = 240;

export function Layout() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const isAdmin = user?.role === 'Admin';

  const handleLogout = async () => {
    setAnchorEl(null);
    await logout();
    navigate('/login');
  };

  const adminNavItems = [
    { text: 'Dashboard', icon: <Icons.DashboardIcon />, path: '/admin' },
    { text: 'Users', icon: <Icons.PeopleIcon />, path: '/admin/users' },
    { text: 'Master Data', icon: <Icons.SettingsIcon />, path: '/admin/master-data' },
    { text: 'Reports', icon: <Icons.ReportIcon />, path: '/admin/reports' },
    { text: 'Audit Logs', icon: <Icons.HistoryIcon />, path: '/admin/audit-logs' },
  ];

  const drawer = isAdmin ? (
    <Mui.Box>
      <Mui.Toolbar>
        <Mui.Typography variant="h6" noWrap sx={{ color: 'primary.main', fontWeight: 700 }}>
          Admin
        </Mui.Typography>
      </Mui.Toolbar>
      <Mui.Divider />
      <Mui.List>
        {adminNavItems.map((item) => (
          <Mui.ListItemButton
            key={item.text}
            component={RouterLink}
            to={item.path}
            onClick={() => setMobileOpen(false)}
          >
            <Mui.ListItemIcon sx={{ color: 'grey.400' }}>{item.icon}</Mui.ListItemIcon>
            <Mui.ListItemText primary={item.text} />
          </Mui.ListItemButton>
        ))}
      </Mui.List>
      <Mui.Divider />
      <Mui.List>
        <Mui.ListItemButton
          component={RouterLink}
          to="/"
          onClick={() => setMobileOpen(false)}
        >
          <Mui.ListItemIcon sx={{ color: 'grey.400' }}>
            <Icons.MovieIcon />
          </Mui.ListItemIcon>
          <Mui.ListItemText primary="Browse Movies" />
        </Mui.ListItemButton>
      </Mui.List>
    </Mui.Box>
  ) : null;

  return (
    <Mui.Box sx={{ display: 'flex' }}>
      <Mui.AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: 'background.paper',
        }}
      >
        <Mui.Toolbar>
          {isAdmin && (
            <Mui.IconButton
              color="inherit"
              edge="start"
              onClick={() => setMobileOpen(!mobileOpen)}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
              <Icons.MenuIcon />
            </Mui.IconButton>
          )}
          <Icons.MovieIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Mui.Typography
            variant="h6"
            component={RouterLink}
            to="/"
            sx={{
              flexGrow: 1,
              textDecoration: 'none',
              color: 'white',
              fontWeight: 700,
            }}
          >
            MovieWiki
          </Mui.Typography>

          {isAuthenticated ? (
            <>
              <Mui.IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                <Mui.Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                  {user?.name.charAt(0).toUpperCase()}
                </Mui.Avatar>
              </Mui.IconButton>
              <Mui.Menu
                anchorEl={anchorEl}
                open={!!anchorEl}
                onClose={() => setAnchorEl(null)}
              >
                <Mui.MenuItem disabled>
                  <Mui.Typography variant="body2">
                    {user?.name} ({user?.role})
                  </Mui.Typography>
                </Mui.MenuItem>
                <Mui.Divider />
                {isAdmin && (
                  <Mui.MenuItem
                    onClick={() => {
                      setAnchorEl(null);
                      navigate('/admin');
                    }}
                  >
                    Admin Panel
                  </Mui.MenuItem>
                )}
                <Mui.MenuItem onClick={handleLogout}>Logout</Mui.MenuItem>
              </Mui.Menu>
            </>
          ) : (
            <Mui.Button
              color="primary"
              variant="contained"
              component={RouterLink}
              to="/login"
            >
              Sign In
            </Mui.Button>
          )}
        </Mui.Toolbar>
      </Mui.AppBar>

      {isAdmin && (
        <>
          <Mui.Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            sx={{
              display: { xs: 'block', md: 'none' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: DRAWER_WIDTH,
              },
            }}
          >
            {drawer}
          </Mui.Drawer>
          <Mui.Drawer
            variant="permanent"
            sx={{
              display: { xs: 'none', md: 'block' },
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: DRAWER_WIDTH,
              },
            }}
            open
          >
            {drawer}
          </Mui.Drawer>
        </>
      )}

      <Mui.Box
        component="main"
        sx={{
          flexGrow: 1,
          width: isAdmin
            ? { md: `calc(100% - ${DRAWER_WIDTH}px)` }
            : '100%',
          ml: isAdmin ? { md: `${DRAWER_WIDTH}px` } : 0,
        }}
      >
        <Mui.Toolbar />
        <Mui.Container maxWidth="xl" sx={{ py: 3 }}>
          <Outlet />
        </Mui.Container>
      </Mui.Box>
    </Mui.Box>
  );
}
