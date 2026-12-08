import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { seedInitialPortfolioData } from '../services/seedService.js';

async function runSeed() {
  if (!env.mongodbConfigured) {
    console.error('[seed] MONGODB_URI is not configured in server/.env.');
    process.exitCode = 1;
    return;
  }

  const db = await connectDatabase();
  if (!db.connected) {
    console.error('[seed] Could not connect to MongoDB.');
    process.exitCode = 1;
    return;
  }

  const force = process.argv.includes('--force');
  const result = await seedInitialPortfolioData({ force });

  if (result.alreadySeeded) {
    console.log('[seed] Initial portfolio seed already completed. No records overwritten.');
    return;
  }

  console.log('[seed] Initial portfolio seed completed:', JSON.stringify(result));
}

try {
  await runSeed();
} catch (err) {
  console.error(`[seed] Failed: ${err?.message || 'Unknown error'}`);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
