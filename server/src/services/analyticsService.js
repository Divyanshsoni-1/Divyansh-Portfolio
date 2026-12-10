import mongoose from 'mongoose';
import { AnalyticsEvent } from '../models/AnalyticsEvent.js';
import { AnalyticsSession } from '../models/AnalyticsSession.js';
import { AnalyticsVisitor, TRAFFIC_SOURCES } from '../models/AnalyticsVisitor.js';

const ACTIVE_WINDOW_MS = 5 * 60 * 1000;
const DEDUPE_WINDOW_MS = 3 * 1000;

export const KNOWN_PUBLIC_ROUTES = {
  '/': 'Home',
  '/about': 'About',
  '/photography': 'Photography',
  '/social-media': 'Social Media',
  '/videography': 'Videography',
  '/tech': 'Tech',
  '/skills': 'Creative Skills',
  '/experience': 'Experience',
  '/contact': 'Contact',
};

export const KNOWN_PHOTOGRAPHY_CATEGORIES = {
  all: 'All Frames',
  'celebrities-events': 'Celebrities & Events',
  'concerts-live-music': 'Concerts & Live Music',
  travel: 'Travel',
  'nature-wildlife': 'Nature & Wildlife',
  commercial: 'Commercial',
  portraits: 'Portraits',
};

const KNOWN_SELF_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  'divyansh-portfolio-website-delta.vercel.app',
]);

export function normalizePublicPath(rawPath) {
  if (typeof rawPath !== 'string') return '/';
  const withoutQuery = rawPath.split('?')[0].split('#')[0].trim();
  if (!withoutQuery || withoutQuery === '/') return '/';
  const ensuredSlash = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  return ensuredSlash.length > 1 ? ensuredSlash.replace(/\/+$/, '') : '/';
}

export function isAdminPath(normalizedPath) {
  return (
    normalizedPath === '/admin' ||
    normalizedPath.startsWith('/admin/') ||
    normalizedPath.startsWith('/api')
  );
}

export function resolvePageLabel(normalizedPath) {
  if (KNOWN_PUBLIC_ROUTES[normalizedPath]) {
    return KNOWN_PUBLIC_ROUTES[normalizedPath];
  }
  return `Other (${normalizedPath})`;
}

export function resolveCategoryLabel(category, providedLabel) {
  if (!category) return '';
  if (providedLabel) return providedLabel;
  if (KNOWN_PHOTOGRAPHY_CATEGORIES[category]) {
    return KNOWN_PHOTOGRAPHY_CATEGORIES[category];
  }
  return category
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function detectCoarseDevice(userAgent) {
  if (typeof userAgent !== 'string' || !userAgent.trim()) return 'unknown';
  const ua = userAgent.toLowerCase();
  if (/(ipad|tablet|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet';
  }
  if (/mobile|iphone|ipod|android.*mobi|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  if (/(mozilla|chrome|safari|firefox|edg|opera)/i.test(ua)) {
    return 'desktop';
  }
  return 'unknown';
}

function extractHostname(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl);
    return (parsed.hostname || '').toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function classifyTrafficSource({ referrer = '', utmSource = '', siteHost = '' }) {
  const cleanUtm = (utmSource || '').trim().toLowerCase();
  if (cleanUtm) {
    if (cleanUtm === 'ig' || cleanUtm.includes('instagram')) {
      return { trafficSource: 'Instagram', referrerDomain: 'instagram.com' };
    }
    if (cleanUtm === 'li' || cleanUtm === 'lnkd' || cleanUtm.includes('linkedin')) {
      return { trafficSource: 'LinkedIn', referrerDomain: 'linkedin.com' };
    }
    if (cleanUtm.includes('google')) {
      return { trafficSource: 'Google', referrerDomain: 'google.com' };
    }
    return { trafficSource: 'Other Referral', referrerDomain: cleanUtm.slice(0, 120) };
  }

  const host = extractHostname(referrer);
  if (!host) {
    return { trafficSource: 'Direct', referrerDomain: '' };
  }

  const normalizedSiteHost = (siteHost || '').split(':')[0].replace(/^www\./, '');
  if (KNOWN_SELF_HOSTS.has(host) || (normalizedSiteHost && host === normalizedSiteHost)) {
    return { trafficSource: 'Direct', referrerDomain: '' };
  }

  if (host === 'instagram.com' || host.endsWith('.instagram.com') || host === 'instagr.am') {
    return { trafficSource: 'Instagram', referrerDomain: host };
  }
  if (host === 'linkedin.com' || host.endsWith('.linkedin.com') || host === 'lnkd.in') {
    return { trafficSource: 'LinkedIn', referrerDomain: host };
  }
  if (host === 'google.com' || /(^|\.)google\.[a-z.]{2,}$/i.test(host)) {
    return { trafficSource: 'Google', referrerDomain: host };
  }

  return { trafficSource: 'Other Referral', referrerDomain: host };
}

export function resolveTimezone(rawTz) {
  const candidate = typeof rawTz === 'string' && rawTz.trim() ? rawTz.trim() : 'Asia/Kolkata';
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: candidate }).format(new Date());
    return candidate;
  } catch {
    return 'UTC';
  }
}

