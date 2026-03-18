const express = require('express');
const router = express.Router();
const crypto = require('crypto');


const { College, User, AppliedJob } = require('../models'); 

const { protect } = require('../middleware/temp');
const { authorize } = require('../middleware/roleMiddleware');


const { 
  getCollegeReport, 
  getCollegeStudents, 
  getAdminCampusDrive, 
  downloadCSV 
} = require('../controllers/collegeController');




router.get('/all-colleges', async (req, res) => {
  try {
    const colleges = await College.findAll({ attributes: ['collegeName', 'id'] });
    res.json(colleges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-college', protect, async (req, res) => {
  try {
    const college = await College.findOne({ where: { adminId: req.user.id } });
    if (!college) return res.status(404).json({ message: "No college registered yet." });
    res.json(college);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/register-college', protect, async (req, res) => {
  try {
    const { collegeName } = req.body;
    if (!collegeName) return res.status(400).json({ message: "College name is required." });

    const generatedCode = `PILOT-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const newCollege = await College.create({
      collegeName,
      collegeCode: generatedCode,
      adminId: req.user.id
    });

    await User.update(
      { collegeId: newCollege.id, collegeName: newCollege.collegeName, isIndependent: false },
      { where: { id: req.user.id } }
    );

    res.status(201).json({ success: true, message: 'College Registered Successfully!', college: newCollege });
  } catch (error) {
    res.status(500).json({ message: "Failed to create college." });
  }
});

router.post('/join', protect, async (req, res) => {
  try {
    const { collegeCode } = req.body;
    const college = await College.findOne({ where: { collegeCode: collegeCode.toUpperCase() } });
    if (!college) return res.status(404).json({ message: 'Invalid College Code.' });

    await User.update(
      { collegeId: college.id, collegeName: college.collegeName, isIndependent: false },
      { where: { id: req.user.id } }
    );
    
    const updatedUser = await User.findByPk(req.user.id);
    res.json({ message: 'Successfully joined college!', user: updatedUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/manage-students', protect, authorize('admin'), async (req, res) => {
  try {
    const students = await User.findAll({
      where: { collegeId: req.user.collegeId, role: 'student' },
      include: [{
        model: AppliedJob,
        as: 'applications',
        attributes: ['title', 'company', 'tenthMarks', 'twelfthMarks', 'cgpa', 'status', 'resumePath']
      }]
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch student details." });
  }
});

router.get('/report', protect, getCollegeReport);
router.get('/download-report', protect, downloadCSV);
router.get('/students', protect, getCollegeStudents);
router.get('/admin-campus-drive', protect, getAdminCampusDrive);

module.exports = router;