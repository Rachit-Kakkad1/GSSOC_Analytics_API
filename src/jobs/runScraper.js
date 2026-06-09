const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('../config/database');
const GSSOCService = require('../services/GSSOCService');

(async () => {
  try {
    await connectDB();
    console.log('🚀 Running manual sync...\n');

    const results = await GSSOCService.syncParticipants();
    console.log('\n📋 Results:', JSON.stringify(results, null, 2));

    process.exit(0);
  } catch (err) {
    console.error('💀 Sync failed:', err);
    process.exit(1);
  }
})();
