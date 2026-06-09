const catchAsync = require('../utils/catchAsync');
const Participant = require('../models/Participant');

exports.getMovers = catchAsync(async (req, res) => {
  const { university } = req.query;
  const match = {};
  if (university) match.universityKey = university;

  const gainers = await Participant.aggregate([
    { $match: { ...match, previousRank: { $gt: 0 } } },
    { $project: {
        fullName: 1, githubUser: 1, rank: 1, previousRank: 1, universityKey: 1, score: 1, previousScore: 1,
        rankChange: { $subtract: ['$previousRank', '$rank'] }, // Positive means rank improved (e.g. 10 -> 5 = +5)
        scoreChange: { $subtract: ['$score', '$previousScore'] }
      }
    },
    { $match: { rankChange: { $gt: 0 } } },
    { $sort: { rankChange: -1 } },
    { $limit: 10 }
  ]);

  const losers = await Participant.aggregate([
    { $match: { ...match, previousRank: { $gt: 0 } } },
    { $project: {
        fullName: 1, githubUser: 1, rank: 1, previousRank: 1, universityKey: 1, score: 1, previousScore: 1,
        rankChange: { $subtract: ['$previousRank', '$rank'] } // Negative means rank dropped (e.g. 5 -> 10 = -5)
      }
    },
    { $match: { rankChange: { $lt: 0 } } },
    { $sort: { rankChange: 1 } },
    { $limit: 10 }
  ]);

  res.status(200).json({ success: true, data: { gainers, losers } });
});

exports.getInsights = catchAsync(async (req, res) => {
  const { university } = req.params; // 'rai' or 'swaminarayan'
  
  const stats = await Participant.aggregate([
    { $match: { universityKey: university } },
    {
      $facet: {
        basicStats: [
          { $group: {
              _id: null,
              totalParticipants: { $sum: 1 },
              totalScore: { $sum: '$score' },
              avgScore: { $avg: '$score' }
          }}
        ],
        // Approximating median via sorting (since MongoDB doesn't have native median outside of Atlas Search easily)
        // We will just do a rough score distribution
        scoreDistribution: [
          {
            $bucket: {
              groupBy: "$score",
              boundaries: [0, 500, 1000, 2000, 5000, 10000, 50000],
              default: "50000+",
              output: { count: { $sum: 1 } }
            }
          }
        ],
        topCities: [
          { $match: { city: { $ne: '' } } },
          { $group: { _id: { $toLower: '$city' }, count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 }
        ],
        topTechStack: [
          { $unwind: '$techStack' },
          { $group: { _id: '$techStack', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 }
        ],
        topTracks: [
          { $unwind: '$tracks' },
          { $group: { _id: '$tracks', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 }
        ]
      }
    }
  ]);

  const result = stats[0] || {};
  const basic = result.basicStats && result.basicStats[0] ? result.basicStats[0] : { totalParticipants: 0, totalScore: 0, avgScore: 0 };
  
  res.status(200).json({
    success: true,
    data: {
      university,
      totalParticipants: basic.totalParticipants,
      totalScore: basic.totalScore,
      averageScore: basic.avgScore ? parseFloat(basic.avgScore.toFixed(2)) : 0,
      scoreDistribution: result.scoreDistribution || [],
      topCities: result.topCities || [],
      topTechStack: result.topTechStack || [],
      topTracks: result.topTracks || []
    }
  });
});
