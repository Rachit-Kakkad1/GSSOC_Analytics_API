const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  // Server
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // MongoDB
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/gssoc-analytics',

  // GSSoC Leaderboard API (confirmed working endpoint)
  gssocApiBase: process.env.GSSOC_API_BASE || 'https://gssoc.girlscript.org/api/leaderboard',

  // Rate Limiting
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,

  // Cron (4:30 AM IST = 23:00 UTC)
  cronSchedule: process.env.CRON_SCHEDULE || '0 23 * * *',

  // Logging
  logLevel: process.env.LOG_LEVEL || 'dev',

  // Tracked universities — exact college names as they appear in the API
  // (case-insensitive matching is handled in the scraper service)
  universities: {
    rai: {
      name: 'Rai University',
      searchQuery: 'Rai University',
      matchPatterns: ['rai university'],
    },
    swaminarayan: {
      name: 'Swaminarayan University',
      searchQuery: 'Swaminarayan University',
      matchPatterns: [
        'swaminarayan university',
        'swaminarayan university , kalol',
        'swaminarayan university, kalol',
        'swaminarayan university kalol',
        'swaminarayan university , kalol.',
      ],
    },
  },
};
