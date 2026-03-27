import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import {
  Container, TextField, Button, Typography, Box, Alert, MenuItem, FormControl, InputLabel, Select, CircularProgress
} from "@mui/material";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [className, setClassName] = useState("");
  const [classes, setClasses] = useState([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [error, setError] = useState("");
  const { signup } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (role === "student") {
      const fetchClasses = async () => {
        setLoadingClasses(true);
        const snapshot = await getDocs(collection(db, "classes"));
        const classList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setClasses(classList);
        setLoadingClasses(false);
      };
      fetchClasses();
    }
  }, [role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const extraData = role === "student" ? { className } : {};
      await signup(email, password, role, extraData);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Typography variant="h4" gutterBottom>Register for EduVault</Typography>
        {error && <Alert severity="error" sx={{ width: "100%", mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} sx={{ width: "100%" }}>
          <TextField
            margin="normal"
            required
            fullWidth
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Role</InputLabel>
            <Select value={role} label="Role" onChange={(e) => setRole(e.target.value)}>
              <MenuItem value="student">Student</MenuItem>
              <MenuItem value="teacher">Teacher</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
          </FormControl>
          {role === "student" && (
            <FormControl fullWidth margin="normal">
              <InputLabel>Class</InputLabel>
              <Select value={className} label="Class" onChange={(e) => setClassName(e.target.value)} required>
                {loadingClasses ? (
                  <MenuItem disabled>Loading classes...</MenuItem>
                ) : (
                  classes.map(cls => (
                    <MenuItem key={cls.id} value={cls.id}>{cls.name}</MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
          )}
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>
            Register
          </Button>
          <Typography variant="body2" align="center">
            Already have an account? <Link to="/login">Login</Link>
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default Register;