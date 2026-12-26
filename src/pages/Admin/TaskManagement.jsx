import { useState, useMemo } from 'react';
import { dataService } from '../../services/dataService';
import Modal from '../../components/Modal';

export default function TaskManagement({ onNavigate }) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [createModal, setCreateModal] = useState(false);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Education',
    priority: 'Medium',
    dueTime: '06:00 PM',
    dueDate: new Date().toISOString().split('T')[0],
    duration: '45 min',
    xp: 40,
    targetType: 'ALL', // 'ALL' | 'BRANCH' | 'YEAR' | 'INDIVIDUAL'
    targetIds: [],
    branch: 'Computer Science',
    year: 'Year 3'
  });

  const students = useMemo(() => dataService.data.students, [refreshKey]);
  const tasks = useMemo(() => dataService.getAllTasks(), [refreshKey]);

  // Categories required by prompt
  const CATEGORIES = [
    'Education',
    'Career',
    'Skills',
    'Project',
    'Personal Development',
    'Other'
  ];

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [tasks, categoryFilter, priorityFilter, search]);

  function handleCreateAndAssign(e) {
    e.preventDefault();
    if (!form.title) return;

    const res = dataService.adminAssignTask({
      title: form.title,
      description: form.description,
      category: form.category,
      priority: form.priority,
      dueTime: form.dueTime,
      dueDate: form.dueDate,
      duration: form.duration,
      xp: form.xp,
      targetType: form.targetType,
      targetIds: form.targetIds,
      branch: form.branch,
      year: form.year,
      adminName: 'Dr. Vikram Malhotra'
    });

    if (res.success) {
      setToast(`Successfully created & assigned mission to ${res.count} student(s)!`);
      setTimeout(() => setToast(''), 4000);
      setCreateModal(false);
      setRefreshKey(k => k + 1);
      setForm({
        title: '',
        description: '',
        category: 'Education',
        priority: 'Medium',
        dueTime: '06:00 PM',
        dueDate: new Date().toISOString().split('T')[0],
        duration: '45 min',
        xp: 40,
        targetType: 'ALL',
        targetIds: [],
        branch: 'Computer Science',
        year: 'Year 3'
      });
    } else {
      alert(res.error || 'Failed to assign tasks.');
    }
  }

  function handleDeleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
      dataService.deleteTask(taskId, 'Dr. Vikram Malhotra');
      setToast('Task deleted successfully.');
      setTimeout(() => setToast(''), 3000);
      setRefreshKey(k => k + 1);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            TASK MANAGEMENT &amp; ASSIGNMENT ENGINE
          </div>
          <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
            Student Tasks &amp; Missions
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Assign coursework, project milestones, and habit sprints to students. Notifications remain visible until completed.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => setCreateModal(true)}
          style={{ padding: '0.7rem 1.4rem', fontSize: '0.92rem' }}
        >
          + Create &amp; Assign New Task
        </button>
      </div>

      {/* Toast Feedback */}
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

      {/* ── FILTERS BAR ───────────────────────────────────────────── */}
      <div style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '18px',
        padding: '1.2rem',
        display: 'grid',
        gridTemplateColumns: '2fr 1fr 1fr',
        gap: '0.8rem'
      }}>
        <input
          type="search"
          placeholder="Search tasks by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '0.7rem 1rem',
            background: '#0f172a',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            color: '#ffffff',
            fontSize: '0.88rem'
          }}
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{
            width: '100%',
            padding: '0.7rem 0.9rem',
            background: '#0f172a',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            color: '#ffffff',
            fontSize: '0.88rem'
          }}
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          style={{
            width: '100%',
            padding: '0.7rem 0.9rem',
            background: '#0f172a',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            color: '#ffffff',
            fontSize: '0.88rem'
          }}
        >
          <option value="all">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {/* ── TASKS TABLE ───────────────────────────────────────────── */}
      <div style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: '#0f172a', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8' }}>
                <th style={{ padding: '1rem 1.2rem' }}>Task Title</th>
                <th style={{ padding: '1rem 1rem' }}>Category</th>
                <th style={{ padding: '1rem 1rem' }}>Assigned To</th>
                <th style={{ padding: '1rem 1rem' }}>Priority</th>
                <th style={{ padding: '1rem 1rem' }}>Deadline</th>
                <th style={{ padding: '1rem 1rem' }}>Status</th>
                <th style={{ padding: '1rem 1.2rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '3rem 1rem', textAlign: 'center', color: '#94a3b8' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
                    <strong style={{ color: '#ffffff', display: 'block' }}>No tasks found</strong>
                  </td>
                </tr>
              ) : (
                filteredTasks.map(task => {
                  const student = students.find(s => s.id === task.studentId);
                  const priorityColor =
                    task.priority === 'Critical' ? '#ef4444' :
                    task.priority === 'High' ? '#f97316' :
                    task.priority === 'Medium' ? '#3b82f6' : '#64748b';

                  return (
                    <tr key={task.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                      <td style={{ padding: '1rem 1.2rem' }}>
                        <strong style={{ color: '#ffffff', display: 'block' }}>{task.title}</strong>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>+{task.xp} XP · Duration: {task.duration}</span>
                      </td>

                      <td style={{ padding: '1rem 1rem', color: '#cbd5e1' }}>
                        <span style={{ padding: '0.2rem 0.6rem', background: 'rgba(255, 255, 255, 0.06)', borderRadius: '6px', fontSize: '0.78rem' }}>
                          {task.category}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1rem', color: '#e2e8f0' }}>
                        {student ? student.name : 'Unknown Student'}
                      </td>

                      <td style={{ padding: '1rem 1rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          background: `${priorityColor}20`,
                          color: priorityColor
                        }}>
                          {task.priority}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1rem', color: '#94a3b8', fontSize: '0.82rem' }}>
                        {task.dueDate} {task.dueTime}
                      </td>

                      <td style={{ padding: '1rem 1rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem',
                          borderRadius: '999px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          background: task.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                          color: task.status === 'Completed' ? '#34d399' : '#fbbf24'
                        }}>
                          {task.status}
                        </span>
                      </td>

                      <td style={{ padding: '1rem 1.2rem', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          style={{
                            padding: '0.35rem 0.7rem',
                            background: 'rgba(239, 68, 68, 0.15)',
                            color: '#f87171',
                            border: '1px solid rgba(239, 68, 68, 0.25)',
                            borderRadius: '8px',
                            fontSize: '0.78rem',
                            cursor: 'pointer'
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── CREATE & ASSIGN TASK MODAL ─────────────────────────────── */}
      {createModal && (
        <Modal
          title="Create &amp; Assign Coursework Task 🚀"
          onClose={() => setCreateModal(false)}
          footer={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', width: '100%' }}>
              <button className="secondary-btn" onClick={() => setCreateModal(false)}>Cancel</button>
              <button className="primary-btn" onClick={handleCreateAndAssign}>Assign Task</button>
            </div>
          }
        >
          <form onSubmit={handleCreateAndAssign}>
            <label>Task Title *</label>
            <input
              className="onboard-input"
              placeholder="e.g. Master LangChain Memory Chains &amp; Vectors"
              required
              value={form.title}
              onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginTop: '0.5rem' }}>
              <div>
                <label>Category</label>
                <select
                  className="onboard-input"
                  value={form.category}
                  onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label>Priority</label>
                <select
                  className="onboard-input"
                  value={form.priority}
                  onChange={(e) => setForm(f => ({ ...f, priority: e.target.value }))}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical 🔥</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.8rem', marginTop: '0.5rem' }}>
              <div>
                <label>Deadline Date</label>
                <input
                  type="date"
                  className="onboard-input"
                  value={form.dueDate}
                  onChange={(e) => setForm(f => ({ ...f, dueDate: e.target.value }))}
                />
              </div>
              <div>
                <label>Due Time</label>
                <input
                  className="onboard-input"
                  value={form.dueTime}
                  onChange={(e) => setForm(f => ({ ...f, dueTime: e.target.value }))}
                />
              </div>
              <div>
                <label>XP Reward</label>
                <input
                  type="number"
                  className="onboard-input"
                  value={form.xp}
                  onChange={(e) => setForm(f => ({ ...f, xp: parseInt(e.target.value) || 40 }))}
                />
              </div>
            </div>

            {/* Assignment Target */}
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--surface-strong)', borderRadius: '14px', border: '1px solid var(--border)' }}>
              <label style={{ margin: 0, fontWeight: 700 }}>Assignment Audience Option:</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                <label className="checkbox-inline" style={{ margin: 0 }}>
                  <input
                    type="radio"
                    name="targetType"
                    checked={form.targetType === 'ALL'}
                    onChange={() => setForm(f => ({ ...f, targetType: 'ALL' }))}
                  />
                  Broadcast to All Active Students
                </label>
                <label className="checkbox-inline" style={{ margin: 0 }}>
                  <input
                    type="radio"
                    name="targetType"
                    checked={form.targetType === 'BRANCH'}
                    onChange={() => setForm(f => ({ ...f, targetType: 'BRANCH' }))}
                  />
                  Target by Branch
                </label>
                <label className="checkbox-inline" style={{ margin: 0 }}>
                  <input
                    type="radio"
                    name="targetType"
                    checked={form.targetType === 'YEAR'}
                    onChange={() => setForm(f => ({ ...f, targetType: 'YEAR' }))}
                  />
                  Target by Academic Year
                </label>
                <label className="checkbox-inline" style={{ margin: 0 }}>
                  <input
                    type="radio"
                    name="targetType"
                    checked={form.targetType === 'INDIVIDUAL'}
                    onChange={() => setForm(f => ({ ...f, targetType: 'INDIVIDUAL' }))}
                  />
                  Select Individual Students
                </label>
              </div>

              {form.targetType === 'BRANCH' && (
                <div style={{ marginTop: '0.8rem' }}>
                  <label>Select Branch</label>
                  <select
                    className="onboard-input"
                    value={form.branch}
                    onChange={(e) => setForm(f => ({ ...f, branch: e.target.value }))}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="AI & Data Science">AI &amp; Data Science</option>
                    <option value="Electronics & Communication">Electronics &amp; Communication</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                  </select>
                </div>
              )}

              {form.targetType === 'YEAR' && (
                <div style={{ marginTop: '0.8rem' }}>
                  <label>Select Year</label>
                  <select
                    className="onboard-input"
                    value={form.year}
                    onChange={(e) => setForm(f => ({ ...f, year: e.target.value }))}
                  >
                    <option value="Year 1">Year 1</option>
                    <option value="Year 2">Year 2</option>
                    <option value="Year 3">Year 3</option>
                    <option value="Year 4">Year 4</option>
                  </select>
                </div>
              )}

              {form.targetType === 'INDIVIDUAL' && (
                <div style={{ marginTop: '0.8rem', maxHeight: '140px', overflowY: 'auto' }}>
                  <label>Select Students (Check multiple):</label>
                  {students.map(s => (
                    <label key={s.id} className="checkbox-inline" style={{ marginTop: '0.3rem' }}>
                      <input
                        type="checkbox"
                        checked={form.targetIds.includes(s.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setForm(f => ({ ...f, targetIds: [...f.targetIds, s.id] }));
                          } else {
                            setForm(f => ({ ...f, targetIds: f.targetIds.filter(id => id !== s.id) }));
                          }
                        }}
                      />
                      {s.name} ({s.branch} - {s.year})
                    </label>
                  ))}
                </div>
              )}
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
