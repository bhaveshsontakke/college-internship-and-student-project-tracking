import express from 'express';
import {
  submitTask,
  getStudentTasks,
  getTaskById,
  updateTask,
  uploadTaskFiles,
  approveTask,
  rejectTask,
  getStudentTasksForTeacher,
} from '../controllers/taskController.js';
import { authMiddleware } from '../middleware/auth.js';
import { isStudent, isTeacher } from '../middleware/roleCheck.js';
import { upload } from '../utils/fileUpload.js';

const router = express.Router();

// Student routes
router.post('/', authMiddleware, isStudent, submitTask);
router.get('/my-tasks', authMiddleware, isStudent, getStudentTasks);
router.put('/:id', authMiddleware, isStudent, updateTask);
router.post('/:id/files', authMiddleware, isStudent, upload.array('files', 5), uploadTaskFiles);

// Teacher routes
router.get('/teacher/tasks', authMiddleware, isTeacher, getStudentTasksForTeacher);
router.post('/:id/approve', authMiddleware, isTeacher, approveTask);
router.post('/:id/reject', authMiddleware, isTeacher, rejectTask);

// Common route
router.get('/:id', authMiddleware, getTaskById);

export default router;
