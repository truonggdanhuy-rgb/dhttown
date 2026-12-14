export const PHUC_THAN_CAST_DURATION_MS = 7000;

export interface PhucThanCastState {
  active: boolean;
  startedAt: number;
}

export interface PhucThanPoseMetrics {
  bodyY: number;
  headY: number;
  rightHandX: number;
  rightHandY: number;
  leftHandX: number;
  leftHandY: number;
  leftLegDy: number;
  rightLegDy: number;
}

/**
 * Phúc Thần blessing pose timeline (0..7000ms):
 *  - 0..420ms: Raise BOTH hands smoothly up toward the sky
 *  - 420..6600ms: Joyful triumphant arms-up pose summoning giant ingot burst, gold bling rain & red envelopes
 *  - 6600..7000ms: Ease smoothly back to neutral standing pose
 */
export function getPhucThanPoseMetrics(elapsedMs: number): PhucThanPoseMetrics {
  const e = Math.max(0, Math.min(PHUC_THAN_CAST_DURATION_MS, elapsedMs));

  if (e < 420) {
    const t = e / 420;
    const ease = 1 - Math.pow(1 - t, 2);
    return {
      bodyY: -Math.round(ease * 2),
      headY: -Math.round(ease * 2),
      leftHandX: Math.round(33 - ease * 3),
      leftHandY: Math.round(70 - ease * 32),
      rightHandX: Math.round(62 + ease * 3),
      rightHandY: Math.round(70 - ease * 32),
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  if (e < 6600) {
    // Gentle celebratory bounce at the moment of the 1800ms ingot burst
    const burstPop =
      e >= 1760 && e < 2160
        ? Math.round(Math.sin(((e - 1760) / 400) * Math.PI) * -2)
        : 0;
    const pulse = Math.floor((e - 420) / 560) % 2;
    return {
      bodyY: -2 + burstPop + (pulse === 1 ? 1 : 0),
      headY: -2 + burstPop,
      leftHandX: 30,
      leftHandY: 38 + burstPop + (pulse === 1 ? -1 : 0),
      rightHandX: 65,
      rightHandY: 38 + burstPop + (pulse === 1 ? -1 : 0),
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  const outT = (e - 6600) / (PHUC_THAN_CAST_DURATION_MS - 6600);
  const easeOut = 1 - outT;
  return {
    bodyY: -Math.round(easeOut * 2),
    headY: -Math.round(easeOut * 2),
    leftHandX: Math.round(33 - easeOut * 3),
    leftHandY: Math.round(70 - easeOut * 32),
    rightHandX: Math.round(62 + easeOut * 3),
    rightHandY: Math.round(70 - easeOut * 32),
    leftLegDy: 0,
    rightLegDy: 0,
  };
}

/**
 * Discrete cache-friendly frame index for renderBase2ToCanvas
 * so map player caches never grow unbounded.
 */
export function computePhucThanCastFrame(elapsedMs: number): {
  pFrame: number;
  pSampleTick: number;
} {
  const e = Math.max(0, Math.min(PHUC_THAN_CAST_DURATION_MS - 1, elapsedMs));
  if (e < 420) {
    const idx = Math.min(3, Math.floor((e / 420) * 4));
    return { pFrame: idx, pSampleTick: idx * 105 + 50 };
  }
  if (e < 6600) {
    const pulse = Math.floor((e - 420) / 560) % 2;
    return { pFrame: 4 + pulse, pSampleTick: 600 + pulse * 560 };
  }
  return { pFrame: 6, pSampleTick: 6820 };
}

/**
 * Joyful prosperity sound: rising golden ingot chime + coin rain burst bells.
 */
export function playPhucThanBlessingSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Rising golden charge shimmer (0.2s..1.4s)
    const riseOsc = ctx.createOscillator();
    const riseGain = ctx.createGain();
    riseOsc.type = 'sine';
    riseOsc.frequency.setValueAtTime(392, now + 0.15);
    riseOsc.frequency.exponentialRampToValueAtTime(784, now + 1.45);
    riseGain.gain.setValueAtTime(0.001, now + 0.15);
    riseGain.gain.linearRampToValueAtTime(0.11, now + 0.55);
    riseGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);
    riseOsc.connect(riseGain);
    riseGain.connect(ctx.destination);
    riseOsc.start(now + 0.15);
    riseOsc.stop(now + 1.6);

    // 2. Joyful prosperity pentatonic coin chimes on burst (+1.8s)
    const chimeNotes = [
      { t: 1.80, f: 1046.5 },
      { t: 1.90, f: 1318.5 },
      { t: 2.00, f: 1567.98 },
      { t: 2.12, f: 2093.0 },
      { t: 2.45, f: 1567.98 },
      { t: 2.65, f: 2093.0 },
    ];
    for (let i = 0; i < chimeNotes.length; i++) {
      const note = chimeNotes[i];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, now + note.t);
      gain.gain.setValueAtTime(0.001, now + note.t);
      gain.gain.linearRampToValueAtTime(0.14, now + note.t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.t);
      osc.stop(now + note.t + 0.45);
    }

    window.setTimeout(() => {
      void ctx.close();
    }, 3400);
  } catch {
    // Audio optional
  }
}

