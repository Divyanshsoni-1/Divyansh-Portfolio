import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  GripVertical,
  Info,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAdminPhoto,
  deleteAdminPhoto,
  fetchAdminPhotos,
  reorderAdminPhotos,
  updateAdminPhoto,
} from '../../api/cmsApi';
import '../styles/AdminCmsModules.css';

const ARCHIVE_CATEGORY_OPTIONS = [
  { id: 'all', label: 'All Categories' },
  { id: 'celebrities-events', label: 'CELEBRITIES & EVENTS' },
  { id: 'concerts-live-music', label: 'CONCERTS & LIVE MUSIC' },
  { id: 'travel', label: 'TRAVEL' },
  { id: 'nature-wildlife', label: 'NATURE & WILDLIFE' },
  { id: 'commercial', label: 'COMMERCIAL' },
  { id: 'portraits', label: 'PORTRAITS' },
];

const SOURCE_CATEGORIES = [
  { id: 'events', label: 'Events', subcategories: ['concert', 'wedding', 'sports', 'party'] },
  { id: 'people', label: 'People', subcategories: ['portrait', 'street', 'family', 'maternity'] },
  {
    id: 'nature-travel',
    label: 'Nature & Travel',
    subcategories: ['travel', 'wildlife', 'landscape', 'astrophotography'],
  },
  {
    id: 'commercial',
    label: 'Commercial',
    subcategories: ['real-estate', 'food-cafe', 'product', 'fashion', 'corporate'],
  },
];

const INITIAL_PHOTO_FORM = {
  title: '',
  series: '',
  subjectCaption: '',
  src: '',
  category: 'events',
  subcategory: 'concert',
  archiveCategory: 'concerts-live-music',
  featured: false,
  published: true,
};

