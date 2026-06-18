import express from 'express';
import { register, login, verifyToken } from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';
import { upload } from '../utils/fileUpload.js';

const router = express.Router();

router.post('/register', upload.single('collegeIdProof'), register);
router.post('/login', login);
router.get('/verify', authMiddleware, verifyToken);

export default router;
