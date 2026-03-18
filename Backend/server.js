const express = require('express');
const cors = require('cors');
require('dotenv').config();

// 1. Updated Database Connection
const { connectDB } = require('./config/db'); 

// 2. Import Models to establish relationships
const db = require('./models'); 

// 3. Import Routes
const authRoutes = require('./routes/authRoutes'); 
const userRoutes = require('./routes/userRoutes');
const jobRoutes = require('./routes/jobRoutes');
const jobRoutesr = require('./routes/jobRoutesr');
const skillRoutes = require('./routes/skillRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const interviewRoutes = require('./routes/interview');
const resumeRoutes = require('./routes/resumeRoutes');
const collegeRoutes = require('./routes/collegeRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// --- MIDDLEWARE ---
// Consolidated CORS (Removed duplicates)
app.use(cors({
  // This allows any localhost port (5173, 5174, 8080, etc.)
  origin: function (origin, callback) {
    if (!origin || origin.startsWith('http://localhost')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200 
}));

app.use(express.json());

app.use('/uploads', express.static('uploads'));

// --- DATABASE CONNECTION ---
// Connect to PostgreSQL and Sync Tables
connectDB();

// --- ROUTES ---
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/jobsr', jobRoutesr);
app.use('/api/skills', skillRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/college', collegeRoutes);
// Add this to server.js



// Root Route
app.get('/', (req, res) => {
  res.send(' PlacementPilot PostgreSQL API is running...');
});

// --- GLOBAL ERROR HANDLER ---
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({ 
    message: 'Something went wrong on the server!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// --- START SERVER ---
app.listen(PORT, () => {
  console.log(`
  ******************************************
   Server is running on http://localhost:${PORT}
   DB Engine: PostgreSQL (Sequelize)
  ******************************************
  `);
});