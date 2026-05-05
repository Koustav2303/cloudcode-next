const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String }, // Optional if logging in via GitHub
  githubId: { type: String, unique: true, sparse: true },
  planType: { type: String, default: 'free', enum: ['free', 'pro'] }
}, { timestamps: true }); // automatically adds createdAt and updatedAt

module.exports = mongoose.model('User', userSchema);