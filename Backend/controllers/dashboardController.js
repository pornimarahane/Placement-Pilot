const User = require('../models/userModel');
const AppliedJob = require('../models/appliedJobModel');
const { fetchJobsFromAdzuna } = require('../services/adzunaService');
const { calculateEnhancedFitScore } = require('../services/matchingService');

const getDashboardData = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    const applicationCount = await AppliedJob.count({ where: { userId: req.user.id } });
    
    let recommendedJobs = [];
    if (user.skills && user.skills.length > 0) {
      const adzunaJobs = await fetchJobsFromAdzuna(user.skills.slice(0, 2).join(' '), 'India');
      recommendedJobs = adzunaJobs.slice(0, 3).map(job => ({
        id: job.id, title: job.title, company: job.company.display_name,
        fitScore: calculateEnhancedFitScore(user, job)
      }));
    }

    res.status(200).json({
      userData: { fullName: user.name, avatarUrl: '...' },
      userProgress: { skillsCompleted: user.skills?.length || 0 },
      detailedStats: { activeApplications: applicationCount },
      topJobs: recommendedJobs
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getDashboardData };