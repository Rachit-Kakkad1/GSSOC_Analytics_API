const mongoose = require('mongoose');

const universitySnapshotSchema = new mongoose.Schema(
  {
    universityKey: {
      type: String,
      required: true,
      enum: ['rai', 'swaminarayan'],
      index: true,
    },
    university: { type: String, required: true, trim: true },
    participants: { type: Number, default: 0 },
    totalScore: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    highestScore: { type: Number, default: 0 },
    lowestScore: { type: Number, default: 0 },
    topContributor: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true, // Auto adds createdAt and updatedAt
  }
);

module.exports = mongoose.model('UniversitySnapshot', universitySnapshotSchema);
