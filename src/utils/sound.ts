export type SoundEffectType =
  | 'welcome'
  | 'select'
  | 'advance'
  | 'tap'
  | 'celebrate';

const MUTE_STORAGE_KEY = 'athar_sound_muted';

let sharedAudioContext: AudioContext | null = null;
let soundMuted = false;

try {
  if (typeof window !== 'undefined') {
    soundMuted = window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  }
} catch {
  soundMuted = false;
}

const muteListeners = new Set<(muted: boolean) => void>();

export function isSoundMuted(): boolean {
  return soundMuted;
}

export function setSoundMuted(next: boolean): void {
  soundMuted = next;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(MUTE_STORAGE_KEY, next ? '1' : '0');
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
  muteListeners.forEach((listener) => listener(next));
}

export function toggleSoundMuted(): boolean {
  const next = !soundMuted;
  setSoundMuted(next);
  return next;
}

export function subscribeSoundMuted(listener: (muted: boolean) => void): () => void {
  muteListeners.add(listener);
  return () => {
    muteListeners.delete(listener);
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext})
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === 'suspended') {
    void sharedAudioContext.resume();
  }
  return sharedAudioContext;
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'sine',
  attackSeconds = 0.014,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + attackSeconds);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

/**
 * Plays a warm crystalline/oriental micro-chime (~0.85s total) when waking the kiosk
 * from the screensaver.
 */
export function playWelcomeMicroChime(): void {
  playInteractiveSound('welcome');
}

export function playInteractiveSound(effect: SoundEffectType = 'tap'): void {
  if (soundMuted) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (effect === 'welcome') {
      // Silky 0.85s warm crystalline-oriental arpeggio (D4 warm pad -> A4 -> D5 -> F#5 -> A5 crystal shimmer)
      playTone(ctx, 293.66, now, 0.72, 0.045, 'sine', 0.04); // D4 warm foundation
      playTone(ctx, 440.0, now + 0.06, 0.56, 0.055, 'sine', 0.025); // A4
      playTone(ctx, 587.33, now + 0.14, 0.54, 0.065, 'sine', 0.02); // D5
      playTone(ctx, 739.99, now + 0.23, 0.52, 0.052, 'triangle', 0.02); // F#5
      playTone(ctx, 880.0, now + 0.32, 0.52, 0.048, 'sine', 0.025); // A5 crystalline finish
      return;
    }

    if (effect === 'celebrate') {
      // Short luxury celebratory chime fanfare
      playTone(ctx, 523.25, now, 0.22, 0.085, 'sine'); // C5
      playTone(ctx, 659.25, now + 0.07, 0.24, 0.08, 'sine'); // E5
      playTone(ctx, 783.99, now + 0.14, 0.26, 0.08, 'triangle'); // G5
      playTone(ctx, 1046.5, now + 0.21, 0.48, 0.095, 'sine'); // C6
      playTone(ctx, 1318.51, now + 0.26, 0.42, 0.055, 'triangle'); // E6 shimmer
      return;
    }

    if (effect === 'select') {
      // Delicate luxury crystal chime
      playTone(ctx, 587.33, now, 0.14, 0.08, 'sine'); // D5
      playTone(ctx, 880, now + 0.045, 0.18, 0.06, 'triangle'); // A5
      return;
    }

    if (effect === 'advance') {
      // Warm ascending golden chord
      playTone(ctx, 523.25, now, 0.16, 0.075, 'sine'); // C5
      playTone(ctx, 659.25, now + 0.055, 0.18, 0.07, 'sine'); // E5
      playTone(ctx, 783.99, now + 0.11, 0.24, 0.065, 'triangle'); // G5
      return;
    }

    // Crisp tactile click for navigation and secondary controls
    playTone(ctx, 440, now, 0.065, 0.055, 'triangle');
  } catch {
    // Ignore audio context errors in restricted environments
  }
}
