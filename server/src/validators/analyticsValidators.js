import { z } from 'zod';
import { ANALYTICS_EVENT_TYPES } from '../models/AnalyticsEvent.js';

function cleanShortString(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export const analyticsCollectSchema = z.object({
  eventId: z
    .string({ required_error: 'eventId is required' })
    .trim()
    .min(8)
    .max(80)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid eventId format'),
  visitorId: z
    .string({ required_error: 'visitorId is required' })
    .trim()
    .min(8)
    .max(80)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid visitorId format'),
  sessionId: z
    .string({ required_error: 'sessionId is required' })
    .trim()
    .min(8)
    .max(80)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid sessionId format'),
  eventType: z.enum(ANALYTICS_EVENT_TYPES).default('pageview'),
  path: z
    .string({ required_error: 'path is required' })
    .trim()
    .min(1)
    .max(200),
  category: z
    .string()
    .optional()
    .default('')
    .transform((v) => cleanShortString(v, 100).toLowerCase()),
  categoryLabel: z
    .string()
    .optional()
    .default('')
    .transform((v) => cleanShortString(v, 120)),
  referrer: z
    .string()
    .optional()
    .default('')
    .transform((v) => cleanShortString(v, 500)),
  utmSource: z
    .string()
    .optional()
    .default('')
    .transform((v) => cleanShortString(v, 100)),
  utmMedium: z
    .string()
    .optional()
    .default('')
    .transform((v) => cleanShortString(v, 100)),
  utmCampaign: z
    .string()
    .optional()
    .default('')
    .transform((v) => cleanShortString(v, 100)),
  siteHost: z
    .string()
    .optional()
    .default('')
    .transform((v) => cleanShortString(v, 160).toLowerCase()),
});

export const ANALYTICS_RANGES = ['today', '7d', '30d', '90d', 'all', 'custom'];
export const ANALYTICS_GRANULARITIES = ['daily', 'weekly', 'monthly'];

const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

export const analyticsOverviewQuerySchema = z.object({
  range: z.enum(ANALYTICS_RANGES).optional().default('30d'),
  granularity: z.enum(ANALYTICS_GRANULARITIES).optional().default('daily'),
  from: z
    .string()
    .optional()
    .default('')
    .refine((v) => !v || isoDatePattern.test(v), 'Invalid from date (YYYY-MM-DD)'),
  to: z
    .string()
    .optional()
    .default('')
    .refine((v) => !v || isoDatePattern.test(v), 'Invalid to date (YYYY-MM-DD)'),
  tz: z
    .string()
    .optional()
    .default('Asia/Kolkata')
    .transform((v) => cleanShortString(v, 64) || 'Asia/Kolkata'),
});
