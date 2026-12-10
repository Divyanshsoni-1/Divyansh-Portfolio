import mongoose from 'mongoose';
import {
  getAnalyticsOverview,
  recordAnalyticsEvent,
} from '../services/analyticsService.js';
import { analyticsOverviewQuerySchema } from '../validators/analyticsValidators.js';
import { ensureDbConnected } from './cmsHelpers.js';

export async function collectAnalyticsEvent(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(202).json({
        success: true,
        recorded: false,
      });
    }

    const result = await recordAnalyticsEvent({
      payload: req.validatedBody,
      userAgent: req.get('user-agent') || '',
    });

    return res.status(202).json({
      success: true,
      recorded: Boolean(result.recorded),
      ...(result.duplicate ? { duplicate: true } : {}),
      ...(result.ignored ? { ignored: true } : {}),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminAnalyticsOverview(req, res, next) {
  try {
    if (!ensureDbConnected(res)) return;

    const parsed = analyticsOverviewQuerySchema.safeParse(req.query ?? {});
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'query',
        message: issue.message,
      }));
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid analytics query parameters',
          details,
        },
      });
    }

    const analytics = await getAnalyticsOverview(parsed.data);
    return res.status(200).json({
      success: true,
      analytics,
    });
  } catch (err) {
    return next(err);
  }
}
