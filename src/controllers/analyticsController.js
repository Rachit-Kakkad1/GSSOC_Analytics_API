const catchAsync = require('../utils/catchAsync');
const GSSOCService = require('../services/GSSOCService');
const Participant = require('../models/Participant');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

exports.healthCheck = catchAsync(async (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.status(200).json({
    success: true,
    status: 'ok',
    database: dbStatus[dbState] || 'unknown',
    uptime: process.uptime(),
  });
});

exports.getUniversities = catchAsync(async (req, res) => {
  res.status(200).json({
    success: true,
    data: ['Rai University', 'Swaminarayan University'],
  });
});

exports.getRaiUniversity = catchAsync(async (req, res) => {
  const participants = await Participant.find({ universityKey: 'rai' }).sort({ score: -1 }).lean();
  res.status(200).json({ success: true, data: participants });
});

exports.getSwaminarayanUniversity = catchAsync(async (req, res) => {
  const participants = await Participant.find({ universityKey: 'swaminarayan' }).sort({ score: -1 }).lean();
  res.status(200).json({ success: true, data: participants });
});

exports.compareUniversities = catchAsync(async (req, res) => {
  const data = await GSSOCService.compareUniversities();
  res.status(200).json({ success: true, data });
});

exports.getTopContributors = catchAsync(async (req, res) => {
  const { university, limit } = req.query;
  const query = {};
  if (university) query.universityKey = university;
  
  const participants = await Participant.find(query)
    .sort({ score: -1 })
    .limit(parseInt(limit, 10) || 10)
    .lean();
    
  res.status(200).json({ success: true, count: participants.length, data: participants });
});

exports.searchParticipants = catchAsync(async (req, res) => {
  const { name } = req.query;
  if (!name) throw new AppError('Query parameter "name" is required', 400);
  
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const participants = await Participant.find({ fullName: { $regex: escaped, $options: 'i' } })
    .sort({ score: -1 })
    .lean();
    
  res.status(200).json({ success: true, count: participants.length, data: participants });
});

exports.getStats = catchAsync(async (req, res) => {
  const [raiCount, swamCount] = await Promise.all([
    Participant.countDocuments({ universityKey: 'rai' }),
    Participant.countDocuments({ universityKey: 'swaminarayan' })
  ]);

  const [raiScore, swamScore] = await Promise.all([
    Participant.aggregate([{ $match: { universityKey: 'rai' } }, { $group: { _id: null, total: { $sum: '$score' } } }]),
    Participant.aggregate([{ $match: { universityKey: 'swaminarayan' } }, { $group: { _id: null, total: { $sum: '$score' } } }])
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalParticipants: raiCount + swamCount,
      raiParticipants: raiCount,
      swaminarayanParticipants: swamCount,
      totalScore: (raiScore[0]?.total || 0) + (swamScore[0]?.total || 0),
      raiTotalScore: raiScore[0]?.total || 0,
      swaminarayanTotalScore: swamScore[0]?.total || 0,
    }
  });
});

exports.syncData = catchAsync(async (req, res) => {
  const results = await GSSOCService.syncParticipants();
  res.status(200).json({ success: true, data: results });
});

exports.getTechStackAnalytics = catchAsync(async (req, res) => {
  const stats = await Participant.aggregate([
    { $unwind: '$techStack' },
    { $group: { _id: '$techStack', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  res.status(200).json({ success: true, count: stats.length, data: stats });
});
