import { Router } from 'express';
import { collectAnalyticsEvent } from '../controllers/analyticsController.js';
import { analyticsRateLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../validators/authValidators.js';
import { analyticsCollectSchema } from '../validators/analyticsValidators.js';

const analyticsRoutes = Router();

analyticsRoutes.post(
  '/collect',
  analyticsRateLimiter,
  validateBody(analyticsCollectSchema),
  collectAnalyticsEvent
);

export default analyticsRoutes;
