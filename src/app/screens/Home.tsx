import { useNavigate } from 'react-router';
import { moodCards } from '../data/music';
import { BottomNav } from '../components/BottomNav';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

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

const nearestMood = (x: number, y: number) => {
  let closest = 'melancholy';
  let best = Number.POSITIVE_INFINITY;
  Object.entries(orbitPositions).forEach(([id, pos]) => {
    const distance = Math.hypot(pos.x - x, pos.y - y);
    if (distance < best) {
      best = distance;
      closest = id;
    }
  });
  return closest;
};

export const Home = () => {
  const navigate = useNavigate();
  // A home sempre usa uma atmosfera escura. Estas cores garantem leitura mesmo no modo claro.
  const H = {
    text: '#F7F4FF',
    textSub: 'rgba(247,244,255,0.72)',
    textMuted: 'rgba(247,244,255,0.48)',
    accentLabel: 'rgba(247,244,255,0.58)',
    glass: {
      background: 'rgba(16,14,34,0.72)',
      backdropFilter: 'blur(28px)',
      WebkitBackdropFilter: 'blur(28px)',
      border: '1.5px solid rgba(255,255,255,0.14)',
      boxShadow: '0 16px 45px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.10)',
    } as CSSProperties,
  };
  const orbitRef = useRef<HTMLDivElement | null>(null);
  const [selectedMood, setSelectedMood] = useState('melancholy');
  const [dragPoint, setDragPoint] = useState(orbitPositions.melancholy);

  const active = useMemo(() => moodCards.find(m => m.id === selectedMood) ?? moodCards[0], [selectedMood]);
  const meta = moodMeta[active.id] ?? moodMeta.focus;
  const G = { ...H.glass, borderRadius: 20 };

  const movePointer = (clientX: number, clientY: number) => {
    const rect = orbitRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(8, Math.min(92, ((clientY - rect.top) / rect.height) * 100));
    setDragPoint({ x, y });
    setSelectedMood(nearestMood(x, y));
  };

  return (
    <div className="h-screen w-full max-w-[390px] mx-auto relative overflow-hidden">
      <motion.div
        className="absolute inset-0"
        animate={{
          background: `radial-gradient(circle at ${dragPoint.x}% ${dragPoint.y}%, ${active.color}66 0%, ${active.color}28 28%, transparent 58%), linear-gradient(145deg, rgba(18,14,42,0.98), rgba(7,7,18,1) 58%, rgba(3,4,10,1))`,
        }}
        transition={{ duration: 0.22 }}
      />

      <div className="relative h-full overflow-y-auto pb-56 px-5 pt-9">
        <div className="flex items-center gap-3 mb-7">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${active.color}, #A855F7)`, fontWeight: 400 }}>
            V
          </div>
          <div>
            <p style={{ color: H.accentLabel, fontSize: 11, letterSpacing: '0.24em' }}>VIBR · SINTONIZE</p>
            <p style={{ color: H.text, fontSize: 17, fontWeight: 300 }}>Sua frequência agora</p>
          </div>
        </div>

        <div className="mb-5 pl-1">
          <p style={{ color: H.text, fontSize: 32, fontWeight: 400, lineHeight: 1.08, fontFamily: 'Georgia, serif' }}>
            Como você<br />
            <span style={{ color: active.color }}>se sente hoje?</span>
          </p>
          <p className="mt-3" style={{ color: H.textSub, fontSize: 13, lineHeight: 1.55 }}>
            Arraste o ponto pela órbita para traduzir seu estado em uma experiência sonora.
          </p>
        </div>

        <div
          ref={orbitRef}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            movePointer(event.clientX, event.clientY);
          }}
          onPointerMove={(event) => {
            if (event.buttons === 1 || event.pointerType === 'touch') movePointer(event.clientX, event.clientY);
          }}
          className="relative mx-auto mb-6 touch-none select-none"
          style={{ width: 340, maxWidth: '100%', height: 340 }}
        >
          {[0, 1, 2].map(i => (
            <div key={i} className="absolute rounded-full pointer-events-none" style={{
              inset: 22 + i * 38,
              border: `1px solid ${active.color}${i === 0 ? '58' : '2c'}`,
            }} />
          ))}
          <div className="absolute rounded-full flex items-center justify-center pointer-events-none" style={{
            inset: 132,
            border: `1px solid ${active.color}30`,
            color: H.textMuted,
            fontSize: 11,
            letterSpacing: '0.36em',
          }}>ARRASTE</div>

          {moodCards.map((mood) => {
            const pos = orbitPositions[mood.id] ?? { x: 50, y: 50 };
            const isActive = mood.id === selectedMood;
            const label = moodMeta[mood.id]?.orbitLabel ?? mood.label.toUpperCase();
            return (
              <button key={mood.id}
                onClick={() => { setSelectedMood(mood.id); setDragPoint(pos); }}
                className="absolute flex flex-col items-center gap-2"
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -50%)' }}>
                <motion.div
                  animate={{ scale: isActive ? 1.45 : 1, boxShadow: isActive ? `0 0 38px ${mood.color}` : `0 0 0 ${mood.color}` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="rounded-full"
                  style={{
                    width: isActive ? 32 : 12,
                    height: isActive ? 32 : 12,
                    background: mood.color,
                    border: isActive ? '9px solid rgba(255,255,255,0.58)' : '0 solid transparent',
                  }}
                />
                <span style={{ color: isActive ? mood.color : H.textSub, fontSize: 10, letterSpacing: '0.24em' }}>{label}</span>
              </button>
            );
          })}

          <motion.div
            className="absolute rounded-full pointer-events-none"
            animate={{ left: `${dragPoint.x}%`, top: `${dragPoint.y}%`, background: active.color, boxShadow: `0 0 52px ${active.color}` }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            style={{ width: 22, height: 22, transform: 'translate(-50%, -50%)', border: '6px solid rgba(255,255,255,0.62)' }}
          />
        </div>

        <motion.div key={selectedMood} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="p-5 mb-5" style={{ ...G, borderRadius: 28, border: `1px solid ${active.color}45` }}>
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p style={{ color: H.accentLabel, fontSize: 10, letterSpacing: '0.28em', marginBottom: 10 }}>PRÉVIA DA EXPERIÊNCIA</p>
              <p style={{ color: active.color, fontSize: 25, fontWeight: 400, fontFamily: 'Georgia, serif' }}>{meta.preview}</p>
            </div>
            <span className="px-3 py-1 rounded-full" style={{ background: `${active.color}30`, color: H.text, fontSize: 12 }}>{meta.bpm}</span>
          </div>
          <p style={{ color: H.textSub, fontSize: 13, lineHeight: 1.55, marginBottom: 14 }}>{meta.description}</p>
          <p style={{ color: H.textSub, fontSize: 12 }}>✧ {meta.genres}</p>
        </motion.div>

        <motion.button whileTap={{ scale: 0.98 }}
          onClick={() => navigate(`/playlist/${active.id}`, { state: { generating: true } })}
          className="w-full py-4 px-6 rounded-full flex items-center justify-between mb-7"
          style={{ background: `linear-gradient(135deg, ${active.color}, #8B5CF6)`, color: '#080712', fontSize: 15, fontWeight: 500 }}>
          Gerar experiência
          <ArrowRight className="w-5 h-5" />
        </motion.button>

        <div className="mb-8 p-5" style={{ ...G, borderRadius: 24, border: `1.5px solid ${active.color}30` }}>
          <p style={{ color: H.accentLabel, fontSize: 11, letterSpacing: '0.18em', marginBottom: 10 }}>FLUXO DA EXPERIÊNCIA</p>
          <p style={{ color: H.text, fontSize: 14, lineHeight: 1.55 }}>Primeiro você sintoniza sua frequência. Depois a IA analisa o estado emocional e só então revela o vinil, a playlist e o player.</p>
        </div>

      </div>
      <BottomNav currentPage="home" />
    </div>
  );
};
