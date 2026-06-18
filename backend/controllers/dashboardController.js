import Student from '../models/Student.js';
import Project from '../models/Project.js';
import Internship from '../models/Internship.js';
import User from '../models/User.js';

export const getTeacherSummary = async (req, res) => {
  try {
    const totalStudents = await Student.count();
    const activeProjects = await Project.count({ where: { status: 'in-progress' } });
    const pendingReviews = await Project.count({ where: { reviewStatus: 'pending' } });
    const completedProjects = await Project.count({ where: { reviewStatus: 'approved' } });

    res.json({
      success: true,
      summary: {
        totalStudents,
        activeProjects,
        pendingReviews,
        completedProjects,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProjectReviews = async (req, res) => {
  try {
    const reviews = await Project.findAll({
      where: { reviewStatus: 'pending' },
      order: [['updatedAt', 'DESC']],
      limit: 20,
    });

    const results = await Promise.all(
      reviews.map(async (project) => {
        const student = await Student.findByPk(project.studentId);
        const user = student ? await User.findByPk(student.userId) : null;
        return {
          ...project.get(),
          studentName: user?.fullName || 'Unknown',
          rollNo: student?.rollNumber || 'N/A',
        };
      })
    );

    res.json({ success: true, reviews: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInternshipMonitoring = async (req, res) => {
  try {
    const internships = await Internship.findAll({ order: [['startDate', 'DESC']] });

    const results = await Promise.all(
      internships.map(async (internship) => {
        const student = await Student.findByPk(internship.studentId);
        const user = student ? await User.findByPk(student.userId) : null;
        return {
          ...internship.get(),
          studentName: user?.fullName || 'Unknown',
          department: student?.branch || 'N/A',
        };
      })
    );

    res.json({ success: true, internships: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
