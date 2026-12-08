import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;
let baseUrl;
let httpServer;
let Admin;
let Enquiry;
let hashPassword;
let env;

function extractCookiePair(setCookieHeaders) {
  const cookieLine = (setCookieHeaders || []).find((header) =>
    header.startsWith(`${env.sessionCookieName}=`)
  );
  if (!cookieLine) return '';
  return cookieLine.split(';')[0];
}

describe('Phase 4 Enquiries API & CMS Security', () => {
  let adminCookie = '';
  let createdId = '';

  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    process.env.NODE_ENV = 'development';
    process.env.MONGODB_URI = uri;
    process.env.CORS_ORIGIN = 'http://localhost:5173';
    process.env.ENQUIRY_RATE_LIMIT_MAX = '5';
    process.env.ENQUIRY_RATE_LIMIT_WINDOW_MS = '60000';

    ({ env } = await import('../src/config/env.js'));
    const { connectDatabase } = await import('../src/config/database.js');
    ({ Admin } = await import('../src/models/Admin.js'));
    ({ Enquiry } = await import('../src/models/Enquiry.js'));
    ({ hashPassword } = await import('../src/services/passwordService.js'));
    const { createApp } = await import('../src/app.js');

    const dbResult = await connectDatabase();
    assert.equal(dbResult.connected, true);
    await Admin.syncIndexes();
    await Enquiry.syncIndexes();

    await Admin.create({
      email: 'cms.enquiries@example.com',
      passwordHash: await hashPassword('EnquiriesTest#Pass2026'),
      role: 'admin',
    });

    const app = createApp();
    httpServer = http.createServer(app);
    await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
    const addr = httpServer.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'cms.enquiries@example.com',
        password: 'EnquiriesTest#Pass2026',
      }),
    });
    assert.equal(loginRes.status, 200);
    adminCookie = extractCookiePair(loginRes.headers.getSetCookie());
    assert.ok(adminCookie);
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

  it('rejects honeypot spam submissions without saving to MongoDB', async () => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Spam Bot',
        email: 'bot@spam.example',
        subject: 'Buy links',
        message: 'Visit spam site',
        companyWebsite: 'https://spam.example',
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error.code, 'SPAM_DETECTED');
    assert.equal(await Enquiry.countDocuments(), 0);
  });

  it('validates and rejects malformed public enquiry payloads', async () => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '   ',
        email: 'not-an-email',
        subject: '',
        message: '',
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  it('requires authentication on all admin enquiry endpoints', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();

    const listRes = await fetch(`${baseUrl}/api/admin/enquiries`);
    assert.equal(listRes.status, 401);

    const getRes = await fetch(`${baseUrl}/api/admin/enquiries/${fakeId}`);
    assert.equal(getRes.status, 401);

    const patchRes = await fetch(`${baseUrl}/api/admin/enquiries/${fakeId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Contacted' }),
    });
    assert.equal(patchRes.status, 401);

    const deleteRes = await fetch(`${baseUrl}/api/admin/enquiries/${fakeId}`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 401);
  });

  it('creates public enquiry, sanitizes input, and defaults status to New', async () => {
    const res = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: '  Aarav   Mehta\u0000 ',
        email: '  AARAV@Brand.IN ',
        subject: '  Concert Photography Coverage  ',
        message: "Hi Divyansh,\nLooking to book a festival shoot.",
      }),
    });

    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.enquiry.name, 'Aarav Mehta');
    assert.equal(body.enquiry.email, 'aarav@brand.in');
    assert.equal(body.enquiry.status, 'New');
    createdId = body.enquiry.id;

    // Seed one second enquiry to test filtering & search cleanly
    const secondRes = await fetch(`${baseUrl}/api/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Riya Sharma',
        email: 'riya@studio.example',
        subject: 'Social media retainer',
        message: 'Interested in monthly social campaign management.',
      }),
    });
    assert.equal(secondRes.status, 201);
  });

  it('lists, filters by status/search, and views single enquiry for authenticated admin', async () => {
    const listRes = await fetch(`${baseUrl}/api/admin/enquiries`, {
      headers: { Cookie: adminCookie },
    });
    const listBody = await listRes.json();
    assert.equal(listRes.status, 200);
    assert.equal(listBody.enquiries.length, 2);
    assert.equal(listBody.counts.All, 2);
    assert.equal(listBody.counts.New, 2);

    const searchRes = await fetch(`${baseUrl}/api/admin/enquiries?search=Aarav`, {
      headers: { Cookie: adminCookie },
    });
    const searchBody = await searchRes.json();
    assert.equal(searchRes.status, 200);
    assert.equal(searchBody.enquiries.length, 1);
    assert.equal(searchBody.enquiries[0].email, 'aarav@brand.in');

    // Special regex characters must be escaped cleanly without error
    const regexRes = await fetch(`${baseUrl}/api/admin/enquiries?search=${encodeURIComponent('(test+[*')}`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(regexRes.status, 200);

    const detailRes = await fetch(`${baseUrl}/api/admin/enquiries/${createdId}`, {
      headers: { Cookie: adminCookie },
    });
    const detailBody = await detailRes.json();
    assert.equal(detailRes.status, 200);
    assert.equal(detailBody.enquiry.subject, 'Concert Photography Coverage');
    assert.match(detailBody.enquiry.message, /Looking to book a festival shoot\./);

    const invalidIdRes = await fetch(`${baseUrl}/api/admin/enquiries/not-an-objectid`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(invalidIdRes.status, 400);
  });

  it('updates enquiry status across workflow states and rejects invalid statuses', async () => {
    for (const nextStatus of ['Contacted', 'Replied', 'Archived']) {
      const patchRes = await fetch(`${baseUrl}/api/admin/enquiries/${createdId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminCookie,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const patchBody = await patchRes.json();
      assert.equal(patchRes.status, 200);
      assert.equal(patchBody.enquiry.status, nextStatus);
    }

    const filteredRes = await fetch(`${baseUrl}/api/admin/enquiries?status=Archived`, {
      headers: { Cookie: adminCookie },
    });
    const filteredBody = await filteredRes.json();
    assert.equal(filteredRes.status, 200);
    assert.equal(filteredBody.enquiries.length, 1);
    assert.equal(filteredBody.counts.Archived, 1);
    assert.equal(filteredBody.counts.New, 1);

    const badStatusRes = await fetch(`${baseUrl}/api/admin/enquiries/${createdId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({ status: 'Unknown' }),
    });
    assert.equal(badStatusRes.status, 400);
  });

  it('deletes enquiry for authenticated admin and returns 404 afterward', async () => {
    const deleteRes = await fetch(`${baseUrl}/api/admin/enquiries/${createdId}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    const deleteBody = await deleteRes.json();
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteBody.deletedId, createdId);

    const missingGetRes = await fetch(`${baseUrl}/api/admin/enquiries/${createdId}`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(missingGetRes.status, 404);
  });

  it('enforces public enquiry submission rate limiting', async () => {
    let lastStatus = 0;
    let lastBody = null;

    for (let i = 0; i < 6; i += 1) {
      const res = await fetch(`${baseUrl}/api/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Visitor',
          email: 'visitor@example.com',
          subject: 'General query',
          message: 'Checking rate limit',
        }),
      });
      lastStatus = res.status;
      lastBody = await res.json();
      if (lastStatus === 429) break;
    }

    assert.equal(lastStatus, 429);
    assert.equal(lastBody.error.code, 'ENQUIRY_RATE_LIMIT_EXCEEDED');
  });
});
