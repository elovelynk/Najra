import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import {
  Container, Typography, Button, Box, CircularProgress, Alert, Paper,
  Stepper, Step, StepLabel, MobileStepper, IconButton
} from "@mui/material";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import { Timer } from "../../components/Timer";
import { WebcamProctor } from "../../components/Proctoring/WebcamProctor";
import { TabSwitchDetector } from "../../components/Proctoring/TabSwitchDetector";
import QuestionRenderer from "../../components/QuestionRenderer";

const TakeExam = () => {
  const { examId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const fetchExam = async () => {
      const examDoc = await getDoc(doc(db, "exams", examId));
      if (examDoc.exists()) {
        const examData = examDoc.data();
        setExam(examData);
        const submission = examData.submissions?.find(s => s.userId === currentUser.uid);
        if (submission) setSubmitted(true);
        else {
          const initialAnswers = {};
          examData.questions.forEach((_, idx) => { initialAnswers[idx] = ""; });
          setAnswers(initialAnswers);
        }
      }
      setLoading(false);
    };
    fetchExam();
  }, [examId, currentUser.uid]);

  const handleAnswerChange = (qIndex, value) => {
    setAnswers(prev => ({ ...prev, [qIndex]: value }));
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleCancel = () => {
    if (window.confirm("Are you sure you want to cancel this exam? Your progress will be lost.")) {
      navigate("/dashboard");
    }
  };

  const handleSubmit = async () => {
    if (window.confirm("Are you sure you want to submit?")) {
      let score = 0;
      const gradedAnswers = exam.questions.map((q, idx) => {
        const userAnswer = answers[idx];
        let correct = false;
        if (q.type === "mcq") {
          // userAnswer is "A", "B", etc.; compare with correctAnswer which should be the letter
          correct = userAnswer === q.correctAnswer;
          if (correct) score += q.marks || 1;
        }
        return {
          questionId: q.id || idx,
          userAnswer,
          correct,
          marksObtained: correct ? (q.marks || 1) : 0,
        };
      });

      const submission = {
        userId: currentUser.uid,
        submittedAt: new Date(),
        answers: gradedAnswers,
        totalScore: score,
        status: "submitted",
      };

      const examRef = doc(db, "exams", examId);
      await updateDoc(examRef, { submissions: arrayUnion(submission) });
      setSubmitted(true);
      navigate(`/exam/${examId}/result`);
    }
  };

  if (loading) return <CircularProgress />;
  if (!exam) return <Alert severity="error">Exam not found</Alert>;
  if (submitted) return <Alert severity="info">You have already submitted this exam.</Alert>;

  const totalQuestions = exam.questions.length;
  const currentQuestion = exam.questions[activeStep];

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 8 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h4">{exam.title}</Typography>
        <Timer duration={exam.duration * 60} onComplete={handleSubmit} />
      </Box>

      <Paper sx={{ p: 2, mb: 2 }}>
        <MobileStepper
          variant="progress"
          steps={totalQuestions}
          position="static"
          activeStep={activeStep}
          nextButton={
            <Button size="small" onClick={handleNext} disabled={activeStep === totalQuestions - 1}>
              Next
              <KeyboardArrowRight />
            </Button>
          }
          backButton={
            <Button size="small" onClick={handleBack} disabled={activeStep === 0}>
              <KeyboardArrowLeft />
              Back
            </Button>
          }
        />
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Question {activeStep + 1} of {totalQuestions}
          </Typography>
        </Box>
      </Paper>

      <QuestionRenderer
        question={currentQuestion}
        index={activeStep}
        onAnswerChange={handleAnswerChange}
        savedAnswer={answers[activeStep]}
      />

      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 3 }}>
        <Button variant="outlined" color="error" onClick={handleCancel}>
          Cancel Exam
        </Button>
        <Button variant="contained" color="primary" onClick={handleSubmit}>
          Submit Exam
        </Button>
      </Box>

      <WebcamProctor examId={examId} userId={currentUser.uid} attemptId={Date.now().toString()} />
      <TabSwitchDetector examId={examId} userId={currentUser.uid} attemptId={Date.now().toString()} />
    </Container>
  );
};

export default TakeExam;