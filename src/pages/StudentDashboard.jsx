import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Container, Grid, Paper, Typography, Button, Box, Avatar, Card, CardContent, LinearProgress } from '@mui/material';
import { Assignment, Schedule, TrendingUp, School, AddCircle, People } from '@mui/icons-material';

export const Dashboard = () => {
  const { currentUser, userRole } = useAuth();
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [stats, setStats] = useState({ totalExams: 0, completedExams: 0, upcomingCount: 0 });

  useEffect(() => {
    const fetchData = async () => {
      const examsSnapshot = await getDocs(collection(db, 'exams'));
      const exams = examsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const now = new Date();
      const upcoming = exams.filter(exam => exam.startTime?.toDate() > now);
      setUpcomingExams(upcoming.slice(0, 3));

      const userSubmissions = exams.flatMap(exam =>
        (exam.submissions || []).filter(sub => sub.userId === currentUser.uid)
      );

      setStats({
        totalExams: exams.length,
        completedExams: userSubmissions.length,
        upcomingCount: upcoming.length,
      });
    };
    fetchData();
  }, [currentUser.uid]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <Container maxWidth={false} sx={{ px: 2, py: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main', mr: 2 }}>
          {currentUser?.email?.charAt(0).toUpperCase()}
        </Avatar>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            {getGreeting()}, {currentUser?.displayName || 'Learner'}!
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {userRole === 'admin' ? 'Administrator' : userRole === 'teacher' ? 'Teacher' : 'Student'}
          </Typography>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6}>
          <Card elevation={2} sx={{ p: 1, textAlign: 'center' }}>
            <Assignment color="primary" sx={{ fontSize: 32 }} />
            <Typography variant="h5">{stats.totalExams}</Typography>
            <Typography variant="caption">Total Exams</Typography>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card elevation={2} sx={{ p: 1, textAlign: 'center' }}>
            <TrendingUp color="success" sx={{ fontSize: 32 }} />
            <Typography variant="h5">{stats.completedExams}</Typography>
            <Typography variant="caption">Completed</Typography>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card elevation={2} sx={{ p: 1, textAlign: 'center' }}>
            <Schedule color="warning" sx={{ fontSize: 32 }} />
            <Typography variant="h5">{stats.upcomingCount}</Typography>
            <Typography variant="caption">Upcoming</Typography>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card elevation={2} sx={{ p: 1, textAlign: 'center' }}>
            <School color="info" sx={{ fontSize: 32 }} />
            <Typography variant="h5">{userRole === 'student' ? 'Student' : 'Educator'}</Typography>
            <Typography variant="caption">Role</Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Upcoming Exams */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
          <Schedule sx={{ mr: 1 }} /> Upcoming Exams
        </Typography>
        {upcomingExams.length === 0 ? (
          <Typography color="text.secondary">No upcoming exams.</Typography>
        ) : (
          upcomingExams.map(exam => (
            <Card key={exam.id} variant="outlined" sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold">{exam.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Starts: {exam.startTime?.toDate().toLocaleString() || 'Not scheduled'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Duration: {exam.duration} minutes
                </Typography>
                <LinearProgress variant="determinate" value={0} sx={{ my: 1 }} />
                <Button
                  variant="contained"
                  fullWidth
                  component={Link}
                  to={`/exam/${exam.id}`}
                  sx={{ mt: 1 }}
                >
                  Take Exam
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </Paper>

      {/* Quick Actions */}
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>Quick Actions</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button variant="outlined" startIcon={<Assignment />} component={Link} to="/exams" fullWidth>
            View All Exams
          </Button>
          {userRole !== 'student' && (
            <Button variant="outlined" startIcon={<AddCircle />} component={Link} to="/cms/create-exam" fullWidth>
              Create New Exam
            </Button>
          )}
          {userRole === 'admin' && (
            <Button variant="outlined" startIcon={<People />} component={Link} to="/cms/users" fullWidth>
              Manage Users
            </Button>
          )}
          <Button variant="outlined" component={Link} to="/profile" fullWidth>
            My Profile
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};
export default Dashboard;