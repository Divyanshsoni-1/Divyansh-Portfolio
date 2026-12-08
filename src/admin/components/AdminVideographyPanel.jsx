import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAdminVideo,
  deleteAdminVideo,
  fetchAdminVideos,
  reorderAdminVideos,
  updateAdminVideo,
} from '../../api/cmsApi';
import '../styles/AdminCmsModules.css';

const EMPTY_FORM = {
  slotLabel: '',
  category: 'Concert & Live Event Coverage',
  title: '',
  description: '',
  videoSrc: '',
  posterSrc: '',
  aspectRatio: '16 / 9',
  featured: false,
  published: true,
};

export default function AdminVideographyPanel({ onSessionExpired }) {
  const [videos, setVideos] = useState([]);
  const [mediaCap, setMediaCap] = useState(null);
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

  const loadVideos = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAdminVideos();
      setVideos(Array.isArray(data?.videos) ? data.videos : []);
      if (data?.mediaCapabilities) setMediaCap(data.mediaCapabilities);
    } catch (err) {
      handleApiError(err, 'Unable to load video projects.');
    } finally {
      setLoading(false);
    }
  }, [handleApiError]);

  useEffect(() => {
    const t = window.setTimeout(loadVideos, 0);
    return () => window.clearTimeout(t);
  }, [loadVideos]);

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
      slotLabel: item.slotLabel || '',
      category: item.category || '',
      title: item.title || '',
      description: item.description || '',
      videoSrc: item.videoSrc || '',
      posterSrc: item.posterSrc || '',
      aspectRatio: item.aspectRatio || '16 / 9',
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

    try {
      if (editing) {
        await updateAdminVideo(editing.id, formState);
        setNoticeMsg('Video project updated.');
      } else {
        await createAdminVideo(formState);
        setNoticeMsg('Video project created.');
      }
      setModalOpen(false);
      await loadVideos();
    } catch (err) {
      handleApiError(err, 'Unable to save video project.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item, field) => {
    try {
      await updateAdminVideo(item.id, { [field]: !item[field] });
      await loadVideos();
    } catch (err) {
      handleApiError(err, 'Unable to update video.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAdminVideo(id);
      setConfirmDeleteId(null);
      setNoticeMsg('Video entry deleted.');
      await loadVideos();
    } catch (err) {
      handleApiError(err, 'Unable to delete video.');
    }
  };

  const handleMove = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= videos.length) return;
    const next = [...videos];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setVideos(next);
    try {
      await reorderAdminVideos(next.map((v) => v.id));
    } catch (err) {
      handleApiError(err, 'Unable to reorder videos.');
      await loadVideos();
    }
  };

  return (
    <div className="adm-cms">
      <div className="adm-cms__top-actions">
        <span className="adm-eyebrow">VIDEOGRAPHY SLOTS & PROJECTS ({videos.length})</span>
        <button type="button" className="adm-cms__primary-btn" onClick={openCreate}>
          <Plus size={15} />
          <span>Add Video Entry</span>
        </button>
      </div>

      {mediaCap && (
        <div className="adm-cms__media-note">
          <Info size={16} />
          <span>
            {mediaCap.notice} Existing clip `/portfolio-assets/videos/concertAp.mp4` is referenced
            directly without duplicating large video files.
          </span>
        </div>
      )}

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

      {loading && videos.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state">
            <h3>Loading Videography Slots...</h3>
          </div>
        </div>
      ) : (
        <div className="adm-cms__rows">
          {videos.map((item, idx) => (
            <article key={item.id} className="adm-cms__row-card">
              <div className="adm-cms__row-main">
                <div className="adm-cms__row-badges">
                  <span className={`adm-cms__pill ${item.published ? 'is-live' : 'is-draft'}`}>
                    {item.published ? 'Published' : 'Draft'}
                  </span>
                  {item.featured && <span className="adm-cms__pill is-featured">Featured</span>}
                  <span className="adm-cms__pill">{item.aspectRatio}</span>
                  <span className="adm-cms__pill">
                    {item.videoSrc ? 'Video Attached' : 'Placeholder Slot'}
                  </span>
                </div>

                <h3 className="adm-cms__row-title">{item.title}</h3>
                <p className="adm-cms__row-sub">
                  {item.category} {item.slotLabel ? `· ${item.slotLabel}` : ''}
                </p>
                <p className="adm-cms__row-desc">{item.description}</p>
                {item.videoSrc && (
                  <p className="adm-cms__card-meta" style={{ marginTop: '8px' }}>
                    Source: {item.videoSrc}
                  </p>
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
                <button type="button" className="adm-cms__btn" disabled={idx === videos.length - 1} onClick={() => handleMove(idx, idx + 1)}>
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
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Video Entry">
          <div className="adm-modal">
            <div className="adm-modal__head">
              <div>
                <span className="adm-eyebrow">VIDEOGRAPHY CMS</span>
                <h2 className="adm-modal__title">{editing ? 'Edit Video Project' : 'Add Video Project'}</h2>
              </div>
              <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="vid-title">Title</label>
                  <input id="vid-title" className="adm-input" required value={formState.title} onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="vid-cat">Category</label>
                  <input id="vid-cat" className="adm-input" required value={formState.category} onChange={(e) => setFormState((p) => ({ ...p, category: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="vid-slot">Slot Label</label>
                  <input id="vid-slot" className="adm-input" value={formState.slotLabel} onChange={(e) => setFormState((p) => ({ ...p, slotLabel: e.target.value }))} placeholder="MEDIA SLOT 01 — FEATURED" />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="vid-ratio">Aspect Ratio</label>
                  <select id="vid-ratio" className="adm-select" value={formState.aspectRatio} onChange={(e) => setFormState((p) => ({ ...p, aspectRatio: e.target.value }))}>
                    <option value="16 / 9">16 / 9 Widescreen</option>
                    <option value="9 / 16">9 / 16 Vertical Reel</option>
                  </select>
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="vid-src">Video Path or URL (leave blank for placeholder)</label>
                  <input id="vid-src" className="adm-input" value={formState.videoSrc} onChange={(e) => setFormState((p) => ({ ...p, videoSrc: e.target.value }))} placeholder="/portfolio-assets/videos/concertAp.mp4" />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="vid-poster">Thumbnail / Poster Path or URL</label>
                  <input id="vid-poster" className="adm-input" value={formState.posterSrc} onChange={(e) => setFormState((p) => ({ ...p, posterSrc: e.target.value }))} />
                </div>
                {formState.videoSrc && (
                  <div className="adm-preview-box adm-form-full">
                    <video src={formState.videoSrc} poster={formState.posterSrc || undefined} controls preload="metadata" />
                  </div>
                )}
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="vid-desc">Description</label>
                  <textarea id="vid-desc" className="adm-textarea" required value={formState.description} onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <div className="adm-check-row">
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.published} onChange={(e) => setFormState((p) => ({ ...p, published: e.target.checked }))} />
                      <span>Published on website</span>
                    </label>
                    <label className="adm-check">
                      <input type="checkbox" checked={formState.featured} onChange={(e) => setFormState((p) => ({ ...p, featured: e.target.checked }))} />
                      <span>Featured reel</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-modal__foot">
                <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-cms__primary-btn" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