// ============================================================================
// PRE-BAKED REUSABLE PIXEL ART SPRITES (ZERO PER-FRAME ALLOCATION)
// ============================================================================

const GOLD_INGOT_ROWS = [
  '........OOOOOOOO........',
  '......OOWWGGGGWWOO......',
  '.OOOOOOWUGGGGGGAWOOOOOO.',
  'OGWWGGOGGGGGGGGGGOGGWWGO',
  'OGWAGGQQQGGGGGGQQQGGGAWO',
  'OGGWWWGGGGWWWWGGGGWWWGGO',
  'OAAWWWWGGGGGGGGGGWWWWAAO',
  '.OQQQQQAAAAAAAAAAQQQQQO.',
  '.OQQQAAAAAAAAAAAAAAQQQO.',
  '.OGGGWWGGGGGGGGGGGGQAAO.',
  '..OGWWGGGGGGGGGGGGGAAO..',
  '..OAGGGGGGGGGGGGGGQAAO..',
  '...OQQAAAAAAAAAAAAQQO...',
  '....OOBBBBBBBBBBBBOO....',
  '......OOOOOOOOOOOO......',
];

const GOLD_INGOT_PALETTE: Record<string, string> = {
  O: '#2A1405',
  B: '#78350F',
  Q: '#B45309',
  A: '#D97706',
  G: '#FACC15',
  W: '#FEF08A',
  U: '#FFFFFF',
};

const ingotSpriteCache = new Map<number, HTMLCanvasElement>();

function getGoldIngotSprite(scaleInt: 1 | 2 | 3): HTMLCanvasElement {
  const hit = ingotSpriteCache.get(scaleInt);
  if (hit) return hit;

  const w = 24;
  const h = GOLD_INGOT_ROWS.length;
  const raw = document.createElement('canvas');
  raw.width = w;
  raw.height = h;
  const rCtx = raw.getContext('2d');
  if (rCtx) {
    rCtx.imageSmoothingEnabled = false;
    for (let r = 0; r < h; r++) {
      const row = GOLD_INGOT_ROWS[r];
      for (let c = 0; c < w; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        const col = GOLD_INGOT_PALETTE[ch];
        if (!col) continue;
        rCtx.fillStyle = col;
        rCtx.fillRect(c, r, 1, 1);
      }
    }
  }

  if (scaleInt === 1) {
    ingotSpriteCache.set(1, raw);
    return raw;
  }

  const out = document.createElement('canvas');
  out.width = w * scaleInt;
  out.height = h * scaleInt;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    oCtx.imageSmoothingEnabled = false;
    oCtx.drawImage(raw, 0, 0, out.width, out.height);
  }
  ingotSpriteCache.set(scaleInt, out);
  return out;
}

/**
 * Draw the floating sparkling Golden Ingot on the left side of Phúc Thần (when idle/walking).
 * Uses the cached 1x sprite + crisp pixel sparkles — zero lag!
 */
