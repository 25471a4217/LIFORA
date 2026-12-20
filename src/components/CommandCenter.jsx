import { useRef, useEffect, useState } from 'react';

const COMMANDS = [
  { label: 'Create Task', page: 'tasks', action: 'addTask', icon: '✓' },
  { label: 'Ask AI', page: 'coach', icon: '✦' },
  { label: 'Open Planner', page: 'privacy', icon: '◷' },
  { label: 'View Goals', page: 'tasks', icon: '◎' },
  { label: 'Start Learning', page: 'learning', icon: '◫' },
  { label: 'Check Analytics', page: 'analytics', icon: '▤' },
  { label: 'My Habits', page: 'profile', icon: '◈' },
];

export default function CommandCenter({ onClose, onNavigate, onOpenAddTask }) {
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    inputRef.current?.focus();
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const filtered = COMMANDS.filter((cmd) =>
    cmd.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  function handleCommand(cmd) {
    if (cmd.action === 'addTask' && onOpenAddTask) {
      onOpenAddTask();
    } else if (cmd.page) {
      onNavigate(cmd.page);
    }
    onClose();
  }

  return (
    <div
      className="command-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        overflowY: 'auto',
        padding: '1.25rem',
        alignItems: 'center',
      }}
    >
      <div
        className="command-shell"
        style={{
          maxHeight: '82vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          background: 'var(--surface)',
          color: 'var(--text)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div
          className="command-header"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexShrink: 0,
          }}
        >
          <div>
            <h3 style={{ margin: 0, color: 'var(--text)' }}>LIFORA Command Center</h3>
            <p style={{ margin: '0.15rem 0 0', color: 'var(--muted)', fontSize: '0.82rem' }}>
              Ctrl + K to open
            </p>
          </div>
          <button
            type="button"
            className="ghost-btn"
            onClick={onClose}
            aria-label="Close Command Center"
            style={{ padding: '0.35rem 0.65rem' }}
          >
            ✕
          </button>
        </div>

        <input
          ref={inputRef}
          id="commandInput"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search commands..."
          className="lf-input"
          style={{ marginTop: 0, marginBottom: '0.75rem', flexShrink: 0 }}
        />

        <div
          className="command-list"
          style={{
            overflowY: 'auto',
            maxHeight: '52vh',
            paddingRight: '0.2rem',
            scrollBehavior: 'smooth',
          }}
        >
          {filtered.length === 0 ? (
            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
              No matching commands.
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.label}
                type="button"
                className="command-action"
                onClick={() => handleCommand(cmd)}
                style={{
                  color: 'var(--text)',
                  background: 'var(--surface-strong)',
                  border: '1px solid var(--border)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', fontWeight: 600 }}>
                  <span style={{ color: 'var(--sage-600)' }} aria-hidden="true">{cmd.icon}</span>
                  <span>{cmd.label}</span>
                </span>
                <span style={{ color: 'var(--sage-600)', fontSize: '0.88rem', fontWeight: 700 }}>→</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
