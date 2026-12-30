// ===== MERGED FROM: src/engine/fishingAudio.ts =====
// Procedural Web Audio SFX for realistic fishing:
// - Bamboo rod cast whoosh & filtered water splash burst
// - Organic varied "tủm" nibble droplets & underwater bubble pops
// - Heavy surface bite eruption & bamboo tension creak
// - Mechanical reel ratchet clicks & line zip during reeling struggle
// - Tail-slap escape splash & triumphant catch fanfare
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

// ===== MERGED FROM: src/engine/miningAudio.ts =====
// Synthesized Web Audio SFX for Desert Mining & Forge Crafting
// Synthesized Web Audio SFX for Desert Mining & Forge Crafting


export function unlockMiningAudio() {
  getAudioContext();
}

export function playPickaxeStrikeSound(hitIndex = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Metallic clink + stony crunch
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  const baseFreq = 640 + (hitIndex % 3) * 55;
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.085);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.11);

  // Subtle high metallic ring
  const ping = ctx.createOscillator();
  const pingGain = ctx.createGain();
  ping.type = 'sine';
  ping.frequency.setValueAtTime(1420 + (hitIndex % 2) * 140, now);
  ping.frequency.exponentialRampToValueAtTime(980, now + 0.09);

  pingGain.gain.setValueAtTime(0.001, now);
  pingGain.gain.linearRampToValueAtTime(0.07, now + 0.006);
  pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  ping.connect(pingGain);
  pingGain.connect(ctx.destination);
  ping.start(now);
  ping.stop(now + 0.11);
}

export function playOreDropSound(
  rarity: 'common' | 'uncommon' | 'rare' | 'mythic'
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes =
    rarity === 'mythic'
      ? [659, 880, 1175, 1568]
      : rarity === 'rare'
        ? [587, 784, 1046]
        : rarity === 'uncommon'
          ? [523, 659, 880]
          : [440, 587];

  notes.forEach((freq, idx) => {
    const t0 = now + idx * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = rarity === 'mythic' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.13, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.24);
  });
}

export function playPickaxeBreakSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [360, 240, 145];
  notes.forEach((freq, idx) => {
    const t0 = now + idx * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t0 + 0.11);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.09, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.13);
  });
}

export function playForgeHammerSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.13].forEach((offset, i) => {
    const t0 = now + offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(i === 0 ? 780 : 940, t0);
    osc.frequency.exponentialRampToValueAtTime(420, t0 + 0.18);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.14, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.22);
  });
}

let cachedFireNoiseBuffer: AudioBuffer | null = null;
let cachedCrackleNoiseBuffer: AudioBuffer | null = null;

function getFireNoiseBuffers(ctx: AudioContext): {
  blaze: AudioBuffer;
  crackle: AudioBuffer;
} {
  if (!cachedFireNoiseBuffer || cachedFireNoiseBuffer.sampleRate !== ctx.sampleRate) {
    const len = Math.floor(ctx.sampleRate * 2.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      // Smooth brown-ish roaring noise blended with flicker modulation
      last = (last + 0.08 * white) / 1.08;
      const flutter = 0.72 + 0.28 * Math.sin(i * 0.0045) * Math.cos(i * 0.0017);
      ch[i] = Math.max(-1, Math.min(1, last * 4.2 * flutter));
    }
    cachedFireNoiseBuffer = buf;
  }

  if (!cachedCrackleNoiseBuffer || cachedCrackleNoiseBuffer.sampleRate !== ctx.sampleRate) {
    const len = Math.floor(ctx.sampleRate * 2.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      // Sparse crisp ember pops & fire crackles
      const pop = Math.random() > 0.9962 ? (Math.random() * 2 - 1) * 1.0 : 0;
      const hiss = (Math.random() * 2 - 1) * 0.08;
      ch[i] = pop + hiss;
    }
    cachedCrackleNoiseBuffer = buf;
  }

  return { blaze: cachedFireNoiseBuffer, crackle: cachedCrackleNoiseBuffer };
}

export function playHoaThanSwingSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Crisp fiery air-slash noise whoosh
  const { blaze } = getFireNoiseBuffers(ctx);
  const whoosh = ctx.createBufferSource();
  whoosh.buffer = blaze;
  whoosh.loop = false;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(360, now);
  filter.frequency.exponentialRampToValueAtTime(1450, now + 0.16);
  filter.frequency.exponentialRampToValueAtTime(280, now + 0.34);
  filter.Q.value = 1.1;

  const whooshGain = ctx.createGain();
  whooshGain.gain.setValueAtTime(0.001, now);
  whooshGain.gain.linearRampToValueAtTime(0.28, now + 0.06);
  whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

  whoosh.connect(filter);
  filter.connect(whooshGain);
  whooshGain.connect(ctx.destination);
  whoosh.start(now, 0.1, 0.35);

  // 2. Arcane resonance sweep
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(620, now + 0.15);
  osc.frequency.exponentialRampToValueAtTime(175, now + 0.33);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.35);
}

