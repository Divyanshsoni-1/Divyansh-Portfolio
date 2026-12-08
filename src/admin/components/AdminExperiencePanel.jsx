import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAdminExperience,
  deleteAdminExperience,
  fetchAdminExperience,
  reorderAdminExperience,
  updateAdminExperience,
} from '../../api/cmsApi';
import '../styles/AdminCmsModules.css';

const EMPTY_FORM = {
  organization: '',
  role: '',
  eyebrow: '',
  description: '',
  highlightsText: '',
  startDate: '',
  endDate: '',
  currentlyWorking: false,
  linksText: '',
  hasArchivePreview: false,
  published: true,
};

function parseLinks(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, idx) => {
      const [label, url] = line.split('|').map((p) => (p || '').trim());
      return { label: label || 'LINK', url: url || '', primary: idx === 0 };
    })
    .filter((l) => l.url);
}

export default function AdminExperiencePanel({ onSessionExpired }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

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

  const loadExperiences = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAdminExperience();
      setItems(Array.isArray(data?.experiences) ? data.experiences : []);
    } catch (err) {
      handleApiError(err, 'Unable to load experience entries.');
    } finally {
      setLoading(false);
    }
  }, [handleApiError]);

  useEffect(() => {
    const t = window.setTimeout(loadExperiences, 0);
    return () => window.clearTimeout(t);
  }, [loadExperiences]);

  const openCreate = () => {
    setEditing(null);
    setFormState(EMPTY_FORM);
    setErrorMsg('');
    setNoticeMsg('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setFormState({
      organization: item.organization || '',
      role: item.role || '',
      eyebrow: item.eyebrow || '',
      description: item.description || '',
      highlightsText: (item.highlights || []).join('\n'),
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      currentlyWorking: Boolean(item.currentlyWorking),
      linksText: (item.links || []).map((l) => `${l.label} | ${l.url}`).join('\n'),
      hasArchivePreview: Boolean(item.hasArchivePreview),
      published: Boolean(item.published),
    });
    setErrorMsg('');
    setNoticeMsg('');
    setModalOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setNoticeMsg('');

    const payload = {
      organization: formState.organization,
      role: formState.role,
      eyebrow: formState.eyebrow,
      description: formState.description,
      highlights: formState.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      startDate: formState.startDate,
      endDate: formState.currentlyWorking ? '' : formState.endDate,
      currentlyWorking: formState.currentlyWorking,
      links: parseLinks(formState.linksText),
      hasArchivePreview: formState.hasArchivePreview,
      published: formState.published,
    };

    try {
      if (editing) {
        await updateAdminExperience(editing.id, payload);
        setNoticeMsg('Experience entry updated.');
      } else {
        await createAdminExperience(payload);
        setNoticeMsg('Experience entry created.');
      }
      setModalOpen(false);
      await loadExperiences();
    } catch (err) {
      handleApiError(err, 'Unable to save experience entry.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item) => {
    try {
      await updateAdminExperience(item.id, { published: !item.published });
      await loadExperiences();
    } catch (err) {
      handleApiError(err, 'Unable to update visibility.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminExperience(id);
      setConfirmDeleteId(null);
      setNoticeMsg('Experience entry removed.');
      await loadExperiences();
    } catch (err) {
      handleApiError(err, 'Unable to delete experience entry.');
    }
  };

  const handleMove = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setItems(next);
    try {
      await reorderAdminExperience(next.map((e) => e.id));
    } catch (err) {
      handleApiError(err, 'Unable to reorder experience entries.');
      await loadExperiences();
    }
  };

  return (
    <div className="adm-cms">
      <div className="adm-cms__top-actions">
        <span className="adm-eyebrow">EXPERIENCE TIMELINE ({items.length})</span>
        <button type="button" className="adm-cms__primary-btn" onClick={openCreate}>
          <Plus size={15} />
          <span>Add Experience</span>
        </button>
      </div>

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

      {loading && items.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state">
            <h3>Loading Experience Timeline...</h3>
          </div>
        </div>
      ) : (
        <div className="adm-cms__rows">
          {items.map((item, idx) => (
            <article key={item.id} className="adm-cms__row-card">
              <div className="adm-cms__row-main">
                <div className="adm-cms__row-badges">
                  <span className={`adm-cms__pill ${item.published ? 'is-live' : 'is-draft'}`}>
                    {item.published ? 'Published' : 'Draft'}
                  </span>
                  {item.currentlyWorking && <span className="adm-cms__pill is-featured">Present Role</span>}
                  {item.eyebrow && <span className="adm-cms__pill">{item.eyebrow}</span>}
                </div>
                <h3 className="adm-cms__row-title">{item.role}</h3>
                <p className="adm-cms__row-sub">
                  {item.organization}
                  {(item.startDate || item.currentlyWorking || item.endDate) &&
                    ` · ${item.startDate || 'Start'} — ${
                      item.currentlyWorking ? 'Present' : item.endDate || 'Ongoing'
                    }`}
                </p>
                <p className="adm-cms__row-desc">{item.description}</p>
              </div>

              <div className="adm-cms__row-controls">
                <button type="button" className="adm-cms__btn" onClick={() => openEdit(item)}>
                  <Pencil size={13} />
                  <span>Edit</span>
                </button>
                <button type="button" className="adm-cms__btn" onClick={() => handleTogglePublished(item)}>
                  {item.published ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{item.published ? 'Unpublish' : 'Publish'}</span>
                </button>
                <button type="button" className="adm-cms__btn" disabled={idx === 0} onClick={() => handleMove(idx, idx - 1)}>
                  <ArrowUp size={13} />
                </button>
                <button type="button" className="adm-cms__btn" disabled={idx === items.length - 1} onClick={() => handleMove(idx, idx + 1)}>
                  <ArrowDown size={13} />
                </button>
                {confirmDeleteId === item.id ? (
                  <>
                    <button type="button" className="adm-cms__btn adm-cms__btn--danger" onClick={() => handleDelete(item.id)}>
                      Confirm Delete
                    </button>
                    <button type="button" className="adm-cms__btn" onClick={() => setConfirmDeleteId(null)}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <button type="button" className="adm-cms__btn adm-cms__btn--danger" onClick={() => setConfirmDeleteId(item.id)}>
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Experience Entry">
          <div className="adm-modal">
            <div className="adm-modal__head">
              <div>
                <span className="adm-eyebrow">EXPERIENCE CMS</span>
                <h2 className="adm-modal__title">{editing ? 'Edit Experience' : 'Add Experience'}</h2>
              </div>
              <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="exp-org">Organization</label>
                  <input id="exp-org" className="adm-input" required value={formState.organization} onChange={(e) => setFormState((p) => ({ ...p, organization: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="exp-role">Role</label>
                  <input id="exp-role" className="adm-input" required value={formState.role} onChange={(e) => setFormState((p) => ({ ...p, role: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="exp-eyebrow">Tagline / Category Eyebrow</label>
                  <input id="exp-eyebrow" className="adm-input" value={formState.eyebrow} onChange={(e) => setFormState((p) => ({ ...p, eyebrow: e.target.value }))} placeholder="SOCIAL MEDIA MANAGEMENT" />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="exp-start">Start Date</label>
                  <input id="exp-start" className="adm-input" value={formState.startDate} onChange={(e) => setFormState((p) => ({ ...p, startDate: e.target.value }))} placeholder="2024" />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="exp-end">End Date</label>
                  <input id="exp-end" className="adm-input" disabled={formState.currentlyWorking} value={formState.currentlyWorking ? '' : formState.endDate} onChange={(e) => setFormState((p) => ({ ...p, endDate: e.target.value }))} placeholder={formState.currentlyWorking ? 'Present' : '2026'} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="exp-desc">Description</label>
                  <textarea id="exp-desc" className="adm-textarea" required value={formState.description} onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="exp-hi">Highlights (one per line)</label>
                  <textarea id="exp-hi" className="adm-textarea" value={formState.highlightsText} onChange={(e) => setFormState((p) => ({ ...p, highlightsText: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="exp-links">Links (one per line: Label | https://url)</label>
                  <textarea id="exp-links" className="adm-textarea" value={formState.linksText} onChange={(e) => setFormState((p) => ({ ...p, linksText: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <div className="adm-check-row">
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.currentlyWorking} onChange={(e) => setFormState((p) => ({ ...p, currentlyWorking: e.target.checked }))} />
                      <span>Currently working here</span>
                    </label>
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.published} onChange={(e) => setFormState((p) => ({ ...p, published: e.target.checked }))} />
                      <span>Published on website</span>
                    </label>
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.hasArchivePreview} onChange={(e) => setFormState((p) => ({ ...p, hasArchivePreview: e.target.checked }))} />
                      <span>Show archive stills</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-modal__foot">
                <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-cms__primary-btn" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save Experience' : 'Create Experience'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
