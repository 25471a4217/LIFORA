import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { dataService } from '../../services/dataService';

export default function AdminSettings({ isSuperAdmin }) {
  const { state, updateUser } = useApp();
  const { isDark, setTheme } = useTheme();
  const admin = state.user || {};

  const [name, setName] = useState(admin.name || 'Dr. Vikram Malhotra');
  const [department, setDepartment] = useState(admin.department || 'Academics & Operations');
  const [toast, setToast] = useState('');

  // Password state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  // Super Admin: Add new admin
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('ADMIN');

  function handleSaveProfile(e) {
    e.preventDefault();
    updateUser({ name, department });
    dataService.logActivity(name, 'UPDATE_PROFILE', 'Admin Settings', 'Updated admin profile metadata');
    setToast('Admin profile updated successfully.');
    setTimeout(() => setToast(''), 3500);
  }

  function handleUpdatePassword(e) {
    e.preventDefault();
    if (!currentPass || !newPass || !confirmPass) {
      alert('Please fill out all password fields.');
      return;
    }
    if (newPass !== confirmPass) {
      alert('New passwords do not match.');
      return;
    }
    setToast('Admin password updated securely.');
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    setTimeout(() => setToast(''), 3500);
  }

  function handleAddAdmin(e) {
    e.preventDefault();
    if (!newAdminEmail || !newAdminName) return;

    dataService.data.admins.push({
      id: `usr-admin-${Date.now()}`,
      name: newAdminName,
      email: newAdminEmail,
      password: 'Admin@123',
      role: 'admin',
      adminLevel: newAdminRole,
      status: 'active',
      department: 'Academic Staff',
      createdAt: new Date().toISOString()
    });
    dataService.save();
    dataService.logActivity(admin.name, 'CREATE_ADMIN', newAdminName, `Provisioned new admin: ${newAdminEmail} (${newAdminRole})`);

    setToast(`Provisioned new admin ${newAdminName} (${newAdminEmail})`);
    setTimeout(() => setToast(''), 3500);
    setNewAdminEmail('');
    setNewAdminName('');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '1000px' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div>
        <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          CONFIGURATION &amp; INSTITUTIONAL PREFERENCES
        </div>
        <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
          Admin Platform Settings
        </h1>
        <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
          Configure institutional credentials, security policies, and administrator access levels.
        </p>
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

      {/* ── SECTION 0: APPEARANCE (LIGHT / DARK MODE) ──────────────── */}
      <section style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '1.5rem 1.8rem'
      }}>
        <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.2rem', color: 'var(--text)' }}>Appearance</h3>
        <p style={{ margin: '0 0 1rem', fontSize: '0.86rem', color: 'var(--muted)' }}>
          Choose your preferred display theme for LIFORA.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setTheme('light')}
            style={{
              padding: '0.65rem 1.25rem',
              borderRadius: '12px',
              border: !isDark ? '2px solid var(--sage-500, #6f8f72)' : '1px solid var(--border)',
              background: !isDark ? 'var(--surface-sage)' : 'transparent',
              color: 'var(--text)',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            ☀️ Light Mode
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            style={{
              padding: '0.65rem 1.25rem',
              borderRadius: '12px',
              border: isDark ? '2px solid var(--sage-500, #6f8f72)' : '1px solid var(--border)',
              background: isDark ? 'var(--surface-sage)' : 'transparent',
              color: 'var(--text)',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            🌙 Dark Mode
          </button>
        </div>
      </section>

      {/* ── SECTION 1: ADMIN PROFILE ──────────────────────────────── */}
      <section style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        padding: '1.8rem'
      }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem', color: '#ffffff' }}>Administrator Profile</h3>
        <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Full Name</label>
              <input
                className="onboard-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ background: '#0f172a' }}
              />
            </div>
            <div>
              <label style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Email Address (Read-only)</label>
              <input
                className="onboard-input"
                value={admin.email || 'admin@lifora.com'}
                disabled
                style={{ background: '#0f172a', opacity: 0.7 }}
              />
            </div>
          </div>

          <div>
            <label style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Department / Council</label>
            <input
              className="onboard-input"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              style={{ background: '#0f172a' }}
            />
          </div>

          <div>
            <button type="submit" className="primary-btn" style={{ padding: '0.6rem 1.4rem' }}>
              Save Profile Changes
            </button>
          </div>
        </form>
      </section>

      {/* ── SECTION 2: PASSWORD & SECURITY ────────────────────────── */}
      <section style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        padding: '1.8rem'
      }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem', color: '#ffffff' }}>Password &amp; Security</h3>
        <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Current Password</label>
              <input
                type="password"
                className="onboard-input"
                placeholder="••••••••"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                style={{ background: '#0f172a' }}
              />
            </div>
            <div>
              <label style={{ color: '#94a3b8', fontSize: '0.85rem' }}>New Password</label>
              <input
                type="password"
                className="onboard-input"
                placeholder="••••••••"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                style={{ background: '#0f172a' }}
              />
            </div>
            <div>
              <label style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Confirm New Password</label>
              <input
                type="password"
                className="onboard-input"
                placeholder="••••••••"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                style={{ background: '#0f172a' }}
              />
            </div>
          </div>

          <div>
            <button type="submit" className="secondary-btn" style={{ padding: '0.6rem 1.4rem', color: '#ffffff', background: 'rgba(255,255,255,0.08)' }}>
              Update Security Password
            </button>
          </div>
        </form>
      </section>

      {/* ── SECTION 3: SUPER ADMIN MANAGEMENT ─────────────────────── */}
      {isSuperAdmin && (
        <section style={{
          background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.08), rgba(30, 41, 59, 0.9))',
          border: '1px solid rgba(236, 72, 153, 0.25)',
          borderRadius: '20px',
          padding: '1.8rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: '#f472b6', fontWeight: 700 }}>SUPER ADMIN PRIVILEGES</span>
              <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.2rem', color: '#ffffff' }}>Manage Institutional Admins</h3>
            </div>
          </div>

          <form onSubmit={handleAddAdmin} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr auto', gap: '0.8rem', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ color: '#94a3b8', fontSize: '0.82rem' }}>New Admin Name</label>
              <input
                className="onboard-input"
                placeholder="Prof. Ananya Roy"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                style={{ background: '#0f172a' }}
              />
            </div>
            <div>
              <label style={{ color: '#94a3b8', fontSize: '0.82rem' }}>Admin Email</label>
              <input
                className="onboard-input"
                placeholder="ananya.roy@lifora.com"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                style={{ background: '#0f172a' }}
              />
            </div>
            <div>
              <label style={{ color: '#94a3b8', fontSize: '0.82rem' }}>Role Level</label>
              <select
                className="onboard-input"
                value={newAdminRole}
                onChange={(e) => setNewAdminRole(e.target.value)}
                style={{ background: '#0f172a' }}
              >
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER ADMIN</option>
              </select>
            </div>
            <button type="submit" className="primary-btn" style={{ padding: '0.7rem 1.2rem', minHeight: 'auto' }}>
              + Add Admin
            </button>
          </form>

          {/* Existing Admins List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {dataService.data.admins.map(adm => (
              <div
                key={adm.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem 1rem',
                  background: 'rgba(15, 23, 42, 0.7)',
                  borderRadius: '12px'
                }}
              >
                <div>
                  <strong style={{ color: '#ffffff' }}>{adm.name}</strong>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '0.6rem' }}>{adm.email}</span>
                </div>
                <span style={{
                  padding: '0.2rem 0.6rem',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  background: adm.adminLevel === 'SUPER_ADMIN' ? 'rgba(236, 72, 153, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                  color: adm.adminLevel === 'SUPER_ADMIN' ? '#f472b6' : '#60a5fa'
                }}>
                  {adm.adminLevel || 'ADMIN'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
