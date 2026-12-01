const cron = require('node-cron');
const recurringService = require('./recurring.service');

const startScheduler = () => {
  // Run every day at midnight
  cron.schedule('0 0 * * *', async () => {
    console.log('[Scheduler] Processing recurring transactions...');
    try {
      await recurringService.processRecurring();
      console.log('[Scheduler] Recurring transactions processed successfully');
    } catch (error) {
      console.error('[Scheduler] Error processing recurring transactions:', error.message);
    }
  });
  console.log('[Scheduler] Recurring transaction scheduler started');
};

module.exports = { startScheduler };
