const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [String], 
  salary: String,
  location: String,
  jobType: { 
    type: String, 
    enum: ['Full-time', 'Internship', 'Remote'], 
    default: 'Full-time' 
  },
  category: { 
    type: String, 
    enum: ['IT & Software', 'Marketing', 'Finance', 'Engineering'], 
    default: 'IT & Software' 
  },
  
  targetCollegeId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'College',
    required: true 
  },
  status: { 
    type: String, 
    enum: ['open', 'closed'], 
    default: 'open' 
  },
  postedDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Job', JobSchema);