import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

mongoose.set('sanitizeFilter', true);

function sanitizeMongoMessage(message) {
  if (typeof message !== 'string') {
    return 'Unknown database error';
  }
  return message.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[REDACTED_MONGODB_URI]');
}

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log('[db] MongoDB connected');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`[db] MongoDB connection error: ${sanitizeMongoMessage(err?.message)}`);
  });
}

/**
 * Returns non-sensitive MongoDB connection telemetry for health checks.
 */
export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;

  if (!env.mongodbConfigured && readyState === 0) {
    return {
      configured: false,
      status: 'not_configured',
      readyState,
    };
  }

  return {
    configured: env.mongodbConfigured,
    status: READY_STATE_LABELS[readyState] || 'unknown',
    readyState,
  };
}

/**
 * Connects to MongoDB via Mongoose when a non-placeholder MONGODB_URI is provided.
 */
export async function connectDatabase() {
  registerConnectionListeners();

  if (!env.mongodbConfigured) {
    console.warn(
      '[db] MONGODB_URI is not configured in server/.env. Starting API without active database connection.'
    );
    return { connected: false, configured: false };
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    return { connected: true, configured: true };
  } catch (err) {
    console.error(`[db] Failed to connect to MongoDB: ${sanitizeMongoMessage(err?.message)}`);
    return { connected: false, configured: true };
  }
}

/**
 * Closes any active or pending Mongoose connection during graceful shutdown.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState === 0) {
    return;
  }

  await mongoose.disconnect();
}
