import { useCallback, useEffect, useRef } from 'react';
import type { Song } from '../data/music';

type SynthMood = 'focus' | 'energy' | 'happy' | 'melancholy' | 'motivation' | 'calm';

type SynthProfile = {
  mood: SynthMood;
  bpm: number;
  root: number;
  scale: number[];
  chord: number[];
  melody: number[];
  wave: OscillatorType;
  filter: number;
  delay: number;
  bassEvery: number;
  gain: number;
};

const PROFILES: Record<SynthMood, SynthProfile> = {
  focus: { mood: 'focus', bpm: 82, root: 246.94, scale: [0, 2, 4, 7, 9, 11, 12], chord: [0, 4, 7, 11], melody: [7, 9, 11, 12, 11, 9, 7, 4], wave: 'sine', filter: 850, delay: 0.46, bassEvery: 4, gain: 0.17 },
  energy: { mood: 'energy', bpm: 128, root: 196, scale: [0, 3, 5, 7, 10, 12], chord: [0, 7, 10, 15], melody: [12, 15, 17, 15, 12, 10, 7, 10], wave: 'triangle', filter: 1800, delay: 0.2, bassEvery: 2, gain: 0.2 },
  happy: { mood: 'happy', bpm: 106, root: 196, scale: [0, 2, 5, 7, 10, 12], chord: [0, 5, 7, 12], melody: [12, 10, 7, 5, 7, 10, 12, 14], wave: 'triangle', filter: 1400, delay: 0.24, bassEvery: 3, gain: 0.18 },
  melancholy: { mood: 'melancholy', bpm: 72, root: 174.61, scale: [0, 2, 3, 5, 7, 8, 10, 12], chord: [0, 3, 7, 10], melody: [12, 10, 8, 7, 5, 3, 2, 0], wave: 'sine', filter: 780, delay: 0.5, bassEvery: 4, gain: 0.15 },
  motivation: { mood: 'motivation', bpm: 124, root: 185, scale: [0, 3, 5, 7, 10, 12], chord: [0, 7, 10, 14], melody: [7, 10, 12, 10, 7, 5, 3, 5], wave: 'square', filter: 950, delay: 0.18, bassEvery: 2, gain: 0.18 },
  calm: { mood: 'calm', bpm: 76, root: 220, scale: [0, 2, 4, 7, 9, 12], chord: [0, 4, 7, 12], melody: [7, 9, 12, 9, 7, 4, 2, 0], wave: 'sine', filter: 780, delay: 0.42, bassEvery: 4, gain: 0.14 },
};

function profileForSong(song: Song | null): SynthProfile {
  const key = (song?.audioMood ?? song?.mood ?? 'calm') as SynthMood;
  return PROFILES[key] ?? PROFILES.calm;
}

function semitone(root: number, value: number) {
  return root * Math.pow(2, value / 12);
}

