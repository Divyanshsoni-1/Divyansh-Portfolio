import { Link } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  Camera,
  Cpu,
  Film,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Share2,
  SlidersHorizontal,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { CMS_SECTIONS } from '../adminConfig';

const SECTION_ICONS = {
  dashboard: LayoutDashboard,
  analytics: BarChart3,
  enquiries: Mail,
  photography: Camera,
  'social-media': Share2,
  videography: Film,
  tech: Cpu,
  experience: Briefcase,
  skills: Layers,
  settings: SlidersHorizontal,
};

export default function AdminSidebar({
  activeSectionId,
  onSelectSection,
  admin,
  onLogout,
  loggingOut,
  mobileOpen,
  onCloseMobile,
}) {
  const handleSelect = (sectionId) => {
    onSelectSection(sectionId);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="adm-sidebar-backdrop"
          aria-label="Close navigation drawer"
          onClick={onCloseMobile}
        />
      )}

      <aside className={`adm-sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Admin CMS navigation">
        <div className="adm-sidebar__head">
          <div>
            <span className="adm-sidebar__eyebrow">EDITORIAL CMS</span>
            <h2 className="adm-sidebar__brand">Divyansh Soni</h2>
          </div>

          <button
            type="button"
            className="adm-sidebar__close"
            onClick={onCloseMobile}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="adm-sidebar__session-pill">
          <span className="adm-status-dot" aria-hidden="true" />
          <span>HTTP-ONLY SESSION ACTIVE</span>
        </div>

        <nav className="adm-sidebar__nav">
          {CMS_SECTIONS.map((section) => {
            const Icon = SECTION_ICONS[section.id] || LayoutDashboard;
            const isActive = activeSectionId === section.id;

            return (
              <button
                key={section.id}
                type="button"
                className={`adm-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => handleSelect(section.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="adm-nav-item__left">
                  <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
                  <span>{section.label}</span>
                </span>
                <span className="adm-nav-item__code">{section.code}</span>
              </button>
            );
          })}
        </nav>

        <div className="adm-sidebar__foot">
          <div className="adm-account-card">
            <span className="adm-account-card__role">{admin?.role || 'admin'}</span>
            <p className="adm-account-card__email" title={admin?.email || ''}>
              {admin?.email || 'Authenticated Admin'}
            </p>
          </div>

          <div className="adm-sidebar__actions">
            <Link to="/" className="adm-ghost-link">
              <span>View Public Site</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>

            <button
              type="button"
              className="adm-logout-btn"
              onClick={onLogout}
              disabled={loggingOut}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>{loggingOut ? 'Signing Out...' : 'Log Out'}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
