import React, { useRef, useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';
import { useNavigate, useLocation } from 'react-router';
import { useMusic } from '../context/MusicContext';
import { useTheme } from '../context/ThemeContext';
import { mockSongs } from '../data/music';
import { Home, Search, List, User } from 'lucide-react';

// Shared glass style used across all screens
export const GLASS: React.CSSProperties = {
  background: 'rgba(255,255,255,0.12)',
  backdropFilter: 'blur(28px)',
  WebkitBackdropFilter: 'blur(28px)',
  border: '1.5px solid rgba(255,255,255,0.55)',
};

const DISC_SIZE = 160;
// Extra pixels above disc to avoid clipping the ring shadow
const CLIP_PAD_TOP = 6;
const CLIP_H = DISC_SIZE / 2 + CLIP_PAD_TOP;
const RIM_H = 10;
const CRATE_H = 80;

// glass style computed at render time from theme (see inside component)

export const BottomNav = ({ currentPage }: { currentPage?: string }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentSong, isPlaying, playNext, playPrevious } = useMusic();
  const T = useTheme();
  const isNowPlaying = location.pathname === '/now-playing';
  const accentColor = currentSong?.color ?? '#A855F7';
  const BORDER = `1.5px solid ${T.glassBorderColor}`;
  const inactiveColor = T.isDark ? T.textMuted : 'rgba(23,18,47,0.62)';

  // Only vertical drag → track change
  const dragY = useMotionValue(0);
  // Horizontal drag → visual rotation (no track change)
  const dragX = useMotionValue(0);
  // Accumulating rotation: auto-spin when playing + drag contribution
  const autoRot = useMotionValue(0);
  const discRotation = useTransform(
    [autoRot, dragX] as const,
    ([a, dx]: number[]) => a + (dx / 180) * 280
  );
  const rafRef = useRef<number | null>(null);
  const prevTimeRef = useRef<number | null>(null);
  const isDraggingDisc = useRef(false);
  const DEG_PER_MS = 360 / 10000; // ~6 RPM — slow, natural-looking vinyl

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

  const isDragging = useRef(false);
  const wasDrag = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const swapping = useRef(false);

  const navItems = [
    { id: 'home',   label: 'Home',   icon: Home,   path: '/home' },
    { id: 'search', label: 'Buscar', icon: Search, path: '/search' },
    { id: 'listas', label: 'Listas', icon: List,   path: '/playlists' },
    { id: 'perfil', label: 'Perfil', icon: User,   path: '/profile' },
  ];

  if (isNowPlaying) return null;

  const getNextSong = () => {
    if (!currentSong) return null;
    const idx = mockSongs.findIndex(s => s.id === currentSong.id);
    return mockSongs[(idx + 1) % mockSongs.length];
  };
  const nextSong = getNextSong();

  // Swipe DOWN → next: disc drops into crate
  const doNext = () => {
    if (swapping.current) return;
    swapping.current = true;
    animate(dragY, DISC_SIZE * 1.1, { duration: 0.24, ease: [0.4, 0, 1, 1] });
    setTimeout(() => {
      playNext();
      dragX.set(0);
      dragY.set(-DISC_SIZE * 1.1);
      animate(dragY, 0, { type: 'spring', stiffness: 220, damping: 26 });
      setTimeout(() => { swapping.current = false; }, 500);
    }, 240);
  };

  // Swipe UP → prev: disc rises out
  const doPrev = () => {
    if (swapping.current) return;
    swapping.current = true;
    animate(dragY, -DISC_SIZE * 1.1, { duration: 0.24, ease: [0.4, 0, 1, 1] });
    setTimeout(() => {
      playPrevious();
      dragX.set(0);
      dragY.set(DISC_SIZE * 1.1);
      animate(dragY, 0, { type: 'spring', stiffness: 220, damping: 26 });
      setTimeout(() => { swapping.current = false; }, 500);
    }, 240);
  };

  const snapBack = () => {
    // Commit the horizontal drag contribution into autoRot so rotation persists
    const dragContrib = (dragX.get() / 180) * 280;
    autoRot.set(autoRot.get() + dragContrib);
    dragX.set(0); // instant, no animation
    animate(dragY, 0, { type: 'spring', stiffness: 400, damping: 36 });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (swapping.current) return;
    dragX.stop();
    dragY.stop();
    isDraggingDisc.current = true;
    prevTimeRef.current = null;
    isDragging.current = true;
    wasDrag.current = false;
    startPos.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    e.preventDefault();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - startPos.current.x;
    const dy = e.clientY - startPos.current.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) wasDrag.current = true;
    dragX.set(dx * 0.7);
    dragY.set(dy * 0.7);
  };

  const handlePointerUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    isDraggingDisc.current = false;
    const dy = dragY.get() / 0.7;
    const dx = dragX.get() / 0.7;

    // Only vertical gestures change tracks
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 55) {
      if (dy > 0) doNext();
      else doPrev();
    } else {
      // Horizontal: just snap back, no track change
      snapBack();
    }
  };

  const NavButton = ({ item }: { item: typeof navItems[0] }) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;
    return (
      <button
        onClick={() => navigate(item.path)}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: 3, minHeight: 48, padding: '4px 0',
          background: 'none', border: 'none', cursor: 'pointer',
        }}
      >
        <Icon
          size={20}
          color={isActive ? accentColor : inactiveColor}
          strokeWidth={isActive ? 2.2 : 1.7}
        />
        <span style={{
          fontSize: 10, fontFamily: '"DM Sans", sans-serif',
          color: isActive ? accentColor : inactiveColor,
          letterSpacing: '0.02em',
        }}>
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <div
      className="fixed bottom-0"
      style={{
        zIndex: 50, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 390,
        paddingBottom: 12, paddingLeft: 12, paddingRight: 12,
      }}
    >
      <div style={{ position: 'relative' }}>

        {/* ── Clip zone: hides disc's lower half ── */}
        <div style={{
          height: CLIP_H, overflow: 'hidden', position: 'relative',
        }}>
          {/* Shadow disc: next song behind current */}
          {nextSong && (
            <div style={{
              position: 'absolute',
              width: DISC_SIZE * 0.87, height: DISC_SIZE * 0.87,
              top: CLIP_PAD_TOP + (DISC_SIZE - DISC_SIZE * 0.87) / 2 - 10,
              left: '50%', marginLeft: -(DISC_SIZE * 0.87) / 2,
              borderRadius: '50%', overflow: 'hidden',
              opacity: 0.38, pointerEvents: 'none',
            }}>
              <img src={nextSong.albumArt} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.3)', borderRadius: '50%' }} />
            </div>
          )}

          {/* Current disc */}
          <motion.div
            style={{
              position: 'absolute',
              top: CLIP_PAD_TOP, left: '50%', marginLeft: -DISC_SIZE / 2,
              width: DISC_SIZE, height: DISC_SIZE,
              y: dragY, rotate: discRotation,
              cursor: 'grab', touchAction: 'none', userSelect: 'none',
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={() => { if (!wasDrag.current) navigate('/now-playing'); }}
          >
            <div style={{
              width: '100%', height: '100%', borderRadius: '50%',
              overflow: 'hidden', position: 'relative',
              boxShadow: '0 0 0 3px rgba(255,255,255,0.8), 0 6px 32px rgba(0,0,0,0.18)',
            }}>
              <motion.img
                src={currentSong?.albumArt}
                alt={currentSong?.title ?? ''}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                animate={isPlaying ? { rotate: 360 } : {}}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              />
              {/* Vinyl grooves */}
              <div style={{
                position: 'absolute', inset: 0, borderRadius: '50%', pointerEvents: 'none',
                background: [
                  'radial-gradient(circle, transparent 19%, rgba(0,0,0,0.5) 19.5%, rgba(0,0,0,0.5) 20.5%, transparent 21%)',
                  'radial-gradient(circle, transparent 33%, rgba(0,0,0,0.25) 33.5%, rgba(0,0,0,0.25) 34.5%, transparent 35%)',
                  'radial-gradient(circle, transparent 47%, rgba(0,0,0,0.18) 47.5%, rgba(0,0,0,0.18) 48.5%, transparent 49%)',
                  'radial-gradient(circle, transparent 61%, rgba(0,0,0,0.12) 61.5%, rgba(0,0,0,0.12) 62.5%, transparent 63%)',
                ].join(', '),
              }} />
              {/* Spindle */}
              <div style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%,-50%)',
                width: 22, height: 22, borderRadius: '50%',
                background: 'rgba(255,255,255,0.9)',
                border: '2px solid rgba(0,0,0,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                pointerEvents: 'none',
              }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: 'rgba(0,0,0,0.2)' }} />
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── Crate: glass style ── */}

        {/* Top rim — use individual border sides to avoid shorthand conflict */}
        <div style={{
          height: RIM_H,
          background: T.glass.background,
          backdropFilter: T.glass.backdropFilter,
          WebkitBackdropFilter: T.glass.WebkitBackdropFilter,
          borderRadius: `${RIM_H}px ${RIM_H}px 0 0`,
          borderTop: BORDER,
          borderLeft: BORDER,
          borderRight: BORDER,
          borderBottom: 'none',
          boxShadow: T.isDark ? 'inset 0 1px 0 rgba(255,255,255,0.22)' : 'inset 0 1px 0 rgba(255,255,255,0.95)',
        }} />

        {/* Crate body */}
        <div style={{
          height: CRATE_H,
          background: T.glass.background,
          backdropFilter: T.glass.backdropFilter,
          WebkitBackdropFilter: T.glass.WebkitBackdropFilter,
          borderTop: 'none',
          borderLeft: BORDER,
          borderRight: BORDER,
          borderBottom: BORDER,
          borderRadius: '0 0 22px 22px',
          boxShadow: T.isDark ? '0 12px 36px rgba(0,0,0,0.40), inset 0 -1px 0 rgba(255,255,255,0.12)' : '0 12px 36px rgba(70,50,120,0.18), inset 0 -1px 0 rgba(255,255,255,0.75)',
          display: 'flex', alignItems: 'center',
        }}>
          {navItems.map(item => <NavButton key={item.id} item={item} />)}
        </div>

      </div>
    </div>
  );
};

export default BottomNav;
