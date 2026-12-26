import { useState, useMemo } from 'react';
import { dataService } from '../../services/dataService';

export default function AdminActivityLog() {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const logs = useMemo(() => dataService.getActivityLogs(), []);

  const filteredLogs = useMemo(() => {
    return logs.filter(l => {
      if (actionFilter !== 'all' && l.action !== actionFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          (l.adminName || '').toLowerCase().includes(q) ||
          (l.targetName || '').toLowerCase().includes(q) ||
          (l.details || '').toLowerCase().includes(q) ||
          (l.action || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [logs, actionFilter, search]);

  const ACTIONS = [
    'ADMIN_LOGIN',
    'ASSIGN_TASK',
    'CREATE_ANNOUNCEMENT',
    'SUSPEND_STUDENT',
    'ACTIVATE_STUDENT',
    'ADD_FOCUS_TOPIC',
    'SEND_NOTIFICATION',
    'DELETE_TASK'
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div>
        <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          SECURITY &amp; COMPLIANCE AUDIT TRAIL
        </div>
        <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
          Admin Activity Logs
        </h1>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
          Comprehensive immutable record of administrative actions, task broadcasts, and account state modifications.
        </p>
      </div>

      {/* ── FILTERS BAR ───────────────────────────────────────────── */}
      <div style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '18px',
        padding: '1.2rem',
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '0.8rem'
      }}>
        <input
          type="search"
          placeholder="Search logs by admin name, target, details..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '0.7rem 1rem',
            background: '#0f172a',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            color: '#ffffff',
            fontSize: '0.88rem'
          }}
        />

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          style={{
            width: '100%',
            padding: '0.7rem 0.9rem',
            background: '#0f172a',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            color: '#ffffff',
            fontSize: '0.88rem'
          }}
        >
          <option value="all">All Action Types</option>
          {ACTIONS.map(a => (
            <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* ── LOGS TABLE ────────────────────────────────────────────── */}
      <div style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: '#0f172a', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
                <th style={{ padding: '1rem 1.2rem' }}>Timestamp</th>
                <th style={{ padding: '1rem 1rem' }}>Admin User</th>
                <th style={{ padding: '1rem 1rem' }}>Action Event</th>
                <th style={{ padding: '1rem 1rem' }}>Target Entity</th>
                <th style={{ padding: '1rem 1.2rem' }}>Detailed Audit Description</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '3rem 1rem', textAlign: 'center', color: '#94a3b8' }}>
                    No activity logs match the search query.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const actionColor =
                    log.action.includes('SUSPEND') ? '#ef4444' :
                    log.action.includes('ASSIGN') ? '#3b82f6' :
                    log.action.includes('CREATE') ? '#8b5cf6' :
                    log.action.includes('LOGIN') ? '#10b981' : '#f59e0b';

                  return (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '1rem 1.2rem', color: '#94a3b8', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </td>

                      <td style={{ padding: '1rem 1rem', color: '#ffffff', fontWeight: 600 }}>
                        {log.adminName}
                      </td>

                      <td style={{ padding: '1rem 1rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          background: `${actionColor}20`,
                          color: actionColor
                        }}>
                          {log.action}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1rem', color: '#e2e8f0', fontWeight: 600 }}>
                        {log.targetName || '-'}
                      </td>

                      <td style={{ padding: '1rem 1.2rem', color: '#cbd5e1', fontSize: '0.84rem' }}>
                        {log.details}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
