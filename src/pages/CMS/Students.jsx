import { useState, useEffect } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase/config";
import { Container, Paper, Typography, List, ListItem, ListItemText, FormControl, InputLabel, Select, MenuItem, Box } from "@mui/material";

export const Students = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchStudents();
    } else {
      setStudents([]);
    }
  }, [selectedClass]);

  const fetchClasses = async () => {
    const snapshot = await getDocs(collection(db, "classes"));
    setClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchStudents = async () => {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("role", "==", "student"), where("className", "==", selectedClass));
    const snapshot = await getDocs(q);
    setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h5" gutterBottom>Students by Class</Typography>
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Select Class</InputLabel>
          <Select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
            {classes.map(cls => <MenuItem key={cls.id} value={cls.id}>{cls.name}</MenuItem>)}
          </Select>
        </FormControl>
        {selectedClass && (
          <List>
            {students.length === 0 ? (
              <Typography>No students in this class.</Typography>
            ) : (
              students.map(student => (
                <ListItem key={student.id}>
                  <ListItemText primary={student.email} />
                </ListItem>
              ))
            )}
          </List>
        )}
      </Paper>
    </Container>
  );
};
export default Students;