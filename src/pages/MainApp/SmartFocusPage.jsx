import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FOCUS_MODES,
  buildFocusReport,
  getOfflineQueueCount,
  loadLocalPreferences,
  loadLocalSessions,
  pushPreferencesToBackend,
  queueOfflineSession,
  syncWithBackend,
  upsertLocalSession,
} from '../../services/focusSyncService';

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function SmartFocusPage() {
  const { state, handleLogFocusSession } = useApp();
  const userId = state.user?.id || state.user?.email || 'local-user';
  const token = state.token || '';

  const subjects = useMemo(
    () => Array.from(new Set([...(state.selectedAreas || []), ...(state.user?.focusTopics || []), 'General'])),
    [state.selectedAreas, state.user?.focusTopics]
  );

  const [prefs, setPrefs] = useState(() => loadLocalPreferences(userId));
  const [sessions, setSessions] = useState(() => loadLocalSessions(userId));
  const [mode, setMode] = useState(prefs.defaultMode || 'NORMAL');
  const [durationMinutes, setDurationMinutes] = useState(prefs.defaultDurationMinutes || 25);
  const [subject, setSubject] = useState(subjects[0] || 'General');
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState('');

  const [activeSession, setActiveSession] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState((prefs.defaultDurationMinutes || 25) * 60);
  const [paused, setPaused] = useState(false);
  const [notice, setNotice] = useState('');
  const [syncStatus, setSyncStatus] = useState('');
  const [activeTab, setActiveTab] = useState('focus'); // 'focus' | 'history' | 'preferences'

  const lastActivityRef = useRef(Date.now());
  const breakCounterRef = useRef(0);
  const inactivityFlagRef = useRef(false);

  const report = useMemo(() => buildFocusReport(sessions), [sessions]);
  const pendingQueue = useMemo(() => getOfflineQueueCount(userId), [userId, sessions]);

  const showNotice = useCallback((msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 5000);
  }, []);

  const refreshSync = useCallback(async () => {
    const res = await syncWithBackend(userId, token);
    if (res.synced && Array.isArray(res.sessions)) {
      setSessions(res.sessions);
      setSyncStatus('Synced with backend');
    } else if (res.offline) {
      setSyncStatus('Offline mode — sessions queued safely');
    } else {
      setSyncStatus('Local storage active (set VITE_API_BASE_URL for cloud sync)');
    }
  }, [token, userId]);

  useEffect(() => {
    refreshSync();
    const onOnline = () => refreshSync();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [refreshSync]);

  // Tab-switch detection during an active session
  useEffect(() => {
    if (!activeSession || paused || !prefs.enableTabSwitchDetection) return undefined;
    const onVisibility = () => {
      if (document.hidden) {
        setActiveSession((prev) => {
          if (!prev) return prev;
          const updated = { ...prev, tabSwitchCount: (prev.tabSwitchCount || 0) + 1 };
          upsertLocalSession(userId, updated);
          return updated;
        });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [activeSession, paused, prefs.enableTabSwitchDetection, userId]);

  // Inactivity detection during an active session
  useEffect(() => {
    if (!activeSession || paused || !prefs.enableInactivityDetection) return undefined;
    const resetIdle = () => {
      lastActivityRef.current = Date.now();
      inactivityFlagRef.current = false;
    };
    const events = ['mousemove', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetIdle, { passive: true }));
    return () => events.forEach((ev) => window.removeEventListener(ev, resetIdle));
  }, [activeSession, paused, prefs.enableInactivityDetection]);

  const finishActiveSession = useCallback((finalStatus = 'COMPLETED') => {
    setActiveSession((current) => {
      if (!current) return null;
      const elapsedSeconds = Math.max(60, Math.round((current.plannedMinutes * 60) - remainingSeconds));
      const actualMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
      const completed = {
        ...current,
        status: finalStatus,
        completed: true,
        actualMinutes,
        endedAt: new Date().toISOString(),
      };
      const nextList = upsertLocalSession(userId, completed);
      setSessions(nextList);
      queueOfflineSession(userId, completed);
      if (handleLogFocusSession) {
        handleLogFocusSession(completed.subject || 'Smart Focus', actualMinutes);
      }
      refreshSync();
      showNotice(
        finalStatus === 'COMPLETED'
          ? `Session completed (${actualMinutes} min). Saved to your focus history.`
          : `Session ended (${actualMinutes} min). Saved to your focus history.`
      );
      return null;
    });
    setPaused(false);
    setRemainingSeconds(durationMinutes * 60);
    breakCounterRef.current = 0;
  }, [durationMinutes, handleLogFocusSession, refreshSync, remainingSeconds, showNotice, userId]);

  // Main timer + inactivity + break reminder tick
  useEffect(() => {
    if (!activeSession || paused) return undefined;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          finishActiveSession('COMPLETED');
          return 0;
        }
        return prev - 1;
      });

      breakCounterRef.current += 1;
      if (
        prefs.enableBreakReminders &&
        prefs.breakIntervalMinutes > 0 &&
        breakCounterRef.current >= prefs.breakIntervalMinutes * 60
      ) {
        breakCounterRef.current = 0;
        setActiveSession((prev) => {
          if (!prev) return prev;
          const updated = { ...prev, breakRemindersShown: (prev.breakRemindersShown || 0) + 1 };
          upsertLocalSession(userId, updated);
          return updated;
        });
        showNotice(`Break reminder: take a ${prefs.breakDurationMinutes || 5}-minute stretch and hydrate.`);
      }

      if (prefs.enableInactivityDetection) {
        const idleSecs = (Date.now() - lastActivityRef.current) / 1000;
        if (idleSecs >= (prefs.inactivityThresholdSeconds || 120) && !inactivityFlagRef.current) {
          inactivityFlagRef.current = true;
          setActiveSession((prev) => {
            if (!prev) return prev;
            const updated = { ...prev, inactivityCount: (prev.inactivityCount || 0) + 1 };
            upsertLocalSession(userId, updated);
            return updated;
          });
          showNotice('Inactivity detected — still studying? Move your mouse or tap Resume.');
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeSession, finishActiveSession, paused, prefs, showNotice, userId]);

  function selectMode(nextMode) {
    setMode(nextMode);
    if (!activeSession) {
      const def = FOCUS_MODES[nextMode];
      if (def) {
        setDurationMinutes(def.durationMinutes);
        setRemainingSeconds(def.durationMinutes * 60);
      }
    }
  }

  function startSession(e) {
    e.preventDefault();
    const cleanTopic = topic.trim() || `${subject} Focused Study`;
    const clientSessionId = `web-${userId}-${Date.now()}`;
    const created = {
      id: clientSessionId,
      clientSessionId,
      userId,
      topic: cleanTopic,
      subject,
      mode,
      platform: 'WEB',
      plannedMinutes: Number(durationMinutes) || 25,
      actualMinutes: 0,
      status: 'ACTIVE',
      completed: false,
      tabSwitchCount: 0,
      inactivityCount: 0,
      breakRemindersShown: 0,
      notes: notes.trim() || null,
      startedAt: new Date().toISOString(),
      endedAt: null,
    };
    const nextList = upsertLocalSession(userId, created);
    setSessions(nextList);
    setActiveSession(created);
    setRemainingSeconds(created.plannedMinutes * 60);
    setPaused(false);
    lastActivityRef.current = Date.now();
    inactivityFlagRef.current = false;
    breakCounterRef.current = 0;
    showNotice(`Started ${FOCUS_MODES[mode]?.label || mode} for "${cleanTopic}".`);
  }

  async function handleSavePreferences(e) {
    e.preventDefault();
    const res = await pushPreferencesToBackend(userId, token, prefs);
    showNotice(res.synced ? 'Preferences saved and synced to backend.' : 'Preferences saved locally.');
  }

  return (
    <div className="page-content lf-animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">LIFORA Study Protection System</span>
          <h2 style={{ margin: 0, color: 'var(--text)' }}>Smart Focus Mode</h2>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.92rem' }}>
            Transparent, student-controlled focus sessions with inactivity checks, tab-switch counts, break reminders, and cross-device sync.
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
          <span className="lf-pill-sage">{syncStatus || 'Ready'}</span>
          {pendingQueue > 0 && (
            <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
              {pendingQueue} offline session(s) pending sync
            </span>
          )}
        </div>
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
          🛡️ {notice}
        </div>
      )}

      {/* Tabs */}
      <div className="tab-row" role="tablist">
        {[
          { key: 'focus', label: 'Focus Timer' },
          { key: 'history', label: `Reports & History (${sessions.length})` },
          { key: 'preferences', label: 'Preferences' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            className={`tab${activeTab === t.key ? ' active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'focus' && (
        <>
          {/* Mode selector */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            {Object.values(FOCUS_MODES).map((m) => {
              const selected = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={Boolean(activeSession)}
                  onClick={() => selectMode(m.id)}
                  className="lf-card"
                  style={{
                    textAlign: 'left',
                    padding: '1.2rem',
                    cursor: activeSession ? 'not-allowed' : 'pointer',
                    border: selected ? '2px solid var(--sage-500) !important' : undefined,
                    background: selected ? 'var(--surface-sage) !important' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <strong style={{ color: 'var(--text)', fontSize: '0.98rem' }}>{m.label}</strong>
                    <span className="lf-pill-sage">{m.durationMinutes}m</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--muted)', lineHeight: 1.45 }}>
                    {m.description}
                  </p>
                </button>
              );
            })}
          </div>

          {!activeSession ? (
            <form onSubmit={startSession} className="lf-card" style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Start a Smart Focus Session</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem' }}>
                <div>
                  <label className="lf-label" htmlFor="sfSubject">Subject / Course</label>
                  <select id="sfSubject" className="lf-input" value={subject} onChange={(e) => setSubject(e.target.value)}>
                    {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="lf-label" htmlFor="sfDuration">Duration (minutes)</label>
                  <input
                    id="sfDuration"
                    className="lf-input"
                    type="number"
                    min="5"
                    max="240"
                    value={durationMinutes}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 25;
                      setDurationMinutes(val);
                      setRemainingSeconds(val * 60);
                    }}
                  />
                </div>
              </div>
              <div>
                <label className="lf-label" htmlFor="sfTopic">Study Topic</label>
                <input
                  id="sfTopic"
                  className="lf-input"
                  type="text"
                  placeholder="e.g. React Hooks & API integration"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
              <div>
                <label className="lf-label" htmlFor="sfNotes">Session Notes (optional)</label>
                <textarea
                  id="sfNotes"
                  className="lf-input"
                  rows={2}
                  placeholder="Key goal for this session..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="primary-btn">
                  Start {FOCUS_MODES[mode]?.label || 'Focus Session'}
                </button>
              </div>
            </form>
          ) : (
            <section className="lf-card" style={{ padding: '2rem', textAlign: 'center', display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
                <span className="lf-pill-sage">
                  {FOCUS_MODES[activeSession.mode]?.label} · {activeSession.subject}
                </span>
              </div>
              <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--text)' }}>{activeSession.topic}</h3>
              <div style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontFamily: 'monospace', fontWeight: 800, color: 'var(--sage-600)' }}>
                {formatClock(remainingSeconds)}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--muted)' }}>
                <span>Tab switches: <strong style={{ color: 'var(--text)' }}>{activeSession.tabSwitchCount || 0}</strong></span>
                <span>Inactivity alerts: <strong style={{ color: 'var(--text)' }}>{activeSession.inactivityCount || 0}</strong></span>
                <span>Break reminders: <strong style={{ color: 'var(--text)' }}>{activeSession.breakRemindersShown || 0}</strong></span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                <button type="button" className="primary-btn" onClick={() => setPaused((p) => !p)}>
                  {paused ? '▶ Resume' : '⏸ Pause'}
                </button>
                <button type="button" className="secondary-btn" onClick={() => finishActiveSession('ENDED')}>
                  End Session Early
                </button>
              </div>
            </section>
          )}
        </>
      )}

      {activeTab === 'history' && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="lf-kpi-grid">
            <div className="lf-kpi-card">
              <div className="lf-kpi-label">Total Sessions</div>
              <div className="lf-kpi-val">{report.totalSessions}</div>
              <div className="lf-kpi-sub">{report.completedSessions} completed</div>
            </div>
            <div className="lf-kpi-card">
              <div className="lf-kpi-label">Focus Time</div>
              <div className="lf-kpi-val">{report.totalHours}h</div>
              <div className="lf-kpi-sub">{report.totalMinutes} total minutes</div>
            </div>
            <div className="lf-kpi-card">
              <div className="lf-kpi-label">Tab Switches</div>
              <div className="lf-kpi-val">{report.totalTabSwitches}</div>
              <div className="lf-kpi-sub">Recorded across sessions</div>
            </div>
            <div className="lf-kpi-card">
              <div className="lf-kpi-label">Inactivity Alerts</div>
              <div className="lf-kpi-val">{report.totalInactivity}</div>
              <div className="lf-kpi-sub">Idle threshold reminders</div>
            </div>
          </div>

          <section className="lf-card" style={{ padding: '1.4rem' }}>
            <h3 style={{ margin: '0 0 0.85rem' }}>Session History</h3>
            {sessions.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--muted)' }}>No Smart Focus sessions recorded yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {sessions.map((s) => (
                  <div
                    key={s.clientSessionId || s.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '14px',
                      background: 'var(--surface-strong)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div>
                      <strong style={{ color: 'var(--text)' }}>{s.topic}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                        {s.subject} · {s.mode} · {s.platform} · {new Date(s.startedAt).toLocaleString()}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="lf-pill-sage">{s.actualMinutes || s.plannedMinutes} min</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                        {s.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'preferences' && (
        <form onSubmit={handleSavePreferences} className="lf-card" style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
          <h3 style={{ margin: 0 }}>Focus &amp; Privacy Preferences</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
            <div>
              <label className="lf-label" htmlFor="prefMode">Default Mode</label>
              <select
                id="prefMode"
                className="lf-input"
                value={prefs.defaultMode}
                onChange={(e) => setPrefs((p) => ({ ...p, defaultMode: e.target.value }))}
              >
                <option value="NORMAL">Normal Study Mode</option>
                <option value="DEEP">Deep Focus Mode</option>
                <option value="EXAM">Exam Preparation Mode</option>
              </select>
            </div>
            <div>
              <label className="lf-label" htmlFor="prefBreak">Break Reminder Interval (min)</label>
              <input
                id="prefBreak"
                className="lf-input"
                type="number"
                min="5"
                max="120"
                value={prefs.breakIntervalMinutes}
                onChange={(e) => setPrefs((p) => ({ ...p, breakIntervalMinutes: Number(e.target.value) || 25 }))}
              />
            </div>
            <div>
              <label className="lf-label" htmlFor="prefIdle">Inactivity Threshold (seconds)</label>
              <input
                id="prefIdle"
                className="lf-input"
                type="number"
                min="30"
                max="1800"
                value={prefs.inactivityThresholdSeconds}
                onChange={(e) => setPrefs((p) => ({ ...p, inactivityThresholdSeconds: Number(e.target.value) || 120 }))}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.55rem' }}>
            {[
              ['enableTabSwitchDetection', 'Enable tab-switch detection during focus sessions'],
              ['enableInactivityDetection', 'Enable inactivity reminders during focus sessions'],
              ['enableBreakReminders', 'Enable periodic break reminders'],
              ['enableDndOnAndroid', 'Suggest Do Not Disturb on Android during Deep/Exam Focus'],
              ['allowEmergencyCalls', 'Always allow emergency calls (recommended & required)'],
            ].map(([field, label]) => (
              <label key={field} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', color: 'var(--text)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(prefs[field])}
                  onChange={(e) => setPrefs((p) => ({ ...p, [field]: e.target.checked }))}
                  style={{ width: '16px', height: '16px' }}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="primary-btn">Save Preferences</button>
          </div>
        </form>
      )}
    </div>
  );
}
