import mongoose from 'mongoose';
import { getDatabaseStatus } from '../config/database.js';

export function ensureDbConnected(res) {
  if (getDatabaseStatus().status !== 'connected') {
    res.status(503).json({
      success: false,
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Database service is temporarily unavailable',
      },
    });
    return false;
  }
  return true;
}

export function validateObjectId(id, res, label = 'record') {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_ID',
        message: `Invalid ${label} identifier`,
      },
    });
    return false;
  }
  return true;
}

export function parsePagination(query, { defaultLimit = 50, maxLimit = 100 } = {}) {
  const rawPage = Number.parseInt(query?.page, 10);
  const rawLimit = Number.parseInt(query?.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, maxLimit) : defaultLimit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createSlug(input, fallback = 'item') {
  const slug = String(input || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return slug || `${fallback}-${Date.now()}`;
}

export function handleDuplicateKeyError(err, res, next, message = 'A record with this identifier already exists') {
  if (err?.code === 11000) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_RECORD',
        message,
      },
    });
  }
  return next(err);
}
