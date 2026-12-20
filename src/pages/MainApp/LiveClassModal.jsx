import { useState, useEffect } from 'react';

export default function LiveClassModal({ classData, onClose }) {
  const [activeTab, setActiveTab] = useState('classroom'); // 'classroom' | 'doubts' | 'notes'
  const [chatMessages, setChatMessages] = useState([
    { sender: 'Aarav M.', text: 'Sir, what happens when moment of inertia depends on axis offset?', time: '6:32 PM' },
    { sender: 'Asmitha P.', text: 'Clear explanation on parallel axis theorem! 🙌', time: '6:34 PM' },
    { sender: 'Tanya S.', text: 'Is this covered in GATE and JEE Advanced?', time: '6:36 PM' }
  ]);
  const [userChat, setUserChat] = useState('');
  const [hotspotQuizActive, setHotspotQuizActive] = useState(true);
  const [selectedQuizOption, setSelectedQuizOption] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizTimer, setQuizTimer] = useState(25);

  useEffect(() => {
    let t = null;
    if (hotspotQuizActive && !quizSubmitted && quizTimer > 0) {
      t = setInterval(() => setQuizTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(t);
  }, [hotspotQuizActive, quizSubmitted, quizTimer]);

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!userChat.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { sender: 'You (Student)', text: userChat, time: 'Just now', isSelf: true }
    ]);
    setUserChat('');
  };

  const handleSelectQuiz = (idx) => {
    if (quizSubmitted) return;
    setSelectedQuizOption(idx);
    setQuizSubmitted(true);
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(11, 19, 43, 0.88)',
      backdropFilter: 'blur(8px)',
      zIndex: 99999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1.5rem'
    }}>
      <div style={{
        background: '#0F172A',
        border: '1.5px solid rgba(255, 91, 53, 0.4)',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '1100px',
        height: '90vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(0,0,0,0.6)'
      }}>
        {/* WAVE HEADER */}
        <div style={{
          padding: '1rem 1.5rem',
          background: '#0B132B',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <span className="v-live-badge">
              <span className="v-live-dot" /> LIFORA LIVE
            </span>
            <div>
              <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1.1rem', fontWeight: 800 }}>
                {classData?.title || 'Interactive Masterclass'}
              </h3>
              <p style={{ margin: 0, color: '#94A3B8', fontSize: '0.8rem' }}>
                Master Teacher: <strong style={{ color: '#FF7E40' }}>{classData?.teacher || 'Dr. Vikram Malhotra'}</strong> · {classData?.attendees || 540}+ students live
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <button
              onClick={() => setActiveTab('classroom')}
              style={{
                background: activeTab === 'classroom' ? '#FF5B35' : 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                border: 'none',
                padding: '0.45rem 0.9rem',
                borderRadius: '10px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Classroom View
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              style={{
                background: activeTab === 'notes' ? '#FF5B35' : 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                border: 'none',
                padding: '0.45rem 0.9rem',
                borderRadius: '10px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Lecture Notes
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(239, 68, 68, 0.2)',
                color: '#F87171',
                border: '1px solid rgba(239, 68, 68, 0.4)',
                padding: '0.45rem 0.9rem',
                borderRadius: '10px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Exit Class ✕
            </button>
          </div>
        </div>

        {/* MAIN CLASSROOM WORKSPACE */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 340px', overflow: 'hidden' }}>
          {/* LEFT: WHITEBOARD & VIDEO FEED */}
          <div style={{
            padding: '1.2rem',
            background: '#070C1B',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            overflowY: 'auto'
          }}>
            {/* VIRTUAL WHITEBOARD / SLIDE */}
            <div style={{
              flex: 1,
              background: '#0F172A',
              borderRadius: '18px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              padding: '1.5rem',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '340px'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: '#38BDF8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    LIFORA LIVE WHITEBOARD · CHAPTER 04
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>
                    HD 1080p Ultra-Low Latency
                  </span>
                </div>
                <h2 style={{ color: '#ffffff', margin: '0.8rem 0 0.4rem', fontSize: '1.35rem' }}>
                  {classData?.title || 'Advanced Concept Breakdown'}
                </h2>
                <div style={{
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px',
                  padding: '1rem',
                  color: '#CBD5E1',
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                  lineHeight: '1.6'
                }}>
                  {`// Key Concept Formulation:
Theorem: Parallel Axis Theorem for Rotational Inertia
Formula: I_axis = I_cm + M * d²

where:
  I_cm = Moment of inertia about center of mass
  M    = Total mass of body
  d    = Perpendicular distance between axes`}
                </div>
              </div>

              {/* HOTSPOT QUIZ POPUP */}
              {hotspotQuizActive && (
                <div style={{
                  background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.95))',
                  border: '1.5px solid #FF5B35',
                  borderRadius: '16px',
                  padding: '1.1rem',
                  boxShadow: '0 8px 30px rgba(255, 91, 53, 0.25)',
                  marginTop: '1rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '1.2rem' }}>⚡</span>
                      <strong style={{ color: '#FFA07A', fontSize: '0.85rem' }}>LIVE HOTSPOT QUIZ: FASTEST FINGER FIRST</strong>
                    </div>
                    <span style={{
                      background: quizTimer < 10 ? '#EF4444' : '#FFB703',
                      color: '#000',
                      padding: '2px 8px',
                      borderRadius: '8px',
                      fontWeight: 800,
                      fontSize: '0.78rem'
                    }}>
                      ⏱️ {quizTimer}s
                    </span>
                  </div>
                  <p style={{ color: '#ffffff', margin: '0.6rem 0 0.8rem', fontWeight: 600, fontSize: '0.92rem' }}>
                    What is the moment of inertia of a uniform solid sphere of mass M and radius R about its diameter?
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    {[
                      { text: '(2/5) M R²', correct: true },
                      { text: '(2/3) M R²', correct: false },
                      { text: '(1/2) M R²', correct: false },
                      { text: '(1/12) M R²', correct: false }
                    ].map((opt, i) => {
                      const isChosen = selectedQuizOption === i;
                      return (
                        <button
                          key={i}
                          disabled={quizSubmitted}
                          onClick={() => handleSelectQuiz(i)}
                          style={{
                            padding: '0.6rem 0.8rem',
                            borderRadius: '10px',
                            border: isChosen
                              ? (opt.correct ? '2px solid #10B981' : '2px solid #EF4444')
                              : '1px solid rgba(255, 255, 255, 0.15)',
                            background: isChosen
                              ? (opt.correct ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)')
                              : 'rgba(255, 255, 255, 0.05)',
                            color: '#ffffff',
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            cursor: quizSubmitted ? 'default' : 'pointer',
                            textAlign: 'left'
                          }}
                        >
                          {String.fromCharCode(65 + i)}. {opt.text}
                          {quizSubmitted && opt.correct && ' ✅'}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <div style={{ marginTop: '0.7rem', color: selectedQuizOption === 0 ? '#86EFAC' : '#FCA5A5', fontSize: '0.82rem', fontWeight: 700 }}>
                      {selectedQuizOption === 0 ? '🎉 Spot on! +30 Lifora Coins awarded to your account!' : 'Incorrect! Correct answer is (A) 2/5 MR² for a solid sphere.'}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* TEACHER AVATAR & CONTROLS */}
            <div style={{
              background: '#0F172A',
              borderRadius: '16px',
              padding: '0.9rem 1.2rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #FF5B35, #FFB703)',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '1.3rem'
                }}>
                  👨‍🏫
                </div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '0.92rem' }}>
                    {classData?.teacher || 'Dr. Vikram Malhotra'}
                  </div>
                  <div style={{ color: '#00C9A7', fontSize: '0.75rem', fontWeight: 600 }}>
                    🎤 Speaking · Mic &amp; Cam Active
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ background: 'rgba(255,255,255,0.08)', padding: '6px 12px', borderRadius: '8px', color: '#94A3B8', fontSize: '0.8rem' }}>
                  ✋ Raise Hand
                </span>
                <span style={{ background: 'rgba(255,255,255,0.08)', padding: '6px 12px', borderRadius: '8px', color: '#94A3B8', fontSize: '0.8rem' }}>
                  ⭐ React
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE DOUBTS & STUDENT CHAT */}
          <div style={{
            background: '#0B132B',
            borderLeft: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '1rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              fontWeight: 800,
              fontSize: '0.85rem',
              color: '#ffffff',
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              <span>💬 LIVE CHAT &amp; DOUBTS</span>
              <span style={{ color: '#FF7E40', fontSize: '0.75rem' }}>TATVA ASSIST ON</span>
            </div>

            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {chatMessages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    background: m.isSelf ? 'rgba(255, 91, 53, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    border: m.isSelf ? '1px solid rgba(255, 91, 53, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    padding: '0.6rem 0.8rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                    <strong style={{ color: m.isSelf ? '#FF7E40' : '#38BDF8', fontSize: '0.78rem' }}>
                      {m.sender}
                    </strong>
                    <span style={{ color: '#64748B', fontSize: '0.7rem' }}>{m.time}</span>
                  </div>
                  <p style={{ margin: 0, color: '#E2E8F0', fontSize: '0.82rem' }}>{m.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} style={{ padding: '0.8rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', gap: '0.4rem' }}>
              <input
                type="text"
                placeholder="Ask doubt to Master Teacher..."
                value={userChat}
                onChange={e => setUserChat(e.target.value)}
                style={{
                  flex: 1,
                  background: '#1E293B',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  padding: '0.55rem 0.8rem',
                  color: '#ffffff',
                  fontSize: '0.82rem'
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#FF5B35',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '0 0.9rem',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  cursor: 'pointer'
                }}
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
