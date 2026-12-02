// Pure Web Audio synthesizer for crisp study feedback (no external audio files)

const SOUND_PREF_KEY = 'kgjs_sound_enabled';
let audioCtx = null;

export function isSoundEnabled() {
  try {
    const v = localStorage.getItem(SOUND_PREF_KEY);
    return v === null ? true : v === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
  return Boolean(enabled);
}

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(ctx, freq, startOffset, duration, type = 'sine', gainVal = 0.08) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainVal, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function playSound(kind) {
  if (!isSoundEnabled()) return;
  const ctx = getContext();
  if (!ctx) return;
  try {
    if (kind === 'correct') {
      tone(ctx, 523.25, 0, 0.11, 'triangle', 0.08);
      tone(ctx, 659.25, 0.07, 0.14, 'triangle', 0.09);
    } else if (kind === 'wrong') {
      tone(ctx, 240, 0, 0.14, 'sawtooth', 0.05);
      tone(ctx, 190, 0.09, 0.16, 'sawtooth', 0.05);
    } else if (kind === 'combo') {
      tone(ctx, 587.33, 0, 0.09, 'triangle', 0.08);
      tone(ctx, 783.99, 0.06, 0.11, 'triangle', 0.09);
      tone(ctx, 987.77, 0.12, 0.15, 'triangle', 0.09);
    } else if (kind === 'claim' || kind === 'unlock') {
      tone(ctx, 440, 0, 0.09, 'sine', 0.08);
      tone(ctx, 554.37, 0.07, 0.09, 'sine', 0.08);
      tone(ctx, 659.25, 0.14, 0.12, 'sine', 0.09);
      tone(ctx, 880, 0.22, 0.22, 'triangle', 0.1);
    } else if (kind === 'perfect') {
      tone(ctx, 523.25, 0, 0.1, 'triangle', 0.09);
      tone(ctx, 659.25, 0.08, 0.1, 'triangle', 0.09);
      tone(ctx, 783.99, 0.16, 0.12, 'triangle', 0.1);
      tone(ctx, 1046.5, 0.25, 0.34, 'triangle', 0.11);
    } else if (kind === 'click') {
      tone(ctx, 420, 0, 0.045, 'sine', 0.04);
    }
  } catch {
    // ignore Web Audio failure
  }
}
