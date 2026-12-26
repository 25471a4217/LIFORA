import { useState, useMemo } from 'react';
import { dataService } from '../../services/dataService';

export default function AdminReports() {
  const [reportType, setReportType] = useState('student_activity'); // 'student_activity' | 'task_completion' | 'focus_sessions' | 'engagement'
  const [toast, setToast] = useState('');

  const reportData = useMemo(() => {
    return dataService.generateReportData(reportType);
  }, [reportType]);

  function handleExportCSV() {
    const csvContent = dataService.exportReportToCSV(reportType);
    if (!csvContent) {
      alert('No data to export.');
      return;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `lifora_${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToast(`Downloaded ${reportType} CSV successfully! (Sensitive credentials stripped)`);
    setTimeout(() => setToast(''), 4000);
  }

  function handlePrint() {
    window.print();
  }

  const columns = reportData.length > 0 ? Object.keys(reportData[0]) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            DATA EXPORT &amp; INSTITUTIONAL AUDIT REPORTS
          </div>
          <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
            Reports &amp; Intelligence Generator
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Generate compliant audit reports and export datasets safely without exposing sensitive authentication tokens.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.8rem' }}>
          <button
            type="button"
            className="secondary-btn"
            onClick={handlePrint}
            style={{ padding: '0.6rem 1.1rem', fontSize: '0.85rem' }}
          >
            🖨️ Print / PDF
          </button>
          <button
            type="button"
            className="primary-btn"
            onClick={handleExportCSV}
            style={{ padding: '0.6rem 1.3rem', fontSize: '0.85rem' }}
          >
            📥 Export to CSV
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          padding: '0.8rem 1.2rem',
          background: 'rgba(59, 130, 246, 0.15)',
          border: '1px solid #3b82f6',
          borderRadius: '12px',
          color: '#93c5fd',
          fontWeight: 600
        }}>
          ✅ {toast}
        </div>
      )}

      {/* ── REPORT SELECTOR TABS ──────────────────────────────────── */}
      <div style={{
        display: 'flex',
        gap: '0.8rem',
        background: '#1e293b',
        padding: '0.6rem',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        flexWrap: 'wrap'
      }}>
        {[
          { key: 'student_activity', label: '📊 Student Activity Report' },
          { key: 'task_completion', label: '✅ Task Completion Report' },
          { key: 'focus_sessions', label: '⏱️ Focus Session Report' },
          { key: 'engagement', label: '🔥 Student Engagement Report' }
        ].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setReportType(tab.key)}
            style={{
              padding: '0.6rem 1.2rem',
              borderRadius: '12px',
              border: 'none',
              background: reportType === tab.key ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'transparent',
              color: reportType === tab.key ? '#ffffff' : '#94a3b8',
              fontWeight: reportType === tab.key ? 700 : 500,
              cursor: 'pointer',
              fontSize: '0.88rem'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── PREVIEW DATA TABLE ────────────────────────────────────── */}
      <div style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ padding: '1rem 1.4rem', background: '#0f172a', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ color: '#ffffff' }}>Dataset Preview ({reportData.length} records)</strong>
          <span style={{ fontSize: '0.8rem', color: '#34d399' }}>🔒 PII Sanitized / Safe for Export</span>
        </div>

        <div style={{ overflowX: 'auto', maxHeight: '500px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ background: 'rgba(15, 23, 42, 0.8)', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
                {columns.map(col => (
                  <th key={col} style={{ padding: '0.9rem 1.2rem', whiteSpace: 'nowrap' }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reportData.map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                  {columns.map(col => (
                    <td key={col} style={{ padding: '0.8rem 1.2rem', color: '#cbd5e1', whiteSpace: 'nowrap' }}>
                      {row[col]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