function getZonedDateParts(date, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const map = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      map[part.type] = Number.parseInt(part.value, 10);
    }
  }
  return map;
}

export function getZonedDateString(date, timeZone) {
  const parts = getZonedDateParts(date, timeZone);
  return `${String(parts.year).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

function addDaysToYmd(ymd, deltaDays) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function getMonthRangeList(startYmd, endYmd) {
  const [sy, sm] = startYmd.split('-').map(Number);
  const [ey, em] = endYmd.split('-').map(Number);
  const months = [];
  let y = sy;
  let m = sm;
  let guard = 0;
  while ((y < ey || (y === ey && m <= em)) && guard < 120) {
    months.push(`${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    guard += 1;
  }
  return months;
}

function getIsoWeekKey(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt - yearStart) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function getWeekRangeList(startYmd, endYmd) {
  const seen = new Set();
  const keys = [];
  let current = startYmd;
  let guard = 0;
  while (current <= endYmd && guard < 400) {
    const key = getIsoWeekKey(current);
    if (!seen.has(key)) {
      seen.add(key);
      keys.push(key);
    }
    current = addDaysToYmd(current, 1);
    guard += 1;
  }
  return keys;
}

export function startOfZonedDayUtc(ymd, timeZone) {
  const [y, m, d] = ymd.split('-').map(Number);
  const guess = Date.UTC(y, m - 1, d, 0, 0, 0, 0);

  const firstParts = getZonedDateParts(new Date(guess), timeZone);
  const firstLocalAsUtc = Date.UTC(
    firstParts.year,
    firstParts.month - 1,
    firstParts.day,
    firstParts.hour,
    firstParts.minute,
    firstParts.second,
    0
  );
  const candidate = guess - (firstLocalAsUtc - guess);

  const secondParts = getZonedDateParts(new Date(candidate), timeZone);
  const secondLocalAsUtc = Date.UTC(
    secondParts.year,
    secondParts.month - 1,
    secondParts.day,
    secondParts.hour,
    secondParts.minute,
    secondParts.second,
    0
  );
  return new Date(candidate - (secondLocalAsUtc - guess));
}

export function endOfZonedDayUtc(ymd, timeZone) {
  const nextDay = addDaysToYmd(ymd, 1);
  return new Date(startOfZonedDayUtc(nextDay, timeZone).getTime() - 1);
}

export function resolveDateBounds({ range = '30d', from = '', to = '', tz = 'Asia/Kolkata', now = new Date() }) {
  const timeZone = resolveTimezone(tz);
  const todayYmd = getZonedDateString(now, timeZone);

  if (range === 'all') {
    const fallbackStartYmd = addDaysToYmd(todayYmd, -29);
    return {
      timeZone,
      todayYmd,
      rangeStart: null,
      rangeEnd: now,
      startYmd: fallbackStartYmd,
      endYmd: todayYmd,
    };
  }

  let startYmd = todayYmd;
  let endYmd = todayYmd;

  if (range === 'today') {
    startYmd = todayYmd;
    endYmd = todayYmd;
  } else if (range === '7d') {
    startYmd = addDaysToYmd(todayYmd, -6);
  } else if (range === '30d') {
    startYmd = addDaysToYmd(todayYmd, -29);
  } else if (range === '90d') {
    startYmd = addDaysToYmd(todayYmd, -89);
  } else if (range === 'custom') {
    startYmd = from || addDaysToYmd(todayYmd, -29);
    endYmd = to || todayYmd;
    if (startYmd > endYmd) {
      const swap = startYmd;
      startYmd = endYmd;
      endYmd = swap;
    }
  }

  return {
    timeZone,
    todayYmd,
    rangeStart: startOfZonedDayUtc(startYmd, timeZone),
    rangeEnd: endOfZonedDayUtc(endYmd, timeZone),
    startYmd,
    endYmd,
  };
}

