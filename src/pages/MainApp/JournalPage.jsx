import { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';

const MOODS = ['Calm', 'Focused', 'Grateful', 'Energized', 'Reflective', 'Stressed'];

const DEFAULT_ENTRIES = [
  {
    id: 'j-1',
    title: 'Morning Intention',
    body: 'Focusing on steady, meaningful progress today. Finish my top priority task before checking messages, then take a short walk outside.',
    mood: 'Calm',
    date: new Date().toISOString().slice(0, 10),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'j-2',
    title: 'Weekly Reflection',
    body: 'Keeping daily habits small made them much easier to stick with this week. Evening planning helped me sleep better.',
    mood: 'Grateful',
    date: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export default function JournalPage() {
  const { state } = useApp();
  const storageKey = `lifora_journal_${state.user?.id || 'default'}`;

  const [entries, setEntries] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return DEFAULT_ENTRIES;
  });

  const [selectedId, setSelectedId] = useState(() => entries[0]?.id || null);
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState('All');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(entries));
    } catch (_) {}
  }, [entries, storageKey]);

  const activeEntry = entries.find(e => e.id === selectedId) || entries[0] || null;

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      const matchesMood = moodFilter === 'All' || e.mood === moodFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery = !q || e.title.toLowerCase().includes(q) || e.body.toLowerCase().includes(q);
      return matchesMood && matchesQuery;
    });
  }, [entries, moodFilter, search]);

  function createEntry() {
    const newEntry = {
      id: `j-${Date.now()}`,
      title: 'Untitled note',
      body: '',
      mood: 'Calm',
      date: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString(),
    };
    setEntries(prev => [newEntry, ...prev]);
    setSelectedId(newEntry.id);
    flashSaved('New entry created');
  }

  function updateEntry(id, patch) {
    setEntries(prev =>
      prev.map(e => (e.id === id ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e))
    );
    flashSaved('Saved automatically');
  }

  function deleteEntry(id) {
    setEntries(prev => {
      const next = prev.filter(e => e.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id || null);
      }
      return next;
    });
  }

  function flashSaved(msg) {
    setSavedNotice(msg);
    clearTimeout(window.__liforaJournalTimer);
    window.__liforaJournalTimer = setTimeout(() => setSavedNotice(''), 1800);
  }

  return (
    <div className="page-content lf-animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Private Space</span>
          <h2>Notes &amp; Daily Journal</h2>
          <p style={{ color: 'var(--muted)', margin: '0.3rem 0 0' }}>
            Capture ideas, reflections, and daily check-ins. Stored privately in your browser.
          </p>
        </div>
        <button type="button" className="primary-btn" onClick={createEntry}>
          + New Entry
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', marginBottom: '1.25rem' }}>
        <input
          type="search"
          className="lf-input"
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: '280px' }}
        />
        <div className="tab-row" style={{ marginBottom: 0 }}>
          {['All', ...MOODS].map(m => (
            <button
              key={m}
              type="button"
              className={`tab${moodFilter === m ? ' active' : ''}`}
              onClick={() => setMoodFilter(m)}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="lf-journal-grid">
        {/* Entry List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {filtered.length === 0 ? (
            <div className="lf-empty">
              <p style={{ margin: 0 }}>No entries match your search.</p>
            </div>
          ) : (
            filtered.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={`lf-note-item${activeEntry?.id === entry.id ? ' active' : ''}`}
                onClick={() => setSelectedId(entry.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '0.92rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {entry.title || 'Untitled note'}
                  </strong>
                  <span className="lf-pill-sage" style={{ fontSize: '0.68rem' }}>{entry.mood}</span>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--muted)', marginBottom: '0.25rem' }}>
                  {entry.date}
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {entry.body || 'Empty entry...'}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Editor */}
        <section className="lf-card" style={{ padding: '1.5rem', minHeight: '420px', display: 'flex', flexDirection: 'column' }}>
          {!activeEntry ? (
            <div className="lf-empty" style={{ flex: 1, display: 'grid', placeItems: 'center' }}>
              <div>
                <h3>Select or create a note</h3>
                <p style={{ margin: '0.3rem 0 1rem' }}>Start writing your thoughts for today.</p>
                <button type="button" className="primary-btn" onClick={createEntry}>Create Entry</button>
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <input
                    type="date"
                    value={activeEntry.date}
                    onChange={(e) => updateEntry(activeEntry.id, { date: e.target.value })}
                    className="lf-input"
                    style={{ width: 'auto', padding: '0.45rem 0.7rem', fontSize: '0.82rem' }}
                  />
                  <select
                    value={activeEntry.mood}
                    onChange={(e) => updateEntry(activeEntry.id, { mood: e.target.value })}
                    className="lf-input"
                    style={{ width: 'auto', padding: '0.45rem 0.7rem', fontSize: '0.82rem' }}
                  >
                    {MOODS.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  {savedNotice && (
                    <span style={{ fontSize: '0.78rem', color: 'var(--sage-600)', fontWeight: 600 }}>
                      ✓ {savedNotice}
                    </span>
                  )}
                  <button
                    type="button"
                    className="ghost-btn"
                    style={{ color: 'var(--accent-rose)' }}
                    onClick={() => deleteEntry(activeEntry.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <input
                type="text"
                placeholder="Entry title..."
                value={activeEntry.title}
                onChange={(e) => updateEntry(activeEntry.id, { title: e.target.value })}
                style={{
                  width: '100%',
                  border: 'none',
                  borderBottom: '1px solid var(--border)',
                  background: 'transparent',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.65rem',
                  fontWeight: 600,
                  color: 'var(--text)',
                  padding: '0.25rem 0 0.65rem',
                  marginBottom: '0.9rem',
                  outline: 'none',
                }}
              />

              <textarea
                placeholder="Write freely... What went well today? What are you grateful for? What matters tomorrow?"
                value={activeEntry.body}
                onChange={(e) => updateEntry(activeEntry.id, { body: e.target.value })}
                style={{
                  flex: 1,
                  width: '100%',
                  minHeight: '260px',
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--text)',
                  fontSize: '0.96rem',
                  lineHeight: 1.75,
                  resize: 'vertical',
                  outline: 'none',
                }}
              />

              <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>{activeEntry.body.trim() ? activeEntry.body.trim().split(/\s+/).length : 0} words</span>
                <span>{activeEntry.body.length} characters</span>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
