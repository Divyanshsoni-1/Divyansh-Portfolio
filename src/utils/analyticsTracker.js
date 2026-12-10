import { API_BASE_URL } from '../api/client';

const VISITOR_STORAGE_KEY = 'dp_analytics_vid';
const SESSION_STORAGE_KEY = 'dp_analytics_sid';
const SESSION_LAST_ACTIVE_KEY = 'dp_analytics_last_ts';
const SESSION_ATTR_KEY = 'dp_analytics_attr';
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;
const DEDUPE_MS = 2500;

let fallbackVisitorId = '';
let fallbackSessionId = '';
let fallbackLastActive = 0;
let fallbackAttribution = null;

const recentDispatches = new Map();

function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  const randomPart = Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}

function safeStorageGet(storage, key) {
  try {
    return storage?.getItem(key) || '';
  } catch {
    return '';
  }
}

function safeStorageSet(storage, key, value) {
  try {
    storage?.setItem(key, value);
  } catch {
    // Storage may be blocked in strict privacy modes
  }
}

function getOrCreateVisitorId() {
  if (typeof window === 'undefined') return generateId('v');
  const existing = safeStorageGet(window.localStorage, VISITOR_STORAGE_KEY);
  if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
    return existing;
  }
  if (!fallbackVisitorId) {
    fallbackVisitorId = generateId('v');
  }
  safeStorageSet(window.localStorage, VISITOR_STORAGE_KEY, fallbackVisitorId);
  return fallbackVisitorId;
}

function getOrCreateSessionId() {
  if (typeof window === 'undefined') return generateId('s');
  const now = Date.now();
  const storedId = safeStorageGet(window.sessionStorage, SESSION_STORAGE_KEY);
  const storedLast = Number.parseInt(
    safeStorageGet(window.sessionStorage, SESSION_LAST_ACTIVE_KEY),
    10
  );

  if (
    storedId &&
    /^[a-zA-Z0-9_-]{8,80}$/.test(storedId) &&
    Number.isFinite(storedLast) &&
    now - storedLast < SESSION_TIMEOUT_MS
  ) {
    safeStorageSet(window.sessionStorage, SESSION_LAST_ACTIVE_KEY, String(now));
    return storedId;
  }

  if (fallbackSessionId && now - fallbackLastActive < SESSION_TIMEOUT_MS && !storedId) {
    fallbackLastActive = now;
    return fallbackSessionId;
  }

  const nextId = generateId('s');
  fallbackSessionId = nextId;
  fallbackLastActive = now;
  safeStorageSet(window.sessionStorage, SESSION_STORAGE_KEY, nextId);
  safeStorageSet(window.sessionStorage, SESSION_LAST_ACTIVE_KEY, String(now));
  safeStorageSet(window.sessionStorage, SESSION_ATTR_KEY, '');
  fallbackAttribution = null;
  return nextId;
}

function getSessionAttribution(searchString = '') {
  if (typeof window === 'undefined') {
    return { referrer: '', utmSource: '', utmMedium: '', utmCampaign: '', siteHost: '' };
  }

  const cachedRaw = safeStorageGet(window.sessionStorage, SESSION_ATTR_KEY);
  if (cachedRaw) {
    try {
      return JSON.parse(cachedRaw);
    } catch {
      // Re-compute below if JSON corrupted
    }
  }

  if (fallbackAttribution) {
    return fallbackAttribution;
  }

  const params = new URLSearchParams(searchString || window.location.search || '');
  const attribution = {
    referrer: (document.referrer || '').slice(0, 500),
    utmSource: (params.get('utm_source') || '').slice(0, 100),
    utmMedium: (params.get('utm_medium') || '').slice(0, 100),
    utmCampaign: (params.get('utm_campaign') || '').slice(0, 100),
    siteHost: (window.location.host || '').slice(0, 160),
  };

  fallbackAttribution = attribution;
  safeStorageSet(window.sessionStorage, SESSION_ATTR_KEY, JSON.stringify(attribution));
  return attribution;
}

function normalizePath(rawPath) {
  if (typeof rawPath !== 'string' || !rawPath.trim()) return '/';
  const cleaned = rawPath.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') return '/';
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return withLeading.length > 1 ? withLeading.replace(/\/+$/, '') : '/';
}

function isAdminRoute(path) {
  return path === '/admin' || path.startsWith('/admin/');
}

function sendAnalyticsPayload({
  eventType,
  path,
  search = '',
  category = '',
  categoryLabel = '',
}) {
  if (typeof window === 'undefined') return;

  const normalizedPath = normalizePath(path);
  if (isAdminRoute(normalizedPath)) return;

  const normalizedCategory = String(category || '').trim().toLowerCase();
  const dedupeKey = `${eventType}|${normalizedPath}|${normalizedCategory}`;
  const now = Date.now();
  const prevSentAt = recentDispatches.get(dedupeKey) || 0;
  if (now - prevSentAt < DEDUPE_MS) {
    return;
  }
  recentDispatches.set(dedupeKey, now);

  const visitorId = getOrCreateVisitorId();
  const sessionId = getOrCreateSessionId();
  const attribution = getSessionAttribution(search);

  const payload = {
    eventId: generateId('ev'),
    visitorId,
    sessionId,
    eventType,
    path: normalizedPath,
    category: normalizedCategory,
    categoryLabel: String(categoryLabel || '').trim(),
    referrer: attribution.referrer,
    utmSource: attribution.utmSource,
    utmMedium: attribution.utmMedium,
    utmCampaign: attribution.utmCampaign,
    siteHost: attribution.siteHost,
  };

  const endpoint = `${API_BASE_URL}/api/analytics/collect`;
  try {
    fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {
      // Fail silently so analytics never affects portfolio UX
    });
  } catch {
    // Fail silently
  }
}

export function trackPageView(pathname, search = '') {
  sendAnalyticsPayload({
    eventType: 'pageview',
    path: pathname,
    search,
  });
}

export function trackCategoryView({ path = '/photography', category, categoryLabel = '' }) {
  if (!category || category === 'all') return;
  sendAnalyticsPayload({
    eventType: 'category_view',
    path,
    category,
    categoryLabel,
  });
}
