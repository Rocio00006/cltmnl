import { useState, useEffect, useRef } from 'react';
import './Intro.css';

import envelopeClosed from '../../assets/envelope-closed.svg';

const SECRET_CODE = '0817';

type Stage = 'envelope-closed' | 'envelope-opening' | 'pin-entry';

export default function Intro({ onSuccess, onBack }: { onSuccess: () => void; onBack?: () => void }) {
  const [stage, setStage] = useState<Stage>('envelope-closed');
  const [pin, setPin] = useState('');
  const [shake, setShake] = useState(false);
  const [successAnim, setSuccessAnim] = useState(false);

  // Typewriter
  const sealText = 'Para\nMajo';
  const [displayed, setDisplayed] = useState('');
  const [sealDone, setSealDone] = useState(false);

  const openSound    = useRef<HTMLAudioElement | null>(null);
  const keySound     = useRef<HTMLAudioElement | null>(null);
  const successSound = useRef<HTMLAudioElement | null>(null);
  const errorSound   = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayed(sealText.slice(0, i));
      if (i >= sealText.length) {
        clearInterval(interval);
        setSealDone(true);
      }
    }, 110);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    openSound.current    = new Audio('/src/assets/sounds/open.mp3');
    keySound.current     = new Audio('/src/assets/sounds/key-press.mp3');
    successSound.current = new Audio('/src/assets/sounds/success.mp3');
    errorSound.current   = new Audio('/src/assets/sounds/error.mp3');
  }, []);

  const playSound = (ref: React.RefObject<HTMLAudioElement | null>) => {
    if (ref.current) {
      ref.current.currentTime = 0;
      ref.current.play().catch(() => {});
    }
  };

  const handleEnvelopeClick = () => {
    if (stage !== 'envelope-closed') return;
    setStage('envelope-opening');
    playSound(openSound);
    setTimeout(() => setStage('pin-entry'), 900);
  };

  const handleKey = (digit: string) => {
    if (pin.length >= 4) return;
    playSound(keySound);
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      setTimeout(() => {
        if (next === SECRET_CODE) {
          playSound(successSound);
          setSuccessAnim(true);
          setTimeout(onSuccess, 1200);
        } else {
          playSound(errorSound);
          setShake(true);
          setTimeout(() => { setShake(false); setPin(''); }, 700);
        }
      }, 200);
    }
  };

  const handleDelete = () => {
    if (pin.length === 0) return;
    playSound(keySound);
    setPin(p => p.slice(0, -1));
  };

  const keys = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  return (
    <div className="intro-root">

      {/* ── CLOSED / OPENING ENVELOPE ── */}
      {(stage === 'envelope-closed' || stage === 'envelope-opening') && (
        <div
          className={`envelope-scene ${stage === 'envelope-closed' ? 'slide-in' : 'opening'}`}
          onClick={handleEnvelopeClick}
          role="button"
          aria-label="Abrir carta"
        >
          <div className="seal-wrapper">
            <img src={envelopeClosed} alt="Sobre" className="envelope-img" />

            {/* Wax seal with typewriter text */}
            <div className={`seal ${sealDone ? 'seal--done' : ''}`}>
              <div className="seal-inner">
                {displayed.split('\n').map((line, i) => (
                  <span key={i} className={i === 0 ? 'seal-para' : 'seal-name'}>
                    {line}
                  </span>
                ))}
                {!sealDone && <span className="seal-cursor">|</span>}
              </div>
            </div>
          </div>

          {stage === 'envelope-closed' && (
            <p className="tap-hint">Toca para abrir</p>
          )}
        </div>
      )}

      {/* ── PIN ENTRY ── */}
      {stage === 'pin-entry' && (
        <div className={`pin-scene ${successAnim ? 'success-burst' : ''}`}>
          <div className="pin-card">
            <p className="pin-label">Ingresa el<br />código secreto</p>

            <div className={`pin-dots ${shake ? 'shake' : ''}`}>
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} className={`pin-dot ${i < pin.length ? 'filled' : ''}`} />
              ))}
            </div>

            <div className="keypad">
              {keys.map((k, i) => (
                <button
                  key={i}
                  className={`key-btn ${k === '' ? 'key-btn--empty' : ''} ${k === '⌫' ? 'key-btn--delete' : ''}`}
                  onClick={() => k === '⌫' ? handleDelete() : k !== '' ? handleKey(k) : undefined}
                  disabled={k === ''}
                  aria-label={k === '⌫' ? 'Borrar' : k}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>

          {/* Back arrow inside PIN */}
          <button
            className="nav-arrow nav-arrow--back"
            onClick={() => { setPin(''); setStage('envelope-closed'); }}
            aria-label="Volver al sobre"
          >
            ←
          </button>
        </div>
      )}

      {/* Back arrow on envelope screen (if parent provides onBack) */}
      {stage === 'envelope-closed' && onBack && (
        <button className="nav-arrow nav-arrow--back" onClick={onBack} aria-label="Volver">
          ←
        </button>
      )}

    </div>
  );
}
