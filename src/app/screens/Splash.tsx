import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Music } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const Splash = () => {
  const navigate = useNavigate();
  const T = useTheme();

  return (
    <div className="h-screen w-full max-w-[390px] mx-auto flex flex-col items-center justify-between px-8 py-16">
      <div className="flex-1 flex items-center justify-center">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }} className="text-center">

          <motion.div className="mx-auto mb-10 w-24 h-24 rounded-[28px] flex items-center justify-center"
            style={T.glass}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}>
            <Music className="w-10 h-10" style={{ color: '#A855F7' }} strokeWidth={1.5} />
          </motion.div>

          <p style={{ color: T.text, fontSize: 52, fontWeight: 300, letterSpacing: '-0.02em', lineHeight: 1 }}>Vibr</p>
          <p className="mt-3" style={{ color: T.textSub, fontSize: 16, fontWeight: 300 }}>
            Sinta a música do seu jeito
          </p>
        </motion.div>
      </div>

      <motion.button initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => navigate('/home')}
        className="w-full py-4 rounded-2xl text-white"
        style={{ background: 'linear-gradient(135deg, #A855F7, #EC4899)', fontSize: 16, fontWeight: 400 }}>
        Começar
      </motion.button>
    </div>
  );
};
