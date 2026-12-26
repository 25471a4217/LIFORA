import { useState, useCallback, useEffect } from 'react';
import { useApp } from './context/AppContext';
import { handleOAuthCallback } from './services/oauthService';

import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TermsPage from './pages/TermsPage';
import OnboardingPage from './pages/OnboardingPage';
import MainApp from './pages/MainApp/index';
import AdminLayout from './pages/Admin/AdminLayout';
import AdminLoginPage from './pages/Admin/AdminLoginPage';
import AccessDeniedPage from './pages/AccessDeniedPage';

const isAdminRole = (role) => role === 'admin' || role === 'ADMIN' || role === 'SUPER_ADMIN';

export default function App() {
  const { state, loginWithOAuth, logoutUser } = useApp();

  const parseRouteFromUrl = useCallback(() => {
    const path = window.location.pathname.toLowerCase();

    if (path === '/admin/login') {
      return { view: 'admin-login' };
    }

    if (path.startsWith('/admin')) {
      const parts = path.split('/').filter(Boolean);
      const subPage = parts[1] || 'dashboard';
      const paramId = parts[2] || null;
      if (subPage === 'students' && paramId) {
        return { view: 'admin', adminPage: 'student-detail', studentId: paramId };
      }
      return { view: 'admin', adminPage: subPage, studentId: null };
    }

    if (path === '/student/login') {
      return { view: 'login' };
    }

    if (path.startsWith('/student') || path.startsWith('/app') || path === '/dashboard') {
      const parts = path.split('/').filter(Boolean);
      const subPage = parts[1] || 'dashboard';
      return { view: 'student', studentPage: subPage };
    }

    if (path === '/auth/callback') return { view: 'oauth-callback' };
    if (path === '/login') return { view: 'login' };
    if (path === '/register' || path === '/signup') return { view: 'register' };
    if (path === '/terms') return { view: 'terms' };
    if (path === '/onboarding') return { view: 'onboarding' };
    if (path === '/splash') return { view: 'splash' };
    if (path === '/' || path === '/home') {
      return { view: state.authenticated ? (isAdminRole(state.role) ? 'admin' : 'student') : 'login' };
    }

    return { view: state.authenticated ? (isAdminRole(state.role) ? 'admin' : 'student') : 'login' };
  }, [state.authenticated, state.role]);

  const [route, setRoute] = useState(parseRouteFromUrl);
  const [securityAlert, setSecurityAlert] = useState('');
  const [oauthError, setOauthError] = useState('');
  const [prefillEmail, setPrefillEmail] = useState('');
  const [loginNotice, setLoginNotice] = useState('');

  const navigateToUrl = useCallback((newPath, replace = false) => {
    try {
      if (replace) {
        window.history.replaceState({}, '', newPath);
      } else {
        window.history.pushState({}, '', newPath);
      }
    } catch (_) {}
    setRoute(parseRouteFromUrl());
  }, [parseRouteFromUrl]);

  useEffect(() => {
    const handlePopState = () => setRoute(parseRouteFromUrl());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [parseRouteFromUrl]);

  // Route Guarding
  useEffect(() => {
    if (!state.authenticated) {
      if (route.view === 'admin') {
        navigateToUrl('/admin/login', true);
      } else if (route.view === 'student') {
        navigateToUrl('/student/login', true);
      }
      return;
    }
  }, [state.authenticated, route.view, navigateToUrl]);

  // Handle OAuth provider callback (/auth/callback)
  useEffect(() => {
    if (route.view !== 'oauth-callback') return;
    let cancelled = false;

    (async () => {
      try {
        const result = await handleOAuthCallback();
        if (cancelled) return;
        const loginRes = loginWithOAuth(result);
        if (!loginRes.success) {
          throw new Error(loginRes.error || 'Could not complete sign-in.');
        }
        setOauthError('');
        navigateToUrl(loginRes.role === 'admin' ? '/admin/dashboard' : '/student/dashboard', true);
      } catch (err) {
        if (cancelled) return;
        setOauthError(err?.message || 'Authentication failed. Please try again.');
        navigateToUrl('/login', true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [route.view, loginWithOAuth, navigateToUrl]);

  function handleLoginSuccess(userRole) {
    if (isAdminRole(userRole)) {
      navigateToUrl('/admin/dashboard');
    } else if (state.onboardingComplete) {
      navigateToUrl('/student/dashboard');
    } else {
      navigateToUrl('/terms');
    }
  }

  function handleLogout() {
    const wasAdmin = isAdminRole(state.role);
    logoutUser();
    navigateToUrl(wasAdmin ? '/admin/login' : '/student/login', true);
  }

  // Suspended Account Screen
  if (state.authenticated && state.user?.status === 'suspended') {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem',
        background: 'var(--bg-page)',
        color: 'var(--text)',
        textAlign: 'center',
      }}>
        <div className="lf-card" style={{ maxWidth: '460px', padding: '2.5rem 2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>⏸️</div>
          <h2 style={{ margin: '0 0 0.5rem', color: 'var(--accent-rose)' }}>Account Suspended</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.94rem', lineHeight: 1.6 }}>
            Your LIFORA account (<strong>{state.user.email}</strong>) is currently suspended for review.
          </p>
          <button type="button" className="primary-btn" style={{ marginTop: '1.25rem' }} onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {securityAlert && (
        <div role="alert" style={{
          position: 'fixed',
          top: '18px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: 'var(--accent-rose)',
          color: '#FFFFFF',
          padding: '0.8rem 1.4rem',
          borderRadius: '14px',
          fontWeight: 600,
          fontSize: '0.88rem',
          boxShadow: 'var(--shadow-lg)',
        }}>
          {securityAlert}
        </div>
      )}

      {(() => {
        switch (route.view) {
          case 'splash':
            return <SplashScreen onDone={() => navigateToUrl(state.authenticated ? '/student/dashboard' : '/login')} />;

          case 'oauth-callback':
            return (
              <div className="auth-page">
                <div className="auth-form-card" style={{ maxWidth: '420px', textAlign: 'center', padding: '2.5rem 2rem' }}>
                  <p className="eyebrow" style={{ margin: '0 0 0.5rem' }}>LIFORA</p>
                  <h2 style={{ margin: '0 0 0.5rem' }}>Completing sign-in…</h2>
                  <p style={{ color: 'var(--muted)', fontSize: '0.92rem', margin: 0 }}>
                    Verifying your OAuth response securely.
                  </p>
                </div>
              </div>
            );

          case 'admin-login':
            return (
              <AdminLoginPage
                onLoginSuccess={() => navigateToUrl('/admin/dashboard', true)}
                onGoStudentLogin={() => navigateToUrl('/student/login')}
              />
            );

          case 'login':
            return (
              <LoginPage
                onGoHome={() => navigateToUrl('/')}
                onGoRegister={() => { setLoginNotice(''); navigateToUrl('/register'); }}
                onGoAdminLogin={() => navigateToUrl('/admin/login')}
                onLoginSuccess={handleLoginSuccess}
                oauthError={oauthError}
                prefillEmail={prefillEmail}
                loginNotice={loginNotice}
              />
            );

          case 'register':
            return (
              <RegisterPage
                onGoHome={() => navigateToUrl('/')}
                onGoLogin={() => { setLoginNotice(''); navigateToUrl('/login'); }}
                onAccountExists={(existingEmail, msg) => {
                  setPrefillEmail(existingEmail);
                  setLoginNotice(msg);
                  navigateToUrl('/login', true);
                }}
                onRegisterSuccess={() => navigateToUrl('/terms')}
              />
            );

          case 'terms':
            return (
              <TermsPage
                onAccept={() => navigateToUrl('/onboarding')}
                onDecline={() => navigateToUrl('/')}
                onBack={() => navigateToUrl('/register')}
              />
            );

          case 'onboarding':
            return (
              <OnboardingPage
                onComplete={() => navigateToUrl('/student/dashboard')}
                onBack={() => navigateToUrl('/terms')}
              />
            );

          case 'student':
            if (isAdminRole(state.role)) {
              return (
                <AccessDeniedPage
                  role={state.role}
                  attemptedPath={window.location.pathname}
                  onReturnDashboard={() => navigateToUrl('/admin/dashboard', true)}
                  onLogout={handleLogout}
                />
              );
            }
            return <MainApp onLogout={handleLogout} onGoHome={() => navigateToUrl('/')} />;

          case 'admin':
            if (!isAdminRole(state.role)) {
              return (
                <AccessDeniedPage
                  role={state.role}
                  attemptedPath={window.location.pathname}
                  onReturnDashboard={() => navigateToUrl('/student/dashboard', true)}
                  onLogout={handleLogout}
                />
              );
            }
            return (
              <AdminLayout
                onLogout={handleLogout}
                initialPage={route.adminPage || 'dashboard'}
                selectedStudentId={route.studentId}
                onNavigateUrl={navigateToUrl}
              />
            );

          default:
            return (
              <LoginPage
                onGoHome={() => navigateToUrl('/')}
                onGoRegister={() => navigateToUrl('/register')}
                onLoginSuccess={handleLoginSuccess}
                oauthError={oauthError}
              />
            );
        }
      })()}
    </>
  );
}
