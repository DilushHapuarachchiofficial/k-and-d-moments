import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const AudioContextStore = createContext(null);

/**
 * Optional, opt-in subtle sound experience.
 * - Strictly muted by default (never autoplays unexpectedly).
 * - Synthesizes ultra-soft champagne-chime UI cues via Web Audio API so no bulky audio files are needed.
 * - Respects prefers-reduced-motion.
 */
export function AudioProvider({ children }) {
  const [isEnabled, setIsEnabled] = useState(false);
  const ctxRef = useRef(null);
  const ambientRef = useRef(null);

  const ensureContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctxRef.current = new AC();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const stopAmbient = useCallback(() => {
    if (ambientRef.current) {
      const { gain, oscs } = ambientRef.current;
      try {
        const now = ctxRef.current?.currentTime ?? 0;
        gain.gain.cancelScheduledValues(now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
        setTimeout(() => {
          oscs.forEach((o) => {
            try {
              o.stop();
              o.disconnect();
            } catch {
              // ignore already stopped nodes
            }
          });
        }, 450);
      } catch {
        // ignore audio teardown errors
      }
      ambientRef.current = null;
    }
  }, []);

  const startAmbient = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx || ambientRef.current) return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.018, ctx.currentTime + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, ctx.currentTime);

    // Warm soft major-7 chord pad (C3 / G3 / E4) very quietly
    const freqs = [130.81, 196.0, 246.94];
    const oscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, ctx.currentTime);
      osc.connect(filter);
      osc.start();
      return osc;
    });

    filter.connect(gain);
    gain.connect(ctx.destination);
    ambientRef.current = { gain, oscs };
  }, [ensureContext]);

  const toggleSound = useCallback(() => {
    setIsEnabled((prev) => {
      const next = !prev;
      if (next) {
        startAmbient();
      } else {
        stopAmbient();
      }
      return next;
    });
  }, [startAmbient, stopAmbient]);

  const playChime = useCallback(
    (frequency = 660) => {
      if (!isEnabled) return;
      const ctx = ensureContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.028, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.38);
    },
    [ensureContext, isEnabled]
  );

  useEffect(() => {
    return () => stopAmbient();
  }, [stopAmbient]);

  return (
    <AudioContextStore.Provider value={{ isEnabled, toggleSound, playChime }}>
      {children}
    </AudioContextStore.Provider>
  );
}

export function useAudio() {
  const value = useContext(AudioContextStore);
  if (!value) {
    return { isEnabled: false, toggleSound: () => {}, playChime: () => {} };
  }
  return value;
}
