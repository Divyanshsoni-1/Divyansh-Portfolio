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
  createAdminTechProject,
  deleteAdminTechProject,
  fetchAdminTechProjects,
  reorderAdminTechProjects,
  updateAdminTechProject,
} from '../../api/cmsApi';
import '../styles/AdminCmsModules.css';

const TECH_STATUSES = ['Live', 'Concept', 'In Progress', 'Archived'];

const EMPTY_FORM = {
  projectCode: '',
  contextTag: '',
  title: '',
  description: '',
  technologiesText: '',
  featuresText: '',
  thumbnailUrl: '',
  githubUrl: '',
  liveUrl: '',
  status: 'Live',
  featured: false,
  published: true,
};

export default function AdminTechPanel({ onSessionExpired }) {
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
      const data = await fetchAdminTechProjects();
      setProjects(Array.isArray(data?.projects) ? data.projects : []);
    } catch (err) {
      handleApiError(err, 'Unable to load tech projects.');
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
      projectCode: item.projectCode || '',
      contextTag: item.contextTag || '',
      title: item.title || '',
      description: item.description || '',
      technologiesText: (item.technologies || []).join(', '),
      featuresText: (item.features || []).join('\n'),
      thumbnailUrl: item.thumbnailUrl || '',
      githubUrl: item.githubUrl || '',
      liveUrl: item.liveUrl || '',
      status: item.status || 'Live',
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
      projectCode: formState.projectCode,
      contextTag: formState.contextTag,
      title: formState.title,
      description: formState.description,
      technologies: formState.technologiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: formState.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      thumbnailUrl: formState.thumbnailUrl,
      githubUrl: formState.githubUrl,
      liveUrl: formState.liveUrl,
      status: formState.status,
      featured: formState.featured,
      published: formState.published,
    };

    try {
      if (editing) {
        await updateAdminTechProject(editing.id, payload);
        setNoticeMsg('Technical project updated.');
      } else {
        await createAdminTechProject(payload);
        setNoticeMsg('Technical project created.');
      }
      setModalOpen(false);
      await loadProjects();
    } catch (err) {
      handleApiError(err, 'Unable to save technical project.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item, field) => {
    try {
      await updateAdminTechProject(item.id, { [field]: !item[field] });
      await loadProjects();
    } catch (err) {
      handleApiError(err, 'Unable to update tech project.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminTechProject(id);
      setConfirmDeleteId(null);
      setNoticeMsg('Project deleted.');
      await loadProjects();
    } catch (err) {
      handleApiError(err, 'Unable to delete tech project.');
    }
  };

  const handleMove = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= projects.length) return;
    const next = [...projects];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setProjects(next);
    try {
      await reorderAdminTechProjects(next.map((p) => p.id));
    } catch (err) {
      handleApiError(err, 'Unable to reorder tech projects.');
      await loadProjects();
    }
  };

  return (
    <div className="adm-cms">
      <div className="adm-cms__top-actions">
        <span className="adm-eyebrow">TECHNICAL BUILDS ({projects.length})</span>
        <button type="button" className="adm-cms__primary-btn" onClick={openCreate}>
          <Plus size={15} />
          <span>Add Tech Project</span>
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
            <h3>Loading Technical Projects...</h3>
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
                  <span className="adm-cms__pill">{item.status}</span>
                </div>
                <h3 className="adm-cms__row-title">{item.title}</h3>
                {item.contextTag && <p className="adm-cms__row-sub">{item.contextTag}</p>}
                <p className="adm-cms__row-desc">{item.description}</p>
                {item.technologies?.length > 0 && (
                  <div className="adm-cms__tags">
                    {item.technologies.map((tech) => (
                      <span key={tech} className="adm-cms__tag">{tech}</span>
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
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Technical Project">
          <div className="adm-modal">
            <div className="adm-modal__head">
              <div>
                <span className="adm-eyebrow">TECH PROJECTS CMS</span>
                <h2 className="adm-modal__title">{editing ? 'Edit Project' : 'Add Tech Project'}</h2>
              </div>
              <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="tech-title">Project Title</label>
                  <input id="tech-title" className="adm-input" required value={formState.title} onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="tech-status">Project Status</label>
                  <select id="tech-status" className="adm-select" value={formState.status} onChange={(e) => setFormState((p) => ({ ...p, status: e.target.value }))}>
                    {TECH_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="tech-code">Project Code</label>
                  <input id="tech-code" className="adm-input" value={formState.projectCode} onChange={(e) => setFormState((p) => ({ ...p, projectCode: e.target.value }))} placeholder="PRJ_01" />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="tech-ctx">Context / Stack Subtitle</label>
                  <input id="tech-ctx" className="adm-input" value={formState.contextTag} onChange={(e) => setFormState((p) => ({ ...p, contextTag: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="tech-desc">Description</label>
                  <textarea id="tech-desc" className="adm-textarea" required value={formState.description} onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="tech-stack">Technologies (comma-separated)</label>
                  <input id="tech-stack" className="adm-input" value={formState.technologiesText} onChange={(e) => setFormState((p) => ({ ...p, technologiesText: e.target.value }))} placeholder="Python, React, Scikit-learn" />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="tech-features">Key Capabilities / Modules (one per line)</label>
                  <textarea id="tech-features" className="adm-textarea" value={formState.featuresText} onChange={(e) => setFormState((p) => ({ ...p, featuresText: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="tech-github">GitHub URL</label>
                  <input id="tech-github" className="adm-input" value={formState.githubUrl} onChange={(e) => setFormState((p) => ({ ...p, githubUrl: e.target.value }))} placeholder="https://github.com/..." />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="tech-live">Live URL</label>
                  <input id="tech-live" className="adm-input" value={formState.liveUrl} onChange={(e) => setFormState((p) => ({ ...p, liveUrl: e.target.value }))} placeholder="https://..." />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="tech-thumb">Thumbnail Path or URL (optional)</label>
                  <input id="tech-thumb" className="adm-input" value={formState.thumbnailUrl} onChange={(e) => setFormState((p) => ({ ...p, thumbnailUrl: e.target.value }))} />
                </div>
                {formState.thumbnailUrl && (
                  <div className="adm-preview-box adm-form-full">
                    <img src={formState.thumbnailUrl} alt="Thumbnail preview" />
                  </div>
                )}
                <div className="adm-field adm-form-full">
                  <div className="adm-check-row">
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.published} onChange={(e) => setFormState((p) => ({ ...p, published: e.target.checked }))} />
                      <span>Published on website</span>
                    </label>
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.featured} onChange={(e) => setFormState((p) => ({ ...p, featured: e.target.checked }))} />
                      <span>Featured project</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-modal__foot">
                <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-cms__primary-btn" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
