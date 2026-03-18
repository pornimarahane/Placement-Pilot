const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const AppliedJob = sequelize.define('AppliedJob', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: { type: DataTypes.UUID, allowNull: false },
  jobId: { type: DataTypes.UUID, allowNull: true }, // For Campus Jobs
  recruiterId: { type: DataTypes.UUID, allowNull: true },
  collegeId: { type: DataTypes.UUID, allowNull: true },
  adzunaId: { type: DataTypes.STRING }, // For External Jobs
  title: { type: DataTypes.STRING, allowNull: false },
  company: { type: DataTypes.STRING, allowNull: false },
  tenthMarks: {
    type: DataTypes.STRING,
    allowNull: true
  },
  twelfthMarks: {
    type: DataTypes.STRING,
    allowNull: true
  },
  diplomaMarks: {
    type: DataTypes.STRING,
    allowNull: true
  },
  cgpa: {
    type: DataTypes.STRING,
    allowNull: true
  },
  resumePath: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: { type: DataTypes.STRING, defaultValue: 'applied' }
}, { timestamps: true });

module.exports = AppliedJob;