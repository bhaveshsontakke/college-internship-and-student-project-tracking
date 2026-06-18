import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Student = sequelize.define(
  'Student',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    rollNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    branch: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    collegeName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    batch: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    contact: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    skills: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    resume: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    profilePhoto: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    collegeIdProof: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    internshipStatus: {
      type: DataTypes.ENUM('not-started', 'ongoing', 'completed'),
      defaultValue: 'not-started',
    },
    currentCompany: DataTypes.STRING,
    internshipStartDate: DataTypes.DATE,
    internshipEndDate: DataTypes.DATE,
    gpa: DataTypes.FLOAT,
    socialLinks: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  { timestamps: true, tableName: 'students' }
);

export default Student;
