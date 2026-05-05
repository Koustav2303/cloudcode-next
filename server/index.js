const path = require('path');
// Explicitly point to the .env file in the current directory
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Project = require('./models/Project');

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI;

// --- PRE-FLIGHT VALIDATION ---
if (!MONGODB_URI) {
  console.error('❌ FATAL ERROR: MONGODB_URI is not defined in .env file.');
  console.error('Please check that your .env file exists in the /server folder and contains:');
  console.error('MONGODB_URI=mongodb+srv://...');
  process.exit(1); // Stop the server immediately if DB URL is missing
}

// --- MIDDLEWARE ---
app.use(cors()); 
app.use(express.json({ limit: '10mb' })); // Increased limit for large code projects

// --- DATABASE CONNECTION ---
mongoose.set('strictQuery', false); // Prepare for Mongoose 7/8 defaults
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.log('Ensure your IP address is whitelisted in MongoDB Atlas (0.0.0.0/0)');
  });

// ==========================================
// API ROUTES
// ==========================================

// Health Check
app.get('/health', (req, res) => res.send('Backend is alive! 🚀'));

// 1. Save or Update a Project
app.post('/api/projects/save', async (req, res) => {
  try {
    const { projectId, name, files } = req.body;

    if (!projectId || !files) {
      return res.status(400).json({ success: false, message: 'Missing projectId or files' });
    }

    // Upsert: Update if it exists, insert if it doesn't
    const updatedProject = await Project.findOneAndUpdate(
      { projectId },
      { name, files, lastSaved: Date.now() },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({ 
      success: true, 
      message: 'Project saved successfully', 
      project: updatedProject 
    });
  } catch (error) {
    console.error('Save Error:', error);
    res.status(500).json({ success: false, message: 'Failed to save project' });
  }
});

// 2. Load a Project by ID
app.get('/api/projects/:projectId', async (req, res) => {
  try {
    const project = await Project.findOne({ projectId: req.params.projectId });
    
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.status(200).json({ success: true, project });
  } catch (error) {
    console.error('Load Error:', error);
    res.status(500).json({ success: false, message: 'Failed to load project' });
  }
});

// --- ERROR HANDLING MIDDLEWARE ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke on the server!');
});

// --- START LISTENING ---
app.listen(PORT, () => {
  console.log(`🚀 CloudCode Next Backend running on http://localhost:${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});