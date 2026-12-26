import { useState, useMemo } from 'react';
import { dataService } from '../../services/dataService';
import Modal from '../../components/Modal';

export default function NotificationManagement() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [sendModal, setSendModal] = useState(false);
  const [toast, setToast] = useState('');

  const notifications = useMemo(() => dataService.data.notifications, [refreshKey]);
  const students = useMemo(() => dataService.data.students, [refreshKey]);

  const [form, setForm] = useState({
    type: 'SYSTEM',
    title: '',
    message: '',
    targetType: 'ALL',
    targetStudentId: ''
  });

  const NOTIFICATION_TYPES = [
    'TASK_ASSIGNED',
    'TASK_DUE',
    'TASK_OVERDUE',
    'ANNOUNCEMENT',
    'ACHIEVEMENT',
    'SYSTEM'
  ];

  function handleSend(e) {
    e.preventDefault();
    if (!form.title || !form.message) return;

    let targetStudents = [];
    if (form.targetType === 'ALL') {
      targetStudents = students.filter(s => s.status === 'active');
    } else if (form.targetStudentId) {
      const match = students.find(s => s.id === form.targetStudentId);
      if (match) targetStudents = [match];
    }

    if (targetStudents.length === 0) {
      alert('No recipients selected.');
      return;
    }

    targetStudents.forEach(st => {
      dataService.createNotification({
        userId: st.id,
        type: form.type,
        title: form.title,
        message: form.message,
        persistent: form.type.includes('TASK')
      });
    });

    dataService.logActivity('Dr. Vikram Malhotra', 'SEND_NOTIFICATION', form.title, `Dispatched ${form.type} notification to ${targetStudents.length} student(s)`);

    setToast(`Sent notification to ${targetStudents.length} student(s)`);
    setTimeout(() => setToast(''), 3500);
    setSendModal(false);
    setRefreshKey(k => k + 1);
    setForm({
      type: 'SYSTEM',
      title: '',
      message: '',
      targetType: 'ALL',
      targetStudentId: ''
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            NOTIFICATION ENGINE &amp; AUDIT LOGS
          </div>
          <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
            System Notification Management
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Monitor dispatched alerts, persistent task reminders, and trigger customized notifications.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => setSendModal(true)}
          style={{ padding: '0.7rem 1.4rem', fontSize: '0.92rem' }}
        >
          + Send Notification Alert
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

      {/* ── NOTIFICATIONS LOG TABLE ───────────────────────────────── */}
      <div style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: '#0f172a', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
                <th style={{ padding: '1rem 1.2rem' }}>Type</th>
                <th style={{ padding: '1rem 1rem' }}>Recipient Student</th>
                <th style={{ padding: '1rem 1rem' }}>Title &amp; Message</th>
                <th style={{ padding: '1rem 1rem' }}>Status</th>
                <th style={{ padding: '1rem 1.2rem', textAlign: 'right' }}>Sent At</th>
              </tr>
            </thead>
            <tbody>
              {notifications.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '3rem 1rem', textAlign: 'center', color: '#94a3b8' }}>
                    No notifications logged.
                  </td>
                </tr>
              ) : (
                notifications.map(n => {
                  const student = students.find(s => s.id === n.userId);
                  const typeColor =
                    n.type === 'TASK_OVERDUE' ? '#ef4444' :
                    n.type === 'TASK_ASSIGNED' ? '#3b82f6' :
                    n.type === 'ANNOUNCEMENT' ? '#8b5cf6' :
                    n.type === 'ACHIEVEMENT' ? '#ec4899' : '#10b981';

                  return (
                    <tr key={n.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '1rem 1.2rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          background: `${typeColor}20`,
                          color: typeColor
                        }}>
                          {n.type}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1rem', color: '#e2e8f0' }}>
                        {student ? student.name : 'Broadcast / Student'}
                      </td>

                      <td style={{ padding: '1rem 1rem' }}>
                        <strong style={{ color: '#ffffff', display: 'block', fontSize: '0.9rem' }}>{n.title}</strong>
                        <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{n.message}</span>
                      </td>

                      <td style={{ padding: '1rem 1rem' }}>
                        <span style={{
                          fontSize: '0.75rem',
                          color: n.read ? '#94a3b8' : '#60a5fa',
                          fontWeight: 600
                        }}>
                          {n.read ? '✓ Read' : '● Unread'}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1.2rem', textAlign: 'right', color: '#94a3b8', fontSize: '0.78rem' }}>
                        {new Date(n.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── SEND NOTIFICATION MODAL ────────────────────────────────── */}
      {sendModal && (
        <Modal
          title="Send Real-time Student Notification 🔔"
          onClose={() => setSendModal(false)}
          footer={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', width: '100%' }}>
              <button className="secondary-btn" onClick={() => setSendModal(false)}>Cancel</button>
              <button className="primary-btn" onClick={handleSend}>Dispatch Alert</button>
            </div>
          }
        >
          <form onSubmit={handleSend}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div>
                <label>Notification Type</label>
                <select
                  className="onboard-input"
                  value={form.type}
                  onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))}
                >
                  {NOTIFICATION_TYPES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label>Audience</label>
                <select
                  className="onboard-input"
                  value={form.targetType}
                  onChange={(e) => setForm(f => ({ ...f, targetType: e.target.value }))}
                >
                  <option value="ALL">Broadcast to All Students</option>
                  <option value="INDIVIDUAL">Single Student</option>
                </select>
              </div>
            </div>

            {form.targetType === 'INDIVIDUAL' && (
              <div style={{ marginTop: '0.6rem' }}>
                <label>Select Student</label>
                <select
                  className="onboard-input"
                  value={form.targetStudentId}
                  onChange={(e) => setForm(f => ({ ...f, targetStudentId: e.target.value }))}
                >
                  <option value="">-- Select Student --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ marginTop: '0.6rem' }}>
              <label>Alert Title *</label>
              <input
                className="onboard-input"
                placeholder="e.g. Action Required: Midterm Verification"
                required
                value={form.title}
                onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
              />
            </div>

            <div style={{ marginTop: '0.6rem' }}>
              <label>Message Content *</label>
              <textarea
                className="onboard-input"
                rows={3}
                placeholder="Enter alert message for the student notification center..."
                required
                value={form.message}
                onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
