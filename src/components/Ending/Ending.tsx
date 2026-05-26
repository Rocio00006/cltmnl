import { useState, useEffect } from 'react';
import './Ending.css';
import totoro from '../../assets/totoro.svg';

interface EndingProps {
  onRestart: () => void;
}

/* ── Sakura petal ── */
interface Petal {
  id: number;
  left: number;       // % from left
  delay: number;      // s
  duration: number;   // s
  size: number;       // px
  rotate: number;     // initial rotation
  drift: number;      // horizontal drift px
  opacity: number;
}

function generatePetals(count = 18): Petal[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left:     Math.random() * 100,
    delay:    Math.random() * 4,
    duration: Math.random() * 4 + 5,
    size:     Math.random() * 10 + 8,
    rotate:   Math.random() * 360,
    drift:    (Math.random() - 0.5) * 80,
    opacity:  Math.random() * 0.5 + 0.4,
  }));
}



const ENDING_LETTERS = ['F','I','N'];
const petals = generatePetals(20);

export default function Ending({ onRestart }: EndingProps) {
  const [totoroIn,   setTotoroIn]   = useState(false);
  const [dividerIn,  setDividerIn]  = useState(false);
  const [finalIn,    setFinalIn]    = useState(false);
  const [stampIdx,   setStampIdx]   = useState(-1);   // which ENDING letter has stamped
  const [subtitleIn, setSubtitleIn] = useState(false);
  const [btnIn,      setBtnIn]      = useState(false);
  const [divider2In, setDivider2In] = useState(false);

  useEffect(() => {
    // Orchestrate the sequence
    const t1 = setTimeout(() => setTotoroIn(true),   200);   // Totoro drops
    const t2 = setTimeout(() => setDividerIn(true),  900);   // top divider draws
    const t3 = setTimeout(() => setFinalIn(true),    1100);  // "Final" fades in
    // ENDING letters stamp one by one
    const stampTimers = ENDING_LETTERS.map((_, i) =>
      setTimeout(() => setStampIdx(i), 1450 + i * 120)
    );
    const t4 = setTimeout(() => setSubtitleIn(true), 1450 + ENDING_LETTERS.length * 120 + 200);
    const t5 = setTimeout(() => setDivider2In(true), 1450 + ENDING_LETTERS.length * 120 + 500);
    const t6 = setTimeout(() => setBtnIn(true),      1450 + ENDING_LETTERS.length * 120 + 900);

    return () => {
      clearTimeout(t1); clearTimeout(t2); clearTimeout(t3);
      clearTimeout(t4); clearTimeout(t5); clearTimeout(t6);
      stampTimers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="ending-root">

      {/* Falling sakura petals */}
      <div className="ending-petals" aria-hidden="true">
        {petals.map(p => (
          <span
            key={p.id}
            className="ending-petal"
            style={{
              left:        `${p.left}%`,
              animationDelay:    `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              '--size':    `${p.size}px`,
              '--rotate':  `${p.rotate}deg`,
              '--drift':   `${p.drift}px`,
              opacity:     p.opacity,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* Content */}
      <div className="ending-content">

        {/* Totoro */}
        <div className={`ending-totoro ${totoroIn ? 'ending-totoro--in' : ''}`}>
          <img src={totoro} alt="Totoro" className="ending-totoro__img" />
        </div>

        {/* Top divider */}
        <div className={`ending-divider ${dividerIn ? 'ending-divider--in' : ''}`}>
          <svg viewBox="0 0 300 20" xmlns="http://www.w3.org/2000/svg" className="ending-divider__svg">
            <path
              d="M10,10 Q20,2 30,10 L270,10 Q280,2 290,10"
              fill="none" stroke="#7a4f5a" strokeWidth="1.5"
              strokeLinecap="round"
              className="ending-divider__path"
            />
            <circle cx="10"  cy="10" r="3" fill="none" stroke="#7a4f5a" strokeWidth="1.5" className="ending-divider__dot ending-divider__dot--l" />
            <circle cx="290" cy="10" r="3" fill="none" stroke="#7a4f5a" strokeWidth="1.5" className="ending-divider__dot ending-divider__dot--r" />
          </svg>
        </div>

        {/* "Final" label */}
        <p className={`ending-final-label ${finalIn ? 'ending-final-label--in' : ''}`}>
          ¡Feliz día de la educación inicial!
        </p>

        {/* ENDING stamp letters */}
        <div className="ending-stamp-row" aria-label="ENDING">
          {ENDING_LETTERS.map((letter, i) => (
            <span
              key={i}
              className={`ending-stamp-letter ${i <= stampIdx ? 'ending-stamp-letter--on' : ''}`}
              style={{ '--i': i } as React.CSSProperties}
            >
              {letter}
            </span>
          ))}
        </div>

        {/* Subtitle */}
        <p className={`ending-subtitle ${subtitleIn ? 'ending-subtitle--in' : ''}`}>
          Love u, Emanuel.
        </p>

        {/* Bottom divider */}
        <div className={`ending-divider ${divider2In ? 'ending-divider--in' : ''}`}>
          <svg viewBox="0 0 300 20" xmlns="http://www.w3.org/2000/svg" className="ending-divider__svg">
            <path
              d="M10,10 Q20,2 30,10 L270,10 Q280,2 290,10"
              fill="none" stroke="#7a4f5a" strokeWidth="1.5"
              strokeLinecap="round"
              className="ending-divider__path"
            />
            <circle cx="10"  cy="10" r="3" fill="none" stroke="#7a4f5a" strokeWidth="1.5" className="ending-divider__dot ending-divider__dot--l" />
            <circle cx="290" cy="10" r="3" fill="none" stroke="#7a4f5a" strokeWidth="1.5" className="ending-divider__dot ending-divider__dot--r" />
          </svg>
        </div>

        {/* Restart button */}
        <button
          className={`ending-restart-btn ${btnIn ? 'ending-restart-btn--in' : ''}`}
          onClick={onRestart}
          aria-label="Volver al inicio"
        >
          Volver al inicio ↩
        </button>

      </div>
    </div>
  );
}
