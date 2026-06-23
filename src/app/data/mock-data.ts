export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: string;
  albumArt: string;
  mood?: string;
  liked?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  songCount: number;
  mood: string;
  moodEmoji: string;
  songs: Song[];
  gradient: string;
}

export interface Mood {
  id: string;
  label: string;
  emoji: string;
  color: string;
  gradient: string;
}

export const moods: Mood[] = [
  { id: 'focus', label: 'Focado', emoji: '😌', color: '#10B981', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'energetic', label: 'Animado', emoji: '😊', color: '#EC4899', gradient: 'from-pink-500 to-rose-600' },
  { id: 'sad', label: 'Melancólico', emoji: '😔', color: '#6366F1', gradient: 'from-indigo-500 to-purple-600' },
  { id: 'calm', label: 'Relaxando', emoji: '😴', color: '#3B82F6', gradient: 'from-blue-500 to-cyan-600' },
  { id: 'motivated', label: 'Motivado', emoji: '💪', color: '#F59E0B', gradient: 'from-amber-500 to-orange-600' },
];

export const moodCategories = [
  { id: 'focus', label: 'Foco', emoji: '🎯', color: '#10B981', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'energy', label: 'Energia', emoji: '⚡', color: '#EC4899', gradient: 'from-pink-500 to-rose-600' },
  { id: 'relax', label: 'Relaxar', emoji: '😌', color: '#3B82F6', gradient: 'from-blue-500 to-cyan-600' },
  { id: 'nostalgia', label: 'Nostalgia', emoji: '💔', color: '#6366F1', gradient: 'from-indigo-500 to-purple-600' },
  { id: 'workout', label: 'Treino', emoji: '🏃', color: '#F59E0B', gradient: 'from-amber-500 to-orange-600' },
  { id: 'sleep', label: 'Dormir', emoji: '🌙', color: '#8B5CF6', gradient: 'from-violet-500 to-purple-600' },
];

export const emotionTags = [
  'Feliz', 'Triste', 'Empolgado', 'Calmo', 'Nostálgico', 'Concentrado'
];

export const mockSongs: Song[] = [
  {
    id: '1',
    title: 'Midnight Dreams',
    artist: 'Luna Echo',
    album: 'Nocturnal Vibes',
    duration: '3:45',
    albumArt: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&h=400&fit=crop',
    mood: 'calm',
    liked: true,
  },
  {
    id: '2',
    title: 'Electric Pulse',
    artist: 'Neon Wave',
    album: 'Synthwave Dreams',
    duration: '4:12',
    albumArt: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop',
    mood: 'energetic',
    liked: false,
  },
  {
    id: '3',
    title: 'Focus Flow',
    artist: 'Ambient Minds',
    album: 'Deep Work',
    duration: '5:20',
    albumArt: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop',
    mood: 'focus',
    liked: true,
  },
  {
    id: '4',
    title: 'Melancholy Nights',
    artist: 'Velvet Rain',
    album: 'Blue Horizons',
    duration: '3:58',
    albumArt: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop',
    mood: 'sad',
    liked: false,
  },
  {
    id: '5',
    title: 'Rise Up',
    artist: 'Power Surge',
    album: 'Maximum Energy',
    duration: '3:30',
    albumArt: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop',
    mood: 'motivated',
    liked: true,
  },
  {
    id: '6',
    title: 'Serene Waters',
    artist: 'Ocean Waves',
    album: 'Tranquility',
    duration: '4:45',
    albumArt: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop',
    mood: 'calm',
    liked: false,
  },
  {
    id: '7',
    title: 'Deep Concentration',
    artist: 'Study Beats',
    album: 'Productivity Zone',
    duration: '6:10',
    albumArt: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=400&h=400&fit=crop',
    mood: 'focus',
    liked: true,
  },
  {
    id: '8',
    title: 'Summer Vibes',
    artist: 'Tropical House',
    album: 'Beach Party',
    duration: '3:22',
    albumArt: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400&h=400&fit=crop',
    mood: 'energetic',
    liked: true,
  },
];

export const playlists: Playlist[] = [
  {
    id: '1',
    name: 'Foco Total',
    songCount: 12,
    mood: 'Foco',
    moodEmoji: '🎯',
    gradient: 'from-emerald-500 to-teal-600',
    songs: mockSongs.filter(s => s.mood === 'focus'),
  },
  {
    id: '2',
    name: 'Treino Pesado',
    songCount: 8,
    mood: 'Treino',
    moodEmoji: '💪',
    gradient: 'from-amber-500 to-orange-600',
    songs: mockSongs.filter(s => s.mood === 'motivated'),
  },
  {
    id: '3',
    name: 'Noite Tranquila',
    songCount: 15,
    mood: 'Relaxar',
    moodEmoji: '🌙',
    gradient: 'from-blue-500 to-cyan-600',
    songs: mockSongs.filter(s => s.mood === 'calm'),
  },
  {
    id: '4',
    name: 'Energia Máxima',
    songCount: 10,
    mood: 'Energia',
    moodEmoji: '⚡',
    gradient: 'from-pink-500 to-rose-600',
    songs: mockSongs.filter(s => s.mood === 'energetic'),
  },
];
