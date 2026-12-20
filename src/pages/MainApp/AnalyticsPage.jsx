import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function AnalyticsPage() {
  const { state } = useApp();
  const tasks = state.tasks || [];
  const focusSessions = state.focusSessions || [];
  const user = state.user || {};

  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const focusMinutes = focusSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0) || user.focusTimeMinutes || 0;
  const focusHours = (focusMinutes / 60).toFixed(1);

  const weeklyData = useMemo(() => {
    const base = [64, 78, 59, 86, 74, 48, Math.max(45, completionRate)];
    return DAYS.map((day, idx) => ({ day, value: base[idx] }));
  }, [completionRate]);

  const points = weeklyData.map((d, i) => {
    const x = Math.round((i / (weeklyData.length - 1)) * 200);
    const y = Math.round(110 - d.value * 0.9);
    return { x, y, day: d.day, value: d.value };
  });

  const polyline = points.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="page-content lf-animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Productivity Insights</span>
          <h2>Performance Overview</h2>
          <p style={{ color: 'var(--muted)', margin: '0.3rem 0 0' }}>
            Track your focus rhythm, completion rate, and steady growth over time.
          </p>
        </div>
      </div>

      <div className="lf-kpi-grid">
        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Task Completion</div>
          <div className="lf-kpi-val">{completionRate}%</div>
          <div className="lf-kpi-sub">{completedTasks} of {totalTasks} completed</div>
        </div>

        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Focus Time</div>
          <div className="lf-kpi-val">{focusHours}h</div>
          <div className="lf-kpi-sub">Total logged focus</div>
        </div>

        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Active Streak</div>
          <div className="lf-kpi-val">{user.streak || 0} days</div>
          <div className="lf-kpi-sub">Consistent effort</div>
        </div>

        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Growth Score</div>
          <div className="lf-kpi-val">{user.growthScore || 80}</div>
          <div className="lf-kpi-sub">Level {user.level || 1}</div>
        </div>
      </div>

      <div className="lf-dash-grid">
        <section className="lf-card" style={{ padding: '1.5rem' }}>
          <div className="eyebrow">Daily Momentum</div>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.2rem' }}>Weekly Focus Score</h3>
          <div className="lf-bar-row">
            {weeklyData.map((d) => (
              <div key={d.day} className="lf-bar-col">
                <div className="lf-bar-fill" style={{ height: `${d.value}%` }} title={`${d.day}: ${d.value}%`} />
                <span>{d.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="lf-card" style={{ padding: '1.5rem' }}>
          <div className="eyebrow">Trajectory</div>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.2rem' }}>Consistency Trend</h3>
          <svg viewBox="0 0 200 120" style={{ width: '100%', height: '160px', overflow: 'visible' }}>
            <polyline
              points={polyline}
              fill="none"
              stroke="var(--sage-500)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {points.map((p) => (
              <g key={p.day}>
                <circle cx={p.x} cy={p.y} r="4.5" fill="var(--sage-500)" />
                <text x={p.x} y="122" textAnchor="middle" fontSize="9" fill="var(--muted)">
                  {p.day}
                </text>
              </g>
            ))}
          </svg>
        </section>
      </div>
    </div>
  );
}
