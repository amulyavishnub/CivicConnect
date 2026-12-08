const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { runEscalationCheck } = require('./utils/escalation');
const { ensureSeededIfEmpty, createSampleSvgImages } = require('./utils/seed');

async function startServer() {
  try {
    await connectDB();

    createSampleSvgImages();

    if (env.nodeEnv !== 'production' || process.env.AUTO_SEED_IF_EMPTY === 'true') {
      await ensureSeededIfEmpty();
    }

    await runEscalationCheck();

    // Run automatic escalation check every 15 minutes
    setInterval(() => {
      runEscalationCheck().catch((err) => {
        console.error('Scheduled escalation check failed:', err.message);
      });
    }, 15 * 60 * 1000);

    app.listen(env.port, () => {
      console.log(`CivicConnect Backend listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
