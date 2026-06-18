import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import TeacherLoginPage from './pages/TeacherLoginPage';
import RegisterPage from './pages/RegisterPage';
import TeacherRegisterPage from './pages/TeacherRegisterPage';
import PrincipalRegisterPage from './pages/PrincipalRegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import PrincipalDashboard from './pages/PrincipalDashboard';

// Components
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  const { token, verify, user } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          await verify();
        } catch (error) {
          console.error('Auth verification failed:', error);
        }
      }
      setIsInitialized(true);
    };
    initAuth();
  }, [token, verify]);

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-dark">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/teacher" element={<TeacherLoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/register/teacher" element={<TeacherRegisterPage />} />
        <Route path="/register/principal" element={<PrincipalRegisterPage />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard/student"
          element={<ProtectedRoute role="student" component={<StudentDashboard />} />}
        />
        <Route
          path="/dashboard/teacher"
          element={<ProtectedRoute role="teacher" component={<TeacherDashboard />} />}
        />
        <Route
          path="/dashboard/principal"
          element={<ProtectedRoute role="principal" component={<PrincipalDashboard />} />}
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
