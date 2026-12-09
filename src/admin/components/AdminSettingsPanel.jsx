import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Save } from 'lucide-react';
import { fetchAdminSettings, updateAdminSettings } from '../../api/cmsApi';
import { invalidateWebsiteSettingsCache } from '../../hooks/useWebsiteSettings';
import '../styles/AdminCmsModules.css';

const INITIAL_SETTINGS = {
  brandName: '',
  portfolioYear: '',
  locationLabel: '',
  coordinatesLabel: '',
  heroRolesText: '',
  heroHeadline: '',
  heroSubtitle: '',
  aboutLead: '',
  aboutBioText: '',
  availabilityText: '',
  contactEmail: '',
  contactPhone: '',
  instagramHandle: '',
  instagramUrl: '',
  capturesHandle: '',
  capturesUrl: '',
  githubUrl: '',
  linkedinUrl: '',
  seoTitle: '',
  seoDescription: '',
};

export default function AdminSettingsPanel({ onSessionExpired }) {
  const [formState, setFormState] = useState(INITIAL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  const handleApiError = useCallback(
    (err, fallback) => {
      if (err?.status === 401) {
        onSessionExpired?.();
        return;
      }
      setErrorMsg(err?.message || fallback);
    },
    [onSessionExpired]
  );

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAdminSettings();
      const s = data?.settings;
      if (s) {
        setFormState({
          brandName: s.brandName || '',
          portfolioYear: s.portfolioYear || '',
          locationLabel: s.locationLabel || '',
          coordinatesLabel: s.coordinatesLabel || '',
          heroRolesText: (s.heroRoles || []).join(', '),
          heroHeadline: s.heroHeadline || '',
          heroSubtitle: s.heroSubtitle || '',
          aboutLead: s.aboutLead || '',
          aboutBioText: (s.aboutBioParagraphs || []).join('\n\n'),
          availabilityText: s.availabilityText || '',
          contactEmail: s.contactEmail || '',
          contactPhone: s.contactPhone || '',
          instagramHandle: s.instagramHandle || '',
          instagramUrl: s.instagramUrl || '',
          capturesHandle: s.capturesHandle || '',
          capturesUrl: s.capturesUrl || '',
          githubUrl: s.githubUrl || '',
          linkedinUrl: s.linkedinUrl || '',
          seoTitle: s.seoTitle || '',
          seoDescription: s.seoDescription || '',
        });
      }
    } catch (err) {
      handleApiError(err, 'Unable to load website settings.');
    } finally {
      setLoading(false);
    }
  }, [handleApiError]);

  useEffect(() => {
    const t = window.setTimeout(loadSettings, 0);
    return () => window.clearTimeout(t);
  }, [loadSettings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setNoticeMsg('');

    const payload = {
      brandName: formState.brandName,
      portfolioYear: formState.portfolioYear,
      locationLabel: formState.locationLabel,
      coordinatesLabel: formState.coordinatesLabel,
      heroRoles: formState.heroRolesText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      heroHeadline: formState.heroHeadline,
      heroSubtitle: formState.heroSubtitle,
      aboutLead: formState.aboutLead,
      aboutBioParagraphs: formState.aboutBioText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
      availabilityText: formState.availabilityText,
      contactEmail: formState.contactEmail,
      contactPhone: formState.contactPhone,
      instagramHandle: formState.instagramHandle,
      instagramUrl: formState.instagramUrl,
      capturesHandle: formState.capturesHandle,
      capturesUrl: formState.capturesUrl,
      githubUrl: formState.githubUrl,
      linkedinUrl: formState.linkedinUrl,
      seoTitle: formState.seoTitle,
      seoDescription: formState.seoDescription,
    };

    try {
      const updated = await updateAdminSettings(payload);
      invalidateWebsiteSettingsCache(updated?.settings || payload);
      setNoticeMsg('Website settings saved and published.');
    } catch (err) {
      handleApiError(err, 'Unable to update website settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="adm-panel">
        <div className="adm-empty-state"><h3>Loading Website Settings...</h3></div>
      </div>
    );
  }

  return (
    <form className="adm-panel adm-cms" onSubmit={handleSubmit}>
      {errorMsg && (
        <div className="adm-enq__alert is-error" role="alert">
          <AlertCircle size={15} />
          <span>{errorMsg}</span>
        </div>
      )}

      {noticeMsg && !errorMsg && (
        <div className="adm-enq__alert is-success" role="status">
          <CheckCircle2 size={15} />
          <span>{noticeMsg}</span>
        </div>
      )}

      <div className="adm-form-grid">
        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-brand">Site Brand Name</label>
          <input id="set-brand" className="adm-input" required value={formState.brandName} onChange={(e) => setFormState((p) => ({ ...p, brandName: e.target.value }))} />
        </div>
        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-year">Portfolio Year Stamp</label>
          <input id="set-year" className="adm-input" required value={formState.portfolioYear} onChange={(e) => setFormState((p) => ({ ...p, portfolioYear: e.target.value }))} />
        </div>

        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-loc">Location Label</label>
          <input id="set-loc" className="adm-input" required value={formState.locationLabel} onChange={(e) => setFormState((p) => ({ ...p, locationLabel: e.target.value }))} />
        </div>
        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-coords">Coordinates</label>
          <input id="set-coords" className="adm-input" value={formState.coordinatesLabel} onChange={(e) => setFormState((p) => ({ ...p, coordinatesLabel: e.target.value }))} />
        </div>

        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-roles">Hero Discipline Roles (comma-separated)</label>
          <input id="set-roles" className="adm-input" value={formState.heroRolesText} onChange={(e) => setFormState((p) => ({ ...p, heroRolesText: e.target.value }))} />
        </div>

        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-headline">Hero Headline</label>
          <input id="set-headline" className="adm-input" required value={formState.heroHeadline} onChange={(e) => setFormState((p) => ({ ...p, heroHeadline: e.target.value }))} />
        </div>
        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-sub">Hero Subtitle</label>
          <textarea id="set-sub" className="adm-textarea" required value={formState.heroSubtitle} onChange={(e) => setFormState((p) => ({ ...p, heroSubtitle: e.target.value }))} />
        </div>

        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-about-lead">About Intro Headline Copy</label>
          <textarea id="set-about-lead" className="adm-textarea" required value={formState.aboutLead} onChange={(e) => setFormState((p) => ({ ...p, aboutLead: e.target.value }))} />
        </div>
        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-about-bio">About Story Paragraphs (separate paragraphs with a blank line)</label>
          <textarea id="set-about-bio" className="adm-textarea" style={{ minHeight: '130px' }} value={formState.aboutBioText} onChange={(e) => setFormState((p) => ({ ...p, aboutBioText: e.target.value }))} />
        </div>

        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-avail">Availability / Contact Subtitle</label>
          <textarea id="set-avail" className="adm-textarea" required value={formState.availabilityText} onChange={(e) => setFormState((p) => ({ ...p, availabilityText: e.target.value }))} />
        </div>

        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-email">Public Contact Email</label>
          <input id="set-email" type="email" className="adm-input" required value={formState.contactEmail} onChange={(e) => setFormState((p) => ({ ...p, contactEmail: e.target.value }))} />
        </div>
        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-phone">Public Contact Phone</label>
          <input id="set-phone" className="adm-input" value={formState.contactPhone} onChange={(e) => setFormState((p) => ({ ...p, contactPhone: e.target.value }))} />
        </div>

        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-ig-handle">Main Instagram Handle</label>
          <input id="set-ig-handle" className="adm-input" value={formState.instagramHandle} onChange={(e) => setFormState((p) => ({ ...p, instagramHandle: e.target.value }))} />
        </div>
        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-ig-url">Main Instagram URL</label>
          <input id="set-ig-url" className="adm-input" value={formState.instagramUrl} onChange={(e) => setFormState((p) => ({ ...p, instagramUrl: e.target.value }))} />
        </div>

        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-cap-handle">Captures Instagram Handle</label>
          <input id="set-cap-handle" className="adm-input" value={formState.capturesHandle} onChange={(e) => setFormState((p) => ({ ...p, capturesHandle: e.target.value }))} />
        </div>
        <div className="adm-field">
          <label className="adm-field__label" htmlFor="set-cap-url">Captures Instagram URL</label>
          <input id="set-cap-url" className="adm-input" value={formState.capturesUrl} onChange={(e) => setFormState((p) => ({ ...p, capturesUrl: e.target.value }))} />
        </div>

        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-gh">GitHub Profile URL</label>
          <input id="set-gh" className="adm-input" value={formState.githubUrl} onChange={(e) => setFormState((p) => ({ ...p, githubUrl: e.target.value }))} />
        </div>

        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-linkedin">LinkedIn Profile URL</label>
          <input id="set-linkedin" className="adm-input" value={formState.linkedinUrl} onChange={(e) => setFormState((p) => ({ ...p, linkedinUrl: e.target.value }))} />
        </div>

        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-seo-title">Website SEO Title</label>
          <input id="set-seo-title" className="adm-input" required value={formState.seoTitle} onChange={(e) => setFormState((p) => ({ ...p, seoTitle: e.target.value }))} />
        </div>
        <div className="adm-field adm-form-full">
          <label className="adm-field__label" htmlFor="set-seo-desc">Website SEO Meta Description</label>
          <textarea id="set-seo-desc" className="adm-textarea" required value={formState.seoDescription} onChange={(e) => setFormState((p) => ({ ...p, seoDescription: e.target.value }))} />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
        <button type="submit" className="adm-cms__primary-btn" disabled={saving}>
          <Save size={15} />
          <span>{saving ? 'Saving Settings...' : 'Save Website Settings'}</span>
        </button>
      </div>
    </form>
  );
}
