import { useState } from 'react';
import Modal from '../../components/Modal';

const COURSE_DETAILS = {
  python: {
    title: 'Python Mastery',
    progress: 68,
    materials: [
      { name: 'Python Cheat Sheet (PDF)', url: 'https://perso.limsi.fr/pointal/_media/python:cours:mementopython3-english.pdf', type: 'PDF' },
      { name: 'Official Python Documentation', url: 'https://docs.python.org/3/', type: 'Documentation' },
      { name: 'W3Schools Python Tutorial', url: 'https://www.w3schools.com/python/', type: 'Tutorial' }
    ],
    videos: [
      { title: 'Python Basics & Variables', youtubeId: 'rfscVS0vtbw', duration: '25m', status: 'complete' },
      { title: 'Functions & Modules', youtubeId: 'rfscVS0vtbw', duration: '35m', status: 'complete' },
      { title: 'Object-Oriented Programming (OOP)', youtubeId: 'rfscVS0vtbw', duration: '40m', status: 'complete' },
      { title: 'Data Structures & Algorithms', youtubeId: '8hly31xKLI0', duration: '50m', status: 'current' },
      { title: 'Machine Learning Fundamentals', youtubeId: 'aircAruvnKk', duration: '1h 10m', status: 'locked' },
    ]
  },
  ai: {
    title: 'AI Foundations',
    progress: 42,
    materials: [
      { name: 'Machine Learning Cheat Sheet', url: 'https://github.com/soulmachine/machine-learning-cheat-sheet', type: 'Cheat Sheet' },
      { name: 'Kaggle Intro to ML Course', url: 'https://www.kaggle.com/learn/intro-to-machine-learning', type: 'Practice' },
      { name: 'Hugging Face NLP Course', url: 'https://huggingface.co/learn/nlp-course', type: 'Course' }
    ],
    videos: [
      { title: 'Intro to Neural Networks', youtubeId: 'aircAruvnKk', duration: '30m', status: 'complete' },
      { title: 'Deep Learning & Backpropagation', youtubeId: 'aircAruvnKk', duration: '45m', status: 'current' },
      { title: 'Model Deployment (FastAPI & Docker)', youtubeId: 'rfscVS0vtbw', duration: '1h 05m', status: 'locked' }
    ]
  },
  flutter: {
    title: 'Flutter Developer',
    progress: 24,
    materials: [
      { name: 'Flutter Codelabs', url: 'https://docs.flutter.dev/get-started/codelabs', type: 'Codelabs' },
      { name: 'Dart Language Tour', url: 'https://dart.dev/guides/language/language-tour', type: 'Documentation' },
      { name: 'Flutter State Management Guide', url: 'https://docs.flutter.dev/development/data-and-backend/state-mgmt/options', type: 'Guide' }
    ],
    videos: [
      { title: 'Setup Flutter & Dart Environment', youtubeId: 'VPvVD8t02U8', duration: '30m', status: 'complete' },
      { title: 'Stateless vs Stateful Widgets', youtubeId: 'VPvVD8t02U8', duration: '45m', status: 'current' },
      { title: 'Provider & Riverpod State Management', youtubeId: 'VPvVD8t02U8', duration: '50m', status: 'locked' }
    ]
  },
  business: {
    title: 'Business Strategy',
    progress: 14,
    materials: [
      { name: 'Startup Playbook by Sam Altman', url: 'https://playbook.samaltman.com/', type: 'Playbook' },
      { name: 'Y Combinator Startup School', url: 'https://www.startupschool.org/', type: 'Library' },
      { name: 'Lean Startup Methodology Guide', url: 'https://theleanstartup.com/', type: 'Guide' }
    ],
    videos: [
      { title: 'Idea Validation & Market Fit', youtubeId: 'CBYhX5cTL5A', duration: '40m', status: 'complete' },
      { title: 'Building the MVP (Minimum Viable Product)', youtubeId: 'CBYhX5cTL5A', duration: '35m', status: 'current' },
      { title: 'Product Launch & User Retention', youtubeId: 'CBYhX5cTL5A', duration: '55m', status: 'locked' }
    ]
  }
};

