import React, { createContext, useContext, useState, useMemo, ReactNode, useCallback } from 'react';
import { Song, mockSongs } from '../data/music';
import { useRealAudio } from '../hooks/useRealAudio';

const MOOD_BPM: Record<string, number> = {
  calm: 76, relax: 76, focus: 82, energy: 128, happy: 106, melancholy: 72, motivation: 124,
};

interface MusicContextType {
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;
  currentBpm: number;
  setCurrentSong: (song: Song) => void;
  togglePlay: () => void;
  setProgress: React.Dispatch<React.SetStateAction<number>>;
  playNext: () => void;
  playPrevious: () => void;
}

const MusicContext = createContext<MusicContextType | undefined>(undefined);

export const MusicProvider = ({ children }: { children: ReactNode }) => {
  const [currentSong, setCurrentSongState] = useState<Song | null>(mockSongs[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const currentBpm = useMemo(
    () => MOOD_BPM[currentSong?.mood ?? ''] ?? 80,
    [currentSong?.mood]
  );

  const selectSong = useCallback((song: Song) => {
    setCurrentSongState(song);
    setProgress(0);
    setIsPlaying(true);
  }, []);

  const togglePlay = () => setIsPlaying(p => !p);

  const playNext = useCallback(() => {
    setCurrentSongState(song => {
      const idx = mockSongs.findIndex(s => s.id === song?.id);
      return mockSongs[(idx + 1) % mockSongs.length];
    });
    setProgress(0);
  }, []);

  const playPrevious = useCallback(() => {
    setCurrentSongState(song => {
      const idx = mockSongs.findIndex(s => s.id === song?.id);
      return mockSongs[idx <= 0 ? mockSongs.length - 1 : idx - 1];
    });
    setProgress(0);
  }, []);

  useRealAudio(currentSong, isPlaying, setProgress, playNext);

  return (
    <MusicContext.Provider value={{
      currentSong, isPlaying, progress, currentBpm,
      setCurrentSong: selectSong, togglePlay, setProgress, playNext, playPrevious,
    }}>
      {children}
    </MusicContext.Provider>
  );
};

export const useMusic = () => {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used within a MusicProvider');
  return context;
};
