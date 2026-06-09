const app = require('./app');
const config = require('./config');
const connectDB = require('./config/database');
const initCronJobs = require('./jobs/cronJobs');

/**
 * Start the server:
 * 1. Connect to MongoDB
 * 2. Initialize cron jobs
 * 3. Listen on configured port
 */
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Initialize cron jobs (daily scrape at 4:30 AM IST)
    initCronJobs();

    // Start listening
    const server = app.listen(config.port, () => {
      console.log(`
╔══════════════════════════════════════════════════╗
║   GSSoC University Analytics API                 ║
║──────────────────────────────────────────────────║
║   Environment : ${config.nodeEnv.padEnd(33)}║
║   Port        : ${String(config.port).padEnd(33)}║
║   Docs        : http://localhost:${config.port}/api-docs${' '.repeat(Math.max(0, 17 - String(config.port).length))}║
║   Health      : http://localhost:${config.port}/api/health${' '.repeat(Math.max(0, 14 - String(config.port).length))}║
╚══════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      console.log(`\n🛑 ${signal} received. Shutting down gracefully...`);
      server.close(() => {
        console.log('💤 Server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      console.error('💀 Unhandled rejection:', err.message);
      server.close(() => process.exit(1));
    });
  } catch (err) {
    console.error('💀 Failed to start server:', err);
    process.exit(1);
  }
};

startServer();
