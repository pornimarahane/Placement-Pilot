const mockInterviewService = require('../services/mockInterviewService');
const he = require('he');

exports.getUserAppliedJobs = async (req, res) => {
  try {
    const jobs = await mockInterviewService.getAppliedJobs(req.user.id);
    const decodedJobs = jobs.map(job => {
      const j = job.get({ plain: true }); // Sequelize way to get clean object
      if (j.title) j.title = he.decode(j.title);
      return j;
    });
    res.json(decodedJobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

exports.getInterviewQuestions = (req, res) => {
  try {
    const questions = mockInterviewService.getInterviewQuestions(req.params.role);
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};