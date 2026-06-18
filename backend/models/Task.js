import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Task = sequelize.define(
  'Task',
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
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    completion: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    workingHours: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    status: {
      type: DataTypes.ENUM('pending', 'in-progress', 'completed'),
      defaultValue: 'in-progress',
    },
    blockers: DataTypes.TEXT,
    issues: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    files: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    screenshots: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    approvalStatus: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending',
    },
    teacherRemarks: DataTypes.TEXT,
    approvedBy: DataTypes.UUID,
  },
  { timestamps: true, tableName: 'tasks' }
);

export default Task;
