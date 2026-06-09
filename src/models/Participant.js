const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema(
  {
    creatorId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    universityKey: {
      type: String,
      required: true,
      enum: ['rai', 'swaminarayan'],
      index: true,
    },
    fullName: { type: String, required: true, trim: true },
    githubUser: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    city: { type: String, default: '', trim: true },
    college: { type: String, required: true, trim: true },
    role: { type: String, default: '', trim: true },
    tracks: { type: [String], default: [] },
    techStack: { type: [String], default: [] },
    score: { type: Number, default: 0 },
    rank: { type: Number, default: 0 },
    displayScore: { type: Number, default: 0 },
    previousScore: { type: Number, default: 0 },
    previousRank: { type: Number, default: 0 },
  },
  {
    timestamps: true, // Auto adds createdAt and updatedAt
  }
);

participantSchema.index({ universityKey: 1, score: -1 });
participantSchema.index({ fullName: 'text' });

module.exports = mongoose.model('Participant', participantSchema);