export function playHoaThanChargeSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const { blaze } = getFireNoiseBuffers(ctx);

  // Rising 3-second fire-charge roar
  const src = ctx.createBufferSource();
  src.buffer = blaze;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.exponentialRampToValueAtTime(1650, now + 2.95);
  filter.Q.value = 1.4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.5);
  gain.gain.linearRampToValueAtTime(0.32, now + 2.92);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 3.05);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 3.08);

  // Resonant arcane harmonic climb
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 2.95);
  oscGain.gain.setValueAtTime(0.001, now);
  oscGain.gain.linearRampToValueAtTime(0.09, now + 0.6);
  oscGain.gain.linearRampToValueAtTime(0.16, now + 2.92);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 3.02);
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 3.04);
}

export function playHoaThanSpiritFlySound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const { blaze } = getFireNoiseBuffers(ctx);

  // Ethereal wind + fire-mist lift surge
  const src = ctx.createBufferSource();
  src.buffer = blaze;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(340, now);
  filter.frequency.exponentialRampToValueAtTime(1450, now + 0.9);
  filter.frequency.exponentialRampToValueAtTime(620, now + 1.45);
  filter.Q.value = 1.6;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.22, now + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 1.52);

  // Two-note spirit chime ascending
  [440, 659.25].forEach((freq, idx) => {
    const t0 = now + idx * 0.14;
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, t0 + 0.45);
    oscGain.gain.setValueAtTime(0.001, t0);
    oscGain.gain.linearRampToValueAtTime(0.11, t0 + 0.05);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.52);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.55);
  });
}

export function playHoaThanFireballLaunchSound(count: 2 | 3 = 3) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const { blaze } = getFireNoiseBuffers(ctx);

  for (let i = 0; i < count; i++) {
    const t0 = now + i * 0.065;
    const src = ctx.createBufferSource();
    src.buffer = blaze;
    src.loop = false;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1250, t0);
    filter.frequency.exponentialRampToValueAtTime(340, t0 + 0.34);
    filter.Q.value = 1.1;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.24, t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.35);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0, 0.05 * i, 0.36);
  }
}

export function playHoaThanBurstSound(level: 1 | 2 | 3) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const burnDuration = level === 3 ? 5.8 : level === 2 ? 4.8 : 2.85;
  const { blaze, crackle } = getFireNoiseBuffers(ctx);

  // 1. Heroic Deep Flame Slam Impact Thump
  const thump = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thump.type = 'triangle';
  thump.frequency.setValueAtTime(level === 3 ? 145 : level === 2 ? 165 : 190, now);
  thump.frequency.exponentialRampToValueAtTime(38, now + 0.34);
  thumpGain.gain.setValueAtTime(level === 3 ? 0.38 : level === 2 ? 0.34 : 0.25, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
  thump.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  thump.start(now);
  thump.stop(now + 0.39);

  // 2. Initial Ignition Blaze Eruption Whoosh
  const burstSrc = ctx.createBufferSource();
  burstSrc.buffer = blaze;
  burstSrc.loop = true;

  const burstFilter = ctx.createBiquadFilter();
  burstFilter.type = 'lowpass';
  burstFilter.frequency.setValueAtTime(
    level === 3 ? 2500 : level === 2 ? 2200 : 1700,
    now
  );
  burstFilter.frequency.exponentialRampToValueAtTime(520, now + 0.55);

  const burstGain = ctx.createGain();
  burstGain.gain.setValueAtTime(0.001, now);
  burstGain.gain.linearRampToValueAtTime(
    level === 3 ? 0.42 : level === 2 ? 0.38 : 0.28,
    now + 0.035
  );
  burstGain.gain.exponentialRampToValueAtTime(
    level === 3 ? 0.19 : level === 2 ? 0.16 : 0.11,
    now + 0.65
  );
  burstGain.gain.setValueAtTime(
    level === 3 ? 0.19 : level === 2 ? 0.16 : 0.11,
    now + burnDuration - 0.55
  );
  burstGain.gain.exponentialRampToValueAtTime(0.001, now + burnDuration);

  burstSrc.connect(burstFilter);
  burstFilter.connect(burstGain);
  burstGain.connect(ctx.destination);
  burstSrc.start(now);
  burstSrc.stop(now + burnDuration + 0.05);

  // 3. Crisp Sustained Firewood / Red-Ember Crackle Loop across full fire life
  const crackleSrc = ctx.createBufferSource();
  crackleSrc.buffer = crackle;
  crackleSrc.loop = true;

  const crackleFilter = ctx.createBiquadFilter();
  crackleFilter.type = 'highpass';
  crackleFilter.frequency.setValueAtTime(1350, now);

  const crackleGain = ctx.createGain();
  crackleGain.gain.setValueAtTime(0.001, now);
  crackleGain.gain.linearRampToValueAtTime(
    level === 3 ? 0.32 : level === 2 ? 0.28 : 0.22,
    now + 0.12
  );
  crackleGain.gain.setValueAtTime(
    level === 3 ? 0.27 : level === 2 ? 0.24 : 0.18,
    now + burnDuration - 0.5
  );
  crackleGain.gain.exponentialRampToValueAtTime(0.001, now + burnDuration);

  crackleSrc.connect(crackleFilter);
  crackleFilter.connect(crackleGain);
  crackleGain.connect(ctx.destination);
  crackleSrc.start(now);
  crackleSrc.stop(now + burnDuration + 0.05);
}

export function playUpgradeSuccessSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const t0 = now + idx * 0.075;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === notes.length - 1 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.13, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.3);
  });
}
