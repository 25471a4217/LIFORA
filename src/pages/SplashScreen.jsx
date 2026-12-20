import { useEffect } from 'react';
import LogoSymbol from '../components/LogoSymbol';

export default function SplashScreen({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1400);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      padding: '2rem',
      background: 'var(--bg-page)',
      color: 'var(--text)',
      textAlign: 'center',
    }}>
      <div className="lf-animate-in">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
          <LogoSymbol id="splash" size={76} />
        </div>
        <div className="eyebrow" style={{ justifyContent: 'center' }}>LIFORA</div>
        <h1 style={{ fontSize: 'clamp(1.85rem, 4vw, 2.75rem)', margin: '0.25rem 0 0.5rem' }}>
          Calm clarity, every day.
        </h1>
        <p style={{ color: 'var(--muted)', margin: 0, fontSize: '0.96rem' }}>
          Plan • Focus • Build • Reflect • Grow
        </p>
      </div>
    </div>
  );
}
