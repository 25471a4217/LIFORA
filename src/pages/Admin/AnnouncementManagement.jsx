import { useState, useMemo } from 'react';
import { dataService } from '../../services/dataService';
import Modal from '../../components/Modal';

export default function AnnouncementManagement() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [createModal, setCreateModal] = useState(false);
  const [toast, setToast] = useState('');

  const announcements = useMemo(() => dataService.getAnnouncements('admin'), [refreshKey]);

  const [form, setForm] = useState({
    title: '',
    message: '',
    category: 'Workshop',
    priority: 'Normal',
    targetAudience: 'ALL',
    expiryDate: '2026-10-31'
  });

  function handleCreate(e) {
    e.preventDefault();
    if (!form.title || !form.message) return;

    const res = dataService.createAnnouncement({
      title: form.title,
      message: form.message,
      category: form.category,
      priority: form.priority,
      targetAudience: form.targetAudience,
      expiryDate: form.expiryDate,
      adminName: 'Dr. Vikram Malhotra'
    });

    if (res.success) {
      setToast('Announcement broadcasted to student portals successfully!');
      setTimeout(() => setToast(''), 4000);
      setCreateModal(false);
      setRefreshKey(k => k + 1);
      setForm({
        title: '',
        message: '',
        category: 'Workshop',
        priority: 'Normal',
        targetAudience: 'ALL',
        expiryDate: '2026-10-31'
      });
    }
  }

  function handleDelete(id) {
    if (confirm('Delete this announcement?')) {
      dataService.deleteAnnouncement(id, 'Dr. Vikram Malhotra');
      setToast('Announcement removed.');
      setTimeout(() => setToast(''), 3000);
      setRefreshKey(k => k + 1);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            CAMPUS BROADCASTS &amp; ALERTS
          </div>
          <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
            Announcements &amp; Notices
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Publish workshops, events, exam timetables, and notices to student feeds and notification bells.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => setCreateModal(true)}
          style={{ padding: '0.7rem 1.4rem', fontSize: '0.92rem' }}
        >
          + Create Announcement
        </button>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div style={{
          padding: '0.8rem 1.2rem',
          background: 'rgba(59, 130, 246, 0.15)',
          border: '1px solid #3b82f6',
          borderRadius: '12px',
          color: '#93c5fd',
          fontWeight: 600
        }}>
          ✅ {toast}
        </div>
      )}

      {/* ── ANNOUNCEMENTS GRID ─────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.2rem' }}>
        {announcements.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
            No announcements currently published.
          </div>
        ) : (
          announcements.map(ann => {
            const priorityColor =
              ann.priority === 'Urgent' ? '#ef4444' :
              ann.priority === 'Important' ? '#f59e0b' : '#3b82f6';

            return (
              <div
                key={ann.id}
                style={{
                  background: '#1e293b',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '20px',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.15)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <span style={{
                      padding: '0.2rem 0.6rem',
                      borderRadius: '6px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: `${priorityColor}20`,
                      color: priorityColor
                    }}>
                      {ann.priority?.toUpperCase()} PRIORITY
                    </span>
                    <span style={{ fontSize: '0.76rem', color: '#94a3b8' }}>
                      Audience: <strong>{ann.targetAudience}</strong>
                    </span>
                  </div>

                  <h3 style={{ margin: '0.4rem 0 0.6rem', fontSize: '1.15rem', color: '#ffffff' }}>
                    {ann.title}
                  </h3>

                  <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.88rem', lineHeight: '1.5' }}>
                    {ann.message}
                  </p>
                </div>

                <div style={{ marginTop: '1.2rem', paddingTop: '0.8rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    Published: {ann.publishDate} · By: {ann.authorName}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(ann.id)}
                    style={{
                      padding: '0.3rem 0.6rem',
                      background: 'rgba(239, 68, 68, 0.15)',
                      color: '#f87171',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ── CREATE ANNOUNCEMENT MODAL ──────────────────────────────── */}
      {createModal && (
        <Modal
          title="Create New Campus Announcement 📢"
          onClose={() => setCreateModal(false)}
          footer={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', width: '100%' }}>
              <button className="secondary-btn" onClick={() => setCreateModal(false)}>Cancel</button>
              <button className="primary-btn" onClick={handleCreate}>Broadcast Announcement</button>
            </div>
          }
        >
          <form onSubmit={handleCreate}>
            <label>Announcement Title *</label>
            <input
              className="onboard-input"
              placeholder="e.g. 🤖 Hands-on GenAI Workshop this Saturday"
              required
              value={form.title}
              onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
            />

            <label style={{ marginTop: '0.6rem', display: 'block' }}>Message Body *</label>
            <textarea
              className="onboard-input"
              rows={4}
              placeholder="Enter full details, agenda, links, and instructions..."
              required
              value={form.message}
              onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
              style={{ resize: 'vertical' }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.8rem', marginTop: '0.6rem' }}>
              <div>
                <label>Category</label>
                <select
                  className="onboard-input"
                  value={form.category}
                  onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                >
                  <option value="Academic">Academic</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Event">Event</option>
                  <option value="Exam">Exam Notice</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div>
                <label>Priority</label>
                <select
                  className="onboard-input"
                  value={form.priority}
                  onChange={(e) => setForm(f => ({ ...f, priority: e.target.value }))}
                >
                  <option value="Normal">Normal</option>
                  <option value="Important">Important</option>
                  <option value="Urgent">Urgent 🔥</option>
                </select>
              </div>

              <div>
                <label>Target Audience</label>
                <select
                  className="onboard-input"
                  value={form.targetAudience}
                  onChange={(e) => setForm(f => ({ ...f, targetAudience: e.target.value }))}
                >
                  <option value="ALL">All Students</option>
                  <option value="BRANCH:Computer Science">Computer Science Only</option>
                  <option value="BRANCH:AI & Data Science">AI &amp; Data Science Only</option>
                  <option value="YEAR:Year 3">Year 3 Students Only</option>
                  <option value="YEAR:Year 4">Year 4 Students Only</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: '0.6rem' }}>
              <label>Expiry Date</label>
              <input
                type="date"
                className="onboard-input"
                value={form.expiryDate}
                onChange={(e) => setForm(f => ({ ...f, expiryDate: e.target.value }))}
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
