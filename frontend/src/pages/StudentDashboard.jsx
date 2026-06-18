import { useState, useEffect } from 'react';
import { useAuthStore as useAuth } from '../stores/authStore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Menu, X, Plus, Clock, CheckCircle, AlertCircle, User, Bell, MessageSquare, ListChecks, FolderPlus, Image as ImageIcon, Link2, Video, FileText } from 'lucide-react';
import { studentAPI, taskAPI } from '../services/api';
import { io } from 'socket.io-client';

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dailyInstruction, setDailyInstruction] = useState('');
  const [conversation, setConversation] = useState([]);
  const [messageText, setMessageText] = useState('');
  const authStore = useAuth();
  const studentId = authStore.student?.id;
  const [tasks, setTasks] = useState([]);
  const [taskPanelOpen, setTaskPanelOpen] = useState(false);
  const [folders, setFolders] = useState([]);
  const [newFolderName, setNewFolderName] = useState('');
  const [activeFolderId, setActiveFolderId] = useState(null);
  const [newWorkType, setNewWorkType] = useState('link');
  const [newWorkTitle, setNewWorkTitle] = useState('');
  const [newWorkValue, setNewWorkValue] = useState('');
  const [newWorkFile, setNewWorkFile] = useState(null);

  const formatName = (name = '') =>
    name
      .split(' ')
      .filter(Boolean)
      .map((word) => word[0]?.toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

  const formatTaskDate = (value = '') =>
    new Date(value).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

  useEffect(() => {
    fetchStats();
    fetchMyTasks();
    setDailyInstruction(localStorage.getItem('teacherDailyInstruction') || '');
    if (studentId) {
      const saved = localStorage.getItem(`studentConversation_${studentId}`);
      setConversation(saved ? JSON.parse(saved) : []);
      const socketUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
      const socket = io(socketUrl, { transports: ['websocket', 'polling'] });
      socket.on('connect', () => {
        socket.emit('join-room', `student_${studentId}`);
      });
      socket.on('receive-message', (message) => {
        if (!message) return;
        // if teacher emitted via teachers room, message may include studentId
        if (message.studentId && message.studentId !== studentId) return;
        const next = [...(JSON.parse(localStorage.getItem(`studentConversation_${studentId}`) || '[]')), message];
        setConversation(next);
        localStorage.setItem(`studentConversation_${studentId}`, JSON.stringify(next));
      });
      return () => socket.disconnect();
    }
  }, []);

  const fetchStats = async () => {
    try {
      const response = await studentAPI.getStats();
      setStats(response.data.stats);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyTasks = async () => {
    try {
      const response = await taskAPI.getMyTasks();
      setTasks(response.data.tasks || []);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAddFolder = () => {
    if (!newFolderName.trim()) return;
    const newFolder = {
      id: Date.now().toString(),
      name: newFolderName.trim(),
      items: [],
    };
    setFolders((prev) => [...prev, newFolder]);
    setActiveFolderId(newFolder.id);
    setNewFolderName('');
  };

  const handleAddWork = async () => {
    if (!activeFolderId || !newWorkTitle.trim()) return;
    const activeFolder = folders.find((folder) => folder.id === activeFolderId);
    if (!activeFolder) return;

    const description = `Folder: ${activeFolder.name}\nType: ${newWorkType}${newWorkType === 'link' ? `\nLink: ${newWorkValue.trim()}` : `\nFile: ${newWorkFile?.name || ''}`}`;

    try {
      const response = await taskAPI.submit({
        title: newWorkTitle.trim(),
        description,
        completion: 0,
        workingHours: 0,
        blockers: '',
        issues: [],
        date: new Date().toISOString(),
      });

      const createdTask = response.data.task;
      if (newWorkFile && createdTask?.id) {
        await taskAPI.uploadFiles(createdTask.id, [newWorkFile]);
      }

      await fetchMyTasks();
      const workItem = {
        id: createdTask.id,
        type: newWorkType,
        title: newWorkTitle.trim(),
        value: newWorkType === 'link' ? newWorkValue.trim() : newWorkFile?.name || '',
        file: newWorkFile,
      };

      setFolders((prev) =>
        prev.map((folder) =>
          folder.id === activeFolderId
            ? { ...folder, items: [...folder.items, workItem] }
            : folder
        )
      );

      setNewWorkTitle('');
      setNewWorkValue('');
      setNewWorkFile(null);
    } catch (error) {
      console.error('Failed to submit work:', error);
    }
  };

  const handleFileChange = (event) => {
    setNewWorkFile(event.target.files?.[0] || null);
  };

  const tasksByDate = tasks.reduce((acc, task) => {
    const dateKey = formatTaskDate(task.date);
    acc[dateKey] = acc[dateKey] || [];
    acc[dateKey].push(task);
    return acc;
  }, {});

  const dailyReportData = [18, 34, 28, 46, 53, 47, 62];

  const quickActions = [
    { icon: <Plus className="w-5 h-5" />, label: 'New Project', action: () => {} },
    { icon: <Clock className="w-5 h-5" />, label: 'Daily Task', action: () => {} },
    { icon: <AlertCircle className="w-5 h-5" />, label: 'Resume', action: () => {} },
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
            <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Profile</p>
              <p className="font-semibold text-lg text-gray-900 dark:text-white">{formatName(user?.fullName) || 'Student'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { label: 'Tasks', icon: <ListChecks className="w-4 h-4" /> },
            { label: 'Profile', icon: <User className="w-4 h-4" /> },
            { label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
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

      </motion.aside>

      {/* Main Content */}
      <div className="flex-1">
        {/* Top Bar */}
        <div className="bg-white dark:bg-gray-800 shadow-sm p-4 flex flex-col gap-3 md:flex-row md:justify-between md:items-center">
          <div className="flex items-center justify-between md:justify-start gap-3">
            <span className="font-bold text-lg">Student Dashboard</span>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-md bg-gray-100 dark:bg-gray-700 md:hidden">
              {sidebarOpen ? <X /> : <Menu />}
            </button>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 self-start md:self-auto px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-300 dark:bg-red-900/10 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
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
            <h1 className="text-3xl font-bold mb-2">Welcome back, {formatName(user?.fullName)}!</h1>
            <p className="text-gray-600 dark:text-gray-400">Here's what's happening with your internship today</p>
          </motion.div>

          <div className="card mb-8 p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Today's Instruction</h2>
                <p className="text-gray-600 dark:text-gray-400">This is your teacher’s daily message for the tasks and work you should complete today.</p>
              </div>
            </div>
            <div className="mt-4 rounded-3xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
              {dailyInstruction ? (
                <p className="whitespace-pre-line">{dailyInstruction}</p>
              ) : (
                <p>No instruction has been set for today yet.</p>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {[
                {
                  title: "Today's Tasks",
                  value: stats?.todayTasks ?? stats?.todaysTasks ?? 0,
                  icon: '🗓️',
                  onClick: () => setTaskPanelOpen((prev) => !prev),
                },
                { title: 'Completed', value: stats?.completedProjects, icon: '✅' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`card ${stat.onClick ? 'cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-700' : ''}`}
                  onClick={stat.onClick}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{stat.title}</p>
                      <p className="text-3xl font-bold mt-1">{stat.value}</p>
                    </div>
                    <span className="text-2xl">{stat.icon}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Task Folder Panel */}
          {taskPanelOpen && (
            <div className="card mb-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold">Today's Task Workspace</h2>
                  <p className="text-gray-600 dark:text-gray-400">Create folders and add your work by link, PDF, JPG, image, or video.</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                  <input
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="New folder name"
                    className="input-field w-full"
                  />
                  <button
                    onClick={handleAddFolder}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <FolderPlus className="w-4 h-4" />
                    Add Folder
                  </button>
                </div>
              </div>

              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <div className="space-y-4">
                  {folders.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-300 dark:border-gray-700 p-6 text-center text-gray-500 dark:text-gray-400">
                      Create a folder to start adding your work.
                    </div>
                  ) : (
                    folders.map((folder) => (
                      <button
                        key={folder.id}
                        onClick={() => {
                          setActiveFolderId(folder.id);
                          setTaskPanelOpen(true);
                        }}
                        className={`w-full text-left rounded-xl border px-4 py-4 transition-colors ${
                          folder.id === activeFolderId
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40'
                            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">{folder.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{folder.items.length} work item{folder.items.length !== 1 ? 's' : ''}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveFolderId(folder.id);
                                setTaskPanelOpen(true);
                              }}
                              className="rounded-full border border-blue-500 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-600 dark:bg-blue-900/30 dark:text-blue-200"
                            >
                              Upload
                            </button>
                            <span className="text-blue-600 dark:text-blue-300">{folder.id === activeFolderId ? 'Selected' : 'Open'}</span>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-5">
                    <h3 className="text-lg font-semibold mb-3">Add work to folder</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Folder</label>
                        <select
                          value={activeFolderId || ''}
                          onChange={(e) => setActiveFolderId(e.target.value)}
                          className="input-field w-full"
                        >
                          <option value="">Select folder</option>
                          {folders.map((folder) => (
                            <option key={folder.id} value={folder.id}>{folder.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Work title</label>
                        <input
                          value={newWorkTitle}
                          onChange={(e) => setNewWorkTitle(e.target.value)}
                          placeholder="Example: Research link, image notes"
                          className="input-field w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                        <select
                          value={newWorkType}
                          onChange={(e) => setNewWorkType(e.target.value)}
                          className="input-field w-full"
                        >
                          <option value="link">Link</option>
                          <option value="pdf">PDF</option>
                          <option value="jpg">JPG</option>
                          <option value="image">Image</option>
                          <option value="video">Video</option>
                        </select>
                      </div>
                      {newWorkType === 'link' ? (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Link</label>
                          <input
                            value={newWorkValue}
                            onChange={(e) => setNewWorkValue(e.target.value)}
                            placeholder="Paste the URL here"
                            className="input-field w-full"
                          />
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Upload {newWorkType.toUpperCase()}</label>
                          <input
                            type="file"
                            accept={
                              newWorkType === 'image'
                                ? 'image/*'
                                : newWorkType === 'jpg'
                                ? 'image/jpeg'
                                : newWorkType === 'pdf'
                                ? 'application/pdf'
                                : 'video/*'
                            }
                            onChange={handleFileChange}
                            className="w-full text-sm text-gray-700"
                          />
                        </div>
                      )}
                      <button
                        onClick={handleAddWork}
                        disabled={!activeFolderId}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span>Add Work</span>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 space-y-4">
                    <h3 className="text-lg font-semibold">Folder contents</h3>
                    {activeFolderId ? (
                      (() => {
                        const folder = folders.find((item) => item.id === activeFolderId);
                        return folder && folder.items.length > 0 ? (
                          <div className="space-y-3">
                            {folder.items.map((item) => (
                              <div key={item.id} className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                                <div className="flex items-center justify-between gap-2">
                                  <div>
                                    <p className="font-semibold">{item.title}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.type}</p>
                                  </div>
                                  <div className="text-blue-600 dark:text-blue-300">
                                    {item.type === 'link' ? <Link2 className="w-4 h-4" /> : item.type === 'pdf' ? <FileText className="w-4 h-4" /> : item.type === 'jpg' ? <ImageIcon className="w-4 h-4" /> : item.type === 'image' ? <ImageIcon className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                                  </div>
                                </div>
                                {item.type === 'link' ? (
                                  <a href={item.value} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-300 text-sm break-all">
                                    {item.value}
                                  </a>
                                ) : (
                                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.value}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 dark:text-gray-400">No work added yet for this folder.</p>
                        );
                      })()
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">Select a folder to view its contents.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="card mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">Submitted Work</h2>
                <p className="text-gray-600 dark:text-gray-400">All uploaded tasks are saved and visible to your teacher.</p>
              </div>
            </div>
            {tasks.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
                No submitted work yet. Add a task above to upload your work.
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(tasksByDate).map(([dateLabel, tasksForDate]) => (
                  <div key={dateLabel} className="rounded-3xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">{dateLabel}</p>
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/20 dark:text-blue-200">
                        {tasksForDate.length} item{tasksForDate.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {tasksForDate.map((task) => (
                        <div key={task.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-gray-100">{task.title}</p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">{task.description}</p>
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(task.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600 dark:text-gray-400">
                            <span className="rounded-full bg-white px-2 py-1 dark:bg-gray-800">Status: {task.approvalStatus || 'pending'}</span>
                            <span className="rounded-full bg-white px-2 py-1 dark:bg-gray-800">Files: {(task.files?.length || 0) + (task.screenshots?.length || 0)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Conversation panel */}
          <div className="card mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-300">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Conversation with Teacher</h2>
                <p className="text-gray-600 dark:text-gray-400">Chat with your teacher. Messages are real-time.</p>
              </div>
            </div>
            <div className="space-y-4 max-h-[320px] overflow-y-auto">
              {conversation.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-6 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">No messages yet</div>
              ) : (
                conversation.map((message) => (
                  <div key={message.id} className={`rounded-3xl p-4 ${message.sender === 'teacher' ? 'bg-blue-50 text-blue-900 dark:bg-blue-900/20 dark:text-blue-100' : 'bg-gray-50 text-gray-900 dark:bg-gray-800 dark:text-gray-100'}`}>
                    <p className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{message.sender === 'teacher' ? 'Teacher' : 'You'}</p>
                    <p className="mt-2 whitespace-pre-line text-sm">{message.text}</p>
                    <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{new Date(message.createdAt).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 space-y-3">
              <textarea rows={3} value={messageText} onChange={(e) => setMessageText(e.target.value)} placeholder="Write a message to your teacher..." className="input-field w-full resize-none" />
              <button type="button" onClick={async () => {
                if (!messageText.trim() || !studentId) return;
                const message = { id: Date.now().toString(), sender: 'student', text: messageText.trim(), createdAt: new Date().toISOString() };
                const next = [...conversation, message];
                setConversation(next);
                localStorage.setItem(`studentConversation_${studentId}`, JSON.stringify(next));
                setMessageText('');
                try {
                  const socketUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
                  const socket = io(socketUrl, { transports: ['websocket', 'polling'] });
                  socket.emit('send-message', { studentId, sender: 'student', text: message.text, createdAt: message.createdAt });
                  socket.disconnect();
                } catch (e) {
                  console.error('Failed to send message', e.message);
                }
              }} className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors">Send</button>
            </div>
          </div>


          {/* Recent Activity */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-start gap-4 pb-4 border-b dark:border-gray-700 last:border-0">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-medium">Project task completed</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">2 hours ago</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