export function drawPhucThanIdleGoldIngot(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  tick: number
): void {
  const sprite = getGoldIngotSprite(1);
  const bob = Math.round(Math.sin(tick * 0.0042) * 1.8);
  const ix = Math.round(centerX - 12);
  const iy = Math.round(centerY - 7 + bob);

  // Soft golden aura behind ingot
  const pulse = (Math.sin(tick * 0.007) + 1) * 0.5;
  ctx.save();
  ctx.globalAlpha = 0.24 + pulse * 0.22;
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(ix - 1, iy + 3, 26, 9);
  ctx.globalAlpha = 1;
  ctx.drawImage(sprite, ix, iy);

  // Crisp shimmering bling cross on ingot rim & wings
  const glintStep = Math.floor(tick / 240) % 5;
  if (glintStep <= 2) {
    const gx = glintStep === 0 ? ix + 4 : glintStep === 1 ? ix + 12 : ix + 19;
    const gy = glintStep === 0 ? iy + 3 : glintStep === 1 ? iy + 1 : iy + 3;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(gx - 1, gy, 3, 1);
    ctx.fillRect(gx, gy - 1, 1, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(gx, gy, 1, 1);
  }
  ctx.restore();
}

const BAO_LI_XI_ROWS_A = [
  '.OOOOOOOOOO.',
  'OORRRRRRRROO',
  'ORGGGGGGGGRO',
  'ORGWWGGWWGRO',
  'ORRRGGGGGRRO',
  'ORRRGGWGGRRO',
  'ORRRRGGGRRRO',
  'ORRRRRRRRRRO',
  'ORCRRRRRRCRO',
  'ORCRRRRRRCRO',
  'OCCGGGGGGCCO',
  'OCCRRRRRRCCO',
  '.OOOOOOOOOO.',
];

const BAO_LI_XI_ROWS_B = [
  '.OOOOOOOOOO.',
  'OORRRRRRRROO',
  'ORGWWWWWWGRO',
  'ORGGGGGGGGRO',
  'ORRRRRRRRRRO',
  'ORRRGGGGGRRO',
  'ORRRGWWGGRRO',
  'ORRRGGGGGRRO',
  'ORCRRRRRRCRO',
  'ORCRRRRRRCRO',
  'OCCRRRRRRCCO',
  'OCCGGGGGGCCO',
  '.OOOOOOOOOO.',
];

const BAO_PALETTE: Record<string, string> = {
  O: '#1B120E',
  C: '#991B1B',
  R: '#DC2626',
  G: '#FACC15',
  W: '#FEF08A',
};

const envelopeSpriteCache = new Map<'a' | 'b', HTMLCanvasElement>();

function getBaoLiXiSprite(variant: 'a' | 'b'): HTMLCanvasElement {
  const hit = envelopeSpriteCache.get(variant);
  if (hit) return hit;

  const rows = variant === 'a' ? BAO_LI_XI_ROWS_A : BAO_LI_XI_ROWS_B;
  const w = 12;
  const h = rows.length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let r = 0; r < h; r++) {
      const row = rows[r];
      for (let c = 0; c < w; c++) {
        const ch = row[c];
        if (ch === '.') continue;
        const col = BAO_PALETTE[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(c, r, 1, 1);
      }
    }
  }
  envelopeSpriteCache.set(variant, canvas);
  return canvas;
}

// ============================================================================
// PRE-ALLOCATED STATIC SPECS FOR WIDE BAO LÌ XÌ & GOLD BLING RAIN (ZERO GC!)
// ============================================================================

const ENVELOPE_SPOTS_BACK: ReadonlyArray<{
  dx: number;
  dy: number;
  phase: number;
  variant: 'a' | 'b';
}> = [
  { dx: -116, dy: -6, phase: 0.1, variant: 'a' },
  { dx: -82, dy: -12, phase: 1.4, variant: 'b' },
  { dx: -48, dy: -8, phase: 2.7, variant: 'a' },
  { dx: 48, dy: -9, phase: 0.9, variant: 'b' },
  { dx: 82, dy: -12, phase: 2.1, variant: 'a' },
  { dx: 116, dy: -5, phase: 3.4, variant: 'b' },
];

