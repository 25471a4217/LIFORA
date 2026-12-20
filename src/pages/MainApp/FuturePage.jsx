import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';

const DEFAULT_GOALS = [
  { id: 'g1', title: 'Complete core skill foundations', category: 'Learning', progress: 68, targetDate: '2026-12-31' },
  { id: 'g2', title: 'Build a personal portfolio project', category: 'Career', progress: 42, targetDate: '2027-02-15' },
  { id: 'g3', title: 'Maintain a 30-day wellness & reading streak', category: 'Wellness', progress: 50, targetDate: '2027-01-30' },
];

export default function FuturePage() {
  const { state } = useApp();
  const storageKey = `lifora_goals_${state.user?.id || 'default'}`;
  const selectedSkills = state.user?.focusTopics || state.user?.focusAreas || state.selectedAreas || [];
  const targetGoal = state.user?.mainGoal || state.mainGoal || 'Personal Growth & Mastery';

  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return DEFAULT_GOALS;
  });

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', category: 'Learning', progress: 0, targetDate: '2027-01-31' });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(goals));
    } catch (_) {}
  }, [goals, storageKey]);

  function openAdd() {
    setEditing(null);
    setForm({ title: '', category: 'Learning', progress: 0, targetDate: '2027-01-31' });
    setShowModal(true);
  }

  function openEdit(g) {
    setEditing(g);
    setForm({ title: g.title, category: g.category || 'Learning', progress: g.progress || 0, targetDate: g.targetDate || '' });
    setShowModal(true);
  }

  function saveGoal(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editing) {
      setGoals(prev => prev.map(g => (g.id === editing.id ? { ...g, ...form, title: form.title.trim(), progress: Number(form.progress) } : g)));
    } else {
      setGoals(prev => [
        { id: `g-${Date.now()}`, title: form.title.trim(), category: form.category, progress: Number(form.progress), targetDate: form.targetDate },
        ...prev,
      ]);
    }
    setShowModal(false);
  }

  function updateProgress(id, progress) {
    setGoals(prev => prev.map(g => (g.id === id ? { ...g, progress: Number(progress) } : g)));
  }

  function deleteGoal(id) {
    setGoals(prev => prev.filter(g => g.id !== id));
  }

  const avgProgress = goals.length > 0
    ? Math.round(goals.reduce((s, g) => s + (g.progress || 0), 0) / goals.length)
    : 0;

  const timeline = [
    { period: 'Phase 1', label: `Foundations of ${selectedSkills[0] || 'Core Habits'}` },
    { period: 'Phase 2', label: `Deepening ${selectedSkills[1] || 'Key Skills'} & Execution` },
    { period: 'Phase 3', label: `Applied Projects in ${selectedSkills[2] || 'Priority Areas'}` },
    { period: 'Milestone', label: targetGoal },
  ];

  return (
    <div className="page-content lf-animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Goals &amp; Roadmap</span>
          <h2>Long-Term Goals</h2>
          <p style={{ color: 'var(--muted)', margin: '0.3rem 0 0' }}>{targetGoal}</p>
        </div>
        <button type="button" className="primary-btn" onClick={openAdd}>+ Add Goal</button>
      </div>

      {/* Overall Goal Progress */}
      <div className="lf-dash-hero" style={{ padding: '1.35rem 1.75rem' }}>
        <div>
          <div className="eyebrow">Overall Progress</div>
          <h3 style={{ margin: 0, fontSize: '1.45rem' }}>{goals.length} Active Goals · {avgProgress}% Average Completion</h3>
        </div>
        <div style={{ width: '220px', height: '10px', background: 'var(--sage-200)', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ width: `${avgProgress}%`, height: '100%', background: 'var(--sage-500)', transition: 'width 0.4s ease' }} />
        </div>
      </div>

      {/* Goals List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {goals.length === 0 ? (
          <div className="lf-empty" style={{ gridColumn: '1 / -1' }}>
            <h3>No goals set yet</h3>
            <p style={{ margin: '0 0 1rem' }}>Define a clear goal to stay focused on what matters most.</p>
            <button type="button" className="primary-btn" onClick={openAdd}>Create First Goal</button>
          </div>
        ) : (
          goals.map((g) => (
            <article key={g.id} className="lf-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="lf-pill-sage">{g.category || 'Goal'}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{g.targetDate ? `Target: ${g.targetDate}` : 'Ongoing'}</span>
              </div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontFamily: 'var(--font-sans)' }}>{g.title}</h3>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                  <span style={{ color: 'var(--muted)' }}>Progress</span>
                  <strong style={{ color: 'var(--sage-600)' }}>{g.progress}%</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={g.progress}
                  onChange={(e) => updateProgress(g.id, e.target.value)}
                  aria-label={`Progress for ${g.title}`}
                  style={{ width: '100%', accentColor: 'var(--sage-500)', cursor: 'pointer' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="ghost-btn" onClick={() => openEdit(g)}>Edit</button>
                <button type="button" className="ghost-btn" style={{ color: 'var(--accent-rose)' }} onClick={() => deleteGoal(g.id)}>Delete</button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Milestone Roadmap */}
      <section className="lf-card" style={{ padding: '1.5rem' }}>
        <div className="eyebrow">Roadmap</div>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}>Your Path Forward</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
          {timeline.map((step) => (
            <div
              key={step.period}
              style={{
                padding: '1rem',
                borderRadius: '14px',
                background: 'var(--bg-cream)',
                border: '1px solid var(--border)',
              }}
            >
              <strong style={{ display: 'block', color: 'var(--sage-600)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem' }}>
                {step.period}
              </strong>
              <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text)' }}>{step.label}</span>
            </div>
          ))}
        </div>
      </section>

      {showModal && (
        <Modal
          title={editing ? 'Edit Goal' : 'Add New Goal'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button type="button" className="ghost-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" form="goalForm" className="primary-btn">{editing ? 'Save Goal' : 'Create Goal'}</button>
            </>
          }
        >
          <form id="goalForm" onSubmit={saveGoal} style={{ display: 'grid', gap: '0.9rem' }}>
            <div>
              <label htmlFor="goalTitle" className="lf-label">Goal Title</label>
              <input
                id="goalTitle"
                type="text"
                className="lf-input"
                placeholder="e.g. Read 12 books this year"
                value={form.title}
                onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label htmlFor="goalCat" className="lf-label">Category</label>
                <select
                  id="goalCat"
                  className="lf-input"
                  value={form.category}
                  onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                >
                  <option value="Learning">Learning</option>
                  <option value="Career">Career</option>
                  <option value="Wellness">Wellness</option>
                  <option value="Finance">Finance</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>
              <div>
                <label htmlFor="goalDate" className="lf-label">Target Date</label>
                <input
                  id="goalDate"
                  type="date"
                  className="lf-input"
                  value={form.targetDate}
                  onChange={(e) => setForm(f => ({ ...f, targetDate: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label htmlFor="goalProgress" className="lf-label">Starting Progress ({form.progress}%)</label>
              <input
                id="goalProgress"
                type="range"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) => setForm(f => ({ ...f, progress: Number(e.target.value) }))}
                style={{ width: '100%', accentColor: 'var(--sage-500)' }}
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
