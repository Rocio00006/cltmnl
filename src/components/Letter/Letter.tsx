import { useState, useEffect, useRef } from 'react';
import './Letter.css';

import flowerBouquet from '../../assets/flowerbouquet.svg';
import letterSvg     from '../../assets/letter.svg';
import letterBg      from '../../assets/letter-bg.jpg';

// ── Edit your letter here ─────────────────────────────────────────────────
const LETTER_TEXT = `Querida Majo,

Desde que estamos juntos me has mostrado que existen personas que están destinadas a ser grandes.

Todos los días te esfuerzas para ser mejor y para alcanzar tus metas, más que cualquier persona que he conocido o que conoceré. a pasos agigantados vas formando tu camino e inspirando a los demás a seguir tu ejemplo; no solo a tus niños, sino también a las personas que te rodean, quienes, como yo, eres su fuente de motivación y felicidad. 

Gracias por ser quien eres.`;
// ─────────────────────────────────────────────────────────────────────────

const TYPEWRITER_LINES = ['Hay una', 'entrega', 'especial', 'para ti'];

interface LetterProps {
  onNext?: () => void;
  onBack?: () => void;
}

type Phase = 'text' | 'flowers' | 'letter';

/* ── Typewriter hook ── */
function useTypewriter(lines: string[], charDelay = 75, lineDelay = 280) {
  const [displayed, setDisplayed] = useState<string[]>(() => lines.map(() => ''));
  const [done, setDone] = useState(false);

  const liRef = useRef(0);
  const ciRef = useRef(0);

  useEffect(() => {
    liRef.current = 0;
    ciRef.current = 0;
    setDisplayed(lines.map(() => ''));
    setDone(false);

    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const li = liRef.current;
      const ci = ciRef.current;

      if (li >= lines.length) { setDone(true); return; }

      const nextCi = ci + 1;
      ciRef.current = nextCi;
      const currentLi = li;

      setDisplayed(prev => {
        const next = [...prev];
        next[currentLi] = lines[currentLi].slice(0, nextCi);
        return next;
      });

      if (nextCi < lines[li].length) {
        timer = setTimeout(tick, charDelay);
      } else {
        liRef.current = li + 1;
        ciRef.current = 0;
        timer = setTimeout(tick, lineDelay);
      }
    };

    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line

  return { displayed, done };
}

/* ══════════════════════════════════════════
   Phase 1 — Text only
══════════════════════════════════════════ */
function TextPhase({ onContinue }: { onContinue: () => void }) {
  const { displayed, done } = useTypewriter(TYPEWRITER_LINES);
  const [leaving, setLeaving] = useState(false);

  const handleClick = () => {
    if (!done) return;
    setLeaving(true);
    setTimeout(onContinue, 700);
  };

  return (
    <div
      className={`ltr-phase ltr-text-phase ${leaving ? 'ltr-phase--leaving' : ''}`}
      onClick={handleClick}
      role="button"
    >
      <div className="ltr-typewriter" aria-live="polite">
        {TYPEWRITER_LINES.map((_, i) => (
          <span
            key={i}
            className={`ltr-tw-line ${displayed[i] !== undefined ? 'ltr-tw-line--visible' : ''}`}
          >
            {displayed[i] ?? ''}
          </span>
        ))}
      </div>

      <p className={`ltr-hint ${done ? 'ltr-hint--visible' : ''}`}>
        Toca para continuar ✦
      </p>
    </div>
  );
}

/* ══════════════════════════════════════════
   Phase 2 — Flowers
══════════════════════════════════════════ */
function FlowersPhase({ onOpen }: { onOpen: () => void }) {
  const [leaving, setLeaving] = useState(false);

  const handleClick = () => {
    setLeaving(true);
    setTimeout(onOpen, 800);
  };

  return (
    <div className={`ltr-phase ltr-flowers-phase ${leaving ? 'ltr-phase--leaving-up' : ''}`}>
      {/* Blurry backdrop glow */}
      <div className="bouquet-backdrop" />

      {/* Outer soft halo */}
      <div className="bouquet-halo bouquet-halo--xl" />
      <div className="bouquet-halo bouquet-halo--lg" />
      <div className="bouquet-halo bouquet-halo--md" />

      <button
        className="bouquet-btn"
        onClick={handleClick}
        aria-label="Abrir entrega especial"
      >
        <img src={flowerBouquet} alt="Ramo de flores" className="bouquet-img" />
      </button>

      <p className="ltr-hint ltr-hint--visible ltr-hint--dark">
        Toca el ramo ✦
      </p>
    </div>
  );
}

/* ══════════════════════════════════════════
   Phase 3 — Letter
══════════════════════════════════════════ */
function LetterPhase({ onNext, onBack }: { onNext?: () => void; onBack?: () => void }) {
  return (
    <div className="ltr-phase ltr-letter-phase" style={{ backgroundImage: `url(${letterBg})` }}>
      <div className="ltr-letter-overlay" />

      {/* Decorative letter svg — ghosted behind */}
      <img src={letterSvg} alt="" className="ltr-deco-svg" aria-hidden="true" />

      {/* Paper card */}
      <div className="ltr-card">
        <div className="ltr-card__lines" />
        <div className="ltr-card__content">
          {LETTER_TEXT.split('\n').map((line, i) =>
            line === '' ? <br key={i} /> : <p key={i} className="ltr-card__p">{line}</p>
          )}
        </div>
      </div>

      {/* Nav */}
      <div className="ltr-nav">
        <button className="ltr-nav-btn" onClick={onBack}  aria-label="Volver">←</button>
        {onNext && (
          <button className="ltr-nav-btn" onClick={onNext} aria-label="Siguiente">→</button>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Main export
══════════════════════════════════════════ */
export default function Letter({ onNext, onBack }: LetterProps) {
  const [phase, setPhase] = useState<Phase>('text');
  const musicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio('/src/assets/sounds/letter-bg-music.mp3');
    audio.loop   = true;
    audio.volume = 0.42;
    musicRef.current = audio;
    audio.play().catch(() => {});
    return () => { audio.pause(); audio.src = ''; };
  }, []);

  const goBack = () => {
    if (phase === 'letter')  { setPhase('flowers'); return; }
    if (phase === 'flowers') { setPhase('text');    return; }
    onBack?.();
  };

  return (
    <div className="letter-root">
      {phase === 'text' && (
        <TextPhase onContinue={() => setPhase('flowers')} />
      )}
      {phase === 'flowers' && (
        <FlowersPhase onOpen={() => setPhase('letter')} />
      )}
      {phase === 'letter' && (
        <LetterPhase onNext={onNext} onBack={goBack} />
      )}
    </div>
  );
}
