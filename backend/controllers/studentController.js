import Student from '../models/Student.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';

export const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    const user = await User.findByPk(req.user.userId);

    res.json({
      success: true,
      student: {
        ...student.get(),
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateStudentProfile = async (req, res) => {
  try {
    const { skills, contact, socialLinks, gpa } = req.body;

    let student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    if (skills) student.skills = skills;
    if (contact) student.contact = { ...student.contact, ...contact };
    if (socialLinks) student.socialLinks = { ...student.socialLinks, ...socialLinks };
    if (gpa) student.gpa = gpa;

    await student.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      student: student.get(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }

    const student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    student.resume = {
      filename: req.file.filename,
      path: `/uploads/${req.file.filename}`,
      uploadedAt: new Date(),
    };

    await student.save();

    res.json({
      success: true,
      message: 'Resume uploaded successfully',
      resume: student.resume,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getStudentStats = async (req, res) => {
  try {

    const student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const projects = await Project.count({ where: { studentId: student.id } });
    const completedProjects = await Project.count({
      where: { studentId: student.id, status: 'completed' },
    });
    const tasks = await Task.count({ where: { studentId: student.id } });
    const completedTasks = await Task.count({
      where: { studentId: student.id, approvalStatus: 'approved' },
    });

    res.json({
      success: true,
      stats: {
        totalProjects: projects,
        completedProjects,
        totalTasks: tasks,
        approvedTasks: completedTasks,
        internshipStatus: student.internshipStatus,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllStudents = async (req, res) => {
  try {
    const { branch, year, search } = req.query;

    let query = {};

    if (branch) query.branch = branch;
    if (year) query.year = parseInt(year);
    let students = await Student.findAll({ where: query });

    // Attach user info for each student
    const studentsWithUser = await Promise.all(
      students.map(async (s) => {
        const u = await User.findByPk(s.userId);
        return {
          ...s.get(),
          user: u ? { fullName: u.fullName, email: u.email } : null,
        };
      })
    );

    let filtered = studentsWithUser;
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = studentsWithUser.filter((s) => s.rollNumber.includes(search) || (s.user && s.user.fullName && s.user.fullName.toLowerCase().includes(searchLower)));
    }

    res.json({
      success: true,
      count: filtered.length,
      students: filtered,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const u = await User.findByPk(student.userId);

    res.json({
      success: true,
      student: { ...student.get(), user: u ? { fullName: u.fullName, email: u.email } : null },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