export function useRealAudio(song: Song | null, isPlaying: boolean, onProgress: (updater: (value: number) => number) => void, onTrackEnd: () => void) {
  const contextRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const delayRef = useRef<DelayNode | null>(null);
  const feedbackRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<number | null>(null);
  const progressRef = useRef<number | null>(null);
  const stepRef = useRef(0);
  const profileRef = useRef<SynthProfile>(profileForSong(song));

  const ensureAudio = useCallback(async () => {
    if (typeof window === 'undefined') return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!contextRef.current) {
      const ctx = new AudioContextClass();
      const master = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const delay = ctx.createDelay(1.5);
      const feedback = ctx.createGain();

      master.gain.value = profileRef.current.gain;
      filter.type = 'lowpass';
      filter.frequency.value = profileRef.current.filter;
      filter.Q.value = 0.8;
      delay.delayTime.value = profileRef.current.delay;
      feedback.gain.value = 0.28;

      filter.connect(master);
      filter.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(master);
      master.connect(ctx.destination);

      contextRef.current = ctx;
      masterRef.current = master;
      filterRef.current = filter;
      delayRef.current = delay;
      feedbackRef.current = feedback;
    }

    if (contextRef.current.state === 'suspended') await contextRef.current.resume();
    return contextRef.current;
  }, []);

  const playNote = useCallback((frequency: number, start: number, duration: number, gainValue: number, type: OscillatorType) => {
    const ctx = contextRef.current;
    const destination = filterRef.current;
    if (!ctx || !destination) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(destination);
    osc.start(start);
    osc.stop(start + duration + 0.04);
  }, []);

  const playKick = useCallback((start: number) => {
    const ctx = contextRef.current;
    const destination = masterRef.current;
    if (!ctx || !destination) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, start);
    osc.frequency.exponentialRampToValueAtTime(42, start + 0.14);
    gain.gain.setValueAtTime(0.09, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
    osc.connect(gain);
    gain.connect(destination);
    osc.start(start);
    osc.stop(start + 0.18);
  }, []);

  const scheduleStep = useCallback(() => {
    const ctx = contextRef.current;
    if (!ctx) return;
    const track = profileRef.current;
    const beat = 60 / track.bpm;
    const step = stepRef.current;
    const now = ctx.currentTime;

    playNote(semitone(track.root, track.melody[step % track.melody.length]), now, beat * 1.55, 0.045, track.wave);

    if (step % 2 === 0) {
      const shift = track.scale[(Math.floor(step / 8) * 2) % track.scale.length];
      track.chord.forEach((semi, i) => playNote(semitone(track.root, semi + shift), now + i * 0.015, beat * 3.4, 0.018, 'sine'));
    }

    if (step % track.bassEvery === 0) {
      playNote(semitone(track.root / 2, track.scale[Math.floor(step / 4) % track.scale.length]), now, beat * 1.8, 0.05, 'triangle');
    }

    if ((track.mood === 'energy' || track.mood === 'motivation') && step % 4 === 0) playKick(now);
    stepRef.current = step + 1;
  }, [playKick, playNote]);

  const stop = useCallback(() => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    if (progressRef.current !== null) window.clearInterval(progressRef.current);
    intervalRef.current = null;
    progressRef.current = null;
    if (masterRef.current && contextRef.current) {
      const now = contextRef.current.currentTime;
      masterRef.current.gain.cancelScheduledValues(now);
      masterRef.current.gain.setTargetAtTime(0.0001, now, 0.08);
      window.setTimeout(() => {
        if (masterRef.current && contextRef.current) masterRef.current.gain.setValueAtTime(profileRef.current.gain, contextRef.current.currentTime);
      }, 220);
    }
  }, []);

  const start = useCallback(async () => {
    const ctx = await ensureAudio();
    if (!ctx || intervalRef.current !== null) return;
    scheduleStep();
    intervalRef.current = window.setInterval(scheduleStep, (60 / profileRef.current.bpm) * 1000);
    progressRef.current = window.setInterval(() => {
      onProgress((current) => {
        const next = current + 0.75;
        if (next >= 100) {
          stop();
          onTrackEnd();
          return 0;
        }
        return next;
      });
    }, 500);
  }, [ensureAudio, onProgress, onTrackEnd, scheduleStep, stop]);

  useEffect(() => {
    profileRef.current = profileForSong(song);
    stepRef.current = 0;
    if (filterRef.current) filterRef.current.frequency.setTargetAtTime(profileRef.current.filter, filterRef.current.context.currentTime, 0.2);
    if (delayRef.current) delayRef.current.delayTime.setTargetAtTime(profileRef.current.delay, delayRef.current.context.currentTime, 0.2);
    if (masterRef.current && contextRef.current) masterRef.current.gain.setValueAtTime(profileRef.current.gain, contextRef.current.currentTime);
  }, [song?.id]);

  useEffect(() => {
    if (isPlaying) void start();
    else stop();
    return () => stop();
  }, [isPlaying, start, stop, song?.id]);
}
