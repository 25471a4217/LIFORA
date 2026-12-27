import { useEffect, useState } from 'react';
import LogoSymbol from '../components/LogoSymbol';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { dataService } from '../services/dataService';

export default function LoginPage({
  onGoHome,
  onGoRegister,
  onGoAdminLogin,
  onLoginSuccess,
  oauthError = '',
  prefillEmail = '',
  loginNotice = '',
}) {
  const { loginUser, logoutUser } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const [mode, setMode] = useState('login'); // 'login' | 'forgot' | 'reset'
  const [email, setEmail] = useState(prefillEmail || '');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(oauthError);
  const [status, setStatus] = useState(loginNotice || '');

  // Password reset state
  const [resetEmail, setResetEmail] = useState(prefillEmail || '');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);

  useEffect(() => {
    if (prefillEmail) {
      setEmail(prefillEmail);
      setResetEmail(prefillEmail);
    }
  }, [prefillEmail]);

  useEffect(() => {
    if (loginNotice) {
      setStatus(loginNotice);
      setError('');
    }
  }, [loginNotice]);

  useEffect(() => {
    if (oauthError) {
      setError(oauthError);
      setStatus('');
    }
  }, [oauthError]);

  function handleEmailLogin(e) {
    e.preventDefault();
    setError('');
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setStatus('Signing in...');
    const res = loginUser(trimmed, password);
    setLoading(false);

    if (!res.success) {
      setStatus('');
      setError(res.error || 'Invalid email or password.');
      return;
    }

    if (res.role === 'admin' || res.role === 'ADMIN' || res.role === 'SUPER_ADMIN') {
      logoutUser();
      setStatus('');
      setError('Administrator accounts must sign in through the dedicated Admin Portal Login.');
      return;
    }

    setStatus('');
    if (onLoginSuccess) onLoginSuccess(res.role);
  }

  function handleForgotSubmit(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    const trimmed = resetEmail.trim().toLowerCase();
    const res = dataService.requestPasswordReset(trimmed);
    if (!res.success) {
      setError(res.error || 'Could not start password reset.');
      return;
    }
    setResetToken(res.token);
    setStatus(res.message);
    setMode('reset');
  }

  function handleResetSubmit(e) {
    e.preventDefault();
    setError('');
    if (!newPassword || newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }
    const res = dataService.resetPassword(resetToken, newPassword);
    if (!res.success) {
      setError(res.error || 'Could not reset password.');
      return;
    }
    setEmail(res.email || resetEmail);
    setPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResetToken('');
    setMode('login');
    setStatus(res.message);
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
        <button type="button" className="lf-brand" onClick={onGoHome} aria-label="LIFORA Home">
          <LogoSymbol id="login-top" size={34} />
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
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'inline-flex', justifyContent: 'center', marginBottom: '0.85rem' }}>
            <LogoSymbol id="login-card" size={44} />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.85rem', lineHeight: 1.2, color: 'var(--text)' }}>
            {mode === 'login' ? 'Sign in to LIFORA' : mode === 'forgot' ? 'Forgot Password' : 'Reset Password'}
          </h1>
          <p style={{ margin: '0.4rem 0 0', fontSize: '0.9rem', color: 'var(--muted)' }}>
            {mode === 'login'
              ? 'Log in with your email and password.'
              : mode === 'forgot'
                ? 'Enter your registered email to receive a password reset step.'
                : 'Create and confirm your new LIFORA password.'}
          </p>
        </div>

        {mode === 'login' && (
          <>
            <form className="auth-form" onSubmit={handleEmailLogin} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
              <div>
                <label htmlFor="loginEmail" className="lf-label">Email Address</label>
                <input
                  id="loginEmail"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <label htmlFor="loginPassword" className="lf-label" style={{ margin: 0 }}>Password</label>
                  <button
                    type="button"
                    className="text-button"
                    style={{ fontSize: '0.82rem', fontWeight: 600 }}
                    onClick={() => {
                      setResetEmail(email);
                      setError('');
                      setStatus('');
                      setMode('forgot');
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    id="loginPassword"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ paddingRight: '4.2rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '0.7rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--sage-600)',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    {showPass ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="primary-btn"
                style={{ width: '100%', marginTop: '0.2rem' }}
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <button
                type="button"
                className="secondary-btn"
                style={{ width: '100%' }}
                onClick={onGoRegister}
                disabled={loading}
              >
                Create Account
              </button>
            </div>
          </>
        )}

        {mode === 'forgot' && (
          <form className="auth-form" onSubmit={handleForgotSubmit} noValidate style={{ display: 'grid', gap: '0.9rem' }}>
            <div>
              <label htmlFor="resetEmailInput" className="lf-label">Registered Email</label>
              <input
                id="resetEmailInput"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="primary-btn" style={{ width: '100%' }}>
              Send Reset Link
            </button>
            <button
              type="button"
              className="secondary-btn"
              style={{ width: '100%' }}
              onClick={() => { setError(''); setStatus(''); setMode('login'); }}
            >
              ← Back to Login
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form className="auth-form" onSubmit={handleResetSubmit} noValidate style={{ display: 'grid', gap: '0.9rem' }}>
            <div>
              <label htmlFor="newResetPassword" className="lf-label">New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="newResetPassword"
                  type={showNewPass ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  style={{ paddingRight: '4.2rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '0.7rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--sage-600)',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  {showNewPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmNewPassword" className="lf-label">Confirm New Password</label>
              <input
                id="confirmNewPassword"
                type={showNewPass ? 'text' : 'password'}
                placeholder="Repeat new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="primary-btn" style={{ width: '100%' }}>
              Reset Password
            </button>
            <button
              type="button"
              className="secondary-btn"
              style={{ width: '100%' }}
              onClick={() => { setError(''); setStatus(''); setMode('login'); }}
            >
              ← Back to Login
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

        {onGoAdminLogin && (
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
            <span>Administrator account?</span>
            <button
              type="button"
              onClick={onGoAdminLogin}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: '#4f46e5',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '0.82rem',
              }}
            >
              Admin Portal Login →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
