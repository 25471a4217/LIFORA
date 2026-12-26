import { useState, useMemo } from 'react';
import { dataService } from '../../services/dataService';
import Modal from '../../components/Modal';

export default function StudentManagement({ onNavigate, onSelectStudent }) {
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [collegeFilter, setCollegeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [refreshKey, setRefreshKey] = useState(0);

  // Edit Modal State
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    college: '',
    branch: '',
    year: '',
    status: 'active',
    skills: ''
  });

  // Suspend Confirm Modal
  const [suspendingStudent, setSuspendingStudent] = useState(null);

  // Toast feedback
  const [toast, setToast] = useState('');

  const result = useMemo(() => {
    return dataService.getStudentsList({
      search,
      branch: branchFilter,
      year: yearFilter,
      status: statusFilter,
      college: collegeFilter,
      page,
      limit: pageSize
    });
  }, [search, branchFilter, yearFilter, statusFilter, collegeFilter, page, refreshKey]);

  const { students, pagination } = result;

  // Extract distinct filter options
  const branches = useMemo(() => {
    const set = new Set(dataService.data.students.map(s => s.branch).filter(Boolean));
    return Array.from(set);
  }, [refreshKey]);

  const colleges = useMemo(() => {
    const set = new Set(dataService.data.students.map(s => s.college).filter(Boolean));
    return Array.from(set);
  }, [refreshKey]);

  function handleOpenEdit(student) {
    setEditingStudent(student);
    setEditForm({
      name: student.name,
      email: student.email,
      college: student.college || '',
      branch: student.branch || '',
      year: student.year || 'Year 1',
      status: student.status || 'active',
      skills: (student.skills || []).join(', ')
    });
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingStudent) return;

    const skillsArray = editForm.skills.split(',').map(s => s.trim()).filter(Boolean);
    dataService.updateStudentProfile(editingStudent.id, {
      name: editForm.name,
      college: editForm.college,
      branch: editForm.branch,
      year: editForm.year,
      status: editForm.status,
      skills: skillsArray
    });

    setToast(`Updated profile for ${editForm.name}`);
    setTimeout(() => setToast(''), 3500);
    setEditingStudent(null);
    setRefreshKey(k => k + 1);
  }

  function handleToggleStatus(student) {
    const res = dataService.toggleStudentStatus(student.id, 'Admin');
    if (res.success) {
      setToast(`Student ${student.name} is now ${res.student.status}`);
      setTimeout(() => setToast(''), 3500);
      setSuspendingStudent(null);
      setRefreshKey(k => k + 1);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── HEADER ────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            STUDENT DIRECTORY &amp; ACADEMIC GOVERNANCE
          </div>
          <h1 style={{ margin: '0.3rem 0 0.2rem', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>
            Student Management
          </h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.9rem' }}>
            Total registered student profiles: {pagination.total}
          </p>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div style={{
          padding: '0.8rem 1.2rem',
          background: 'rgba(59, 130, 246, 0.15)',
          border: '1px solid #3b82f6',
          borderRadius: '12px',
          color: '#93c5fd',
          fontWeight: 600,
          fontSize: '0.9rem'
        }}>
          ✅ {toast}
        </div>
      )}

      {/* ── SEARCH & FILTER BAR ───────────────────────────────────── */}
      <div style={{
        background: '#1e293b',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '18px',
        padding: '1.2rem',
        display: 'grid',
        gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr',
        gap: '0.8rem',
        alignItems: 'center'
      }}>
        {/* Search */}
        <div>
          <input
            type="search"
            placeholder="Search by name, email, college..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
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
        </div>

        {/* Branch Filter */}
        <div>
          <select
            value={branchFilter}
            onChange={(e) => { setBranchFilter(e.target.value); setPage(1); }}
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
            <option value="all">All Branches</option>
            {branches.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {/* Year Filter */}
        <div>
          <select
            value={yearFilter}
            onChange={(e) => { setYearFilter(e.target.value); setPage(1); }}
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
            <option value="all">All Years</option>
            <option value="Year 1">Year 1</option>
            <option value="Year 2">Year 2</option>
            <option value="Year 3">Year 3</option>
            <option value="Year 4">Year 4</option>
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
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
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {/* College Filter */}
        <div>
          <select
            value={collegeFilter}
            onChange={(e) => { setCollegeFilter(e.target.value); setPage(1); }}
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
            <option value="all">All Colleges</option>
            {colleges.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ── STUDENT DATA TABLE ────────────────────────────────────── */}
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
                <th style={{ padding: '1rem 1.2rem' }}>Student Profile</th>
                <th style={{ padding: '1rem 1rem' }}>College / University</th>
                <th style={{ padding: '1rem 1rem' }}>Branch &amp; Year</th>
                <th style={{ padding: '1rem 1rem' }}>Status</th>
                <th style={{ padding: '1rem 1rem' }}>Tasks Done</th>
                <th style={{ padding: '1rem 1rem' }}>Focus Time</th>
                <th style={{ padding: '1rem 1rem' }}>Joined</th>
                <th style={{ padding: '1rem 1.2rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '3rem 1rem', textAlign: 'center', color: '#94a3b8' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔍</div>
                    <strong style={{ color: '#ffffff', display: 'block' }}>No students found</strong>
                    <p style={{ margin: '0.3rem 0 0', fontSize: '0.85rem' }}>Try clearing filters or changing your search terms.</p>
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const isActive = student.status === 'active';
                  const focusHrs = Math.round((student.focusTimeMinutes || 0) / 60);

                  return (
                    <tr
                      key={student.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      {/* Profile & Name */}
                      <td style={{ padding: '1rem 1.2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                          <div style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '999px',
                            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 800,
                            color: 'white',
                            fontSize: '0.85rem',
                            flexShrink: 0
                          }}>
                            {student.avatarInitials || 'ST'}
                          </div>
                          <div>
                            <strong
                              onClick={() => onSelectStudent(student.id)}
                              style={{ color: '#ffffff', fontWeight: 700, cursor: 'pointer', display: 'block' }}
                            >
                              {student.name}
                            </strong>
                            <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{student.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* College */}
                      <td style={{ padding: '1rem 1rem', color: '#e2e8f0' }}>
                        {student.college || 'Engineering College'}
                      </td>

                      {/* Branch & Year */}
                      <td style={{ padding: '1rem 1rem', color: '#cbd5e1' }}>
                        <div>{student.branch || 'Computer Science'}</div>
                        <span style={{ fontSize: '0.75rem', color: '#60a5fa' }}>{student.year || 'Year 1'}</span>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '1rem 1rem' }}>
                        <span style={{
                          padding: '0.25rem 0.65rem',
                          borderRadius: '999px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          background: isActive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                          color: isActive ? '#34d399' : '#f87171',
                          border: isActive ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)'
                        }}>
                          {student.status.toUpperCase()}
                        </span>
                      </td>

                      {/* Tasks Completed */}
                      <td style={{ padding: '1rem 1rem', color: '#ffffff', fontWeight: 600 }}>
                        {student.tasksCompleted || 0}
                      </td>

                      {/* Focus Time */}
                      <td style={{ padding: '1rem 1rem', color: '#06b6d4', fontWeight: 600 }}>
                        {focusHrs}h {student.focusTimeMinutes % 60}m
                      </td>

                      {/* Joined Date */}
                      <td style={{ padding: '1rem 1rem', color: '#94a3b8', fontSize: '0.8rem' }}>
                        {new Date(student.createdAt).toLocaleDateString()}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '1rem 1.2rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => onSelectStudent(student.id)}
                            style={{
                              padding: '0.4rem 0.7rem',
                              background: 'rgba(59, 130, 246, 0.15)',
                              color: '#60a5fa',
                              border: '1px solid rgba(59, 130, 246, 0.3)',
                              borderRadius: '8px',
                              fontSize: '0.78rem',
                              cursor: 'pointer',
                              fontWeight: 600
                            }}
                          >
                            👁️ View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(student)}
                            style={{
                              padding: '0.4rem 0.7rem',
                              background: 'rgba(255, 255, 255, 0.08)',
                              color: '#ffffff',
                              border: '1px solid rgba(255, 255, 255, 0.12)',
                              borderRadius: '8px',
                              fontSize: '0.78rem',
                              cursor: 'pointer',
                              fontWeight: 600
                            }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setSuspendingStudent(student)}
                            style={{
                              padding: '0.4rem 0.7rem',
                              background: isActive ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                              color: isActive ? '#f87171' : '#34d399',
                              border: `1px solid ${isActive ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
                              borderRadius: '8px',
                              fontSize: '0.78rem',
                              cursor: 'pointer',
                              fontWeight: 600
                            }}
                          >
                            {isActive ? '⏸️ Suspend' : '▶️ Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── PAGINATION CONTROLS ───────────────────────────────────── */}
        <div style={{
          padding: '1rem 1.4rem',
          background: '#0f172a',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.85rem',
          color: '#94a3b8'
        }}>
          <div>
            Showing <strong>{students.length > 0 ? (page - 1) * pageSize + 1 : 0}</strong> to{' '}
            <strong>{Math.min(page * pageSize, pagination.total)}</strong> of <strong>{pagination.total}</strong> students
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              style={{
                padding: '0.4rem 0.8rem',
                background: page <= 1 ? 'rgba(255,255,255,0.04)' : '#1e293b',
                color: page <= 1 ? '#64748b' : '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                cursor: page <= 1 ? 'not-allowed' : 'pointer'
              }}
            >
              ← Previous
            </button>
            <span>Page {page} of {pagination.totalPages}</span>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage(p => p + 1)}
              style={{
                padding: '0.4rem 0.8rem',
                background: page >= pagination.totalPages ? 'rgba(255,255,255,0.04)' : '#1e293b',
                color: page >= pagination.totalPages ? '#64748b' : '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                cursor: page >= pagination.totalPages ? 'not-allowed' : 'pointer'
              }}
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* ── EDIT STUDENT MODAL ─────────────────────────────────────── */}
      {editingStudent && (
        <Modal
          title={`Edit Student Profile: ${editingStudent.name}`}
          onClose={() => setEditingStudent(null)}
          footer={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', width: '100%' }}>
              <button className="secondary-btn" onClick={() => setEditingStudent(null)}>Cancel</button>
              <button className="primary-btn" onClick={handleSaveEdit}>Save Changes</button>
            </div>
          }
        >
          <form onSubmit={handleSaveEdit}>
            <label>Student Name</label>
            <input
              className="onboard-input"
              value={editForm.name}
              onChange={(e) => setEditForm(f => ({ ...f, name: e.target.value }))}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.8rem', marginTop: '0.5rem' }}>
              <div>
                <label>College / University</label>
                <input
                  className="onboard-input"
                  value={editForm.college}
                  onChange={(e) => setEditForm(f => ({ ...f, college: e.target.value }))}
                />
              </div>
              <div>
                <label>Branch</label>
                <input
                  className="onboard-input"
                  value={editForm.branch}
                  onChange={(e) => setEditForm(f => ({ ...f, branch: e.target.value }))}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginTop: '0.5rem' }}>
              <div>
                <label>Academic Year</label>
                <select
                  className="onboard-input"
                  value={editForm.year}
                  onChange={(e) => setEditForm(f => ({ ...f, year: e.target.value }))}
                >
                  <option value="Year 1">Year 1</option>
                  <option value="Year 2">Year 2</option>
                  <option value="Year 3">Year 3</option>
                  <option value="Year 4">Year 4</option>
                  <option value="Postgraduate">Postgraduate</option>
                </select>
              </div>
              <div>
                <label>Account Status</label>
                <select
                  className="onboard-input"
                  value={editForm.status}
                  onChange={(e) => setEditForm(f => ({ ...f, status: e.target.value }))}
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <label style={{ display: 'block', marginTop: '0.5rem' }}>Skills (comma separated)</label>
            <input
              className="onboard-input"
              value={editForm.skills}
              onChange={(e) => setEditForm(f => ({ ...f, skills: e.target.value }))}
            />
          </form>
        </Modal>
      )}

      {/* ── SUSPEND/ACTIVATE CONFIRMATION DIALOG ────────────────────── */}
      {suspendingStudent && (
        <Modal
          title={suspendingStudent.status === 'active' ? 'Confirm Student Suspension' : 'Confirm Student Activation'}
          onClose={() => setSuspendingStudent(null)}
          footer={
            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', width: '100%' }}>
              <button className="secondary-btn" onClick={() => setSuspendingStudent(null)}>Cancel</button>
              <button
                className="primary-btn"
                style={{
                  background: suspendingStudent.status === 'active' ? '#ef4444' : '#10b981'
                }}
                onClick={() => handleToggleStatus(suspendingStudent)}
              >
                {suspendingStudent.status === 'active' ? 'Suspend Student Account' : 'Reactivate Student Account'}
              </button>
            </div>
          }
        >
          <p style={{ color: 'var(--text)', fontSize: '0.95rem' }}>
            {suspendingStudent.status === 'active' ? (
              <>
                Are you sure you want to suspend <strong>{suspendingStudent.name}</strong> ({suspendingStudent.email})?
                Suspended students cannot log into the student portal or access AI tools until reactivated.
              </>
            ) : (
              <>
                Are you sure you want to reactivate <strong>{suspendingStudent.name}</strong>?
                The student will immediately regain access to their dashboard and missions.
              </>
            )}
          </p>
        </Modal>
      )}
    </div>
  );
}
