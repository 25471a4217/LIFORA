import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function ProgressRing({ percent = 0 }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const r = 38;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="lf-ring-wrap" aria-label={`Daily completion ${clamped} percent`}>
      <svg viewBox="0 0 96 96" width="96" height="96">
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke="var(--sage-200)"
          strokeWidth="8"
        />
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke="var(--sage-500)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 48 48)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="lf-ring-center">
        <span>{clamped}%</span>
        <span style={{ fontSize: '0.62rem', fontFamily: 'var(--font-sans)', fontWeight: 600, color: 'var(--muted)' }}>
          TODAY
        </span>
      </div>
    </div>
  );
}

export default function StudentDashboard({ onNavigate }) {
  const { state, handleToggleTask } = useApp();
  const user = state.user || {};
  const tasks = state.tasks || [];
  const schedule = state.privacySchedule || [];
  const focusSessions = state.focusSessions || [];
  const notifications = state.notifications || [];

  const firstName = (user.name || 'Friend').split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const fullDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const upcomingTasks = useMemo(
    () => tasks.filter(t => !t.completed).slice(0, 4),
    [tasks]
  );

  const recentActivity = useMemo(() => {
    const items = [];
    tasks.filter(t => t.completed).slice(0, 3).forEach(t => {
      items.push({ id: `t-${t.id}`, title: `Completed "${t.title}"`, meta: `+${t.xp || 30} XP · Task`, icon: '✓' });
    });
    notifications.slice(0, 3).forEach(n => {
      items.push({ id: `n-${n.id}`, title: n.text, meta: n.type || 'Update', icon: '•' });
    });
    if (items.length === 0) {
      items.push({ id: 'empty', title: 'Complete your first task to see activity here.', meta: 'LIFORA', icon: '✦' });
    }
    return items.slice(0, 5);
  }, [tasks, notifications]);

  const weeklyStats = useMemo(() => {
    const base = [58, 74, 62, 85, 79, 52, Math.max(40, completionPct)];
    return WEEK_DAYS.map((day, idx) => ({ day, value: base[idx] }));
  }, [completionPct]);

  const focusMinutes = focusSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0) || user.focusTimeMinutes || 0;
  const focusHours = (focusMinutes / 60).toFixed(1);

  return (
    <div className="page-content lf-animate-in">
      {/* Welcome Banner */}
      <section className="lf-dash-hero">
        <div style={{ maxWidth: '620px' }}>
          <div className="eyebrow">{fullDate}</div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', margin: '0.15rem 0 0.5rem' }}>
            {greeting}, {firstName}.
          </h1>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.96rem', lineHeight: 1.6 }}>
            {upcomingTasks.length > 0
              ? `You have ${upcomingTasks.length} active ${upcomingTasks.length === 1 ? 'task' : 'tasks'} remaining today. Take one calm step at a time.`
              : 'Your task list is clear for today. Review your schedule or explore your courses.'}
          </p>
        </div>

        <ProgressRing percent={completionPct} />
      </section>

      {/* KPI Summary Cards */}
      <section className="lf-kpi-grid" aria-label="Daily metrics">
        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Tasks Done</div>
          <div className="lf-kpi-val">{completedTasks}/{totalTasks || 0}</div>
          <div className="lf-kpi-sub">{completionPct}% daily progress</div>
        </div>

        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Current Streak</div>
          <div className="lf-kpi-val">{user.streak || 0} days</div>
          <div className="lf-kpi-sub">Steady momentum</div>
        </div>

        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Focus Time</div>
          <div className="lf-kpi-val">{focusHours}h</div>
          <div className="lf-kpi-sub">Logged deep work</div>
        </div>

        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Growth Score</div>
          <div className="lf-kpi-val">{user.growthScore || 80}</div>
          <div className="lf-kpi-sub">Level {user.level || 1} · {(user.xp || 0).toLocaleString()} XP</div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="lf-quick-actions" aria-label="Quick actions">
        <button type="button" className="lf-quick-btn" onClick={() => onNavigate('tasks')}>
          <strong>+ Add Task</strong>
          <span>Capture a priority for today</span>
        </button>
        <button
          type="button"
          className="lf-quick-btn"
          onClick={() => onNavigate('materials', { openUpload: true })}
        >
          <strong>📄 + Add PDFs</strong>
          <span>Upload to My Study Materials</span>
        </button>
        <button type="button" className="lf-quick-btn" onClick={() => onNavigate('privacy')}>
          <strong>Schedule Study Block</strong>
          <span>Plan focus hours &amp; shield</span>
        </button>
        <button type="button" className="lf-quick-btn" onClick={() => onNavigate('learning')}>
          <strong>Start Learning</strong>
          <span>Open your course materials</span>
        </button>
        <button type="button" className="lf-quick-btn" onClick={() => onNavigate('coach')}>
          <strong>Ask AI Assistant</strong>
          <span>Roadmaps &amp; focus reset</span>
        </button>
      </section>

      {/* Main Dashboard Grid */}
      <div className="lf-dash-grid">
        {/* Upcoming Tasks */}
        <section className="lf-card" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '0.15rem' }}>Today&apos;s Focus</div>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Upcoming Tasks</h3>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate('tasks')}>
              View all →
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="lf-empty">
              <div style={{ fontSize: '1.5rem' }}>🌿</div>
              <h3>All clear for now</h3>
              <p style={{ margin: '0 0 1rem', fontSize: '0.88rem' }}>Add a new task to keep your day structured.</p>
              <button type="button" className="primary-btn" onClick={() => onNavigate('tasks')}>
                Create Task
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '14px',
                    background: 'var(--bg-cream)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task.id)}
                      aria-label={`Mark ${task.title} complete`}
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '999px',
                        border: '2px solid var(--sage-400)',
                        background: task.completed ? 'var(--sage-500)' : 'transparent',
                        color: '#FFFFFF',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        cursor: 'pointer',
                        fontSize: '0.7rem',
                      }}
                    >
                      {task.completed ? '✓' : ''}
                    </button>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {task.title}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                        {task.goal || 'General'} · {task.duration || task.time || 'Flexible'}
                      </div>
                    </div>
                  </div>
                  <span className="lf-pill-sage">+{task.xp || 30} XP</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Weekly Productivity Statistics */}
        <section className="lf-card" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '0.15rem' }}>Statistics</div>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Weekly Productivity</h3>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate('analytics')}>
              Insights →
            </button>
          </div>
          <p style={{ margin: '0 0 0.5rem', fontSize: '0.84rem', color: 'var(--muted)' }}>
            Daily completion momentum across the week.
          </p>

          <div className="lf-bar-row" role="img" aria-label="Weekly productivity bar chart">
            {weeklyStats.map((item) => (
              <div key={item.day} className="lf-bar-col">
                <div
                  className="lf-bar-fill"
                  style={{ height: `${item.value}%` }}
                  title={`${item.day}: ${item.value}%`}
                />
                <span>{item.day}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Grid: Upcoming Schedule + Recent Activity */}
      <div className="lf-dash-grid">
        <section className="lf-card" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '0.15rem' }}>Calendar</div>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Upcoming Activities</h3>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate('privacy')}>
              Open Schedule →
            </button>
          </div>

          {schedule.length === 0 ? (
            <div className="lf-empty" style={{ padding: '1.5rem' }}>
              <p style={{ margin: 0 }}>No scheduled blocks yet. Plan your day in the calendar.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {schedule.slice(0, 4).map((slot) => (
                <div
                  key={slot.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 0.95rem',
                    borderRadius: '12px',
                    background: 'var(--surface-strong)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{slot.title}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      {slot.day} · {slot.timeSlot}
                    </div>
                  </div>
                  <span className="lf-pill-sage" style={{ textTransform: 'capitalize' }}>
                    {slot.privacyLevel || 'private'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lf-card" style={{ padding: '1.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '0.15rem' }}>Timeline</div>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Recent Activity</h3>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.7rem' }}>
            {recentActivity.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  paddingBottom: '0.7rem',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <span style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '999px',
                  background: 'var(--surface-sage)',
                  color: 'var(--sage-600)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  flexShrink: 0,
                }}>
                  {item.icon}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 500, color: 'var(--text)' }}>{item.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{item.meta}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
