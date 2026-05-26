import { useState, useEffect, useRef } from 'react';
import './Locket.css';

import locketClosed from '../../assets/locket-closed.svg';
import locketOpen   from '../../assets/locket-open.svg';
import locketBg     from '../../assets/locket-bg.jpg';

// ── Scroll content — edit here ────────────────────────────────────────────
const SCROLL_SECTIONS = [
  {
    id: 1,
    title: 'MAJO',
    text: `Siempre te desearé lo mejor del mundo; trataré de ser mejor para poder caminar a tu lado.`,
  },
  {
    id: 2,
    title: '',
    text: `Así como lo prometí en aquel momento, porque tú eres el amor de mi vida.`,
  },
  {
    id: 3,
    title: '',
    text: `¡TE AMO!`,
  },
];
// ─────────────────────────────────────────────────────────────────────────

interface LocketProps {
  onNext?: () => void;
  onBack?: () => void;
}

/* ── Sparkle particle ── */
interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  angle: number;
  dist: number;
  delay: number;
}

function generateParticles(count = 14): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: 50,
    y: 50,
    size: Math.random() * 6 + 4,
    angle: (360 / count) * i + Math.random() * 20 - 10,
    dist: Math.random() * 60 + 50,
    delay: Math.random() * 0.15,
  }));
}

/* ══════════════════════════════════════════
   Locket scene (closed → open)
══════════════════════════════════════════ */
function LocketScene({ onOpened }: { onOpened: () => void }) {
  const [state, setState] = useState<'idle' | 'flipping' | 'open'>('idle');
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showLight, setShowLight] = useState(false);
  const openSoundRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    openSoundRef.current = new Audio('/src/assets/sounds/locket-open.mp3');
  }, []);

  const handleClick = () => {
    if (state !== 'idle') return;

    // 1. Trigger flip
    setState('flipping');

    // 2. At halfway point of flip → swap image + trigger effects
    setTimeout(() => {
      setState('open');
      setShowLight(true);
      setParticles(generateParticles(16));
      openSoundRef.current?.play().catch(() => {});
    }, 320); // half of flip duration (640ms)

    // 3. After open settle → notify parent to show scroll content
    setTimeout(onOpened, 1800);
  };

  return (
    <div className="lk-scene">
      {/* Glow light burst */}
      <div className={`lk-light ${showLight ? 'lk-light--burst' : ''}`} />

      {/* Sparkle particles */}
      {showLight && particles.map(p => (
        <span
          key={p.id}
          className="lk-sparkle"
          style={{
            '--angle': `${p.angle}deg`,
            '--dist':  `${p.dist}px`,
            '--size':  `${p.size}px`,
            '--delay': `${p.delay}s`,
          } as React.CSSProperties}
        />
      ))}

      {/* Locket wrapper — flip axis */}
      <div
        className={`lk-locket-wrap ${state === 'flipping' || state === 'open' ? 'lk-locket-wrap--flip' : 'lk-locket-wrap--idle'}`}
        onClick={handleClick}
        role="button"
        aria-label="Abrir locket"
      >
        <img
          src={state === 'open' ? locketOpen : locketClosed}
          alt={state === 'open' ? 'Locket abierto' : 'Locket cerrado'}
          className="lk-locket-img"
        />
      </div>

      {state === 'idle' && (
        <p className="lk-hint">Toca para abrir ✦</p>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   Scroll content
══════════════════════════════════════════ */
function ScrollContent({ onNext, onBack }: { onNext?: () => void; onBack?: () => void }) {
  return (
    <div className="lk-scroll-root">
      {/* Locket open stays visible at top, smaller */}
      <div className="lk-scroll-header">
        <img src={locketOpen} alt="Locket abierto" className="lk-scroll-locket" />
      </div>

      <div className="lk-scroll-sections">
        {SCROLL_SECTIONS.map((s, i) => (
          <section
            key={s.id}
            className="lk-section"
            style={{ '--i': i } as React.CSSProperties}
          >
            {s.title && <h2 className="lk-section__title">{s.title}</h2>}
            <p className="lk-section__text">{s.text}</p>
          </section>
        ))}
      </div>

      {/* Nav */}
      <div className="lk-nav">
        <button className="lk-nav-btn" onClick={onBack}  aria-label="Volver">←</button>
        {onNext && (
          <button className="lk-nav-btn" onClick={onNext} aria-label="Siguiente">→</button>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Main export
══════════════════════════════════════════ */
export default function Locket({ onNext, onBack }: LocketProps) {
  const [phase, setPhase] = useState<'locket' | 'scroll'>('locket');
  const musicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio('/src/assets/sounds/locket-music.mp3');
    audio.loop   = true;
    audio.volume = 0.4;
    musicRef.current = audio;
    audio.play().catch(() => {});
    return () => { audio.pause(); audio.src = ''; };
  }, []);

  return (
    <div className="locket-root" style={{ backgroundImage: `url(${locketBg})` }}>
      <div className="locket-root__overlay" />

      {phase === 'locket' && (
        <LocketScene onOpened={() => setPhase('scroll')} />
      )}
      {phase === 'scroll' && (
        <ScrollContent
          onNext={onNext}
          onBack={() => setPhase('locket')}
        />
      )}
    </div>
  );
}
