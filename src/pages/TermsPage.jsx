import { useState } from 'react';

export default function TermsPage({ onAccept, onDecline, onBack }) {
  const [accepted, setAccepted] = useState(false);

  const features = [
    { title: 'Required data only', desc: 'We collect only essential profile and preference data for your experience.' },
    { title: 'Optional camera permissions', desc: 'Future verification capabilities are optional and always disclosed.' },
    { title: 'Private activity data', desc: 'Your activity and progress are stored securely in the app.' },
    { title: 'No unauthorized sharing', desc: 'We do not share your personal insights without your consent.' },
    { title: 'Encrypted data concept', desc: 'Your Life OS is designed with privacy-first principles.' },
    { title: 'Permission controls', desc: 'You can change preferences at any time from settings.' },
    { title: 'Delete account anytime', desc: 'If you want to start fresh, your data can be cleared.' },
    { title: 'AI suggestions are guidance only', desc: 'LIFORA helps you decide, but you stay in charge of your plan.' },
  ];

  return (
    <div className="terms-page">
      <div className="terms-shell">
        <div className="terms-card">
          <div>
            <span className="eyebrow">Terms &amp; Conditions</span>
            <h2 style={{ margin: '0.5rem 0' }}>Trustworthy by design</h2>
            <p style={{ color: 'var(--muted)', margin: 0 }}>
              LIFORA only uses the data needed to create your personal Life OS. You stay in control.
            </p>
          </div>

          <div className="terms-grid">
            {features.map((f) => (
              <article key={f.title} className="feature-card">
                <span style={{ color: 'var(--sage-500)', fontSize: '1.1rem' }}>✓</span>
                <h3>{f.title}</h3>
                <p style={{ color: 'var(--muted)', margin: 0, fontSize: '0.9rem' }}>{f.desc}</p>
              </article>
            ))}
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.9rem 1rem',
              borderRadius: '14px',
              background: 'var(--surface-sage)',
              border: '1px solid var(--sage-200)',
              cursor: 'pointer',
              fontSize: '0.92rem',
              fontWeight: 600,
              color: 'var(--text)',
            }}
          >
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <span>I have read and accept the LIFORA Terms &amp; Conditions</span>
          </label>

          <div className="terms-actions">
            <button type="button" className="secondary-btn" style={{ marginRight: 'auto' }} onClick={onBack}>
              ← Back
            </button>
            <button type="button" className="secondary-btn" onClick={onDecline}>
              Decline
            </button>
            <button
              type="button"
              className="primary-btn"
              onClick={onAccept}
              disabled={!accepted}
              style={{ opacity: accepted ? 1 : 0.55, cursor: accepted ? 'pointer' : 'not-allowed' }}
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