export default function CoursePage({ courseId = 'python', onBack }) {
  const [activeVideo, setActiveVideo] = useState(null);

  // Fallback if course details not defined
  const course = COURSE_DETAILS[courseId] || COURSE_DETAILS.python;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <span className="eyebrow" style={{ color: 'var(--sage-600)' }}>Interactive Course &amp; Video Lessons</span>
          <h2 style={{ margin: 0, color: 'var(--text)' }}>{course.title}</h2>
        </div>
        <button className="ghost-btn" style={{ color: 'var(--text)' }} onClick={onBack}>← Back to Learning</button>
      </div>

      <div className="course-progress" style={{ marginBottom: '1.5rem' }}>
        <div className="course-progress-bar">
          <div style={{ width: `${course.progress}%` }} />
        </div>
        <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{course.progress}% complete</span>
      </div>

      {/* Course Materials List */}
      <div className="materials-section" style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '24px',
        padding: '1.4rem',
        marginBottom: '1.5rem',
        boxShadow: 'var(--shadow-xs)',
      }}>
        <h3 style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>📚</span> Course Materials &amp; Resources
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
          {course.materials.map((m, idx) => (
            <a
              key={idx}
              href={m.url}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1.1rem',
                background: 'var(--surface-strong)',
                border: '1px solid var(--border-strong)',
                borderRadius: '14px',
                textDecoration: 'none',
                color: 'var(--sage-600)',
                transition: 'all 0.2s ease',
              }}
              className="hover-brighten"
            >
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)' }}>{m.name}</span>
                <span style={{ fontSize: '0.76rem', color: 'var(--muted)', marginTop: '0.15rem', fontWeight: 500 }}>{m.type}</span>
              </div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--sage-600)' }}>↗</span>
            </a>
          ))}
        </div>
      </div>

      <div className="section-title" style={{ marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text)' }}>Video Modules &amp; Lessons</h3>
      </div>

      <div className="module-list" style={{ display: 'grid', gap: '1rem' }}>
        {course.videos.map(m => (
          <article 
            key={m.title} 
            className={`module-card${m.status === 'current' ? ' active' : ''}`}
            style={{
              padding: '1.2rem',
              borderRadius: '18px',
              background: m.status === 'current' ? 'var(--surface-sage)' : 'var(--surface)',
              border: m.status === 'current' ? '1.5px solid var(--sage-500)' : '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              boxShadow: 'var(--shadow-xs)',
            }}
          >
            <div>
              <h4 style={{ margin: '0 0 0.3rem', fontSize: '1.05rem', color: 'var(--text)', fontWeight: 700 }}>{m.title}</h4>
              <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.88rem', fontWeight: 500 }}>
                ⏱ {m.duration} • {m.status === 'complete' ? '✓ Completed' : m.status === 'current' ? '▶ In progress' : '🔒 Locked'}
              </p>
            </div>
            <button 
              className={m.status === 'current' ? 'primary-btn' : 'ghost-btn'}
              disabled={m.status === 'locked'}
              onClick={() => setActiveVideo(m)}
              style={{
                padding: '0.5rem 1.2rem',
                borderRadius: '999px',
                color: m.status === 'current' ? '#FFFFFF' : 'var(--text)',
                opacity: m.status === 'locked' ? 0.55 : 1,
              }}
            >
              {m.status === 'locked' ? 'Locked 🔒' : '▶ Watch Lesson'}
            </button>
          </article>
        ))}
      </div>

      {/* Video Modal */}
      {activeVideo && (
        <Modal 
          title={`▶ Video Lesson: ${activeVideo.title}`}
          onClose={() => setActiveVideo(null)}
          footer={<button className="primary-btn" onClick={() => setActiveVideo(null)}>Complete Lesson</button>}
        >
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div className="video-player-container">
              <iframe
                className="video-iframe"
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <p style={{ color: 'var(--text)', fontSize: '0.9rem', margin: 0 }}>
              Duration: <strong>{activeVideo.duration}</strong>. Follow along with code examples and complete quiz exercises to earn XP.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
