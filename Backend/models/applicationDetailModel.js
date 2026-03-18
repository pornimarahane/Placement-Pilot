// models/applicationDetailModel.js
module.exports = (sequelize, DataTypes) => {
  const ApplicationDetail = sequelize.define('ApplicationDetail', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    jobId: { type: DataTypes.UUID, allowNull: false },
    userId: { type: DataTypes.UUID, allowNull: false },
    tenthMarks: DataTypes.STRING,
    twelfthMarks: DataTypes.STRING,
    cgpa: DataTypes.STRING,
    resumeUrl: DataTypes.STRING,
  });
  return ApplicationDetail;
};