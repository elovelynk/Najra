import { useState } from 'react';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Drawer, List, ListItem, ListItemText, useMediaQuery } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const { currentUser, userRole, logout } = useAuth();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { text: 'Dashboard', path: '/dashboard', roles: ['student', 'teacher', 'admin'] },
    { text: 'Exams', path: '/exams', roles: ['student', 'teacher', 'admin'] },
    { text: 'Create Exam', path: '/cms/create-exam', roles: ['teacher', 'admin'] },
    { text: 'Submissions', path: '/cms/submissions', roles: ['teacher', 'admin'] },
    { text: 'Manage Users', path: '/cms/users', roles: ['admin'] },
    { text: 'Profile', path: '/profile', roles: ['student', 'teacher', 'admin'] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(userRole || ''));

  const renderNavButtons = () => (
    <>
      {filteredItems.map(item => (
        <Button key={item.path} color="inherit" component={Link} to={item.path}>
          {item.text}
        </Button>
      ))}
      {currentUser && (
        <Button color="inherit" onClick={handleLogout}>Logout</Button>
      )}
    </>
  );

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component={Link} to="/" sx={{ flexGrow: 1, textDecoration: 'none', color: 'inherit', fontWeight: 'bold' }}>
            🎓 EduVault
          </Typography>
          {isMobile ? (
            <>
              <IconButton color="inherit" onClick={() => setDrawerOpen(true)}>
                <MenuIcon />
              </IconButton>
              <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
                <List sx={{ width: 250 }}>
                  {filteredItems.map(item => (
                    <ListItem button key={item.path} component={Link} to={item.path} onClick={() => setDrawerOpen(false)}>
                      <ListItemText primary={item.text} />
                    </ListItem>
                  ))}
                  {currentUser && (
                    <ListItem button onClick={() => { handleLogout(); setDrawerOpen(false); }}>
                      <ListItemText primary="Logout" />
                    </ListItem>
                  )}
                </List>
              </Drawer>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 2 }}>
              {renderNavButtons()}
            </Box>
          )}
        </Toolbar>
      </AppBar>
    </>
  );
};
export default Navbar;