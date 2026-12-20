import { useState } from 'react';
import LogoSymbol from '../components/LogoSymbol';
import { useTheme } from '../context/ThemeContext';

const FEATURES = [
  {
    icon: '✓',
    title: 'Smart Task Management',
    desc: 'Organize daily priorities with create, edit, delete, completion states, difficulty levels, and focused sprint timers.',
  },
  {
    icon: '📅',
    title: 'Daily & Weekly Planning',
    desc: 'Structure your week visually with time-blocked schedules, privacy controls, and calm distraction-free focus sessions.',
  },
  {
    icon: '🌱',
    title: 'Habit & Streak Tracking',
    desc: 'Build lasting routines with daily check-ins, visual weekly consistency strips, and gentle momentum streaks.',
  },
  {
    icon: '🎯',
    title: 'Goal Roadmaps',
    desc: 'Break long-term ambitions into clear milestones, track percentage progress, and identify the skills that matter next.',
  },
  {
    icon: '📓',
    title: 'Notes & Daily Journal',
    desc: 'Capture reflections, ideas, and gratitude entries in a private, searchable journaling space tagged by mood.',
  },
  {
    icon: '✦',
    title: 'AI Personal Assistant',
    desc: 'Get structured study roadmaps, emotional reset exercises, focus calibration games, and instant doubt resolution.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Create your space',
    desc: 'Set up your personal LIFORA account in seconds and choose the focus areas and goals that matter most to you.',
  },
  {
    num: '02',
    title: 'Plan with intention',
    desc: 'Add daily tasks, schedule quiet focus blocks, track core habits, and write quick reflections in your journal.',
  },
  {
    num: '03',
    title: 'Measure calm progress',
    desc: 'Review weekly productivity insights, maintain meaningful streaks, and celebrate steady personal growth.',
  },
];

const BENEFITS = [
  {
    title: 'Everything in one calm workspace',
    desc: 'Replace scattered to-do lists, habit apps, note pads, and calendars with a single unified platform built for clarity.',
  },
  {
    title: 'Designed for focus, not noise',
    desc: 'Soft cream surfaces, white cards, and sage green accents reduce visual fatigue during long study or planning sessions.',
  },
  {
    title: 'Seamless light & dark mode',
    desc: 'Switch effortlessly between a warm daylight cream interface and a soothing forest-charcoal dark theme anytime.',
  },
  {
    title: 'Responsive on every device',
    desc: 'Whether on an iPhone, Android smartphone, tablet, laptop, or widescreen monitor, LIFORA adapts gracefully.',
  },
];

