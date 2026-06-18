import { useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Menu, X, TrendingUp, Users, CheckCircle, Calendar } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function PrincipalDashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Sample data for charts
  const performanceData = [
    { name: 'CSE', students: 120, completed: 95, pending: 25 },
    { name: 'ECE', students: 85, completed: 68, pending: 17 },
    { name: 'ME', students: 75, completed: 60, pending: 15 },
    { name: 'CE', students: 65, completed: 52, pending: 13 },
    { name: 'IT', students: 55, completed: 44, pending: 11 },
  ];

  const weeklyData = [
    { day: 'Mon', submissions: 34, approvals: 28 },
    { day: 'Tue', submissions: 42, approvals: 35 },
    { day: 'Wed', submissions: 38, approvals: 32 },
    { day: 'Thu', submissions: 45, approvals: 40 },
    { day: 'Fri', submissions: 52, approvals: 48 },
    { day: 'Sat', submissions: 28, approvals: 25 },
    { day: 'Sun', submissions: 15, approvals: 12 },
  ];

  const branchDistribution = [
    { name: 'CSE', value: 120, fill: '#3b82f6' },
    { name: 'ECE', value: 85, fill: '#8b5cf6' },
    { name: 'ME', value: 75, fill: '#ec4899' },
    { name: 'CE', value: 65, fill: '#f59e0b' },
    { name: 'IT', value: 55, fill: '#10b981' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <motion.aside
        className="w-64 bg-white dark:bg-gray-800 shadow-lg flex flex-col fixed h-screen md:relative transition-transform"
        animate={{ x: sidebarOpen ? 0 : -256 }}
      >
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">C</span>
            </div>
            <span className="font-bold hidden sm:inline">College Tracker</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {['Dashboard', 'Analytics', 'Reports', 'Students', 'Settings'].map((item) => (
            <button key={item} className="w-full text-left px-4 py-2 rounded-lg hover:bg-purple-50 dark:hover:bg-gray-700 transition-colors">
              {item}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t dark:border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1">
        {/* Top Bar */}
        <div className="bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center md:hidden">
          <span className="font-bold">Principal Dashboard</span>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
            {sidebarOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Content */}
        <main className="p-4 md:p-8">
          {/* Welcome */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold mb-2">Principal Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">System-wide analytics and reports</p>
          </motion.div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { title: 'Total Students', value: '500', icon: <Users className="w-8 h-8" />, color: 'bg-blue-500' },
              { title: 'Active Internships', value: '320', icon: <TrendingUp className="w-8 h-8" />, color: 'bg-purple-500' },
              { title: 'Projects Completed', value: '1,240', icon: <CheckCircle className="w-8 h-8" />, color: 'bg-green-500' },
              { title: 'Pending Reviews', value: '45', icon: <Calendar className="w-8 h-8" />, color: 'bg-orange-500' },
            ].map((kpi, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="card"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{kpi.title}</p>
                    <p className="text-3xl font-bold mt-2">{kpi.value}</p>
                  </div>
                  <div className={`${kpi.color} p-3 rounded-lg text-white`}>
                    {kpi.icon}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Department-wise Performance */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
              <h3 className="text-lg font-bold mb-4">Department-wise Performance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="completed" fill="#10b981" name="Completed" />
                  <Bar dataKey="pending" fill="#f59e0b" name="Pending" />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Branch Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="card"
            >
              <h3 className="text-lg font-bold mb-4">Student Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={branchDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {branchDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Weekly Activity */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <h3 className="text-lg font-bold mb-4">Weekly Activity</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="submissions" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="approvals" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Top Performers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="card"
            >
              <h3 className="text-lg font-bold mb-4">Top Performing Students</h3>
              <div className="space-y-3">
                {['Rahul Kumar - CSE', 'Priya Singh - ECE', 'Amit Patel - ME', 'Neha Gupta - IT', 'Rohan Sharma - CE'].map((name, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <span>{name}</span>
                    <span className="badge badge-success">{95 - i * 2}%</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="card"
            >
              <h3 className="text-lg font-bold mb-4">Recent Reports</h3>
              <div className="space-y-3">
                {['Weekly Performance Summary - Generated Today', 'Department Analytics - Oct 25', 'Student Progress Report - Oct 24', 'Internship Status Review - Oct 23', 'Semester Summary - Oct 22'].map((report, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <span className="text-sm">{report}</span>
                    <button className="text-blue-600 hover:underline text-xs">Download</button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
