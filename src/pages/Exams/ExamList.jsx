import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Chip
} from "@mui/material";
import { AccessTime as TimeIcon } from "@mui/icons-material";

const ExamList = () => {
  const [exams, setExams] = useState([]);

  useEffect(() => {
    const fetchExams = async () => {
      const querySnapshot = await getDocs(collection(db, "exams"));
      const examData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setExams(examData);
    };
    fetchExams();
  }, []);

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>All Exams</Typography>
      <Grid container spacing={3}>
        {exams.map(exam => (
          <Grid item xs={12} sm={6} md={4} key={exam.id}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>{exam.title}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <TimeIcon fontSize="small" color="action" />
                  <Typography variant="body2">{exam.duration} minutes</Typography>
                </Box>
                <Chip
                  label={exam.startTime ? 'Scheduled' : 'Unscheduled'}
                  size="small"
                  color={exam.startTime ? 'primary' : 'default'}
                  sx={{ mb: 2 }}
                />
                <Button
                  variant="contained"
                  fullWidth
                  component={Link}
                  to={`/exam/${exam.id}`}
                >
                  Take Exam
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default ExamList;