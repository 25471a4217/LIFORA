import { useState } from 'react';
import LogoSymbol from '../components/LogoSymbol';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { dataService } from '../services/dataService';

export default function RegisterPage({ onGoHome, onGoLogin, onRegisterSuccess, onAccountExists }) {
  const { update, updateUser } = useApp();
  const { isDark, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password || !confirm) {
      setError('Please fill in all fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const derivedName = trimmedEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const res = dataService.registerStudent({
      name: derivedName || 'LIFORA Member',
      email: trimmedEmail,
      password,
      college: '',
      branch: '',
      year: '',
      skills: [],
    });
    setLoading(false);

    if (!res.success) {
      if (res.code === 'ACCOUNT_EXISTS' && onAccountExists) {
        onAccountExists(trimmedEmail, 'An account with this email already exists. Please log in with your password.');
        return;
      }
      setError(res.error || 'Could not create account. Please try again.');
      return;
    }

    updateUser({ ...res.user });
    update({ authenticated: true, role: 'student', token: res.token, onboardingComplete: false });
    onRegisterSuccess();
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
          <LogoSymbol id="reg-top" size={34} />
          <span className="lf-brand-text">LIFORA</span>
        </button>
        <button type="button" className="lf-theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
          {isDark ? '☀️' : '🌙'}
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
            <LogoSymbol id="reg-card" size={44} />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.85rem' }}>Create Account</h1>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '0.9rem' }}>
          <div>
            <label htmlFor="regEmail" className="lf-label">Email</label>
            <input
              id="regEmail"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="regPassword" className="lf-label">Create Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="regPassword"
                type={showPass ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: '4rem' }}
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
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="regConfirm" className="lf-label">Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="regConfirm"
                type={showConfirm ? 'text' : 'password'}
                placeholder="Repeat password"
                autoComplete="new-password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                style={{ paddingRight: '4rem' }}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                style={{
                  position: 'absolute',
                  right: '0.7rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--sage-600)',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                padding: '0.72rem 0.95rem',
                borderRadius: '11px',
                fontSize: '0.85rem',
                background: 'var(--accent-rose-soft)',
                color: 'var(--accent-rose)',
                border: '1px solid var(--accent-rose)',
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="primary-btn" style={{ width: '100%', marginTop: '0.2rem' }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <button type="button" className="secondary-btn" style={{ width: '100%' }} onClick={onGoLogin}>
            ← Back to Login
          </button>
        </form>
      </main>
    </div>
  );
}
