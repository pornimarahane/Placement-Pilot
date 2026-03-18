const express = require('express');
const multer = require('multer');
const { analyzeAndCompareResume } = require('../controllers/resumeController');
const { protect } = require('../middleware/temp');
const router = express.Router();

const upload = multer({ dest: 'uploads/' });

router.post('/analyze', protect, upload.single('resume'), analyzeAndCompareResume);

module.exports = router;