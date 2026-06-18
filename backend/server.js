import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import 'express-async-errors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.js';
import studentRoutes from './routes/students.js';
import projectRoutes from './routes/projects.js';
import taskRoutes from './routes/tasks.js';
import dashboardRoutes from './routes/dashboard.js';
import messageRoutes from './routes/messages.js';
import internshipRoutes from './routes/internships.js';
import notificationRoutes from './routes/notifications.js';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Static files for uploads
app.use('/uploads', express.static('uploads'));

// Connect to database
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log(`📱 New client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`📱 Client disconnected: ${socket.id}`);
  });

  socket.on('join-room', (room) => {
    socket.join(room);
    console.log(`📍 Client ${socket.id} joined room: ${room}`);
  });

  // Relay messages between teacher and student rooms
  socket.on('send-message', (payload) => {
    try {
      const { studentId, sender, text, createdAt } = payload;
      const room = `student_${studentId}`;
      const message = { id: Date.now().toString(), sender, text, createdAt: createdAt || new Date().toISOString() };
      // Emit to the student room and to 'teachers' so teachers viewing will receive it
      socket.to(room).emit('receive-message', message);
      socket.to('teachers').emit('receive-message', { ...message, studentId });
      // Also emit back to sender for acknowledgement
      socket.emit('message-sent', message);
    } catch (e) {
      console.error('send-message handler error:', e.message);
    }
  });
});

// Make io globally accessible
app.locals.io = io;

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