export async function recordAnalyticsEvent({ payload, userAgent = '', now = new Date() }) {
  const normalizedPath = normalizePublicPath(payload.path);
  if (isAdminPath(normalizedPath)) {
    return { recorded: false, ignored: true };
  }

  const eventType = payload.eventType === 'category_view' ? 'category_view' : 'pageview';
  const category = eventType === 'category_view' ? payload.category || '' : '';
  const categoryLabel = resolveCategoryLabel(category, payload.categoryLabel);
  const pageLabel = resolvePageLabel(normalizedPath);
  const dedupeKey = `${payload.sessionId}|${eventType}|${normalizedPath}|${category}`;

  const [existingEventById, recentDuplicate] = await Promise.all([
    AnalyticsEvent.exists({ eventId: payload.eventId }),
    AnalyticsEvent.exists({
      dedupeKey,
      occurredAt: mongoose.trusted({
        $gte: new Date(now.getTime() - DEDUPE_WINDOW_MS),
      }),
    }),
  ]);

  if (existingEventById || recentDuplicate) {
    return { recorded: false, duplicate: true };
  }

  const deviceType = detectCoarseDevice(userAgent);
  const isPageview = eventType === 'pageview';
  const pageInc = isPageview ? 1 : 0;

  let sessionDoc = await AnalyticsSession.findOne({ sessionId: payload.sessionId });

  if (!sessionDoc) {
    const existingVisitor = await AnalyticsVisitor.findOne({ visitorId: payload.visitorId });
    const isReturning = Boolean(existingVisitor);
    const { trafficSource, referrerDomain } = classifyTrafficSource({
      referrer: payload.referrer,
      utmSource: payload.utmSource,
      siteHost: payload.siteHost,
    });

    try {
      sessionDoc = await AnalyticsSession.create({
        sessionId: payload.sessionId,
        visitorId: payload.visitorId,
        isReturning,
        trafficSource,
        referrerDomain,
        utmSource: payload.utmSource || '',
        utmMedium: payload.utmMedium || '',
        utmCampaign: payload.utmCampaign || '',
        entryPath: normalizedPath,
        lastPath: normalizedPath,
        pageViewCount: pageInc,
        deviceType,
        startedAt: now,
        lastActivityAt: now,
      });

      if (existingVisitor) {
        await AnalyticsVisitor.updateOne(
          { _id: existingVisitor._id },
          {
            $inc: { sessionCount: 1, pageViewCount: pageInc },
            $set: {
              lastSeenAt: now,
              lastPath: normalizedPath,
              lastSource: trafficSource,
              deviceType,
            },
          }
        );
      } else {
        try {
          await AnalyticsVisitor.create({
            visitorId: payload.visitorId,
            firstSeenAt: now,
            lastSeenAt: now,
            sessionCount: 1,
            pageViewCount: pageInc,
            lastPath: normalizedPath,
            lastSource: trafficSource,
            deviceType,
          });
        } catch (err) {
          if (err?.code === 11000) {
            await AnalyticsVisitor.updateOne(
              { visitorId: payload.visitorId },
              {
                $inc: { sessionCount: 1, pageViewCount: pageInc },
                $set: { lastSeenAt: now, lastPath: normalizedPath, lastSource: trafficSource },
              }
            );
          } else {
            throw err;
          }
        }
      }
    } catch (err) {
      if (err?.code === 11000) {
        sessionDoc = await AnalyticsSession.findOne({ sessionId: payload.sessionId });
        if (sessionDoc) {
          await AnalyticsSession.updateOne(
            { _id: sessionDoc._id },
            {
              $inc: { pageViewCount: pageInc },
              $set: { lastActivityAt: now, lastPath: normalizedPath },
            }
          );
          await AnalyticsVisitor.updateOne(
            { visitorId: payload.visitorId },
            {
              $inc: { pageViewCount: pageInc },
              $set: { lastSeenAt: now, lastPath: normalizedPath },
            }
          );
        }
      } else {
        throw err;
      }
    }
  } else {
    await Promise.all([
      AnalyticsSession.updateOne(
        { _id: sessionDoc._id },
        {
          $inc: { pageViewCount: pageInc },
          $set: { lastActivityAt: now, lastPath: normalizedPath },
        }
      ),
      AnalyticsVisitor.updateOne(
        { visitorId: payload.visitorId },
        {
          $inc: { pageViewCount: pageInc },
          $set: { lastSeenAt: now, lastPath: normalizedPath },
        }
      ),
    ]);
  }

  try {
    await AnalyticsEvent.create({
      eventId: payload.eventId,
      dedupeKey,
      visitorId: payload.visitorId,
      sessionId: payload.sessionId,
      eventType,
      path: normalizedPath,
      pageLabel,
      category,
      categoryLabel,
      trafficSource: sessionDoc?.trafficSource || 'Direct',
      referrerDomain: sessionDoc?.referrerDomain || '',
      deviceType: sessionDoc?.deviceType || deviceType,
      isReturning: Boolean(sessionDoc?.isReturning),
      occurredAt: now,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return { recorded: false, duplicate: true };
    }
    throw err;
  }

  return { recorded: true, duplicate: false };
}

async function countDistinctVisitorsInEvents(match) {
  const rows = await AnalyticsEvent.aggregate([
    { $match: match },
    { $group: { _id: '$visitorId' } },
    { $count: 'count' },
  ]);
  return rows[0]?.count || 0;
}

function buildDateRangeFilter(rangeStart, rangeEnd) {
  const filter = { $lte: rangeEnd };
  if (rangeStart) {
    filter.$gte = rangeStart;
  }
  return filter;
}

function formatSeriesBucketLabel(bucket, granularity) {
  if (granularity === 'monthly') {
    const [y, m] = bucket.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, 1));
    return dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  if (granularity === 'weekly') {
    return bucket.replace('-', ' · ');
  }
  const [y, m, d] = bucket.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export async function getAnalyticsOverview({
  range = '30d',
  granularity = 'daily',
  from = '',
  to = '',
  tz = 'Asia/Kolkata',
  now = new Date(),
}) {
  const bounds = resolveDateBounds({ range, from, to, tz, now });
  const { timeZone, todayYmd, rangeStart, rangeEnd, startYmd, endYmd } = bounds;

  const todayStartUtc = startOfZonedDayUtc(todayYmd, timeZone);
  const last7StartUtc = startOfZonedDayUtc(addDaysToYmd(todayYmd, -6), timeZone);
  const last30StartUtc = startOfZonedDayUtc(addDaysToYmd(todayYmd, -29), timeZone);
  const fiveMinutesAgo = new Date(now.getTime() - ACTIVE_WINDOW_MS);

  const rangeDateFilter = buildDateRangeFilter(rangeStart, rangeEnd);
  const eventRangeMatch = { occurredAt: rangeDateFilter };
  const pageviewRangeMatch = { eventType: 'pageview', occurredAt: rangeDateFilter };
  const categoryRangeMatch = { eventType: 'category_view', occurredAt: rangeDateFilter, category: { $ne: '' } };
  const sessionRangeMatch = { startedAt: rangeDateFilter };

  let chartStartYmd = startYmd;
  if (range === 'all') {
    const earliest = await AnalyticsEvent.findOne({}, { occurredAt: 1 }).sort({ occurredAt: 1 }).lean();
    if (earliest?.occurredAt) {
      const earliestYmd = getZonedDateString(new Date(earliest.occurredAt), timeZone);
      if (granularity === 'daily') {
        const minDailyStart = addDaysToYmd(todayYmd, -89);
        chartStartYmd = earliestYmd > minDailyStart ? earliestYmd : minDailyStart;
      } else {
        chartStartYmd = earliestYmd;
      }
    }
  }
  const chartStartUtc = startOfZonedDayUtc(chartStartYmd, timeZone);
  const chartDateFormat =
    granularity === 'monthly' ? '%Y-%m' : granularity === 'weekly' ? '%G-W%V' : '%Y-%m-%d';

  const trustedQueryRange = mongoose.trusted(rangeDateFilter);

  const [
    totalUniqueVisitors,
    totalPageViews,
    returningVisitorsTotal,
    activeVisitorsNow,
    todayVisitors,
    last7DaysVisitors,
    last30DaysVisitors,
    rangeVisitorBreakdown,
    rangePageViews,
    seriesAgg,
    topPagesAgg,
    topCategoriesAgg,
    sourcesAgg,
    referrersAgg,
    devicesAgg,
    recentEvents,
  ] = await Promise.all([
    AnalyticsVisitor.countDocuments(),
    AnalyticsEvent.countDocuments({ eventType: 'pageview' }),
    AnalyticsVisitor.countDocuments({ sessionCount: mongoose.trusted({ $gte: 2 }) }),
    AnalyticsVisitor.countDocuments({ lastSeenAt: mongoose.trusted({ $gte: fiveMinutesAgo }) }),
    countDistinctVisitorsInEvents({ occurredAt: { $gte: todayStartUtc, $lte: now } }),
    countDistinctVisitorsInEvents({ occurredAt: { $gte: last7StartUtc, $lte: now } }),
    countDistinctVisitorsInEvents({ occurredAt: { $gte: last30StartUtc, $lte: now } }),
    AnalyticsEvent.aggregate([
      { $match: eventRangeMatch },
      { $group: { _id: '$visitorId' } },
      {
        $lookup: {
          from: 'analytics_visitors',
          localField: '_id',
          foreignField: 'visitorId',
          as: 'visitor',
        },
      },
      { $unwind: { path: '$visitor', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: null,
          uniqueVisitors: { $sum: 1 },
          returningVisitors: {
            $sum: {
              $cond: [{ $gte: [{ $ifNull: ['$visitor.sessionCount', 1] }, 2] }, 1, 0],
            },
          },
        },
      },
    ]),
    AnalyticsEvent.countDocuments({ eventType: 'pageview', occurredAt: trustedQueryRange }),
    AnalyticsEvent.aggregate([
      {
        $match: {
          occurredAt: { $gte: chartStartUtc, $lte: rangeEnd },
        },
      },
      {
        $addFields: {
          bucket: {
            $dateToString: {
              format: chartDateFormat,
              date: '$occurredAt',
              timezone: timeZone,
            },
          },
        },
      },
      {
        $group: {
          _id: { bucket: '$bucket', visitorId: '$visitorId' },
          pageViews: {
            $sum: { $cond: [{ $eq: ['$eventType', 'pageview'] }, 1, 0] },
          },
          hadReturningFlag: { $max: { $cond: ['$isReturning', 1, 0] } },
        },
      },
      {
        $lookup: {
          from: 'analytics_visitors',
          localField: '_id.visitorId',
          foreignField: 'visitorId',
          as: 'visitor',
        },
      },
      { $unwind: { path: '$visitor', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: '$_id.bucket',
          pageViews: { $sum: '$pageViews' },
          uniqueVisitors: { $sum: 1 },
          returningVisitors: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ['$hadReturningFlag', 1] },
                    { $gte: [{ $ifNull: ['$visitor.sessionCount', 1] }, 2] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    AnalyticsEvent.aggregate([
      { $match: pageviewRangeMatch },
      {
        $group: {
          _id: '$path',
          pageLabel: { $first: '$pageLabel' },
          views: { $sum: 1 },
          visitors: { $addToSet: '$visitorId' },
        },
      },
      {
        $project: {
          _id: 0,
          path: '$_id',
          pageLabel: 1,
          views: 1,
          uniqueVisitors: { $size: '$visitors' },
        },
      },
      { $sort: { views: -1, uniqueVisitors: -1, path: 1 } },
    ]),
    AnalyticsEvent.aggregate([
      { $match: categoryRangeMatch },
      {
        $group: {
          _id: '$category',
          categoryLabel: { $first: '$categoryLabel' },
          views: { $sum: 1 },
          visitors: { $addToSet: '$visitorId' },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          categoryLabel: 1,
          views: 1,
          uniqueVisitors: { $size: '$visitors' },
        },
      },
      { $sort: { views: -1, uniqueVisitors: -1 } },
    ]),
    AnalyticsSession.aggregate([
      { $match: sessionRangeMatch },
      {
        $group: {
          _id: '$trafficSource',
          sessions: { $sum: 1 },
          pageViews: { $sum: '$pageViewCount' },
          visitors: { $addToSet: '$visitorId' },
        },
      },
      {
        $project: {
          _id: 0,
          source: '$_id',
          sessions: 1,
          pageViews: 1,
          uniqueVisitors: { $size: '$visitors' },
        },
      },
    ]),
    AnalyticsSession.aggregate([
      { $match: { ...sessionRangeMatch, referrerDomain: { $ne: '' } } },
      {
        $group: {
          _id: '$referrerDomain',
          trafficSource: { $first: '$trafficSource' },
          sessions: { $sum: 1 },
        },
      },
      { $sort: { sessions: -1 } },
      { $limit: 8 },
      {
        $project: {
          _id: 0,
          domain: '$_id',
          trafficSource: 1,
          sessions: 1,
        },
      },
    ]),
    AnalyticsSession.aggregate([
      { $match: sessionRangeMatch },
      {
        $group: {
          _id: '$deviceType',
          sessions: { $sum: 1 },
        },
      },
      { $sort: { sessions: -1 } },
    ]),
    AnalyticsEvent.find({ occurredAt: trustedQueryRange }).sort({ occurredAt: -1 }).limit(20).exec(),
  ]);

  const rangeUniqueVisitors = rangeVisitorBreakdown[0]?.uniqueVisitors || 0;
  const rangeReturningVisitors = rangeVisitorBreakdown[0]?.returningVisitors || 0;
  const rangeNewVisitors = Math.max(0, rangeUniqueVisitors - rangeReturningVisitors);

  const avgPagesPerVisitor =
    totalUniqueVisitors > 0 ? Number((totalPageViews / totalUniqueVisitors).toFixed(2)) : 0;
  const rangeAvgPagesPerVisitor =
    rangeUniqueVisitors > 0 ? Number((rangePageViews / rangeUniqueVisitors).toFixed(2)) : 0;

  let expectedBuckets = [];
  if (granularity === 'monthly') {
    expectedBuckets = getMonthRangeList(chartStartYmd, endYmd);
  } else if (granularity === 'weekly') {
    expectedBuckets = getWeekRangeList(chartStartYmd, endYmd);
  } else {
    let cur = chartStartYmd;
    let guard = 0;
    while (cur <= endYmd && guard < 120) {
      expectedBuckets.push(cur);
      cur = addDaysToYmd(cur, 1);
      guard += 1;
    }
  }

  const seriesMap = new Map(seriesAgg.map((row) => [row._id, row]));
  const series = expectedBuckets.map((bucket) => {
    const row = seriesMap.get(bucket);
    const uniqueCount = row?.uniqueVisitors || 0;
    const returningCount = Math.min(uniqueCount, row?.returningVisitors || 0);
    return {
      bucket,
      label: formatSeriesBucketLabel(bucket, granularity),
      uniqueVisitors: uniqueCount,
      returningVisitors: returningCount,
      newVisitors: Math.max(0, uniqueCount - returningCount),
      pageViews: row?.pageViews || 0,
    };
  });

  const topPages = topPagesAgg.map((row) => ({
    ...row,
    sharePercent:
      rangePageViews > 0 ? Math.round((row.views / rangePageViews) * 100) : 0,
  }));

  const totalCategoryViews = topCategoriesAgg.reduce((sum, item) => sum + item.views, 0);
  const topCategories = topCategoriesAgg.map((row) => ({
    ...row,
    sharePercent:
      totalCategoryViews > 0 ? Math.round((row.views / totalCategoryViews) * 100) : 0,
  }));

  const totalSessions = sourcesAgg.reduce((sum, item) => sum + item.sessions, 0);
  const sourceMap = new Map(sourcesAgg.map((row) => [row.source, row]));
  const trafficSources = TRAFFIC_SOURCES.map((sourceName) => {
    const found = sourceMap.get(sourceName);
    const sessions = found?.sessions || 0;
    return {
      source: sourceName,
      sessions,
      pageViews: found?.pageViews || 0,
      uniqueVisitors: found?.uniqueVisitors || 0,
      sharePercent: totalSessions > 0 ? Math.round((sessions / totalSessions) * 100) : 0,
    };
  }).sort((a, b) => b.sessions - a.sessions);

  const devices = devicesAgg.map((row) => ({
    deviceType: row._id || 'unknown',
    sessions: row.sessions,
    sharePercent: totalSessions > 0 ? Math.round((row.sessions / totalSessions) * 100) : 0,
  }));

  return {
    summary: {
      totalUniqueVisitors,
      totalPageViews,
      todayVisitors,
      last7DaysVisitors,
      last30DaysVisitors,
      returningVisitors: returningVisitorsTotal,
      activeVisitorsNow,
      avgPagesPerVisitor,
      rangeUniqueVisitors,
      rangePageViews,
      rangeReturningVisitors,
      rangeNewVisitors,
      rangeAvgPagesPerVisitor,
      totalSessions,
    },
    series,
    topPages,
    topCategories,
    trafficSources,
    topReferrers: referrersAgg,
    devices,
    recentActivity: recentEvents.map((event) => event.toSafeJSON()),
    meta: {
      range,
      granularity,
      timezone: timeZone,
      startDate: chartStartYmd,
      endDate: endYmd,
      generatedAt: now.toISOString(),
    },
  };
}
