const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, unique: true, allowNull: false, validate: { isEmail: true } },
  password: { type: DataTypes.STRING, allowNull: false },
  role: {
    type: DataTypes.ENUM('student', 'recruiter', 'college-admin', 'college-student'),
    defaultValue: 'student'
  },
  collegeId: { type: DataTypes.UUID, allowNull: true },
  collegeName: { type: DataTypes.STRING },
  isIndependent: { type: DataTypes.BOOLEAN, defaultValue: true },
  skills: { 
    type: DataTypes.JSONB, 
    defaultValue: [] 
  },
  experience: { type: DataTypes.STRING, defaultValue: '0' }
}, { timestamps: true });

module.exports = User;