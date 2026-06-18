import Project from '../models/Project.js';
import Student from '../models/Student.js';
import User from '../models/User.js';

export const createProject = async (req, res) => {
  try {
    const { title, description, technologies, githubLink, deploymentLink, startDate, endDate } =
      req.body;

    const student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const project = await Project.create({
      studentId: student.id,
      title,
      description,
      technologies: technologies || [],
      githubLink,
      deploymentLink,
      startDate,
      endDate,
      files: [],
      screenshots: [],
      remarks: [],
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getStudentProjects = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.userId } });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const projects = await Project.findAll({ where: { studentId: student.id }, order: [['createdAt', 'DESC']] });

    res.json({
      success: true,
      projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Check authorization (student own project or teacher)
    const student = await Student.findOne({ where: { userId: req.user.userId } });
    if (req.user.role === 'student' && project.studentId !== student.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this project',
      });
    }

    res.json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { title, description, technologies, status, completion, githubLink, deploymentLink } =
      req.body;

    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    // Check authorization
    const student = await Student.findOne({ where: { userId: req.user.userId } });
    if (project.studentId !== student.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this project',
      });
    }

    if (title) project.title = title;
    if (description) project.description = description;
    if (technologies) project.technologies = technologies;
    if (status) project.status = status;
    if (completion !== undefined) project.completion = completion;
    if (githubLink) project.githubLink = githubLink;
    if (deploymentLink) project.deploymentLink = deploymentLink;

    await project.save();

    res.json({
      success: true,
      message: 'Project updated successfully',
      project: project.get(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const student = await Student.findOne({ where: { userId: req.user.userId } });
    if (project.studentId !== student.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this project',
      });
    }

    await Project.destroy({ where: { id: req.params.id } });

    res.json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const uploadProjectFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload files',
      });
    }

    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const student = await Student.findOne({ where: { userId: req.user.userId } });
    if (project.studentId !== student.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to upload files to this project',
      });
    }
    const files = req.files.map((file) => ({
      filename: file.filename,
      path: `/uploads/${file.filename}`,
      uploadedAt: new Date(),
      fileType: file.mimetype,
    }));

    const existingFiles = project.files || [];
    project.files = [...existingFiles, ...files];
    await project.save();

    res.json({
      success: true,
      message: 'Files uploaded successfully',
      files: project.files,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const addProjectRemark = async (req, res) => {
  try {
    const { comment } = req.body;

    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    const user = await User.findByPk(req.user.userId);

    const existingRemarks = project.remarks || [];
    const newRemark = {
      userId: req.user.userId,
      userName: user.fullName,
      comment,
      createdAt: new Date(),
    };

    project.remarks = [...existingRemarks, newRemark];
    await project.save();

    res.json({
      success: true,
      message: 'Remark added successfully',
      remarks: project.remarks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
