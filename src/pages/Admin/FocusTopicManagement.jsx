import { useState, useMemo } from 'react';
import { dataService } from '../../services/dataService';
import Modal from '../../components/Modal';

const ICONIC_EMOJIS = [
  '🎯', '💻', '🤖', '🧠', '⚛️', '☁️', '🔐', '📊',
  '📱', '🎨', '🚀', '📚', '⚙️', '🧮', '🌐', '🔬',
  '💼', '📈', '🎓', '⚡', '🛠️', '🧩', '🎮', '💡'
];

export default function FocusTopicManagement() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [createModal, setCreateModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [toast, setToast] = useState('');

  const topics = useMemo(() => dataService.getFocusTopics(), [refreshKey]);

  const [form, setForm] = useState({
    name: '',
    description: '',
    icon: '🎯'
  });

  function handleCreate(e) {
    e.preventDefault();
    if (!form.name) return;

    const res = dataService.addFocusTopic(form, 'Dr. Vikram Malhotra');
    if (res.success) {
      setToast(`Added focus topic: ${form.name}`);
      setTimeout(() => setToast(''), 3500);
      setCreateModal(false);
      setRefreshKey(k => k + 1);
      setForm({ name: '', description: '', icon: '🎯' });
    } else {
      alert(res.error || 'Failed to add topic.');
    }
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingTopic || !editingTopic.name) return;

    dataService.updateFocusTopic(editingTopic.id, {
      name: editingTopic.name,
      description: editingTopic.description,
      icon: editingTopic.icon
    }, 'Dr. Vikram Malhotra');

    setToast(`Updated topic ${editingTopic.name}`);
    setTimeout(() => setToast(''), 3500);
    setEditingTopic(null);
    setRefreshKey(k => k + 1);
  }

  function handleToggleStatus(topicId) {
    const res = dataService.toggleFocusTopicStatus(topicId, 'Dr. Vikram Malhotra');
    if (res.success) {
      setToast(`Topic ${res.topic.name} status is now ${res.topic.status}`);
      setTimeout(() => setToast(''), 3500);
      setRefreshKey(k => k + 1);
    }
  }

  function handleDelete(topicId) {
    if (confirm('Are you sure you want to delete this focus topic from the catalog?')) {
      dataService.deleteFocusTopic(topicId, 'Dr. Vikram Malhotra');
      setToast('Focus topic deleted.');
      setTimeout(() => setToast(''), 3500);
      setRefreshKey(k => k + 1);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            CURRICULUM &amp; FOCUS CATALOG
          </div>
          <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
            Focus Topic Management
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Manage focus tracks available for students to select (maximum 5 active topics per student).
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => setCreateModal(true)}
          style={{ padding: '0.7rem 1.4rem', fontSize: '0.92rem' }}
        >
          + Add New Focus Topic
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

      {/* ── TOPICS GRID ───────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.2rem' }}>
        {topics.map(topic => {
          const isActive = topic.status === 'ACTIVE';

          return (
            <div
              key={topic.id}
              style={{
                background: '#1e293b',
                border: `1px solid ${isActive ? 'rgba(255, 255, 255, 0.08)' : 'rgba(239, 68, 68, 0.2)'}`,
                borderRadius: '20px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                opacity: isActive ? 1 : 0.75
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '2rem' }}>{topic.icon || '🎯'}</span>
                  <span style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: isActive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: isActive ? '#34d399' : '#f87171'
                  }}>
                    {topic.status}
                  </span>
                </div>

                <h3 style={{ margin: '0.8rem 0 0.4rem', fontSize: '1.2rem', color: '#ffffff' }}>
                  {topic.name}
                </h3>
                <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.86rem', lineHeight: '1.5' }}>
                  {topic.description}
                </p>
              </div>

              <div style={{ marginTop: '1.2rem', paddingTop: '0.8rem', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setEditingTopic({ ...topic })}
                  style={{
                    padding: '0.35rem 0.7rem',
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  ✏️ Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleStatus(topic.id)}
                  style={{
                    padding: '0.35rem 0.7rem',
                    background: isActive ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    color: isActive ? '#f87171' : '#34d399',
                    border: `1px solid ${isActive ? 'rgba(239, 68, 68, 0.25)' : 'rgba(16, 185, 129, 0.25)'}`,
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  {isActive ? '⏸️ Deactivate' : '▶️ Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(topic.id)}
                  style={{
                    padding: '0.35rem 0.7rem',
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── ADD TOPIC MODAL ────────────────────────────────────────── */}
      {createModal && (
        <Modal
          title="Add New Focus Topic 🎯"
          onClose={() => setCreateModal(false)}
          footer={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', width: '100%' }}>
              <button className="secondary-btn" onClick={() => setCreateModal(false)}>Cancel</button>
              <button className="primary-btn" onClick={handleCreate}>Add Topic to Catalog</button>
            </div>
          }
        >
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '0.8rem' }}>
              <div>
                <label>Topic Name *</label>
                <input
                  className="onboard-input"
                  placeholder="e.g. Cloud Computing & DevOps"
                  required
                  value={form.name}
                  onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div>
                <label>Iconic Emoji</label>
                <input
                  className="onboard-input"
                  placeholder="☁️"
                  value={form.icon}
                  onChange={(e) => setForm(f => ({ ...f, icon: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ marginTop: '0.6rem' }}>
              <label style={{ fontSize: '0.78rem', display: 'block', marginBottom: '0.35rem' }}>
                Select an Iconic Emoji (selected: <span style={{ fontSize: '1.1rem' }}>{form.icon || '🎯'}</span>)
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {ICONIC_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, icon: emoji }))}
                    aria-label={`Select emoji ${emoji}`}
                    style={{
                      width: '36px',
                      height: '36px',
                      fontSize: '1.15rem',
                      borderRadius: '8px',
                      border: form.icon === emoji ? '2px solid #3b82f6' : '1px solid var(--border)',
                      background: form.icon === emoji ? 'rgba(59, 130, 246, 0.16)' : 'var(--surface)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '0.6rem' }}>
              <label>Description *</label>
              <textarea
                className="onboard-input"
                rows={3}
                placeholder="Describe focus objectives, target skills, and relevance..."
                required
                value={form.description}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
              />
            </div>
          </form>
        </Modal>
      )}

      {/* ── EDIT TOPIC MODAL ───────────────────────────────────────── */}
      {editingTopic && (
        <Modal
          title={`Edit Focus Topic: ${editingTopic.name}`}
          onClose={() => setEditingTopic(null)}
          footer={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', width: '100%' }}>
              <button className="secondary-btn" onClick={() => setEditingTopic(null)}>Cancel</button>
              <button className="primary-btn" onClick={handleSaveEdit}>Save Changes</button>
            </div>
          }
        >
          <form onSubmit={handleSaveEdit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '0.8rem' }}>
              <div>
                <label>Topic Name</label>
                <input
                  className="onboard-input"
                  value={editingTopic.name}
                  onChange={(e) => setEditingTopic(t => ({ ...t, name: e.target.value }))}
                />
              </div>
              <div>
                <label>Iconic Emoji</label>
                <input
                  className="onboard-input"
                  value={editingTopic.icon}
                  onChange={(e) => setEditingTopic(t => ({ ...t, icon: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ marginTop: '0.6rem' }}>
              <label style={{ fontSize: '0.78rem', display: 'block', marginBottom: '0.35rem' }}>
                Select an Iconic Emoji (selected: <span style={{ fontSize: '1.1rem' }}>{editingTopic.icon || '🎯'}</span>)
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {ICONIC_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setEditingTopic(t => ({ ...t, icon: emoji }))}
                    aria-label={`Select emoji ${emoji}`}
                    style={{
                      width: '36px',
                      height: '36px',
                      fontSize: '1.15rem',
                      borderRadius: '8px',
                      border: editingTopic.icon === emoji ? '2px solid #3b82f6' : '1px solid var(--border)',
                      background: editingTopic.icon === emoji ? 'rgba(59, 130, 246, 0.16)' : 'var(--surface)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '0.6rem' }}>
              <label>Description</label>
              <textarea
                className="onboard-input"
                rows={3}
                value={editingTopic.description}
                onChange={(e) => setEditingTopic(t => ({ ...t, description: e.target.value }))}
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
