import { Link } from "react-router-dom";
import { Container, Grid, Paper, Typography, Button, Box } from "@mui/material";
import { Class, Subject, People, Assignment, AddCircle } from "@mui/icons-material";

export const TeacherDashboard = () => {
  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>Teacher Dashboard</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Manage</Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Button variant="outlined" startIcon={<Class />} component={Link} to="/cms/classes" fullWidth>
                Classes
              </Button>
              <Button variant="outlined" startIcon={<Subject />} component={Link} to="/cms/subjects" fullWidth>
                Subjects
              </Button>
              <Button variant="outlined" startIcon={<People />} component={Link} to="/cms/students" fullWidth>
                Students
              </Button>
              <Button variant="outlined" startIcon={<AddCircle />} component={Link} to="/cms/create-exam" fullWidth>
                Create Exam
              </Button>
              <Button variant="outlined" startIcon={<Assignment />} component={Link} to="/cms/submissions" fullWidth>
                View Submissions
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
export default TeacherDashboard;