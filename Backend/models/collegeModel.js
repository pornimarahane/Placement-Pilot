const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const College = sequelize.define('College', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  collegeName: { type: DataTypes.STRING, allowNull: false },
  collegeCode: { type: DataTypes.STRING, allowNull: false, unique: true },
  adminId: { type: DataTypes.UUID, allowNull: false }
}, { timestamps: true });

module.exports = College;