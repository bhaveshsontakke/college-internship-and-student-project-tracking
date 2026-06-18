import express from 'express';
import { getInternships } from '../controllers/internshipController.js';
import { isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', isTeacher, getInternships);

export default router;
