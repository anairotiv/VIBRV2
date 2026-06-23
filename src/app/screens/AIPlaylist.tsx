import { useNavigate, useParams, useLocation } from 'react-router';
import { BottomNav } from '../components/BottomNav';
import { mockPlaylists, mockSongs, Song } from '../data/music';
import { useMusic } from '../context/MusicContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Play, Shuffle, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect, useMemo } from 'react';

// ── Grouping helpers ──────────────────────────────────────────────────────────

const GROUP_LABELS: Record<string, string[]> = {
  energy:     ['Botando pra quebrar', 'Energia no talo', 'Sem freio'],
  motivation: ['Começar forte', 'Disciplina em movimento', 'Ritmo de conquista'],
  happy:      ['Sorriso aberto', 'Golden hour', 'Leveza boa'],
  melancholy: ['Sentindo tudo', 'Na melancolia', 'Deixa fluir'],
  calm:       ['Respira fundo', 'Só paz aqui', 'Tranquilidade total'],
  relax:      ['Onda suave', 'Sem pressa', 'Só curtindo'],
  focus:      ['No flow', 'Concentração máxima', 'Mente afiada'],
};

function pickLabel(mood: string, index: number): string {
  const opts = GROUP_LABELS[mood] ?? [`Vibe ${mood}`];
  return opts[index % opts.length];
}

type GroupedItem =
  | { type: 'header'; label: string; mood: string; color: string }
  | { type: 'song'; song: Song };

function buildRevealList(songs: Song[]): GroupedItem[] {
  const byMood: Record<string, Song[]> = {};
  songs.forEach(s => {
    const m = s.mood ?? 'relax';
    if (!byMood[m]) byMood[m] = [];
    byMood[m].push(s);
  });
  const moodColors: Record<string, string> = {
    energy: '#EC4899', motivation: '#F59E0B', happy: '#FACC15', melancholy: '#6366F1', calm: '#3B82F6', focus: '#10B981', relax: '#3B82F6',
  };
  const items: GroupedItem[] = [];
  let gi = 0;
  for (const [mood, group] of Object.entries(byMood)) {
    items.push({ type: 'header', label: pickLabel(mood, gi++), mood, color: moodColors[mood] ?? '#A855F7' });
    group.forEach(s => items.push({ type: 'song', song: s }));
  }
  return items;
}

// ── Generating animation ──────────────────────────────────────────────────────

const GEN_MESSAGES = [
  'Analisando sua frequência...',
  'Interpretando seu estado emocional...',
  'Buscando atmosfera compatível...',
  'Criando experiência personalizada...',
  'Experiência pronta...',
];

