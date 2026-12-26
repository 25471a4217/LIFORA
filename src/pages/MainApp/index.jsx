import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import LogoSymbol from '../../components/LogoSymbol';
import CommandCenter from '../../components/CommandCenter';
import Modal from '../../components/Modal';
import FocusShieldManager from '../../components/FocusShieldManager';

// Pages
import StudentDashboard from '../Student/StudentDashboard';
import HomePage from './HomePage';
import TasksPage from './TasksPage';
import LearningPage from './LearningPage';
import CoursePage from './CoursePage';
import QuizPage from './QuizPage';
import CoachPage from './CoachPage';
import AnalyticsPage from './AnalyticsPage';
import RewardsPage from './RewardsPage';
import CommunityPage from './CommunityPage';
import ProfilePage from './ProfilePage';
import DailyChallengesPage from './DailyChallengesPage';
import PrivacySchedulePage from './PrivacySchedulePage';
import MyStudyMaterialsPage from './MyStudyMaterialsPage';
import SmartFocusPage from './SmartFocusPage';

const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [
      { key: 'home', label: 'Dashboard', icon: '⊞' },
      { key: 'smart-focus', label: 'Smart Focus Mode', icon: '🛡' },
      { key: 'tasks', label: 'Tasks & Planning', icon: '✓' },
      { key: 'privacy', label: 'Calendar & Schedule', icon: '◷' },
    ],
  },
  {
    title: 'Growth',
    items: [
      { key: 'analytics', label: 'Insights', icon: '▤' },
      { key: 'coach', label: 'AI Assistant', icon: '✦' },
    ],
  },
  {
    title: 'Learning & More',
    items: [
      { key: 'learning', label: 'Learning Library', icon: '◫' },
      { key: 'materials', label: 'My Study Materials', icon: '📄' },
      { key: 'challenges', label: 'Daily Challenges', icon: '⚡' },
      { key: 'quiz', label: 'Practice Quizzes', icon: '?' },
      { key: 'rewards', label: 'Rewards', icon: '★' },
      { key: 'community', label: 'Community', icon: '◎' },
      { key: 'profile', label: 'Profile & Settings', icon: '○' },
    ],
  },
];

const MOBILE_NAV = [
  { key: 'home', label: 'Home' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'privacy', label: 'Schedule' },
  { key: 'coach', label: 'AI' },
  { key: 'profile', label: 'Profile' },
];