export default function AdminPhotographyPanel({ onSessionExpired }) {
  const [photos, setPhotos] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 18, total: 0, totalPages: 1 });
  const [mediaCap, setMediaCap] = useState(null);

  const [archiveFilter, setArchiveFilter] = useState('all');
  const [visibilityFilter, setVisibilityFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');
  const [dragIndex, setDragIndex] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [formState, setFormState] = useState(INITIAL_PHOTO_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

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

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAdminPhotos({
        archiveCategory: archiveFilter,
        visibility: visibilityFilter,
        search: debouncedSearch,
        page,
        limit: 18,
      });
      setPhotos(Array.isArray(data?.photos) ? data.photos : []);
      if (data?.summary) setSummary(data.summary);
      if (data?.pagination) setPagination(data.pagination);
      if (data?.mediaCapabilities) setMediaCap(data.mediaCapabilities);
    } catch (err) {
      handleApiError(err, 'Failed to load photography records.');
    } finally {
      setLoading(false);
    }
  }, [archiveFilter, visibilityFilter, debouncedSearch, page, handleApiError]);

  useEffect(() => {
    const t = window.setTimeout(loadPhotos, 0);
    return () => window.clearTimeout(t);
  }, [loadPhotos]);

  const openCreateModal = () => {
    setEditingPhoto(null);
    setFormState(INITIAL_PHOTO_FORM);
    setErrorMsg('');
    setNoticeMsg('');
    setModalOpen(true);
  };

  const openEditModal = (photo) => {
    setEditingPhoto(photo);
    setFormState({
      title: photo.title || '',
      series: photo.series || '',
      subjectCaption: photo.subjectCaption || '',
      src: photo.src || '',
      category: photo.category || 'events',
      subcategory: photo.subcategory || 'concert',
      archiveCategory: photo.archiveCategory || 'concerts-live-music',
      featured: Boolean(photo.featured),
      published: Boolean(photo.published),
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
      if (editingPhoto) {
        await updateAdminPhoto(editingPhoto.id, formState);
        setNoticeMsg('Photograph updated.');
      } else {
        await createAdminPhoto(formState);
        setNoticeMsg('Photograph added to archive.');
      }
      setModalOpen(false);
      await loadPhotos();
    } catch (err) {
      handleApiError(err, 'Unable to save photograph.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (photo, field) => {
    setErrorMsg('');
    setNoticeMsg('');
    try {
      await updateAdminPhoto(photo.id, { [field]: !photo[field] });
      setNoticeMsg(
        field === 'published'
          ? !photo.published
            ? 'Photograph published.'
            : 'Photograph moved to draft.'
          : !photo.featured
          ? 'Marked as featured photograph.'
          : 'Removed from featured.'
      );
      await loadPhotos();
    } catch (err) {
      handleApiError(err, 'Unable to update photograph.');
    }
  };

  const handleDelete = async (id) => {
    setErrorMsg('');
    setNoticeMsg('');
    try {
      await deleteAdminPhoto(id);
      setConfirmDeleteId(null);
      setNoticeMsg('Photograph deleted from CMS (original local files untouched).');
      await loadPhotos();
    } catch (err) {
      handleApiError(err, 'Unable to delete photograph.');
    }
  };

  const handleMove = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= photos.length || fromIdx === toIdx) return;
    const reordered = [...photos];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    setPhotos(reordered);

    try {
      await reorderAdminPhotos(reordered.map((p) => p.id));
      setNoticeMsg('Display order updated.');
    } catch (err) {
      handleApiError(err, 'Unable to save photo order.');
      await loadPhotos();
    }
  };

  const currentSourceSubcats =
    SOURCE_CATEGORIES.find((c) => c.id === formState.category)?.subcategories || ['concert'];

  return (
    <div className="adm-cms">
      <div className="adm-cms__top-actions">
        <div className="adm-cms__toolbar-left">
          {ARCHIVE_CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`adm-enq__filter-chip ${archiveFilter === cat.id ? 'is-active' : ''}`}
              onClick={() => {
                setArchiveFilter(cat.id);
                setPage(1);
              }}
            >
              <span>{cat.label}</span>
              <span className="adm-enq__filter-count">
                {cat.id === 'all'
                  ? summary?.total ?? 0
                  : summary?.byArchiveCategory?.[cat.id] ?? 0}
              </span>
            </button>
          ))}
        </div>

        <div className="adm-cms__toolbar-right">
          <select
            aria-label="Filter visibility"
            className="adm-select"
            style={{ width: 'auto', minWidth: '130px' }}
            value={visibilityFilter}
            onChange={(e) => {
              setVisibilityFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Status</option>
            <option value="published">Published Only</option>
            <option value="draft">Draft Only</option>
          </select>

          <div className="adm-enq__search-wrap">
            <Search size={14} className="adm-enq__search-icon" aria-hidden="true" />
            <input
              type="search"
              className="adm-enq__search-input"
              placeholder="Search title, series, subject..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <button type="button" className="adm-cms__btn" onClick={loadPhotos} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'is-spinning' : ''} />
            <span>Refresh</span>
          </button>

          <button type="button" className="adm-cms__primary-btn" onClick={openCreateModal}>
            <Plus size={15} />
            <span>Add Photo</span>
          </button>
        </div>
      </div>

      {mediaCap && (
        <div className="adm-cms__media-note">
          <Info size={16} />
          <span>{mediaCap.notice}</span>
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

      {loading && photos.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state">
            <h3>Loading Photography Archive...</h3>
            <p>Fetching photo entries from MongoDB.</p>
          </div>
        </div>
      ) : photos.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state">
            <h3>No Photographs Match Current Filter</h3>
            <p>Adjust your category, visibility, or search query, or add a new frame record.</p>
          </div>
        </div>
      ) : (
        <div className="adm-cms__grid">
          {photos.map((photo, index) => (
            <article
              key={photo.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== index) {
                  handleMove(dragIndex, index);
                }
                setDragIndex(null);
              }}
              className={`adm-cms__photo-card ${dragIndex === index ? 'is-dragging' : ''}`}
            >
              <div className="adm-cms__photo-thumb">
                <img src={photo.src} alt={photo.title} loading="lazy" />
                <div className="adm-cms__photo-badges">
                  <span className={`adm-cms__pill ${photo.published ? 'is-live' : 'is-draft'}`}>
                    {photo.published ? 'Published' : 'Draft'}
                  </span>
                  {photo.featured && <span className="adm-cms__pill is-featured">Featured</span>}
                </div>
              </div>

              <div className="adm-cms__card-body">
                <h3 className="adm-cms__card-title">{photo.title}</h3>
                <p className="adm-cms__card-meta">
                  {photo.archiveCategory.toUpperCase()} · {photo.subcategory}
                </p>
                {photo.subjectCaption && (
                  <p className="adm-cms__card-caption">Subject: {photo.subjectCaption}</p>
                )}

                <div className="adm-cms__card-actions">
                  <button
                    type="button"
                    className="adm-cms__btn"
                    onClick={() => openEditModal(photo)}
                  >
                    <Pencil size={13} />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    className="adm-cms__btn"
                    onClick={() => handleQuickToggle(photo, 'published')}
                    title={photo.published ? 'Unpublish (Draft)' : 'Publish'}
                  >
                    {photo.published ? <EyeOff size={13} /> : <Eye size={13} />}
                    <span>{photo.published ? 'Hide' : 'Publish'}</span>
                  </button>

                  <button
                    type="button"
                    className="adm-cms__btn"
                    onClick={() => handleQuickToggle(photo, 'featured')}
                    title="Toggle featured"
                  >
                    <Star size={13} />
                  </button>

                  <button
                    type="button"
                    className="adm-cms__btn"
                    disabled={index === 0}
                    onClick={() => handleMove(index, index - 1)}
                    aria-label="Move photo up"
                  >
                    <ArrowUp size={13} />
                  </button>

                  <button
                    type="button"
                    className="adm-cms__btn"
                    disabled={index === photos.length - 1}
                    onClick={() => handleMove(index, index + 1)}
                    aria-label="Move photo down"
                  >
                    <ArrowDown size={13} />
                  </button>

                  <span className="adm-cms__btn" title="Drag card to reorder">
                    <GripVertical size={13} />
                  </span>

                  {confirmDeleteId === photo.id ? (
                    <>
                      <button
                        type="button"
                        className="adm-cms__btn adm-cms__btn--danger"
                        onClick={() => handleDelete(photo.id)}
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        className="adm-cms__btn"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="adm-cms__btn adm-cms__btn--danger"
                      onClick={() => setConfirmDeleteId(photo.id)}
                      aria-label={`Delete ${photo.title}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="adm-pagination">
          <span>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="adm-cms__btn"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="adm-cms__btn"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label={editingPhoto ? 'Edit Photograph' : 'Add Photograph'}>
          <div className="adm-modal">
            <div className="adm-modal__head">
              <div>
                <span className="adm-eyebrow">PHOTOGRAPHY CMS</span>
                <h2 className="adm-modal__title">
                  {editingPhoto ? 'Edit Photograph' : 'Add New Photograph'}
                </h2>
              </div>
              <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="adm-form-grid">
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="photo-src">
                    Image Path (/portfolio-assets/...) or HTTPS URL
                  </label>
                  <input
                    id="photo-src"
                    className="adm-input"
                    required
                    value={formState.src}
                    onChange={(e) => setFormState((prev) => ({ ...prev, src: e.target.value }))}
                    placeholder="/portfolio-assets/photography/events/concert/IMG_5745.jpg"
                  />
                </div>

                {formState.src && (
                  <div className="adm-preview-box adm-form-full">
                    <span className="adm-enq__meta-label" style={{ marginBottom: '8px' }}>
                      LIVE PREVIEW BEFORE PUBLISHING
                    </span>
                    <img src={formState.src} alt="Preview" />
                  </div>
                )}

                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="photo-title">
                    Title
                  </label>
                  <input
                    id="photo-title"
                    className="adm-input"
                    required
                    value={formState.title}
                    onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="photo-series">
                    Series / Location
                  </label>
                  <input
                    id="photo-series"
                    className="adm-input"
                    value={formState.series}
                    onChange={(e) => setFormState((prev) => ({ ...prev, series: e.target.value }))}
                  />
                </div>

                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="photo-subject">
                    Verified Subject Caption (Leave blank if unconfirmed)
                  </label>
                  <input
                    id="photo-subject"
                    className="adm-input"
                    value={formState.subjectCaption}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, subjectCaption: e.target.value }))
                    }
                    placeholder="e.g. Zakir Khan, AP Dhillon, Kartik Aaryan & Ananya Panday"
                  />
                </div>

                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="photo-archive-cat">
                    Archive Section
                  </label>
                  <select
                    id="photo-archive-cat"
                    className="adm-select"
                    value={formState.archiveCategory}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, archiveCategory: e.target.value }))
                    }
                  >
                    {ARCHIVE_CATEGORY_OPTIONS.filter((c) => c.id !== 'all').map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="photo-source-cat">
                    Source Bucket & Subcategory
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <select
                      id="photo-source-cat"
                      className="adm-select"
                      value={formState.category}
                      onChange={(e) => {
                        const nextCat = e.target.value;
                        const firstSub =
                          SOURCE_CATEGORIES.find((c) => c.id === nextCat)?.subcategories[0] ||
                          'concert';
                        setFormState((prev) => ({
                          ...prev,
                          category: nextCat,
                          subcategory: firstSub,
                        }));
                      }}
                    >
                      {SOURCE_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Subcategory"
                      className="adm-select"
                      value={formState.subcategory}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, subcategory: e.target.value }))
                      }
                    >
                      {currentSourceSubcats.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="adm-field adm-form-full">
                  <div className="adm-check-row">
                    <label className="adm-check">
                      <input
                        type="checkbox"
                        checked={formState.published}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, published: e.target.checked }))
                        }
                      />
                      <span>Published on website</span>
                    </label>

                    <label className="adm-check">
                      <input
                        type="checkbox"
                        checked={formState.featured}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, featured: e.target.checked }))
                        }
                      />
                      <span>Featured photograph</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-modal__foot">
                <button type="button" className="adm-cms__btn" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="adm-cms__primary-btn" disabled={saving}>
                  {saving ? 'Saving...' : editingPhoto ? 'Save Changes' : 'Create Photograph'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
