import { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCountdown, getSlotStartMs, toLocalDateString } from '../../components/FocusShieldManager';
import { getStudyContent } from '../../data/studyContentLibrary';

function addMinutesToTime(timeStr, minsToAdd) {
  const [hh, mm] = String(timeStr || '19:00').split(':').map(Number);
  const total = ((hh || 0) * 60 + (mm || 0) + minsToAdd) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function formatTime12(timeStr) {
  const [hh, mm] = String(timeStr || '19:00').split(':').map(Number);
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${String(mm || 0).padStart(2, '0')} ${ampm}`;
}

function defaultStartTime() {
  const d = new Date(Date.now() + 5 * 60 * 1000);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function PrivacySchedulePage() {
  const {
    state,
    handleToggleSlotPrivacy,
    handleAddScheduleSlot,
    handleUpdateScheduleSlot,
    handleDeleteScheduleSlot,
  } = useApp();

  const schedule = state.privacySchedule || [];
  const focusShield = state.focusShieldState || { active: false, durationMins: 25, mutedCount: 0 };
  const userSubjects = state.selectedAreas || state.user?.focusTopics || [];
  const userTasks = state.tasks || [];
  const defaultSubject = userSubjects[0] || 'Focus Study';
  const defaultTaskTitle = userTasks[0]?.title || `Deep Focus: ${defaultSubject}`;
  const defaultNotes = userTasks.slice(0, 3).map(t => t.title).join('; ') || `Goal: ${state.mainGoal || state.user?.mainGoal || 'Complete scheduled study objective'}`;

  const [nowTick, setNowTick] = useState(Date.now());
  const [activeDayFilter, setActiveDayFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState(null);
  const [formError, setFormError] = useState('');
  const [joinedGroups, setJoinedGroups] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lifora_joined_study_blocks') || '[]');
    } catch (_) {
      return [];
    }
  });
  const [groupToast, setGroupToast] = useState('');
  const [viewingGroup, setViewingGroup] = useState(null);
  const [confirmLeaveSlot, setConfirmLeaveSlot] = useState(null);
  const [previewLessonSlot, setPreviewLessonSlot] = useState(null);

  const APPROVED_APPS = ['LIFORA Workspace', 'Calculator', 'Course Notes / Docs', 'Code Editor'];

  // New / Edit slot form (auto-filled from user's selected courses, goals & tasks)
  const [newSlotForm, setNewSlotForm] = useState(() => {
    const start = defaultStartTime();
    return {
      date: toLocalDateString(),
      startTime: start,
      endTime: addMinutesToTime(start, 25),
      durationMinutes: 25,
      subject: defaultSubject,
      title: defaultTaskTitle,
      groupName: `${defaultSubject} Study Group`,
      privacyLevel: 'private',
      dndEnabled: true,
      notes: defaultNotes
    };
  });

  const openAddBlockModal = () => {
    const subj = userSubjects[0] || 'Focus Study';
    const nextTask = userTasks.find(t => !t.completed && t.status !== 'completed') || userTasks[0];
    const start = defaultStartTime();
    setEditingSlotId(null);
    setFormError('');
    setNewSlotForm({
      date: toLocalDateString(),
      startTime: start,
      endTime: addMinutesToTime(start, 25),
      durationMinutes: 25,
      subject: subj,
      title: nextTask?.title || `${subj} Study Session`,
      groupName: `${subj} Study Group`,
      privacyLevel: 'private',
      dndEnabled: true,
      notes: userTasks.slice(0, 3).map(t => `• ${t.title}`).join(' ') || `Goal: ${state.mainGoal || 'Focused progress'}`
    });
    setShowAddModal(true);
  };

  const openEditBlockModal = (slot) => {
    const start = slot.startTime || defaultStartTime();
    const mins = Number(slot.durationMinutes || 25);
    setEditingSlotId(slot.id);
    setFormError('');
    setNewSlotForm({
      date: slot.date || toLocalDateString(),
      startTime: start,
      endTime: slot.endTime || addMinutesToTime(start, mins),
      durationMinutes: mins,
      subject: slot.subject || defaultSubject,
      title: slot.title || defaultTaskTitle,
      groupName: slot.groupName || `${slot.subject || defaultSubject} Study Group`,
      privacyLevel: slot.privacyLevel || 'private',
      dndEnabled: slot.dndEnabled !== false,
      notes: slot.notes || ''
    });
    setShowAddModal(true);
  };

  const getGroupDisplayName = (slot) => slot.groupName || `${slot.subject} Study Group`;

  const getGroupMembers = (slot) => {
    const base = Array.isArray(slot.members) ? slot.members : [];
    const userName = state.user?.name || state.user?.email || 'You';
    if (joinedGroups.includes(slot.id)) {
      return base.includes(userName) ? base : [userName, ...base];
    }
    return base;
  };

  const joinGroup = (slot) => {
    const groupTitle = getGroupDisplayName(slot);
    setJoinedGroups(prev => {
      if (prev.includes(slot.id)) return prev;
      const next = [...prev, slot.id];
      try {
        localStorage.setItem('lifora_joined_study_blocks', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
    setGroupToast(`You joined "${groupTitle}" (${slot.day} · ${slot.timeSlot}).`);
    setTimeout(() => setGroupToast(''), 4500);
  };

  const confirmLeaveGroup = (slot) => {
    const groupTitle = getGroupDisplayName(slot);
    setJoinedGroups(prev => {
      const next = prev.filter(id => id !== slot.id);
      try {
        localStorage.setItem('lifora_joined_study_blocks', JSON.stringify(next));
      } catch (_) {}
      return next;
    });
    setConfirmLeaveSlot(null);
    if (viewingGroup?.id === slot.id) setViewingGroup(null);
    setGroupToast(`You left "${groupTitle}".`);
    setTimeout(() => setGroupToast(''), 3500);
  };

  const joinedGroupSlots = schedule.filter(s => s.privacyLevel === 'group' && joinedGroups.includes(s.id));

  // Live 1-second tick for countdown to next scheduled Focus Shield session
  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const nextUpcomingSlot = useMemo(() => {
    return schedule
      .map(s => ({ slot: s, startMs: getSlotStartMs(s) }))
      .filter(item => item.startMs && item.startMs > nowTick && !item.slot.shieldCompletedAt)
      .sort((a, b) => a.startMs - b.startMs)[0] || null;
  }, [schedule, nowTick]);

  const handleCreateSlot = (e) => {
    e.preventDefault();
    setFormError('');
    const startDt = new Date(`${newSlotForm.date}T${newSlotForm.startTime}:00`);
    const endDt = new Date(`${newSlotForm.date}T${newSlotForm.endTime}:00`);
    if (Number.isNaN(startDt.getTime()) || Number.isNaN(endDt.getTime())) {
      setFormError('Please select a valid study date, start time, and end time.');
      return;
    }
    const diffMins = Math.round((endDt.getTime() - startDt.getTime()) / 60000);
    if (diffMins <= 0) {
      setFormError('End time must be after start time.');
      return;
    }

    const todayStr = toLocalDateString();
    const tomorrowStr = toLocalDateString(new Date(Date.now() + 86400000));
    const dayLabel = newSlotForm.date === todayStr ? 'Today' : newSlotForm.date === tomorrowStr ? 'Tomorrow' : newSlotForm.date;
    const slotPayload = {
      ...newSlotForm,
      day: dayLabel,
      timeSlot: `${formatTime12(newSlotForm.startTime)} - ${formatTime12(newSlotForm.endTime)}`,
      durationMinutes: diffMins,
      startTimestamp: startDt.getTime(),
      endTimestamp: endDt.getTime(),
      shieldActivatedAt: null,
      shieldCompletedAt: null,
    };

    if (editingSlotId) {
      if (handleUpdateScheduleSlot) {
        handleUpdateScheduleSlot(editingSlotId, slotPayload);
      }
      setGroupToast(`Rescheduled "${slotPayload.title}" for ${dayLabel} (${slotPayload.timeSlot}).`);
    } else {
      handleAddScheduleSlot(slotPayload);
      setGroupToast(`Scheduled "${slotPayload.title}" for ${dayLabel} (${slotPayload.timeSlot}). Focus Shield will activate automatically at start time.`);
    }
    setTimeout(() => setGroupToast(''), 5000);
    setShowAddModal(false);
    setEditingSlotId(null);
  };

  const filteredSlots = activeDayFilter === 'All'
    ? schedule
    : schedule.filter(s => s.day.toLowerCase() === activeDayFilter.toLowerCase());

  const totalSlots = schedule.length;
  const privateSlots = schedule.filter(s => s.privacyLevel === 'private').length;
  const privatePercentage = totalSlots ? Math.round((privateSlots / totalSlots) * 100) : 0;

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="page-content" style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* ── HEADER BANNER ─────────────────────────────────────────── */}
      <div className="v-hero-banner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.4rem' }}>
            <span className="v-live-badge" style={{ background: '#6366F1' }}>
              🛡️ FOCUS GUARD &amp; PRIVACY
            </span>
            <span style={{ fontSize: '0.8rem', color: '#38BDF8', fontWeight: 700 }}>
              INCOGNITO STUDY TIMETABLE
            </span>
          </div>
          <h1 className="v-hero-greeting" style={{ margin: 0 }}>
            Privacy Schedule &amp; Focus Shield
          </h1>
          <p className="v-hero-sub" style={{ marginTop: '0.4rem' }}>
            Protect your study hours from peer distractions. Mark your learning blocks as <strong>Private (Incognito)</strong> to hide sensitive revision from public leaderboards, or activate <strong>Focus Shield</strong> to auto-silence alerts.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', alignItems: 'flex-start' }}>
          <button
            onClick={openAddBlockModal}
            style={{
              background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              color: '#ffffff',
              border: 'none',
              padding: '0.85rem 1.6rem',
              borderRadius: '16px',
              fontWeight: 800,
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 20px rgba(99, 102, 241, 0.35)'
            }}
          >
            🛡️ Activate Focus Shield
          </button>
          <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
            {nextUpcomingSlot
              ? `Next session "${nextUpcomingSlot.slot.title}" starts in ${formatCountdown((nextUpcomingSlot.startMs - nowTick) / 1000)}`
              : 'Schedule a study block — Focus Shield activates automatically at start time'}
          </div>
        </div>
      </div>

      {/* ── UPCOMING FOCUS SHIELD COUNTDOWN BANNER ──────────────────── */}
      {nextUpcomingSlot && (
        <div style={{
          padding: '0.95rem 1.3rem',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)',
          border: '1px solid #A5B4FC',
          color: '#1E1B4B',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.8rem'
        }}>
          <div>
            <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#4338CA', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              ⏰ SCHEDULED FOCUS SHIELD COUNTDOWN
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: '0.15rem' }}>
              {nextUpcomingSlot.slot.subject}: {nextUpcomingSlot.slot.title} ({nextUpcomingSlot.slot.day} · {nextUpcomingSlot.slot.timeSlot})
            </div>
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: '1.45rem', fontWeight: 800, color: '#4338CA' }}>
            Starts in {formatCountdown((nextUpcomingSlot.startMs - nowTick) / 1000)}
          </div>
        </div>
      )}

      {/* ── PRIVACY METRICS OVERVIEW ─────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div className="v-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(239, 68, 68, 0.12)', color: '#DC2626', display: 'grid', placeItems: 'center', fontSize: '1.4rem' }}>
            🔒
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>PRIVATE BLOCKS</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A' }}>{privateSlots} Slots</div>
            <div style={{ fontSize: '0.72rem', color: '#DC2626', fontWeight: 600 }}>{privatePercentage}% of your schedule</div>
          </div>
        </div>

        <div className="v-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.12)', color: '#6366F1', display: 'grid', placeItems: 'center', fontSize: '1.4rem' }}>
            👥
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>COHORT / GROUP BLOCKS</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A' }}>
              {schedule.filter(s => s.privacyLevel === 'group').length} Slots
            </div>
            <div style={{ fontSize: '0.72rem', color: '#6366F1', fontWeight: 600 }}>Shared with study group only</div>
          </div>
        </div>

        <div className="v-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.12)', color: '#059669', display: 'grid', placeItems: 'center', fontSize: '1.4rem' }}>
            🌐
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>PUBLIC STUDY BLOCKS</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A' }}>
              {schedule.filter(s => s.privacyLevel === 'public').length} Slots
            </div>
            <div style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 600 }}>Visible on campus activity feed</div>
          </div>
        </div>

        <div className="v-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(245, 158, 11, 0.12)', color: '#D97706', display: 'grid', placeItems: 'center', fontSize: '1.4rem' }}>
            🔕
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>SHIELDED BREACHES</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A' }}>
              {focusShield.mutedCount || 0} Alerts
            </div>
            <div style={{ fontSize: '0.72rem', color: '#D97706', fontWeight: 600 }}>Distractions suppressed</div>
          </div>
        </div>
      </div>

      {/* ── TIMETABLE CONTROLS ───────────────────────────────────────── */}
      {groupToast && (
        <div role="status" style={{
          padding: '0.85rem 1.2rem',
          borderRadius: '14px',
          background: '#EEF3EE',
          border: '1px solid #A5BFA7',
          color: '#3D5242',
          fontWeight: 700,
          fontSize: '0.9rem'
        }}>
          ✓ {groupToast}
        </div>
      )}

      {/* ── MY JOINED GROUPS SECTION ─────────────────────────────────── */}
      <section className="v-card" style={{ padding: '1.4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.9rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#6366F1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              STUDY GROUPS
            </div>
            <h3 style={{ margin: '0.15rem 0 0', fontSize: '1.2rem', color: '#0F172A' }}>
              My Joined Groups ({joinedGroupSlots.length})
            </h3>
          </div>
          <span style={{ fontSize: '0.82rem', color: '#64748B' }}>
            Access your joined study groups anytime here
          </span>
        </div>

        {joinedGroupSlots.length === 0 ? (
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
            You have not joined any study groups yet. Click <strong>Join Group</strong> on any group study block below or create one with <strong>+ Add Study Block</strong>.
          </p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '0.9rem' }}>
            {joinedGroupSlots.map(slot => {
              const members = getGroupMembers(slot);
              const gName = getGroupDisplayName(slot);
              return (
                <article key={`joined-${slot.id}`} style={{
                  background: '#F8FAFC',
                  border: '1px solid #CBD5E1',
                  borderRadius: '14px',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <strong style={{ color: '#0F172A', fontSize: '1rem' }}>{gName}</strong>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, background: '#EDE9FE', color: '#5B21B6', padding: '2px 8px', borderRadius: '999px', whiteSpace: 'nowrap' }}>
                      {members.length} {members.length === 1 ? 'member' : 'members'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#334155' }}>
                    <strong>Subject:</strong> {slot.subject}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: '#334155' }}>
                    <strong>Topic:</strong> {slot.title}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#64748B' }}>
                    <strong>Date &amp; Time:</strong> {slot.day} · {slot.timeSlot}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.45rem' }}>
                    <button
                      type="button"
                      onClick={() => setViewingGroup(slot)}
                      style={{
                        flex: 1,
                        background: '#5F7C66',
                        color: '#FFFFFF',
                        border: 'none',
                        padding: '0.48rem 0.75rem',
                        borderRadius: '10px',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      View Group
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmLeaveSlot(slot)}
                      style={{
                        background: '#FEE2E2',
                        color: '#B91C1C',
                        border: 'none',
                        padding: '0.48rem 0.75rem',
                        borderRadius: '10px',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      Leave Group
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['All', 'Today', 'Tomorrow'].map(day => (
            <button
              key={day}
              onClick={() => setActiveDayFilter(day)}
              style={{
                background: activeDayFilter === day ? '#FF5B35' : '#ffffff',
                color: activeDayFilter === day ? '#ffffff' : '#334155',
                border: activeDayFilter === day ? '1px solid #FF5B35' : '1px solid #CBD5E1',
                padding: '0.45rem 1rem',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              {day}
            </button>
          ))}
        </div>

        <button
          onClick={openAddBlockModal}
          className="v-btn-primary"
        >
          + Add Study Block
        </button>
      </div>

      {/* ── SCHEDULE SLOTS LIST ──────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredSlots.map(slot => {
          const isPrivate = slot.privacyLevel === 'private';
          const isGroup = slot.privacyLevel === 'group';
          return (
            <div
              key={slot.id}
              className="v-card"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.3rem 1.6rem',
                borderLeft: isPrivate ? '4px solid #EF4444' : isGroup ? '4px solid #8B5CF6' : '4px solid #10B981',
                gap: '1rem',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', flex: 1, minWidth: '280px' }}>
                <div style={{
                  background: '#F1F5F9',
                  borderRadius: '12px',
                  padding: '0.6rem 0.9rem',
                  textAlign: 'center',
                  minWidth: '130px'
                }}>
                  <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase' }}>
                    {slot.day}
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0F172A' }}>
                    {slot.timeSlot}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
                    <span style={{ fontSize: '0.78rem', color: '#FF5B35', fontWeight: 700 }}>
                      {slot.subject}
                    </span>
                    <span className={`privacy-badge ${slot.privacyLevel}`}>
                      {isPrivate ? '🔒 Private (Incognito)' : isGroup ? '👥 Study Group' : '🌐 Public / Campus'}
                    </span>
                    {slot.dndEnabled && (
                      <span style={{ fontSize: '0.72rem', background: '#FEE2E2', color: '#991B1B', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>
                        🔕 DND Muted
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPreviewLessonSlot(slot)}
                    title="Click to open full study content"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      margin: 0,
                      textAlign: 'left',
                      fontSize: '1.05rem',
                      color: '#0F172A',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                      textDecorationColor: 'rgba(95, 124, 102, 0.45)',
                      textUnderlineOffset: '3px',
                    }}
                  >
                    {slot.title}
                  </button>
                  <p style={{ margin: '0.2rem 0 0', color: '#64748B', fontSize: '0.82rem' }}>
                    {slot.notes}
                  </p>
                </div>
              </div>

              {/* ACTION TOGGLES */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setPreviewLessonSlot(slot)}
                  style={{
                    background: '#EEF3EE',
                    color: '#3D5242',
                    border: '1px solid #C8D9C9',
                    padding: '0.5rem 0.85rem',
                    borderRadius: '10px',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                >
                  📖 Study Content
                </button>
                {isGroup && (
                  <>
                    <button
                      type="button"
                      onClick={() => setViewingGroup(slot)}
                      style={{
                        background: '#F1F5F9',
                        color: '#0F172A',
                        border: '1px solid #CBD5E1',
                        padding: '0.5rem 0.85rem',
                        borderRadius: '10px',
                        fontWeight: 700,
                        fontSize: '0.78rem',
                        cursor: 'pointer'
                      }}
                    >
                      View Group
                    </button>
                    {joinedGroups.includes(slot.id) ? (
                      <button
                        type="button"
                        onClick={() => setConfirmLeaveSlot(slot)}
                        style={{
                          background: '#FEE2E2',
                          color: '#B91C1C',
                          border: 'none',
                          padding: '0.5rem 0.9rem',
                          borderRadius: '10px',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          cursor: 'pointer'
                        }}
                      >
                        Leave Group
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => joinGroup(slot)}
                        style={{
                          background: '#6366F1',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '0.5rem 0.9rem',
                          borderRadius: '10px',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          cursor: 'pointer'
                        }}
                      >
                        Join Group
                      </button>
                    )}
                  </>
                )}
                <button
                  type="button"
                  onClick={() => openEditBlockModal(slot)}
                  style={{
                    background: '#F1F5F9',
                    color: '#0F172A',
                    border: '1px solid #CBD5E1',
                    padding: '0.5rem 0.85rem',
                    borderRadius: '10px',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                  title="Edit or reschedule study block"
                >
                  ✏️ Reschedule
                </button>

                <button
                  onClick={() => handleToggleSlotPrivacy(slot.id, isPrivate ? 'public' : 'private')}
                  style={{
                    background: isPrivate ? '#FEE2E2' : '#F1F5F9',
                    color: isPrivate ? '#DC2626' : '#334155',
                    border: '1px solid rgba(0,0,0,0.08)',
                    padding: '0.5rem 0.9rem',
                    borderRadius: '10px',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer'
                  }}
                  title="Click to toggle privacy"
                >
                  {isPrivate ? 'Make Public 🌐' : 'Make Private 🔒'}
                </button>

                <button
                  onClick={() => handleDeleteScheduleSlot(slot.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    padding: '0.4rem'
                  }}
                  title="Delete slot"
                >
                  🗑️
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── ADD STUDY BLOCK MODAL ───────────────────────────────────── */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(11, 19, 43, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 99999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.5rem'
        }}>
          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            width: '100%',
            maxWidth: '560px',
            padding: '2rem',
            boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
            border: '1.5px solid rgba(255, 91, 53, 0.3)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
                {editingSlotId ? 'Edit / Reschedule Study Block' : 'Add Study Block (Focus Shield)'}
              </h3>
              <button
                onClick={() => { setShowAddModal(false); setEditingSlotId(null); }}
                style={{ background: '#F1F5F9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontWeight: 700 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSlot} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.6rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                    STUDY DATE
                  </label>
                  <input
                    type="date"
                    value={newSlotForm.date}
                    onChange={e => setNewSlotForm({ ...newSlotForm, date: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                    START TIME
                  </label>
                  <input
                    type="time"
                    value={newSlotForm.startTime}
                    onChange={e => {
                      const nextStart = e.target.value;
                      setNewSlotForm({
                        ...newSlotForm,
                        startTime: nextStart,
                        endTime: addMinutesToTime(nextStart, newSlotForm.durationMinutes || 25)
                      });
                    }}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                    END TIME
                  </label>
                  <input
                    type="time"
                    value={newSlotForm.endTime}
                    onChange={e => setNewSlotForm({ ...newSlotForm, endTime: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                    DURATION
                  </label>
                  <select
                    value={newSlotForm.durationMinutes}
                    onChange={e => {
                      const mins = Number(e.target.value);
                      setNewSlotForm({
                        ...newSlotForm,
                        durationMinutes: mins,
                        endTime: addMinutesToTime(newSlotForm.startTime, mins)
                      });
                    }}
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  >
                    {[15, 25, 45, 60, 90, 120].map(m => (
                      <option key={m} value={m}>{m} min</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
                  SUBJECT / COURSE &amp; STUDY TASK
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '0.6rem' }}>
                  <input
                    type="text"
                    list="lifora-courses-list"
                    value={newSlotForm.subject}
                    onChange={e => setNewSlotForm({ ...newSlotForm, subject: e.target.value })}
                    placeholder="Subject or course"
                    style={{ padding: '0.65rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                    required
                  />
                  <datalist id="lifora-courses-list">
                    {userSubjects.map(s => <option key={s} value={s} />)}
                  </datalist>
                  <input
                    type="text"
                    list="lifora-tasks-list"
                    value={newSlotForm.title}
                    onChange={e => setNewSlotForm({ ...newSlotForm, title: e.target.value })}
                    placeholder="Study task..."
                    style={{ padding: '0.65rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                    required
                  />
                  <datalist id="lifora-tasks-list">
                    {userTasks.map(t => <option key={t.id} value={t.title} />)}
                  </datalist>
                </div>
              </div>

              {formError && (
                <div style={{ padding: '0.65rem 0.9rem', borderRadius: '10px', background: '#FEE2E2', color: '#B91C1C', fontSize: '0.84rem', fontWeight: 600 }}>
                  {formError}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
                  PRIVACY VISIBILITY LEVEL
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                  {[
                    { key: 'private', label: '🔒 Private', desc: 'Incognito / Only me' },
                    { key: 'group', label: '👥 Group', desc: 'Study cohort only' },
                    { key: 'public', label: '🌐 Public', desc: 'Campus stream' }
                  ].map(p => (
                    <div
                      key={p.key}
                      onClick={() => setNewSlotForm({ ...newSlotForm, privacyLevel: p.key })}
                      style={{
                        padding: '0.7rem 0.5rem',
                        textAlign: 'center',
                        borderRadius: '12px',
                        border: newSlotForm.privacyLevel === p.key ? '2px solid #FF5B35' : '1px solid #E2E8F0',
                        background: newSlotForm.privacyLevel === p.key ? '#FFF2EE' : '#F8FAFC',
                        cursor: 'pointer'
                      }}
                    >
                      <strong style={{ fontSize: '0.82rem', color: newSlotForm.privacyLevel === p.key ? '#FF5B35' : '#1E293B' }}>
                        {p.label}
                      </strong>
                      <div style={{ fontSize: '0.7rem', color: '#64748B' }}>{p.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {newSlotForm.privacyLevel === 'group' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
                    GROUP NAME
                  </label>
                  <input
                    type="text"
                    value={newSlotForm.groupName || ''}
                    onChange={e => setNewSlotForm({ ...newSlotForm, groupName: e.target.value })}
                    placeholder="e.g. Full Stack Study Cohort"
                    style={{ width: '100%', padding: '0.65rem', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '0.88rem' }}
                  />
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <input
                  type="checkbox"
                  id="dndCheck"
                  checked={newSlotForm.dndEnabled}
                  onChange={e => setNewSlotForm({ ...newSlotForm, dndEnabled: e.target.checked })}
                />
                <label htmlFor="dndCheck" style={{ fontSize: '0.85rem', color: '#334155', fontWeight: 600 }}>
                  Enable Do-Not-Disturb (DND) during this study session
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '0.8rem' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{ background: '#F1F5F9', border: 'none', padding: '0.65rem 1.2rem', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="v-btn-primary"
                >
                  {editingSlotId ? 'Update Study Block 📅' : 'Save Study Block 📅'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── VIEW GROUP DETAILS MODAL ─────────────────────────────────── */}
      {viewingGroup && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(11, 19, 43, 0.8)', backdropFilter: 'blur(6px)',
          zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
        }}>
          <div style={{ background: '#FFFFFF', borderRadius: '22px', width: '100%', maxWidth: '480px', padding: '1.8rem', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0F172A' }}>{getGroupDisplayName(viewingGroup)}</h3>
              <button type="button" onClick={() => setViewingGroup(null)} style={{ background: '#F1F5F9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
            </div>
            <div style={{ display: 'grid', gap: '0.55rem', fontSize: '0.9rem', color: '#334155', marginBottom: '1.25rem' }}>
              <div><strong>Subject:</strong> {viewingGroup.subject}</div>
              <div><strong>Topic:</strong> {viewingGroup.title}</div>
              <div><strong>Date &amp; Time:</strong> {viewingGroup.day} · {viewingGroup.timeSlot}</div>
              <div><strong>Notes:</strong> {viewingGroup.notes || 'None'}</div>
              <div>
                <strong>Members ({getGroupMembers(viewingGroup).length}):</strong>{' '}
                {getGroupMembers(viewingGroup).length ? getGroupMembers(viewingGroup).join(', ') : 'No members joined yet'}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              {joinedGroups.includes(viewingGroup.id) ? (
                <button type="button" onClick={() => setConfirmLeaveSlot(viewingGroup)} style={{ background: '#FEE2E2', color: '#B91C1C', border: 'none', padding: '0.6rem 1rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>
                  Leave Group
                </button>
              ) : (
                <button type="button" onClick={() => joinGroup(viewingGroup)} style={{ background: '#6366F1', color: '#FFFFFF', border: 'none', padding: '0.6rem 1rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>
                  Join Group
                </button>
              )}
              <button type="button" onClick={() => setViewingGroup(null)} style={{ background: '#F1F5F9', color: '#0F172A', border: 'none', padding: '0.6rem 1rem', borderRadius: '10px', fontWeight: 600, cursor: 'pointer' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── LEAVE GROUP CONFIRMATION MODAL ───────────────────────────── */}
      {confirmLeaveSlot && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(11, 19, 43, 0.8)', backdropFilter: 'blur(6px)',
          zIndex: 100000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem'
        }}>
          <div style={{ background: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '420px', padding: '1.6rem', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}>
            <h3 style={{ margin: '0 0 0.5rem', color: '#0F172A' }}>Leave Study Group?</h3>
            <p style={{ margin: '0 0 1.2rem', color: '#475569', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Are you sure you want to leave <strong>{getGroupDisplayName(confirmLeaveSlot)}</strong> ({confirmLeaveSlot.day} · {confirmLeaveSlot.timeSlot})?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" onClick={() => setConfirmLeaveSlot(null)} style={{ background: '#F1F5F9', color: '#0F172A', border: 'none', padding: '0.55rem 1rem', borderRadius: '10px', fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="button" onClick={() => confirmLeaveGroup(confirmLeaveSlot)} style={{ background: '#DC2626', color: '#FFFFFF', border: 'none', padding: '0.55rem 1rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>
                Confirm Leave
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ── STUDY TOPIC FULL CONTENT PREVIEW MODAL ───────────────────── */}
      {previewLessonSlot && (() => {
        const lesson = getStudyContent(previewLessonSlot.subject, previewLessonSlot.title);
        return (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.82)', backdropFilter: 'blur(6px)',
            zIndex: 100001, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
          }}>
            <div style={{
              background: '#FFFFFF', color: '#0F172A', borderRadius: '22px', width: '100%', maxWidth: '780px',
              maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.4)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', padding: '1.25rem 1.5rem', borderBottom: '1px solid #E2E8F0' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#4C6652', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    {lesson.subjectLabel} · {previewLessonSlot.day} ({previewLessonSlot.timeSlot})
                  </div>
                  <h3 style={{ margin: '0.2rem 0 0', fontSize: '1.3rem', color: '#0F172A' }}>{lesson.heading}</h3>
                </div>
                <button type="button" onClick={() => setPreviewLessonSlot(null)} style={{ background: '#F1F5F9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontWeight: 700, color: '#0F172A', flexShrink: 0 }}>✕</button>
              </div>
              <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', display: 'grid', gap: '1rem', textAlign: 'left' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#4C6652', textTransform: 'uppercase', marginBottom: '0.3rem' }}>📖 Explanation</div>
                  <p style={{ margin: 0, color: '#334155', fontSize: '0.92rem', lineHeight: 1.6 }}>{lesson.summary}</p>
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#4338CA', textTransform: 'uppercase', marginBottom: '0.3rem' }}>✅ Key Points</div>
                  <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#334155', fontSize: '0.9rem', lineHeight: 1.65 }}>
                    {lesson.keyPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                  </ul>
                </div>
                {lesson.diagram && (
                  <div style={{ background: '#0F172A', color: '#E0F2FE', borderRadius: '14px', padding: '0.9rem 1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#67E8F9', textTransform: 'uppercase', marginBottom: '0.35rem' }}>🗺️ Diagram</div>
                    <pre style={{ margin: 0, fontSize: '0.8rem', fontFamily: 'monospace', overflowX: 'auto' }}>{lesson.diagram}</pre>
                  </div>
                )}
                {lesson.code && (
                  <div style={{ background: '#0B1120', color: '#F1F5F9', borderRadius: '14px', padding: '0.9rem 1.1rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#86EFAC', textTransform: 'uppercase', marginBottom: '0.35rem' }}>💻 {lesson.codeLabel || 'Code Example'}</div>
                    <pre style={{ margin: 0, fontSize: '0.8rem', fontFamily: 'monospace', overflowX: 'auto' }}><code>{lesson.code}</code></pre>
                  </div>
                )}
                <div style={{ background: '#EEF3EE', border: '1px solid #C8D9C9', borderRadius: '14px', padding: '0.9rem 1.1rem' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#3D5242', textTransform: 'uppercase', marginBottom: '0.25rem' }}>💡 Practical Example</div>
                  <p style={{ margin: 0, color: '#1F2621', fontSize: '0.88rem', lineHeight: 1.55 }}>{lesson.example}</p>
                </div>
              </div>
              <div style={{ padding: '0.85rem 1.5rem', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setPreviewLessonSlot(null)} style={{ background: '#4C6652', color: '#FFFFFF', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '10px', fontWeight: 700, cursor: 'pointer' }}>Close</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