const ENVELOPE_SPOTS_FRONT: ReadonlyArray<{
  dx: number;
  dy: number;
  phase: number;
  variant: 'a' | 'b';
}> = [
  { dx: -122, dy: 18, phase: 0.5, variant: 'b' },
  { dx: -96, dy: 30, phase: 1.8, variant: 'a' },
  { dx: -66, dy: 14, phase: 2.9, variant: 'b' },
  { dx: -40, dy: 34, phase: 0.2, variant: 'a' },
  { dx: -14, dy: 24, phase: 1.6, variant: 'b' },
  { dx: 16, dy: 26, phase: 2.5, variant: 'a' },
  { dx: 44, dy: 34, phase: 0.8, variant: 'b' },
  { dx: 68, dy: 15, phase: 2.2, variant: 'a' },
  { dx: 96, dy: 30, phase: 3.1, variant: 'b' },
  { dx: 122, dy: 19, phase: 1.1, variant: 'a' },
];

const GOLD_RAIN_SPECS: ReadonlyArray<{
  dx: number;
  period: number;
  phase: number;
  kind: 'star' | 'coin' | 'streak';
}> = [
  { dx: -126, period: 1180, phase: 0.05, kind: 'star' },
  { dx: -118, period: 1420, phase: 0.42, kind: 'streak' },
  { dx: -108, period: 1280, phase: 0.78, kind: 'coin' },
  { dx: -98, period: 1540, phase: 0.18, kind: 'star' },
  { dx: -88, period: 1150, phase: 0.61, kind: 'streak' },
  { dx: -78, period: 1360, phase: 0.90, kind: 'coin' },
  { dx: -68, period: 1220, phase: 0.31, kind: 'star' },
  { dx: -58, period: 1480, phase: 0.67, kind: 'streak' },
  { dx: -48, period: 1190, phase: 0.12, kind: 'coin' },
  { dx: -38, period: 1390, phase: 0.52, kind: 'star' },
  { dx: -28, period: 1260, phase: 0.85, kind: 'streak' },
  { dx: -18, period: 1460, phase: 0.24, kind: 'coin' },
  { dx: -8, period: 1140, phase: 0.72, kind: 'star' },
  { dx: 4, period: 1340, phase: 0.08, kind: 'streak' },
  { dx: 14, period: 1520, phase: 0.48, kind: 'coin' },
  { dx: 24, period: 1210, phase: 0.82, kind: 'star' },
  { dx: 34, period: 1400, phase: 0.19, kind: 'streak' },
  { dx: 44, period: 1170, phase: 0.59, kind: 'coin' },
  { dx: 54, period: 1490, phase: 0.94, kind: 'star' },
  { dx: 64, period: 1270, phase: 0.36, kind: 'streak' },
  { dx: 74, period: 1380, phase: 0.74, kind: 'coin' },
  { dx: 84, period: 1160, phase: 0.15, kind: 'star' },
  { dx: 94, period: 1440, phase: 0.53, kind: 'streak' },
  { dx: 104, period: 1250, phase: 0.88, kind: 'coin' },
  { dx: 114, period: 1510, phase: 0.29, kind: 'star' },
  { dx: 124, period: 1200, phase: 0.65, kind: 'streak' },
  { dx: -112, period: 1310, phase: 0.55, kind: 'star' },
  { dx: -72, period: 1240, phase: 0.22, kind: 'coin' },
  { dx: -34, period: 1410, phase: 0.76, kind: 'star' },
  { dx: 0, period: 1180, phase: 0.39, kind: 'coin' },
  { dx: 38, period: 1330, phase: 0.84, kind: 'star' },
  { dx: 76, period: 1460, phase: 0.44, kind: 'coin' },
  { dx: 110, period: 1220, phase: 0.09, kind: 'star' },
];

