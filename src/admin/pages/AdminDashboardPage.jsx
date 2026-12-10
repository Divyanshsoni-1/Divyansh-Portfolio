import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Inbox,
  Menu,
  RefreshCw,
} from 'lucide-react';
import { fetchAdminDashboardStats } from '../../api/cmsApi';
import { CMS_SECTIONS, PORTFOLIO_OVERVIEW_IDS } from '../adminConfig';
import AdminAnalyticsPanel from '../components/AdminAnalyticsPanel';
import AdminEnquiriesPanel from '../components/AdminEnquiriesPanel';
import AdminExperiencePanel from '../components/AdminExperiencePanel';
import AdminPhotographyPanel from '../components/AdminPhotographyPanel';
import AdminSettingsPanel from '../components/AdminSettingsPanel';
import AdminSidebar from '../components/AdminSidebar';
import AdminSkillsPanel from '../components/AdminSkillsPanel';
import AdminSocialPanel from '../components/AdminSocialPanel';
import AdminTechPanel from '../components/AdminTechPanel';
import AdminVideographyPanel from '../components/AdminVideographyPanel';
import { useAuth } from '../context/AuthContext';
import '../styles/AdminShared.css';
import '../styles/AdminCmsModules.css';
import './AdminDashboardPage.css';

function formatTimestamp(value) {
  if (!value) return 'Current session';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Current session';
  return parsed.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function AdminDashboardPage() {
  const { admin, logout, verifySession } = useAuth();
  const navigate = useNavigate();

  const [activeSectionId, setActiveSectionId] = useState('dashboard');
  const [selectedEnquiryId, setSelectedEnquiryId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sessionStatusNote, setSessionStatusNote] = useState('');
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recentLoading, setRecentLoading] = useState(true);
  const [recentError, setRecentError] = useState('');

  const handleSessionExpired = useCallback(async () => {
    await verifySession({ silent: true });
    navigate('/admin', {
      replace: true,
      state: { notice: 'Your session expired or was revoked. Please sign in again.' },
    });
  }, [verifySession, navigate]);

  useEffect(() => {
    if (activeSectionId !== 'dashboard') return undefined;

    let cancelled = false;
    const loadDashboard = async () => {
      setRecentLoading(true);
      setRecentError('');
      try {
        const data = await fetchAdminDashboardStats();
        if (!cancelled) {
          setDashboardStats(data?.stats || null);
          const list = Array.isArray(data?.recentEnquiries) ? data.recentEnquiries : [];
          setRecentEnquiries(list.slice(0, 4));
        }
      } catch (err) {
        if (!cancelled) {
          if (err?.status === 401) {
            handleSessionExpired();
          } else {
            setRecentError(err?.message || 'Unable to load dashboard statistics.');
          }
        }
      } finally {
        if (!cancelled) {
          setRecentLoading(false);
        }
      }
    };

    const timer = window.setTimeout(loadDashboard, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeSectionId, handleSessionExpired]);

  const activeSection =
    CMS_SECTIONS.find((section) => section.id === activeSectionId) || CMS_SECTIONS[0];
  const overviewSections = CMS_SECTIONS.filter((section) =>
    PORTFOLIO_OVERVIEW_IDS.includes(section.id)
  );
  const quickNavSections = CMS_SECTIONS.filter((section) => section.id !== 'dashboard');

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    navigate('/admin', { replace: true });
  };

  const handleVerifySession = async () => {
    setVerifying(true);
    setSessionStatusNote('');
    const result = await verifySession({ silent: true });
    setVerifying(false);

    if (!result.authenticated) {
      navigate('/admin', {
        replace: true,
        state: { notice: 'Your session expired or was revoked. Please sign in again.' },
      });
      return;
    }

    setSessionStatusNote('Session verified against MongoDB.');
  };

  return (
    <div className="adm-shell">
      <AdminSidebar
        activeSectionId={activeSectionId}
        onSelectSection={(sectionId) => {
          setActiveSectionId(sectionId);
          setSessionStatusNote('');
        }}
        admin={admin}
        onLogout={handleLogout}
        loggingOut={loggingOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="adm-workspace">
        <header className="adm-mobile-bar">
          <button
            type="button"
            className="adm-mobile-bar__menu"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
            <span>Menu</span>
          </button>

          <span className="adm-mobile-bar__brand">DS // CMS</span>
        </header>

        <main className="adm-main">
          {activeSectionId === 'dashboard' ? (
            <>
              <header className="adm-welcome">
                <div>
                  <span className="adm-eyebrow">STUDIO WORKSPACE // AUTHENTICATED</span>
                  <h1 className="adm-welcome__title">Welcome back, Divyansh.</h1>
                  <p className="adm-welcome__subtitle">
                    Signed in as <strong>{admin?.email}</strong>. Your authentication session is
                    managed securely via HTTP-only cookies and MongoDB.
                  </p>
                </div>

                <div className="adm-welcome__meta">
                  <div className="adm-meta-pill">
                    <Clock3 size={14} aria-hidden="true" />
                    <span>Last login: {formatTimestamp(admin?.lastLoginAt)}</span>
                  </div>

                  <button
                    type="button"
                    className="adm-verify-btn"
                    onClick={handleVerifySession}
                    disabled={verifying}
                  >
                    <RefreshCw size={14} className={verifying ? 'is-spinning' : ''} aria-hidden="true" />
                    <span>{verifying ? 'Verifying...' : 'Verify Session'}</span>
                  </button>
                </div>
              </header>

              {sessionStatusNote && (
                <div className="adm-inline-confirm" role="status">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  <span>{sessionStatusNote}</span>
                </div>
              )}

              <section className="adm-stat-cards" aria-label="Live MongoDB portfolio statistics">
                <article className="adm-stat-card">
                  <span className="adm-stat-card__label">Total Enquiries</span>
                  <strong className="adm-stat-card__value">
                    {dashboardStats ? dashboardStats.totalEnquiries : '—'}
                  </strong>
                  <span className="adm-stat-card__sub">
                    {dashboardStats ? `${dashboardStats.newEnquiries} new awaiting review` : 'Syncing...'}
                  </span>
                </article>

                <article className="adm-stat-card">
                  <span className="adm-stat-card__label">Published Photos</span>
                  <strong className="adm-stat-card__value">
                    {dashboardStats ? dashboardStats.publishedPhotos : '—'}
                  </strong>
                  <span className="adm-stat-card__sub">
                    {dashboardStats ? `of ${dashboardStats.totalPhotos} total frames` : 'Syncing...'}
                  </span>
                </article>

                <article className="adm-stat-card">
                  <span className="adm-stat-card__label">Published Projects</span>
                  <strong className="adm-stat-card__value">
                    {dashboardStats ? dashboardStats.publishedProjects : '—'}
                  </strong>
                  <span className="adm-stat-card__sub">
                    {dashboardStats
                      ? `${dashboardStats.publishedSocial} Social · ${dashboardStats.publishedTech} Tech · ${dashboardStats.publishedVideos} Video`
                      : 'Syncing...'}
                  </span>
                </article>

                <article className="adm-stat-card">
                  <span className="adm-stat-card__label">Experience Entries</span>
                  <strong className="adm-stat-card__value">
                    {dashboardStats ? dashboardStats.experienceEntries : '—'}
                  </strong>
                  <span className="adm-stat-card__sub">
                    {dashboardStats ? `${dashboardStats.publishedSkills} published skills` : 'Syncing...'}
                  </span>
                </article>
              </section>

              <section className="adm-section" aria-labelledby="overview-heading">
                <div className="adm-section__head">
                  <div>
                    <span className="adm-eyebrow">PORTFOLIO MODULES</span>
                    <h2 id="overview-heading" className="adm-section__title">
                      Portfolio Sections
                    </h2>
                  </div>
                  <span className="adm-section__hint">
                    All studio CMS sections connected to MongoDB
                  </span>
                </div>

                <div className="adm-overview-grid">
                  {overviewSections.map((section) => (
                    <article key={section.id} className="adm-overview-card">
                      <div className="adm-overview-card__top">
                        <span className="adm-overview-card__code">{section.code}</span>
                        <span className="adm-badge">{section.statusLabel}</span>
                      </div>

                      <h3 className="adm-overview-card__title">{section.label}</h3>
                      <p className="adm-overview-card__desc">{section.subtitle}</p>

                      <div className="adm-overview-card__foot">
                        <button
                          type="button"
                          className="adm-card-action"
                          onClick={() => setActiveSectionId(section.id)}
                        >
                          Open Module
                        </button>
                        <Link to={section.publicPath} className="adm-card-preview">
                          <span>Public View</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <div className="adm-lower-grid">
                <section className="adm-panel" aria-labelledby="enquiries-heading">
                  <div className="adm-panel__head">
                    <div>
                      <span className="adm-eyebrow">CLIENT INBOX</span>
                      <h2 id="enquiries-heading" className="adm-section__title">
                        Recent Enquiries
                      </h2>
                    </div>
                    <button
                      type="button"
                      className="adm-text-btn"
                      onClick={() => setActiveSectionId('enquiries')}
                    >
                      Open Enquiries
                    </button>
                  </div>

                  {recentLoading ? (
                    <div className="adm-empty-state">
                      <h3>Loading Enquiries...</h3>
                      <p>Checking MongoDB for recent client submissions.</p>
                    </div>
                  ) : recentError ? (
                    <div className="adm-empty-state">
                      <h3>Unable to Fetch Enquiries</h3>
                      <p>{recentError}</p>
                    </div>
                  ) : recentEnquiries.length === 0 ? (
                    <div className="adm-empty-state">
                      <div className="adm-empty-state__icon" aria-hidden="true">
                        <Inbox size={20} strokeWidth={1.6} />
                      </div>
                      <h3>No Client Enquiries Yet</h3>
                      <p>
                        Validated enquiries submitted from the public Contact page will appear here
                        automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="adm-recent-list">
                      {recentEnquiries.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className="adm-recent-item"
                          onClick={() => {
                            setSelectedEnquiryId(item.id);
                            setActiveSectionId('enquiries');
                          }}
                        >
                          <div className="adm-recent-item__top">
                            <span className="adm-recent-item__name">{item.name}</span>
                            <span className="adm-badge">{item.status}</span>
                          </div>
                          <p className="adm-recent-item__subject">{item.subject}</p>
                          <span className="adm-recent-item__meta">
                            {item.email} · {formatTimestamp(item.createdAt)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <section className="adm-panel" aria-labelledby="quick-nav-heading">
                  <div className="adm-panel__head">
                    <div>
                      <span className="adm-eyebrow">SHORTCUTS</span>
                      <h2 id="quick-nav-heading" className="adm-section__title">
                        Quick Navigation
                      </h2>
                    </div>
                  </div>

                  <div className="adm-quick-list">
                    {quickNavSections.map((section) => (
                      <button
                        key={section.id}
                        type="button"
                        className="adm-quick-item"
                        onClick={() => setActiveSectionId(section.id)}
                      >
                        <span className="adm-quick-item__left">
                          <span className="adm-quick-item__code">{section.code}</span>
                          <span>{section.label}</span>
                        </span>
                        <span className="adm-quick-item__status">{section.statusLabel}</span>
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            </>
          ) : (
            <section className="adm-module-view" aria-labelledby="module-heading">
              <div className="adm-module-view__nav">
                <button
                  type="button"
                  className="adm-back-btn"
                  onClick={() => setActiveSectionId('dashboard')}
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>Back to Dashboard</span>
                </button>

                <Link to={activeSection.publicPath} className="adm-ghost-link">
                  <span>View Live {activeSection.label}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              <header className="adm-module-view__header">
                <span className="adm-eyebrow">
                  CMS MODULE {activeSection.code} // {activeSection.statusLabel.toUpperCase()}
                </span>
                <h1 id="module-heading" className="adm-welcome__title">
                  {activeSection.label}
                </h1>
                <p className="adm-welcome__subtitle">{activeSection.subtitle}</p>
              </header>

              {activeSectionId === 'analytics' && (
                <AdminAnalyticsPanel onSessionExpired={handleSessionExpired} />
              )}
              {activeSectionId === 'enquiries' && (
                <AdminEnquiriesPanel
                  initialSelectedId={selectedEnquiryId}
                  onSessionExpired={handleSessionExpired}
                />
              )}
              {activeSectionId === 'photography' && (
                <AdminPhotographyPanel onSessionExpired={handleSessionExpired} />
              )}
              {activeSectionId === 'social-media' && (
                <AdminSocialPanel onSessionExpired={handleSessionExpired} />
              )}
              {activeSectionId === 'videography' && (
                <AdminVideographyPanel onSessionExpired={handleSessionExpired} />
              )}
              {activeSectionId === 'tech' && (
                <AdminTechPanel onSessionExpired={handleSessionExpired} />
              )}
              {activeSectionId === 'experience' && (
                <AdminExperiencePanel onSessionExpired={handleSessionExpired} />
              )}
              {activeSectionId === 'skills' && (
                <AdminSkillsPanel onSessionExpired={handleSessionExpired} />
              )}
              {activeSectionId === 'settings' && (
                <AdminSettingsPanel onSessionExpired={handleSessionExpired} />
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
