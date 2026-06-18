import express from 'express';
import { getTeacherNotifications, markNotificationRead } from '../controllers/notificationController.js';
import { isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', isTeacher, getTeacherNotifications);
router.patch('/:id/read', isTeacher, markNotificationRead);

export default router;
