import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';
import {
  deleteMaterialForUser,
  formatFileSize,
  isPdfFile,
  listMaterialsForUser,
  saveMaterialForUser,
} from '../../services/studyMaterialsService';

export default function MyStudyMaterialsPage({ autoOpenUpload = false, onConsumeAutoOpen }) {
  const { state } = useApp();
  const user = state.user || {};
  const ownerId = user.id || user.email || '';

  const userSubjects = useMemo(() => {
    const chosen = [
      ...(state.selectedAreas || []),
      ...(user.focusTopics || []),
      ...(user.focusAreas || []),
    ];
    const defaults = ['General', 'Computer Science', 'Mathematics', 'Exam Prep', 'Project Notes'];
    return Array.from(new Set([...chosen, ...defaults])).filter(Boolean);
  }, [state.selectedAreas, user.focusAreas, user.focusTopics]);

  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');

  const [showUpload, setShowUpload] = useState(autoOpenUpload);
  const [queuedFiles, setQueuedFiles] = useState([]);
  const [docName, setDocName] = useState('');
  const [subject, setSubject] = useState(userSubjects[0] || 'General');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const [viewingItem, setViewingItem] = useState(null);
  const [viewingUrl, setViewingUrl] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (autoOpenUpload) {
      setShowUpload(true);
      onConsumeAutoOpen?.();
    }
  }, [autoOpenUpload, onConsumeAutoOpen]);

  const loadMaterials = useCallback(async () => {
    if (!ownerId) {
      setMaterials([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const items = await listMaterialsForUser(ownerId);
      setMaterials(items);
    } catch (err) {
      setError(err?.message || 'Unable to load your study materials.');
    } finally {
      setLoading(false);
    }
  }, [ownerId]);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  useEffect(() => {
    if (!viewingItem?.blob) {
      setViewingUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(viewingItem.blob);
    setViewingUrl(url);
    return () => {
      try {
        URL.revokeObjectURL(url);
      } catch (_) {}
    };
  }, [viewingItem]);

  function addFiles(fileList) {
    setError('');
    const arr = Array.from(fileList || []);
    if (arr.length === 0) return;

    const valid = arr.filter(isPdfFile);
    const rejected = arr.length - valid.length;
    if (rejected > 0) {
      setError(`${rejected} non-PDF file(s) skipped. Only PDF files are allowed.`);
    }
    if (valid.length === 0) return;

    setQueuedFiles((prev) => [...prev, ...valid]);
    if (!docName && valid.length === 1 && queuedFiles.length === 0) {
      setDocName(valid[0].name.replace(/\.pdf$/i, ''));
    }
  }

  function removeQueuedFile(index) {
    setQueuedFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleUploadSubmit(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!ownerId) {
      setError('Please sign in to upload study materials.');
      return;
    }
    if (queuedFiles.length === 0) {
      setError('Please select at least one PDF file to upload.');
      return;
    }

    setUploading(true);
    setProgress(0);
    let savedCount = 0;

    try {
      for (let i = 0; i < queuedFiles.length; i += 1) {
        const file = queuedFiles[i];
        const baseName = queuedFiles.length === 1 && docName.trim()
          ? docName.trim()
          : docName.trim()
            ? `${docName.trim()} - ${file.name.replace(/\.pdf$/i, '')}`
            : file.name.replace(/\.pdf$/i, '');

        await saveMaterialForUser({
          ownerId,
          file,
          name: baseName,
          subject,
          description,
          onProgress: (filePct) => {
            const overall = Math.round(((i + filePct / 100) / queuedFiles.length) * 100);
            setProgress(overall);
          },
        });
        savedCount += 1;
      }

      setProgress(100);
      setQueuedFiles([]);
      setDocName('');
      setDescription('');
      setShowUpload(false);
      await loadMaterials();
      setNotice(`Saved ${savedCount} PDF ${savedCount === 1 ? 'document' : 'documents'} to your private library.`);
      setTimeout(() => setNotice(''), 4500);
    } catch (err) {
      setError(err?.message || 'Failed to upload PDF file(s).');
    } finally {
      setUploading(false);
    }
  }

  function handleDownload(item) {
    if (!item?.blob) return;
    const url = URL.createObjectURL(item.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.originalFilename || `${item.name}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch (_) {}
    }, 1000);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setError('');
    try {
      await deleteMaterialForUser(ownerId, deleteTarget.id);
      if (viewingItem?.id === deleteTarget.id) setViewingItem(null);
      setMaterials((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setNotice(`Deleted "${deleteTarget.name}".`);
      setTimeout(() => setNotice(''), 3500);
    } catch (err) {
      setError(err?.message || 'Could not delete document.');
    } finally {
      setDeleteTarget(null);
    }
  }

  const filterCategories = useMemo(() => {
    const used = materials.map((m) => m.subject).filter(Boolean);
    return ['All', ...Array.from(new Set([...used, ...userSubjects]))];
  }, [materials, userSubjects]);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      if (subjectFilter !== 'All' && m.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        (m.name || '').toLowerCase().includes(q) ||
        (m.subject || '').toLowerCase().includes(q) ||
        (m.description || '').toLowerCase().includes(q) ||
        (m.originalFilename || '').toLowerCase().includes(q)
      );
    });
  }, [materials, search, subjectFilter]);

  return (
    <div className="page-content lf-animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Personal Library</span>
          <h2 style={{ margin: 0, color: 'var(--text)' }}>My Study Materials</h2>
          <p style={{ margin: '0.3rem 0 0', color: 'var(--muted)', fontSize: '0.92rem' }}>
            Upload, organize, preview, and download your private study PDFs. Stored privately for your account.
          </p>
        </div>
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            setError('');
            setShowUpload((v) => !v);
          }}
        >
          {showUpload ? 'Close Uploader' : '+ Add PDFs'}
        </button>
      </div>

      {notice && (
        <div
          role="status"
          style={{
            padding: '0.8rem 1rem',
            borderRadius: '12px',
            background: 'var(--surface-sage)',
            border: '1px solid var(--sage-300)',
            color: 'var(--sage-700)',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          ✓ {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            padding: '0.8rem 1rem',
            borderRadius: '12px',
            background: 'var(--accent-rose-soft)',
            border: '1px solid var(--accent-rose)',
            color: 'var(--accent-rose)',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          {error}
        </div>
      )}

      {/* PDF Upload Panel */}
      {showUpload && (
        <section className="lf-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span className="eyebrow" style={{ marginBottom: '0.15rem' }}>Upload PDFs</span>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Add Documents to Your Library</h3>
            </div>
            <span className="lf-pill-sage">Private to {user.name || user.email || 'your account'}</span>
          </div>

          <form onSubmit={handleUploadSubmit} style={{ display: 'grid', gap: '1rem' }}>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                addFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
              style={{
                border: `2px dashed ${dragActive ? 'var(--sage-500)' : 'var(--border-strong)'}`,
                background: dragActive ? 'var(--surface-sage)' : 'var(--bg-cream)',
                borderRadius: '16px',
                padding: '1.6rem 1.25rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'border-color 0.16s ease, background 0.16s ease',
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.35rem' }} aria-hidden="true">📄</div>
              <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '0.96rem' }}>
                Click to select or drag &amp; drop PDF files here
              </div>
              <div style={{ color: 'var(--muted)', fontSize: '0.82rem', marginTop: '0.2rem' }}>
                Supports uploading one or multiple PDF files
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>

            {queuedFiles.length > 0 && (
              <div style={{ display: 'grid', gap: '0.45rem' }}>
                {queuedFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.6rem 0.9rem',
                      borderRadius: '12px',
                      background: 'var(--surface-strong)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        📄 {file.name}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                        {formatFileSize(file.size)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => removeQueuedFile(idx)}
                      disabled={uploading}
                      style={{ color: 'var(--accent-rose)', padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
              <div>
                <label className="lf-label" htmlFor="pdfDocName">
                  Document Name {queuedFiles.length > 1 ? '(optional prefix)' : ''}
                </label>
                <input
                  id="pdfDocName"
                  className="lf-input"
                  type="text"
                  placeholder="e.g. DSA Unit 3 Notes"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                />
              </div>

              <div>
                <label className="lf-label" htmlFor="pdfSubject">Subject / Category</label>
                <select
                  id="pdfSubject"
                  className="lf-input"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  {userSubjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="lf-label" htmlFor="pdfDesc">Description (optional)</label>
              <textarea
                id="pdfDesc"
                className="lf-input"
                rows={2}
                placeholder="Add notes about what this PDF covers..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>

            {uploading && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
                  <span>Uploading &amp; saving to your library...</span>
                  <span>{progress}%</span>
                </div>
                <div style={{ height: '8px', borderRadius: '999px', background: 'var(--surface-strong)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'var(--sage-500)', transition: 'width 0.2s ease' }} />
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setShowUpload(false);
                  setQueuedFiles([]);
                }}
                disabled={uploading}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn" disabled={uploading || queuedFiles.length === 0}>
                {uploading ? `Uploading (${progress}%)...` : 'Save PDF to Library'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Subject Filter */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="lf-input"
          type="search"
          placeholder="Search PDFs by name, subject, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: '220px' }}
        />
        <select
          className="lf-input"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          style={{ width: 'auto', minWidth: '180px' }}
          aria-label="Filter study materials by subject"
        >
          {filterCategories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Materials Grid */}
      {loading ? (
        <div className="lf-empty">
          <p style={{ margin: 0 }}>Loading your study materials...</p>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="lf-empty">
          <div style={{ fontSize: '1.8rem' }} aria-hidden="true">📚</div>
          <h3>{materials.length === 0 ? 'No PDFs uploaded yet' : 'No matching PDFs found'}</h3>
          <p style={{ margin: '0 0 1rem', fontSize: '0.88rem' }}>
            {materials.length === 0
              ? 'Upload your notes, textbooks, or worksheets to keep them organized in one private space.'
              : 'Try adjusting your search query or subject filter.'}
          </p>
          {materials.length === 0 && (
            <button type="button" className="primary-btn" onClick={() => setShowUpload(true)}>
              + Add PDFs
            </button>
          )}
        </div>
      ) : (
        <div className="course-grid">
          {filteredMaterials.map((item) => {
            const uploadedDate = new Date(item.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });
            return (
              <article
                key={item.id}
                className="lf-card"
                style={{
                  padding: '1.3rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div
                    aria-hidden="true"
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: 'var(--surface-sage)',
                      color: 'var(--sage-700)',
                      border: '1px solid var(--sage-200)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.25rem',
                      flexShrink: 0,
                    }}
                  >
                    📄
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--text)', wordBreak: 'break-word' }}>
                      {item.name}
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center', marginTop: '0.3rem' }}>
                      <span className="lf-pill-sage">{item.subject}</span>
                      <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                        {formatFileSize(item.size)} · {uploadedDate}
                      </span>
                    </div>
                  </div>
                </div>

                {item.description && (
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {item.description}
                  </p>
                )}

                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: 'auto', paddingTop: '0.45rem' }}>
                  <button
                    type="button"
                    className="primary-btn"
                    style={{ flex: 1, minHeight: '38px', padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
                    onClick={() => setViewingItem(item)}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    className="secondary-btn"
                    style={{ flex: 1, minHeight: '38px', padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
                    onClick={() => handleDownload(item)}
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    className="ghost-btn"
                    style={{ color: 'var(--accent-rose)', padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
                    onClick={() => setDeleteTarget(item)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* PDF Viewer Modal */}
      {viewingItem && (
        <Modal
          title={viewingItem.name}
          onClose={() => setViewingItem(null)}
          footer={
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', width: '100%' }}>
              <button type="button" className="secondary-btn" onClick={() => handleDownload(viewingItem)}>
                Download PDF
              </button>
              <button type="button" className="primary-btn" onClick={() => setViewingItem(null)}>
                Close
              </button>
            </div>
          }
        >
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              <strong style={{ color: 'var(--text)' }}>{viewingItem.subject}</strong> · {formatFileSize(viewingItem.size)}
              {viewingItem.description ? ` — ${viewingItem.description}` : ''}
            </div>
            {viewingUrl ? (
              <iframe
                title={viewingItem.name}
                src={viewingUrl}
                style={{
                  width: '100%',
                  height: '62vh',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  background: 'var(--surface-strong)',
                }}
              />
            ) : (
              <p style={{ color: 'var(--muted)', margin: 0 }}>Preparing PDF preview...</p>
            )}
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <Modal
          title="Delete PDF?"
          onClose={() => setDeleteTarget(null)}
          footer={
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end', width: '100%' }}>
              <button type="button" className="secondary-btn" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn"
                style={{ background: '#B86B6B', color: '#FFFFFF' }}
                onClick={handleConfirmDelete}
              >
                Confirm Delete
              </button>
            </div>
          }
        >
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Are you sure you want to permanently delete <strong>{deleteTarget.name}</strong> from your study materials library?
          </p>
        </Modal>
      )}
    </div>
  );
}
