import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { Container, Paper, Typography, TextField, Button, List, ListItem, ListItemText, IconButton, Box } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [newClassName, setNewClassName] = useState("");

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    const snapshot = await getDocs(collection(db, "classes"));
    setClasses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const addClass = async () => {
    if (newClassName.trim()) {
      await addDoc(collection(db, "classes"), { name: newClassName });
      setNewClassName("");
      fetchClasses();
    }
  };

  const deleteClass = async (id) => {
    await deleteDoc(doc(db, "classes", id));
    fetchClasses();
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper sx={{ p: 2 }}>
        <Typography variant="h5" gutterBottom>Manage Classes</Typography>
        <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
          <TextField
            label="Class Name"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            fullWidth
          />
          <Button variant="contained" onClick={addClass}>Add</Button>
        </Box>
        <List>
          {classes.map(cls => (
            <ListItem key={cls.id} secondaryAction={
              <IconButton edge="end" onClick={() => deleteClass(cls.id)}>
                <DeleteIcon />
              </IconButton>
            }>
              <ListItemText primary={cls.name} />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Container>
  );
};

export default Classes;