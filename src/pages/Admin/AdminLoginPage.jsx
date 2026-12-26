import { useState } from 'react';
import LogoSymbol from '../../components/LogoSymbol';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { dataService } from '../../services/dataService';

export default function AdminLoginPage({ onLoginSuccess, onGoStudentLogin }) {
  const { loginUser, logoutUser } = useApp();
  const { isDark, toggleTheme } = useTheme();

  // Create Account option FIRST, followed by Login option
  const [mode, setMode] = useState('register'); // 'register' | 'login'

  // Register state
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const switchMode = (nextMode) => {
    setError('');
    setStatus('');
    setMode(nextMode);
  };

  function handleAdminRegister(e) {
    e.preventDefault();
    setError('');
    setStatus('');

    const trimmedEmail = regEmail.trim().toLowerCase();
    const trimmedName = fullName.trim();

    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid administrator email address.');
      return;
    }
    if (!regPassword || regPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const res = dataService.registerAdmin({
      name: trimmedName,
      department: department.trim(),
      email: trimmedEmail,
      password: regPassword,
    });
    setLoading(false);

    if (!res.success) {
      if (res.code === 'ACCOUNT_EXISTS') {
        setEmail(trimmedEmail);
        setMode('login');
        setStatus(res.error);
        return;
      }
      setError(res.error || 'Could not create admin account.');
      return;
    }

    setEmail(trimmedEmail);
    setPassword('');
    setRegPassword('');
    setRegConfirmPassword('');
    setMode('login');
    setStatus('Admin account created successfully! Please sign in below.');
  }

  function handleAdminLogin(e) {
    e.preventDefault();
    setError('');
    setStatus('');

    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !password) {
      setError('Please enter your administrator email and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    const res = loginUser(trimmed, password);
    setLoading(false);

    if (!res.success) {
      setError(res.error || 'Invalid administrator email or password.');
      return;
    }

    const role = res.role;
    const isAdmin = role === 'admin' || role === 'ADMIN' || role === 'SUPER_ADMIN';
    if (!isAdmin) {
      logoutUser();
      setError('Access denied: This login is strictly for LIFORA Administrators. Please use the Student Portal Login.');
      return;
    }

    if (onLoginSuccess) onLoginSuccess(role);
  }

  return (
    <div className="auth-page">
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
        }}
      >
        <button type="button" className="lf-brand" onClick={onGoStudentLogin} aria-label="LIFORA Home">
          <LogoSymbol id="admin-login-top" size={34} />
          <span className="lf-brand-text">LIFORA</span>
        </button>
        <button
          type="button"
          className="lf-theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {isDark ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      <main
        className="auth-form-card lf-animate-in"
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: '2.2rem 2rem',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.35rem' }}>
          <div style={{ display: 'inline-flex', justifyContent: 'center', marginBottom: '0.85rem' }}>
            <LogoSymbol id="admin-login-card" size={44} />
          </div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--sage-700)', marginBottom: '0.3rem' }}>
            🛡️ Admin Portal
          </div>
          <h1 style={{ margin: 0, fontSize: '1.8rem', lineHeight: 1.2, color: 'var(--text)' }}>
            {mode === 'register' ? 'Create Admin Account' : 'Sign in to Admin Portal'}
          </h1>
          <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', color: 'var(--muted)' }}>
            {mode === 'register'
              ? 'Register an administrator account before logging in.'
              : 'Log in with your administrator email and password.'}
          </p>
        </div>

        {/* Create Account FIRST, then Login */}
        <div
          role="tablist"
          aria-label="Admin authentication options"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.45rem',
            padding: '0.3rem',
            borderRadius: '14px',
            background: 'var(--surface-sage)',
            border: '1px solid var(--border)',
            marginBottom: '1.25rem',
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => switchMode('register')}
            style={{
              padding: '0.55rem 0.75rem',
              borderRadius: '10px',
              border: 'none',
              background: mode === 'register' ? 'var(--surface)' : 'transparent',
              color: mode === 'register' ? 'var(--text)' : 'var(--muted)',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer',
              boxShadow: mode === 'register' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            Create Account
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => switchMode('login')}
            style={{
              padding: '0.55rem 0.75rem',
              borderRadius: '10px',
              border: 'none',
              background: mode === 'login' ? 'var(--surface)' : 'transparent',
              color: mode === 'login' ? 'var(--text)' : 'var(--muted)',
              fontWeight: 700,
              fontSize: '0.86rem',
              cursor: 'pointer',
              boxShadow: mode === 'login' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            Login
          </button>
        </div>

        {mode === 'register' ? (
          <form className="auth-form" onSubmit={handleAdminRegister} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
            <div>
              <label htmlFor="adminRegName" className="lf-label">Full Name</label>
              <input
                id="adminRegName"
                type="text"
                placeholder="Dr. A. Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="adminRegDept" className="lf-label">Department (optional)</label>
              <input
                id="adminRegDept"
                type="text"
                placeholder="Academics & Operations"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="adminRegEmail" className="lf-label">Email Address</label>
              <input
                id="adminRegEmail"
                type="email"
                placeholder="admin@example.com"
                autoComplete="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="adminRegPassword" className="lf-label">Create Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="adminRegPassword"
                  type={showRegPass ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                  style={{ paddingRight: '4rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowRegPass((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--sage-700)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {showRegPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="adminRegConfirm" className="lf-label">Confirm Password</label>
              <input
                id="adminRegConfirm"
                type={showRegPass ? 'text' : 'password'}
                placeholder="Repeat your password"
                autoComplete="new-password"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="primary-btn" disabled={loading} style={{ width: '100%', marginTop: '0.2rem' }}>
              {loading ? 'Creating account…' : 'Create Admin Account'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleAdminLogin} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
            <div>
              <label htmlFor="adminLoginEmail" className="lf-label">Email Address</label>
              <input
                id="adminLoginEmail"
                type="email"
                placeholder="admin@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="adminLoginPassword" className="lf-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="adminLoginPassword"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingRight: '4rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--sage-700)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button type="submit" className="primary-btn" disabled={loading} style={{ width: '100%', marginTop: '0.2rem' }}>
              {loading ? 'Signing in…' : 'Login to Admin Portal'}
            </button>
          </form>
        )}

        {status && !error && (
          <div
            aria-live="polite"
            style={{
              marginTop: '1rem',
              padding: '0.75rem 0.95rem',
              borderRadius: '12px',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: 'var(--surface-sage)',
              color: 'var(--sage-700)',
              border: '1px solid var(--sage-300)',
            }}
          >
            {status}
          </div>
        )}

        {error && (
          <div
            role="alert"
            aria-live="assertive"
            style={{
              marginTop: '1rem',
              padding: '0.75rem 0.95rem',
              borderRadius: '12px',
              fontSize: '0.85rem',
              fontWeight: 600,
              lineHeight: 1.5,
              background: 'var(--accent-rose-soft)',
              color: 'var(--accent-rose)',
              border: '1px solid var(--accent-rose)',
              wordBreak: 'break-word',
            }}
          >
            {error}
          </div>
        )}

        <div style={{
          marginTop: '1.25rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border, #e2e8f0)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          flexWrap: 'wrap',
          fontSize: '0.82rem',
          color: 'var(--muted, #64748b)',
        }}>
          <span>Are you a student?</span>
          <button
            type="button"
            onClick={onGoStudentLogin}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: 'var(--sage-700)',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.82rem',
            }}
          >
            Student Portal Login →
          </button>
        </div>
      </main>
    </div>
  );
}
