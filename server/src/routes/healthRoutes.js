import { Router } from 'express';
import { env } from '../config/env.js';
import { getDatabaseStatus } from '../config/database.js';

const healthRoutes = Router();

healthRoutes.get('/', (_req, res) => {
  const database = getDatabaseStatus();

  res.status(200).json({
    success: true,
    status: database.status === 'connected' ? 'ok' : 'degraded',
    service: 'divyansh-portfolio-api',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime() * 100) / 100,
    database,
  });
});

export default healthRoutes;
