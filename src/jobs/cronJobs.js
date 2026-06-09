const cron = require('node-cron');
const config = require('../config');
const GSSOCService = require('../services/GSSOCService');

const initCronJobs = () => {
  const schedule = config.cronSchedule;

  cron.schedule(schedule, async () => {
    console.log(`⏰ [CRON] Triggered at ${new Date().toISOString()}`);
    try {
      const results = await GSSOCService.syncParticipants();
      console.log('⏰ [CRON] Sync results:', JSON.stringify(results, null, 2));
    } catch (err) {
      console.error('⏰ [CRON] Sync failed:', err.message);
    }
  });

  console.log(`⏰ Cron job scheduled: "${schedule}"`);
};

module.exports = initCronJobs;
