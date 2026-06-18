import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  MessageSquare,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Users,
  Mail,
} from 'lucide-react';
import { studentAPI, taskAPI } from '../services/api';
import { io } from 'socket.io-client';

const formatDate = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const isSameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const getDailyInstruction = () => localStorage.getItem('teacherDailyInstruction') || '';
const getConversation = (studentId) => {
  const saved = localStorage.getItem(`teacherConversation_${studentId}`);
  return saved ? JSON.parse(saved) : [];
};

const saveConversation = (studentId, messages) => {
  localStorage.setItem(`teacherConversation_${studentId}`, JSON.stringify(messages));
};

const parseFolderName = (description = '') => {
  const match = description.match(/Folder:\s*([^\n\r]+)/i);
  return match ? match[1].trim() : '';
};

export default function TeacherStudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messageText, setMessageText] = useState('');
  const [conversation, setConversation] = useState([]);
  const [dailyInstruction, setDailyInstruction] = useState('');

  useEffect(() => {
    if (!id) return;
    setDailyInstruction(getDailyInstruction());
    setConversation(getConversation(id));
    fetchStudentData();
    // setup socket for live conversation
    const socketUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
    const socket = io(socketUrl, { transports: ['websocket', 'polling'] });
    socket.on('connect', () => {
      socket.emit('join-room', `student_${id}`);
      socket.emit('join-room', 'teachers');
    });

    socket.on('receive-message', (message) => {
      // when teacher receives a message for this student, append
      if (!message) return;
      // message may include studentId when emitted via teachers room
      if (message.studentId && message.studentId !== id) return;
      const next = [...getConversation(id), message];
      setConversation(next);
      saveConversation(id, next);
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      const [studentRes, taskRes] = await Promise.all([
        studentAPI.getStudentById(id),
        taskAPI.getTeacherTasks({ studentId: id }),
      ]);
      setStudent(studentRes.data.student);
      setTasks(taskRes.data.tasks || []);
    } catch (error) {
      console.error('Failed to load student detail:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    const message = {
      id: Date.now().toString(),
      sender: 'teacher',
      text: messageText.trim(),
      createdAt: new Date().toISOString(),
    };
    // Optimistic update
    const next = [...conversation, message];
    setConversation(next);
    saveConversation(id, next);
    setMessageText('');

    // send via socket
    try {
      const socketUrl = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';
      const socket = io(socketUrl, { transports: ['websocket', 'polling'] });
      socket.emit('send-message', { studentId: id, sender: 'teacher', text: message.text, createdAt: message.createdAt });
      socket.disconnect();
    } catch (e) {
      console.error('Failed to send socket message', e.message);
    }
  };

  const attendanceDays = (() => {
    const today = new Date();
    const result = [];
    for (let i = 13; i >= 0; i -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const hasUpload = tasks.some((task) => {
        const taskDate = new Date(task.date);
        const sameDay = isSameDay(taskDate, date);
        const uploaded = (task.files?.length || 0) > 0 || (task.screenshots?.length || 0) > 0;
        return sameDay && uploaded;
      });
      result.push({ date, hasUpload });
    }
    return result;
  })();

  const tasksByDate = tasks.reduce((acc, task) => {
    const key = formatDate(task.date);
    acc[key] = acc[key] || [];
    acc[key].push(task);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Teacher view</p>
            <h1 className="text-3xl font-bold">Student detail</h1>
          </div>
        </div>

        {loading ? (
          <div className="card p-8 text-center">Loading student data…</div>
        ) : !student ? (
          <div className="card p-8 text-center">Student not found.</div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
            <div className="space-y-6">
              <div className="card p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{student.user?.fullName || 'Student'}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{student.email || ''}</p>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 dark:bg-blue-900/20 dark:text-blue-200">
                    <Users className="w-4 h-4" /> {student.rollNumber || 'No roll info'}
                  </div>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-900">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Branch</p>
                    <p className="mt-2 font-semibold text-gray-900 dark:text-gray-100">{student.branch || 'N/A'}</p>
                  </div>
                  <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-900">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Year</p>
                    <p className="mt-2 font-semibold text-gray-900 dark:text-gray-100">{student.year || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-300">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Daily instruction</h3>
                    <p className="text-gray-600 dark:text-gray-400">This message is sent from the teacher dashboard and appears in the student view.</p>
                  </div>
                </div>
                <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900">
                  {dailyInstruction ? (
                    <p className="whitespace-pre-line text-gray-800 dark:text-gray-100">{dailyInstruction}</p>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">No instruction set yet. Ask your teacher to add today’s message.</p>
                  )}
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-300">
                    <CalendarDays className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Attendance calendar</h3>
                    <p className="text-gray-600 dark:text-gray-400">Filled boxes show dates when the student submitted a task upload.</p>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {attendanceDays.map((entry) => (
                    <div key={entry.date.toISOString()} className="space-y-1 text-center">
                      <div
                        className={`mx-auto h-10 w-10 rounded-xl border transition-colors ${
                          entry.hasUpload ? 'bg-green-600 border-green-600' : 'bg-transparent border-gray-300 dark:border-gray-700'
                        }`}
                      />
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">{entry.date.getDate()}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300">
                    <ClipboardList className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Today's submitted tasks</h3>
                    <p className="text-gray-600 dark:text-gray-400">A date-wise view of the student’s folder uploads and daily work.</p>
                  </div>
                </div>
                {tasks.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">No tasks submitted yet by this student.</p>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(tasksByDate).map(([dateLabel, tasksForDate]) => (
                      <div key={dateLabel} className="rounded-3xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                        <div className="flex items-center justify-between gap-4 mb-3">
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{dateLabel}</p>
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/20 dark:text-blue-200">{tasksForDate.length} task{tasksForDate.length !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="space-y-3">
                          {tasksForDate.map((task) => (
                            <div key={task.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="font-semibold text-gray-900 dark:text-gray-100">{task.title}</p>
                                  {parseFolderName(task.description) && (
                                    <p className="text-sm text-blue-600 dark:text-blue-300">Folder: {parseFolderName(task.description)}</p>
                                  )}
                                  <p className="text-sm text-gray-500 dark:text-gray-400">{task.description}</p>
                                </div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">{new Date(task.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                              </div>
                              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                <div className="rounded-xl bg-white p-3 text-sm text-gray-600 dark:bg-gray-900 dark:text-gray-300">
                                  Files: {(task.files?.length || 0) + (task.screenshots?.length || 0)}
                                </div>
                                <div className="rounded-xl bg-white p-3 text-sm text-gray-600 dark:bg-gray-900 dark:text-gray-300">
                                  Status: {task.approvalStatus || 'pending'}
                                </div>
                              </div>
                              {task.files?.length > 0 && (
                                <div className="mt-3 rounded-2xl bg-white p-3 text-sm text-gray-700 dark:bg-gray-900 dark:text-gray-200">
                                  <p className="font-semibold mb-2">Uploaded files</p>
                                  <ul className="space-y-2">
                                    {task.files.map((file) => (
                                      <li key={file.filename} className="flex items-center justify-between gap-3">
                                        <span>{file.filename}</span>
                                        <a href={file.path} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline dark:text-blue-300">View</a>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="card p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-300">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Conversation</h3>
                    <p className="text-gray-600 dark:text-gray-400">Send a note to the student or review the conversation history.</p>
                  </div>
                </div>
                <div className="space-y-4 max-h-[420px] overflow-y-auto">
                  {conversation.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 p-6 text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
                      No messages yet. Send the first message to start a conversation.
                    </div>
                  ) : (
                    conversation.map((message) => (
                      <div
                        key={message.id}
                        className={`rounded-3xl p-4 ${
                          message.sender === 'teacher'
                            ? 'bg-blue-50 text-blue-900 dark:bg-blue-900/20 dark:text-blue-100'
                            : 'bg-gray-50 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                        }`}
                      >
                        <p className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{message.sender === 'teacher' ? 'Teacher' : 'Student'}</p>
                        <p className="mt-2 whitespace-pre-line text-sm">{message.text}</p>
                        <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{new Date(message.createdAt).toLocaleString()}</p>
                      </div>
                    ))
                  )}
                </div>
                <div className="mt-4 space-y-3">
                  <textarea
                    rows={4}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Write a message to this student..."
                    className="input-field w-full resize-none"
                  />
                  <button
                    type="button"
                    onClick={handleSendMessage}
                    className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                  >
                    Send message
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
