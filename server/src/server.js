import http from 'node:http';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { seedInitialPortfolioData } from './services/seedService.js';
import { createApp } from './app.js';

const SHUTDOWN_TIMEOUT_MS = 10000;

let httpServer = null;
let isShuttingDown = false;

async function shutdown(signal, exitCode = 0) {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  console.log(`[server] Received ${signal}. Starting graceful shutdown...`);

  const forceTimer = setTimeout(() => {
    console.error('[server] Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceTimer.unref();

  try {
    if (httpServer) {
      await new Promise((resolve, reject) => {
        httpServer.close((err) => (err ? reject(err) : resolve()));
      });
      console.log('[server] HTTP server closed');
    }

    await disconnectDatabase();
    console.log('[server] Shutdown complete');
    process.exit(exitCode);
  } catch (err) {
    console.error(`[server] Error during shutdown: ${err?.message || 'Unknown error'}`);
    process.exit(1);
  }
}

async function startServer() {
  const app = createApp();
  httpServer = http.createServer(app);

  httpServer.on('error', (err) => {
    console.error(`[server] HTTP server error: ${err?.message || 'Unknown error'}`);
    process.exit(1);
  });

  const dbResult = await connectDatabase();
  if (dbResult.connected) {
    try {
      const seedSummary = await seedInitialPortfolioData();
      if (!seedSummary.alreadySeeded) {
        console.log('[seed] Initial portfolio data seeded into MongoDB');
      }
    } catch (err) {
      console.error(`[seed] Auto-seed skipped due to error: ${err?.message || 'Unknown error'}`);
    }
  }

  httpServer.listen(env.port, () => {
    console.log(`[server] API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

process.on('SIGINT', () => shutdown('SIGINT', 0));
process.on('SIGTERM', () => shutdown('SIGTERM', 0));

process.on('unhandledRejection', (reason) => {
  const message = reason instanceof Error ? reason.message : String(reason);
  console.error(`[server] Unhandled promise rejection: ${message}`);
  shutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (err) => {
  console.error(`[server] Uncaught exception: ${err?.message || 'Unknown error'}`);
  shutdown('uncaughtException', 1);
});

startServer().catch((err) => {
  console.error(`[server] Failed to start: ${err?.message || 'Unknown error'}`);
  process.exit(1);
});
