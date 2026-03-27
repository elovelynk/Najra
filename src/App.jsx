import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import { SnackbarProvider } from "notistack";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { theme } from "./theme";
import Navbar from "./components/Layout/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import ExamList from "./pages/Exams/ExamList";
import TakeExam from "./pages/Exams/TakeExam";
import ExamResult from "./pages/Exams/ExamResult";
import Users from "./pages/CMS/Users";
import Classes from "./pages/CMS/Classes";
import Subjects from "./pages/CMS/Subjects";
import Students from "./pages/CMS/Students";
import CreateExam from "./pages/CMS/CreateExam";
import Submissions from "./pages/CMS/Submissions";
import Profile from "./pages/Profile";

// RoleRouter must be inside AuthProvider to access userRole
const RoleRouter = () => {
  const { userRole, loading } = useAuth();
  if (loading) return null;
  if (userRole === "student") return <StudentDashboard />;
  if (userRole === "teacher" || userRole === "admin") return <TeacherDashboard />;
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <SnackbarProvider maxSnack={3}>
        <BrowserRouter>
          <AuthProvider>
            <Navbar />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<ProtectedRoute><RoleRouter /></ProtectedRoute>} />
              <Route path="/exams" element={<ProtectedRoute><ExamList /></ProtectedRoute>} />
              <Route path="/exam/:examId" element={<ProtectedRoute><TakeExam /></ProtectedRoute>} />
              <Route path="/exam/:examId/result" element={<ProtectedRoute><ExamResult /></ProtectedRoute>} />
              <Route path="/cms/users" element={<ProtectedRoute allowedRoles={["admin"]}><Users /></ProtectedRoute>} />
              <Route path="/cms/classes" element={<ProtectedRoute allowedRoles={["teacher", "admin"]}><Classes /></ProtectedRoute>} />
              <Route path="/cms/subjects" element={<ProtectedRoute allowedRoles={["teacher", "admin"]}><Subjects /></ProtectedRoute>} />
              <Route path="/cms/students" element={<ProtectedRoute allowedRoles={["teacher", "admin"]}><Students /></ProtectedRoute>} />
              <Route path="/cms/create-exam" element={<ProtectedRoute allowedRoles={["teacher", "admin"]}><CreateExam /></ProtectedRoute>} />
              <Route path="/cms/submissions" element={<ProtectedRoute allowedRoles={["teacher", "admin"]}><Submissions /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </SnackbarProvider>
    </ThemeProvider>
  );
}

export default App;