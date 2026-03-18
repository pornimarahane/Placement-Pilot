const User = require('../models/userModel');
const { fetchJobsFromAdzuna } = require('../services/adzunaService');
const { calculateEnhancedFitScore } = require('../services/matchingService');

const searchJobs = async (req, res) => {
  const { what, where } = req.query;
  try {
    const user = await User.findByPk(req.user.id);
    const adzunaJobs = await fetchJobsFromAdzuna(what, where);
    const jobsWithFitScore = adzunaJobs.map(job => ({
      id: job.id, title: job.title, company: job.company.display_name,
      fitScore: calculateEnhancedFitScore(user, job),
      applyUrl: job.redirect_url
    }));
    res.status(200).json(jobsWithFitScore);
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
};

module.exports = { searchJobs };