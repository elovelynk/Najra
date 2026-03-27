import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import {
  Container, Paper, Typography, TextField, Button, Box, Card, CardContent,
  Grid, FormControl, InputLabel, Select, MenuItem, Divider, IconButton
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

const CreateExam = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(60);
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    const fetchClasses = async () => {
      const snapshot = await getDocs(collection(db, "classes"));
      setClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    if (classId) {
      const fetchSubjects = async () => {
        const q = query(collection(db, "subjects"), where("classId", "==", classId));
        const snapshot = await getDocs(q);
        setSubjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setSubjectId("");
      };
      fetchSubjects();
    } else {
      setSubjects([]);
    }
  }, [classId]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now(),
        text: "",
        type: "mcq",
        options: ["", "", "", ""], // A, B, C, D
        correctAnswer: "",
        marks: 1,
      },
    ]);
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const updateOption = (index, optionIndex, value) => {
    const updated = [...questions];
    updated[index].options[optionIndex] = value;
    setQuestions(updated);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!classId || !subjectId || questions.length === 0) return;
    const examData = {
      title,
      duration,
      classId,
      subjectId,
      questions,
      createdBy: currentUser.uid,
      createdAt: new Date(),
      startTime: new Date(),
      submissions: [],
    };
    await addDoc(collection(db, "exams"), examData);
    navigate("/dashboard");
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>Create Exam</Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Exam Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Duration (minutes)"
            type="number"
            value={duration}
            onChange={(e) => setDuration(parseInt(e.target.value))}
            margin="normal"
            required
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Class</InputLabel>
            <Select value={classId} onChange={(e) => setClassId(e.target.value)} required>
              {classes.map(cls => <MenuItem key={cls.id} value={cls.id}>{cls.name}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl fullWidth margin="normal">
            <InputLabel>Subject</InputLabel>
            <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required disabled={!classId}>
              {subjects.map(sub => <MenuItem key={sub.id} value={sub.id}>{sub.name}</MenuItem>)}
            </Select>
          </FormControl>
          <Divider sx={{ my: 3 }} />
          <Typography variant="h6" sx={{ mb: 2 }}>Questions & Marking Scheme</Typography>
          {questions.map((q, idx) => (
            <Card key={q.id} sx={{ mb: 2, position: "relative" }}>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Question Text"
                      value={q.text}
                      onChange={(e) => updateQuestion(idx, "text", e.target.value)}
                      multiline
                      rows={2}
                      required
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl fullWidth>
                      <InputLabel>Type</InputLabel>
                      <Select
                        value={q.type}
                        label="Type"
                        onChange={(e) => updateQuestion(idx, "type", e.target.value)}
                      >
                        <MenuItem value="mcq">MCQ</MenuItem>
                        <MenuItem value="subjective">Subjective</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Marks"
                      type="number"
                      value={q.marks}
                      onChange={(e) => updateQuestion(idx, "marks", parseInt(e.target.value))}
                      required
                    />
                  </Grid>
                  {q.type === "mcq" && (
                    <>
                      <Grid item xs={12}>
                        <Typography variant="subtitle2" gutterBottom>Options (A–D)</Typography>
                        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                          <TextField
                            label="A"
                            value={q.options[0]}
                            onChange={(e) => updateOption(idx, 0, e.target.value)}
                            sx={{ flex: 1 }}
                            required
                          />
                          <TextField
                            label="B"
                            value={q.options[1]}
                            onChange={(e) => updateOption(idx, 1, e.target.value)}
                            sx={{ flex: 1 }}
                            required
                          />
                          <TextField
                            label="C"
                            value={q.options[2]}
                            onChange={(e) => updateOption(idx, 2, e.target.value)}
                            sx={{ flex: 1 }}
                            required
                          />
                          <TextField
                            label="D"
                            value={q.options[3]}
                            onChange={(e) => updateOption(idx, 3, e.target.value)}
                            sx={{ flex: 1 }}
                            required
                          />
                        </Box>
                      </Grid>
                      <Grid item xs={12}>
                        <FormControl fullWidth>
                          <InputLabel>Correct Answer</InputLabel>
                          <Select
                            value={q.correctAnswer}
                            label="Correct Answer"
                            onChange={(e) => updateQuestion(idx, "correctAnswer", e.target.value)}
                            required
                          >
                            <MenuItem value="A">A</MenuItem>
                            <MenuItem value="B">B</MenuItem>
                            <MenuItem value="C">C</MenuItem>
                            <MenuItem value="D">D</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                    </>
                  )}
                </Grid>
                <IconButton
                  onClick={() => removeQuestion(idx)}
                  sx={{ position: "absolute", top: 8, right: 8 }}
                  color="error"
                >
                  <DeleteIcon />
                </IconButton>
              </CardContent>
            </Card>
          ))}
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={addQuestion}
            sx={{ mb: 3 }}
          >
            Add Question
          </Button>
          <Button type="submit" variant="contained" color="primary">
            Create Exam
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default CreateExam;