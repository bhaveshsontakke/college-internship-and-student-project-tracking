import User from '../models/User.js';
import Student from '../models/Student.js';
import jwt from 'jsonwebtoken';
import { generateFileUrl } from '../utils/fileUpload.js';

const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

export const register = async (req, res) => {
  try {
    const {
      email,
      password,
      confirmPassword,
      fullName,
      rollNumber,
      branch,
      year,
      batch,
      collegeName,
      domain,
      role = 'student',
    } = req.body;

    const allowedRoles = ['student', 'teacher', 'principal'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role selected',
      });
    }

    if (!email || !password || !fullName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match',
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Create user with requested role
    const user = await User.create({
      email,
      password,
      fullName,
      role,
      isActive: role !== 'student',
    });

    let response = {
      success: true,
      message: 'Registration successful',
      token: generateToken(user.id, user.role),
      user: user.toJSON(),
    };

    if (role === 'student') {
      const collegeIdProofFile = req.file;
      if (!collegeName || !rollNumber || !branch || !year || !batch || !collegeIdProofFile) {
        await user.destroy();
        return res.status(400).json({
          success: false,
          message: 'Please provide all student profile fields and college ID proof',
        });
      }

      const student = await Student.create({
        userId: user.id,
        rollNumber,
        branch,
        year,
        batch,
        collegeName,
        domain,
        status: 'approved',
        attendancePercentage: 0,
        totalUploads: 0,
        collegeIdProof: {
          path: generateFileUrl(collegeIdProofFile.filename),
          originalName: collegeIdProofFile.originalname,
          mimeType: collegeIdProofFile.mimetype,
        },
      });

      response.studentId = student.id;
      response.student = student;
      response.message = 'Student registered successfully. You can now login.';
    }

    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Check role if provided
    if (role && user.role !== role) {
      return res.status(401).json({
        success: false,
        message: `This account is registered as ${user.role}, not ${role}`,
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user.id, user.role);

    // If student, get student data
    let additionalData = null;
    if (user.role === 'student') {
      additionalData = await Student.findOne({ where: { userId: user.id } });
    }

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: user.toJSON(),
      ...(additionalData && { student: additionalData }),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyToken = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    let additionalData = null;
    if (user.role === 'student') {
      additionalData = await Student.findOne({ where: { userId: user.id } });
    }

    res.json({
      success: true,
      user: user.toJSON(),
      ...(additionalData && { student: additionalData }),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
