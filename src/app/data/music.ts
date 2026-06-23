export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: string;
  albumArt: string;
  mood?: string;
  audioMood?: 'focus' | 'energy' | 'happy' | 'melancholy' | 'motivation' | 'calm';
  color?: string;
  vibe?: string;
}

export interface Playlist {
  id: string;
  name: string;
  mood: string;
  songCount: number;
  gradient: string;
  energy: string;
  songs: Song[];
}

export const mockSongs: Song[] = [
  { id: 'focus-1', title: 'Mind Garden', artist: 'Ambient Notes', duration: '05:18', albumArt: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'focus', audioMood: 'focus', color: '#10B981', vibe: 'lo-fi, ambient, piano minimalista' },
  { id: 'focus-2', title: 'Deep Work Flow', artist: 'Study Beats', duration: '06:10', albumArt: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'focus', audioMood: 'focus', color: '#10B981', vibe: 'concentração profunda' },
  { id: 'motivation-1', title: 'Rise Again', artist: 'Momentum', duration: '04:11', albumArt: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'motivation', audioMood: 'motivation', color: '#F59E0B', vibe: 'motivacional, ritmo crescente' },
  { id: 'motivation-2', title: 'Start Strong', artist: 'Power Surge', duration: '03:44', albumArt: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'motivation', audioMood: 'motivation', color: '#F59E0B', vibe: 'energia para começar tarefas' },
  { id: 'happy-1', title: 'Golden Hour Smile', artist: 'Feel Good Club', duration: '03:56', albumArt: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'happy', audioMood: 'happy', color: '#FACC15', vibe: 'felicidade, pop leve, otimista' },
  { id: 'happy-2', title: 'Sunny Steps', artist: 'Daylight', duration: '03:31', albumArt: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'happy', audioMood: 'happy', color: '#FACC15', vibe: 'positivo e dançante' },
  { id: 'energy-1', title: 'Neon Energy', artist: 'House District', duration: '03:34', albumArt: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'energy', audioMood: 'energy', color: '#EC4899', vibe: 'electro, house, techno, dance' },
  { id: 'energy-2', title: 'Electric Pulse', artist: 'Neon Wave', duration: '04:15', albumArt: 'https://images.unsplash.com/photo-1588007375246-3ee823ef4851?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'energy', audioMood: 'energy', color: '#EC4899', vibe: 'alta energia' },
  { id: 'melancholy-1', title: 'Ocean Eyes Mood', artist: 'Midnight Stories', duration: '06:02', albumArt: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'melancholy', audioMood: 'melancholy', color: '#6366F1', vibe: 'melancólica, dark pop, indie sad' },
  { id: 'melancholy-2', title: 'Blue Room', artist: 'Velvet Rain', duration: '04:22', albumArt: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'melancholy', audioMood: 'melancholy', color: '#6366F1', vibe: 'vibe Billie Eilish, introspectiva' },
  { id: 'calm-1', title: 'Peaceful Mind', artist: 'Calm Waters', duration: '04:45', albumArt: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'calm', audioMood: 'calm', color: '#3B82F6', vibe: 'relaxante, leve' },
  { id: 'calm-2', title: 'Midnight Dreams', artist: 'Luna Wave', duration: '03:42', albumArt: 'https://images.unsplash.com/photo-1619983081563-430f63602796?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400&h=400', mood: 'calm', audioMood: 'calm', color: '#3B82F6', vibe: 'calma noturna' },
];

const byMood = (mood: string) => mockSongs.filter(song => song.mood === mood);

export const mockPlaylists: Playlist[] = [
  { id: 'focus', name: 'Foco Total', mood: 'Foco', songCount: byMood('focus').length, gradient: 'from-emerald-500 to-teal-600', energy: 'Baixa energia', songs: byMood('focus') },
  { id: 'motivation', name: 'Motivação', mood: 'Motivação', songCount: byMood('motivation').length, gradient: 'from-amber-500 to-orange-600', energy: 'Média/alta energia', songs: byMood('motivation') },
  { id: 'happy', name: 'Felicidade', mood: 'Felicidade', songCount: byMood('happy').length, gradient: 'from-yellow-400 to-orange-500', energy: 'Energia positiva', songs: byMood('happy') },
  { id: 'energy', name: 'Energia Máxima', mood: 'Energia', songCount: byMood('energy').length, gradient: 'from-pink-500 to-rose-600', energy: 'Alta energia', songs: byMood('energy') },
  { id: 'melancholy', name: 'Melancolia', mood: 'Melancolia', songCount: byMood('melancholy').length, gradient: 'from-indigo-500 to-purple-600', energy: 'Introspectiva', songs: byMood('melancholy') },
  { id: 'relax', name: 'Relaxar', mood: 'Relaxar', songCount: byMood('calm').length, gradient: 'from-blue-500 to-indigo-600', energy: 'Baixa energia', songs: byMood('calm') },
];

export const moods = [
  { id: 'focus', label: 'Focado', color: '#10B981' },
  { id: 'energy', label: 'Energético', color: '#EC4899' },
  { id: 'happy', label: 'Feliz', color: '#FACC15' },
  { id: 'melancholy', label: 'Melancólico', color: '#6366F1' },
  { id: 'motivation', label: 'Motivado', color: '#F59E0B' },
  { id: 'relax', label: 'Relaxando', color: '#3B82F6' },
];

export const moodCards = [
  { id: 'focus', label: 'Foco', color: '#10B981' },
  { id: 'motivation', label: 'Motivação', color: '#F59E0B' },
  { id: 'happy', label: 'Felicidade', color: '#FACC15' },
  { id: 'energy', label: 'Energia', color: '#EC4899' },
  { id: 'melancholy', label: 'Melancolia', color: '#6366F1' },
  { id: 'relax', label: 'Relaxar', color: '#3B82F6' },
];
