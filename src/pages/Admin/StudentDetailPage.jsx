import { useMemo, useState } from 'react';
import { dataService } from '../../services/dataService';
import Modal from '../../components/Modal';

export default function StudentDetailPage({ studentId, onBack, onNavigate }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const student = useMemo(() => {
    return dataService.getStudentById(studentId) || dataService.data.students[0];
  }, [studentId, refreshKey]);

  const studentTasks = useMemo(() => {
    return dataService.getTasksForStudent(student.id);
  }, [student.id, refreshKey]);

  const studentSessions = useMemo(() => {
    return dataService.getFocusSessionsForStudent(student.id);
  }, [student.id, refreshKey]);

  const achievements = useMemo(() => {
    return dataService.getAchievements();
  }, []);

  const [assignModal, setAssignModal] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    category: 'Coding',
    priority: 'High',
    dueTime: '06:00 PM',
    dueDate: new Date().toISOString().split('T')[0],
    duration: '45 min',
    xp: 40
  });

  const [toast, setToast] = useState('');

  if (!student) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <h2>Student not found</h2>
        <button className="primary-btn" onClick={onBack}>Back to Directory</button>
      </div>
    );
  }

  const completedCount = studentTasks.filter(t => t.status === 'Completed').length;
  const pendingCount = studentTasks.filter(t => t.status === 'Pending' || t.status === 'In Progress').length;
  const overdueCount = studentTasks.filter(t => t.status === 'Overdue').length;
  const totalFocusHours = Math.round((student.focusTimeMinutes || 0) / 60);

  function handleQuickAssign(e) {
    e.preventDefault();
    if (!taskForm.title) return;

    dataService.adminAssignTask({
      ...taskForm,
      targetType: 'CUSTOM',
      targetIds: [student.id],
      adminName: 'Dr. Vikram Malhotra'
    });

    setToast(`Assigned "${taskForm.title}" directly to ${student.name}`);
    setTimeout(() => setToast(''), 3500);
    setAssignModal(false);
    setRefreshKey(k => k + 1);
  }

  function handleToggleStatus() {
    const res = dataService.toggleStudentStatus(student.id, 'Admin');
    if (res.success) {
      setToast(`Updated status to ${res.student.status}`);
      setTimeout(() => setToast(''), 3500);
      setRefreshKey(k => k + 1);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* ── TOP BREADCRUMB & ACTIONS ─────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <button
            type="button"
            className="secondary-btn"
            onClick={onBack}
            style={{ padding: '0.5rem 0.9rem', fontSize: '0.85rem' }}
          >
            ← Back to Directory
          </button>
          <span style={{ color: '#64748b' }}>/</span>
          <span style={{ color: '#60a5fa', fontWeight: 600, fontSize: '0.9rem' }}>Student Profile Detail</span>
        </div>

        <div style={{ display: 'flex', gap: '0.8rem' }}>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setAssignModal(true)}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            + Assign Task to {student.name.split(' ')[0]}
          </button>
          <button
            type="button"
            onClick={handleToggleStatus}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '16px',
              fontSize: '0.85rem',
              fontWeight: 700,
              border: `1px solid ${student.status === 'active' ? '#ef4444' : '#10b981'}`,
              background: student.status === 'active' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              color: student.status === 'active' ? '#f87171' : '#34d399',
              cursor: 'pointer'
            }}
          >
            {student.status === 'active' ? '⏸️ Suspend Account' : '▶️ Reactivate Account'}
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

      {/* ── STUDENT HERO PROFILE CARD ─────────────────────────────── */}
      <section style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '24px',
        padding: '2rem',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1.5rem',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            display: 'grid',
            placeItems: 'center',
            fontSize: '1.8rem',
            fontWeight: 800,
            color: 'white',
            flexShrink: 0
          }}>
            {student.avatarInitials || 'ST'}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#ffffff' }}>{student.name}</h2>
              <span style={{
                padding: '0.25rem 0.65rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                background: student.status === 'active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: student.status === 'active' ? '#34d399' : '#f87171'
              }}>
                {student.status.toUpperCase()}
              </span>
            </div>
            <div style={{ color: '#94a3b8', fontSize: '0.92rem', marginTop: '0.2rem' }}>
              {student.email} · {student.college}
            </div>
            <div style={{ color: '#60a5fa', fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Major: {student.branch} ({student.year})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <div style={{ textAlign: 'center', padding: '0.8rem 1.2rem', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>STREAK</span>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f59e0b' }}>🔥 {student.streak}d</div>
          </div>
          <div style={{ textAlign: 'center', padding: '0.8rem 1.2rem', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>XP EARNED</span>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#3b82f6' }}>{student.xp?.toLocaleString()}</div>
          </div>
          <div style={{ textAlign: 'center', padding: '0.8rem 1.2rem', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '16px' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>COGNITIVE SCORE</span>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981' }}>{student.growthScore}/100</div>
          </div>
        </div>
      </section>

      {/* ── 3-COLUMN DETAIL LAYOUT ─────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '1.5rem' }}>
        
        {/* Left Column: Academic Info, Focus Topics & Badges */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Academic Information */}
          <section style={{
            background: '#1e293b',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '1.6rem'
          }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: '#ffffff' }}>Academic Profile</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                <span style={{ color: '#94a3b8' }}>University:</span>
                <strong style={{ color: '#ffffff' }}>{student.college}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                <span style={{ color: '#94a3b8' }}>Branch:</span>
                <strong style={{ color: '#ffffff' }}>{student.branch}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                <span style={{ color: '#94a3b8' }}>Academic Year:</span>
                <strong style={{ color: '#ffffff' }}>{student.year}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                <span style={{ color: '#94a3b8' }}>Joined System:</span>
                <strong style={{ color: '#ffffff' }}>{new Date(student.createdAt).toLocaleDateString()}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                <span style={{ color: '#94a3b8' }}>Last Active:</span>
                <strong style={{ color: '#ffffff' }}>{new Date(student.lastLogin).toLocaleDateString()}</strong>
              </div>
            </div>

            {/* Skills */}
            <div style={{ marginTop: '1.2rem' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase' }}>Verified Skills:</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                {(student.skills || ['Python', 'Problem Solving']).map(s => (
                  <span
                    key={s}
                    style={{
                      background: 'rgba(59, 130, 246, 0.15)',
                      color: '#60a5fa',
                      border: '1px solid rgba(59, 130, 246, 0.25)',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      fontWeight: 600
                    }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Focus Topics */}
          <section style={{
            background: '#1e293b',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '1.6rem'
          }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: '#ffffff' }}>Active Focus Areas (Max 5)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {(student.focusTopics || ['Coding', 'AI & Machine Learning', 'Education']).map((t, idx) => (
                <div
                  key={t}
                  style={{
                    padding: '0.6rem 0.9rem',
                    background: 'rgba(15, 23, 42, 0.6)',
                    borderRadius: '10px',
                    fontSize: '0.85rem',
                    color: '#e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem'
                  }}
                >
                  <span>🎯</span>
                  <strong>{t}</strong>
                  <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#94a3b8' }}>Priority #{idx + 1}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Badges Unlocked */}
          <section style={{
            background: '#1e293b',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '1.6rem'
          }}>
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: '#ffffff' }}>Achievement Badges</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
              {achievements.map(ach => (
                <div
                  key={ach.id}
                  style={{
                    padding: '0.7rem 0.4rem',
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: `1px solid ${ach.unlocked ? 'rgba(236, 72, 153, 0.3)' : 'rgba(255, 255, 255, 0.05)'}`,
                    borderRadius: '12px',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '1.5rem', filter: ach.unlocked ? 'none' : 'grayscale(100%) opacity(30%)' }}>
                    {ach.icon}
                  </div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, color: ach.unlocked ? '#f8fafc' : '#64748b', marginTop: '0.3rem' }}>
                    {ach.title}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Tasks, Focus Sessions & Activity Charts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Task Statistics */}
          <section style={{
            background: '#1e293b',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '1.6rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#ffffff' }}>Assigned Tasks &amp; Homework</h3>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700 }}>
                  {completedCount} Completed
                </span>
                <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700 }}>
                  {pendingCount} Pending
                </span>
                <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700 }}>
                  {overdueCount} Overdue
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {studentTasks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8' }}>No tasks assigned yet.</div>
              ) : (
                studentTasks.map(task => (
                  <div
                    key={task.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.8rem 1rem',
                      background: 'rgba(15, 23, 42, 0.6)',
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                      borderRadius: '12px'
                    }}
                  >
                    <div>
                      <strong style={{ color: '#ffffff', fontSize: '0.92rem' }}>{task.title}</strong>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                        {task.category} · Priority: {task.priority} · Due: {task.dueDate} {task.dueTime}
                      </div>
                    </div>
                    <span style={{
                      padding: '0.25rem 0.6rem',
                      borderRadius: '999px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      background: task.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: task.status === 'Completed' ? '#34d399' : '#fbbf24'
                    }}>
                      {task.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Focus Sessions Log */}
          <section style={{
            background: '#1e293b',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '1.6rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#ffffff' }}>Deep Work &amp; Focus Sessions</h3>
              <span style={{ color: '#06b6d4', fontWeight: 700, fontSize: '0.85rem' }}>
                Total: {totalFocusHours} Hours Logged
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {studentSessions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8' }}>No sessions logged yet.</div>
              ) : (
                studentSessions.map(session => (
                  <div
                    key={session.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.8rem 1rem',
                      background: 'rgba(15, 23, 42, 0.6)',
                      borderRadius: '12px'
                    }}
                  >
                    <div>
                      <strong style={{ color: '#ffffff', fontSize: '0.9rem' }}>{session.topic}</strong>
                      <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                        {session.date} · {session.time} · {session.notes}
                      </div>
                    </div>
                    <span style={{ padding: '0.25rem 0.6rem', background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', borderRadius: '8px', fontWeight: 700, fontSize: '0.78rem' }}>
                      {session.durationMinutes} min
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {/* ── ASSIGN TASK MODAL ─────────────────────────────────────── */}
      {assignModal && (
        <Modal
          title={`Assign Direct Task to ${student.name}`}
          onClose={() => setAssignModal(false)}
          footer={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', width: '100%' }}>
              <button className="secondary-btn" onClick={() => setAssignModal(false)}>Cancel</button>
              <button className="primary-btn" onClick={handleQuickAssign}>Assign Task</button>
            </div>
          }
        >
          <form onSubmit={handleQuickAssign}>
            <label>Task Title *</label>
            <input
              className="onboard-input"
              placeholder="e.g. Complete System Design Assignment #3"
              value={taskForm.title}
              onChange={(e) => setTaskForm(f => ({ ...f, title: e.target.value }))}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginTop: '0.5rem' }}>
              <div>
                <label>Category</label>
                <select
                  className="onboard-input"
                  value={taskForm.category}
                  onChange={(e) => setTaskForm(f => ({ ...f, category: e.target.value }))}
                >
                  <option value="Coding">Coding</option>
                  <option value="Education">Education</option>
                  <option value="AI & Machine Learning">AI &amp; Machine Learning</option>
                  <option value="Career">Career</option>
                  <option value="Projects">Projects</option>
                </select>
              </div>
              <div>
                <label>Priority</label>
                <select
                  className="onboard-input"
                  value={taskForm.priority}
                  onChange={(e) => setTaskForm(f => ({ ...f, priority: e.target.value }))}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical 🔥</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginTop: '0.5rem' }}>
              <div>
                <label>Due Date</label>
                <input
                  type="date"
                  className="onboard-input"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm(f => ({ ...f, dueDate: e.target.value }))}
                />
              </div>
              <div>
                <label>Due Time</label>
                <input
                  className="onboard-input"
                  value={taskForm.dueTime}
                  onChange={(e) => setTaskForm(f => ({ ...f, dueTime: e.target.value }))}
                />
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
