import { useNavigate } from 'react-router';
import { useTheme } from '../context/ThemeContext';
import { BottomNav } from '../components/BottomNav';
import { mockPlaylists } from '../data/music';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';

export const Playlists = () => {
  const navigate = useNavigate();
  const T = useTheme();
  const G = T.glass;

  return (
    <div className="h-screen w-full max-w-[390px] mx-auto">
      <div className="h-full overflow-y-auto pb-56 px-5 pt-10">

        <div className="flex items-center justify-between mb-10">
          <p style={{ color: T.text, fontSize: 26, fontWeight: 400 }}>Playlists</p>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate('/mood')}
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #A855F7, #EC4899)' }}>
            <Plus className="w-4 h-4 text-white" />
          </motion.button>
        </div>

        <div className="space-y-3">
          {mockPlaylists.map((pl, i) => (
            <motion.div key={pl.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              whileTap={{ scale: 0.98 }} onClick={() => navigate(`/playlist/${pl.id}`)}
              className="flex items-center gap-4 p-4 cursor-pointer" style={{ ...G, borderRadius: 20 }}>
              <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${pl.gradient} flex-shrink-0`} />
              <div className="flex-1 min-w-0">
                <p className="truncate" style={{ color: T.text, fontSize: 15, fontWeight: 400 }}>{pl.name}</p>
                <p className="mt-0.5" style={{ color: T.textSub, fontSize: 12 }}>{pl.songCount} músicas  ·  {pl.energy}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          whileTap={{ scale: 0.98 }} onClick={() => navigate('/mood')}
          className="mt-4 p-6 cursor-pointer flex flex-col items-center text-center gap-3"
          style={{ ...G, borderRadius: 20, border: '1.5px dashed rgba(168,85,247,0.4)' }}>
          <div className="w-11 h-11 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #A855F7, #EC4899)' }}>
            <Plus className="w-5 h-5 text-white" />
          </div>
          <div>
            <p style={{ color: T.text, fontSize: 15, fontWeight: 400 }}>Criar Nova Playlist</p>
            <p className="mt-1" style={{ color: T.textSub, fontSize: 13 }}>Use IA para criar a playlist perfeita</p>
          </div>
        </motion.div>
      </div>
      <BottomNav currentPage="playlists" />
    </div>
  );
};
