import { Op } from 'sequelize';
import Message from '../models/Message.js';
import User from '../models/User.js';

export const getMessageContacts = async (req, res) => {
  try {
    const userId = req.user.userId;

    const messages = await Message.findAll({
      where: {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
      },
      order: [['timestamp', 'DESC']],
      limit: 200,
    });

    const contactIds = new Set();
    messages.forEach((m) => {
      if (m.senderId !== userId) contactIds.add(m.senderId);
      if (m.receiverId !== userId) contactIds.add(m.receiverId);
    });

    const contacts = await User.findAll({
      where: { id: Array.from(contactIds) },
      attributes: ['id', 'fullName', 'email', 'avatar', 'role'],
    });

    res.json({ success: true, contacts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getConversation = async (req, res) => {
  try {
    const teacherId = req.user.userId;
    const studentUserId = req.params.studentUserId;

    const conversation = await Message.findAll({
      where: {
        [Op.or]: [
          { senderId: teacherId, receiverId: studentUserId },
          { senderId: studentUserId, receiverId: teacherId },
        ],
      },
      order: [['timestamp', 'ASC']],
    });

    res.json({ success: true, conversation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const senderId = req.user.userId;
    const { receiverId, message: text, fileUrl } = req.body;

    if (!receiverId) return res.status(400).json({ success: false, message: 'receiverId is required' });

    const msg = await Message.create({
      senderId,
      receiverId,
      message: text || null,
      fileUrl: fileUrl || null,
    });

    // Emit via Socket.IO if available
    try {
      const io = req.app?.locals?.io;
      if (io) {
        const room = `student_${receiverId}`;
        io.to(room).emit('receive-message', msg);
        io.to('teachers').emit('receive-message', { ...msg.get(), studentId: receiverId });
      }
    } catch (e) {
      // ignore socket errors
      console.error('Socket emit failed:', e.message);
    }

    res.json({ success: true, message: msg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export default {};
