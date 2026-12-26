import { useMemo } from 'react';
import { dataService } from '../../services/dataService';

export default function PrivacyScheduleManagement() {
  const analytics = useMemo(() => dataService.getPrivacyAnalytics(), []);
  const allSchedules = useMemo(() => dataService.getPrivacySchedule(), []);
  const students = useMemo(() => dataService.data.students || [], []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* HEADER */}
      <div>
        <div style={{ fontSize: '0.8rem', color: '#6366F1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          CAMPUS GOVERNANCE · STUDY WELLNESS
        </div>
        <h1 style={{ margin: '0.3rem 0 0.4rem', fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text)' }}>
          Privacy Schedule &amp; Focus Oversight
        </h1>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.95rem' }}>
          Monitor genuine student study blocks, private study mode usage, and Focus Shield activity.
        </p>
      </div>

      {/* KPI METRICS (REAL DATA ONLY) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <div style={{ background: '#1e293b', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 700 }}>TOTAL SCHEDULED SESSIONS</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff', margin: '0.3rem 0' }}>
            {analytics.totalSlots || 0}
          </div>
          <div style={{ color: '#38BDF8', fontSize: '0.75rem' }}>Recorded study blocks</div>
        </div>

        <div style={{ background: '#1e293b', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 700 }}>PRIVATE STUDY SESSIONS</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#EF4444', margin: '0.3rem 0' }}>
            {analytics.privateRatio || 0}%
          </div>
          <div style={{ color: '#EF4444', fontSize: '0.75rem' }}>Share of scheduled blocks</div>
        </div>

        <div style={{ background: '#1e293b', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 700 }}>FOCUS SHIELD SESSIONS</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#6366F1', margin: '0.3rem 0' }}>
            {analytics.dndSlots || 0}
          </div>
          <div style={{ color: '#A5B4FC', fontSize: '0.75rem' }}>DND-enabled study blocks</div>
        </div>

        <div style={{ background: '#1e293b', padding: '1.2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.75rem', fontWeight: 700 }}>ACTIVE SHIELD USERS</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10B981', margin: '0.3rem 0' }}>
            {students.filter(s => s.status === 'active').length}
          </div>
          <div style={{ color: '#10B981', fontSize: '0.75rem' }}>Active accounts</div>
        </div>
      </div>

      {/* SCHEDULE PATTERNS LOG */}
      <div style={{ background: '#1e293b', borderRadius: '20px', padding: '1.5rem', border: '1px solid rgba(255,255,255,0.08)' }}>
        <h3 style={{ margin: '0 0 1rem', color: '#ffffff', fontSize: '1.15rem' }}>
          Recent Anonymous Student Schedule Blocks
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {allSchedules.map(s => (
            <div
              key={s.id}
              style={{
                background: '#0f172a',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '12px',
                padding: '0.8rem 1.1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.8rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '6px',
                  background: s.privacyLevel === 'private' ? 'rgba(239, 68, 68, 0.15)' : s.privacyLevel === 'group' ? 'rgba(139, 92, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                  color: s.privacyLevel === 'private' ? '#f87171' : s.privacyLevel === 'group' ? '#c084fc' : '#34d399'
                }}>
                  {s.privacyLevel === 'private' ? '🔒 PRIVATE' : s.privacyLevel === 'group' ? '👥 COHORT' : '🌐 PUBLIC'}
                </span>
                <strong style={{ color: '#ffffff', fontSize: '0.9rem' }}>
                  {s.privacyLevel === 'private' ? 'Confidential Focus Block' : s.title}
                </strong>
                <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>({s.subject})</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8rem', color: '#64748B' }}>
                <span>{s.day} · {s.timeSlot}</span>
                {s.dndEnabled && <span style={{ color: '#F87171' }}>🔕 DND Muted</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
