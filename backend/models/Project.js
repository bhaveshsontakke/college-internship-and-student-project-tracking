import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Project = sequelize.define(
  'Project',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    studentId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    technologies: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'in-progress', 'completed', 'on-hold'),
      defaultValue: 'pending',
    },
    githubLink: DataTypes.STRING,
    deploymentLink: DataTypes.STRING,
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    endDate: DataTypes.DATE,
    files: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    screenshots: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    completion: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    remarks: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  { timestamps: true, tableName: 'projects' }
);

export default Project;
