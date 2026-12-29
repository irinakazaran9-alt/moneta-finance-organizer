import { useEffect } from "react";

export const playDingSound = async () => {
  const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
  const audioCtx = new AudioContext();
  
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }

  const playNote = (freq: number, startTime: number, duration: number) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.value = freq;
    
    gain.gain.setValueAtTime(0.35, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(startTime);
    osc.stop(startTime + duration);
  };

  const now = audioCtx.currentTime;
  playNote(987.77, now, 0.2);      // B5
  playNote(1318.51, now + 0.1, 0.35); // E6
};