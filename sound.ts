let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function isSoundGloballyEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem('sozcuk_avi_sound');
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * 0.45);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

/** Synthesized paper slide / whoosh for authentic card draw and flip foley */
function playPaperSlide(duration = 0.14, freqStart = 900, freqEnd = 2200, volume = 0.05, delay = 0) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(1.4, now);
  filter.frequency.setValueAtTime(freqStart, now);
  filter.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + duration * 0.28);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
  source.stop(now + duration + 0.02);
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
  endFrequency?: number
) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency) {
    osc.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export const sound = {
  /** Subtle tactile tap when pressing any interactive button */
  tap() {
    if (!isSoundGloballyEnabled()) return;
    playTone(540, 0.045, 'triangle', 0.028, 0, 390);
  },

  /** Crisp paper flip with subtle wooden tap */
  flip(enabled: boolean) {
    if (!enabled) return;
    playPaperSlide(0.11, 1100, 2600, 0.055);
    playTone(320, 0.055, 'triangle', 0.032, 0.01, 470);
  },

  /** Cinematic thick card draw off a deck */
  cardDraw(enabled: boolean) {
    if (!enabled) return;
    playPaperSlide(0.17, 720, 2400, 0.068, 0);
    playTone(210, 0.09, 'sine', 0.04, 0.03, 140);
  },

  /** Quick cascading deal sound for Memory board setup */
  dealCascade(enabled: boolean) {
    if (!enabled) return;
    for (let i = 0; i < 4; i++) {
      playPaperSlide(0.09, 950 + i * 160, 2500 + i * 180, 0.032, i * 0.065);
    }
  },

  /** Lush harp arpeggio on matched pair */
  match(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.28, 'sine', 0.07, 0);
    playTone(659.25, 0.30, 'sine', 0.07, 0.065);
    playTone(783.99, 0.34, 'sine', 0.065, 0.13);
    playTone(987.77, 0.44, 'sine', 0.055, 0.2);
  },

  /** Soft muted double-tap when cards don't match */
  mismatch(enabled: boolean) {
    if (!enabled) return;
    playTone(240, 0.12, 'triangle', 0.055, 0, 195);
    playTone(195, 0.15, 'triangle', 0.05, 0.09, 160);
  },

  /** Bright literary bell triad on Tabu correct */
  correct(enabled: boolean) {
    if (!enabled) return;
    playPaperSlide(0.1, 1200, 2700, 0.038, 0);
    playTone(587.33, 0.22, 'sine', 0.075, 0.01);
    playTone(739.99, 0.26, 'sine', 0.07, 0.075);
    playTone(880.0, 0.36, 'sine', 0.068, 0.14);
  },

  /** Rich velvet low buzzer for Tabu (-1) */
  taboo(enabled: boolean) {
    if (!enabled) return;
    playTone(196, 0.20, 'sawtooth', 0.04, 0, 152);
    playTone(146.83, 0.24, 'triangle', 0.065, 0, 120);
    playTone(138.59, 0.28, 'sawtooth', 0.042, 0.1, 110);
  },

  /** Swift parchment whoosh for Tabu pass */
  pass(enabled: boolean) {
    if (!enabled) return;
    playPaperSlide(0.16, 2200, 750, 0.065, 0);
    playTone(430, 0.11, 'triangle', 0.04, 0, 310);
  },

  /** Antique pocket-watch tick in final seconds */
  tick(enabled: boolean) {
    if (!enabled) return;
    playTone(1080, 0.032, 'triangle', 0.038, 0, 780);
  },

  /** Dramatic mysterious chord when revealing the Spy card */
  spyReveal(enabled: boolean) {
    if (!enabled) return;
    playPaperSlide(0.18, 600, 1800, 0.06, 0);
    playTone(110.0, 0.72, 'triangle', 0.09, 0.02, 104);
    playTone(155.56, 0.68, 'sawtooth', 0.03, 0.05, 148);
    playTone(261.63, 0.62, 'sine', 0.05, 0.09, 248);
  },

  /** Soft gentle reveal for normal citizen card & phase start */
  reveal(enabled: boolean) {
    if (!enabled) return;
    playPaperSlide(0.14, 900, 2100, 0.048, 0);
    playTone(440, 0.22, 'sine', 0.055, 0.03, 554.37);
  },

  /** Warm ascending fanfare on round end / victory */
  roundEnd(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.36, 'triangle', 0.065, 0);
    playTone(659.25, 0.38, 'triangle', 0.06, 0.1);
    playTone(783.99, 0.42, 'triangle', 0.06, 0.2);
    playTone(1046.5, 0.62, 'sine', 0.055, 0.32);
  },
};
