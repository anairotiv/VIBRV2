import { useNavigate } from 'react-router';
import { useMusic } from '../context/MusicContext';
import { useTheme } from '../context/ThemeContext';
import { motion, useMotionValue, useTransform } from 'motion/react';
import { ChevronDown, Heart, List, SkipBack, SkipForward, Play, Pause } from 'lucide-react';
import { useState, useEffect, useRef, type PointerEvent } from 'react';
import { useRhythm } from '../hooks/useRhythm';

export const NowPlaying = () => {
  const navigate = useNavigate();
  const { currentSong, isPlaying, progress, togglePlay, setProgress, playNext, playPrevious } = useMusic();
  const T = useTheme();
  const { beat } = useRhythm();
  const [glowPulse, setGlowPulse] = useState(false);


  useEffect(() => {
    if (!beat) return;
    setGlowPulse(true);
    const t = setTimeout(() => setGlowPulse(false), 240);
    return () => clearTimeout(t);
  }, [beat]);

  // ── Rotation system ──
  // autoRot: continuously incremented by RAF when playing
  // dragDelta: offset accumulated during current gesture (committed on release)
  // combined = autoRot + dragDelta
  const autoRot = useMotionValue(0);
  const dragDelta = useMotionValue(0);
  const discRotation = useTransform(
    [autoRot, dragDelta] as const,
    ([a, d]: number[]) => a + d
  );

  const rafRef = useRef<number | null>(null);
  const prevTimeRef = useRef<number | null>(null);
  const isDraggingDisc = useRef(false);

  // 33⅓ RPM = 360° per 1800ms
  const DEG_PER_MS = 360 / 10000; // ~6 RPM

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      prevTimeRef.current = null;
      return;
    }
    const tick = (now: number) => {
      if (!isDraggingDisc.current && prevTimeRef.current !== null) {
        autoRot.set(autoRot.get() + DEG_PER_MS * (now - prevTimeRef.current));
      }
      prevTimeRef.current = isDraggingDisc.current ? null : now;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      prevTimeRef.current = null;
    };
  }, [isPlaying, autoRot, DEG_PER_MS]);

  // ── Pointer gesture handler ──
  const isDragging = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const SWIPE_Y = 52;
  const SWIPE_X = 20; // max horizontal allowed for a vertical swipe

  const handlePointerDown = (e: PointerEvent) => {
    isDragging.current = true;
    isDraggingDisc.current = true; // pause auto-rotation
    prevTimeRef.current = null;    // reset so no jump on resume
    startPos.current = { x: e.clientX, y: e.clientY };
    dragDelta.set(0);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    e.preventDefault();
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - startPos.current.x;
    // Rotate in real-time as user drags
    dragDelta.set(dx * 0.55);
    // Scrub progress while dragging
    if (dx > 8)  setProgress(p => Math.min(p + 0.4, 100));
    if (dx < -8) setProgress(p => Math.max(p - 0.4, 0));
  };

  const handlePointerUp = (e: PointerEvent) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    isDraggingDisc.current = false; // resume auto-rotation

    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;

    // Vertical swipe: change track
    if (Math.abs(dy) > SWIPE_Y && Math.abs(dx) < Math.abs(dy) * 0.6) {
      // DOWN = next, UP = prev
      if (dy > 0) playNext();
      else playPrevious();
      dragDelta.set(0);
      return;
    }

    // Horizontal drag: commit rotation permanently into autoRot
    autoRot.set(autoRot.get() + dragDelta.get());
    dragDelta.set(0);
  };

  if (!currentSong) { navigate('/home'); return null; }

  const accent = currentSong.color ?? '#A855F7';

  return (
    <motion.div
      initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className="fixed inset-0 w-full max-w-[390px] mx-auto z-50"
      style={{
        background: T.isDark ? 'rgba(10,8,21,0.92)' : 'rgba(243,241,255,0.92)',
        backdropFilter: 'blur(48px)',
        WebkitBackdropFilter: 'blur(48px)',
      }}
    >
      {/* Accent glow — pulses on beat */}
      <div className="absolute inset-0 pointer-events-none transition-opacity duration-200"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${accent}38, transparent 58%)`,
          opacity: glowPulse ? 1 : 0.5,
        }} />

      <div className="relative z-10 h-full flex flex-col px-6 pt-10 pb-10">

        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.18)', border: '1.5px solid rgba(255,255,255,0.55)', borderRadius: '50%' }}>
            <ChevronDown className="w-5 h-5" style={{ color: T.textSub }} strokeWidth={1.5} />
          </motion.button>
          <div className="text-center">
            <p style={{ color: T.accentLabel, fontSize: 11, letterSpacing: '0.06em' }}>TOCANDO DE</p>
            <p style={{ color: T.text, fontSize: 13, fontWeight: 400 }}>Playlist tocável</p>
          </div>
          <div className="w-10" />
        </div>

        {/* Song info */}
        <div className="text-center mb-8">
          <p style={{ color: T.text, fontSize: 26, fontWeight: 400, lineHeight: 1.2 }}>{currentSong.title}</p>
          <p className="mt-2" style={{ color: T.textSub, fontSize: 16, fontWeight: 300 }}>{currentSong.artist}</p>
          {currentSong.vibe && <p className="mt-2 px-4" style={{ color: T.textMuted, fontSize: 12, fontWeight: 300 }}>{currentSong.vibe}</p>}
        </div>

        {/* Vinyl */}
        <div className="flex-1 flex items-center justify-center mb-8">
          <motion.div
            className="relative w-[268px] h-[268px] cursor-grab active:cursor-grabbing select-none"
            style={{ rotate: discRotation, touchAction: 'none' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            whileTap={{ scale: 0.96 }}
          >
            {/* Glow */}
            <div className="absolute inset-0 rounded-full blur-2xl transition-opacity duration-200"
              style={{ background: accent, opacity: glowPulse ? 0.28 : 0.12 }} />

            {/* Vinyl body */}
            <div className="absolute inset-0 rounded-full shadow-2xl overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #1c1c1c, #060606)' }}>
              {[...Array(10)].map((_, i) => (
                <div key={i} className="absolute inset-0 rounded-full"
                  style={{ margin: `${14 + i * 9}px`, border: '1px solid rgba(255,255,255,0.05)' }} />
              ))}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full"
                style={{ background: accent, opacity: 0.12 }} />

              {/* Center art — tap to play/pause */}
              <motion.div
                onClick={e => { e.stopPropagation(); togglePlay(); }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110px] h-[110px] rounded-full overflow-hidden cursor-pointer"
                style={{ border: '3px solid rgba(255,255,255,0.12)' }}
                whileTap={{ scale: 0.93 }}
              >
                <img src={currentSong.albumArt} alt={currentSong.title} className="w-full h-full object-cover" />
                {!isPlaying && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <div className="border-l-[12px] border-l-white border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent ml-1" />
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Progress */}
        <div className="mb-5">
          <div className="w-full h-1 rounded-full overflow-hidden mb-2" style={{ background: T.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.09)' }}>
            <div className="h-full rounded-full transition-all duration-100"
              style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${accent}, #EC4899)` }} />
          </div>
          <div className="flex justify-between" style={{ color: T.textMuted, fontSize: 11 }}>
            <span>{Math.floor((progress / 100) * 242)}s</span>
            <span>{currentSong.duration}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-6">
          <motion.button whileTap={{ scale: 0.9 }} onClick={playPrevious} className="p-3">
            <SkipBack className="w-5 h-5" style={{ color: T.textSub }} strokeWidth={1.5} />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} onClick={togglePlay}
            className="w-14 h-14 rounded-full flex items-center justify-center text-white"
            style={{ background: `linear-gradient(135deg, ${accent}, #EC4899)` }}>
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5 fill-white" />}
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} onClick={playNext} className="p-3">
            <SkipForward className="w-5 h-5" style={{ color: T.textSub }} strokeWidth={1.5} />
          </motion.button>
        </div>

        <div className="flex items-center justify-center gap-8 mt-4">
          <motion.button whileTap={{ scale: 0.9 }} className="p-3">
            <Heart className="w-5 h-5" style={{ color: T.textMuted }} strokeWidth={1.5} />
          </motion.button>
          <motion.button whileTap={{ scale: 0.9 }} className="p-3">
            <List className="w-5 h-5" style={{ color: T.textMuted }} strokeWidth={1.5} />
          </motion.button>
        </div>

      </div>
    </motion.div>
  );
};
