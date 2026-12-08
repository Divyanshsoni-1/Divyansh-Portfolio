import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { Session } from '../models/Session.js';

function hashSessionToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.sessionCookieSecure,
    sameSite: env.sessionCookieSameSite,
    path: '/',
  };
}

/**
 * Creates a server-managed MongoDB session storing only the SHA-256 token hash.
 */
export async function createSession(adminId, userAgent = '') {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + env.sessionTtlMs);
  const normalizedUa = typeof userAgent === 'string' ? userAgent.slice(0, 300) : '';

  await Session.create({
    tokenHash,
    adminId,
    expiresAt,
    userAgent: normalizedUa,
  });

  return { rawToken, expiresAt };
}

/**
 * Looks up a valid, non-expired session in MongoDB by hashed token.
 */
export async function findActiveSession(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const session = await Session.findOne({ tokenHash }).lean();
  if (!session) {
    return null;
  }

  if (!session.expiresAt || session.expiresAt <= new Date()) {
    await Session.deleteOne({ _id: session._id });
    return null;
  }

  return session;
}

/**
 * Deletes the session from MongoDB so the cookie can no longer be reused.
 */
export async function invalidateSession(rawToken) {
  if (!rawToken || typeof rawToken !== 'string') {
    return;
  }

  const tokenHash = hashSessionToken(rawToken);
  await Session.deleteOne({ tokenHash });
}

export function setSessionCookie(res, rawToken, expiresAt) {
  res.cookie(env.sessionCookieName, rawToken, {
    ...getSessionCookieOptions(),
    expires: expiresAt,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(env.sessionCookieName, getSessionCookieOptions());
}
