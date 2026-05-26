import { useState, useEffect, useRef, useCallback } from 'react';
import './Music.css';
import { songs } from './songsData';
import musicBg from '../../assets/music-bg.jpg';

interface MusicProps {
  onNext?: () => void;
  onBack?: () => void;
}

/* ── Helpers ── */
function formatTime(seconds: number): string {
  if (isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/* ══════════════════════════════════════════
   Intro phase
══════════════════════════════════════════ */
const INTRO_LINES = ['¿Qué', 'recuerdas al', 'escuchar', 'esto?'];

function useTypewriter(lines: string[], charDelay = 70, lineDelay = 300) {
  // Initialize with empty strings so displayed[i] is always a string, never undefined
  const [displayed, setDisplayed] = useState<string[]>(() => lines.map(() => ''));
  const [done, setDone] = useState(false);

  // Use refs for loop counters so they survive StrictMode double-invoke
  const liRef = useRef(0);
  const ciRef = useRef(0);

  useEffect(() => {
    // Reset
    liRef.current = 0;
    ciRef.current = 0;
    setDisplayed(lines.map(() => ''));
    setDone(false);

    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const li = liRef.current;
      const ci = ciRef.current;

      if (li >= lines.length) {
        setDone(true);
        return;
      }

      const nextCi = ci + 1;
      ciRef.current = nextCi;

      const currentLi = li; // capture for closure
      setDisplayed(prev => {
        const n = [...prev];
        n[currentLi] = lines[currentLi].slice(0, nextCi);
        return n;
      });

      if (nextCi < lines[li].length) {
        timer = setTimeout(tick, charDelay);
      } else {
        liRef.current = li + 1;
        ciRef.current = 0;
        timer = setTimeout(tick, lineDelay);
      }
    };

    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line

  return { displayed, done };
}

function MusicIntro({ onContinue }: { onContinue: () => void }) {
  const { displayed, done } = useTypewriter(INTRO_LINES);
  const [leaving, setLeaving] = useState(false);

  const handleClick = () => {
    if (!done) return;
    setLeaving(true);
    setTimeout(onContinue, 650);
  };

  return (
    <div
      className={`mu-phase mu-intro ${leaving ? 'mu-phase--leave' : ''}`}
      onClick={handleClick}
      role="button"
    >
      <div className="mu-tw">
        {INTRO_LINES.map((_, i) => (
          <span key={i} className={`mu-tw__line ${displayed[i] !== undefined ? 'mu-tw__line--on' : ''}`}>
            {displayed[i] ?? ''}
          </span>
        ))}
      </div>
      <p className={`mu-hint ${done ? 'mu-hint--on' : ''}`}>Toca para escuchar ✦</p>
    </div>
  );
}

/* ══════════════════════════════════════════
   Player phase
══════════════════════════════════════════ */
function MusicPlayer({ onNext, onBack }: { onNext?: () => void; onBack?: () => void }) {
  const [currentIdx, setCurrentIdx]   = useState(0);
  const [isPlaying,  setIsPlaying]    = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration,    setDuration]    = useState(0);
  const [coverAnim,   setCoverAnim]   = useState(false);
  const [coverKey,    setCoverKey]    = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef   = useRef<number | null>(null);

  const song = songs[currentIdx];

  /* ── Audio setup ── */
  useEffect(() => {
    const audio = new Audio(song.src);
    audio.preload = 'metadata';
    audioRef.current = audio;

    audio.addEventListener('loadedmetadata', () => setDuration(audio.duration));
    audio.addEventListener('ended', handleEnded);

    setCurrentTime(0);
    setDuration(0);

    if (isPlaying) {
      audio.play().catch(() => {});
      startRaf(audio);
    }

    return () => {
      audio.pause();
      audio.src = '';
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [currentIdx]); // eslint-disable-line

  /* ── RAF progress ── */
  const startRaf = (audio: HTMLAudioElement) => {
    const loop = () => {
      setCurrentTime(audio.currentTime);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };
  const stopRaf = () => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  };

  /* ── Ended ── */
  const handleEnded = useCallback(() => {
    stopRaf();
    setIsPlaying(false);
    setCurrentIdx(prev => {
      const next = prev + 1;
      if (next >= songs.length) {
        // Last song finished → go to next component after short delay
        setTimeout(() => onNext?.(), 800);
        return prev;
      }
      return next;
    });
  }, [onNext]);

  /* ── Re-attach ended listener when idx changes ── */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.addEventListener('ended', handleEnded);
    return () => audio.removeEventListener('ended', handleEnded);
  }, [handleEnded]);

  /* ── Play / Pause ── */
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      stopRaf();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {});
      startRaf(audio);
      setIsPlaying(true);
    }
  };

  /* ── Prev / Next ── */
  const changeTrack = (dir: 'prev' | 'next') => {
    stopRaf();
    setIsPlaying(false);
    setCoverAnim(false);
    setCoverKey(k => k + 1);
    setTimeout(() => setCoverAnim(true), 50);

    setCurrentIdx(prev => {
      if (dir === 'prev') return Math.max(0, prev - 1);
      const next = prev + 1;
      if (next >= songs.length) { onNext?.(); return prev; }
      return next;
    });
  };

  /* Auto-play on track change if was playing */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !isPlaying) return;
    audio.play().catch(() => {});
    startRaf(audio);
  }, [currentIdx]); // eslint-disable-line

  /* ── Seek ── */
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const val = parseFloat(e.target.value);
    audio.currentTime = val;
    setCurrentTime(val);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="mu-phase mu-player" style={{ backgroundImage: `url(${musicBg})` }}>
      <div className="mu-player__overlay" />

      <div className="mu-card">
        {/* Cover art */}
        <div className="mu-cover-wrap">
          <img
            key={coverKey}
            src={song.cover}
            alt={song.title}
            className={`mu-cover ${isPlaying ? 'mu-cover--spin' : ''} ${coverKey > 0 ? 'mu-cover--swap' : 'mu-cover--enter'}`}
          />
          {/* Reflection */}
          <div className="mu-cover-reflection" style={{ backgroundImage: `url(${song.cover})` }} />
        </div>

        {/* Times */}
        <div className="mu-times">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        {/* Title */}
        <div className="mu-title-wrap">
          <p className="mu-song-title">{song.title}</p>
          <p className="mu-song-artist">{song.artist}</p>
        </div>

        {/* Progress bar */}
        <div className="mu-progress-wrap">
          <div className="mu-progress-track">
            <div className="mu-progress-fill" style={{ width: `${progress}%` }} />
            <div className="mu-progress-thumb" style={{ left: `${progress}%` }} />
          </div>
          <input
            type="range"
            className="mu-progress-input"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Progreso"
          />
        </div>

        {/* Controls */}
        <div className="mu-controls">
          <button
            className="mu-ctrl mu-ctrl--skip"
            onClick={() => changeTrack('prev')}
            aria-label="Anterior"
            disabled={currentIdx === 0}
          >
            ◀◀
          </button>

          <button
            className={`mu-ctrl mu-ctrl--play ${isPlaying ? 'mu-ctrl--playing' : ''}`}
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
          >
            <span className="mu-ctrl__icon">
              {isPlaying
                ? <span className="mu-pause-icon"><span/><span/></span>
                : <span className="mu-play-icon" />
              }
            </span>
          </button>

          <button
            className="mu-ctrl mu-ctrl--skip"
            onClick={() => changeTrack('next')}
            aria-label="Siguiente"
            disabled={currentIdx === songs.length - 1}
          >
            ▶▶
          </button>
        </div>

        {/* Track dots */}
        <div className="mu-dots">
          {songs.map((_, i) => (
            <button
              key={i}
              className={`mu-dot ${i === currentIdx ? 'mu-dot--active' : ''}`}
              onClick={() => { stopRaf(); setIsPlaying(false); setCoverKey(k => k+1); setCurrentIdx(i); }}
              aria-label={`Canción ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Nav arrows */}
      <div className="mu-nav">
        <button className="mu-nav-btn" onClick={onBack}  aria-label="Volver">←</button>
        {onNext && (
          <button className="mu-nav-btn" onClick={onNext} aria-label="Siguiente">→</button>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   Main export
══════════════════════════════════════════ */
export default function Music({ onNext, onBack }: MusicProps) {
  const [phase, setPhase] = useState<'intro' | 'player'>('intro');

  return (
    <div className="music-root">
      {phase === 'intro'  && <MusicIntro  onContinue={() => setPhase('player')} />}
      {phase === 'player' && <MusicPlayer onNext={onNext} onBack={() => setPhase('intro')} />}
    </div>
  );
}
