const express = require('express');
const router = express.Router();
const { Job, AppliedJob, User } = require('../models');
const { protect } = require('../middleware/temp');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/create', protect, authorize('recruiter'), async (req, res) => {
  try {
    const { targetCollegeId, title, company, description, requirements, salary, location, jobType } = req.body;

    // 1. UUID SAFETY CHECK
    // If targetCollegeId is missing or is not a valid UUID format, Postgres will crash.
    // This check prevents the "invalid input syntax for type uuid" error.
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    
    if (!targetCollegeId || !uuidRegex.test(targetCollegeId)) {
      return res.status(400).json({ 
        message: "Please select a valid college from the list. (Invalid ID format)" 
      });
    }

    const job = await Job.create({
      recruiterId: req.user.id,
      targetCollegeId, 
      title, 
      company, 
      description, 
      requirements: Array.isArray(requirements) ? requirements : [requirements], 
      salary: salary ? parseFloat(salary) : null, 
      location, 
      jobType,
      status: 'open'
    });

    res.status(201).json(job);
  } catch (error) {
    console.error("PostJob Error:", error);
    res.status(500).json({ message: error.message });
  }
});


router.get('/all-applicants', protect, authorize('recruiter'), async (req, res) => {
  try {
    const recruiterId = req.user.id;
    // Find all applications where the recruiterId of the job matches this user
    const applicants = await AppliedJob.findAll({
      include: [{
        model: Job,
        as: 'job',
        where: { recruiterId }, 
        attributes: []
      }, {
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });
    res.json(applicants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-jobs', protect, authorize('recruiter'), async (req, res) => {
  try {
    
    const jobs = await Job.findAll({ 
      where: { recruiterId: req.user.id },
      order: [['createdAt', 'DESC']] 
    });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-jobs', protect, authorize('recruiter'), async (req, res) => {
  try {
    // We use findAll and order by newest first
    const jobs = await Job.findAll({ 
      where: { recruiterId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Could not load your jobs." });
  }
});


module.exports = router;