import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import LogoSymbol from '../../components/LogoSymbol';

import AdminOverview from './AdminOverview';
import StudentManagement from './StudentManagement';
import StudentDetailPage from './StudentDetailPage';
import TaskManagement from './TaskManagement';
import AnnouncementManagement from './AnnouncementManagement';
import NotificationManagement from './NotificationManagement';
import FocusTopicManagement from './FocusTopicManagement';
import AdminAnalytics from './AdminAnalytics';
import AdminReports from './AdminReports';
import AdminActivityLog from './AdminActivityLog';
import AdminSettings from './AdminSettings';
import DailyChallengesManagement from './DailyChallengesManagement';
import PrivacyScheduleManagement from './PrivacyScheduleManagement';
import LearningLibraryManagement from './LearningLibraryManagement';

const ADMIN_NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: '📊' },
  { key: 'students', label: 'Students', icon: '👥' },
  { key: 'learning-library', label: 'Learning Library', icon: '📚' },
  { key: 'daily-challenges', label: 'Daily Challenges', icon: '⚡' },
  { key: 'privacy-schedule', label: 'Privacy & Focus', icon: '🛡️' },
  { key: 'tasks', label: 'Tasks & Missions', icon: '📋' },
  { key: 'focus-topics', label: 'Focus Topics', icon: '🎯' },
  { key: 'announcements', label: 'Announcements', icon: '📢' },
  { key: 'notifications', label: 'Notifications', icon: '🔔' },
  { key: 'analytics', label: 'Analytics', icon: '📈' },
  { key: 'reports', label: 'Reports & Export', icon: '📑' },
  { key: 'activity-log', label: 'Activity Log', icon: '📜' },
  { key: 'settings', label: 'Settings', icon: '⚙️' }
];

export default function AdminLayout({ onLogout, initialPage = 'dashboard', selectedStudentId = null, onNavigateUrl }) {
  const { state } = useApp();
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [activeStudentId, setActiveStudentId] = useState(selectedStudentId);

  useEffect(() => {
    if (initialPage) setCurrentPage(initialPage);
    if (selectedStudentId) setActiveStudentId(selectedStudentId);
  }, [initialPage, selectedStudentId]);

  const navigate = useCallback((pageKey, studentId = null) => {
    setCurrentPage(pageKey);
    if (studentId) setActiveStudentId(studentId);
    if (onNavigateUrl) {
      if (pageKey === 'student-detail' && studentId) {
        onNavigateUrl(`/admin/students/${studentId}`);
      } else {
        onNavigateUrl(`/admin/${pageKey}`);
      }
    }
  }, [onNavigateUrl]);

  const adminUser = state.user || {};
  const isSuperAdmin = adminUser.adminLevel === 'SUPER_ADMIN' || state.role === 'SUPER_ADMIN';

  function renderAdminContent() {
    switch (currentPage) {
      case 'dashboard':
        return <AdminOverview onNavigate={navigate} />;
      case 'students':
        return <StudentManagement onNavigate={navigate} onSelectStudent={(id) => navigate('student-detail', id)} />;
      case 'student-detail':
        return <StudentDetailPage studentId={activeStudentId} onBack={() => navigate('students')} onNavigate={navigate} />;
      case 'daily-challenges':
        return <DailyChallengesManagement />;
      case 'privacy-schedule':
        return <PrivacyScheduleManagement />;
      case 'learning-library':
        return <LearningLibraryManagement />;
      case 'tasks':
        return <TaskManagement onNavigate={navigate} />;
      case 'focus-topics':
        return <FocusTopicManagement />;
      case 'announcements':
        return <AnnouncementManagement />;
      case 'notifications':
        return <NotificationManagement />;
      case 'analytics':
        return <AdminAnalytics />;
      case 'reports':
        return <AdminReports />;
      case 'activity-log':
        return <AdminActivityLog />;
      case 'settings':
        return <AdminSettings isSuperAdmin={isSuperAdmin} />;
      default:
        return <AdminOverview onNavigate={navigate} />;
    }
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="admin-app-frame" style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-page)', color: 'var(--text)' }}>
      {/* ── ADMIN SIDEBAR ────────────────────────────────────────── */}
      <aside style={{
        width: '260px',
        background: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.2rem 1rem',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto'
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.5rem 0.6rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
          <LogoSymbol id="adminLogo" size={36} />
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.02em', color: 'var(--text)' }}>LIFORA</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--sage-700)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {isSuperAdmin ? '🛡️ Super Admin OS' : '🛡️ Admin Portal'}
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: '1.2rem', flex: 1 }}>
          {ADMIN_NAV.map(item => {
            const isActive = currentPage === item.key || (item.key === 'students' && currentPage === 'student-detail');
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigate(item.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '12px',
                  border: 'none',
                  background: isActive ? 'var(--surface-sage)' : 'transparent',
                  color: isActive ? 'var(--sage-700)' : 'var(--muted)',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  borderLeft: isActive ? '3px solid var(--sage-500, #6f8f72)' : '3px solid transparent',
                  transition: 'all 0.15s ease'
                }}
              >
                <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Admin user info & Logout */}
        <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.8rem', padding: '0 0.4rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '999px',
              background: 'var(--sage-600, #5c7c60)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: '0.85rem'
            }}>
              {adminUser.avatarInitials || 'AD'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text)' }}>
                {adminUser.name || 'Admin'}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{adminUser.email}</div>
            </div>
          </div>
          <button
            type="button"
            className="secondary-btn"
            onClick={onLogout}
            style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem', background: 'rgba(239, 68, 68, 0.12)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)' }}
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT AREA ────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', background: 'var(--bg-page)' }}>
        {/* Top Header */}
        <header style={{
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          padding: '0.9rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'sticky',
          top: 0,
          zIndex: 20
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{dateStr}</span>
            <span style={{
              fontSize: '0.72rem',
              padding: '0.2rem 0.6rem',
              background: isSuperAdmin ? 'rgba(236, 72, 153, 0.18)' : 'var(--surface-sage)',
              color: isSuperAdmin ? '#f472b6' : 'var(--sage-700)',
              borderRadius: '999px',
              fontWeight: 700,
              border: isSuperAdmin ? '1px solid rgba(236, 72, 153, 0.3)' : '1px solid var(--border)'
            }}>
              {isSuperAdmin ? '👑 SUPER ADMIN ROLE' : '🛡️ ADMIN ROLE'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              type="button"
              className="primary-btn"
              onClick={() => navigate('tasks')}
              style={{ padding: '0.5rem 1rem', fontSize: '0.82rem', minHeight: 'auto', background: 'linear-gradient(135deg, #FF5B35, #FF7E40)' }}
            >
              + Create &amp; Assign Task
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => navigate('announcements')}
              style={{ padding: '0.5rem 1rem', fontSize: '0.82rem', background: 'var(--surface-sage)', color: 'var(--text)', border: '1px solid var(--border)' }}
            >
              📢 Broadcast Announcement
            </button>
          </div>
        </header>

        {/* Subpage Content */}
        <main style={{ padding: '2rem', flex: 1 }}>
          {renderAdminContent()}
        </main>
      </div>
    </div>
  );
}
