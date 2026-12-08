import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteAdminEnquiry,
  fetchAdminEnquiries,
  fetchAdminEnquiryById,
  updateAdminEnquiryStatus,
} from '../../api/enquiriesApi';
import './AdminEnquiriesPanel.css';

const FILTER_STATUSES = ['All', 'New', 'Contacted', 'Replied', 'Archived'];
const EDITABLE_STATUSES = ['New', 'Contacted', 'Replied', 'Archived'];

function formatDateTime(value) {
  if (!value) return 'Unknown date';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Unknown date';
  return parsed.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function getStatusModifier(status) {
  return `is-${String(status || 'new').toLowerCase()}`;
}

export default function AdminEnquiriesPanel({ initialSelectedId = null, onSessionExpired }) {
  const [enquiries, setEnquiries] = useState([]);
  const [counts, setCounts] = useState({
    All: 0,
    New: 0,
    Contacted: 0,
    Replied: 0,
    Archived: 0,
  });
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleApiError = useCallback(
    (err, fallbackMessage) => {
      if (err?.status === 401) {
        onSessionExpired?.();
        return;
      }
      setErrorMessage(err?.message || fallbackMessage);
    },
    [onSessionExpired]
  );

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const data = await fetchAdminEnquiries({
        status: statusFilter,
        search: debouncedSearch,
      });

      const list = Array.isArray(data?.enquiries) ? data.enquiries : [];
      setEnquiries(list);
      if (data?.counts) {
        setCounts(data.counts);
      }

      setSelectedId((prevId) => {
        if (prevId && list.some((item) => item.id === prevId)) {
          return prevId;
        }
        return list[0]?.id || null;
      });
    } catch (err) {
      handleApiError(err, 'Unable to load enquiries right now.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch, handleApiError]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadEnquiries();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadEnquiries]);

  const activeDetail =
    (selectedDetail && selectedDetail.id === selectedId
      ? selectedDetail
      : enquiries.find((item) => item.id === selectedId)) || null;

  const handleSelectEnquiry = async (id) => {
    setSelectedId(id);
    setConfirmDeleteOpen(false);
    setActionNotice('');
    setDetailLoading(true);

    try {
      const data = await fetchAdminEnquiryById(id);
      if (data?.enquiry) {
        setSelectedDetail(data.enquiry);
      }
    } catch (err) {
      if (err?.status === 401) {
        onSessionExpired?.();
      } else if (err?.status === 404) {
        setSelectedDetail(null);
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusUpdate = async (nextStatus) => {
    if (!activeDetail || activeDetail.status === nextStatus || updatingStatus) {
      return;
    }

    setUpdatingStatus(true);
    setErrorMessage('');
    setActionNotice('');

    try {
      const data = await updateAdminEnquiryStatus(activeDetail.id, nextStatus);
      const updated = data?.enquiry;
      if (updated) {
        setSelectedDetail(updated);
        setActionNotice(`Marked as ${updated.status}.`);
        await loadEnquiries();
      }
    } catch (err) {
      handleApiError(err, 'Unable to update enquiry status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!activeDetail || deleting) return;

    setDeleting(true);
    setErrorMessage('');
    setActionNotice('');

    try {
      const targetId = activeDetail.id;
      await deleteAdminEnquiry(targetId);
      setConfirmDeleteOpen(false);
      setSelectedId(null);
      setSelectedDetail(null);
      setActionNotice('Enquiry permanently deleted.');
      await loadEnquiries();
    } catch (err) {
      handleApiError(err, 'Unable to delete enquiry.');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilter = statusFilter !== 'All' || debouncedSearch !== '';

  return (
    <div className="adm-enq">
      <div className="adm-enq__toolbar">
        <div className="adm-enq__filters" role="tablist" aria-label="Filter enquiries by status">
          {FILTER_STATUSES.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                className={`adm-enq__filter-chip ${active ? 'is-active' : ''}`}
                onClick={() => {
                  setStatusFilter(status);
                  setActionNotice('');
                }}
              >
                <span>{status}</span>
                <span className="adm-enq__filter-count">{counts[status] ?? 0}</span>
              </button>
            );
          })}
        </div>

        <div className="adm-enq__controls">
          <div className="adm-enq__search-wrap">
            <Search size={14} className="adm-enq__search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => {
                setSearchInput(event.target.value);
                setActionNotice('');
              }}
              placeholder="Search name, email, or subject..."
              aria-label="Search enquiries"
              className="adm-enq__search-input"
            />
            {searchInput && (
              <button
                type="button"
                className="adm-enq__search-clear"
                onClick={() => setSearchInput('')}
                aria-label="Clear search query"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="adm-verify-btn"
            onClick={loadEnquiries}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'is-spinning' : ''} aria-hidden="true" />
            <span>{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="adm-enq__alert is-error" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {actionNotice && !errorMessage && (
        <div className="adm-enq__alert is-success" role="status">
          <CheckCircle2 size={15} aria-hidden="true" />
          <span>{actionNotice}</span>
        </div>
      )}

      {loading && enquiries.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state adm-empty-state--large">
            <span className="adm-eyebrow">SYNCHRONIZING</span>
            <h3>Loading Enquiries...</h3>
            <p>Fetching records from MongoDB Atlas.</p>
          </div>
        </div>
      ) : enquiries.length === 0 ? (
        <div className="adm-panel">
          <div className="adm-empty-state adm-empty-state--large">
            <div className="adm-empty-state__icon" aria-hidden="true">
              <Inbox size={20} strokeWidth={1.6} />
            </div>
            <h3>
              {hasActiveFilter ? 'No Matching Enquiries Found' : 'No Client Enquiries Yet'}
            </h3>
            <p>
              {hasActiveFilter
                ? 'Try clearing your search term or selecting a different status filter.'
                : 'Validated submissions from the Contact page will appear here as soon as a visitor gets in touch.'}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                className="adm-enq__reset-btn"
                onClick={() => {
                  setStatusFilter('All');
                  setSearchInput('');
                  setDebouncedSearch('');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="adm-enq__layout">
          <div className="adm-enq__list" role="list" aria-label="Enquiry records">
            {enquiries.map((item) => {
              const isSelected = activeDetail?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="listitem"
                  className={`adm-enq__row ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handleSelectEnquiry(item.id)}
                >
                  <div className="adm-enq__row-top">
                    <span className="adm-enq__sender">{item.name}</span>
                    <span className={`adm-enq__status-pill ${getStatusModifier(item.status)}`}>
                      {item.status}
                    </span>
                  </div>

                  <p className="adm-enq__subject">{item.subject}</p>

                  <div className="adm-enq__row-meta">
                    <span>{item.email}</span>
                    <span>{formatDateTime(item.createdAt)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <section className="adm-enq__detail" aria-label="Selected enquiry detail">
            {!activeDetail ? (
              <div className="adm-empty-state">
                <h3>Select an Enquiry</h3>
                <p>Choose an enquiry from the list to read the message and manage its status.</p>
              </div>
            ) : (
              <>
                <header className="adm-enq__detail-head">
                  <div>
                    <span className="adm-eyebrow">
                      {detailLoading ? 'SYNCING RECORD...' : 'ENQUIRY RECORD'}
                    </span>
                    <h2 className="adm-enq__detail-title">{activeDetail.subject}</h2>
                    <p className="adm-enq__detail-time">
                      Received {formatDateTime(activeDetail.createdAt)}
                      {activeDetail.updatedAt &&
                      activeDetail.updatedAt !== activeDetail.createdAt
                        ? ` · Updated ${formatDateTime(activeDetail.updatedAt)}`
                        : ''}
                    </p>
                  </div>

                  <span className={`adm-enq__status-pill ${getStatusModifier(activeDetail.status)}`}>
                    {activeDetail.status}
                  </span>
                </header>

                <div className="adm-enq__sender-meta">
                  <div className="adm-enq__meta-box">
                    <span className="adm-enq__meta-label">SENDER</span>
                    <p className="adm-enq__meta-val">{activeDetail.name}</p>
                  </div>

                  <div className="adm-enq__meta-box">
                    <span className="adm-enq__meta-label">EMAIL</span>
                    <a
                      href={`mailto:${activeDetail.email}?subject=${encodeURIComponent(
                        `Re: ${activeDetail.subject}`
                      )}`}
                      className="adm-enq__meta-link"
                    >
                      <Mail size={13} aria-hidden="true" />
                      <span>{activeDetail.email}</span>
                    </a>
                  </div>

                  {activeDetail.phone && (
                    <div className="adm-enq__meta-box">
                      <span className="adm-enq__meta-label">PHONE</span>
                      <a href={`tel:${activeDetail.phone}`} className="adm-enq__meta-link">
                        <Phone size={13} aria-hidden="true" />
                        <span>{activeDetail.phone}</span>
                      </a>
                    </div>
                  )}
                </div>

                <div className="adm-enq__message-box">
                  <span className="adm-enq__meta-label">MESSAGE</span>
                  <p className="adm-enq__message-body">{activeDetail.message}</p>
                </div>

                <div className="adm-enq__actions-block">
                  <div>
                    <span className="adm-enq__meta-label">UPDATE STATUS</span>
                    <div className="adm-enq__status-actions">
                      {EDITABLE_STATUSES.map((statusOption) => {
                        const isCurrent = activeDetail.status === statusOption;
                        return (
                          <button
                            key={statusOption}
                            type="button"
                            className={`adm-enq__status-btn ${isCurrent ? 'is-current' : ''}`}
                            onClick={() => handleStatusUpdate(statusOption)}
                            disabled={updatingStatus || isCurrent}
                          >
                            {statusOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="adm-enq__delete-zone">
                    {!confirmDeleteOpen ? (
                      <button
                        type="button"
                        className="adm-enq__delete-trigger"
                        onClick={() => setConfirmDeleteOpen(true)}
                        disabled={deleting}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Delete Enquiry</span>
                      </button>
                    ) : (
                      <div className="adm-enq__confirm-box" role="alertdialog" aria-label="Confirm enquiry deletion">
                        <p>Delete this enquiry permanently? This cannot be undone.</p>
                        <div className="adm-enq__confirm-actions">
                          <button
                            type="button"
                            className="adm-enq__confirm-yes"
                            onClick={handleDelete}
                            disabled={deleting}
                          >
                            {deleting ? 'Deleting...' : 'Confirm Delete'}
                          </button>
                          <button
                            type="button"
                            className="adm-enq__confirm-no"
                            onClick={() => setConfirmDeleteOpen(false)}
                            disabled={deleting}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
