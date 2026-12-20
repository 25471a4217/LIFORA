import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { SKILL_ITEMS, COURSE_MAPPING } from '../OnboardingPage';
import { getQuestionsForUserTopics } from '../../data/quizQuestions';
import { buildRoadmapTasks } from '../../services/roadmapGenerator';

export default function ProfilePage({ onLogout }) {
  const { state, update, updateUser } = useApp();
  const { isDark, setTheme } = useTheme();
  const user = state.user || {};

  const [editing, setEditing] = useState(false);
  const [editingCourses, setEditingCourses] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState(() =>
    (state.selectedAreas || user.focusTopics || user.focusAreas || []).slice(0, 5)
  );
  const [form, setForm] = useState({
    name: user.name || '',
    mainGoal: user.mainGoal || '',
    college: user.college || '',
    branch: user.branch || '',
    year: user.year || '',
  });
  const [statusMsg, setStatusMsg] = useState('');

  // Genuine user activity calculations (zero fake stats or fallbacks)
  const metrics = useMemo(() => {
    const tasks = state.tasks || [];
    const completedTasks = tasks.filter(
      (t) => t.completed || t.status === 'completed' || t.status === 'done'
    ).length;
    const totalTasks = tasks.length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const sessions = state.focusSessions || [];
    const totalMinutes = sessions.reduce(
      (sum, s) => sum + (Number(s.durationMinutes || s.duration || 0)),
      0
    );
    const studyHours = Math.round((totalMinutes / 60) * 10) / 10;

    const unlockedAchievements = (state.achievements || []).filter((a) => a.unlocked || a.earned);

    return {
      completedTasks,
      totalTasks,
      completionRate,
      studyHours,
      sessionCount: sessions.length,
      unlockedAchievements,
    };
  }, [state.tasks, state.focusSessions, state.achievements]);

  const focusList = user.focusTopics || user.focusAreas || state.selectedAreas || [];
  const initials = (user.name || user.email || 'L')
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  function handleSave(e) {
    e.preventDefault();
    updateUser({
      name: form.name.trim() || user.name,
      mainGoal: form.mainGoal.trim(),
      college: form.college.trim(),
      branch: form.branch.trim(),
      year: form.year.trim(),
    });
    setEditing(false);
    setStatusMsg('Profile updated successfully.');
    setTimeout(() => setStatusMsg(''), 3000);
  }

  function toggleCourseChoice(courseId) {
    setSelectedCourses((prev) => {
      if (prev.includes(courseId)) return prev.filter((id) => id !== courseId);
      if (prev.length >= 5) return prev;
      return [...prev, courseId];
    });
  }

  function handleSaveCourses() {
    if (selectedCourses.length === 0) return;
    const goalLabel = state.mainGoal || user.mainGoal || 'Personal Growth';
    const nextCourses = selectedCourses.map((area) => {
      const match = COURSE_MAPPING[area];
      if (match) {
        return {
          id: match.id,
          title: match.title,
          progress: 0,
          current: match.current,
          next: match.next,
          locked: false,
        };
      }
      return {
        id: area.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: area,
        progress: 0,
        current: 'Foundations',
        next: 'Applied Practice',
        locked: false,
      };
    });

    const updatedTasks = buildRoadmapTasks(selectedCourses, state.tasks || [], goalLabel);

    update({
      selectedAreas: selectedCourses,
      courses: nextCourses,
      tasks: updatedTasks,
      quiz: {
        activeTopic: 'all',
        questions: getQuestionsForUserTopics(selectedCourses, 5),
        current: 0,
        score: 0,
      },
    });
    updateUser({
      focusTopics: selectedCourses,
      focusAreas: selectedCourses,
      skills: selectedCourses,
    });
    setEditingCourses(false);
    setStatusMsg('Selected courses updated and study plan refreshed.');
    setTimeout(() => setStatusMsg(''), 3500);
  }

  return (
    <div className="page-content lf-animate-in">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '999px',
              background: 'var(--sage-500)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-display)',
              fontSize: '1.45rem',
              fontWeight: 700,
            }}
          >
            {initials}
          </div>
          <div>
            <span className="eyebrow">Account Profile</span>
            <h2 style={{ margin: 0 }}>{user.name || 'LIFORA Member'}</h2>
            <p style={{ color: 'var(--muted)', margin: '0.2rem 0 0', fontSize: '0.9rem' }}>
              {user.email}
              {user.mainGoal ? ` · ${user.mainGoal}` : ''}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={editing ? 'ghost-btn' : 'primary-btn'}
            onClick={() => setEditing((v) => !v)}
          >
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>
          {onLogout && (
            <button
              type="button"
              className="secondary-btn"
              style={{ color: 'var(--accent-rose)' }}
              onClick={onLogout}
            >
              Sign Out
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            borderRadius: '12px',
            background: 'var(--surface-sage)',
            color: 'var(--sage-700)',
            border: '1px solid var(--sage-300)',
            fontWeight: 600,
            fontSize: '0.88rem',
          }}
        >
          ✓ {statusMsg}
        </div>
      )}

      {/* Real User Activity Stats */}
      <div className="lf-kpi-grid">
        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Completed Tasks</div>
          <div className="lf-kpi-val">{metrics.completedTasks}</div>
          <div className="lf-kpi-sub">of {metrics.totalTasks} total tasks</div>
        </div>
        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Actual Progress</div>
          <div className="lf-kpi-val">{metrics.completionRate}%</div>
          <div className="lf-kpi-sub">Task completion rate</div>
        </div>
        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Study Hours</div>
          <div className="lf-kpi-val">{metrics.studyHours}h</div>
          <div className="lf-kpi-sub">{metrics.sessionCount} logged sessions</div>
        </div>
        <div className="lf-kpi-card">
          <div className="lf-kpi-label">Achievements</div>
          <div className="lf-kpi-val">{metrics.unlockedAchievements.length}</div>
          <div className="lf-kpi-sub">Unlocked from activity</div>
        </div>
      </div>

      {/* Edit Form */}
      {editing && (
        <section className="lf-card" style={{ padding: '1.5rem', marginBottom: '1.25rem' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}>Edit Personal Information</h3>
          <form onSubmit={handleSave} style={{ display: 'grid', gap: '0.9rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              <div>
                <label className="lf-label" htmlFor="profName">Full Name</label>
                <input
                  id="profName"
                  className="lf-input"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="lf-label" htmlFor="profOrg">School / Organization</label>
                <input
                  id="profOrg"
                  className="lf-input"
                  value={form.college}
                  onChange={(e) => setForm((f) => ({ ...f, college: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className="lf-label" htmlFor="profGoal">Primary Goal</label>
              <input
                id="profGoal"
                className="lf-input"
                value={form.mainGoal}
                onChange={(e) => setForm((f) => ({ ...f, mainGoal: e.target.value }))}
              />
            </div>
            <div>
              <label className="lf-label" htmlFor="profBranch">Field / Major</label>
              <input
                id="profBranch"
                className="lf-input"
                value={form.branch}
                onChange={(e) => setForm((f) => ({ ...f, branch: e.target.value }))}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="ghost-btn" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button type="submit" className="primary-btn">
                Save Changes
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Selected Focus Areas & Appearance */}
      <div className="lf-dash-grid">
        <section className="lf-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Selected Courses (Up to 5)</h3>
            <button
              type="button"
              className="ghost-btn"
              style={{ fontSize: '0.8rem', padding: '0.38rem 0.75rem' }}
              onClick={() => {
                setSelectedCourses((state.selectedAreas || focusList).slice(0, 5));
                setEditingCourses((v) => !v);
              }}
            >
              {editingCourses ? 'Close' : 'Change Courses'}
            </button>
          </div>

          {editingCourses ? (
            <div>
              <p style={{ color: 'var(--muted)', fontSize: '0.84rem', margin: '0 0 0.75rem' }}>
                Select up to 5 courses ({selectedCourses.length}/5 selected):
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: '0.5rem', maxHeight: '260px', overflowY: 'auto', marginBottom: '0.9rem' }}>
                {SKILL_ITEMS.map((item) => {
                  const active = selectedCourses.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCourseChoice(item.id)}
                      style={{
                        padding: '0.6rem 0.75rem',
                        borderRadius: '12px',
                        border: active ? '2px solid var(--sage-500)' : '1px solid var(--border-strong)',
                        background: active ? 'var(--surface-sage)' : 'var(--surface)',
                        color: 'var(--text)',
                        textAlign: 'left',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {item.icon} {item.label}
                    </button>
                  );
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="ghost-btn" onClick={() => setEditingCourses(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  disabled={selectedCourses.length === 0}
                  onClick={handleSaveCourses}
                >
                  Save Selected Courses
                </button>
              </div>
            </div>
          ) : focusList.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', margin: 0 }}>
              No courses selected yet. Click &ldquo;Change Courses&rdquo; to choose up to 5.
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {focusList.map((area) => (
                <span key={area} className="lf-pill-sage" style={{ padding: '0.38rem 0.85rem', fontSize: '0.84rem' }}>
                  {area}
                </span>
              ))}
            </div>
          )}
        </section>

        <section className="lf-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 0.85rem', fontSize: '1.15rem' }}>Appearance</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', margin: '0 0 1rem' }}>
            Choose how LIFORA looks on this device.
          </p>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              type="button"
              className={!isDark ? 'primary-btn' : 'secondary-btn'}
              onClick={() => setTheme('light')}
              style={{ flex: 1 }}
            >
              ☀️ Light
            </button>
            <button
              type="button"
              className={isDark ? 'primary-btn' : 'secondary-btn'}
              onClick={() => setTheme('dark')}
              style={{ flex: 1 }}
            >
              🌙 Dark
            </button>
          </div>
        </section>
      </div>

      {/* Achievements (real unlocked only) */}
      <section className="lf-card" style={{ padding: '1.5rem', marginTop: '1.25rem' }}>
        <h3 style={{ margin: '0 0 0.85rem', fontSize: '1.15rem' }}>Earned Achievements</h3>
        {metrics.unlockedAchievements.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', margin: 0 }}>
            No achievements earned yet. Complete tasks and study sessions to unlock them.
          </p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {metrics.unlockedAchievements.map((a) => (
              <span key={a.id || a.title} className="lf-pill-sage" style={{ padding: '0.45rem 0.9rem' }}>
                {a.icon || '★'} {a.title || a.name}
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