const GeneratingScreen = ({ onDone, isDark }: { onDone: () => void; isDark: boolean }) => {
  const [msgIdx, setMsgIdx] = useState(0);
  const [barWidths] = useState(() => Array.from({ length: 12 }, () => Math.random()));

  useEffect(() => {
    const msg = setInterval(() => setMsgIdx(i => Math.min(i + 1, GEN_MESSAGES.length - 1)), 900);
    const done = setTimeout(onDone, 4800);
    return () => { clearInterval(msg); clearTimeout(done); };
  }, [onDone]);

  const textColor = isDark ? '#F0EEFF' : '#1a1535';
  const subColor = isDark ? 'rgba(240,238,255,0.4)' : 'rgba(26,21,53,0.4)';
  const bg = isDark ? 'rgba(10,8,21,0.88)' : 'rgba(243,241,255,0.88)';

  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center px-8 z-20"
      style={{ background: bg, backdropFilter: 'blur(32px)' }}
      exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.4 }}>
      <div className="flex items-end gap-1.5 mb-10" style={{ height: 56 }}>
        {barWidths.map((base, i) => (
          <motion.div key={i}
            style={{ width: 6, borderRadius: 3, background: 'linear-gradient(to top, #A855F7, #EC4899)' }}
            animate={{ height: [base*20+8, base*50+12, base*30+6, base*56+10, base*18+8] }}
            transition={{ duration: 0.6+base*0.4, repeat: Infinity, ease: 'easeInOut', delay: i*0.07 }} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={msgIdx}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          style={{ color: textColor, fontSize: 17, fontWeight: 400, textAlign: 'center' }}>
          {GEN_MESSAGES[msgIdx]}
        </motion.p>
      </AnimatePresence>
      <p className="mt-3" style={{ color: subColor, fontSize: 13 }}>IA Vibr em sintonia</p>
    </motion.div>
  );
};

// ── Sort types ────────────────────────────────────────────────────────────────

type SortKey = 'default' | 'name' | 'artist';
const SORT_LABELS: Record<SortKey, string> = { default: 'Data', name: 'Nome', artist: 'Artista' };

// ── Main component ────────────────────────────────────────────────────────────

export const AIPlaylist = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { setCurrentSong } = useMusic();
  const T = useTheme();
  const G = T.glass;

  const isGenerating = !!(location.state as any)?.generating;
  const [phase, setPhase] = useState<'generating' | 'revealing'>(isGenerating ? 'generating' : 'revealing');
  const [revealedCount, setRevealedCount] = useState(isGenerating ? 0 : Infinity);
  const [groupingOn, setGroupingOn] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>('default');

  const playlist = mockPlaylists.find(p => p.id === id) ?? mockPlaylists[0];
  const allSongs = useMemo(() => [...playlist.songs, ...mockSongs.slice(0, 4)], [playlist]);
  const revealList = useMemo(() => buildRevealList(allSongs), [allSongs]);

  const sortedSongs = useMemo(() => {
    const s = [...allSongs];
    if (sortKey === 'name')   s.sort((a, b) => a.title.localeCompare(b.title));
    if (sortKey === 'artist') s.sort((a, b) => a.artist.localeCompare(b.artist));
    return s;
  }, [allSongs, sortKey]);

  useEffect(() => {
    if (phase !== 'revealing' || revealedCount >= revealList.length) return;
    const delay = revealList[revealedCount].type === 'header' ? 60 : 130;
    const t = setTimeout(() => setRevealedCount(c => c + 1), delay);
    return () => clearTimeout(t);
  }, [phase, revealedCount, revealList]);

  const accent = playlist.songs[0]?.color ?? '#A855F7';
  const bar = T.isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';
  const toggleBg = groupingOn ? '#A855F7' : (T.isDark ? 'rgba(255,255,255,0.15)' : 'rgba(26,21,53,0.15)');

  return (
    <div className="h-screen w-full max-w-[390px] mx-auto relative overflow-hidden">

      <AnimatePresence>
        {phase === 'generating' && (
          <GeneratingScreen isDark={T.isDark} onDone={() => { setPhase('revealing'); setRevealedCount(0); }} />
        )}
      </AnimatePresence>

      <div className="h-full overflow-y-auto pb-56 pt-8">

        {/* Header */}
        <div className="px-5 mb-7">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full flex items-center justify-center mb-6" style={{ ...G, borderRadius: '50%' }}>
            <ChevronLeft className="w-4 h-4" style={{ color: T.textSub }} />
          </motion.button>
          <p style={{ color: T.text, fontSize: 24, fontWeight: 400, marginBottom: 10 }}>Sua experiência foi criada</p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full" style={G}>
            <p style={{ color: T.text, fontSize: 13, fontWeight: 400 }}>{playlist.mood}</p>
            <span style={{ color: T.textMuted }}>·</span>
            <p style={{ color: T.textSub, fontSize: 13 }}>{playlist.energy}</p>
          </div>
        </div>

        {/* Resultado gerado */}
        {phase === 'revealing' && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="mx-5 mb-6 p-5 text-center"
            style={{ ...G, borderRadius: 30, border: `1.5px solid ${accent}55` }}
          >
            <p style={{ color: T.accentLabel, fontSize: 10, letterSpacing: '0.28em', marginBottom: 12 }}>RESULTADO DA IA</p>
            <p style={{ color: T.text, fontSize: 26, fontWeight: 400, fontFamily: 'Georgia, serif', lineHeight: 1.15 }}>
              {playlist.mood}
            </p>
            <p className="mt-2 mx-auto" style={{ color: T.textSub, fontSize: 13, lineHeight: 1.5, maxWidth: 270 }}>
              A partir da sua órbita emocional, criamos uma seleção sonora com atmosfera, BPM e gêneros compatíveis.
            </p>

            <div className="relative mx-auto my-6" style={{ width: 210, height: 210 }}>
              <motion.div
                className="absolute inset-0 rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                style={{ background: 'linear-gradient(135deg, #19181f, #050509)', boxShadow: `0 0 55px ${accent}44` }}
              >
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="absolute inset-0 rounded-full" style={{ margin: `${12 + i * 9}px`, border: '1px solid rgba(255,255,255,0.055)' }} />
                ))}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden"
                  style={{ width: 92, height: 92, border: '3px solid rgba(255,255,255,0.16)' }}>
                  <img src={allSongs[0]?.albumArt} alt={allSongs[0]?.title} className="w-full h-full object-cover" />
                </div>
              </motion.div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-left">
              <div className="p-3 rounded-2xl" style={{ background: T.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(26,21,53,0.06)' }}>
                <p style={{ color: T.textMuted, fontSize: 10, letterSpacing: '0.12em' }}>BPM</p>
                <p style={{ color: T.text, fontSize: 13, marginTop: 4 }}>{playlist.energy}</p>
              </div>
              <div className="p-3 rounded-2xl" style={{ background: T.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(26,21,53,0.06)' }}>
                <p style={{ color: T.textMuted, fontSize: 10, letterSpacing: '0.12em' }}>VIBE</p>
                <p style={{ color: T.text, fontSize: 13, marginTop: 4 }}>{allSongs[0]?.mood ?? playlist.mood}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <div className="flex gap-3 px-5 mb-5">
          <motion.button whileTap={{ scale: 0.95 }}
            onClick={() => { setCurrentSong(allSongs[0]); navigate('/now-playing'); }}
            className="flex-1 py-3.5 rounded-2xl flex items-center justify-center gap-2 text-white"
            style={{ background: `linear-gradient(135deg, ${accent}, #EC4899)`, fontSize: 14, fontWeight: 400 }}>
            <Play className="w-4 h-4 fill-white" /> Play
          </motion.button>
          <motion.button whileTap={{ scale: 0.95 }}
            onClick={() => { setCurrentSong(allSongs[Math.floor(Math.random()*allSongs.length)]); navigate('/now-playing'); }}
            className="flex-1 py-3.5 rounded-2xl flex items-center justify-center gap-2"
            style={{ ...G, color: T.text, fontSize: 14, fontWeight: 400 }}>
            <Shuffle className="w-4 h-4" /> Aleatório
          </motion.button>
        </div>

        {/* Grouping toggle */}
        <div className="px-5 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button onClick={() => setGroupingOn(v => !v)} style={{ width: 40, height: 22, position: 'relative', flexShrink: 0 }}>
              <div style={{ width: '100%', height: '100%', borderRadius: 11, background: toggleBg, border: `1.5px solid ${T.glassBorderColor}`, transition: 'background 0.25s', position: 'relative' }}>
                <div style={{ position: 'absolute', top: 2, left: groupingOn ? 20 : 2, width: 14, height: 14, borderRadius: '50%', background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'left 0.25s' }} />
              </div>
            </button>
            <p style={{ color: T.text, fontSize: 13, fontWeight: 400 }}>
              {groupingOn ? 'Agrupado por vibe' : 'Sem agrupamento'}
            </p>
          </div>
          {!groupingOn && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-1.5">
              {(Object.keys(SORT_LABELS) as SortKey[]).map(k => (
                <button key={k} onClick={() => setSortKey(k)} style={{
                  padding: '3px 9px', borderRadius: 40, fontSize: 11, fontWeight: 400,
                  background: sortKey === k ? '#A855F7' : G.background,
                  color: sortKey === k ? 'white' : T.textSub,
                  border: `1.5px solid ${sortKey === k ? '#A855F7' : T.glassBorderColor}`,
                  transition: 'all 0.2s',
                }}>
                  {SORT_LABELS[k]}
                </button>
              ))}
            </motion.div>
          )}
        </div>

        {/* Grouped dynamic list */}
        <div className="px-5 space-y-1 mb-5" style={{ display: groupingOn ? undefined : 'none' }}>
          {revealList.map((item, idx) => {
            if (revealedCount !== Infinity && idx >= revealedCount) return null;
            if (item.type === 'header') {
              return (
                <motion.div key={`h-${idx}`}
                  initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35 }}
                  className="pt-5 pb-2 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                  <p style={{ color: item.color, fontSize: 11, letterSpacing: '0.06em', fontWeight: 400 }}>
                    {item.label.toUpperCase()}
                  </p>
                </motion.div>
              );
            }
            return (
              <motion.div key={`s-${item.song.id}-${idx}`}
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                onClick={() => { setCurrentSong(item.song); navigate('/now-playing'); }}
                className="flex items-center gap-3 p-3 cursor-pointer" style={G}>
                <img src={item.song.albumArt} alt={item.song.title} className="w-11 h-11 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="truncate" style={{ color: T.text, fontSize: 14, fontWeight: 400 }}>{item.song.title}</p>
                  <p className="truncate mt-0.5" style={{ color: T.textSub, fontSize: 12 }}>{item.song.artist}</p>
                </div>
                <p style={{ color: T.textMuted, fontSize: 12, flexShrink: 0 }}>{item.song.duration}</p>
                <button onClick={e => e.stopPropagation()} className="p-1">
                  <Heart className="w-4 h-4" style={{ color: T.textMuted }} strokeWidth={1.5} />
                </button>
              </motion.div>
            );
          })}
          {phase === 'revealing' && revealedCount < revealList.length && (
            <motion.div animate={{ opacity: [0.4, 0.7, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }}
              className="space-y-2 pt-1">
              {[1,2].map(k => (
                <div key={`skel-${k}`} className="flex items-center gap-3 p-3" style={{ ...G, opacity: 0.5 }}>
                  <div className="w-11 h-11 rounded-xl flex-shrink-0" style={{ background: bar }} />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 rounded-full" style={{ background: bar, width: '60%' }} />
                    <div className="h-2 rounded-full" style={{ background: bar, width: '40%' }} />
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Flat sorted list */}
        {!groupingOn && (
          <div className="px-5 space-y-2 mb-5">
            {sortedSongs.map((song, i) => (
              <motion.div key={`flat-${i}`}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: i * 0.04 }}
                onClick={() => { setCurrentSong(song); navigate('/now-playing'); }}
                className="flex items-center gap-3 p-3 cursor-pointer" style={G}>
                <img src={song.albumArt} alt={song.title} className="w-11 h-11 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="truncate" style={{ color: T.text, fontSize: 14, fontWeight: 400 }}>{song.title}</p>
                  <p className="truncate mt-0.5" style={{ color: T.textSub, fontSize: 12 }}>{song.artist}</p>
                </div>
                <p style={{ color: T.textMuted, fontSize: 12, flexShrink: 0 }}>{song.duration}</p>
                <button onClick={e => e.stopPropagation()} className="p-1">
                  <Heart className="w-4 h-4" style={{ color: T.textMuted }} strokeWidth={1.5} />
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Save */}
        {(revealedCount >= revealList.length || !groupingOn) && (
          <motion.div className="px-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <motion.button whileTap={{ scale: 0.98 }}
              onClick={() => toast.success('Playlist salva!', { position: 'top-center' })}
              className="w-full py-4 rounded-2xl"
              style={{ ...G, color: T.text, fontSize: 14, fontWeight: 400 }}>
              Salvar Playlist
            </motion.button>
          </motion.div>
        )}
      </div>
      <BottomNav currentPage="home" />
    </div>
  );
};
