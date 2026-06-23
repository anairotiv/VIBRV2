import { motion, AnimatePresence } from 'motion/react';
import { useMusic } from '../context/MusicContext';
import { useTheme } from '../context/ThemeContext';

const MOOD_PAIRS: Record<string, [string, string]> = {
  calm:      ['#3B82F6', '#6366F1'],
  energy:    ['#EC4899', '#F97316'],
  motivation:['#F59E0B', '#EF4444'],
  happy:     ['#FACC15', '#F97316'],
  focus:     ['#10B981', '#3B82F6'],
  melancholy:['#6366F1', '#8B5CF6'],
  relax:     ['#3B82F6', '#10B981'],
};
const DEFAULT_PAIR: [string, string] = ['#A855F7', '#EC4899'];

const BLOB_SHAPES = [
  ['62% 38% 46% 54% / 60% 44% 56% 40%', '38% 62% 54% 46% / 44% 60% 40% 56%', '54% 46% 38% 62% / 56% 40% 60% 44%'],
  ['45% 55% 68% 32% / 38% 52% 48% 62%', '55% 45% 32% 68% / 52% 38% 62% 48%', '68% 32% 55% 45% / 48% 62% 38% 52%'],
  ['70% 30% 50% 50% / 45% 65% 35% 55%', '30% 70% 50% 50% / 65% 45% 55% 35%', '50% 50% 70% 30% / 35% 55% 65% 45%'],
  ['40% 60% 60% 40% / 55% 45% 55% 45%', '60% 40% 40% 60% / 45% 55% 45% 55%', '50% 50% 40% 60% / 60% 40% 50% 50%'],
  ['55% 45% 72% 28% / 60% 40% 50% 50%', '45% 55% 28% 72% / 40% 60% 50% 50%', '72% 28% 45% 55% / 50% 50% 60% 40%'],
];

const BLOBS = [
  { id: 'tl', x: [-16, 38,  6,-28], y: [-10, 24, 42,-18], base: 10, style: { top: -60, left: -60 },   w: 190, h: 185 },
  { id: 'tr', x: [ 16,-38, -6, 28], y: [-14, 32, 18,-28], base: 11, style: { top: -45, right: -60 },   w: 180, h: 175 },
  { id: 'bl', x: [-20, 44, 12,-34], y: [ 14,-28,-38, 20],  base: 12, style: { bottom: -60, left: -50 }, w: 195, h: 190 },
  { id: 'br', x: [ 20,-32,-10, 38], y: [ 12,-38, 28,-22], base: 10, style: { bottom: -45, right: -55 }, w: 185, h: 178 },
  { id: 'cx', x: [ 28,-22, 40,-30], y: [-30, 38,-14, 44],  base: 14, style: { top: '30%', left: '25%' },w: 165, h: 160 },
];

export const LiquidBackground = () => {
  const { currentSong } = useMusic();
  const { bgPage, isDark } = useTheme();

  const mood = currentSong?.mood ?? '';
  const [c1, c2] = MOOD_PAIRS[mood] ?? DEFAULT_PAIR;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" style={{ background: bgPage }}>
      <AnimatePresence mode="sync">
        <motion.div key={currentSong?.id ?? 'default'} className="absolute inset-0"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 1.0 }}>
          {BLOBS.map((b, i) => {
            const shapes = BLOB_SHAPES[i % BLOB_SHAPES.length];
            return (
              <motion.div key={b.id}
                style={{
                  position: 'absolute',
                  width: b.w,
                  height: b.h,
                  background: i % 2 === 0 ? c1 : c2,
                  opacity: isDark ? 0.35 + i * 0.02 : 0.62 + i * 0.02,
                  filter: 'blur(10px)',
                  willChange: 'transform, border-radius',
                  ...b.style,
                }}
                animate={{ x: b.x, y: b.y, borderRadius: shapes }}
                transition={{
                  duration: b.base,
                  delay: i * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  repeatType: 'reverse',
                }}
              />
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
