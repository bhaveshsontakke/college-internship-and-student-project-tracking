import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const Announcement = sequelize.define(
  'Announcement',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    createdBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    creatorName: DataTypes.STRING,
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high'),
      defaultValue: 'medium',
    },
    targetAudience: {
      type: DataTypes.ENUM('all', 'students', 'teachers', 'principals'),
      defaultValue: 'all',
    },
    targetBranch: DataTypes.STRING,
    targetYear: DataTypes.INTEGER,
    startDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    endDate: DataTypes.DATE,
    attachments: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  { timestamps: true, tableName: 'announcements' }
);

export default Announcement;
