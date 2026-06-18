import Internship from '../models/Internship.js';
import Student from '../models/Student.js';
import User from '../models/User.js';

export const getInternships = async (req, res) => {
  try {
    const internships = await Internship.findAll({ order: [['startDate', 'DESC']] });
    const results = await Promise.all(
      internships.map(async (internship) => {
        const student = await Student.findByPk(internship.studentId);
        const user = student ? await User.findByPk(student.userId) : null;
        return {
          ...internship.get(),
          studentName: user?.fullName || 'Unknown',
          studentEmail: user?.email || '',
          department: student?.branch || 'N/A',
        };
      })
    );
    res.json({ success: true, internships: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
