const AppliedJob = require('../models/appliedJobModel');
const Job = require('../models/jobModel');
const User = require('../models/userModel');

exports.getCollegeReport = async (req, res) => {
  try {
    const collegeId = req.user.collegeId;
    
    // 1. Find all jobs belonging to this college
    const jobs = await Job.findAll({ where: { targetCollegeId: collegeId } });
    const jobIds = jobs.map(j => j.id);

    // 2. Find applications for those specific jobs
    const applications = await AppliedJob.findAll({ 
      where: { jobId: jobIds }, // Match by the list of Job IDs
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });

    res.json({ 
      totalJobs: jobs.length, 
      totalApplications: applications.length, 
      jobs, 
      applications 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCollegeStudents = async (req, res) => {
  try {
    const students = await User.findAll({ 
      where: { collegeId: req.user.collegeId, role: 'student' },
      attributes: ['id', 'name', 'email', 'skills'],
      include: [{
        model: AppliedJob,
        as: 'applications', 
        attributes: ['title', 'company', 'tenthMarks', 'twelfthMarks', 'cgpa', 'createdAt']
      }]
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAdminCampusDrive = async (req, res) => {
  try {
    const collegeId = req.user.collegeId;
    const jobs = await Job.findAll({ 
      where: { targetCollegeId: collegeId }, 
      order: [['createdAt', 'DESC']] 
    });
    
    const jobIds = jobs.map(j => j.id);
    const applications = await AppliedJob.findAll({ 
      where: { jobId: jobIds },
      include: [
        { model: User, as: 'user', attributes: ['name', 'email', 'skills'] },
        { model: Job, as: 'job', attributes: ['title', 'company'] }
      ] 
    });
    res.json({ jobs, applications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// collegeController.js -> downloadCSV
exports.downloadCSV = async (req, res) => {
  try {
    const collegeId = req.user.collegeId;
    
    // 1. Get all jobs for this college
    const jobs = await Job.findAll({ where: { targetCollegeId: collegeId } });
    const jobIds = jobs.map(j => j.id);

    // 2. Get applications for those jobs
    const applications = await AppliedJob.findAll({ 
      where: { jobId: jobIds },
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });

    if (applications.length === 0) return res.status(404).json({ message: "No data." });

    // 3. Create CSV with Marks
    // Update the CSV header and loop
let csv = 'Student Name,Email,Qualification,HSC/Dip %,CGPA,Status\n';
applications.forEach(app => {
  const tenth = app.tenthMarks || '0';
  const hscDip = app.twelfthMarks || '0'; 
  const cgpa = app.cgpa || '0';
  
  csv += `"${app.user?.name}","${app.user?.email}","${tenth}%","${hscDip}%","${cgpa}","${app.status}"\n`;
});

    res.setHeader('Content-Type', 'text/csv');
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({ message: "Failed to generate report." });
  }
};