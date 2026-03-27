import { Drawer, List, ListItem, ListItemText, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = () => {
  const { userRole } = useAuth();

  return (
    <Drawer variant="permanent" sx={{ width: 240, flexShrink: 0, '& .MuiDrawer-paper': { width: 240 } }}>
      <Box sx={{ p: 2 }}>
        <List>
          <ListItem component={Link} to="/dashboard">
            <ListItemText primary="Dashboard" />
          </ListItem>
          <ListItem component={Link} to="/exams">
            <ListItemText primary="Exams" />
          </ListItem>
          <ListItem component={Link} to="/profile">
            <ListItemText primary="Profile" />
          </ListItem>
          {userRole !== 'student' && (
            <ListItem component={Link} to="/cms/create-exam">
              <ListItemText primary="Create Exam" />
            </ListItem>
          )}
          {userRole !== 'student' && (
            <ListItem component={Link} to="/cms/submissions">
              <ListItemText primary="Submissions" />
            </ListItem>
          )}
          {userRole === 'admin' && (
            <ListItem component={Link} to="/cms/users">
              <ListItemText primary="Manage Users" />
            </ListItem>
          )}
        </List>
      </Box>
    </Drawer>
  );
};
export default Sidebar;