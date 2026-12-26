import { useMemo } from 'react';
import { dataService } from '../../services/dataService';

export default function AdminOverview({ onNavigate }) {
  const stats = useMemo(() => dataService.getAdminOverview(), []);
  const activityLogs = useMemo(() => dataService.getActivityLogs().slice(0, 6), []);
  const students = useMemo(() => dataService.data.students, []);
  const tasks = useMemo(() => dataService.data.tasks, []);
  const announcements = useMemo(() => dataService.data.announcements, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div>
        <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          ADMINISTRATION CONSOLE · SYSTEM OVERVIEW
        </div>
        <h1 style={{ margin: '0.3rem 0 0.4rem', fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text)' }}>
          Life OS Operational Dashboard
        </h1>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.95rem' }}>
          Real-time metrics, student engagement tracking, and institutional task distribution.
        </p>
      </div>

      {/* ── 7 SUMMARY KPI STAT CARDS (LIVE DATABASE DATA) ─────────── */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        gap: '1rem'
      }}>
        {[
          { label: 'TOTAL STUDENTS', val: stats.totalStudents || 0, icon: '👥', color: '#3b82f6', change: 'Registered accounts' },
          { label: 'ACTIVE STUDENTS', val: stats.activeStudents || 0, icon: '🟢', color: '#10b981', change: stats.totalStudents > 0 ? `${Math.round(((stats.activeStudents || 0) / stats.totalStudents) * 100)}% of total` : '0% of total' },
          { label: 'SUSPENDED STUDENTS', val: stats.inactiveStudents || 0, icon: '⏸️', color: '#ef4444', change: 'Policy holds' },
          { label: 'TASKS COMPLETED', val: stats.tasksCompleted || 0, icon: '✅', color: '#8b5cf6', change: 'Recorded completions' },
          { label: 'PENDING TASKS', val: stats.pendingTasks || 0, icon: '⚡', color: '#f59e0b', change: 'Open tasks' },
          { label: 'AVG FOCUS TIME', val: stats.avgFocusTime || '0m', icon: '⏱️', color: '#06b6d4', change: 'From logged sessions' },
          { label: 'ACTIVE STREAKS', val: stats.activeStreaks || 0, icon: '🔥', color: '#f97316', change: 'Above 7 days' },
        ].map(item => (
          <div
            key={item.label}
            style={{
              background: '#1e293b',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '18px',
              padding: '1.2rem 1.1rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.04em' }}>
                {item.label}
              </span>
              <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
            </div>

            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#ffffff', margin: '0.6rem 0 0.2rem' }}>
              {typeof item.val === 'number' ? item.val.toLocaleString() : item.val}
            </div>

            <div style={{ fontSize: '0.72rem', color: item.color, fontWeight: 600 }}>
              {item.change}
            </div>
          </div>
        ))}
      </section>

      {/* ── QUICK ACTION LAUNCHERS ─────────────────────────────────── */}
      <section style={{
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9))',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        padding: '1.5rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem'
      }}>
        <div
          onClick={() => onNavigate('tasks')}
          style={{
            background: 'rgba(59, 130, 246, 0.08)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            borderRadius: '16px',
            padding: '1.2rem',
            cursor: 'pointer',
            transition: 'transform 0.15s ease'
          }}
        >
          <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>📋</div>
          <strong style={{ fontSize: '1rem', color: '#ffffff', display: 'block' }}>Assign Tasks &amp; Homework</strong>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Broadcast course tasks to individual students, specific years, or all students.
          </p>
        </div>

        <div
          onClick={() => onNavigate('announcements')}
          style={{
            background: 'rgba(139, 92, 246, 0.08)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '16px',
            padding: '1.2rem',
            cursor: 'pointer',
            transition: 'transform 0.15s ease'
          }}
        >
          <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>📢</div>
          <strong style={{ fontSize: '1rem', color: '#ffffff', display: 'block' }}>Post Announcement</strong>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Publish workshops, hackathon alerts, and academic notices to student feeds.
          </p>
        </div>

        <div
          onClick={() => onNavigate('students')}
          style={{
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            borderRadius: '16px',
            padding: '1.2rem',
            cursor: 'pointer',
            transition: 'transform 0.15s ease'
          }}
        >
          <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>👥</div>
          <strong style={{ fontSize: '1rem', color: '#ffffff', display: 'block' }}>Manage Student Directory</strong>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Filter by branch/year, inspect detailed progress charts, or update suspension status.
          </p>
        </div>

        <div
          onClick={() => onNavigate('daily-challenges')}
          style={{
            background: 'rgba(255, 91, 53, 0.08)',
            border: '1px solid rgba(255, 91, 53, 0.25)',
            borderRadius: '16px',
            padding: '1.2rem',
            cursor: 'pointer',
            transition: 'transform 0.15s ease'
          }}
        >
          <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>⚡</div>
          <strong style={{ fontSize: '1rem', color: '#ffffff', display: 'block' }}>Daily Challenges Arena</strong>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Publish &amp; monitor daily problem solving challenges, formulas, and coding drills.
          </p>
        </div>

        <div
          onClick={() => onNavigate('privacy-schedule')}
          style={{
            background: 'rgba(99, 102, 241, 0.08)',
            border: '1px solid rgba(99, 102, 241, 0.25)',
            borderRadius: '16px',
            padding: '1.2rem',
            cursor: 'pointer',
            transition: 'transform 0.15s ease'
          }}
        >
          <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>🛡️</div>
          <strong style={{ fontSize: '1rem', color: '#ffffff', display: 'block' }}>Privacy &amp; Focus Oversight</strong>
          <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Review private study block usage, Focus Shield DND compliance, and exam quiet hours.
          </p>
        </div>
      </section>

      {/* ── TWO-COLUMN DETAILED OVERVIEW ───────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.5rem' }}>
        {/* Left: Recent Student Activity & Top Performers */}
        <section style={{
          background: '#1e293b',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '20px',
          padding: '1.6rem',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#ffffff' }}>Active Student Performance</h3>
            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate('students')}
              style={{ color: '#60a5fa', fontSize: '0.85rem' }}
            >
              View Directory →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {students.slice(0, 4).map(student => (
              <div
                key={student.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.9rem 1.1rem',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: '14px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontSize: '0.85rem'
                  }}>
                    {student.avatarInitials || 'ST'}
                  </div>
                  <div>
                    <strong style={{ color: '#ffffff', fontSize: '0.95rem', display: 'block' }}>{student.name}</strong>
                    <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                      {student.college} · {student.branch} ({student.year})
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', textAlign: 'right' }}>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f59e0b' }}>🔥 {student.streak}d Streak</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{student.tasksCompleted} tasks done</div>
                  </div>
                  <span style={{
                    padding: '0.25rem 0.65rem',
                    borderRadius: '999px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: student.status === 'active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: student.status === 'active' ? '#34d399' : '#f87171'
                  }}>
                    {student.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Real-time Admin Activity Log */}
        <section style={{
          background: '#1e293b',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '20px',
          padding: '1.6rem',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#ffffff' }}>System Audit Feed</h3>
            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate('activity-log')}
              style={{ color: '#60a5fa', fontSize: '0.85rem' }}
            >
              All Logs →
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {activityLogs.map(log => (
              <div
                key={log.id}
                style={{
                  padding: '0.75rem 0.9rem',
                  background: 'rgba(15, 23, 42, 0.6)',
                  borderLeft: '3px solid #3b82f6',
                  borderRadius: '0 10px 10px 0',
                  fontSize: '0.84rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#60a5fa', fontWeight: 600, fontSize: '0.75rem' }}>
                  <span>{log.adminName}</span>
                  <span style={{ color: '#94a3b8' }}>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div style={{ color: '#f8fafc', fontWeight: 600, marginTop: '0.2rem' }}>
                  → {log.action.replace('_', ' ')}: {log.targetName}
                </div>
                <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '0.15rem' }}>
                  {log.details}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
