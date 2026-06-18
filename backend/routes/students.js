code controllers\studentController.jscode controllers\studentController.jsimport express from 'express';
import {
  getStudentProfile,
  updateStudentProfile,
  uploadResume,
  getStudentStats,
  getAllStudents,
  getStudentById,
  getPendingStudents,
  approveStudent,
  rejectStudent,
} from '../controllers/studentController.js';
import { authMiddleware } from '../middleware/auth.js';
import { isStudent, isTeacher } from '../middleware/roleCheck.js';
import { upload } from '../utils/fileUpload.js';

const router = express.Router();

// Student routes
router.get('/me', authMiddleware, isStudent, getStudentProfile);
router.put('/me', authMiddleware, isStudent, updateStudentProfile);
router.post('/me/resume', authMiddleware, isStudent, upload.single('resume'), uploadResume);
router.get('/me/stats', authMiddleware, isStudent, getStudentStats);

// Teacher/Admin routes
router.get('/', authMiddleware, isTeacher, getAllStudents);
router.get('/pending', authMiddleware, isTeacher, getPendingStudents);
router.get('/:id', authMiddleware, isTeacher, getStudentById);
router.post('/:id/approve', authMiddleware, isTeacher, approveStudent);
router.post('/:id/reject', authMiddleware, isTeacher, rejectStudent);

export default router;
