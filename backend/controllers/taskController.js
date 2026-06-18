import Task from '../models/Task.js';
import Student from '../models/Student.js';
import User from '../models/User.js';
import { Op } from 'sequelize';

export const submitTask = async (req, res) => {
  try {
    const { title, description, completion, workingHours, blockers, issues, date } = req.body;

    const student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const task = await Task.create({
      studentId: student.id,
      title,
      description,
      completion: completion || 0,
      workingHours: workingHours || 0,
      blockers,
      issues: issues || [],
      date: date || new Date(new Date().setHours(0, 0, 0, 0)),
      files: [],
      screenshots: [],
    });

    res.status(201).json({
      success: true,
      message: 'Task submitted successfully',
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getStudentTasks = async (req, res) => {
  try {
    const { status, from, to } = req.query;

    const student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    let where = { studentId: student.id };
    if (status) where.status = status;
    if (from || to) {
      where.date = {};
      if (from) where.date[Op.gte] = new Date(from);
      if (to) where.date[Op.lte] = new Date(to);
    }

    const tasks = await Task.findAll({ where, order: [['date', 'DESC']] });

    res.json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check authorization
    const student = await Student.findOne({ where: { userId: req.user.userId } });
    if (req.user.role === 'student' && task.studentId !== student.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this task',
      });
    }

    res.json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { title, description, completion, workingHours, blockers, issues, status } = req.body;

    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const student = await Student.findOne({ where: { userId: req.user.userId } });
    if (task.studentId !== student.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this task',
      });
    }

    if (title) task.title = title;
    if (description) task.description = description;
    if (completion !== undefined) task.completion = completion;
    if (workingHours !== undefined) task.workingHours = workingHours;
    if (blockers) task.blockers = blockers;
    if (issues) task.issues = issues;
    if (status) task.status = status;

    await task.save();

    res.json({
      success: true,
      message: 'Task updated successfully',
      task: task.get(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const uploadTaskFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload files',
      });
    }

    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const files = req.files.map((file) => ({ filename: file.filename, path: `/uploads/${file.filename}`, uploadedAt: new Date() }));
    const existingFiles = task.files || [];
    task.files = [...existingFiles, ...files];
    await task.save();

    res.json({ success: true, message: 'Files uploaded successfully', files: task.files });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const approveTask = async (req, res) => {
  try {
    const { remarks } = req.body;

    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    task.approvalStatus = 'approved';
    task.teacherRemarks = remarks || '';
    task.approvedBy = req.user.userId;

    await task.save();

    res.json({ success: true, message: 'Task approved successfully', task: task.get() });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const rejectTask = async (req, res) => {
  try {
    const { remarks } = req.body;

    const task = await Task.findByPk(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    task.approvalStatus = 'rejected';
    task.teacherRemarks = remarks || '';

    await task.save();

    res.json({ success: true, message: 'Task rejected successfully', task: task.get() });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getStudentTasksForTeacher = async (req, res) => {
  try {
    const { studentId, status, from, to } = req.query;

    let query = {};

    if (studentId) query.studentId = studentId;
    if (status) query.approvalStatus = status;
    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = new Date(from);
      if (to) query.date.$lte = new Date(to);
    }
    const where = {};
    if (studentId) where.studentId = studentId;
    if (status) where.approvalStatus = status;
    if (from || to) {
      where.date = {};
      if (from) where.date[Op.gte] = new Date(from);
      if (to) where.date[Op.lte] = new Date(to);
    }

    const tasks = await Task.findAll({ where, order: [['date', 'DESC']] });

    res.json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
