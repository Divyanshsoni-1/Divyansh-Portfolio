import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Activity } from 'lucide-react';
import { fetchAdminAnalyticsOverview } from '../../api/cmsApi';
import './AdminAnalyticsPanel.css';

const RANGE_OPTIONS = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
  { id: 'all', label: 'All Time' },
  { id: 'custom', label: 'Custom' },
];

const GRANULARITY_OPTIONS = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

function getDefaultBrowserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
}

function getTodayYmd() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDaysAgoYmd(daysAgo) {
  const dt = new Date();
  dt.setDate(dt.getDate() - daysAgo);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatEventTime(value) {
  if (!value) return '—';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function VisitorTrendChart({ series }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const chart = useMemo(() => {
    const width = 760;
    const height = 228;
    const pad = { top: 18, right: 28, bottom: 34, left: 40 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const maxVal = Math.max(
      4,
      ...series.map((point) => Math.max(point.pageViews || 0, point.uniqueVisitors || 0))
    );
    const niceMax = Math.ceil(maxVal * 1.15);
    const stepX = series.length > 0 ? plotW / series.length : plotW;
    const barW = Math.max(4, Math.min(24, stepX * 0.56));

    const points = series.map((item, idx) => {
      const cx = pad.left + idx * stepX + stepX / 2;
      const viewsY = pad.top + plotH - ((item.pageViews || 0) / niceMax) * plotH;
      const uniqueY = pad.top + plotH - ((item.uniqueVisitors || 0) / niceMax) * plotH;
      const returningY = pad.top + plotH - ((item.returningVisitors || 0) / niceMax) * plotH;
      return {
        ...item,
        cx,
        viewsY,
        viewsH: Math.max(0, pad.top + plotH - viewsY),
        uniqueY,
        returningY,
      };
    });

    const uniqueLine = points.map((p) => `${p.cx},${p.uniqueY}`).join(' ');
    const returningLine = points.map((p) => `${p.cx},${p.returningY}`).join(' ');
    const labelEvery = Math.max(1, Math.ceil(points.length / 8));
    const yTicks = [0, Math.round(niceMax / 2), niceMax];

    return { width, height, pad, plotW, plotH, barW, points, uniqueLine, returningLine, labelEvery, yTicks, niceMax };
  }, [series]);

  if (!series || series.length === 0) {
    return (
      <div className="adm-empty-state">
        <h3>No Trend Data Yet</h3>
        <p>Visitor counts and page views will chart here once public traffic is recorded.</p>
      </div>
    );
  }

  const activePoint =
    hoveredIndex !== null && chart.points[hoveredIndex]
      ? chart.points[hoveredIndex]
      : chart.points[chart.points.length - 1];

  return (
    <div className="adm-anl__chart-wrap">
      <svg
        className="adm-anl__svg"
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        role="img"
        aria-label="Visitors and page views over time"
      >
        {chart.yTicks.map((tick) => {
          const y = chart.pad.top + chart.plotH - (tick / chart.niceMax) * chart.plotH;
          return (
            <g key={tick}>
              <line
                x1={chart.pad.left}
                y1={y}
                x2={chart.width - chart.pad.right}
                y2={y}
                stroke="rgba(255, 255, 255, 0.08)"
                strokeDasharray="3 3"
              />
              <text
                x={chart.pad.left - 8}
                y={y + 4}
                textAnchor="end"
                fill="rgba(243, 243, 239, 0.48)"
                fontSize="10"
                fontFamily="monospace"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {chart.points.map((point, idx) => (
          <g key={point.bucket}>
            <rect
              x={point.cx - chart.barW / 2}
              y={point.viewsY}
              width={chart.barW}
              height={point.viewsH}
              fill={
                hoveredIndex === idx
                  ? 'rgba(177, 140, 255, 0.52)'
                  : 'rgba(177, 140, 255, 0.24)'
              }
              stroke="rgba(177, 140, 255, 0.45)"
              strokeWidth="1"
            />
            {(idx === chart.points.length - 1 ||
              (idx % chart.labelEvery === 0 &&
                chart.points[chart.points.length - 1].cx - point.cx >= 48)) && (
              <text
                x={point.cx}
                y={chart.height - 10}
                textAnchor={idx === chart.points.length - 1 && chart.points.length > 4 ? 'end' : 'middle'}
                fill="rgba(243, 243, 239, 0.5)"
                fontSize="10"
                fontFamily="monospace"
              >
                {point.label}
              </text>
            )}
          </g>
        ))}

        {chart.points.length > 1 && (
          <>
            <polyline
              fill="none"
              stroke="#b18cff"
              strokeWidth="2"
              points={chart.uniqueLine}
            />
            <polyline
              fill="none"
              stroke="#a5f37e"
              strokeWidth="1.75"
              strokeDasharray="4 3"
              points={chart.returningLine}
            />
          </>
        )}

        {chart.points.map((point, idx) => (
          <g key={`pt-${point.bucket}`}>
            <circle
              cx={point.cx}
              cy={point.uniqueY}
              r={hoveredIndex === idx ? 4.5 : 2.8}
              fill="#b18cff"
            />
            <circle
              cx={point.cx}
              cy={point.returningY}
              r={hoveredIndex === idx ? 4 : 2.3}
              fill="#a5f37e"
            />
            <rect
              x={point.cx - Math.max(chart.barW, 12) / 2}
              y={chart.pad.top}
              width={Math.max(chart.barW, 14)}
              height={chart.plotH + 14}
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          </g>
        ))}
      </svg>

      {activePoint && (
        <div className="adm-anl__tooltip">
          <span>
            <strong>{activePoint.label}</strong> ({activePoint.bucket})
          </span>
          <span>
            Page Views: <strong>{activePoint.pageViews}</strong> · Unique Visitors:{' '}
            <strong>{activePoint.uniqueVisitors}</strong> · Returning:{' '}
            <strong>{activePoint.returningVisitors}</strong> · New:{' '}
            <strong>{activePoint.newVisitors}</strong>
          </span>
        </div>
      )}
    </div>
  );
}

export default function AdminAnalyticsPanel({ onSessionExpired }) {
  const [range, setRange] = useState('30d');
  const [granularity, setGranularity] = useState('daily');
  const [customFrom, setCustomFrom] = useState(() => getDaysAgoYmd(29));
  const [customTo, setCustomTo] = useState(() => getTodayYmd());
  const [appliedCustom, setAppliedCustom] = useState({
    from: getDaysAgoYmd(29),
    to: getTodayYmd(),
  });

  const timezone = useMemo(() => getDefaultBrowserTimezone(), []);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const loadAnalytics = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMessage('');

      try {
        const query = {
          range,
          granularity,
          tz: timezone,
          ...(range === 'custom'
            ? { from: appliedCustom.from, to: appliedCustom.to }
            : {}),
        };
        const data = await fetchAdminAnalyticsOverview(query);
        setAnalytics(data?.analytics || null);
      } catch (err) {
        if (err?.status === 401) {
          onSessionExpired?.();
        } else {
          setErrorMessage(err?.message || 'Unable to load website visitor analytics.');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [range, granularity, timezone, appliedCustom, onSessionExpired]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadAnalytics();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAnalytics]);

  const handleApplyCustom = (event) => {
    event.preventDefault();
    setAppliedCustom({
      from: customFrom || getDaysAgoYmd(29),
      to: customTo || getTodayYmd(),
    });
  };

  const summary = analytics?.summary || {};
  const series = analytics?.series || [];
  const topPages = analytics?.topPages || [];
  const topCategories = analytics?.topCategories || [];
  const trafficSources = analytics?.trafficSources || [];
  const topReferrers = analytics?.topReferrers || [];
  const devices = analytics?.devices || [];
  const recentActivity = analytics?.recentActivity || [];

  const maxPageViews = Math.max(1, ...topPages.map((item) => item.views || 0));
  const maxCategoryViews = Math.max(1, ...topCategories.map((item) => item.views || 0));
  const maxSourceSessions = Math.max(1, ...trafficSources.map((item) => item.sessions || 0));

  const rangeTotal = summary.rangeUniqueVisitors || 0;
  const newShare = rangeTotal > 0 ? Math.round(((summary.rangeNewVisitors || 0) / rangeTotal) * 100) : 0;
  const retShare = rangeTotal > 0 ? Math.max(0, 100 - newShare) : 0;

  return (
    <div className="adm-anl">
      {/* Controls & Date Range Bar */}
      <div className="adm-anl__toolbar">
        <div className="adm-anl__filter-group" role="group" aria-label="Date range filter">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`adm-anl__pill-btn ${range === opt.id ? 'is-active' : ''}`}
              onClick={() => setRange(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="adm-cms__toolbar-right">
          <div className="adm-anl__filter-group" role="group" aria-label="Chart granularity">
            {GRANULARITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`adm-anl__pill-btn ${granularity === opt.id ? 'is-active' : ''}`}
                onClick={() => setGranularity(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="adm-cms__btn"
            onClick={() => loadAnalytics({ silent: true })}
            disabled={loading || refreshing}
          >
            <RefreshCw size={14} className={refreshing ? 'is-spinning' : ''} aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {range === 'custom' && (
        <form className="adm-anl__custom-dates" onSubmit={handleApplyCustom}>
          <div className="adm-anl__date-field">
            <label className="adm-field__label" htmlFor="anl-from">From Date</label>
            <input
              id="anl-from"
              type="date"
              className="adm-input"
              value={customFrom}
              max={customTo || undefined}
              onChange={(e) => setCustomFrom(e.target.value)}
            />
          </div>
          <div className="adm-anl__date-field">
            <label className="adm-field__label" htmlFor="anl-to">To Date</label>
            <input
              id="anl-to"
              type="date"
              className="adm-input"
              value={customTo}
              min={customFrom || undefined}
              max={getTodayYmd()}
              onChange={(e) => setCustomTo(e.target.value)}
            />
          </div>
          <button type="submit" className="adm-cms__primary-btn">
            Apply Range
          </button>
          <span className="adm-anl__tz-note">Timezone: {analytics?.meta?.timezone || timezone}</span>
        </form>
      )}

      {errorMessage && (
        <div className="adm-cms__media-note" role="alert">
          <span>{errorMessage}</span>
        </div>
      )}

      {loading && !analytics ? (
        <div className="adm-panel">
          <div className="adm-empty-state">
            <h3>Loading Visitor Analytics...</h3>
            <p>Aggregating anonymous traffic telemetry from MongoDB.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Overview KPI Cards */}
          <section className="adm-anl__kpi-grid" aria-label="Visitor summary cards">
            <article className="adm-stat-card">
              <span className="adm-stat-card__label">Active Visitors (5m)</span>
              <strong className="adm-stat-card__value">
                <span className="adm-anl__live-row">
                  <span className="adm-status-dot" aria-hidden="true" />
                  <span>{summary.activeVisitorsNow ?? 0}</span>
                </span>
              </strong>
              <span className="adm-stat-card__sub">Currently browsing public routes</span>
            </article>

            <article className="adm-stat-card">
              <span className="adm-stat-card__label">Total Unique Visitors</span>
              <strong className="adm-stat-card__value">{summary.totalUniqueVisitors ?? 0}</strong>
              <span className="adm-stat-card__sub">
                {summary.returningVisitors ?? 0} returning all time
              </span>
            </article>

            <article className="adm-stat-card">
              <span className="adm-stat-card__label">Total Page Views</span>
              <strong className="adm-stat-card__value">{summary.totalPageViews ?? 0}</strong>
              <span className="adm-stat-card__sub">
                Avg {summary.avgPagesPerVisitor ?? 0} pages / visitor
              </span>
            </article>

            <article className="adm-stat-card">
              <span className="adm-stat-card__label">Today&apos;s Visitors</span>
              <strong className="adm-stat-card__value">{summary.todayVisitors ?? 0}</strong>
              <span className="adm-stat-card__sub">
                7d: {summary.last7DaysVisitors ?? 0} · 30d: {summary.last30DaysVisitors ?? 0}
              </span>
            </article>

            <article className="adm-stat-card">
              <span className="adm-stat-card__label">Period Visitors</span>
              <strong className="adm-stat-card__value">{summary.rangeUniqueVisitors ?? 0}</strong>
              <span className="adm-stat-card__sub">
                {summary.rangeReturningVisitors ?? 0} returning · {summary.rangeNewVisitors ?? 0} new
              </span>
            </article>

            <article className="adm-stat-card">
              <span className="adm-stat-card__label">Period Page Views</span>
              <strong className="adm-stat-card__value">{summary.rangePageViews ?? 0}</strong>
              <span className="adm-stat-card__sub">
                Avg {summary.rangeAvgPagesPerVisitor ?? 0} / visitor · {summary.totalSessions ?? 0} sessions
              </span>
            </article>
          </section>

          {/* Daily / Weekly / Monthly Graph */}
          <section className="adm-anl__panel" aria-labelledby="anl-trend-heading">
            <div className="adm-anl__panel-head">
              <div>
                <span className="adm-eyebrow">
                  VISITOR &amp; VIEW TRENDS // {analytics?.meta?.startDate} TO {analytics?.meta?.endDate}
                </span>
                <h2 id="anl-trend-heading" className="adm-anl__panel-title">
                  {granularity === 'monthly'
                    ? 'Monthly Traffic Overview'
                    : granularity === 'weekly'
                    ? 'Weekly Traffic Overview'
                    : 'Daily Traffic Overview'}
                </h2>
              </div>

              <div className="adm-anl__legend">
                <span className="adm-anl__legend-item">
                  <span className="adm-anl__swatch adm-anl__swatch--views" aria-hidden="true" />
                  <span>Page Views</span>
                </span>
                <span className="adm-anl__legend-item">
                  <span className="adm-anl__swatch adm-anl__swatch--unique" aria-hidden="true" />
                  <span>Unique Visitors</span>
                </span>
                <span className="adm-anl__legend-item">
                  <span className="adm-anl__swatch adm-anl__swatch--returning" aria-hidden="true" />
                  <span>Returning</span>
                </span>
              </div>
            </div>

            <VisitorTrendChart series={series} />
          </section>

          {/* Unique vs Returning & Traffic Sources */}
          <div className="adm-anl__two-col">
            <section className="adm-anl__panel" aria-labelledby="anl-audience-heading">
              <div className="adm-anl__panel-head">
                <div>
                  <span className="adm-eyebrow">AUDIENCE COMPOSITION</span>
                  <h2 id="anl-audience-heading" className="adm-anl__panel-title">
                    Unique vs Returning Visitors
                  </h2>
                </div>
              </div>

              {rangeTotal === 0 ? (
                <div className="adm-empty-state">
                  <h3>No Sessions in Selected Range</h3>
                  <p>Visit public portfolio routes to populate audience splits.</p>
                </div>
              ) : (
                <>
                  <div className="adm-anl__split-bar" role="img" aria-label={`New ${newShare}% vs Returning ${retShare}%`}>
                    <div className="adm-anl__split-new" style={{ width: `${newShare}%` }} />
                    <div className="adm-anl__split-ret" style={{ width: `${retShare}%` }} />
                  </div>
                  <div className="adm-anl__split-meta">
                    <span>
                      New Visitors: <strong>{summary.rangeNewVisitors}</strong> ({newShare}%)
                    </span>
                    <span>
                      Returning Visitors: <strong>{summary.rangeReturningVisitors}</strong> ({retShare}%)
                    </span>
                  </div>
                </>
              )}

              <div className="adm-anl__subblock">
                <p className="adm-anl__subhead">Device Breakdown (Coarse, Zero PII)</p>
                {devices.length === 0 ? (
                  <p className="adm-anl__tz-note">No session device data in selected range.</p>
                ) : (
                  <div className="adm-anl__chip-row">
                    {devices.map((d) => (
                      <span key={d.deviceType} className="adm-anl__device-chip">
                        {d.deviceType.toUpperCase()}: {d.sessions} ({d.sharePercent}%)
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {topReferrers.length > 0 && (
                <div className="adm-anl__subblock">
                  <p className="adm-anl__subhead">Top Referral Domains &amp; UTM Sources</p>
                  <div className="adm-anl__chip-row">
                    {topReferrers.map((ref) => (
                      <span key={`${ref.trafficSource}-${ref.domain}`} className="adm-anl__device-chip">
                        {ref.domain} ({ref.sessions})
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="adm-anl__panel" aria-labelledby="anl-sources-heading">
              <div className="adm-anl__panel-head">
                <div>
                  <span className="adm-eyebrow">ACQUISITION CHANNELS</span>
                  <h2 id="anl-sources-heading" className="adm-anl__panel-title">
                    Traffic Sources
                  </h2>
                </div>
              </div>

              <div className="adm-anl__bar-list">
                {trafficSources.map((src) => {
                  const widthPct = src.sessions > 0 ? Math.max(4, Math.round((src.sessions / maxSourceSessions) * 100)) : 0;
                  return (
                    <div key={src.source} className="adm-anl__bar-item">
                      <div className="adm-anl__bar-top">
                        <span className="adm-anl__bar-name">{src.source}</span>
                        <span className="adm-anl__bar-stats">
                          {src.sessions} sessions · {src.uniqueVisitors} visitors ({src.sharePercent}%)
                        </span>
                      </div>
                      <div className="adm-anl__track">
                        <div className="adm-anl__fill" style={{ width: `${widthPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Most Visited Pages & Portfolio Categories */}
          <div className="adm-anl__two-col">
            <section className="adm-anl__panel" aria-labelledby="anl-pages-heading">
              <div className="adm-anl__panel-head">
                <div>
                  <span className="adm-eyebrow">ROUTE PERFORMANCE</span>
                  <h2 id="anl-pages-heading" className="adm-anl__panel-title">
                    Most Visited Pages
                  </h2>
                </div>
              </div>

              {topPages.length === 0 ? (
                <div className="adm-empty-state">
                  <h3>No Page Views Recorded</h3>
                  <p>Public route visits will rank here once visitors open the site.</p>
                </div>
              ) : (
                <div className="adm-anl__bar-list">
                  {topPages.map((page) => {
                    const widthPct = Math.max(4, Math.round((page.views / maxPageViews) * 100));
                    return (
                      <div key={page.path} className="adm-anl__bar-item">
                        <div className="adm-anl__bar-top">
                          <span>
                            <span className="adm-anl__bar-name">{page.pageLabel}</span>
                            <span className="adm-anl__bar-path">{page.path}</span>
                          </span>
                          <span className="adm-anl__bar-stats">
                            {page.views} views · {page.uniqueVisitors} visitors ({page.sharePercent}%)
                          </span>
                        </div>
                        <div className="adm-anl__track">
                          <div className="adm-anl__fill" style={{ width: `${widthPct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="adm-anl__panel" aria-labelledby="anl-categories-heading">
              <div className="adm-anl__panel-head">
                <div>
                  <span className="adm-eyebrow">ARCHIVE ENGAGEMENT</span>
                  <h2 id="anl-categories-heading" className="adm-anl__panel-title">
                    Portfolio &amp; Photo Categories
                  </h2>
                </div>
              </div>

              {topCategories.length === 0 ? (
                <div className="adm-empty-state">
                  <h3>No Category Filter Views Yet</h3>
                  <p>
                    Selecting archive sections (Concerts &amp; Live Music, Celebrities &amp; Events,
                    Travel, Nature, Portraits) on Photography logs engagement here.
                  </p>
                </div>
              ) : (
                <div className="adm-anl__bar-list">
                  {topCategories.map((cat) => {
                    const widthPct = Math.max(4, Math.round((cat.views / maxCategoryViews) * 100));
                    return (
                      <div key={cat.category} className="adm-anl__bar-item">
                        <div className="adm-anl__bar-top">
                          <span className="adm-anl__bar-name">{cat.categoryLabel}</span>
                          <span className="adm-anl__bar-stats">
                            {cat.views} views · {cat.uniqueVisitors} visitors ({cat.sharePercent}%)
                          </span>
                        </div>
                        <div className="adm-anl__track">
                          <div className="adm-anl__fill adm-anl__fill--lime" style={{ width: `${widthPct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Recent Visitor Activity */}
          <section className="adm-anl__panel" aria-labelledby="anl-recent-heading">
            <div className="adm-anl__panel-head">
              <div>
                <span className="adm-eyebrow">ANONYMIZED TELEMETRY STREAM (ZERO PII)</span>
                <h2 id="anl-recent-heading" className="adm-anl__panel-title">
                  Recent Visitor Activity
                </h2>
              </div>
              <span className="adm-anl__tz-note">
                Timezone: {analytics?.meta?.timezone || timezone}
              </span>
            </div>

            {recentActivity.length === 0 ? (
              <div className="adm-empty-state">
                <div className="adm-empty-state__icon" aria-hidden="true">
                  <Activity size={20} strokeWidth={1.6} />
                </div>
                <h3>No Visitor Activity Yet</h3>
                <p>Recent anonymized page views and category selections will appear here.</p>
              </div>
            ) : (
              <div className="adm-anl__table-wrap">
                <table className="adm-anl__table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Page / Category</th>
                      <th>Source</th>
                      <th>Device</th>
                      <th>Visitor</th>
                      <th>Session</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentActivity.map((ev) => (
                      <tr key={ev.id}>
                        <td>
                          <span className={`adm-cms__pill ${ev.eventType === 'category_view' ? 'is-featured' : 'is-live'}`}>
                            {ev.eventType === 'category_view' ? 'Category' : 'Page View'}
                          </span>
                        </td>
                        <td>
                          <span className="adm-anl__cell-strong">
                            {ev.categoryLabel || ev.pageLabel}
                          </span>
                          <span className="adm-anl__bar-path">{ev.path}</span>
                        </td>
                        <td>
                          {ev.trafficSource}
                          {ev.referrerDomain ? ` (${ev.referrerDomain})` : ''}
                        </td>
                        <td className="adm-anl__mono">{ev.deviceType}</td>
                        <td>
                          <span className="adm-badge">
                            {ev.isReturning ? 'Returning' : 'New'}
                          </span>
                        </td>
                        <td className="adm-anl__mono">#{ev.sessionShortId || '—'}</td>
                        <td className="adm-anl__mono">{formatEventTime(ev.occurredAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
