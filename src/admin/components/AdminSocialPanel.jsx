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
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAdminSocialProject,
  deleteAdminSocialProject,
  fetchAdminSocialProjects,
  reorderAdminSocialProjects,
  updateAdminSocialProject,
} from '../../api/cmsApi';
import '../styles/AdminCmsModules.css';

const EMPTY_FORM = {
  title: '',
  role: '',
  context: '',
  description: '',
  servicesText: '',
  metricsText: '',
  metricsNote: '',
  linksText: '',
  imagesText: '',
  featured: false,
  published: true,
};

function serializeLines(arr, formatter) {
  return Array.isArray(arr) ? arr.map(formatter).join('\n') : '';
}

function parseMetrics(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [value, ...rest] = line.split('|');
      return { value: (value || '').trim(), label: rest.join('|').trim() || 'Metric' };
    })
    .filter((m) => m.value);
}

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

export default function AdminSocialPanel({ onSessionExpired }) {
  const [projects, setProjects] = useState([]);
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

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAdminSocialProjects();
      setProjects(Array.isArray(data?.projects) ? data.projects : []);
    } catch (err) {
      handleApiError(err, 'Unable to load social media projects.');
    } finally {
      setLoading(false);
    }
  }, [handleApiError]);

  useEffect(() => {
    const t = window.setTimeout(loadProjects, 0);
    return () => window.clearTimeout(t);
  }, [loadProjects]);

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
      title: item.title || '',
      role: item.role || '',
      context: item.context || '',
      description: item.description || '',
      servicesText: (item.services || []).join(', '),
      metricsText: serializeLines(item.metrics, (m) => `${m.value} | ${m.label}`),
      metricsNote: item.metricsNote || '',
      linksText: serializeLines(item.links, (l) => `${l.label} | ${l.url}`),
      imagesText: (item.images || []).join('\n'),
      featured: Boolean(item.featured),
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
      title: formState.title,
      role: formState.role,
      context: formState.context,
      description: formState.description,
      services: formState.servicesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      metrics: parseMetrics(formState.metricsText),
      metricsNote: formState.metricsNote,
      links: parseLinks(formState.linksText),
      images: formState.imagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: formState.featured,
      published: formState.published,
    };

    try {
      if (editing) {
        await updateAdminSocialProject(editing.id, payload);
        setNoticeMsg('Case study updated.');
      } else {
        await createAdminSocialProject(payload);
        setNoticeMsg('Social media case study added.');
      }
      setModalOpen(false);
      await loadProjects();
    } catch (err) {
      handleApiError(err, 'Unable to save social media project.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item, field) => {
    setErrorMsg('');
    try {
      await updateAdminSocialProject(item.id, { [field]: !item[field] });
      await loadProjects();
    } catch (err) {
      handleApiError(err, 'Unable to update case study.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminSocialProject(id);
      setConfirmDeleteId(null);
      setNoticeMsg('Case study removed.');
      await loadProjects();
    } catch (err) {
      handleApiError(err, 'Unable to delete case study.');
    }
  };

  const handleMove = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= projects.length) return;
    const next = [...projects];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setProjects(next);
    try {
      await reorderAdminSocialProjects(next.map((p) => p.id));
    } catch (err) {
      handleApiError(err, 'Unable to reorder social projects.');
      await loadProjects();
    }
  };

  return (
    <div className="adm-cms">
      <div className="adm-cms__top-actions">
        <span className="adm-eyebrow">SOCIAL MEDIA CASE STUDIES ({projects.length})</span>
        <button type="button" className="adm-cms__primary-btn" onClick={openCreate}>
          <Plus size={15} />
          <span>Add Case Study</span>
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

      {loading && projects.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state">
            <h3>Loading Social Media Case Studies...</h3>
          </div>
        </div>
      ) : projects.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state">
            <h3>No Social Media Case Studies</h3>
            <p>Add a verified campaign or brand management case study to publish it.</p>
          </div>
        </div>
      ) : (
        <div className="adm-cms__rows">
          {projects.map((item, idx) => (
            <article key={item.id} className="adm-cms__row-card">
              <div className="adm-cms__row-main">
                <div className="adm-cms__row-badges">
                  <span className={`adm-cms__pill ${item.published ? 'is-live' : 'is-draft'}`}>
                    {item.published ? 'Published' : 'Draft'}
                  </span>
                  {item.featured && <span className="adm-cms__pill is-featured">Featured</span>}
                  <span className="adm-cms__pill">{item.role}</span>
                </div>

                <h3 className="adm-cms__row-title">{item.title}</h3>
                {item.context && <p className="adm-cms__row-sub">{item.context}</p>}
                <p className="adm-cms__row-desc">{item.description}</p>

                {item.services?.length > 0 && (
                  <div className="adm-cms__tags">
                    {item.services.map((srv) => (
                      <span key={srv} className="adm-cms__tag">
                        {srv}
                      </span>
                    ))}
                  </div>
                )}

                {item.metrics?.length > 0 && (
                  <div className="adm-cms__tags">
                    {item.metrics.map((m) => (
                      <span key={m.label} className="adm-cms__tag">
                        {m.value} · {m.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="adm-cms__row-controls">
                <button type="button" className="adm-cms__btn" onClick={() => openEdit(item)}>
                  <Pencil size={13} />
                  <span>Edit</span>
                </button>
                <button type="button" className="adm-cms__btn" onClick={() => handleToggle(item, 'published')}>
                  {item.published ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{item.published ? 'Unpublish' : 'Publish'}</span>
                </button>
                <button type="button" className="adm-cms__btn" onClick={() => handleToggle(item, 'featured')}>
                  <Star size={13} />
                </button>
                <button type="button" className="adm-cms__btn" disabled={idx === 0} onClick={() => handleMove(idx, idx - 1)}>
                  <ArrowUp size={13} />
                </button>
                <button type="button" className="adm-cms__btn" disabled={idx === projects.length - 1} onClick={() => handleMove(idx, idx + 1)}>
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
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Social Media Case Study">
          <div className="adm-modal">
            <div className="adm-modal__head">
              <div>
                <span className="adm-eyebrow">SOCIAL MEDIA CMS</span>
                <h2 className="adm-modal__title">{editing ? 'Edit Case Study' : 'Add Case Study'}</h2>
              </div>
              <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="soc-title">Title</label>
                  <input id="soc-title" className="adm-input" required value={formState.title} onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="soc-role">Role</label>
                  <input id="soc-role" className="adm-input" required value={formState.role} onChange={(e) => setFormState((p) => ({ ...p, role: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="soc-ctx">Context Subtitle</label>
                  <input id="soc-ctx" className="adm-input" value={formState.context} onChange={(e) => setFormState((p) => ({ ...p, context: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="soc-desc">Description</label>
                  <textarea id="soc-desc" className="adm-textarea" required value={formState.description} onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="soc-srv">Services / Focus Tags (comma-separated)</label>
                  <input id="soc-srv" className="adm-input" value={formState.servicesText} onChange={(e) => setFormState((p) => ({ ...p, servicesText: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="soc-links">External Links (one per line: Label | https://url)</label>
                  <textarea id="soc-links" className="adm-textarea" value={formState.linksText} onChange={(e) => setFormState((p) => ({ ...p, linksText: e.target.value }))} placeholder="VISIT WEBSITE | https://theeventum.com/" />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="soc-metrics">Verified Reported Metrics (one per line: Value | Label)</label>
                  <textarea id="soc-metrics" className="adm-textarea" value={formState.metricsText} onChange={(e) => setFormState((p) => ({ ...p, metricsText: e.target.value }))} placeholder="0 → 5K+ | Followers reported" />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="soc-note">Transparency Note (Optional)</label>
                  <input id="soc-note" className="adm-input" value={formState.metricsNote} onChange={(e) => setFormState((p) => ({ ...p, metricsNote: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="soc-imgs">Image URLs (one per line, optional)</label>
                  <textarea id="soc-imgs" className="adm-textarea" value={formState.imagesText} onChange={(e) => setFormState((p) => ({ ...p, imagesText: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <div className="adm-check-row">
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.published} onChange={(e) => setFormState((p) => ({ ...p, published: e.target.checked }))} />
                      <span>Published on website</span>
                    </label>
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.featured} onChange={(e) => setFormState((p) => ({ ...p, featured: e.target.checked }))} />
                      <span>Featured case study</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-modal__foot">
                <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-cms__primary-btn" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save Case Study' : 'Create Case Study'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
