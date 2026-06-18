import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { motion } from 'framer-motion';
import {
  LogOut,
  Menu,
  X,
  Search,
  User,
  MessageSquare,
  Users,
  Home,
  ClipboardCheck,
  CheckCircle2,
} from 'lucide-react';
import { studentAPI, taskAPI } from '../services/api';
import { io } from 'socket.io-client';

const isToday = (date) => {
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
};

const formatUpper = (value = '') => value.toUpperCase();

const formatDateKey = (value = '') => {
  const date = new Date(value);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

export default function TeacherDashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [students, setStudents] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dailyInstruction, setDailyInstruction] = useState('');
  const [instructionSaved, setInstructionSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    setDailyInstruction(localStorage.getItem('teacherDailyInstruction') || '');
  }, []);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
    const socket = io(socketUrl, { transports: ['websocket', 'polling'] });

    socket.on('connect', () => {
      socket.emit('join-room', 'teachers');
    });

    socket.on('new-pending-student', () => {
      // refresh pending students when new registration occurs
      fetchData();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [studentResponse, pendingResponse, taskResponse] = await Promise.all([
        studentAPI.getAllStudents({}),
        studentAPI.getPendingStudents(),
        taskAPI.getTeacherTasks({}),
      ]);
      setStudents(studentResponse.data.students || []);
      setPendingStudents(pendingResponse.data.students || []);
      setTasks(taskResponse.data.tasks || []);
    } catch (error) {
      console.error('Failed to fetch teacher dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStudentAction = async (studentId, action) => {
    try {
      if (action === 'approve') {
        await studentAPI.approveStudent(studentId);
      } else {
        await studentAPI.rejectStudent(studentId);
      }
      await fetchData();
      setToast({ message: `Student ${action}ed successfully`, type: 'success' });
    } catch (error) {
      console.error(`Student ${action} failed`, error);
      setToast({ message: `Failed to ${action} student`, type: 'error' });
    }
  };

  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSaveInstruction = () => {
    localStorage.setItem('teacherDailyInstruction', dailyInstruction);
    setInstructionSaved(true);
    window.setTimeout(() => setInstructionSaved(false), 2000);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const studentTasksById = students.reduce((acc, student) => {
    acc[student.id] = [];
    return acc;
  }, {});

  const studentById = students.reduce((acc, student) => {
    acc[student.id] = student;
    return acc;
  }, {});

  tasks.forEach((task) => {
    if (task.studentId && studentTasksById[task.studentId]) {
      studentTasksById[task.studentId].push(task);
    }
  });

  const filteredStudents = students.filter((student) => {
    const name = student.user?.fullName || '';
    return (
      student.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const studentsWithTodayUpload = students.filter((student) => {
    const studentTasks = studentTasksById[student.id] || [];
    return studentTasks.some((task) => isToday(new Date(task.date)));
  }).length;

  const studentsWithAnyUpload = students.filter((student) => {
    const studentTasks = studentTasksById[student.id] || [];
    return studentTasks.some(
      (task) => (task.files?.length || 0) > 0 || (task.screenshots?.length || 0) > 0
    );
  }).length;

  const tasksByDate = tasks.reduce((acc, task) => {
    const dateKey = formatDateKey(task.date);
    acc[dateKey] = acc[dateKey] || [];
    acc[dateKey].push(task);
    return acc;
  }, {});

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <motion.aside
        className="w-64 bg-white dark:bg-gray-800 shadow-lg flex flex-col fixed h-screen md:relative transition-transform"
        animate={{ x: sidebarOpen ? 0 : -256 }}
      >
        <div className="p-6 border-b dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gray-500 dark:text-gray-400">Teacher</p>
              <p className="text-lg font-semibold uppercase text-gray-900 dark:text-white">
                {formatUpper(user?.fullName || 'TEACHER')}
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { label: 'Dashboard', icon: <Home className="w-4 h-4" /> },
            { label: 'Students', icon: <Users className="w-4 h-4" /> },
            { label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
          ].map((item) => (
            <button
              key={item.label}
              className="w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="text-blue-600 dark:text-blue-300">{item.icon}</span>
              <span>{item.label}</span>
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
      <div className="flex-1 md:pl-64">
        {/* Top Bar */}
        <div className="bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center md:hidden">
          <span className="font-bold">Teacher Dashboard</span>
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
            <h1 className="text-3xl font-bold mb-2">Welcome, {user?.fullName || 'Teacher'}!</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Review student uploads, attendance, and messages from one place.
            </p>
          </motion.div>

          {/* Top Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card p-6"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Daily instruction</p>
                  <h2 className="text-2xl font-bold mt-1">Teacher message for students</h2>
                </div>
              </div>
              <div className="mt-6 space-y-4">
                <textarea
                  rows={4}
                  value={dailyInstruction}
                  onChange={(e) => setDailyInstruction(e.target.value)}
                  placeholder="Write the instruction for students today..."
                  className="input-field w-full resize-none"
                />
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={handleSaveInstruction}
                    className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                  >
                    Save instruction
                  </button>
                  {instructionSaved && <span className="text-sm text-green-600">Saved</span>}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.08 }}
              className="card p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Attendance Check</p>
                  <p className="text-3xl font-bold mt-2">{studentsWithTodayUpload}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              </div>
              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">Students who uploaded their daily task today.</p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6">
            {/* Student Table */}
            <div className="card p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold">Student Details</h2>
                  <p className="text-gray-600 dark:text-gray-400">Check uploads, attendance, and quick review status.</p>
                </div>
              </div>

              <div className="mb-4 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or roll number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>

              {loading ? (
                <div className="text-center py-8">Loading students...</div>
              ) : filteredStudents.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No students found</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr>
                        <th className="px-4 py-3 text-sm font-medium">Student</th>
                        <th className="px-4 py-3 text-sm font-medium">Roll No.</th>
                        <th className="px-4 py-3 text-sm font-medium">Branch</th>
                        <th className="px-4 py-3 text-sm font-medium">Today</th>
                        <th className="px-4 py-3 text-sm font-medium">Work Box</th>
                        <th className="px-4 py-3 text-sm font-medium">Account</th>
                        <th className="px-4 py-3 text-sm font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-gray-700">
                      {filteredStudents.map((student) => {
                        <div className="card p-6">
                          <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-900/20 dark:text-amber-300">
                              <ClipboardCheck className="w-6 h-6" />
                            </div>
                            <div>
                              <h2 className="text-xl font-bold">New Student Approvals</h2>
                              <p className="text-gray-600 dark:text-gray-400">Accept or reject newly signed-up student accounts before they can use the student dashboard.</p>
                            </div>
                          </div>

                          <div className="mt-6 space-y-4">
                            {pendingStudents.length === 0 ? (
                              <p className="text-sm text-gray-500 dark:text-gray-400">No pending student approvals at the moment.</p>
                            ) : (
                              pendingStudents.map((student) => (
                                <div key={student.id} className="rounded-3xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                                  <div className="flex items-center justify-between gap-4">
                                    <div>
                                      <p className="font-semibold text-gray-900 dark:text-gray-100">{student.user?.fullName || 'Pending Student'}</p>
                                      <p className="text-sm text-gray-500 dark:text-gray-400">{student.user?.email || ''} · {student.rollNumber}</p>
                                    </div>
                                    <div className="flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleStudentAction(student.id, 'reject')}
                                        className="rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900/30"
                                      >
                                        Reject
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleStudentAction(student.id, 'approve')}
                                        className="rounded-xl bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700 transition-colors"
                                      >
                                        Accept
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                        const studentTasks = studentTasksById[student.id] || [];
                        const hasTodayUpload = studentTasks.some((task) => isToday(new Date(task.date)));
                        const hasFileUpload = studentTasks.some(
                          (task) => (task.files?.length || 0) > 0 || (task.screenshots?.length || 0) > 0
                        );

                        return (
                          <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => navigate(`/dashboard/teacher/student/${student.id}`)}
                                className="flex items-center gap-3 text-left"
                              >
                                <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-200 flex items-center justify-center">
                                  <Users className="w-4 h-4" />
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900 dark:text-gray-100">{student.user?.fullName || 'Student'}</div>
                                  <div className="text-xs text-gray-500 dark:text-gray-400">{student.email || ''}</div>
                                </div>
                              </button>
                            </td>
                            <td className="px-4 py-3">{student.rollNumber || '—'}</td>
                            <td className="px-4 py-3">{student.branch || '—'}</td>
                            <td className="px-4 py-3">
                              {hasTodayUpload ? (
                                <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Done
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-2 rounded-full bg-black px-2 py-1 text-xs font-semibold text-white">
                                  Missing
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <div className={`w-5 h-5 rounded-sm border ${hasTodayUpload ? 'bg-transparent border-gray-300' : 'bg-black'}`} />
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${
                                student.approvalStatus === 'approved'
                                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                                  : student.approvalStatus === 'rejected'
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
                              }`}
                              >
                                {student.approvalStatus || 'pending'}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <Link
                                to={`/dashboard/teacher/student/${student.id}`}
                                className="inline-flex items-center gap-2 text-blue-600 hover:underline text-sm"
                              >
                                View
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Messages and quick review */}
            <div className="space-y-4">
              <div className="card p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Teacher Messages</h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      Use this section to track student notes, upload comments, and review requests.
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950/50">
                    <p className="text-sm font-semibold text-blue-700 dark:text-blue-200">Today's instruction is live</p>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{dailyInstruction ? 'Students can now view your daily task instructions from their dashboard.' : 'No daily instruction has been saved yet.'}</p>
                  </div>
                  <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Daily attendance snapshot</p>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{studentsWithTodayUpload} students submitted their daily task today.</p>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center dark:bg-indigo-900/20 dark:text-indigo-300">
                    <ClipboardCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Today's Task Uploads</h2>
                    <p className="text-gray-600 dark:text-gray-400">See the student folder submissions grouped by date.</p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {Object.keys(tasksByDate).length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400">No student uploads have been received yet.</p>
                  ) : (
                    Object.entries(tasksByDate).map(([dateLabel, tasksForDate]) => (
                      <div key={dateLabel} className="rounded-3xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
                        <div className="flex items-center justify-between gap-3 mb-3">
                          <p className="font-semibold text-gray-900 dark:text-gray-100">{dateLabel}</p>
                          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">{tasksForDate.length} items</span>
                        </div>
                        <div className="space-y-3">
                          {tasksForDate.map((task) => (
                            <div key={task.id} className="rounded-2xl bg-white p-3 dark:bg-gray-800">
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <p className="font-semibold text-gray-900 dark:text-gray-100">{task.title}</p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">{studentById[task.studentId]?.user?.fullName || 'Student task'}</p>
                                </div>
                                <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(task.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Status: {task.approvalStatus || 'pending'}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

