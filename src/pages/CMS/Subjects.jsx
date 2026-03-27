import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebase/config";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [selectedClassId, setSelectedClassId] = useState("");

  useEffect(() => {
    fetchClasses();
    fetchSubjects();
  }, []);

  const fetchClasses = async () => {
    const snapshot = await getDocs(collection(db, "classes"));
    setClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchSubjects = async () => {
    const snapshot = await getDocs(collection(db, "subjects"));
    setSubjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const addSubject = async () => {
    if (newSubjectName.trim() && selectedClassId) {
      await addDoc(collection(db, "subjects"), { name: newSubjectName, classId: selectedClassId });
      setNewSubjectName("");
      fetchSubjects();
    }
  };

  const deleteSubject = async (id) => {
    await deleteDoc(doc(db, "subjects", id));
    fetchSubjects();
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h5" gutterBottom>Manage Subjects</Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Class</InputLabel>
            <Select value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)}>
              {classes.map(cls => <MenuItem key={cls.id} value={cls.id}>{cls.name}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField
            label="Subject Name"
            value={newSubjectName}
            onChange={(e) => setNewSubjectName(e.target.value)}
            fullWidth
          />
          <Button variant="contained" onClick={addSubject}>Add Subject</Button>
        </Box>
        <List>
          {subjects.map(sub => (
            <ListItem key={sub.id} secondaryAction={
              <IconButton edge="end" onClick={() => deleteSubject(sub.id)}>
                <DeleteIcon />
              </IconButton>
            }>
              <ListItemText primary={`${sub.name} (${classes.find(c => c.id === sub.classId)?.name || 'Unknown Class'})`} />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Container>
  );
};

export default Subjects;