export default function LandingPage({ onGetStarted, onSignIn, onGoDashboard, isAuthenticated }) {
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="lf-landing">
      {/* Navigation Bar */}
      <div className="lf-nav-wrap">
        <nav className="lf-nav" aria-label="Primary navigation">
          <button type="button" className="lf-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <LogoSymbol id="landing-nav" size={38} />
            <span className="lf-brand-text">LIFORA</span>
          </button>

          <div className="lf-nav-links">
            <a href="#features" onClick={(e) => { e.preventDefault(); scrollToSection('features'); }}>Features</a>
            <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works'); }}>How It Works</a>
            <a href="#benefits" onClick={(e) => { e.preventDefault(); scrollToSection('benefits'); }}>Benefits</a>
          </div>

          <div className="lf-nav-actions">
            <button
              type="button"
              className="lf-theme-toggle"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            {isAuthenticated ? (
              <button type="button" className="lf-btn-primary" onClick={onGoDashboard}>
                Open Dashboard
              </button>
            ) : (
              <>
                <button type="button" className="ghost-btn" onClick={onSignIn}>
                  Sign In
                </button>
                <button type="button" className="lf-btn-primary" onClick={onGetStarted}>
                  Get Started
                </button>
              </>
            )}

            <button
              type="button"
              className="icon-btn lf-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(v => !v)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div style={{
            background: 'var(--surface)',
            borderTop: '1px solid var(--border)',
            padding: '1rem 1.5rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem'
          }}>
            <button type="button" className="text-button" style={{ textAlign: 'left' }} onClick={() => scrollToSection('features')}>Features</button>
            <button type="button" className="text-button" style={{ textAlign: 'left' }} onClick={() => scrollToSection('how-it-works')}>How It Works</button>
            <button type="button" className="text-button" style={{ textAlign: 'left' }} onClick={() => scrollToSection('benefits')}>Benefits</button>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.25rem 0' }} />
            {isAuthenticated ? (
              <button type="button" className="lf-btn-primary" onClick={onGoDashboard}>Open Dashboard</button>
            ) : (
              <>
                <button type="button" className="lf-btn-secondary" onClick={onSignIn}>Sign In</button>
                <button type="button" className="lf-btn-primary" onClick={onGetStarted}>Get Started Free</button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Hero Section */}
      <section className="lf-hero lf-animate-in">
        <div>
          <div className="lf-hero-badge">
            <span>✦</span> Personal Life Management Platform
          </div>
          <h1 className="lf-hero-title">
            Bring calm structure to <span>every day</span> with LIFORA.
          </h1>
          <p className="lf-hero-desc">
            A serene, intelligent workspace designed to help you organize tasks, build lasting habits,
            track meaningful goals, journal your thoughts, and stay focused—all in one place.
          </p>
          <div className="lf-hero-cta">
            <button type="button" className="lf-btn-primary" onClick={isAuthenticated ? onGoDashboard : onGetStarted}>
              {isAuthenticated ? 'Go to Dashboard →' : 'Get Started →'}
            </button>
            <button type="button" className="lf-btn-secondary" onClick={() => scrollToSection('features')}>
              Explore Features
            </button>
          </div>
          <div className="lf-hero-stats">
            <div className="lf-hero-stat">
              <strong>6-in-1</strong>
              <span>Unified Life Tools</span>
            </div>
            <div className="lf-hero-stat">
              <strong>100%</strong>
              <span>Responsive Design</span>
            </div>
            <div className="lf-hero-stat">
              <strong>Light &amp; Dark</strong>
              <span>Eye-Friendly Themes</span>
            </div>
          </div>
        </div>

        <div className="lf-hero-visual">
          <div className="lf-preview-card">
            <div className="lf-preview-head">
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>TODAY&apos;S OVERVIEW</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 600 }}>Good morning, Alex</div>
              </div>
              <span className="lf-preview-pill">86% Complete</span>
            </div>

            <div className="lf-preview-task">
              <div className="lf-preview-task-left">
                <span className="lf-check-dot done">✓</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Morning planning &amp; journal</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>08:00 AM · 15 min</div>
                </div>
              </div>
              <span className="lf-pill-sage">Done</span>
            </div>

            <div className="lf-preview-task">
              <div className="lf-preview-task-left">
                <span className="lf-check-dot done">✓</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Deep focus study session</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>10:00 AM · 45 min</div>
                </div>
              </div>
              <span className="lf-pill-sage">Done</span>
            </div>

            <div className="lf-preview-task">
              <div className="lf-preview-task-left">
                <span className="lf-check-dot" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Weekly goal review &amp; reflection</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>05:30 PM · 20 min</div>
                </div>
              </div>
              <span style={{ fontSize: '0.74rem', color: 'var(--accent-amber)', fontWeight: 700 }}>Upcoming</span>
            </div>

            <div className="lf-preview-metrics">
              <div className="lf-preview-metric">
                <strong>14</strong>
                <span>Day Streak</span>
              </div>
              <div className="lf-preview-metric">
                <strong>12h</strong>
                <span>Weekly Focus</span>
              </div>
              <div className="lf-preview-metric">
                <strong>4/5</strong>
                <span>Habits Done</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="lf-section-alt">
        <div className="lf-section">
          <div className="lf-section-header">
            <span className="eyebrow">Feature Highlights</span>
            <h2>Thoughtful tools built for everyday clarity</h2>
            <p>Every feature inside LIFORA works together so your plans, habits, and reflections stay naturally connected.</p>
          </div>

          <div className="lf-feature-grid">
            {FEATURES.map((f) => (
              <article key={f.title} className="lf-feature-card">
                <div className="lf-feature-icon" aria-hidden="true">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="lf-section">
        <div className="lf-section-header">
          <span className="eyebrow">How It Works</span>
          <h2>Simple by design, powerful every day</h2>
          <p>Start organizing your life in three straightforward steps—no steep learning curve required.</p>
        </div>

        <div className="lf-steps-grid">
          {STEPS.map((s) => (
            <div key={s.num} className="lf-step-card">
              <div className="lf-step-num">{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="lf-section-alt">
        <div className="lf-section">
          <div className="lf-section-header">
            <span className="eyebrow">Why LIFORA</span>
            <h2>A calmer way to stay productive</h2>
            <p>Crafted to support sustainable progress without clutter, distractions, or overwhelm.</p>
          </div>

          <div className="lf-benefits-grid">
            {BENEFITS.map((b) => (
              <div key={b.title} className="lf-benefit-item">
                <div className="lf-benefit-check" aria-hidden="true">✓</div>
                <div>
                  <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.02rem', fontFamily: 'var(--font-sans)' }}>{b.title}</h3>
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="lf-section">
        <div className="lf-cta-banner">
          <h2>Ready to build a calmer, more focused routine?</h2>
          <p>Join LIFORA and bring your tasks, habits, goals, journal, and insights together in one beautifully crafted space.</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={isAuthenticated ? onGoDashboard : onGetStarted}
              style={{
                background: '#FFFFFF',
                color: '#3D5242',
                border: 'none',
                borderRadius: '12px',
                padding: '0.8rem 1.75rem',
                fontWeight: 700,
                fontSize: '0.95rem',
                cursor: 'pointer',
              }}
            >
              {isAuthenticated ? 'Open My Dashboard' : 'Create Free Account'}
            </button>
            <button
              type="button"
              onClick={onSignIn}
              style={{
                background: 'rgba(255,255,255,0.14)',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.35)',
                borderRadius: '12px',
                padding: '0.8rem 1.6rem',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
              }}
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="lf-footer">
        <div className="lf-footer-inner">
          <div>
            <div className="lf-brand" style={{ marginBottom: '0.75rem' }}>
              <LogoSymbol id="landing-footer" size={34} />
              <span className="lf-brand-text">LIFORA</span>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', maxWidth: '300px', lineHeight: 1.6, margin: 0 }}>
              Your personal life management platform for calm planning, meaningful habits, focused growth, and daily clarity.
            </p>
          </div>

          <div>
            <h4>Product</h4>
            <ul>
              <li><button type="button" onClick={() => scrollToSection('features')}>Features</button></li>
              <li><button type="button" onClick={() => scrollToSection('how-it-works')}>How It Works</button></li>
              <li><button type="button" onClick={() => scrollToSection('benefits')}>Benefits</button></li>
            </ul>
          </div>

          <div>
            <h4>Workspace</h4>
            <ul>
              <li><button type="button" onClick={onGetStarted}>Get Started</button></li>
              <li><button type="button" onClick={onSignIn}>Sign In</button></li>
              <li><button type="button" onClick={toggleTheme}>{isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</button></li>
            </ul>
          </div>

          <div>
            <h4>Brand</h4>
            <ul>
              <li><span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>LIFORA Platform</span></li>
              <li><span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Privacy-First Design</span></li>
              <li><span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Built for Every Device</span></li>
            </ul>
          </div>
        </div>

        <div className="lf-footer-bottom">
          <span>© {new Date().getFullYear()} LIFORA. All rights reserved.</span>
          <span>Calm productivity, thoughtfully crafted.</span>
        </div>
      </footer>
    </div>
  );
}
