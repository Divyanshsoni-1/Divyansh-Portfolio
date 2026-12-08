import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;
let baseUrl;
let httpServer;
let Admin;
let Session;
let hashPassword;
let env;

function extractSessionCookie(setCookieHeaders) {
  const cookieLine = (setCookieHeaders || []).find((header) =>
    header.startsWith(`${env.sessionCookieName}=`)
  );
  if (!cookieLine) return null;
  const [nameValue] = cookieLine.split(';');
  const eqIndex = nameValue.indexOf('=');
  return {
    rawLine: cookieLine,
    pair: nameValue,
    value: decodeURIComponent(nameValue.slice(eqIndex + 1)),
  };
}

describe('Phase 2 Admin Authentication API & Security', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    process.env.NODE_ENV = 'development';
    process.env.MONGODB_URI = uri;
    process.env.CORS_ORIGIN = 'http://localhost:5173';
    process.env.LOGIN_RATE_LIMIT_MAX = '4';
    process.env.LOGIN_RATE_LIMIT_WINDOW_MS = '60000';

    ({ env } = await import('../src/config/env.js'));
    const { connectDatabase } = await import('../src/config/database.js');
    ({ Admin } = await import('../src/models/Admin.js'));
    ({ Session } = await import('../src/models/Session.js'));
    ({ hashPassword } = await import('../src/services/passwordService.js'));
    const { createApp } = await import('../src/app.js');

    const dbResult = await connectDatabase();
    assert.equal(dbResult.connected, true);
    await Admin.syncIndexes();
    await Session.syncIndexes();

    const passwordHash = await hashPassword('StrongPortfolio#Pass2026');
    await Admin.create({
      email: 'admin.test@example.com',
      passwordHash,
      role: 'admin',
    });

    const app = createApp();
    httpServer = http.createServer(app);
    await new Promise((resolve) => {
      httpServer.listen(0, '127.0.0.1', resolve);
    });
    const addr = httpServer.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    if (httpServer) {
      await new Promise((resolve, reject) => {
        httpServer.close((err) => (err ? reject(err) : resolve()));
      });
    }
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    if (mongod) {
      await mongod.stop();
    }
  });

  it('GET /api/health reports connected database without leaking credentials', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.database.status, 'connected');
    assert.equal(body.database.configured, true);
    assert.equal(JSON.stringify(body).includes('127.0.0.1'), false);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  });

  it('enforces unique normalized email index and hides passwordHash on Admin model', async () => {
    await assert.rejects(
      Admin.create({
        email: '  ADMIN.TEST@Example.COM ',
        passwordHash: await hashPassword('AnotherStrong#Pass2026'),
      }),
      (err) => err?.code === 11000
    );

    const found = await Admin.findOne({ email: 'admin.test@example.com' });
    assert.equal(found.passwordHash, undefined);
    const serialized = JSON.stringify(found);
    assert.equal(serialized.includes('passwordHash'), false);
  });

  it('does not expose a public registration endpoint', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'attacker@example.com',
        password: 'SomePassword123!',
      }),
    });

    assert.equal(res.status, 404);
  });

  it('rejects unauthenticated and bogus-cookie requests to GET /api/auth/me', async () => {
    const resNoCookie = await fetch(`${baseUrl}/api/auth/me`);
    const bodyNoCookie = await resNoCookie.json();
    assert.equal(resNoCookie.status, 401);
    assert.equal(bodyNoCookie.error.code, 'UNAUTHENTICATED');
    assert.equal(resNoCookie.headers.get('cache-control'), 'no-store');

    const resBadCookie = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `${env.sessionCookieName}=tampered-invalid-token` },
    });
    assert.equal(resBadCookie.status, 401);
  });

  it('rejects missing or invalid login inputs via Zod validation', async () => {
    const missingRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const missingBody = await missingRes.json();
    assert.equal(missingRes.status, 400);
    assert.equal(missingBody.error.code, 'VALIDATION_ERROR');

    const invalidEmailRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: 'StrongPortfolio#Pass2026' }),
    });
    const invalidEmailBody = await invalidEmailRes.json();
    assert.equal(invalidEmailRes.status, 400);
    assert.equal(invalidEmailBody.error.code, 'VALIDATION_ERROR');
  });

  it('rejects incorrect password without setting a session cookie', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin.test@example.com',
        password: 'WrongPassword!123',
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.error.code, 'INVALID_CREDENTIALS');
    assert.equal(extractSessionCookie(res.headers.getSetCookie()), null);
  });

  it('supports credentialed CORS for allowed origins and blocks untrusted origins', async () => {
    const allowedRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(allowedRes.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.equal(allowedRes.headers.get('access-control-allow-credentials'), 'true');

    const deniedRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Origin: 'https://malicious.example' },
    });
    assert.equal(deniedRes.status, 403);
  });

  it('logs in with Argon2id, stores hashed MongoDB session, reads /me, and invalidates on logout', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:5173',
      },
      body: JSON.stringify({
        email: '  ADMIN.TEST@Example.COM ',
        password: 'StrongPortfolio#Pass2026',
      }),
    });
    const loginBody = await loginRes.json();

    assert.equal(loginRes.status, 200);
    assert.equal(loginBody.success, true);
    assert.equal(loginBody.admin.email, 'admin.test@example.com');
    assert.equal(loginBody.admin.role, 'admin');
    assert.equal('passwordHash' in loginBody.admin, false);
    assert.equal('token' in loginBody, false);
    assert.equal(loginRes.headers.get('cache-control'), 'no-store');

    const cookie = extractSessionCookie(loginRes.headers.getSetCookie());
    assert.ok(cookie, 'Session cookie must be issued');
    assert.match(cookie.rawLine, /HttpOnly/i);
    assert.match(cookie.rawLine, /SameSite=Lax/i);
    assert.match(cookie.rawLine, /Path=\//i);

    const sessionsInDb = await Session.find({});
    assert.equal(sessionsInDb.length, 1);
    assert.notEqual(sessionsInDb[0].tokenHash, cookie.value);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookie.pair },
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.success, true);
    assert.equal(meBody.admin.email, 'admin.test@example.com');
    assert.equal(meBody.admin.role, 'admin');

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookie.pair },
    });
    const logoutBody = await logoutRes.json();
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutBody.success, true);

    const remainingSessions = await Session.countDocuments();
    assert.equal(remainingSessions, 0);

    const replayMeRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookie.pair },
    });
    assert.equal(replayMeRes.status, 401);
  });

  it('enforces login rate limiting after repeated failed attempts', async () => {
    let lastStatus = 0;
    let lastBody = null;

    for (let i = 0; i < 6; i += 1) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin.test@example.com',
          password: 'WrongPassword!999',
        }),
      });
      lastStatus = res.status;
      lastBody = await res.json();
      if (lastStatus === 429) break;
    }

    assert.equal(lastStatus, 429);
    assert.equal(lastBody.error.code, 'LOGIN_RATE_LIMIT_EXCEEDED');
  });

  it('rejects expired sessions even before MongoDB TTL cleanup runs', async () => {
    const admin = await Admin.findOne({ email: 'admin.test@example.com' });
    const expiredRawToken = 'expired-test-session-token';
    const { createHash } = await import('node:crypto');
    const tokenHash = createHash('sha256').update(expiredRawToken).digest('hex');

    await Session.create({
      tokenHash,
      adminId: admin._id,
      expiresAt: new Date(Date.now() - 60_000),
    });

    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `${env.sessionCookieName}=${expiredRawToken}` },
    });
    assert.equal(res.status, 401);
    assert.equal(await Session.countDocuments({ tokenHash }), 0);
  });

  it('bootstrapAdmin creates initial admin once, rejects duplicates, and never logs credentials', async () => {
    const isolatedMongod = await MongoMemoryServer.create();
    const isolatedUri = isolatedMongod.getUri();
    const bootstrapScript = path.resolve(import.meta.dirname, '../src/scripts/bootstrapAdmin.js');
    const bootstrapEmail = 'owner.bootstrap@example.com';
    const bootstrapPass = 'UltraSecureBoot#Pass2026';

    const runBootstrap = () =>
      new Promise((resolve) => {
        const child = spawn(process.execPath, [bootstrapScript], {
          env: {
            ...process.env,
            MONGODB_URI: isolatedUri,
            ADMIN_EMAIL: bootstrapEmail,
            ADMIN_PASSWORD: bootstrapPass,
          },
          stdio: ['ignore', 'pipe', 'pipe'],
        });
        let output = '';
        child.stdout.on('data', (chunk) => { output += chunk.toString(); });
        child.stderr.on('data', (chunk) => { output += chunk.toString(); });
        child.on('exit', (code) => resolve({ code, output }));
      });

    try {
      const firstRun = await runBootstrap();
      assert.equal(firstRun.code, 0);
      assert.match(firstRun.output, /Initial admin account created successfully/i);
      assert.equal(firstRun.output.includes(bootstrapEmail), false);
      assert.equal(firstRun.output.includes(bootstrapPass), false);

      const secondRun = await runBootstrap();
      assert.equal(secondRun.code, 0);
      assert.match(secondRun.output, /already exists/i);
      assert.equal(secondRun.output.includes(bootstrapEmail), false);
      assert.equal(secondRun.output.includes(bootstrapPass), false);
    } finally {
      await isolatedMongod.stop();
    }
  });
});
