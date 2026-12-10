import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { env } from './config/env.js';
import { corsMiddleware } from './middleware/corsConfig.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import adminEnquiryRoutes from './routes/adminEnquiryRoutes.js';
import adminPortfolioRoutes from './routes/adminPortfolioRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import publicPortfolioRoutes from './routes/publicPortfolioRoutes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  if (env.trustProxy) {
    app.set('trust proxy', 1);
  }

  app.use(helmet());
  app.use(corsMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: env.jsonBodyLimit }));
  app.use(express.urlencoded({ extended: false, limit: env.jsonBodyLimit }));
  app.use('/api', apiRateLimiter);

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/enquiries', enquiryRoutes);
  app.use('/api/portfolio', publicPortfolioRoutes);
  app.use('/api/admin/enquiries', adminEnquiryRoutes);
  app.use('/api/admin', adminPortfolioRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