function getCelebrateAppearAlpha(elapsedMs: number): number {
  if (elapsedMs < 200) return Math.max(0, elapsedMs / 200);
  if (elapsedMs > PHUC_THAN_CAST_DURATION_MS - 360) {
    return Math.max(0, (PHUC_THAN_CAST_DURATION_MS - elapsedMs) / 360);
  }
  return 1;
}

function drawEnvelopeBatch(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number,
  alpha: number,
  spots: ReadonlyArray<{ dx: number; dy: number; phase: number; variant: 'a' | 'b' }>
): void {
  if (elapsedMs < 1800) return;

  // Step envelope animation at ~14fps so CPU stays ultra-light while looking lively
  const steppedMs = Math.floor((elapsedMs - 1800) / 70) * 70;
  const spriteA = getBaoLiXiSprite('a');
  const spriteB = getBaoLiXiSprite('b');

  ctx.save();
  for (let i = 0; i < spots.length; i++) {
    const sp = spots[i];
    const popAge = elapsedMs - 1800 - i * 28;
    if (popAge <= 0) continue;

    const popProgress = Math.min(1, popAge / 220);
    const popBounce = Math.round(Math.sin(popProgress * Math.PI) * -5);
    const bob = Math.round(Math.sin(steppedMs * 0.0065 + sp.phase) * 2.4);

    const ex = Math.round(charX + sp.dx - 6);
    const ey = Math.round(charY + sp.dy - 12 + popBounce + bob);

    // Shadow on ground below bobbing red envelope
    ctx.globalAlpha = alpha * popProgress * 0.28;
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(ex + 1, Math.round(charY + sp.dy + 1), 10, 2);

    ctx.globalAlpha = alpha * popProgress;
    ctx.drawImage(sp.variant === 'a' ? spriteA : spriteB, ex, ey);

    // Occasional sparkle dot on envelope gold trim
    if ((Math.floor(steppedMs / 210) + i) % 4 === 0) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ex + 5, ey + 5, 2, 1);
    }
  }
  ctx.restore();
}

/**
 * Draw wide golden floor blessing glow & back-row bobbing Bao Lì Xì (drawn BEFORE player sprite).
 */
export function drawPhucThanBackEffects(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number
): void {
  const alpha = getCelebrateAppearAlpha(elapsedMs);
  if (alpha <= 0.04) return;

  if (elapsedMs >= 1800) {
    // Subtle festive crimson-gold glow on the ground beneath the blessing zone
    const cx = Math.round(charX);
    const cy = Math.round(charY);
    const glowExpand = Math.min(1, (elapsedMs - 1800) / 360);
    const hw = Math.round(115 * glowExpand);
    if (hw > 10) {
      ctx.save();
      ctx.globalAlpha = alpha * 0.14;
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(cx - hw, cy - 12, hw * 2, 48);
      ctx.globalAlpha = alpha * 0.28;
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(cx - Math.round(hw * 0.7), cy - 6, Math.round(hw * 1.4), 1);
      ctx.fillRect(cx - Math.round(hw * 0.7), cy + 32, Math.round(hw * 1.4), 1);
      ctx.restore();
    }
  }

  drawEnvelopeBatch(ctx, charX, charY, elapsedMs, alpha, ENVELOPE_SPOTS_BACK);
}

/**
 * Draw stepped-FPS rising/growing Golden Ingot (0..1800ms),
 * explosive golden bling-bling rain (1800..7000ms),
 * and front-row bobbing Bao Lì Xì (drawn AFTER player sprite).
 */
