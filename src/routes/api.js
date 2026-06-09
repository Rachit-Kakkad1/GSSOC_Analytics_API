const express = require('express');
const { query } = require('express-validator');
const validate = require('../middleware/validate');
const cacheMiddleware = require('../middleware/cacheMiddleware');

// Controllers
const analyticsController = require('../controllers/analyticsController');
const historyController = require('../controllers/historyController');
const insightsController = require('../controllers/insightsController');
const trendController = require('../controllers/trendController');

const router = express.Router();

// Apply cache middleware to all subsequent GET routes (1 hour TTL)
router.use(cacheMiddleware(3600));

// Existing routes
router.get('/health', analyticsController.healthCheck);
router.get('/universities', analyticsController.getUniversities);
router.get('/university/rai', analyticsController.getRaiUniversity);
router.get('/university/swaminarayan', analyticsController.getSwaminarayanUniversity);
router.get('/compare', analyticsController.compareUniversities);

router.get(
  '/top-contributors',
  [
    query('university').optional().isIn(['rai', 'swaminarayan']),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    validate,
  ],
  analyticsController.getTopContributors
);

router.get(
  '/search',
  [
    query('name').notEmpty().withMessage('Query parameter "name" is required'),
    validate,
  ],
  analyticsController.searchParticipants
);

router.get('/stats', analyticsController.getStats);
router.post('/sync', analyticsController.syncData);

// New Analytics Routes
router.get('/analytics/tech-stack', analyticsController.getTechStackAnalytics);

// New History Routes
router.get('/history/rai', historyController.getRaiHistory);
router.get('/history/swaminarayan', historyController.getSwaminarayanHistory);
router.get('/history/compare', historyController.getCompareHistory);

// New Insights Routes
router.get('/movers', insightsController.getMovers);
router.get('/insights/:university', insightsController.getInsights);

// New Trend Routes
router.get('/trends', trendController.getTrends);

module.exports = router;
