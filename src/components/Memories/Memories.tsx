import { useState, useRef, useCallback } from 'react';
import './Memories.css';
import { memories } from './memoriesData';
import memoriesBg from '../../assets/memories-bg.jpg';

interface MemoriesProps {
  onNext?: () => void;
  onBack?: () => void;
}

/* ── Intro screen ── */
function MemoriesIntro({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="mem-intro" onClick={onContinue} role="button" aria-label="Continuar">
      <div className="mem-intro__blob">
        <p className="mem-intro__text">
          Empecemos<br />
          recordando<br />
          lindos<br />
          momentos...
        </p>
      </div>
      <span className="mem-intro__hint">Toca para continuar</span>
    </div>
  );
}

/* ── Polaroid card ── */
function Polaroid({ memory }: { memory: typeof memories[0] }) {
  return (
    <div className="polaroid">
      <div className="polaroid__photo">
        <img src={memory.photo} alt={memory.place} />
      </div>
      <div className="polaroid__info">
        <p className="polaroid__date">{memory.date}</p>
        <p className="polaroid__place">
          <span className="polaroid__label">Lugar:</span> {memory.place}
        </p>
        <p className="polaroid__note">
          <span className="polaroid__label">Note:</span> {memory.note}
        </p>
      </div>
    </div>
  );
}

/* ── Carousel screen ── */
function MemoriesCarousel({ onNext, onBack }: { onNext?: () => void; onBack?: () => void }) {
  const [current, setCurrent] = useState(0);
  const [animState, setAnimState] = useState<{ key: number; dir: 'left' | 'right' }>({
    key: 0,
    dir: 'left',
  });
  const total = memories.length;

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const goTo = useCallback((next: number, direction: 'left' | 'right') => {
    setAnimState(s => ({ key: s.key + 1, dir: direction }));
    setCurrent(next);
  }, []);

  const prev = () => {
    if (current === 0) { onBack?.(); return; }
    goTo(current - 1, 'right');
  };

  const next = () => {
    if (current === total - 1) { onNext?.(); return; }
    goTo(current + 1, 'left');
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      dx < 0 ? next() : prev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <div
      className="mem-carousel"
      style={{ backgroundImage: `url(${memoriesBg})` }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="mem-carousel__stage">
        <div
          key={animState.key}
          className={`mem-carousel__card-wrap mem-carousel__card-wrap--${animState.dir}`}
        >
          <Polaroid memory={memories[current]} />
        </div>
      </div>

      <div className="mem-carousel__nav">
        <button className="mem-nav-btn" onClick={prev} aria-label="Anterior">←</button>

        <div className="mem-dots">
          {memories.map((_, i) => (
            <button
              key={i}
              className={`mem-dot ${i === current ? 'mem-dot--active' : ''}`}
              onClick={() => goTo(i, i > current ? 'left' : 'right')}
              aria-label={`Ir a foto ${i + 1}`}
            />
          ))}
        </div>

        <button className="mem-nav-btn" onClick={next} aria-label="Siguiente">→</button>
      </div>
    </div>
  );
}

/* ── Main export ── */
export default function Memories({ onNext, onBack }: MemoriesProps) {
  const [phase, setPhase] = useState<'intro' | 'carousel'>('intro');

  return (
    <div className="memories-root">
      {phase === 'intro' && (
        <MemoriesIntro onContinue={() => setPhase('carousel')} />
      )}
      {phase === 'carousel' && (
        <MemoriesCarousel
          onNext={onNext}
          onBack={() => setPhase('intro')}
        />
      )}
    </div>
  );
}
