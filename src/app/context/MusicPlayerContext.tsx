import { createContext, useContext, useState, ReactNode } from 'react';
import { Song, mockSongs } from '../data/mock-data';

interface MusicPlayerContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  queue: Song[];
  showNowPlaying: boolean;
  play: (song: Song) => void;
  pause: () => void;
  togglePlay: () => void;
  nextSong: () => void;
  previousSong: () => void;
  toggleLike: (songId: string) => void;
  setShowNowPlaying: (show: boolean) => void;
  setCurrentTime: (time: number) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(mockSongs[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(45); // seconds
  const [queue] = useState<Song[]>(mockSongs);
  const [showNowPlaying, setShowNowPlaying] = useState(false);

  const play = (song: Song) => {
    setCurrentSong(song);
    setIsPlaying(true);
    setCurrentTime(0);
  };

  const pause = () => {
    setIsPlaying(false);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const nextSong = () => {
    if (!currentSong) return;
    const currentIndex = queue.findIndex(s => s.id === currentSong.id);
    const nextIndex = (currentIndex + 1) % queue.length;
    setCurrentSong(queue[nextIndex]);
    setCurrentTime(0);
  };

  const previousSong = () => {
    if (!currentSong) return;
    const currentIndex = queue.findIndex(s => s.id === currentSong.id);
    const prevIndex = currentIndex === 0 ? queue.length - 1 : currentIndex - 1;
    setCurrentSong(queue[prevIndex]);
    setCurrentTime(0);
  };

  const toggleLike = (songId: string) => {
    // In a real app, this would update the backend
    console.log('Toggle like for song:', songId);
  };

  return (
    <MusicPlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        currentTime,
        queue,
        showNowPlaying,
        play,
        pause,
        togglePlay,
        nextSong,
        previousSong,
        toggleLike,
        setShowNowPlaying,
        setCurrentTime,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (!context) {
    throw new Error('useMusicPlayer must be used within MusicPlayerProvider');
  }
  return context;
}
