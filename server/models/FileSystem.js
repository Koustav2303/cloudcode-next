const mongoose = require('mongoose');

const fileSystemSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  type: { type: String, enum: ['file', 'folder'], required: true },
  name: { type: String, required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'FileSystem', default: null }, // null means it sits at the root of the project
  content: { type: String, default: '' }, 
  size: { type: Number, default: 0 },
  language: { type: String } // e.g., 'javascript', 'python', 'css'
}, { timestamps: true });

module.exports = mongoose.model('FileSystem', fileSystemSchema);