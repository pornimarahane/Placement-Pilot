const User = require('../models/userModel');
const AppliedJob = require('../models/appliedJobModel');
const Job = require('../models/jobModel');
const { parseResume } = require('../services/parserService');

const uploadAndParseResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const parsedData = await parseResume(req.file.path);
    
    await User.update(
      { skills: parsedData.skills, experience: parsedData.experience },
      { where: { id: userId } }
    );

    const updatedUser = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    res.status(200).json({ 
      message: 'Resume parsed and profile updated!', 
      user: updatedUser 
    });
  } catch (error) {
    console.error('Parsing Error:', error);
    res.status(500).json({ message: 'Server error during file parsing.' });
  }
};


const trackApplication = async (req, res) => {
  try {
    const { jobId, title, company } = req.body;
    const userId = req.user.id;

    // Check if already tracked to prevent duplicates
    const existing = await AppliedJob.findOne({ 
      where: { userId, adzunaId: String(jobId) } 
    });

    if (existing) {
      return res.status(400).json({ message: "Already tracked." });
    }

    const application = await AppliedJob.create({
      userId: userId,
      adzunaId: String(jobId), 
      title: title,
      company: company,
      status: 'applied'
    });

    res.status(201).json({ message: "Application tracked!", application });
  } catch (error) {
    console.error("Tracking Error:", error);
    res.status(500).json({ message: "Failed to track external application." });
  }
};

const applyToCampusJob = async (req, res) => {
  try {
    const { jobId } = req.body;
    const job = await Job.findByPk(jobId);
    
    const existing = await AppliedJob.findOne({ where: { userId: req.user.id, jobId } });
    if (existing) return res.status(400).json({ message: "Already applied." });

    await AppliedJob.create({
      userId: req.user.id,
      jobId,
      recruiterId: job.recruiterId,
      collegeId: req.user.collegeId,
      title: job.title,
      company: job.company,
      status: 'applied'
    });
    res.status(201).json({ message: "Applied to campus job!" });
  } catch (error) {
    console.error("Campus Apply Error:", error);
    res.status(500).json({ message: "Error applying to campus job." });
  }
};

// Add this to your existing userController.js
const getAppliedJobs = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const jobs = await AppliedJob.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']] 
    });

    res.status(200).json(jobs);
  } catch (error) {
    console.error("Fetch Applied Jobs Error:", error);
    res.status(500).json({ message: "Could not retrieve your application history." });
  }
};


module.exports = { 
  uploadAndParseResume, 
  trackApplication, 
  applyToCampusJob,
  getAppliedJobs 
};

