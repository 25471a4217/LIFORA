import { useState } from 'react';
import { useApp } from '../../context/AppContext';

export default function DailyChallengesPage() {
  const { state, handleCompleteDailyChallenge } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeChallengeModal, setActiveChallengeModal] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null); // { isCorrect: bool, text: string }

  const challenges = state.dailyChallenges || [];
  const studentId = state.user?.id || 'usr-student-1';
  const streak = state.user?.streak || 14;
  const coins = state.user?.coins || 380;
  const xp = state.user?.xp || 3450;

  const completedCount = challenges.filter(c => c.isCompleted || (c.completedBy || []).includes(studentId)).length;
  const totalCount = challenges.length;
  const progressPercent = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredChallenges = activeCategory === 'All'
    ? challenges
    : challenges.filter(c => c.category.toLowerCase().includes(activeCategory.toLowerCase()));

  const handleOpenSolve = (challenge) => {
    setActiveChallengeModal(challenge);
    setSelectedOption(null);
    setFeedback(null);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || !activeChallengeModal) return;
    const isCorrect = selectedOption === activeChallengeModal.correctIndex;

    if (isCorrect) {
      setFeedback({
        isCorrect: true,
        text: `🎉 Correct! ${activeChallengeModal.explanation} (+${activeChallengeModal.xp} XP, +${activeChallengeModal.coins} Coins)`
      });
      handleCompleteDailyChallenge(activeChallengeModal.id, true);
    } else {
      setFeedback({
        isCorrect: false,
        text: `❌ Not quite! Correct answer is option ${String.fromCharCode(65 + activeChallengeModal.correctIndex)}: "${activeChallengeModal.options[activeChallengeModal.correctIndex]}". ${activeChallengeModal.explanation}`
      });
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* ── HEADER BANNER ─────────────────────────────────────────── */}
      <div className="v-hero-banner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.4rem' }}>
            <span className="v-live-badge">
              <span className="v-live-dot" /> TODAY'S ARENA
            </span>
            <span style={{ fontSize: '0.8rem', color: '#FFB703', fontWeight: 700 }}>
              RESETS AT MIDNIGHT
            </span>
          </div>
          <h1 className="v-hero-greeting" style={{ margin: 0 }}>
            Daily Learning Challenges ⚡
          </h1>
          <p className="v-hero-sub" style={{ marginTop: '0.4rem' }}>
            Sharpen your core coding, physics, math, and deep work skills every day. Complete daily challenges to multiply your streak and earn Lifora Coins!
          </p>
        </div>

        <div className="v-stat-chips">
          <div className="v-chip streak">
            🔥 <strong>{streak} Day Streak</strong>
          </div>
          <div className="v-chip coins">
            🪙 <strong>{coins.toLocaleString()} Coins</strong>
          </div>
          <div className="v-chip">
            ⚡ <strong>{xp.toLocaleString()} XP</strong>
          </div>
        </div>
      </div>

      {/* ── 7-DAY STREAK PROGRESSION CALENDAR ───────────────────────── */}
      <div className="v-card" style={{ padding: '1.5rem 1.8rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
              Weekly Streak Milestones
            </h3>
            <p style={{ margin: '0.2rem 0 0', color: '#64748B', fontSize: '0.85rem' }}>
              Maintain consistency across all 7 days to unlock the 500 Coin Jackpot on Day 7!
            </p>
          </div>
          <div style={{
            background: 'rgba(255, 91, 53, 0.1)',
            color: '#FF5B35',
            fontWeight: 800,
            fontSize: '0.82rem',
            padding: '6px 14px',
            borderRadius: '999px'
          }}>
            {completedCount}/{totalCount} Challenges Completed Today ({progressPercent}%)
          </div>
        </div>

        {/* 7 DAYS CHIP MATRIX */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.8rem' }}>
          {[
            { day: 'Mon', label: 'Day 1', reward: '+30 Coins', done: true },
            { day: 'Tue', label: 'Day 2', reward: '+40 Coins', done: true },
            { day: 'Wed', label: 'Day 3', reward: '+50 Coins', done: true },
            { day: 'Thu', label: 'Day 4', reward: '+60 Coins', done: true },
            { day: 'Fri', label: 'Day 5', reward: '+80 Coins', done: true },
            { day: 'Sat', label: 'Day 6', reward: '+100 Coins', done: false, current: true },
            { day: 'Sun', label: 'Day 7', reward: '🏆 500 Coins', jackpot: true, done: false }
          ].map((d, i) => (
            <div
              key={i}
              style={{
                borderRadius: '16px',
                padding: '1rem',
                textAlign: 'center',
                border: d.current
                  ? '2px solid #FF5B35'
                  : d.jackpot
                    ? '1.5px solid #FFB703'
                    : '1px solid #E2E8F0',
                background: d.done
                  ? 'linear-gradient(135deg, #F0FDF4, #DCFCE7)'
                  : d.current
                    ? 'linear-gradient(135deg, #FFF2EE, #FFE4D9)'
                    : d.jackpot
                      ? 'linear-gradient(135deg, #FFFBEB, #FEF3C7)'
                      : '#F8FAFC'
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                {d.day}
              </div>
              <div style={{ fontSize: '1.4rem', margin: '0.3rem 0' }}>
                {d.done ? '✅' : d.current ? '🔥' : d.jackpot ? '🎁' : '🔒'}
              </div>
              <strong style={{ fontSize: '0.85rem', color: '#1E293B', display: 'block' }}>
                {d.label}
              </strong>
              <div style={{ fontSize: '0.72rem', color: d.jackpot ? '#B45309' : '#059669', fontWeight: 700, marginTop: '2px' }}>
                {d.reward}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── FILTER CHIPS ────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {['All', 'DSA & Coding', 'Physics & Engineering', 'Focus & Discipline', 'AI & Mathematics', 'System Design'].map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{
              background: activeCategory === cat ? '#FF5B35' : '#ffffff',
              color: activeCategory === cat ? '#ffffff' : '#334155',
              border: activeCategory === cat ? '1px solid #FF5B35' : '1px solid #CBD5E1',
              borderRadius: '999px',
              padding: '0.45rem 1.1rem',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              boxShadow: activeCategory === cat ? '0 4px 12px rgba(255, 91, 53, 0.25)' : 'none'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ── CHALLENGES LIST ─────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredChallenges.map(ch => {
          const isDone = ch.isCompleted || (ch.completedBy || []).includes(studentId);
          return (
            <div
              key={ch.id}
              className={`challenge-item${isDone ? ' completed' : ''}`}
              style={{
                boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
                padding: '1.3rem 1.5rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', flex: 1 }}>
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '16px',
                  background: isDone ? '#DCFCE7' : '#FFF2EE',
                  color: isDone ? '#166534' : '#FF5B35',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '1.6rem',
                  flexShrink: 0
                }}>
                  {ch.icon}
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.2rem' }}>
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: ch.difficulty === 'Easy' ? '#059669' : ch.difficulty === 'Medium' ? '#D97706' : '#DC2626',
                      background: ch.difficulty === 'Easy' ? '#ECFDF5' : ch.difficulty === 'Medium' ? '#FEF3C7' : '#FEF2F2',
                      padding: '2px 8px',
                      borderRadius: '6px'
                    }}>
                      {ch.difficulty}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                      {ch.category}
                    </span>
                    {isDone && (
                      <span style={{ fontSize: '0.72rem', color: '#166534', fontWeight: 800, background: '#DCFCE7', padding: '2px 8px', borderRadius: '6px' }}>
                        ✓ SOLVED
                      </span>
                    )}
                  </div>

                  <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#0F172A', fontWeight: 700 }}>
                    {ch.title}
                  </h3>
                  <p style={{ margin: '0.3rem 0 0', color: '#475569', fontSize: '0.85rem', maxWidth: '640px' }}>
                    {ch.question}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#FF5B35' }}>
                    +{ch.xp} XP
                  </div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#D97706' }}>
                    +{ch.coins} Coins 🪙
                  </div>
                </div>

                <button
                  onClick={() => handleOpenSolve(ch)}
                  style={{
                    background: isDone ? '#F1F5F9' : 'linear-gradient(135deg, #FF5B35, #FF7E40)',
                    color: isDone ? '#475569' : '#ffffff',
                    border: 'none',
                    padding: '0.65rem 1.3rem',
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    boxShadow: isDone ? 'none' : '0 4px 14px rgba(255, 91, 53, 0.3)'
                  }}
                >
                  {isDone ? 'Review Solution' : 'Solve Now 🚀'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── INTERACTIVE SOLVE MODAL ─────────────────────────────────── */}
      {activeChallengeModal && (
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
            maxWidth: '680px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
            border: '1.5px solid rgba(255, 91, 53, 0.3)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.2rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#FF5B35', fontWeight: 800, textTransform: 'uppercase' }}>
                  {activeChallengeModal.category} · {activeChallengeModal.difficulty}
                </span>
                <h2 style={{ margin: '0.2rem 0 0', fontSize: '1.35rem', color: '#0F172A', fontWeight: 800 }}>
                  {activeChallengeModal.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveChallengeModal(null)}
                style={{ background: '#F1F5F9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', fontWeight: 700 }}
              >
                ✕
              </button>
            </div>

            <p style={{ color: '#334155', fontSize: '0.95rem', lineHeight: '1.5', margin: '0 0 1rem' }}>
              {activeChallengeModal.question}
            </p>

            {/* CODE SNIPPET (IF ANY) */}
            {activeChallengeModal.codeSnippet && (
              <pre style={{
                background: '#0F172A',
                color: '#38BDF8',
                padding: '1rem',
                borderRadius: '12px',
                fontSize: '0.85rem',
                overflowX: 'auto',
                marginBottom: '1.2rem',
                lineHeight: '1.4'
              }}>
                {activeChallengeModal.codeSnippet}
              </pre>
            )}

            {/* OPTIONS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
              {activeChallengeModal.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => !feedback && setSelectedOption(idx)}
                    style={{
                      padding: '0.9rem 1.1rem',
                      borderRadius: '14px',
                      border: isSelected ? '2px solid #FF5B35' : '1px solid #E2E8F0',
                      background: isSelected ? '#FFF2EE' : '#F8FAFC',
                      cursor: feedback ? 'default' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.8rem',
                      fontWeight: 600,
                      color: isSelected ? '#FF5B35' : '#1E293B',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: isSelected ? '#FF5B35' : '#E2E8F0',
                      color: isSelected ? '#ffffff' : '#475569',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 800
                    }}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>
                );
              })}
            </div>

            {/* FEEDBACK BANNER */}
            {feedback && (
              <div style={{
                padding: '1rem',
                borderRadius: '12px',
                background: feedback.isCorrect ? '#ECFDF5' : '#FEF2F2',
                border: feedback.isCorrect ? '1.5px solid #10B981' : '1.5px solid #EF4444',
                color: feedback.isCorrect ? '#065F46' : '#991B1B',
                fontSize: '0.88rem',
                lineHeight: '1.5',
                marginBottom: '1.2rem'
              }}>
                {feedback.text}
              </div>
            )}

            {/* ACTION BUTTON */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem' }}>
              <button
                onClick={() => setActiveChallengeModal(null)}
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  padding: '0.7rem 1.2rem',
                  borderRadius: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
              {!feedback ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedOption === null}
                  className="v-btn-primary"
                  style={{ opacity: selectedOption === null ? 0.5 : 1 }}
                >
                  Verify &amp; Submit Answer 🚀
                </button>
              ) : (
                <button
                  onClick={() => setActiveChallengeModal(null)}
                  className="v-btn-primary"
                >
                  Done!
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
