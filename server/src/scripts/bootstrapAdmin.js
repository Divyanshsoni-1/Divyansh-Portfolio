import { z } from 'zod';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { Admin } from '../models/Admin.js';
import { hashPassword } from '../services/passwordService.js';

const PLACEHOLDER_PASSWORDS = new Set([
  'change-this-strong-password',
  'changeme',
  'password',
  'admin123',
]);

const bootstrapEmailSchema = z.string().trim().min(1).max(254).email().transform((v) => v.toLowerCase());

async function runBootstrap() {
  if (!env.mongodbConfigured) {
    console.error('[bootstrap] MONGODB_URI is not configured in server/.env.');
    process.exitCode = 1;
    return;
  }

  const rawEmail = typeof process.env.ADMIN_EMAIL === 'string' ? process.env.ADMIN_EMAIL : '';
  const rawPassword = typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD : '';

  const parsedEmail = bootstrapEmailSchema.safeParse(rawEmail);
  if (!parsedEmail.success || parsedEmail.data === 'admin@example.com') {
    console.error('[bootstrap] Set a valid non-placeholder ADMIN_EMAIL in server/.env.');
    process.exitCode = 1;
    return;
  }

  if (
    rawPassword.length < 12 ||
    rawPassword.length > 128 ||
    PLACEHOLDER_PASSWORDS.has(rawPassword.toLowerCase()) ||
    rawPassword.includes('<')
  ) {
    console.error(
      '[bootstrap] Set a strong ADMIN_PASSWORD (12-128 chars, non-placeholder) in server/.env.'
    );
    process.exitCode = 1;
    return;
  }

  const dbResult = await connectDatabase();
  if (!dbResult.connected) {
    console.error('[bootstrap] Could not connect to MongoDB.');
    process.exitCode = 1;
    return;
  }

  const existingCount = await Admin.countDocuments();
  if (existingCount > 0) {
    console.warn('[bootstrap] An admin account already exists. Duplicate creation prevented.');
    return;
  }

  const passwordHash = await hashPassword(rawPassword);
  await Admin.create({
    email: parsedEmail.data,
    passwordHash,
    role: 'admin',
  });

  console.log('[bootstrap] Initial admin account created successfully.');
}

try {
  await runBootstrap();
} catch (err) {
  console.error(`[bootstrap] Failed: ${err?.message || 'Unknown error'}`);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
