const User = require('./userModel');
const Job = require('./jobModel');
const College = require('./collegeModel');
const AppliedJob = require('./appliedJobModel');

// RELATIONS (The Joins)
// 1. One College has many Users (Students)
College.hasMany(User, { foreignKey: 'collegeId' });
User.belongsTo(College, { foreignKey: 'collegeId' });

// 2. One Recruiter (User) has many Jobs
User.hasMany(Job, { foreignKey: 'recruiterId' });
Job.belongsTo(User, { foreignKey: 'recruiterId', as: 'recruiter' });

// 3. One College gets many Jobs (Campus Drives)
College.hasMany(Job, { foreignKey: 'targetCollegeId' });
Job.belongsTo(College, { foreignKey: 'targetCollegeId' });

// 4. Applications link everyone
User.hasMany(AppliedJob, { foreignKey: 'userId' });
AppliedJob.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Job.hasMany(AppliedJob, { foreignKey: 'jobId' });
AppliedJob.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

module.exports = { User, Job, College, AppliedJob };