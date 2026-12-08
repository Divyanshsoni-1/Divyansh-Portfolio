import { env } from '../config/env.js';
import { getDatabaseStatus } from '../config/database.js';
import { Admin } from '../models/Admin.js';
import {
  clearSessionCookie,
  findActiveSession,
  invalidateSession,
} from '../services/sessionService.js';

function sendUnauthenticated(res, message = 'Authentication required') {
  return res.status(401).json({
    success: false,
    error: {
      code: 'UNAUTHENTICATED',
      message,
    },
  });
}

/**
 * Verifies the HTTP-only session cookie against MongoDB and attaches req.admin.
 */
export async function requireAuth(req, res, next) {
  try {
    if (getDatabaseStatus().status !== 'connected') {
      return res.status(503).json({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Authentication service is temporarily unavailable',
        },
      });
    }

    const rawToken = req.cookies?.[env.sessionCookieName];
    if (!rawToken || typeof rawToken !== 'string') {
      return sendUnauthenticated(res);
    }

    const session = await findActiveSession(rawToken);
    if (!session) {
      clearSessionCookie(res);
      return sendUnauthenticated(res, 'Session is invalid or expired');
    }

    const admin = await Admin.findById(session.adminId).select('-passwordHash').lean();
    if (!admin) {
      await invalidateSession(rawToken);
      clearSessionCookie(res);
      return sendUnauthenticated(res, 'Session is no longer valid');
    }

    req.admin = {
      id: String(admin._id),
      email: admin.email,
      role: admin.role,
      lastLoginAt: admin.lastLoginAt || null,
      createdAt: admin.createdAt,
    };
    req.sessionToken = rawToken;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Restricts access to authenticated users with the admin role.
 */
export function requireAdmin(req, res, next) {
  if (!req.admin || req.admin.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Admin privileges required',
      },
    });
  }

  return next();
}
