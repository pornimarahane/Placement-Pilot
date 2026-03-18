const express = require('express');
const router = express.Router();
const { 
  uploadAndParseResume, 
  trackApplication, 
  getAppliedJobs 
} = require('../controllers/userController');
const { protect } = require('../middleware/temp');
const upload = require('../middleware/uploadMiddleware');
const { AppliedJob, Job } = require('../models');

router.post('/upload-resume', protect, upload.single('resume'), uploadAndParseResume);
router.post('/track-application', protect, trackApplication);


router.post('/apply-campus', protect, upload.single('resume'), async (req, res) => {
  try {
    const { jobId, tenthMarks, hscDiplomaMarks, cgpa } = req.body;
    const jobData = await Job.findByPk(jobId);

    await AppliedJob.create({
      jobId,
      userId: req.user.id,
      title: jobData.title,
      company: jobData.company,
      tenthMarks: tenthMarks,
      twelfthMarks: hscDiplomaMarks, 
      cgpa: cgpa,
      resumePath: req.file ? req.file.path.replace(/\\/g, '/') : null,
      status: 'applied'
    });

    res.status(201).json({ message: "Success!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/applied-jobs', protect, getAppliedJobs);
module.exports = router;