import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTheme } from '../context/ThemeContext';
import { BottomNav } from '../components/BottomNav';
import { mockSongs } from '../data/music';
import { useMusic } from '../context/MusicContext';
import { motion } from 'motion/react';
import { Search as SearchIcon, X } from 'lucide-react';

const tags = ['Feliz','Triste','Empolgado','Calmo','Nostálgico','Concentrado'];
const genres = [
  { name: 'Pop', query: 'pop happy felicidade', color: '#EC4899', img: 'https://images.unsplash.com/photo-1619983081563-430f63602796?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=300' },
  { name: 'Rock', query: 'rock power motivação energia', color: '#EF4444', img: 'https://images.unsplash.com/photo-1565035010268-a3816f98589a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=300' },
  { name: 'Jazz', query: 'jazz calm relax piano', color: '#8B5CF6', img: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=300' },
  { name: 'Eletrônica', query: 'eletrônica electro house techno dance energia', color: '#3B82F6', img: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=300' },
];

const moodAliases: Record<string, string> = {
  feliz: 'happy felicidade alegria positivo sunny golden pop',
  triste: 'melancholy melancolia triste sad billie ocean blue room introspectiva',
  empolgado: 'energy energia electro house techno dance electric neon',
  calmo: 'calm relax relaxar peaceful luna leve',
  nostálgico: 'melancholy melancolia nostalgia indie sad velvet rain',
  nostalgico: 'melancholy melancolia nostalgia indie sad velvet rain',
  concentrado: 'focus foco lo-fi ambient study deep work concentração',
};

const normalize = (value: string) => value
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '');

export const Search = () => {
  const navigate = useNavigate();
  const { setCurrentSong } = useMusic();
  const T = useTheme();
  const [query, setQuery] = useState('');
  const G = T.glass;

  const filteredSongs = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return mockSongs.slice(0, 6);

    const expanded = `${q} ${moodAliases[q] ?? ''}`;
    return mockSongs.filter(song => {
      const searchable = normalize([
        song.title,
        song.artist,
        song.mood,
        song.audioMood,
        song.vibe,
        song.color,
      ].filter(Boolean).join(' '));
      return expanded.split(/\s+/).some(term => term.length > 1 && searchable.includes(term));
    });
  }, [query]);

  return (
    <div className="h-screen w-full max-w-[390px] mx-auto">
      <div className="h-full overflow-y-auto pb-56 px-5 pt-10">

        <p style={{ color: T.text, fontSize: 26, fontWeight: 400, marginBottom: 20 }}>Buscar</p>

        <div className="relative mb-4" style={G}>
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: T.textMuted }} />
          <input type="text" placeholder="Buscar artista, música, gênero ou emoção..."
            value={query} onChange={e => setQuery(e.target.value)}
            className="w-full pl-11 pr-11 py-3.5 bg-transparent focus:outline-none"
            style={{ color: T.text, fontSize: 14, fontFamily: '"DM Sans", sans-serif', fontWeight: 300 }} />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4" style={{ color: T.textMuted }} />
            </button>
          )}
        </div>

        <p style={{ color: T.accentLabel, fontSize: 11, letterSpacing: '0.06em', marginBottom: 10 }}>EMOÇÕES</p>
        <div className="flex flex-wrap gap-2 mb-7">
          {tags.map(t => (
            <motion.button key={t} whileTap={{ scale: 0.95 }} onClick={() => setQuery(t)}
              className="px-3 py-1.5" style={{ ...G, borderRadius: 40, color: T.text, fontSize: 13 }}>
              {t}
            </motion.button>
          ))}
        </div>

        <p style={{ color: T.accentLabel, fontSize: 11, letterSpacing: '0.06em', marginBottom: 10 }}>GÊNEROS</p>
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 mb-7">
          {genres.map(g => (
            <motion.div key={g.name} whileTap={{ scale: 0.95 }} onClick={() => setQuery(g.query)}
              className="flex-shrink-0 w-32 h-32 rounded-2xl overflow-hidden relative cursor-pointer">
              <img src={g.img} alt={g.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${g.color}cc, transparent)` }} />
              <p className="absolute bottom-2.5 left-3 text-white" style={{ fontSize: 14, fontWeight: 400 }}>{g.name}</p>
            </motion.div>
          ))}
        </div>

        <p style={{ color: T.accentLabel, fontSize: 11, letterSpacing: '0.06em', marginBottom: 10 }}>
          {query ? `RESULTADOS PARA “${query}”` : 'RECENTES'}
        </p>
        <div className="space-y-2">
          {filteredSongs.length === 0 && (
            <div className="p-4 text-center" style={{ ...G, color: T.textSub, fontSize: 13 }}>
              Nenhuma música encontrada. Tente buscar por artista, gênero ou emoção.
            </div>
          )}
          {filteredSongs.map(song => (
            <motion.div key={song.id} whileTap={{ scale: 0.98 }}
              onClick={() => { setCurrentSong(song); navigate('/now-playing'); }}
              className="flex items-center gap-3 p-3 cursor-pointer" style={G}>
              <img src={song.albumArt} alt={song.title} className="w-11 h-11 rounded-xl object-cover flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="truncate" style={{ color: T.text, fontSize: 14, fontWeight: 400 }}>{song.title}</p>
                <p className="truncate mt-0.5" style={{ color: T.textSub, fontSize: 12 }}>{song.artist} • {song.vibe}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <BottomNav currentPage="search" />
    </div>
  );
};
