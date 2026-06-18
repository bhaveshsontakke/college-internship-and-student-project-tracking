import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'student',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();

  useEffect(() => {
    const queryRole = new URLSearchParams(location.search).get('role');
    if (queryRole === 'student' || queryRole === 'teacher' || queryRole === 'principal') {
      setFormData((prev) => ({ ...prev, role: queryRole }));
    }
  }, [location.search]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(formData.email, formData.password, formData.role);

      const dashboardPath =
        formData.role === 'student'
          ? '/dashboard/student'
          : formData.role === 'teacher'
          ? '/dashboard/teacher'
          : '/dashboard/principal';

      navigate(dashboardPath);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="card shadow-xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-2xl">C</span>
            </div>
            <h1 className="text-3xl font-bold">Welcome Back</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Login as {formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="input-field"
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="principal">Principal</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="input-field"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 space-y-3">
            <p className="text-center text-gray-600 dark:text-gray-400">
              Don't have an account as {formData.role}?{' '}
              <Link
                to={
                  formData.role === 'student'
                    ? '/register'
                    : formData.role === 'teacher'
                    ? '/register/teacher'
                    : '/register/principal'
                }
                className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                Register here
              </Link>
            </p>
            {formData.role !== 'student' && (
              <p className="text-center text-gray-600 dark:text-gray-400">
                Need a student account?{' '}
                <Link to="/register" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                  Register as student
                </Link>
              </p>
            )}
            {formData.role !== 'teacher' && (
              <p className="text-center text-gray-600 dark:text-gray-400">
                Need a teacher account?{' '}
                <Link to="/register/teacher" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                  Register as teacher
                </Link>
              </p>
            )}
            {formData.role !== 'principal' && (
              <p className="text-center text-gray-600 dark:text-gray-400">
                Need a principal account?{' '}
                <Link to="/register/principal" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                  Register as principal
                </Link>
              </p>
            )}
          </div>

          <div className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
            <p>Demo Credentials:</p>
            <p>Email: student@example.com</p>
            <p>Password: password123</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
