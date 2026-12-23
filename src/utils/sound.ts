let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
  slideTo?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (slideTo !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  click(enabled: boolean): void {
    if (!enabled) return;
    playTone(520, 0.07, 'triangle', 0.05, 0, 620);
  },

  clue(enabled: boolean): void {
    if (!enabled) return;
    playTone(587.33, 0.12, 'sine', 0.07, 0);
    playTone(880, 0.18, 'sine', 0.06, 0.07);
  },

  hop(enabled: boolean): void {
    if (!enabled) return;
    playTone(260, 0.13, 'triangle', 0.06, 0, 460);
  },

  correct(enabled: boolean): void {
    if (!enabled) return;
    playTone(523.25, 0.14, 'triangle', 0.075, 0);
    playTone(659.25, 0.16, 'triangle', 0.075, 0.08);
    playTone(783.99, 0.24, 'sine', 0.07, 0.16);
  },

  wrong(enabled: boolean): void {
    if (!enabled) return;
    playTone(220, 0.16, 'sawtooth', 0.045, 0, 165);
    playTone(175, 0.22, 'sawtooth', 0.04, 0.12, 130);
  },

  levelComplete(enabled: boolean): void {
    if (!enabled) return;
    playTone(523.25, 0.18, 'triangle', 0.08, 0);
    playTone(659.25, 0.18, 'triangle', 0.08, 0.1);
    playTone(783.99, 0.2, 'triangle', 0.08, 0.2);
    playTone(1046.5, 0.42, 'sine', 0.09, 0.3);
  },
};
