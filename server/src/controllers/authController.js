import { env } from '../config/env.js';
import { getDatabaseStatus } from '../config/database.js';
import { Admin } from '../models/Admin.js';
import { verifyPassword } from '../services/passwordService.js';
import {
  clearSessionCookie,
  createSession,
  invalidateSession,
  setSessionCookie,
} from '../services/sessionService.js';

export async function loginAdmin(req, res, next) {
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

    const { email, password } = req.validatedBody;
    const admin = await Admin.findOne({ email }).select('+passwordHash');

    const passwordMatches = await verifyPassword(admin?.passwordHash || '', password);
    if (!admin || !passwordMatches) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
        },
      });
    }

    const { rawToken, expiresAt } = await createSession(admin._id, req.get('user-agent'));
    admin.lastLoginAt = new Date();
    await admin.save();

    setSessionCookie(res, rawToken, expiresAt);

    return res.status(200).json({
      success: true,
      admin: admin.toSafeJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function logoutAdmin(req, res, next) {
  try {
    const rawToken = req.cookies?.[env.sessionCookieName];
    if (rawToken && getDatabaseStatus().status === 'connected') {
      await invalidateSession(rawToken);
    }

    clearSessionCookie(res);

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (err) {
    return next(err);
  }
}

export function getCurrentAdmin(req, res) {
  return res.status(200).json({
    success: true,
    admin: req.admin,
  });
}