export function drawPhucThanFrontEffects(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number
): void {
  const alpha = getCelebrateAppearAlpha(elapsedMs);
  if (alpha <= 0.04) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);

  // --- PHASE 1 (0..1800ms): Stepped-FPS rising Golden Ingot growing larger overhead ---
  if (elapsedMs < 1800) {
    // Low-FPS discrete stepping (~10fps = 95ms steps) as requested ("fps không cần mượt")
    const qElapsed = Math.floor(elapsedMs / 95) * 95;
    const p = Math.min(1, qElapsed / 1710);

    const startX = cx - 35;
    const startY = cy - 53;
    const targetX = cx;
    const targetY = cy - 100;
    const curX = Math.round(startX + (targetX - startX) * p);
    const curY = Math.round(startY + (targetY - startY) * p);

    // Discrete pixel-clean growth: 1x -> 2x -> 3x
    const scaleInt: 1 | 2 | 3 = p < 0.34 ? 1 : p < 0.72 ? 2 : 3;
    const ingot = getGoldIngotSprite(scaleInt);

    ctx.save();
    // Pulsing golden halo behind growing ingot
    const haloAlpha = 0.25 + p * 0.5;
    ctx.globalAlpha = alpha * haloAlpha;
    ctx.fillStyle = '#FEF08A';
    const hr = 7 * scaleInt;
    ctx.fillRect(curX - hr, curY - Math.round(hr * 0.5), hr * 2, hr);

    ctx.globalAlpha = alpha;
    ctx.drawImage(
      ingot,
      Math.round(curX - ingot.width / 2),
      Math.round(curY - ingot.height / 2)
    );

    // Crisp glint star flashes on the growing ingot
    if (Math.floor(qElapsed / 190) % 2 === 0) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(curX - 2, curY - Math.round(ingot.height / 2) - 2, 4, 1);
      ctx.fillRect(curX, curY - Math.round(ingot.height / 2) - 4, 1, 5);
    }
    ctx.restore();
    return;
  }

  // --- PHASE 2 (1800..2260ms): Giant Golden Burst Flash overhead ---
  if (elapsedMs < 2260) {
    const bp = (elapsedMs - 1800) / 460;
    const burstAlpha = (1 - bp) * alpha;
    const bx = cx;
    const by = cy - 94;
    const r = Math.round(8 + bp * 44);
    ctx.save();
    ctx.globalAlpha = burstAlpha;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx - r, by - 1, r * 2, 2);
    ctx.fillRect(bx - 1, by - r, 2, r * 2);
    ctx.fillStyle = '#FEF08A';
    const dr = Math.round(r * 0.65);
    ctx.fillRect(bx - dr, by - dr, 3, 3);
    ctx.fillRect(bx + dr - 2, by - dr, 3, 3);
    ctx.fillRect(bx - dr, by + dr - 2, 3, 3);
    ctx.fillRect(bx + dr - 2, by + dr - 2, 3, 3);
    ctx.restore();
  }

  // --- PHASE 3 (1800..7000ms): Repeating Golden Bling-Bling Rain (steeped ~16fps, zero alloc!) ---
  const rainElapsed = Math.floor((elapsedMs - 1800) / 60) * 60;
  ctx.save();
  for (let i = 0; i < GOLD_RAIN_SPECS.length; i++) {
    const sp = GOLD_RAIN_SPECS[i];
    const rp = ((rainElapsed / sp.period + sp.phase) % 1 + 1) % 1;
    const rx = Math.round(cx + sp.dx + Math.sin(rp * Math.PI * 2 + i) * 3);
    const ry = Math.round(cy - 118 + rp * 158);
    const rAlpha = Math.sin(rp * Math.PI) * alpha;
    if (rAlpha <= 0.1) continue;

    ctx.globalAlpha = rAlpha;
    if (sp.kind === 'star') {
      const bright = (Math.floor(rainElapsed / 180) + i) % 2 === 0;
      ctx.fillStyle = bright ? '#FFFFFF' : '#FEF08A';
      ctx.fillRect(rx - 1, ry, 3, 1);
      ctx.fillRect(rx, ry - 1, 1, 3);
      if (bright) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(rx - 2, ry, 1, 1);
        ctx.fillRect(rx + 2, ry, 1, 1);
      }
    } else if (sp.kind === 'coin') {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(rx - 1, ry - 1, 3, 3);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(rx, ry - 1, 1, 2);
    } else {
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(rx, ry - 2, 1, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(rx, ry, 1, 1);
    }
  }
  ctx.restore();

  // --- Front-row bobbing Bao Lì Xì ---
  drawEnvelopeBatch(ctx, charX, charY, elapsedMs, alpha, ENVELOPE_SPOTS_FRONT);
}
