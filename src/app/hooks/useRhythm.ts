import { useState, useEffect, useMemo } from 'react';
import { useMusic } from '../context/MusicContext';

const MOOD_BPM: Record<string, number> = {
  calm: 76,
  relax: 76,
  focus: 82,
  energy: 128,
  happy: 106,
  melancholy: 72,
  motivation: 124,
};

export const useRhythm = () => {
  const { currentSong, isPlaying } = useMusic();
  const [beat, setBeat] = useState(0);

  const bpm = useMemo(() => {
    if (!currentSong?.mood) return 80;
    return MOOD_BPM[currentSong.mood] ?? 80;
  }, [currentSong?.mood]);

  useEffect(() => {
    if (!isPlaying) return;
    const ms = (60 / bpm) * 1000;
    const id = setInterval(() => setBeat(b => b + 1), ms);
    return () => clearInterval(id);
  }, [bpm, isPlaying]);

  return { beat, bpm };
};
