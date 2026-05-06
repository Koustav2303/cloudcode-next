const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Project = require('./models/Project');
const { GoogleGenerativeAI } = require('@google/generative-ai'); 

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ FATAL ERROR: MONGODB_URI is not defined in .env file.');
  process.exit(1);
}

app.use(cors()); 
app.use(express.json({ limit: '10mb' }));

mongoose.set('strictQuery', false);
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch((err) => console.error('❌ MongoDB Connection Error:', err.message));

app.get('/health', (req, res) => res.send('Backend is alive! 🚀'));

app.post('/api/projects/save', async (req, res) => {
  try {
    const { projectId, name, files } = req.body;
    if (!projectId || !files) return res.status(400).json({ success: false, message: 'Missing data' });

    const updatedProject = await Project.findOneAndUpdate(
      { projectId },
      { name, files, lastSaved: Date.now() },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(200).json({ success: true, project: updatedProject });
  } catch (error) {
    console.error('Save Error:', error);
    res.status(500).json({ success: false, message: 'Failed to save project' });
  }
});

app.get('/api/projects/:projectId', async (req, res) => {
  try {
    const project = await Project.findOne({ projectId: req.params.projectId });
    if (!project) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, project });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load project' });
  }
});

// ==========================================
// 🤖 UPGRADED HEXA COPILOT ROUTE
// ==========================================
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { prompt, fileContent, fileName } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({ 
        success: false, 
        text: "❌ Error: GEMINI_API_KEY is missing. Please add it to your server/.env file and restart the backend." 
      });
    }

    // Initialize inside the route
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // 🚀 FIX: Using the currently active Gemini 2.5 Flash model
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: `You are Hexa Copilot, an elite AI coding assistant inside the CloudCode Next IDE. 
      The user is currently editing a file named '${fileName}'. 
      Here is the current content of that file:\n\n\`\`\`\n${fileContent || '// The file is currently empty.'}\n\`\`\`\n\nAnswer the user's prompt based on this code context. Keep responses concise, cinematic, and use Markdown for code blocks.`
    });

    const result = await model.generateContent(prompt);
    
    res.status(200).json({ success: true, text: result.response.text() });

  } catch (error) {
    console.error('🤖 Hexa AI Error Details:', error);
    // Send the EXACT error back to the frontend UI
    res.status(500).json({ 
      success: false, 
      text: `⚠️ Hexa encountered an API error:\n\n${error.message}` 
    });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));