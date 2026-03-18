const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Job = sequelize.define('Job', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  recruiterId: { type: DataTypes.UUID, allowNull: false },
  title: { type: DataTypes.STRING, allowNull: false },
  company: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  requirements: { type: DataTypes.JSONB, defaultValue: [] },
  salary: { type: DataTypes.STRING },
  location: { type: DataTypes.STRING },
  jobType: { 
    type: DataTypes.ENUM('Full-time', 'Internship', 'Remote'), 
    defaultValue: 'Full-time' 
  },
  category: { 
    type: DataTypes.ENUM('IT & Software', 'Marketing', 'Finance', 'Engineering'), 
    defaultValue: 'IT & Software' 
  },
  targetCollegeId: { type: DataTypes.UUID, allowNull: false },
  status: { type: DataTypes.ENUM('open', 'closed'), defaultValue: 'open' },
  
  isPublic: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { timestamps: true });

module.exports = Job;