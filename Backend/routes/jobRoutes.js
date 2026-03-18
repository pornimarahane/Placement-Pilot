const express = require('express');
const router = express.Router();
const { searchJobs } = require('../controllers/jobController');
const { analyzeAndCompareResume } = require('../controllers/resumeController');
const { protect } = require('../middleware/temp'); 
const upload = require('../middleware/uploadMiddleware'); // Your multer config
const { Job } = require('../models'); 
const { trackApplication } = require('../controllers/userController');

router.get('/discovery', protect, async (req, res) => {
  try {
    const { User, Job } = require('../models'); 

    // 1. Get the full student profile from the User table
    const student = await User.findByPk(req.user.id);

    // 2. Safety check: If student doesn't have a collegeId, stop here
    if (!student || !student.collegeId) {
      console.log(`Student ${student?.name} is not linked to any college.`);
      return res.status(200).json({ 
        type: 'college', 
        jobs: [], 
        message: "Please join a college to see exclusive campus drives." 
      });
    }

    // 3. THE MAGIC LINK: Match Job.targetCollegeId with Student.collegeId
    const campusJobs = await Job.findAll({
      where: {
        targetCollegeId: student.collegeId, 
        status: 'open'
      },
      order: [['createdAt', 'DESC']]
    });

    console.log(`Successfully retrieved ${campusJobs.length} jobs for college: ${student.collegeName}`);

    res.status(200).json({
      type: 'college',
      jobs: campusJobs
    });
  } catch (error) {
    console.error("Discovery Error:", error);
    res.status(500).json({ message: "Error retrieving campus jobs." });
  }
});

router.get('/search', protect, searchJobs);
router.post('/track-application', protect, trackApplication);
router.post('/optimize', protect, upload.single('resume'), analyzeAndCompareResume);

module.exports = router;