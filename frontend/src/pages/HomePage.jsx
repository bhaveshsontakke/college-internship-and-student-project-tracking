import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import {
  Zap,
  Users,
  BarChart3,
  FileCheck,
  Shield,
  Smartphone,
  Moon,
  Sun,
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function HomePage() {
  const { user } = useAuthStore();
  const [isDark, setIsDark] = useState(false);
  const [showLoginMenu, setShowLoginMenu] = useState(false);
  const [showRoleOptions, setShowRoleOptions] = useState(false);

  const dashboardLink = user
    ? user.role === 'student'
      ? '/dashboard/student'
      : user.role === 'teacher'
      ? '/dashboard/teacher'
      : '/dashboard/principal'
    : null;

  const features = [
    {
      icon: <FileCheck className="w-8 h-8" />,
      title: 'Project Tracking',
      desc: 'Upload and manage internship projects with real-time progress updates',
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Daily Tasks',
      desc: 'Submit daily progress reports with screenshots and blockers',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Collaboration',
      desc: 'Connect with teachers and peers for feedback and guidance',
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: 'Analytics',
      desc: 'Track performance metrics and generate detailed reports',
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Secure',
      desc: 'Enterprise-grade security with role-based access control',
    },
    {
      icon: <Smartphone className="w-8 h-8" />,
      title: 'Mobile Ready',
      desc: 'Access your dashboard from any device, anytime',
    },
  ];

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-colors">
        {/* Navbar */}
        <nav className="sticky top-0 z-50 bg-white dark:bg-gray-800 shadow-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <span className="font-bold text-xl hidden sm:inline">College Tracker</span>
            </div>

            <div className="flex items-center gap-4 relative">
              <button
                onClick={() => setIsDark(!isDark)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {user ? (
                <Link to={dashboardLink} className="btn-primary">
                  Dashboard
                </Link>
              ) : (
                <>
                  <div className="relative">
                    <button
                      onClick={() => setShowLoginMenu((prev) => !prev)}
                      className="btn-secondary flex items-center gap-2"
                      type="button"
                    >
                      Login
                    </button>
                    {showLoginMenu && (
                      <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden z-50">
                        <Link
                          to="/login?role=student"
                          className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                          onClick={() => setShowLoginMenu(false)}
                        >
                          Student Login
                        </Link>
                        <Link
                          to="/login/teacher"
                          className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                          onClick={() => setShowLoginMenu(false)}
                        >
                          Teacher Login
                        </Link>
                        <Link
                          to="/login?role=principal"
                          className="block px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                          onClick={() => setShowLoginMenu(false)}
                        >
                          Principal Login
                        </Link>
                      </div>
                    )}
                  </div>
                  <Link to="/register" className="btn-primary">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              College Internship &{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Project Tracker
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
              Centralized platform for students to showcase their internships and projects, while
              teachers and principals monitor progress with powerful analytics.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              {user ? (
                <Link to={dashboardLink} className="btn-primary text-lg px-8 py-3">
                  Go to Dashboard
                </Link>
              ) : (
                <button
                  onClick={() => setShowRoleOptions((prev) => !prev)}
                  className="btn-primary text-lg px-8 py-3"
                  type="button"
                >
                  Get Started
                </button>
              )}
            </div>

            {!user && showRoleOptions && (
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <Link
                  to="/login?role=student"
                  className="card border border-blue-200 bg-white dark:bg-gray-900 hover:border-blue-500 transition-colors p-6 text-center"
                  onClick={() => setShowRoleOptions(false)}
                >
                  <h3 className="text-xl font-bold mb-2">Student</h3>
                  <p className="text-gray-600 dark:text-gray-400">Login if you already have an internship account.</p>
                </Link>
                <Link
                  to="/login?role=teacher"
                  className="card border border-blue-200 bg-white dark:bg-gray-900 hover:border-blue-500 transition-colors p-6 text-center"
                  onClick={() => setShowRoleOptions(false)}
                >
                  <h3 className="text-xl font-bold mb-2">Teacher</h3>
                  <p className="text-gray-600 dark:text-gray-400">Login to manage student projects and daily tasks.</p>
                </Link>
                <Link
                  to="/login?role=principal"
                  className="card border border-blue-200 bg-white dark:bg-gray-900 hover:border-blue-500 transition-colors p-6 text-center"
                  onClick={() => setShowRoleOptions(false)}
                >
                  <h3 className="text-xl font-bold mb-2">Principal</h3>
                  <p className="text-gray-600 dark:text-gray-400">Login to monitor institution progress and approvals.</p>
                </Link>
              </div>
            )}
          </motion.div>

          {/* Hero Image/Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-12 rounded-xl overflow-hidden shadow-2xl"
          >
            <div className="bg-gradient-to-br from-blue-400 to-purple-600 h-64 flex items-center justify-center">
              <div className="text-center text-white">
                <BarChart3 className="w-24 h-24 mx-auto mb-4 opacity-50" />
                <p className="text-xl font-semibold opacity-75">Dashboard Preview Coming Soon</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="bg-gray-50 dark:bg-gray-800 py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Powerful Features</h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Everything you need to manage internships and projects effectively
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="card"
                >
                  <div className="text-blue-600 dark:text-blue-400 mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { number: '500+', label: 'Active Students' },
              { number: '150+', label: 'Faculty Members' },
              { number: '1000+', label: 'Projects Tracked' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {stat.number}
                </div>
                <p className="text-gray-600 dark:text-gray-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-r from-blue-600 to-purple-600 py-16">
          <div className="max-w-4xl mx-auto text-center text-white px-4">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-lg mb-8 opacity-90">
              Join thousands of students and teachers already using College Tracker
            </p>
            {!user && (
              <Link to="/register" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition-colors">
                Sign Up Now
              </Link>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-gray-300 py-8">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p>&copy; 2024 College Internship Tracker. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
