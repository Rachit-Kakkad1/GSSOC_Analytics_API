const catchAsync = require('../utils/catchAsync');
const UniversitySnapshot = require('../models/UniversitySnapshot');

const getHistory = async (universityKey, days) => {
  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() - (parseInt(days, 10) || 7));
  const query = { createdAt: { $gte: dateLimit } };
  if (universityKey) query.universityKey = universityKey;
  
  return await UniversitySnapshot.find(query).sort({ createdAt: 1 }).lean();
};

exports.getRaiHistory = catchAsync(async (req, res) => {
  const data = await getHistory('rai', req.query.days);
  res.status(200).json({ success: true, count: data.length, data });
});

exports.getSwaminarayanHistory = catchAsync(async (req, res) => {
  const data = await getHistory('swaminarayan', req.query.days);
  res.status(200).json({ success: true, count: data.length, data });
});

exports.getCompareHistory = catchAsync(async (req, res) => {
  const data = await getHistory(null, req.query.days);
  res.status(200).json({ success: true, count: data.length, data });
});
