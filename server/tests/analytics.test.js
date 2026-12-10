import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;
let baseUrl;
let httpServer;
let Admin;
let AnalyticsVisitor;
let AnalyticsSession;
let AnalyticsEvent;
let hashPassword;
let env;
let recordAnalyticsEvent;

function extractCookiePair(setCookieHeaders) {
  const cookieLine = (setCookieHeaders || []).find((header) =>
    header.startsWith(`${env.sessionCookieName}=`)
  );
  if (!cookieLine) return '';
  return cookieLine.split(';')[0];
}

describe('Website Visitor Analytics API & Privacy Controls', () => {
  let adminCookie = '';

  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();

    process.env.NODE_ENV = 'development';
    process.env.MONGODB_URI = uri;
    process.env.CORS_ORIGIN = 'http://localhost:5173';
    process.env.RATE_LIMIT_MAX = '500';
    process.env.ANALYTICS_RATE_LIMIT_MAX = '500';

    ({ env } = await import('../src/config/env.js'));
    const { connectDatabase } = await import('../src/config/database.js');
    ({ Admin } = await import('../src/models/Admin.js'));
    ({ AnalyticsVisitor } = await import('../src/models/AnalyticsVisitor.js'));
    ({ AnalyticsSession } = await import('../src/models/AnalyticsSession.js'));
    ({ AnalyticsEvent } = await import('../src/models/AnalyticsEvent.js'));
    ({ hashPassword } = await import('../src/services/passwordService.js'));
    ({ recordAnalyticsEvent } = await import('../src/services/analyticsService.js'));
    const { createApp } = await import('../src/app.js');

    const dbResult = await connectDatabase();
    assert.equal(dbResult.connected, true);
    await Promise.all([
      Admin.syncIndexes(),
      AnalyticsVisitor.syncIndexes(),
      AnalyticsSession.syncIndexes(),
      AnalyticsEvent.syncIndexes(),
    ]);

    await Admin.create({
      email: 'analytics.admin@example.com',
      passwordHash: await hashPassword('Analytics#Pass2026'),
      role: 'admin',
    });

    const app = createApp();
    httpServer = http.createServer(app);
    await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${httpServer.address().port}`;

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'analytics.admin@example.com',
        password: 'Analytics#Pass2026',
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

  it('requires admin authentication for analytics stats and exposes no public read endpoint', async () => {
    const unauthOverview = await fetch(`${baseUrl}/api/admin/analytics/overview`);
    assert.equal(unauthOverview.status, 401);

    const bogusCookieOverview = await fetch(`${baseUrl}/api/admin/analytics/overview`, {
      headers: { Cookie: `${env.sessionCookieName}=tampered_cookie` },
    });
    assert.equal(bogusCookieOverview.status, 401);

    const publicGetCollect = await fetch(`${baseUrl}/api/analytics/collect`);
    assert.equal(publicGetCollect.status, 404);
  });

  it('validates payloads, ignores admin routes, and prevents duplicate events', async () => {
    const invalidRes = await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId: 'bad', visitorId: 'short' }),
    });
    assert.equal(invalidRes.status, 400);

    const adminPathRes = await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: 'ev_admin_ignored_1',
        visitorId: 'vis_admin_ignored_1',
        sessionId: 'ses_admin_ignored_1',
        eventType: 'pageview',
        path: '/admin/dashboard',
      }),
    });
    assert.equal(adminPathRes.status, 202);
    const adminBody = await adminPathRes.json();
    assert.equal(adminBody.recorded, false);
    assert.equal(adminBody.ignored, true);

    const firstRes = await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
      },
      body: JSON.stringify({
        eventId: 'ev_home_unique_001',
        visitorId: 'vis_alpha_0001',
        sessionId: 'ses_alpha_0001',
        eventType: 'pageview',
        path: '/',
      }),
    });
    assert.equal(firstRes.status, 202);
    assert.equal((await firstRes.json()).recorded, true);

    // Same eventId replay -> blocked
    const replayRes = await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: 'ev_home_unique_001',
        visitorId: 'vis_alpha_0001',
        sessionId: 'ses_alpha_0001',
        eventType: 'pageview',
        path: '/',
      }),
    });
    assert.equal(replayRes.status, 202);
    const replayJson = await replayRes.json();
    assert.equal(replayJson.recorded, false);
    assert.equal(replayJson.duplicate, true);

    // Different eventId, same session & path within dedupe window -> blocked
    const strictModeDupRes = await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: 'ev_home_strictmode_002',
        visitorId: 'vis_alpha_0001',
        sessionId: 'ses_alpha_0001',
        eventType: 'pageview',
        path: '/',
      }),
    });
    assert.equal(strictModeDupRes.status, 202);
    const dupJson = await strictModeDupRes.json();
    assert.equal(dupJson.recorded, false);
    assert.equal(dupJson.duplicate, true);
  });

  it('tracks unique vs returning visitors, categories, traffic sources, and stores no PII/IPs', async () => {
    // Visitor alpha second page in session 1
    await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: 'ev_alpha_photo_001',
        visitorId: 'vis_alpha_0001',
        sessionId: 'ses_alpha_0001',
        eventType: 'pageview',
        path: '/photography',
      }),
    });

    // Returning visitor alpha starts Session 2
    await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: 'ev_alpha_ret_001',
        visitorId: 'vis_alpha_0001',
        sessionId: 'ses_alpha_0002',
        eventType: 'pageview',
        path: '/about',
        referrer: 'https://www.linkedin.com/in/divyansh-soni/',
      }),
    });

    // Visitor beta from Instagram views /photography & Concerts & Live Music category
    await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148',
      },
      body: JSON.stringify({
        eventId: 'ev_beta_ig_001',
        visitorId: 'vis_beta_0002',
        sessionId: 'ses_beta_0001',
        eventType: 'pageview',
        path: '/photography',
        utmSource: 'instagram',
        utmMedium: 'social',
      }),
    });
    await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: 'ev_beta_cat_001',
        visitorId: 'vis_beta_0002',
        sessionId: 'ses_beta_0001',
        eventType: 'category_view',
        path: '/photography',
        category: 'concerts-live-music',
        categoryLabel: 'Concerts & Live Music',
      }),
    });

    // Visitor gamma from Google, visitor delta from other referral
    await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: 'ev_gamma_google_001',
        visitorId: 'vis_gamma_0003',
        sessionId: 'ses_gamma_0001',
        eventType: 'pageview',
        path: '/contact',
        referrer: 'https://www.google.co.in/search?q=divyansh+soni',
      }),
    });
    await fetch(`${baseUrl}/api/analytics/collect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: 'ev_delta_ref_001',
        visitorId: 'vis_delta_0004',
        sessionId: 'ses_delta_0001',
        eventType: 'pageview',
        path: '/tech',
        referrer: 'https://creativejournal.example.org/showcase',
      }),
    });

    const overviewRes = await fetch(
      `${baseUrl}/api/admin/analytics/overview?range=today&granularity=daily&tz=Asia/Kolkata`,
      { headers: { Cookie: adminCookie } }
    );
    assert.equal(overviewRes.status, 200);
    const { analytics } = await overviewRes.json();

    assert.equal(analytics.summary.totalUniqueVisitors, 4);
    assert.equal(analytics.summary.returningVisitors, 1);
    assert.equal(analytics.summary.totalPageViews, 6);
    assert.equal(analytics.summary.todayVisitors, 4);
    assert.equal(analytics.summary.activeVisitorsNow, 4);
    assert.equal(analytics.summary.rangeUniqueVisitors, 4);
    assert.equal(analytics.summary.rangeReturningVisitors, 1);
    assert.equal(analytics.summary.rangeNewVisitors, 3);
    assert.equal(analytics.summary.avgPagesPerVisitor, 1.5);

    const pageMap = Object.fromEntries(analytics.topPages.map((p) => [p.path, p]));
    assert.equal(pageMap['/photography'].views, 2);
    assert.equal(pageMap['/photography'].uniqueVisitors, 2);
    assert.equal(pageMap['/contact'].views, 1);

    assert.equal(analytics.topCategories.length, 1);
    assert.equal(analytics.topCategories[0].category, 'concerts-live-music');
    assert.equal(analytics.topCategories[0].categoryLabel, 'Concerts & Live Music');

    const srcMap = Object.fromEntries(analytics.trafficSources.map((s) => [s.source, s.sessions]));
    assert.equal(srcMap.Direct, 1);
    assert.equal(srcMap.LinkedIn, 1);
    assert.equal(srcMap.Instagram, 1);
    assert.equal(srcMap.Google, 1);
    assert.equal(srcMap['Other Referral'], 1);

    // Ensure no raw IP or userAgent field is stored or returned
    const rawVisitor = await AnalyticsVisitor.findOne({ visitorId: 'vis_beta_0002' }).lean();
    assert.equal(rawVisitor.ip, undefined);
    assert.equal(rawVisitor.userAgent, undefined);
    assert.equal(rawVisitor.deviceType, 'mobile');
  });

  it('supports date range filters, granularities (daily/weekly/monthly), and invalid query rejection', async () => {
    const now = new Date();
    const daysAgo10 = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
    const daysAgo45 = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000);

    await recordAnalyticsEvent({
      payload: {
        eventId: 'ev_hist_10d',
        visitorId: 'vis_hist_10d',
        sessionId: 'ses_hist_10d',
        eventType: 'pageview',
        path: '/experience',
        referrer: '',
      },
      now: daysAgo10,
    });

    await recordAnalyticsEvent({
      payload: {
        eventId: 'ev_hist_45d',
        visitorId: 'vis_hist_45d',
        sessionId: 'ses_hist_45d',
        eventType: 'pageview',
        path: '/skills',
        referrer: '',
      },
      now: daysAgo45,
    });

    const res7d = await fetch(`${baseUrl}/api/admin/analytics/overview?range=7d&granularity=daily`, {
      headers: { Cookie: adminCookie },
    });
    const data7d = (await res7d.json()).analytics;
    assert.equal(data7d.summary.totalUniqueVisitors, 6);
    assert.equal(data7d.summary.last7DaysVisitors, 4);
    assert.equal(data7d.summary.last30DaysVisitors, 5);
    assert.equal(data7d.summary.rangeUniqueVisitors, 4);
    assert.equal(data7d.summary.activeVisitorsNow, 4);

    const resMonthlyAll = await fetch(
      `${baseUrl}/api/admin/analytics/overview?range=all&granularity=monthly`,
      { headers: { Cookie: adminCookie } }
    );
    assert.equal(resMonthlyAll.status, 200);
    const dataMonthly = (await resMonthlyAll.json()).analytics;
    assert.equal(dataMonthly.summary.rangeUniqueVisitors, 6);
    assert.ok(dataMonthly.series.length >= 2);

    const resWeekly = await fetch(
      `${baseUrl}/api/admin/analytics/overview?range=30d&granularity=weekly`,
      { headers: { Cookie: adminCookie } }
    );
    assert.equal(resWeekly.status, 200);
    assert.ok((await resWeekly.json()).analytics.series.length >= 4);

    const from12 = new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const to8 = new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const resCustom = await fetch(
      `${baseUrl}/api/admin/analytics/overview?range=custom&from=${from12}&to=${to8}&tz=UTC`,
      { headers: { Cookie: adminCookie } }
    );
    assert.equal(resCustom.status, 200);
    const customAnalytics = (await resCustom.json()).analytics;
    assert.equal(customAnalytics.summary.rangeUniqueVisitors, 1);

    const badQueryRes = await fetch(
      `${baseUrl}/api/admin/analytics/overview?range=invalid_range`,
      { headers: { Cookie: adminCookie } }
    );
    assert.equal(badQueryRes.status, 400);
  });
});
