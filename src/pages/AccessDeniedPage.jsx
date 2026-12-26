export default function AccessDeniedPage({
  role = 'student',
  attemptedPath = '',
  onReturnDashboard,
  onLogout,
}) {
  const isAdmin = role === 'admin' || role === 'SUPER_ADMIN';
  const targetLabel = isAdmin ? 'Go to Admin Dashboard' : 'Go to Student Dashboard';
  const message = isAdmin
    ? 'Your account has Administrator privileges. Student-only pages are strictly separated to protect student data and permissions.'
    : 'Your account has Student privileges. Administrative pages require server-verified Admin role authorization.';

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      padding: '2rem',
      background: 'var(--bg-page, #f8fafc)',
      color: 'var(--text, #0f172a)',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '480px',
        background: 'var(--surface, #ffffff)',
        border: '1px solid var(--border, #e2e8f0)',
        borderRadius: '22px',
        padding: '2.5rem 2rem',
        textAlign: 'center',
        boxShadow: '0 20px 50px rgba(15, 23, 42, 0.1)',
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          margin: '0 auto 1rem',
          borderRadius: '18px',
          background: 'rgba(239, 68, 68, 0.14)',
          display: 'grid',
          placeItems: 'center',
          fontSize: '1.9rem',
        }}>
          ⛔
        </div>
        <div style={{
          fontSize: '0.72rem',
          fontWeight: 800,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: '#dc2626',
          marginBottom: '0.35rem',
        }}>
          403 · Access Denied
        </div>
        <h1 style={{ margin: '0 0 0.6rem', fontSize: '1.45rem', fontWeight: 800, color: 'var(--text, #0f172a)' }}>
          Unauthorized Portal Access
        </h1>
        <p style={{ margin: '0 0 0.75rem', fontSize: '0.92rem', color: 'var(--muted, #475569)', lineHeight: 1.6 }}>
          {message}
        </p>
        {attemptedPath && (
          <div style={{
            fontSize: '0.78rem',
            padding: '0.45rem 0.75rem',
            borderRadius: '8px',
            background: 'rgba(148, 163, 184, 0.12)',
            color: 'var(--muted, #475569)',
            fontFamily: 'monospace',
            marginBottom: '1.25rem',
            wordBreak: 'break-all',
          }}>
            Blocked route: {attemptedPath}
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
          <button
            type="button"
            className="primary-btn"
            onClick={onReturnDashboard}
            style={{
              width: '100%',
              padding: '0.72rem 1rem',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              color: '#ffffff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {targetLabel}
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={onLogout}
            style={{
              width: '100%',
              padding: '0.65rem 1rem',
              borderRadius: '12px',
              border: '1px solid var(--border, #cbd5e1)',
              background: 'transparent',
              color: 'var(--text, #0f172a)',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
