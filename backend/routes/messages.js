import express from 'express';
import { getMessageContacts, getConversation, sendMessage } from '../controllers/messageController.js';
import { isTeacher } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/contacts', isTeacher, getMessageContacts);
router.get('/conversation/:studentUserId', isTeacher, getConversation);
router.post('/send', isTeacher, sendMessage);

export default router;
