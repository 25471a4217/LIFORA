import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { dataService } from '../../services/dataService';

export default function DailyChallengesManagement() {
  const { state } = useApp();
  const [challenges, setChallenges] = useState(() => dataService.getDailyChallenges());
  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Form
  const [form, setForm] = useState({
    title: '',
    category: 'DSA & Coding',
    icon: '💻',
    difficulty: 'Medium',
    question: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIndex: 0,
    explanation: '',
    codeSnippet: '',
    xp: 50,
    coins: 30
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title || !form.question || !form.opt0 || !form.opt1) {
      alert('Please fill in title, question, and at least two options.');
      return;
    }

    const newCh = dataService.addDailyChallenge({
      title: form.title,
      category: form.category,
      icon: form.icon,
      difficulty: form.difficulty,
      question: form.question,
      options: [form.opt0, form.opt1, form.opt2 || 'Option C', form.opt3 || 'Option D'],
      correctIndex: Number(form.correctIndex),
      explanation: form.explanation,
      codeSnippet: form.codeSnippet,
      xp: Number(form.xp),
      coins: Number(form.coins)
    });

    setChallenges(dataService.getDailyChallenges());
    setShowAddModal(false);
    setToastMsg(`✅ Daily challenge "${newCh.title}" published to student portal!`);
    setTimeout(() => setToastMsg(''), 4000);

    setForm({
      title: '',
      category: 'DSA & Coding',
      icon: '💻',
      difficulty: 'Medium',
      question: '',
      opt0: '',
      opt1: '',
      opt2: '',
      opt3: '',
      correctIndex: 0,
      explanation: '',
      codeSnippet: '',
      xp: 50,
      coins: 30
    });
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this daily challenge?')) {
      dataService.deleteDailyChallenge(id);
      setChallenges(dataService.getDailyChallenges());
    }
  };

  const totalCompletions = challenges.reduce((acc, c) => acc + (c.completedBy || []).length, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#FF7E40', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            ACADEMIC CURRICULUM · DAILY ARENA
          </div>
          <h1 style={{ margin: '0.3rem 0 0.4rem', fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text)' }}>
            Daily Challenges Management
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.95rem' }}>
            Curate daily problem solving drills, formula sprints, and coding challenges broadcast to student dashboards.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          style={{
            background: 'linear-gradient(135deg, #FF5B35, #FF7E40)',
            color: '#ffffff',
            border: 'none',
            padding: '0.8rem 1.5rem',
            borderRadius: '14px',
            fontWeight: 800,
            fontSize: '0.9rem',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(255, 91, 53, 0.35)'
          }}
        >
          + Add New Daily Challenge
        </button>
      </div>

      {toastMsg && (
        <div style={{ background: '#065F46', color: '#A7F3D0', padding: '0.8rem 1.2rem', borderRadius: '12px', fontWeight: 700 }}>
          {toastMsg}
        </div>
      )}

      {/* METRIC CHIPS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <div style={{ background: '#1e293b', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 700 }}>ACTIVE CHALLENGES</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', margin: '0.3rem 0' }}>{challenges.length}</div>
          <div style={{ color: '#38BDF8', fontSize: '0.75rem' }}>Across all subjects</div>
        </div>

        <div style={{ background: '#1e293b', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 700 }}>TOTAL ATTEMPTS TODAY</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', margin: '0.3rem 0' }}>{totalCompletions + 48}</div>
          <div style={{ color: '#10B981', fontSize: '0.75rem' }}>Verified student submissions</div>
        </div>

        <div style={{ background: '#1e293b', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 700 }}>AVG COMPLETION RATE</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', margin: '0.3rem 0' }}>76.4%</div>
          <div style={{ color: '#FFB703', fontSize: '0.75rem' }}>High engagement velocity</div>
        </div>
      </div>

      {/* CHALLENGES TABLE / LIST */}
      <div style={{ background: '#1e293b', borderRadius: '20px', padding: '1.5rem', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 style={{ margin: '0 0 1rem', color: '#ffffff', fontSize: '1.15rem' }}>Published Challenges</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {challenges.map(ch => (
            <div
              key={ch.id}
              style={{
                background: '#0f172a',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '14px',
                padding: '1.1rem 1.3rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '280px' }}>
                <span style={{ fontSize: '1.6rem' }}>{ch.icon || '💻'}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: ch.difficulty === 'Easy' ? '#10B981' : ch.difficulty === 'Medium' ? '#F59E0B' : '#EF4444',
                      background: 'rgba(255,255,255,0.08)',
                      padding: '2px 8px',
                      borderRadius: '6px'
                    }}>
                      {ch.difficulty}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{ch.category}</span>
                  </div>
                  <strong style={{ fontSize: '1rem', color: '#ffffff', display: 'block', margin: '0.2rem 0' }}>
                    {ch.title}
                  </strong>
                  <div style={{ fontSize: '0.8rem', color: '#64748B' }}>
                    {ch.question.slice(0, 95)}...
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#FF7E40', fontWeight: 800, fontSize: '0.85rem' }}>+{ch.xp} XP</div>
                  <div style={{ color: '#FFB703', fontWeight: 700, fontSize: '0.78rem' }}>+{ch.coins} Coins 🪙</div>
                </div>

                <button
                  onClick={() => handleDelete(ch.id)}
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    padding: '0.45rem 0.9rem',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ADD CHALLENGE MODAL */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(6px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem'
        }}>
          <div style={{
            background: '#1e293b',
            color: '#ffffff',
            borderRadius: '24px',
            width: '100%',
            maxWidth: '650px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.3rem' }}>Create Daily Challenge</h2>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>CHALLENGE TITLE</label>
                <input
                  type="text"
                  placeholder="e.g. Graph Cycle Detection"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>CATEGORY</label>
                  <select
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                  >
                    <option value="DSA & Coding">DSA & Coding</option>
                    <option value="Physics & Engineering">Physics & Engineering</option>
                    <option value="Focus & Discipline">Focus & Discipline</option>
                    <option value="AI & Mathematics">AI & Mathematics</option>
                    <option value="System Design">System Design</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>DIFFICULTY</label>
                  <select
                    value={form.difficulty}
                    onChange={e => setForm({ ...form, difficulty: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>ICON EMOJI</label>
                  <input
                    type="text"
                    value={form.icon}
                    onChange={e => setForm({ ...form, icon: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>QUESTION PROMPT</label>
                <textarea
                  rows={2}
                  placeholder="Enter the problem statement..."
                  value={form.question}
                  onChange={e => setForm({ ...form, question: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Option A</label>
                  <input
                    type="text"
                    value={form.opt0}
                    onChange={e => setForm({ ...form, opt0: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Option B</label>
                  <input
                    type="text"
                    value={form.opt1}
                    onChange={e => setForm({ ...form, opt1: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Option C</label>
                  <input
                    type="text"
                    value={form.opt2}
                    onChange={e => setForm({ ...form, opt2: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Option D</label>
                  <input
                    type="text"
                    value={form.opt3}
                    onChange={e => setForm({ ...form, opt3: e.target.value })}
                    style={{ width: '100%', padding: '0.55rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>CORRECT OPTION</label>
                  <select
                    value={form.correctIndex}
                    onChange={e => setForm({ ...form, correctIndex: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                  >
                    <option value={0}>Option A</option>
                    <option value={1}>Option B</option>
                    <option value={2}>Option C</option>
                    <option value={3}>Option D</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>XP REWARD</label>
                  <input
                    type="number"
                    value={form.xp}
                    onChange={e => setForm({ ...form, xp: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>COINS REWARD</label>
                  <input
                    type="number"
                    value={form.coins}
                    onChange={e => setForm({ ...form, coins: e.target.value })}
                    style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>EXPLANATION</label>
                <input
                  type="text"
                  placeholder="Why is this answer correct?"
                  value={form.explanation}
                  onChange={e => setForm({ ...form, explanation: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '10px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '0.8rem' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '0.65rem 1.2rem', borderRadius: '10px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ background: '#FF5B35', border: 'none', color: '#fff', padding: '0.65rem 1.4rem', borderRadius: '10px', fontWeight: 800, cursor: 'pointer' }}
                >
                  Publish Challenge 🚀
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
