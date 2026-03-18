const express = require('express');
const router = express.Router();
const { getUserAppliedJobs, getInterviewQuestions } = require('../controllers/mockInterviewController');
const { protect } = require('../middleware/temp');

router.get('/applied-jobs', protect, getUserAppliedJobs);
router.get('/questions/:role', protect, getInterviewQuestions);

module.exports = router;