export default function MainApp({ onLogout, onGoHome }) {
  const { state, handleMarkNotifRead } = useApp();
  const { isDark, toggleTheme, setTheme } = useTheme();
  const [page, setPage] = useState('home');
  const [history, setHistory] = useState(['home']);
  const [activeCourseId, setActiveCourseId] = useState('python');
  const [materialsAutoOpenUpload, setMaterialsAutoOpenUpload] = useState(false);
  const [showCommand, setShowCommand] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifModal, setNotifModal] = useState(false);
  const [settingsModal, setSettingsModal] = useState(false);
  const [helpModal, setHelpModal] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommand(v => !v);
      }
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const navigate = useCallback((p, options) => {
    if (p === 'materials' && options?.openUpload) {
      setMaterialsAutoOpenUpload(true);
    }
    setPage(p);
    setMobileMenuOpen(false);
    setHistory(prev => (prev[prev.length - 1] === p ? prev : [...prev, p]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goBack = useCallback(() => {
    setHistory(prev => {
      if (prev.length <= 1) return prev;
      const newHistory = prev.slice(0, -1);
      setPage(newHistory[newHistory.length - 1]);
      return newHistory;
    });
  }, []);

  function renderPage() {
    switch (page) {
      case 'home':
      case 'dashboard':
        return <StudentDashboard onNavigate={navigate} />;
      case 'challenges':
        return <DailyChallengesPage />;
      case 'privacy':
      case 'privacy-schedule':
        return <PrivacySchedulePage />;
      case 'priority':
        return <HomePage onNavigate={navigate} />;
      case 'smart-focus':
        return <SmartFocusPage />;
      case 'tasks':
        return <TasksPage />;
      case 'learning':
        return <LearningPage onOpenCourse={(id) => { setActiveCourseId(id); navigate('course'); }} />;
      case 'materials':
      case 'study-materials':
        return (
          <MyStudyMaterialsPage
            autoOpenUpload={materialsAutoOpenUpload}
            onConsumeAutoOpen={() => setMaterialsAutoOpenUpload(false)}
          />
        );
      case 'course':
        return <CoursePage courseId={activeCourseId} onBack={() => navigate('learning')} />;
      case 'quiz':
        return <QuizPage onBack={() => navigate('learning')} />;
      case 'coach':
        return <CoachPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'rewards':
        return <RewardsPage />;
      case 'community':
        return <CommunityPage />;
      case 'profile':
        return <ProfilePage onLogout={onLogout} />;
      default:
        return <StudentDashboard onNavigate={navigate} />;
    }
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const unreadNotifs = (state.notifications || []).filter(n => !n.read).length || (state.notifications || []).length;
  const initials = (state.user?.name || 'L').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="app-frame">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="lf-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar${mobileMenuOpen ? ' open' : ''}`} aria-label="Sidebar navigation">
        <div className="brand-panel">
          <button
            type="button"
            onClick={() => (onGoHome ? onGoHome() : navigate('home'))}
            className="lf-brand"
            style={{ width: '100%' }}
          >
            <div className="brand-icon">
              <LogoSymbol id="nav" size={36} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <p className="brand-name">LIFORA</p>
              <p className="brand-tag">Personal Life Platform</p>
            </div>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title}>
              <div className="nav-section-label">{section.title}</div>
              {section.items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`nav-link${page === item.key ? ' active' : ''}`}
                  onClick={() => navigate(item.key)}
                >
                  <span style={{ width: '18px', textAlign: 'center', opacity: 0.85 }} aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="text-button" onClick={() => setSettingsModal(true)}>
            <span style={{ width: '18px', textAlign: 'center', opacity: 0.85 }} aria-hidden="true">⚙</span>
            <span>Settings</span>
          </button>
          <button type="button" className="text-button" onClick={() => setHelpModal(true)}>
            <span style={{ width: '18px', textAlign: 'center', opacity: 0.85 }} aria-hidden="true">?</span>
            <span>Help</span>
          </button>
          <button type="button" className="text-button" style={{ color: 'var(--accent-rose)' }} onClick={onLogout}>
            <span style={{ width: '18px', textAlign: 'center', opacity: 0.85 }} aria-hidden="true">↪</span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-area">
        <header className="topbar">
          <div className="search-block">
            <button
              type="button"
              className="icon-btn lf-menu-toggle"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(v => !v)}
            >
              ☰
            </button>
            {history.length > 1 && (
              <button
                type="button"
                className="ghost-btn"
                onClick={goBack}
                title="Go back"
                style={{ padding: '0.42rem 0.72rem' }}
              >
                ←
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              id="openCommand"
              aria-label="Open command center"
              title="Command palette (Ctrl+K)"
              onClick={() => setShowCommand(true)}
            >
              ⌘
            </button>
            <input
              type="search"
              placeholder="Search tasks, goals, notes... (Ctrl+K)"
              onClick={() => setShowCommand(true)}
              readOnly
              style={{ cursor: 'pointer' }}
            />
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="lf-theme-toggle"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            <div className="top-pill">{dateStr}</div>

            <button
              type="button"
              className="icon-btn"
              aria-label="Notifications"
              onClick={() => setNotifModal(true)}
            >
              🔔
              {unreadNotifs > 0 && <span className="badge">{unreadNotifs}</span>}
            </button>

            <div className="xp-pill" title="Experience Points">
              <span>XP</span>
              <strong>{(state.user?.xp || 0).toLocaleString()}</strong>
            </div>

            <button
              type="button"
              className="avatar-btn"
              aria-label="Open profile"
              onClick={() => navigate('profile')}
              title={state.user?.name || 'Profile'}
            >
              <span>{initials}</span>
            </button>
          </div>
        </header>

        <main style={{ flex: 1 }}>
          {renderPage()}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {MOBILE_NAV.map(item => (
          <button
            key={item.key}
            type="button"
            className={page === item.key ? 'active' : ''}
            onClick={() => navigate(item.key)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Command Center */}
      {showCommand && (
        <CommandCenter
          onClose={() => setShowCommand(false)}
          onNavigate={(p) => { navigate(p); setShowCommand(false); }}
        />
      )}

      {/* Global Focus Shield Smart Scheduler & Active Session Overlay */}
      <FocusShieldManager />

      {/* Notifications Modal */}
      {notifModal && (
        <Modal
          title="Notifications & Reminders"
          onClose={() => setNotifModal(false)}
          footer={<button type="button" className="primary-btn" onClick={() => setNotifModal(false)}>Done</button>}
        >
          <div style={{ display: 'grid', gap: '0.65rem' }}>
            {(state.notifications || []).length === 0 ? (
              <div className="lf-empty" style={{ padding: '1.5rem' }}>
                <p style={{ margin: 0 }}>You&apos;re all caught up! No new notifications.</p>
              </div>
            ) : (
              (state.notifications || []).map(n => (
                <div
                  key={n.id}
                  onClick={() => handleMarkNotifRead && handleMarkNotifRead(n.id)}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '14px',
                    background: n.read ? 'var(--surface-strong)' : 'var(--surface-sage)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ color: 'var(--sage-600)', fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {n.type || 'Reminder'}
                  </strong>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: 'var(--text)' }}>{n.text}</p>
                </div>
              ))
            )}
          </div>
        </Modal>
      )}

      {/* Settings Modal */}
      {settingsModal && (
        <Modal
          title="Workspace Settings"
          onClose={() => setSettingsModal(false)}
          footer={<button type="button" className="primary-btn" onClick={() => setSettingsModal(false)}>Save &amp; Close</button>}
        >
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <div className="lf-label">Appearance</div>
              <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.4rem' }}>
                <button
                  type="button"
                  className={!isDark ? 'primary-btn' : 'secondary-btn'}
                  onClick={() => setTheme('light')}
                  style={{ flex: 1 }}
                >
                  ☀️ Cream Light
                </button>
                <button
                  type="button"
                  className={isDark ? 'primary-btn' : 'secondary-btn'}
                  onClick={() => setTheme('dark')}
                  style={{ flex: 1 }}
                >
                  🌙 Calm Dark
                </button>
              </div>
            </div>
            <div style={{ padding: '0.9rem', background: 'var(--surface-strong)', borderRadius: '14px', border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Signed in as {state.user?.name}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{state.user?.email}</div>
            </div>
          </div>
        </Modal>
      )}

      {/* Help Modal */}
      {helpModal && (
        <Modal
          title="LIFORA Quick Guide"
          onClose={() => setHelpModal(false)}
          footer={<button type="button" className="primary-btn" onClick={() => setHelpModal(false)}>Got it</button>}
        >
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.7 }}>
            <p style={{ marginTop: 0 }}>
              Press <strong>Ctrl + K</strong> (or <strong>Cmd + K</strong>) anytime to jump to any page or run quick actions.
            </p>
            <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
              <li><strong>Tasks &amp; Planning</strong>: Create, edit, complete tasks, and run 10-minute focus sprints.</li>
              <li><strong>Calendar &amp; Schedule</strong>: Schedule study blocks, join group sessions, and activate Focus Shield.</li>
              <li><strong>AI Assistant</strong>: Get roadmaps, mood resets, voice conversation, and quick study help.</li>
            </ul>
          </div>
        </Modal>
      )}
    </div>
  );
}
