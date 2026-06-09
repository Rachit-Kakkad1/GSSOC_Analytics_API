const catchAsync = require('../utils/catchAsync');
const UniversitySnapshot = require('../models/UniversitySnapshot');

exports.getTrends = catchAsync(async (req, res) => {
  const { days = 7 } = req.query;
  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() - parseInt(days, 10));

  const getMetrics = async (universityKey) => {
    const latest = await UniversitySnapshot.findOne({ universityKey }).sort({ createdAt: -1 }).lean();
    let past = await UniversitySnapshot.findOne({ universityKey, createdAt: { $lte: dateLimit } }).sort({ createdAt: -1 }).lean();
    
    // If no past snapshot exists before the dateLimit, fallback to the oldest available snapshot
    if (!past) {
        past = await UniversitySnapshot.findOne({ universityKey }).sort({ createdAt: 1 }).lean();
    }

    if (!latest || !past) return null;

    const participantGrowth = latest.participants - past.participants;
    const scoreGrowth = latest.totalScore - past.totalScore;
    const growthRate = past.totalScore ? ((scoreGrowth / past.totalScore) * 100).toFixed(2) : 0;
    
    let daysDiff = (new Date(latest.createdAt) - new Date(past.createdAt)) / (1000 * 60 * 60 * 24);
    if (daysDiff < 1) daysDiff = 1; // avoid division by zero
    
    const scoreVelocity = parseFloat((scoreGrowth / daysDiff).toFixed(2));

    return {
      periodDays: parseFloat(daysDiff.toFixed(2)),
      participantGrowth,
      scoreGrowth,
      growthRate: parseFloat(growthRate),
      scoreVelocityPerDay: scoreVelocity
    };
  };

  const rai = await getMetrics('rai');
  const swaminarayan = await getMetrics('swaminarayan');

  res.status(200).json({ success: true, data: { rai, swaminarayan } });
});
