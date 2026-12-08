import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  createSkillCategory,
  createSkillItem,
  deleteSkillCategory,
  deleteSkillItem,
  fetchAdminSkills,
  updateSkillCategory,
  updateSkillItem,
} from '../../api/cmsApi';
import '../styles/AdminCmsModules.css';

const PROFICIENCY_OPTIONS = [
  { value: '', label: 'None (Clean Label Only)' },
  { value: 'Core', label: 'Core' },
  { value: 'Proficient', label: 'Proficient' },
  { value: 'Advanced', label: 'Advanced' },
  { value: 'Exploring', label: 'Exploring' },
];

export default function AdminSkillsPanel({ onSessionExpired }) {
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({
    title: '',
    kicker: '',
    description: '',
    route: '',
    routeLabel: '',
    published: true,
  });

  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [skillForm, setSkillForm] = useState({
    name: '',
    categoryId: '',
    proficiency: '',
    isCoreTool: false,
    toolScope: '',
    published: true,
  });

  const [saving, setSaving] = useState(false);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState(null);
  const [confirmDeleteSkillId, setConfirmDeleteSkillId] = useState(null);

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

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchAdminSkills();
      setCategories(Array.isArray(data?.categories) ? data.categories : []);
      setSkills(Array.isArray(data?.skills) ? data.skills : []);
    } catch (err) {
      handleApiError(err, 'Unable to load skills data.');
    } finally {
      setLoading(false);
    }
  }, [handleApiError]);

  useEffect(() => {
    const t = window.setTimeout(loadSkills, 0);
    return () => window.clearTimeout(t);
  }, [loadSkills]);

  const openCreateCat = () => {
    setEditingCat(null);
    setCatForm({ title: '', kicker: '', description: '', route: '', routeLabel: '', published: true });
    setCatModalOpen(true);
  };

  const openEditCat = (cat) => {
    setEditingCat(cat);
    setCatForm({
      title: cat.title || '',
      kicker: cat.kicker || '',
      description: cat.description || '',
      route: cat.route || '',
      routeLabel: cat.routeLabel || '',
      published: Boolean(cat.published),
    });
    setCatModalOpen(true);
  };

  const handleSaveCat = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      if (editingCat) {
        await updateSkillCategory(editingCat.id, catForm);
        setNoticeMsg('Skill category updated.');
      } else {
        await createSkillCategory(catForm);
        setNoticeMsg('Skill category created.');
      }
      setCatModalOpen(false);
      await loadSkills();
    } catch (err) {
      handleApiError(err, 'Unable to save skill category.');
    } finally {
      setSaving(false);
    }
  };

  const openCreateSkill = (defaultCategoryId = '') => {
    setEditingSkill(null);
    setSkillForm({
      name: '',
      categoryId: defaultCategoryId || categories[0]?.id || '',
      proficiency: '',
      isCoreTool: false,
      toolScope: '',
      published: true,
    });
    setSkillModalOpen(true);
  };

  const openEditSkill = (skill) => {
    setEditingSkill(skill);
    setSkillForm({
      name: skill.name || '',
      categoryId: skill.categoryId || categories[0]?.id || '',
      proficiency: skill.proficiency || '',
      isCoreTool: Boolean(skill.isCoreTool),
      toolScope: skill.toolScope || '',
      published: Boolean(skill.published),
    });
    setSkillModalOpen(true);
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      if (editingSkill) {
        await updateSkillItem(editingSkill.id, skillForm);
        setNoticeMsg('Skill updated.');
      } else {
        await createSkillItem(skillForm);
        setNoticeMsg('Skill added.');
      }
      setSkillModalOpen(false);
      await loadSkills();
    } catch (err) {
      handleApiError(err, 'Unable to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSkillVisibility = async (skill) => {
    try {
      await updateSkillItem(skill.id, { published: !skill.published });
      await loadSkills();
    } catch (err) {
      handleApiError(err, 'Unable to toggle skill visibility.');
    }
  };

  const handleToggleCatVisibility = async (cat) => {
    try {
      await updateSkillCategory(cat.id, { published: !cat.published });
      await loadSkills();
    } catch (err) {
      handleApiError(err, 'Unable to toggle category visibility.');
    }
  };

  const handleDeleteCat = async (id) => {
    try {
      await deleteSkillCategory(id);
      setConfirmDeleteCatId(null);
      setNoticeMsg('Category and its child skills deleted.');
      await loadSkills();
    } catch (err) {
      handleApiError(err, 'Unable to delete category.');
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await deleteSkillItem(id);
      setConfirmDeleteSkillId(null);
      setNoticeMsg('Skill deleted.');
      await loadSkills();
    } catch (err) {
      handleApiError(err, 'Unable to delete skill.');
    }
  };

  return (
    <div className="adm-cms">
      <div className="adm-cms__top-actions">
        <span className="adm-eyebrow">
          SKILL CATEGORIES ({categories.length}) · SKILLS ({skills.length})
        </span>
        <div className="adm-cms__toolbar-right">
          <button type="button" className="adm-cms__btn" onClick={openCreateCat}>
            <Plus size={14} />
            <span>Add Category</span>
          </button>
          <button
            type="button"
            className="adm-cms__primary-btn"
            disabled={categories.length === 0}
            onClick={() => openCreateSkill()}
          >
            <Plus size={15} />
            <span>Add Skill</span>
          </button>
        </div>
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

      {loading && categories.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state"><h3>Loading Skills & Categories...</h3></div>
        </div>
      ) : (
        <div className="adm-cms__rows">
          {categories.map((cat) => {
            const catSkills = skills.filter((s) => s.categoryId === cat.id);
            return (
              <section key={cat.id} className="adm-panel">
                <div className="adm-panel__head">
                  <div>
                    <div className="adm-cms__row-badges">
                      <span className={`adm-cms__pill ${cat.published ? 'is-live' : 'is-draft'}`}>
                        {cat.published ? 'Visible' : 'Hidden'}
                      </span>
                      {cat.kicker && <span className="adm-cms__pill">{cat.kicker}</span>}
                    </div>
                    <h3 className="adm-cms__row-title">{cat.title}</h3>
                    {cat.description && <p className="adm-cms__row-desc">{cat.description}</p>}
                  </div>

                  <div className="adm-cms__row-controls">
                    <button type="button" className="adm-cms__btn" onClick={() => openCreateSkill(cat.id)}>
                      <Plus size={13} />
                      <span>Add Skill</span>
                    </button>
                    <button type="button" className="adm-cms__btn" onClick={() => openEditCat(cat)}>
                      <Pencil size={13} />
                    </button>
                    <button type="button" className="adm-cms__btn" onClick={() => handleToggleCatVisibility(cat)}>
                      {cat.published ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    {confirmDeleteCatId === cat.id ? (
                      <>
                        <button type="button" className="adm-cms__btn adm-cms__btn--danger" onClick={() => handleDeleteCat(cat.id)}>
                          Confirm Delete Category
                        </button>
                        <button type="button" className="adm-cms__btn" onClick={() => setConfirmDeleteCatId(null)}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button type="button" className="adm-cms__btn adm-cms__btn--danger" onClick={() => setConfirmDeleteCatId(cat.id)}>
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {catSkills.length === 0 ? (
                  <p className="adm-card-meta">No skills in this category yet.</p>
                ) : (
                  <div className="adm-cms__tags" style={{ gap: '10px' }}>
                    {catSkills.map((skill) => (
                      <div
                        key={skill.id}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '7px 11px',
                          border: '1px solid var(--adm-border)',
                          background: 'var(--adm-surface-elevated)',
                          opacity: skill.published ? 1 : 0.55,
                        }}
                      >
                        <span style={{ fontSize: '13px', color: 'var(--adm-ink)' }}>{skill.name}</span>
                        {skill.proficiency && (
                          <span className="adm-cms__pill">{skill.proficiency}</span>
                        )}
                        {skill.isCoreTool && (
                          <span className="adm-cms__pill is-featured">Tool</span>
                        )}
                        <button type="button" className="adm-text-btn" onClick={() => openEditSkill(skill)} aria-label={`Edit ${skill.name}`}>
                          <Pencil size={12} />
                        </button>
                        <button type="button" className="adm-text-btn" onClick={() => handleToggleSkillVisibility(skill)} aria-label="Toggle visibility">
                          {skill.published ? <EyeOff size={12} /> : <Eye size={12} />}
                        </button>
                        {confirmDeleteSkillId === skill.id ? (
                          <button type="button" className="adm-text-btn" style={{ color: 'var(--adm-danger)' }} onClick={() => handleDeleteSkill(skill.id)}>
                            Confirm
                          </button>
                        ) : (
                          <button type="button" className="adm-text-btn" style={{ color: '#ffb0b0' }} onClick={() => setConfirmDeleteSkillId(skill.id)} aria-label={`Delete ${skill.name}`}>
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {catModalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Skill Category">
          <div className="adm-modal">
            <div className="adm-modal__head">
              <div>
                <span className="adm-eyebrow">SKILL CATEGORY</span>
                <h2 className="adm-modal__title">{editingCat ? 'Edit Category' : 'Add Category'}</h2>
              </div>
              <button type="button" className="adm-cms__btn" onClick={() => setCatModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveCat}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="cat-title">Category Title</label>
                  <input id="cat-title" className="adm-input" required value={catForm.title} onChange={(e) => setCatForm((p) => ({ ...p, title: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="cat-kicker">Kicker</label>
                  <input id="cat-kicker" className="adm-input" value={catForm.kicker} onChange={(e) => setCatForm((p) => ({ ...p, kicker: e.target.value }))} />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-field__label" htmlFor="cat-desc">Description</label>
                  <textarea id="cat-desc" className="adm-textarea" value={catForm.description} onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="cat-route">Related Route</label>
                  <input id="cat-route" className="adm-input" value={catForm.route} onChange={(e) => setCatForm((p) => ({ ...p, route: e.target.value }))} placeholder="/photography" />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="cat-rlabel">Route Button Label</label>
                  <input id="cat-rlabel" className="adm-input" value={catForm.routeLabel} onChange={(e) => setCatForm((p) => ({ ...p, routeLabel: e.target.value }))} placeholder="PHOTOGRAPHY ARCHIVE" />
                </div>
                <div className="adm-field adm-form-full">
                  <label className="adm-check">
                    <input type="checkbox" checked={catForm.published} onChange={(e) => setCatForm((p) => ({ ...p, published: e.target.checked }))} />
                    <span>Visible on public Skills page</span>
                  </label>
                </div>
              </div>
              <div className="adm-modal__foot">
                <button type="button" className="adm-cms__btn" onClick={() => setCatModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-cms__primary-btn" disabled={saving}>Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {skillModalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Skill">
          <div className="adm-modal">
            <div className="adm-modal__head">
              <div>
                <span className="adm-eyebrow">SKILL ENTRY</span>
                <h2 className="adm-modal__title">{editingSkill ? 'Edit Skill' : 'Add Skill'}</h2>
              </div>
              <button type="button" className="adm-cms__btn" onClick={() => setSkillModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveSkill}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="sk-name">Skill Name</label>
                  <input id="sk-name" className="adm-input" required value={skillForm.name} onChange={(e) => setSkillForm((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="sk-cat">Category</label>
                  <select id="sk-cat" className="adm-select" value={skillForm.categoryId} onChange={(e) => setSkillForm((p) => ({ ...p, categoryId: e.target.value }))}>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="sk-prof">Proficiency (optional)</label>
                  <select id="sk-prof" className="adm-select" value={skillForm.proficiency} onChange={(e) => setSkillForm((p) => ({ ...p, proficiency: e.target.value }))}>
                    {PROFICIENCY_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-field__label" htmlFor="sk-scope">Core Tool Scope (if Core Tool)</label>
                  <input id="sk-scope" className="adm-input" value={skillForm.toolScope} onChange={(e) => setSkillForm((p) => ({ ...p, toolScope: e.target.value }))} placeholder="CREATIVE SUITE" />
                </div>
                <div className="adm-field adm-form-full">
                  <div className="adm-check-row">
                    <label className="adm-check">
                      <input type="checkbox" checked={skillForm.published} onChange={(e) => setSkillForm((p) => ({ ...p, published: e.target.checked }))} />
                      <span>Visible on website</span>
                    </label>
                    <label className="adm-check">
                      <input type="checkbox" checked={skillForm.isCoreTool} onChange={(e) => setSkillForm((p) => ({ ...p, isCoreTool: e.target.checked }))} />
                      <span>Highlight in Core Tools grid</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="adm-modal__foot">
                <button type="button" className="adm-cms__btn" onClick={() => setSkillModalOpen(false)}>Cancel</button>
                <button type="submit" className="adm-cms__primary-btn" disabled={saving}>Save Skill</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
