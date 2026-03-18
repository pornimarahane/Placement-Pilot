const express = require('express');
const router = express.Router();
const { signup, login } = require('../controllers/authController');
const { applyToCampusJob } = require('../controllers/userController');
const { protect } = require('../middleware/temp');

router.post('/signup', signup);
router.post('/login', login);
router.post('/apply-campus', protect, applyToCampusJob);

module.exports = router;