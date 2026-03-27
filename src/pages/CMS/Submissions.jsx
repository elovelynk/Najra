import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import { Container, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";

export const Submissions = () => {
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const fetchSubmissions = async () => {
      const examsSnapshot = await getDocs(collection(db, "exams"));
      const allSubmissions = [];
      examsSnapshot.forEach(doc => {
        const exam = doc.data();
        if (exam.submissions) {
          exam.submissions.forEach(sub => {
            allSubmissions.push({
              examId: doc.id,
              examTitle: exam.title,
              ...sub,
            });
          });
        }
      });
      setSubmissions(allSubmissions);
    };
    fetchSubmissions();
  }, []);

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h4" gutterBottom>All Submissions</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Exam</TableCell>
                <TableCell>Student ID</TableCell>
                <TableCell>Submitted At</TableCell>
                <TableCell>Score</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {submissions.map((sub, idx) => (
                <TableRow key={idx}>
                  <TableCell>{sub.examTitle}</TableCell>
                  <TableCell>{sub.userId}</TableCell>
                  <TableCell>{sub.submittedAt?.toDate().toLocaleString()}</TableCell>
                  <TableCell>{sub.totalScore}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};
export default Submissions;