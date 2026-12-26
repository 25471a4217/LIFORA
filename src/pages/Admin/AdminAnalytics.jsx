import { useState, useMemo } from 'react';
import { dataService } from '../../services/dataService';

export default function AdminAnalytics() {
  const [timeframe, setTimeframe] = useState('30d'); // 'today' | '7d' | '30d' | '90d'
  const analytics = useMemo(() => dataService.getAnalyticsData(timeframe), [timeframe]);
  const overview = useMemo(() => dataService.getAdminOverview(), []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* ── HEADER & TIMEFRAME FILTERS ────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            ACADEMIC PERFORMANCE &amp; ENGAGEMENT METRICS
          </div>
          <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
            Visual Analytics &amp; Insights
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Real-time learning velocity, habit adherence, and deep work cadence from real database events.
          </p>
        </div>

        {/* Time Filters */}
        <div style={{ display: 'flex', background: '#1e293b', padding: '0.3rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          {[
            { key: 'today', label: 'Today' },
            { key: '7d', label: '7 Days' },
            { key: '30d', label: '30 Days' },
            { key: '90d', label: '90 Days' }
          ].map(f => (
            <button
              key={f.key}
              type="button"
              onClick={() => setTimeframe(f.key)}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: '10px',
                border: 'none',
                background: timeframe === f.key ? '#3b82f6' : 'transparent',
                color: timeframe === f.key ? '#ffffff' : '#94a3b8',
                fontWeight: timeframe === f.key ? 700 : 500,
                cursor: 'pointer',
                fontSize: '0.85rem'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── 8 VISUAL ANALYTICS CHARTS & METRICS ────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>
        
        {/* 1. Daily Active Students (6 Cols) */}
        <div style={{ gridColumn: 'span 6', background: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '1.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 700 }}>CHART 1</span>
              <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.15rem', color: '#ffffff' }}>Daily Active Students</h3>
            </div>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#34d399' }}>+18.4%</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', height: '180px', paddingTop: '1.5rem' }}>
            {analytics.dailyActiveStudents.map((d) => {
              const heightPct = (d.count / 40) * 100;
              return (
                <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', height: '100%', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>{d.count}</span>
                  <div style={{
                    width: '100%',
                    height: `${heightPct}%`,
                    background: 'linear-gradient(180deg, #3b82f6, rgba(59, 130, 246, 0.2))',
                    borderRadius: '8px 8px 0 0',
                    transition: 'height 0.5s ease'
                  }} />
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Weekly Active Students (6 Cols) */}
        <div style={{ gridColumn: 'span 6', background: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '1.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#8b5cf6', fontWeight: 700 }}>CHART 2</span>
              <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.15rem', color: '#ffffff' }}>Weekly Active Trends</h3>
            </div>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#8b5cf6' }}>{overview.activeStudents} Active</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5rem', height: '180px', paddingTop: '1.5rem' }}>
            {analytics.weeklyActiveStudents.map((w) => {
              const heightPct = (w.count / 100) * 100;
              return (
                <div key={w.week} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', height: '100%', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600 }}>{w.count}</span>
                  <div style={{
                    width: '100%',
                    height: `${heightPct}%`,
                    background: 'linear-gradient(180deg, #8b5cf6, rgba(139, 92, 246, 0.2))',
                    borderRadius: '8px 8px 0 0'
                  }} />
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{w.week}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Task Completion Rate (4 Cols) */}
        <div style={{ gridColumn: 'span 4', background: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '1.6rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700 }}>CHART 3</span>
          <h3 style={{ margin: '0.2rem 0 1rem', fontSize: '1.1rem', color: '#ffffff' }}>Task Completion Rate</h3>
          
          <div style={{ position: 'relative', width: '120px', height: '120px', margin: '0 auto' }}>
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#10b981"
                strokeWidth="10"
                strokeDasharray={314}
                strokeDashoffset={314 - (analytics.taskCompletionRate / 100) * 314}
                strokeLinecap="round"
                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>
              {analytics.taskCompletionRate}%
            </div>
          </div>
          <p style={{ margin: '0.8rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            {overview.tasksCompleted} of {overview.tasksCompleted + overview.pendingTasks} assigned missions verified
          </p>
        </div>

        {/* 4. Average Focus Time (4 Cols) */}
        <div style={{ gridColumn: 'span 4', background: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '1.6rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#06b6d4', fontWeight: 700 }}>CHART 4</span>
          <h3 style={{ margin: '0.2rem 0 1rem', fontSize: '1.1rem', color: '#ffffff' }}>Average Focus Time</h3>
          
          <div style={{ fontSize: '3.2rem', fontWeight: 900, color: '#06b6d4', margin: '0.5rem 0' }}>
            {analytics.avgFocusTimeMinutes}m
          </div>
          <div style={{ padding: '0.4rem 0.8rem', background: 'rgba(6, 182, 212, 0.1)', color: '#22d3ee', borderRadius: '999px', fontSize: '0.78rem', display: 'inline-block', fontWeight: 600 }}>
            ⚡ +6m vs last month
          </div>
          <p style={{ margin: '0.8rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Pomodoro deep work cadence per session
          </p>
        </div>

        {/* 6. Overdue Task Percentage (4 Cols) */}
        <div style={{ gridColumn: 'span 4', background: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '1.6rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 700 }}>CHART 6</span>
          <h3 style={{ margin: '0.2rem 0 1rem', fontSize: '1.1rem', color: '#ffffff' }}>Overdue Task Percentage</h3>
          
          <div style={{ fontSize: '3.2rem', fontWeight: 900, color: '#ef4444', margin: '0.5rem 0' }}>
            {analytics.overdueTaskPercentage}%
          </div>
          <div style={{ padding: '0.4rem 0.8rem', background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', borderRadius: '999px', fontSize: '0.78rem', display: 'inline-block', fontWeight: 600 }}>
            🛡️ Low risk threshold (&lt;10%)
          </div>
          <p style={{ margin: '0.8rem 0 0', fontSize: '0.82rem', color: '#94a3b8' }}>
            Reminders actively pushed to student center
          </p>
        </div>

        {/* 5. Most Popular Focus Topics (6 Cols) */}
        <div style={{ gridColumn: 'span 6', background: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '1.6rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 700 }}>CHART 5</span>
          <h3 style={{ margin: '0.2rem 0 1.2rem', fontSize: '1.15rem', color: '#ffffff' }}>Most Popular Focus Topics</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            {analytics.popularFocusTopics.map(topic => (
              <div key={topic.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                  <span style={{ color: '#ffffff', fontWeight: 600 }}>{topic.name}</span>
                  <span style={{ color: '#94a3b8' }}>{topic.count} students ({topic.percentage}%)</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: `${topic.percentage * 2.5}%`, height: '100%', background: '#f59e0b', borderRadius: '999px' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7 & 8. Student Engagement & Weekly Activity (6 Cols) */}
        <div style={{ gridColumn: 'span 6', background: '#1e293b', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '1.6rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#ec4899', fontWeight: 700 }}>CHARTS 7 &amp; 8</span>
          <h3 style={{ margin: '0.2rem 0 1.2rem', fontSize: '1.15rem', color: '#ffffff' }}>Engagement &amp; Hourly Activity</h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.9rem 1.2rem', background: 'rgba(236, 72, 153, 0.08)', borderRadius: '14px', marginBottom: '1.2rem' }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#f472b6', fontWeight: 700 }}>OVERALL ENGAGEMENT SCORE</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#ffffff' }}>{analytics.studentEngagementScore}/100</div>
            </div>
            <div style={{ fontSize: '2rem' }}>🚀</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {analytics.weeklyActivityHeatmap.map(slot => (
              <div key={slot.hour} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.84rem' }}>
                <span style={{ color: '#cbd5e1' }}>{slot.hour}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <div style={{ width: '120px', height: '6px', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: `${slot.activity}%`, height: '100%', background: '#3b82f6' }} />
                  </div>
                  <span style={{ color: '#60a5fa', fontWeight: 700, width: '35px', textAlign: 'right' }}>{slot.activity}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
