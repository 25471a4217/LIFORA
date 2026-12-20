import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';

const DEFAULT_HABITS = [
  { id: 'h1', name: 'Focused study or deep work', category: 'Learning', streak: 12, targetPerWeek: 6, completedDates: [] },
  { id: 'h2', name: 'Daily movement or walk', category: 'Wellness', streak: 7, targetPerWeek: 5, completedDates: [] },
  { id: 'h3', name: 'Read for 20 minutes', category: 'Growth', streak: 5, targetPerWeek: 7, completedDates: [] },
  { id: 'h4', name: 'Evening journal reflection', category: 'Mindfulness', streak: 4, targetPerWeek: 7, completedDates: [] },
];

const CATEGORIES = ['Wellness', 'Learning', 'Productivity', 'Mindfulness', 'Growth'];

function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    days.push({
      iso: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
    });
  }
  return days;
}

export default function HabitsPage() {
  const { state, updateUser } = useApp();
  const storageKey = `lifora_habits_${state.user?.id || 'default'}`;
  const todayIso = new Date().toISOString().slice(0, 10);
  const last7 = getLast7Days();

  const [habits, setHabits] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return DEFAULT_HABITS;
  });

  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [form, setForm] = useState({ name: '', category: 'Wellness', targetPerWeek: 5 });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(habits));
    } catch (_) {}
  }, [habits, storageKey]);

  const doneToday = habits.filter(h => (h.completedDates || []).includes(todayIso)).length;
  const consistency = habits.length > 0 ? Math.round((doneToday / habits.length) * 100) : 0;

  function openAdd() {
    setEditingHabit(null);
    setForm({ name: '', category: 'Wellness', targetPerWeek: 5 });
    setShowModal(true);
  }

  function openEdit(habit) {
    setEditingHabit(habit);
    setForm({ name: habit.name, category: habit.category || 'Wellness', targetPerWeek: habit.targetPerWeek || 5 });
    setShowModal(true);
  }

  function saveHabit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingHabit) {
      setHabits(prev =>
        prev.map(h =>
          h.id === editingHabit.id
            ? { ...h, name: form.name.trim(), category: form.category, targetPerWeek: Number(form.targetPerWeek) || 5 }
            : h
        )
      );
    } else {
      setHabits(prev => [
        ...prev,
        {
          id: `h-${Date.now()}`,
          name: form.name.trim(),
          category: form.category,
          streak: 0,
          targetPerWeek: Number(form.targetPerWeek) || 5,
          completedDates: [],
        },
      ]);
    }
    setShowModal(false);
  }

  function toggleToday(id) {
    setHabits(prev =>
      prev.map(h => {
        if (h.id !== id) return h;
        const dates = h.completedDates || [];
        const hasToday = dates.includes(todayIso);
        const nextDates = hasToday ? dates.filter(d => d !== todayIso) : [...dates, todayIso];
        const nextStreak = hasToday ? Math.max(0, (h.streak || 0) - 1) : (h.streak || 0) + 1;
        if (!hasToday) {
          updateUser({ xp: (state.user?.xp || 0) + 15 });
        }
        return { ...h, completedDates: nextDates, streak: nextStreak };
      })
    );
  }

  function deleteHabit(id) {
    setHabits(prev => prev.filter(h => h.id !== id));
  }

  return (
    <div className="page-content lf-animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Habit Tracker</span>
          <h2>Daily Habits &amp; Streaks</h2>
          <p style={{ color: 'var(--muted)', margin: '0.3rem 0 0' }}>
            Small, consistent actions compound into meaningful change.
          </p>
        </div>
        <button type="button" className="primary-btn" onClick={openAdd}>+ Add Habit</button>
      </div>

      {/* Summary Banner */}
      <div className="lf-dash-hero" style={{ padding: '1.35rem 1.75rem' }}>
        <div>
          <div className="eyebrow">Today&apos;s Check-In</div>
          <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{doneToday} of {habits.length} habits completed ({consistency}%)</h3>
        </div>
        <div style={{ width: '220px', height: '10px', background: 'var(--sage-200)', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ width: `${consistency}%`, height: '100%', background: 'var(--sage-500)', transition: 'width 0.4s ease' }} />
        </div>
      </div>

      {habits.length === 0 ? (
        <div className="lf-empty">
          <h3>No habits tracked yet</h3>
          <p style={{ margin: '0 0 1rem' }}>Create your first daily habit to start building a streak.</p>
          <button type="button" className="primary-btn" onClick={openAdd}>Create Habit</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1rem' }}>
          {habits.map((h) => {
            const isDone = (h.completedDates || []).includes(todayIso);
            return (
              <article
                key={h.id}
                className="lf-card"
                style={{
                  padding: '1.35rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  borderColor: isDone ? 'var(--sage-400)' : 'var(--border)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className="lf-pill-sage">{h.category || 'Daily'}</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-amber)' }}>
                      🔥 {h.streak || 0} day streak
                    </span>
                  </div>
                  <h3 style={{ margin: '0.3rem 0', fontSize: '1.06rem', fontFamily: 'var(--font-sans)' }}>{h.name}</h3>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--muted)' }}>
                    Goal: {h.targetPerWeek || 5} days / week
                  </p>

                  {/* 7-day strip */}
                  <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.9rem' }}>
                    {last7.map((d) => {
                      const checked = (h.completedDates || []).includes(d.iso);
                      return (
                        <div
                          key={d.iso}
                          title={d.iso}
                          style={{
                            flex: 1,
                            textAlign: 'center',
                            padding: '0.32rem 0',
                            borderRadius: '8px',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            background: checked ? 'var(--sage-500)' : 'var(--surface-strong)',
                            color: checked ? '#FFFFFF' : 'var(--muted)',
                            border: d.iso === todayIso ? '1px solid var(--sage-500)' : '1px solid var(--border)',
                          }}
                        >
                          {d.label}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button
                    type="button"
                    className={isDone ? 'secondary-btn' : 'primary-btn'}
                    style={{ flex: 1 }}
                    onClick={() => toggleToday(h.id)}
                  >
                    {isDone ? '✓ Done Today' : 'Mark Complete'}
                  </button>
                  <button type="button" className="ghost-btn" onClick={() => openEdit(h)} aria-label="Edit habit">
                    Edit
                  </button>
                  <button
                    type="button"
                    className="ghost-btn"
                    style={{ color: 'var(--accent-rose)' }}
                    onClick={() => deleteHabit(h.id)}
                    aria-label="Delete habit"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal
          title={editingHabit ? 'Edit Habit' : 'Add New Habit'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button type="button" className="ghost-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" form="habitForm" className="primary-btn">
                {editingHabit ? 'Save Changes' : 'Create Habit'}
              </button>
            </>
          }
        >
          <form id="habitForm" onSubmit={saveHabit} style={{ display: 'grid', gap: '0.9rem' }}>
            <div>
              <label htmlFor="habitName" className="lf-label">Habit Name</label>
              <input
                id="habitName"
                type="text"
                className="lf-input"
                placeholder="e.g. Morning walk, Read 20 pages"
                value={form.name}
                onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label htmlFor="habitCat" className="lf-label">Category</label>
                <select
                  id="habitCat"
                  className="lf-input"
                  value={form.category}
                  onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="habitTarget" className="lf-label">Target Days / Week</label>
                <input
                  id="habitTarget"
                  type="number"
                  min={1}
                  max={7}
                  className="lf-input"
                  value={form.targetPerWeek}
                  onChange={(e) => setForm(f => ({ ...f, targetPerWeek: e.target.value }))}
                />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
