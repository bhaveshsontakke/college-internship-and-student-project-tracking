import express from 'express';
import {
  createProject,
  getStudentProjects,
  getProjectById,
  updateProject,
  deleteProject,
  uploadProjectFiles,
  addProjectRemark,
  reviewProject,
} from '../controllers/projectController.js';
import { authMiddleware } from '../middleware/auth.js';
import { isStudent, isTeacher } from '../middleware/roleCheck.js';
import { upload } from '../utils/fileUpload.js';

const router = express.Router();

// Student routes
router.post('/', authMiddleware, isStudent, createProject);
router.get('/my-projects', authMiddleware, isStudent, getStudentProjects);
router.put('/:id', authMiddleware, isStudent, updateProject);
router.delete('/:id', authMiddleware, isStudent, deleteProject);
router.post('/:id/files', authMiddleware, isStudent, upload.array('files', 5), uploadProjectFiles);

// Common routes
router.get('/:id', authMiddleware, getProjectById);
router.post('/:id/remarks', authMiddleware, addProjectRemark);
router.post('/:id/review', authMiddleware, isTeacher, reviewProject);

export default router;
