import { useTheme } from '../context/ThemeContext';
import { BottomNav } from '../components/BottomNav';
import { motion } from 'motion/react';
import { Heart, Clock, TrendingUp, Moon, Sun } from 'lucide-react';

export const Profile = () => {
  const T = useTheme();
  const G = { ...T.glass, borderRadius: 20 };
  const bar = T.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

  const stats = [
    { label: 'Músicas', value: '1.234', icon: Clock },
    { label: 'Playlists', value: '12', icon: TrendingUp },
    { label: 'Favoritas', value: '89', icon: Heart },
  ];

  return (
    <div className="h-screen w-full max-w-[390px] mx-auto">
      <div className="h-full overflow-y-auto pb-56 px-5 pt-10">

        {/* Header + dark mode toggle */}
        <div className="flex items-center justify-between mb-10">
          <p style={{ color: T.text, fontSize: 26, fontWeight: 400 }}>Perfil</p>
          <motion.button whileTap={{ scale: 0.9 }} onClick={T.toggle}
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={G}>
            {T.isDark
              ? <Sun className="w-5 h-5" style={{ color: '#F59E0B' }} strokeWidth={1.5} />
              : <Moon className="w-5 h-5" style={{ color: '#6366F1' }} strokeWidth={1.5} />
            }
          </motion.button>
        </div>

        {/* Profile hero */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="p-6 mb-6 text-center"
          style={{ ...G, borderRadius: 28, border: '1.5px solid rgba(168,85,247,0.35)', background: T.isDark ? 'rgba(168,85,247,0.12)' : 'rgba(168,85,247,0.07)' }}>
          <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center text-3xl font-bold text-white"
            style={{ width: 72, height: 72, background: 'linear-gradient(135deg, #A855F7, #EC4899)', boxShadow: '0 6px 20px rgba(168,85,247,0.4)' }}>
            L
          </div>
          <p style={{ color: T.text, fontSize: 20, fontWeight: 400 }}>Lucas Silva</p>
          <p className="mt-1" style={{ color: T.textSub, fontSize: 13 }}>@lucasmusic</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-7">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="p-4 text-center" style={G}>
                <Icon className="w-4 h-4 mx-auto mb-2" style={{ color: '#A855F7' }} />
                <p style={{ color: T.text, fontSize: 18, fontWeight: 400 }}>{s.value}</p>
                <p className="mt-0.5" style={{ color: T.textMuted, fontSize: 10 }}>{s.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Top moods */}
        <p style={{ color: T.text, fontSize: 15, fontWeight: 400, marginBottom: 12 }}>Humores favoritos</p>
        <div className="space-y-2">
          {[
            { mood: 'Focado',    pct: 35, color: '#10B981' },
            { mood: 'Animado',   pct: 28, color: '#EC4899' },
            { mood: 'Relaxando', pct: 22, color: '#3B82F6' },
          ].map(item => (
            <div key={item.mood} className="p-4" style={G}>
              <div className="flex items-center justify-between mb-2.5">
                <p style={{ color: T.text, fontSize: 14, fontWeight: 400 }}>{item.mood}</p>
                <p style={{ color: T.textMuted, fontSize: 12 }}>{item.pct}%</p>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: bar }}>
                <div className="h-full rounded-full" style={{ width: `${item.pct}%`, background: item.color }} />
              </div>
            </div>
          ))}
        </div>

      </div>
      <BottomNav currentPage="profile" />
    </div>
  );
};
