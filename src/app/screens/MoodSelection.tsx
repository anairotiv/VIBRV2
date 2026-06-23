import { useNavigate } from 'react-router';
import { useTheme } from '../context/ThemeContext';
import { BottomNav } from '../components/BottomNav';
import { moodCards } from '../data/music';
import { motion } from 'motion/react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import { useMemo, useState } from 'react';

const moodMeta: Record<string, { preview: string; bpm: string; description: string; genres: string; orbitLabel: string }> = {
  focus: { preview: 'Foco, 82%', bpm: '74–88 BPM', description: 'Clareza mental, rotina profunda.', genres: 'Lo-fi · Ambient · Piano', orbitLabel: 'FOCO' },
  energy: { preview: 'Energia, 90%', bpm: '124–132 BPM', description: 'Ritmo alto, corpo acordado.', genres: 'Electro · House · Techno', orbitLabel: 'ENERGIA' },
  happy: { preview: 'Alegria, 84%', bpm: '96–112 BPM', description: 'Leveza quente, vibração positiva.', genres: 'Happy pop · Indie · Summer', orbitLabel: 'ALEGRIA' },
  melancholy: { preview: 'Reflexão, 75%', bpm: '64–84 BPM', description: 'Crepúsculo índigo, introspecção profunda.', genres: 'Folk · Slowcore · Neo-soul', orbitLabel: 'REFLEXÃO' },
  motivation: { preview: 'Motivação, 88%', bpm: '112–126 BPM', description: 'Impulso de começo, força gradual.', genres: 'Workout · Power pop · Cinemático', orbitLabel: 'MOTIVAÇÃO' },
  relax: { preview: 'Calma, 80%', bpm: '68–82 BPM', description: 'Respiração lenta, ambiente macio.', genres: 'Calm · Dream pop · Chill', orbitLabel: 'CALMA' },
};

const orbitPositions: Record<string, { x: number; y: number }> = {
  focus: { x: 50, y: 14 },
  energy: { x: 84, y: 33 },
  motivation: { x: 84, y: 67 },
  happy: { x: 50, y: 84 },
  relax: { x: 16, y: 67 },
  melancholy: { x: 16, y: 33 },
};

export const MoodSelection = () => {
  const navigate = useNavigate();
  const T = useTheme();
  const G = T.glass;
  const [selectedMood, setSelectedMood] = useState('melancholy');

  const active = useMemo(() => moodCards.find(m => m.id === selectedMood) ?? moodCards[0], [selectedMood]);
  const meta = moodMeta[active.id] ?? moodMeta.focus;

  return (
    <div className="h-screen w-full max-w-[390px] mx-auto relative overflow-hidden">
      <motion.div
        className="absolute inset-0"
        animate={{
          background: `radial-gradient(circle at 22% 38%, ${active.color}78 0%, ${active.color}30 26%, transparent 58%), linear-gradient(140deg, ${active.color}26, rgba(10,8,21,0.98) 54%, rgba(5,6,14,1))`,
        }}
        transition={{ duration: 0.45 }}
      />

      <div className="relative h-full overflow-y-auto pb-56 px-5 pt-8">
        <div className="flex items-center gap-3 mb-8">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate('/home')}
            className="w-9 h-9 rounded-full flex items-center justify-center" style={{ ...G, borderRadius: '50%' }}>
            <ChevronLeft className="w-4 h-4" style={{ color: T.textSub }} />
          </motion.button>
          <p style={{ color: T.accentLabel, fontSize: 11, letterSpacing: '0.28em' }}>ETAPA 01 · SINTONIZE</p>
        </div>

        <div className="mb-6 pl-1">
          <p style={{ color: T.text, fontSize: 32, fontWeight: 400, lineHeight: 1.08, fontFamily: 'Georgia, serif' }}>
            Como você quer<br />
            <span style={{ color: active.color }}>se sentir agora?</span>
          </p>
        </div>

        <div className="relative mx-auto mb-7" style={{ width: 340, maxWidth: '100%', height: 340 }}>
          {[0, 1, 2].map(i => (
            <div key={i} className="absolute rounded-full pointer-events-none" style={{
              inset: 22 + i * 38,
              border: `1px solid ${active.color}${i === 0 ? '58' : '2c'}`,
            }} />
          ))}
          <div className="absolute rounded-full flex items-center justify-center" style={{
            inset: 132,
            border: `1px solid ${active.color}30`,
            color: `${T.textSub}`,
            fontSize: 11,
            letterSpacing: '0.36em',
          }}>ARRASTE</div>

          {moodCards.map((mood) => {
            const pos = orbitPositions[mood.id] ?? { x: 50, y: 50 };
            const isActive = mood.id === selectedMood;
            const label = moodMeta[mood.id]?.orbitLabel ?? mood.label.toUpperCase();
            return (
              <motion.button key={mood.id}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedMood(mood.id)}
                className="absolute flex flex-col items-center gap-2"
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -50%)' }}>
                <motion.div
                  animate={{ scale: isActive ? 1.7 : 1, boxShadow: isActive ? `0 0 44px ${mood.color}` : `0 0 0 ${mood.color}` }}
                  transition={{ type: 'spring', stiffness: 230, damping: 18 }}
                  className="rounded-full"
                  style={{
                    width: isActive ? 34 : 13,
                    height: isActive ? 34 : 13,
                    background: mood.color,
                    border: isActive ? '10px solid rgba(255,255,255,0.55)' : '0 solid transparent',
                  }}
                />
                <span style={{ color: isActive ? active.color : T.textSub, fontSize: 10, letterSpacing: '0.28em' }}>{label}</span>
              </motion.button>
            );
          })}
        </div>

        <motion.div key={selectedMood} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          className="p-5 mb-5" style={{ ...G, borderRadius: 28, border: `1px solid ${active.color}45` }}>
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p style={{ color: T.accentLabel, fontSize: 10, letterSpacing: '0.28em', marginBottom: 10 }}>PRÉVIA DA EXPERIÊNCIA</p>
              <p style={{ color: active.color, fontSize: 25, fontWeight: 400, fontFamily: 'Georgia, serif' }}>{meta.preview}</p>
            </div>
            <span className="px-3 py-1 rounded-full" style={{ background: `${active.color}30`, color: T.text, fontSize: 12 }}>{meta.bpm}</span>
          </div>
          <p style={{ color: T.textSub, fontSize: 13, lineHeight: 1.55, marginBottom: 14 }}>{meta.description}</p>
          <p style={{ color: T.textSub, fontSize: 12 }}>✧ {meta.genres}</p>
        </motion.div>

        <motion.button whileTap={{ scale: 0.98 }}
          onClick={() => navigate(`/playlist/${active.id}`, { state: { generating: true } })}
          className="w-full py-4 px-6 rounded-full flex items-center justify-between"
          style={{ background: `linear-gradient(135deg, ${active.color}, #A855F7)`, color: '#080712', fontSize: 15, fontWeight: 500 }}>
          Gerar experiência
          <ArrowRight className="w-5 h-5" />
        </motion.button>
      </div>
      <BottomNav currentPage="home" />
    </div>
  );
};
