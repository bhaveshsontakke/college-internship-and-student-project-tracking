import express from 'express';
import { getTeacherSummary, getProjectReviews, getInternshipMonitoring } from '../controllers/dashboardController.js';
import { isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/summary', isTeacher, getTeacherSummary);
router.get('/project-reviews', isTeacher, getProjectReviews);
router.get('/internships', isTeacher, getInternshipMonitoring);

export default router;
