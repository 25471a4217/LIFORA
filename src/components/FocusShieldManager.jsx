import { useEffect, useState, useCallback, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { getStudyContent } from '../data/studyContentLibrary';

export const FOCUS_SHIELD_STORAGE_KEY = 'lifora_focus_shield_runtime_v1';
const APPROVED_APPS = ['LIFORA Workspace', 'Calculator', 'Course Notes / Docs', 'Code Editor'];

export function toLocalDateString(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getSlotStartMs(slot) {
  if (slot?.startTimestamp) return Number(slot.startTimestamp);
  if (!slot?.date || !slot?.startTime) return null;
  const dt = new Date(`${slot.date}T${slot.startTime}:00`);
  const ms = dt.getTime();
  return Number.isNaN(ms) ? null : ms;
}

export function getSlotEndMs(slot) {
  if (slot?.endTimestamp) return Number(slot.endTimestamp);
  const startMs = getSlotStartMs(slot);
  if (!startMs) return null;
  const mins = Number(slot?.durationMinutes || 25);
  return startMs + mins * 60 * 1000;
}

export function formatCountdown(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function loadRuntime() {
  try {
    const raw = localStorage.getItem(FOCUS_SHIELD_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function saveRuntime(runtime) {
  try {
    if (!runtime) localStorage.removeItem(FOCUS_SHIELD_STORAGE_KEY);
    else localStorage.setItem(FOCUS_SHIELD_STORAGE_KEY, JSON.stringify(runtime));
  } catch (_) {}
}

export default function FocusShieldManager() {
  const { state, update, handleUpdateScheduleSlot, handleToggleFocusShield, handleLogFocusSession } = useApp();
  const [runtime, setRuntime] = useState(loadRuntime);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [toast, setToast] = useState('');
  const [showContent, setShowContent] = useState(true);
  const [checkedSteps, setCheckedSteps] = useState({});

  const lesson = useMemo(() => {
    if (!runtime) return null;
    return getStudyContent(runtime.subject, runtime.task);
  }, [runtime]);

  const toggleChecklist = (idx) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const pushNotification = useCallback((text) => {
    const notif = {
      id: `fs-notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'Focus Shield',
      text,
      read: false,
      createdAt: new Date().toISOString(),
    };
    update({ notifications: [notif, ...(state.notifications || [])] });
    setToast(text);
    setTimeout(() => setToast(''), 5000);
  }, [state.notifications, update]);

  const finishSession = useCallback((rt, reason = 'completed') => {
    if (!rt) return;
    saveRuntime(null);
    setRuntime(null);
    setRemainingSeconds(0);
    handleToggleFocusShield(false, 0);

    if (handleUpdateScheduleSlot) {
      handleUpdateScheduleSlot(rt.slotId, { shieldCompletedAt: new Date().toISOString(), status: 'completed' });
    } else {
      const updatedSchedule = (state.privacySchedule || []).map((s) =>
        s.id === rt.slotId ? { ...s, shieldCompletedAt: new Date().toISOString(), status: 'completed' } : s
      );
      update({ privacySchedule: updatedSchedule });
    }

    const elapsedMins = Math.max(1, Math.round((rt.durationSeconds - remainingSeconds) / 60)) || Math.round(rt.durationSeconds / 60);
    if (handleLogFocusSession) {
      handleLogFocusSession(rt.subject || 'Focus Study', elapsedMins);
    }

    pushNotification(
      reason === 'completed'
        ? `Focus Shield session completed for "${rt.subject}: ${rt.task}". Normal access restored.`
        : `Focus Shield session ended for "${rt.subject}: ${rt.task}". Normal access restored.`
    );
  }, [handleLogFocusSession, handleToggleFocusShield, handleUpdateScheduleSlot, pushNotification, remainingSeconds, state.privacySchedule, update]);

  // Monitor scheduled blocks in local timezone (persists across refresh/navigation)
  useEffect(() => {
    const check = () => {
      const nowMs = Date.now();
      const schedule = state.privacySchedule || [];

      if (runtime) {
        if (runtime.completed) return;
        if (!runtime.paused) {
          const secsLeft = Math.max(0, Math.ceil((runtime.endAtMs - nowMs) / 1000));
          setRemainingSeconds(secsLeft);
          if (secsLeft <= 0) {
            const completedRuntime = {
              ...runtime,
              completed: true,
              paused: true,
              pausedRemainingSeconds: 0,
            };
            saveRuntime(completedRuntime);
            setRuntime(completedRuntime);
            pushNotification(`Time is up for "${runtime.subject}: ${runtime.task}". Choose Restart Session or End Session.`);
          }
        }
        return;
      }

      // Find a scheduled block whose start time has arrived and hasn't been activated yet
      const dueSlot = schedule.find((slot) => {
        if (slot.shieldActivatedAt || slot.shieldCompletedAt) return false;
        const startMs = getSlotStartMs(slot);
        const endMs = getSlotEndMs(slot);
        if (!startMs || !endMs) return false;
        return nowMs >= startMs && nowMs < endMs;
      });

      if (dueSlot) {
        const endMs = getSlotEndMs(dueSlot);
        const durationSeconds = Math.max(60, Math.round((endMs - nowMs) / 1000));
        const newRuntime = {
          slotId: dueSlot.id,
          subject: dueSlot.subject || 'Focus Study',
          task: dueSlot.title || 'Scheduled Study Session',
          durationSeconds,
          endAtMs: endMs,
          paused: false,
          pausedRemainingSeconds: durationSeconds,
          startedAt: new Date().toISOString(),
        };

        // Mark slot as activated to prevent duplicate activation (persisted to dataService)
        if (handleUpdateScheduleSlot) {
          handleUpdateScheduleSlot(dueSlot.id, { shieldActivatedAt: newRuntime.startedAt, status: 'active' });
        } else {
          const nextSchedule = schedule.map((s) =>
            s.id === dueSlot.id ? { ...s, shieldActivatedAt: newRuntime.startedAt, status: 'active' } : s
          );
          update({ privacySchedule: nextSchedule });
        }
        saveRuntime(newRuntime);
        setRuntime(newRuntime);
        setRemainingSeconds(durationSeconds);
        setShowContent(true);
        setCheckedSteps({});
        handleToggleFocusShield(true, Math.ceil(durationSeconds / 60));
        pushNotification(`Focus Shield activated for "${newRuntime.subject}: ${newRuntime.task}".`);
      }
    };

    check();
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, [finishSession, handleToggleFocusShield, handleUpdateScheduleSlot, pushNotification, runtime, state.privacySchedule, update]);

  const handlePauseResume = () => {
    if (!runtime) return;
    if (!runtime.paused) {
      const updated = {
        ...runtime,
        paused: true,
        pausedRemainingSeconds: remainingSeconds,
      };
      saveRuntime(updated);
      setRuntime(updated);
    } else {
      const rem = runtime.pausedRemainingSeconds || remainingSeconds || 60;
      const updated = {
        ...runtime,
        paused: false,
        endAtMs: Date.now() + rem * 1000,
      };
      saveRuntime(updated);
      setRuntime(updated);
    }
  };

  const handleRestartSession = () => {
    if (!runtime) return;
    const totalSecs = Math.max(60, Number(runtime.durationSeconds || 60));
    const restarted = {
      ...runtime,
      completed: false,
      paused: false,
      pausedRemainingSeconds: totalSecs,
      endAtMs: Date.now() + totalSecs * 1000,
      restartedAt: new Date().toISOString(),
    };
    saveRuntime(restarted);
    setRuntime(restarted);
    setRemainingSeconds(totalSecs);
    setShowContent(true);
    pushNotification(`Restarted Focus Shield session for "${runtime.subject}: ${runtime.task}".`);
  };

  return (
    <>
      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            right: '1.25rem',
            zIndex: 99998,
            background: '#1E293B',
            color: '#F8FAFC',
            border: '1px solid #6366F1',
            borderRadius: '14px',
            padding: '0.85rem 1.2rem',
            maxWidth: '380px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          🛡️ {toast}
        </div>
      )}

      {runtime && runtime.completed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Study Session Completed"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99996,
            background: 'rgba(15, 23, 42, 0.95)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '500px',
              background: '#1E293B',
              color: '#F8FAFC',
              borderRadius: '24px',
              border: '1.5px solid rgba(134, 239, 172, 0.45)',
              padding: '2.4rem 2rem',
              textAlign: 'center',
              boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
            }}
          >
            <div style={{ fontSize: '2.6rem', marginBottom: '0.6rem' }}>🎉</div>
            <div style={{ display: 'inline-flex', padding: '0.28rem 0.8rem', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.2)', color: '#86EFAC', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.8rem' }}>
              Session Complete · 00:00
            </div>
            <div style={{ fontSize: '0.86rem', color: '#94A3B8', fontWeight: 600, marginBottom: '0.2rem' }}>
              {runtime.subject}
            </div>
            <h2 style={{ margin: '0 0 0.7rem', fontSize: '1.45rem', color: '#FFFFFF' }}>
              {runtime.task}
            </h2>
            <p style={{ margin: '0 0 1.65rem', fontSize: '0.92rem', color: '#CBD5E1', lineHeight: 1.55 }}>
              Great work! Your scheduled study timer has reached zero. Would you like to restart the same session or end it completely?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleRestartSession}
                style={{
                  background: '#6366F1',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '0.78rem 1.45rem',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                }}
              >
                ↻ Restart Session
              </button>
              <button
                type="button"
                onClick={() => finishSession(runtime, 'completed')}
                style={{
                  background: 'rgba(16, 185, 129, 0.2)',
                  color: '#86EFAC',
                  border: '1px solid rgba(134, 239, 172, 0.5)',
                  borderRadius: '12px',
                  padding: '0.78rem 1.45rem',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                }}
              >
                End Session
              </button>
            </div>
          </div>
        </div>
      )}

      {runtime && !runtime.completed && lesson && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Focus Shield Active Study Session"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99995,
            background: 'rgba(15, 23, 42, 0.94)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            overflowY: 'auto',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '940px',
              maxHeight: '92vh',
              background: '#1E293B',
              color: '#F8FAFC',
              borderRadius: '24px',
              border: '1.5px solid rgba(165, 180, 252, 0.4)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Persistent Header: Topic Title + Continuous Countdown Timer + Controls */}
            <div
              style={{
                padding: '1.25rem 1.5rem',
                background: 'rgba(15, 23, 42, 0.72)',
                borderBottom: '1px solid rgba(148, 163, 184, 0.25)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                flexShrink: 0,
              }}
            >
              <div style={{ minWidth: '220px', flex: 1 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.24rem 0.72rem', borderRadius: '999px', background: 'rgba(99, 102, 241, 0.22)', color: '#C7D2FE', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.45rem' }}>
                  🛡️ Focus Shield Active · Distraction-Free Mode
                </div>
                <div style={{ fontSize: '0.82rem', color: '#94A3B8', fontWeight: 600 }}>
                  {runtime.subject}
                </div>
                <button
                  type="button"
                  onClick={() => setShowContent((v) => !v)}
                  title="Click to toggle full study content"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    margin: '0.15rem 0 0',
                    textAlign: 'left',
                    color: '#FFFFFF',
                    fontSize: 'clamp(1.15rem, 2.2vw, 1.45rem)',
                    fontWeight: 700,
                    fontFamily: 'var(--font-display)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    textDecorationColor: 'rgba(103, 232, 249, 0.5)',
                    textUnderlineOffset: '4px',
                  }}
                >
                  {runtime.task}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: '2.15rem',
                      fontWeight: 800,
                      fontFamily: 'monospace',
                      color: runtime.paused ? '#FDE68A' : '#67E8F9',
                      letterSpacing: '0.05em',
                      lineHeight: 1,
                    }}
                  >
                    {formatCountdown(runtime.paused ? runtime.pausedRemainingSeconds : remainingSeconds)}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#CBD5E1', marginTop: '0.2rem' }}>
                    {runtime.paused ? 'Paused' : 'Timer running continuously'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={handlePauseResume}
                    style={{
                      background: '#6366F1',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '11px',
                      padding: '0.62rem 1.15rem',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    {runtime.paused ? '▶ Resume' : '⏸ Pause'}
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Study Content Area (timer keeps running uninterrupted above) */}
            {showContent ? (
              <div
                style={{
                  padding: '1.35rem 1.5rem',
                  overflowY: 'auto',
                  display: 'grid',
                  gap: '1.15rem',
                  textAlign: 'left',
                  flex: 1,
                }}
              >
                <div style={{ background: 'rgba(15, 23, 42, 0.55)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1rem 1.2rem' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#67E8F9', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.35rem' }}>
                    📖 Concept Explanation
                  </div>
                  <p style={{ margin: 0, color: '#E2E8F0', fontSize: '0.94rem', lineHeight: 1.65 }}>
                    {lesson.summary}
                  </p>
                </div>

                <div style={{ background: 'rgba(15, 23, 42, 0.55)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1rem 1.2rem' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#A5B4FC', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.45rem' }}>
                    ✅ Key Points
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#E2E8F0', fontSize: '0.9rem', lineHeight: 1.7 }}>
                    {lesson.keyPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>

                {lesson.diagram && (
                  <div style={{ background: 'rgba(15, 23, 42, 0.68)', border: '1px solid rgba(103, 232, 249, 0.28)', borderRadius: '16px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#67E8F9', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.45rem' }}>
                      🗺️ Architecture / Flow Diagram
                    </div>
                    <pre style={{ margin: 0, color: '#E0F2FE', fontSize: '0.82rem', fontFamily: 'monospace', overflowX: 'auto', lineHeight: 1.45 }}>
                      {lesson.diagram}
                    </pre>
                  </div>
                )}

                {lesson.code && (
                  <div style={{ background: '#0B1120', border: '1px solid rgba(148, 163, 184, 0.28)', borderRadius: '16px', padding: '1rem 1.2rem' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#86EFAC', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.45rem' }}>
                      💻 {lesson.codeLabel || 'Code Example'}
                    </div>
                    <pre style={{ margin: 0, color: '#F1F5F9', fontSize: '0.82rem', fontFamily: 'monospace', overflowX: 'auto', lineHeight: 1.55 }}>
                      <code>{lesson.code}</code>
                    </pre>
                  </div>
                )}

                <div style={{ background: 'rgba(99, 102, 241, 0.12)', border: '1px solid rgba(165, 180, 252, 0.3)', borderRadius: '16px', padding: '1rem 1.2rem' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#C7D2FE', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.35rem' }}>
                    💡 Practical Example
                  </div>
                  <p style={{ margin: 0, color: '#E2E8F0', fontSize: '0.9rem', lineHeight: 1.6 }}>
                    {lesson.example}
                  </p>
                </div>

                <div style={{ background: 'rgba(15, 23, 42, 0.55)', border: '1px solid rgba(148, 163, 184, 0.2)', borderRadius: '16px', padding: '1rem 1.2rem' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#FDE68A', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.5rem' }}>
                    🎯 Practice Checklist
                  </div>
                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    {lesson.checklist.map((item, idx) => (
                      <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: checkedSteps[idx] ? '#94A3B8' : '#E2E8F0', fontSize: '0.88rem', cursor: 'pointer', textDecoration: checkedSteps[idx] ? 'line-through' : 'none' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(checkedSteps[idx])}
                          onChange={() => toggleChecklist(idx)}
                          style={{ width: '16px', height: '16px', accentColor: '#67E8F9', cursor: 'pointer' }}
                        />
                        <span>{item}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: '#CBD5E1', margin: '0 0 1rem' }}>
                  Study content is hidden. Your timer is still running continuously.
                </p>
                <button
                  type="button"
                  onClick={() => setShowContent(true)}
                  style={{ background: '#6366F1', color: '#FFFFFF', border: 'none', borderRadius: '12px', padding: '0.65rem 1.25rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  Open Study Content
                </button>
              </div>
            )}

            {/* Footer */}
            <div
              style={{
                padding: '0.7rem 1.5rem',
                background: 'rgba(15, 23, 42, 0.72)',
                borderTop: '1px solid rgba(148, 163, 184, 0.2)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                fontSize: '0.76rem',
                color: '#CBD5E1',
                flexShrink: 0,
              }}
            >
              <span><strong style={{ color: '#A5B4FC' }}>Admin-approved apps:</strong> {APPROVED_APPS.join(', ')}</span>
              <button
                type="button"
                onClick={() => setShowContent((v) => !v)}
                style={{ background: 'none', border: 'none', color: '#67E8F9', fontWeight: 700, cursor: 'pointer', fontSize: '0.78rem' }}
              >
                {showContent ? 'Hide Study Content' : 'Open Full Study Content'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
