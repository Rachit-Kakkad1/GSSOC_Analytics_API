const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const apiRoutes = require('./routes/api');
const errorHandler = require('./middleware/errorHandler');
const AppError = require('./utils/AppError');
const swaggerSpec = require('./config/swagger');

// ── Create Express app ───────────────────────────────────
const app = express();

// ── Security ─────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ── Rate Limiting ────────────────────────────────────────
const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    status: 'fail',
    message: 'Too many requests. Please try again later.',
  },
});
app.use('/api/', limiter);

// ── Body parsing & compression ───────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(compression());

// ── Logging ──────────────────────────────────────────────
app.use(morgan(config.logLevel));

// ── Swagger Docs ─────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'GSSoC University Analytics API Docs',
}));

// ── Root redirect ────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'GSSoC University Analytics API',
    version: '1.0.0',
    docs: '/api-docs',
    endpoints: {
      health: '/api/health',
      universities: '/api/universities',
      rai: '/api/university/rai',
      swaminarayan: '/api/university/swaminarayan',
      compare: '/api/compare',
      topContributors: '/api/top-contributors',
      search: '/api/search?name=<query>',
      stats: '/api/stats',
      sync: 'POST /api/sync',
    },
  });
});

// ── API Routes ───────────────────────────────────────────
app.use('/api', apiRoutes);

// ── 404 catch-all ────────────────────────────────────────
app.all('*', (req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// ── Centralized error handler ────────────────────────────
app.use(errorHandler);

module.exports = app;
