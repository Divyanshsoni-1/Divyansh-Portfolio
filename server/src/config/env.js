import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ENV_PATH = path.resolve(__dirname, '../../.env');

// Always load server/.env regardless of working directory (root vs server/)
dotenv.config({ path: SERVER_ENV_PATH });

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseOrigins(rawOrigins) {
  const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
  if (!rawOrigins || typeof rawOrigins !== 'string') {
    return defaultOrigins;
  }

  const parsed = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return parsed.length > 0 ? parsed : defaultOrigins;
}

function hasPlaceholderUri(uri) {
  return (
    !uri ||
    uri.includes('<username>') ||
    uri.includes('<password>') ||
    uri.includes('<cluster-url>')
  );
}

function parseSameSite(rawValue, isProduction) {
  const normalized = typeof rawValue === 'string' ? rawValue.trim().toLowerCase() : '';
  if (normalized === 'lax' || normalized === 'strict' || normalized === 'none') {
    return normalized;
  }
  return 'lax';
}

const isProduction = process.env.NODE_ENV === 'production';
const sessionCookieSameSite = parseSameSite(process.env.SESSION_COOKIE_SAMESITE, isProduction);
const sessionCookieSecure =
  isProduction ||
  process.env.SESSION_COOKIE_SECURE === 'true' ||
  sessionCookieSameSite === 'none';

const rawMongoUri = typeof process.env.MONGODB_URI === 'string' ? process.env.MONGODB_URI.trim() : '';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: parsePositiveInt(process.env.PORT, 5000),
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  mongodbUri: hasPlaceholderUri(rawMongoUri) ? '' : rawMongoUri,
  mongodbConfigured: !hasPlaceholderUri(rawMongoUri),
  rateLimitWindowMs: parsePositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  rateLimitMax: parsePositiveInt(process.env.RATE_LIMIT_MAX, 300),
  loginRateLimitWindowMs: parsePositiveInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  loginRateLimitMax: parsePositiveInt(process.env.LOGIN_RATE_LIMIT_MAX, 10),
  enquiryRateLimitWindowMs: parsePositiveInt(process.env.ENQUIRY_RATE_LIMIT_WINDOW_MS, 60 * 60 * 1000),
  enquiryRateLimitMax: parsePositiveInt(process.env.ENQUIRY_RATE_LIMIT_MAX, 10),
  analyticsRateLimitWindowMs: parsePositiveInt(process.env.ANALYTICS_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
  analyticsRateLimitMax: parsePositiveInt(process.env.ANALYTICS_RATE_LIMIT_MAX, 240),
  sessionCookieName:
    typeof process.env.SESSION_COOKIE_NAME === 'string' && process.env.SESSION_COOKIE_NAME.trim()
      ? process.env.SESSION_COOKIE_NAME.trim()
      : 'dp_admin_session',
  sessionTtlMs: parsePositiveInt(process.env.SESSION_TTL_HOURS, 24 * 7) * 60 * 60 * 1000,
  sessionCookieSameSite,
  sessionCookieSecure,
  jsonBodyLimit: process.env.JSON_BODY_LIMIT || '100kb',
  trustProxy: process.env.TRUST_PROXY === 'true',
};
