const mongoose = require('mongoose');

// We mirror the exact structure of our Zustand flat-array file store
const fileNodeSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ['file', 'folder'], required: true },
  name: { type: String, required: true },
  parentId: { type: String, default: null }, // null means it's at the root
  language: { type: String },
  content: { type: String, default: '' }
});

const projectSchema = new mongoose.Schema({
  projectId: { type: String, required: true, unique: true },
  name: { type: String, default: 'AwesomeProject' },
  files: [fileNodeSchema], // Array of our files and folders
  lastSaved: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', projectSchema);