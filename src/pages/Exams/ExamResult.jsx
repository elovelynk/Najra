import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { Container, Typography, Paper, Box, Button, List, ListItem, ListItemText } from '@mui/material';

export const ExamResult = () => {
  const { examId } = useParams();
  const { currentUser } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      const examDoc = await getDoc(doc(db, 'exams', examId));
      if (examDoc.exists()) {
        const examData = examDoc.data();
        const submission = examData.submissions?.find(s => s.userId === currentUser.uid);
        if (submission) {
          setResult({ ...submission, examTitle: examData.title });
        }
      }
      setLoading(false);
    };
    fetchResult();
  }, [examId, currentUser.uid]);

  if (loading) return <Typography>Loading result...</Typography>;
  if (!result) return <Typography>No result found for this exam.</Typography>;

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>{result.examTitle} - Results</Typography>
        <Typography variant="h6">Your Score: {result.totalScore}</Typography>
        <Typography color="text.secondary">Submitted at: {result.submittedAt?.toDate().toLocaleString()}</Typography>
        <Typography variant="h6" sx={{ mt: 3 }}>Answers</Typography>
        <List>
          {result.answers.map((ans, idx) => (
            <ListItem key={idx} divider>
              <ListItemText
                primary={`Question ${idx + 1}`}
                secondary={`Your answer: ${ans.userAnswer} (Marks: ${ans.marksObtained})`}
              />
            </ListItem>
          ))}
        </List>
        <Button component={Link} to="/dashboard" variant="contained" sx={{ mt: 2 }}>
          Back to Dashboard
        </Button>
      </Paper>
    </Container>
  );
};
export default ExamResult;