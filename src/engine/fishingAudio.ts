// Procedural Web Audio SFX for realistic fishing:
// - Bamboo rod cast whoosh & filtered water splash burst
// - Organic varied "tủm" nibble droplets & underwater bubble pops
// - Heavy surface bite eruption & bamboo tension creak
// - Mechanical reel ratchet clicks & line zip during reeling struggle
// - Tail-slap escape splash & triumphant catch fanfare

let sharedAudioCtx: AudioContext | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return sharedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 1.2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  sharedNoiseBuffer = buffer;
  return buffer;
}

function triggerFilteredNoise(
  ctx: AudioContext,
  startAt: number,
  duration: number,
  filterType: BiquadFilterType,
  freqStart: number,
  freqEnd: number,
  q: number,
  peakGain: number
) {
  const src = ctx.createBufferSource();
  src.buffer = getWhiteNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.Q.setValueAtTime(q, startAt);
  filter.frequency.setValueAtTime(Math.max(40, freqStart), startAt);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(40, freqEnd),
    startAt + duration
  );

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0008, startAt);
  gain.gain.linearRampToValueAtTime(peakGain, startAt + Math.min(0.025, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0008, startAt + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  src.start(startAt);
  src.stop(startAt + duration + 0.02);
}

export function unlockFishingAudio() {
  getAudioContext();
}

/** Crisp bamboo rod whip whoosh when casting the line out. */
export function playCastWhooshSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  triggerFilteredNoise(ctx, now, 0.22, 'bandpass', 420, 1450, 2.2, 0.11);
}

/** Realistic water splash (filtered noise burst + sub-surface bubble plop). */
export function playCastSplashSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Water splash spray
  triggerFilteredNoise(ctx, now, 0.26, 'bandpass', 1100, 380, 1.4, 0.14);

  // Buoyant bobber plop
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(460, now);
  osc.frequency.exponentialRampToValueAtTime(175, now + 0.08);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.17);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);
}

/** Water droplet "tủm tủm" plop + subtle surface ripple hiss when fish nibbles. */
export function playNibblePlopSound(doublePlop = true) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const base = ctx.currentTime;
  const jitter = 0.92 + Math.random() * 0.18;

  const triggerPlop = (startOffset: number, pitchBase: number, vol: number) => {
    const t0 = base + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitchBase * jitter, t0);
    osc.frequency.exponentialRampToValueAtTime(pitchBase * jitter * 1.95, t0 + 0.075);

    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.11);

    triggerFilteredNoise(ctx, t0, 0.07, 'bandpass', 1400, 750, 2.5, 0.045);
  };

  triggerPlop(0, 285, 0.15);
  if (doublePlop) {
    triggerPlop(0.1 + Math.random() * 0.04, 345, 0.13);
  }
}

/** Heavy water eruption + taut line zip + urgent hook alert when fish bites! */
export function playBiteAlertSound(isHeavy = false) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Vigorous water eruption splash
  triggerFilteredNoise(
    ctx,
    now,
    isHeavy ? 0.38 : 0.28,
    'bandpass',
    950,
    310,
    1.1,
    isHeavy ? 0.22 : 0.17
  );

  // Low submerged thump
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(160, now);
  sub.frequency.exponentialRampToValueAtTime(68, now + 0.16);
  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.18, now + 0.012);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.2);

  // Crisp bite alert chime
  const notes = isHeavy ? [740, 988] : [660, 880];
  notes.forEach((freq, idx) => {
    const t0 = now + idx * 0.07;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.15, t0 + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.16);
  });
}

/** Crisp hook-set snap + subtle rod flex creak. */
export function playHookSetSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  triggerFilteredNoise(ctx, now, 0.14, 'highpass', 1500, 2600, 1.8, 0.12);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(580, now + 0.08);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.13, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

/** Tactile fishing reel ratchet click during reeling struggle. */
export function playReelTickSound(tension = 0.5) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const baseFreq = 920 + tension * 520;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.025);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}

/** Gentle tactile whip + small splash if player tugs too early during nibbling. */
export function playEarlyTugSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  triggerFilteredNoise(ctx, now, 0.11, 'bandpass', 900, 1800, 2.0, 0.07);
}

export function playCatchSuccessSound(isRare: boolean) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Water surface leap splash right as fish flies out
  triggerFilteredNoise(ctx, now, 0.24, 'bandpass', 1200, 480, 1.3, 0.13);

  const notes = isRare ? [523, 659, 784, 1046] : [523, 659, 784];
  notes.forEach((freq, idx) => {
    const t0 = now + idx * 0.085;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.15, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.26);
  });
}

export function playFishEscapeSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Tail-slap splash as fish darts away
  triggerFilteredNoise(ctx, now, 0.22, 'bandpass', 850, 260, 1.4, 0.11);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.24);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.28);
}
