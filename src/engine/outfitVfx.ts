import { AvatarConfig } from '../types/avatar';
import { BASE2_CENTER_X, BASE2_TOP_PAD, BailiffPoseSpec, renderBase2ToCanvas } from './base2Renderer';

// ===== MERGED FROM: src/engine/phucThanVfx.ts =====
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

// ===== MERGED FROM: src/engine/thuongQuanVfx.ts =====
export const THUONG_QUAN_CAST_DURATION_MS = 8000;

export interface ThuongQuanCastState {
  active: boolean;
  startedAt: number;
  slamTriggered: boolean;
}

export interface ThuongQuanPoseMetrics {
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
 * Magistrate action pose timeline (0..8000ms):
 *  - 0..480ms: Raise right arm proudly with red-gold decree tally stick (Hỏa Thiêm)
 *  - 480..860ms: Crisp snap downward throw onto the court floor in front of desk
 *  - 860..7650ms: Dignified Bao Công magistrate stance behind the courtroom desk (holds full 8s)
 *  - 7650..8000ms: Ease smoothly back to neutral standing pose
 */
export function getThuongQuanPoseMetrics(elapsedMs: number): ThuongQuanPoseMetrics {
  const e = Math.max(0, Math.min(THUONG_QUAN_CAST_DURATION_MS, elapsedMs));

  if (e < 480) {
    const t = e / 480;
    const ease = 1 - Math.pow(1 - t, 2);
    return {
      bodyY: -Math.round(ease * 2),
      headY: -Math.round(ease * 2),
      rightHandX: Math.round(64 + ease * 2),
      rightHandY: Math.round(70 - ease * 31),
      leftHandX: 31,
      leftHandY: Math.round(70 - ease * 2),
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  if (e < 860) {
    const t = (e - 480) / 380;
    const ease = t * t * (3 - 2 * t);
    return {
      bodyY: Math.round(-2 + ease * 4),
      headY: Math.round(-2 + ease * 4),
      rightHandX: Math.round(66 - ease * 3),
      rightHandY: Math.round(39 + ease * 34),
      leftHandX: 31,
      leftHandY: Math.round(68 + ease * 3),
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  if (e < 7650) {
    const settle = Math.min(1, (e - 860) / 240);
    const bodyY = Math.round(2 * (1 - settle));
    const breath = Math.floor((e - 860) / 700) % 2;
    return {
      bodyY,
      headY: bodyY + (breath === 1 ? 1 : 0),
      rightHandX: 62,
      rightHandY: 66 + bodyY,
      leftHandX: 32,
      leftHandY: 68 + bodyY,
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  const outT = (e - 7650) / (THUONG_QUAN_CAST_DURATION_MS - 7650);
  const easeOut = 1 - outT;
  return {
    bodyY: 0,
    headY: 0,
    rightHandX: Math.round(61 + easeOut),
    rightHandY: Math.round(71 - easeOut * 5),
    leftHandX: 32,
    leftHandY: Math.round(71 - easeOut * 3),
    leftLegDy: 0,
    rightLegDy: 0,
  };
}

/**
 * Compute discrete cache-friendly frame index for renderBase2ToCanvas
 * so cached maps (Town, Restaurant, Store, Desert, House) never bloat caches.
 */
export function computeThuongQuanCastFrame(elapsedMs: number): {
  pFrame: number;
  pSampleTick: number;
} {
  const e = Math.max(0, Math.min(THUONG_QUAN_CAST_DURATION_MS - 1, elapsedMs));
  if (e < 480) {
    const idx = Math.min(3, Math.floor((e / 480) * 4));
    return { pFrame: idx, pSampleTick: idx * 120 + 60 };
  }
  if (e < 860) {
    const idx = Math.min(3, Math.floor(((e - 480) / 380) * 4));
    return { pFrame: 4 + idx, pSampleTick: 480 + idx * 95 + 45 };
  }
  if (e < 7650) {
    const pulse = Math.floor((e - 860) / 700) % 2;
    return { pFrame: 8 + pulse, pSampleTick: 1200 + pulse * 700 };
  }
  return { pFrame: 10, pSampleTick: 7820 };
}

/**
 * Play crisp ceremonial courtroom sound:
 * wooden judgment tally clack + resonant brass gong chime + 6 synchronized bailiff staff knocks ("Uy! Vũ!").
 */
export function playThuongQuanJudgeSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Sharp bamboo tally / gavel slap at throw impact (+0.52s)
    const impactTime = now + 0.52;
    const clackOsc = ctx.createOscillator();
    const clackGain = ctx.createGain();
    clackOsc.type = 'triangle';
    clackOsc.frequency.setValueAtTime(640, impactTime);
    clackOsc.frequency.exponentialRampToValueAtTime(145, impactTime + 0.11);
    clackGain.gain.setValueAtTime(0.001, impactTime);
    clackGain.gain.linearRampToValueAtTime(0.22, impactTime + 0.01);
    clackGain.gain.exponentialRampToValueAtTime(0.001, impactTime + 0.16);
    clackOsc.connect(clackGain);
    clackGain.connect(ctx.destination);
    clackOsc.start(impactTime);
    clackOsc.stop(impactTime + 0.18);

    // 2. Resonant Khai Phong brass chime on scroll unfurl (+0.72s)
    const chimeTime = now + 0.72;
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(293.66, chimeTime);
    chimeOsc.frequency.exponentialRampToValueAtTime(220, chimeTime + 0.95);
    chimeGain.gain.setValueAtTime(0.001, chimeTime);
    chimeGain.gain.linearRampToValueAtTime(0.13, chimeTime + 0.03);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, chimeTime + 1.0);
    chimeOsc.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chimeOsc.start(chimeTime);
    chimeOsc.stop(chimeTime + 1.05);

    // 3. Synchronized wooden bailiff staff thuds onto stone court floor ("Uy! Vũ!")
    const staffBeatsSec = [1.15, 2.35, 3.55, 4.75, 5.95, 7.05];
    for (let i = 0; i < staffBeatsSec.length; i++) {
      const bt = now + staffBeatsSec[i];
      const thudOsc = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thudOsc.type = 'triangle';
      thudOsc.frequency.setValueAtTime(168, bt);
      thudOsc.frequency.exponentialRampToValueAtTime(58, bt + 0.12);
      thudGain.gain.setValueAtTime(0.001, bt);
      thudGain.gain.linearRampToValueAtTime(0.17, bt + 0.01);
      thudGain.gain.exponentialRampToValueAtTime(0.001, bt + 0.15);
      thudOsc.connect(thudGain);
      thudGain.connect(ctx.destination);
      thudOsc.start(bt);
      thudOsc.stop(bt + 0.17);
    }

    window.setTimeout(() => {
      void ctx.close();
    }, 8400);
  } catch {
    // Audio optional
  }
}

function getAppearAlpha(elapsedMs: number): number {
  if (elapsedMs < 240) return Math.max(0, elapsedMs / 240);
  if (elapsedMs > THUONG_QUAN_CAST_DURATION_MS - 340) {
    return Math.max(0, (THUONG_QUAN_CAST_DURATION_MS - elapsedMs) / 340);
  }
  return 1;
}

// ============================================================================
// 6 VIỆT XANH COURTROOM BAILIFF NPCs (3 LEFT, 3 RIGHT) — STATIC 6-FRAME CACHE
// ============================================================================

type BailiffPosePhase = 'rest' | 'raise' | 'slam';

const VIET_XANH_BAILIFF_CONFIG: AvatarConfig = {
  name: '',
  view: 'front',
  skinTone: 'peach',
  headwearId: 'none',
  hairStyle: 'viet_xanh_hair_male',
  hairColor: '#1E1B18',
  eyeStyle: 'round_shine',
  eyeColor: '#1E1B18',
  mouthStyle: 'neutral',
  blush: false,
  topId: 'viet_xanh_male_top',
  bottomId: 'viet_xanh_male_bottom',
  setId: 'viet_xanh_male',
  mascotId: 'none',
  shoesId: 'none',
  handId: 'none',
  backId: 'none',
  mountId: 'none',
};

const bailiffSpriteCache = new Map<string, HTMLCanvasElement>();

function getBailiffSprite(
  side: 'left' | 'right',
  phase: BailiffPosePhase
): HTMLCanvasElement {
  const key = `${side}_${phase}`;
  const hit = bailiffSpriteCache.get(key);
  if (hit) return hit;

  const canvas = document.createElement('canvas');
  const bailiffPose: BailiffPoseSpec =
    phase === 'raise'
      ? { side, liftPx: 7, dipY: 0 }
      : phase === 'slam'
        ? { side, liftPx: 0, dipY: 1 }
        : { side, liftPx: 0, dipY: 0 };

  renderBase2ToCanvas(canvas, VIET_XANH_BAILIFF_CONFIG, 1, {
    action: 'idle',
    tick: 20,
    skipEffects: true,
    bailiffPose,
  });

  bailiffSpriteCache.set(key, canvas);
  return canvas;
}

const BAILIFF_KNOCK_BEATS_MS = [1150, 2350, 3550, 4750, 5950, 7050];

function getBailiffMotion(elapsedMs: number): {
  phase: BailiffPosePhase;
  staffLiftY: number;
  slamRingProgress: number;
} {
  for (let i = 0; i < BAILIFF_KNOCK_BEATS_MS.length; i++) {
    const beat = BAILIFF_KNOCK_BEATS_MS[i];
    const dt = elapsedMs - beat;
    if (dt >= -260 && dt < -50) {
      const p = (dt + 260) / 210;
      const ease = 1 - Math.pow(1 - p, 2);
      return {
        phase: 'raise',
        staffLiftY: Math.round(ease * 7),
        slamRingProgress: 0,
      };
    }
    if (dt >= -50 && dt < 280) {
      return {
        phase: dt < 75 ? 'slam' : 'rest',
        staffLiftY: 0,
        slamRingProgress: dt >= 0 ? dt / 280 : 0.02,
      };
    }
  }
  return {
    phase: 'rest',
    staffLiftY: 0,
    slamRingProgress: 0,
  };
}

function drawBailiffNpc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: 'left' | 'right',
  elapsedMs: number,
  alpha: number
): void {
  const appearShift =
    elapsedMs < 260
      ? Math.round((1 - elapsedMs / 260) * (side === 'left' ? -6 : 6))
      : 0;
  const nx = Math.round(x + appearShift);
  const ny = Math.round(y);
  const motion = getBailiffMotion(elapsedMs);
  const sprite = getBailiffSprite(side, motion.phase);

  ctx.save();
  ctx.globalAlpha = alpha;

  // Draw crisp pre-baked Việt Xanh NPC sprite (front view)
  ctx.drawImage(sprite, nx - BASE2_CENTER_X, ny - (98 + BASE2_TOP_PAD));

  // Aisle-side ceremonial court staff (Thủy Hỏa Côn / Gậy Công Đường)
  const handX = side === 'left' ? nx + 15 : nx - 16;
  const handY =
    ny - 31 - motion.staffLiftY + (motion.phase === 'slam' ? 1 : 0);
  const staffX = handX;
  const staffBotY = ny + 1 - motion.staffLiftY;
  const staffTopY = staffBotY - 46;

  // Ground impact shockwave ring & dust puff when staff strikes floor
  if (motion.slamRingProgress > 0 && motion.slamRingProgress < 1) {
    const sp = motion.slamRingProgress;
    const spread = Math.round(sp * 7);
    ctx.globalAlpha = alpha * (1 - sp) * 0.88;
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(staffX - 3 - spread, ny + 1, 2, 1);
    ctx.fillRect(staffX + 3 + spread, ny + 1, 2, 1);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(staffX - 2 - Math.round(spread * 0.6), ny - 1 - Math.round(sp * 3), 2, 1);
    ctx.fillRect(staffX + 2 + Math.round(spread * 0.6), ny - 1 - Math.round(sp * 3), 2, 1);
    ctx.globalAlpha = alpha;
  }

  // Staff dark pixel outline
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(staffX - 1, staffTopY, 3, staffBotY - staffTopY + 1);

  // Upper crimson lacquered half + lower charcoal-black half (classic Thủy Hỏa Côn)
  const midY = staffTopY + 23;
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(staffX, staffTopY + 1, 1, 22);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(staffX, staffTopY + 4, 1, 8);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(staffX, midY, 1, staffBotY - midY);

  // Golden brass pommel & bottom ferrule tip
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(staffX - 1, staffTopY + 1, 3, 2);
  ctx.fillRect(staffX, staffTopY, 1, 1);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(staffX, staffTopY + 1, 1, 1);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(staffX - 1, staffBotY - 2, 3, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(staffX, staffBotY - 2, 1, 1);

  // Hand fingers clasping the staff cleanly
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(handX - 1, handY - 1, 3, 3);
  ctx.fillStyle = '#FCD5B5';
  ctx.fillRect(handX, handY, 2, 2);

  ctx.restore();
}

/**
 * Draw Imperial Khai Phong Crimson-Gold Court Floor Carpet +
 * the back-row pair of Việt Xanh Bailiff NPCs flanking cleanly to the sides (drawn BEFORE player sprite).
 * In 'back' view, also draws the court desk behind the player's camera perspective.
 */
export function drawThuongQuanFloorAndBackBailiffs(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  view: 'front' | 'back',
  elapsedMs: number
): void {
  const alpha = getAppearAlpha(elapsedMs);
  if (alpha <= 0.04) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);

  ctx.save();

  // Crimson-gold Khai Phong court floor carpet extending slightly forward for the thrown decree tally
  const rugExpand = Math.min(1, elapsedMs / 300);
  const halfW = Math.round(38 * rugExpand);
  const rugTop = cy - 10;
  const rugH = 38;
  if (halfW >= 6) {
    ctx.globalAlpha = alpha * 0.34;
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(cx - halfW, rugTop, halfW * 2, rugH);
    ctx.globalAlpha = alpha * 0.58;
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(cx - halfW, rugTop, halfW * 2, 1);
    ctx.fillRect(cx - halfW, rugTop + rugH - 1, halfW * 2, 1);
    ctx.fillRect(cx - halfW, rugTop, 1, rugH);
    ctx.fillRect(cx + halfW - 1, rugTop, 1, rugH);
    // Corner golden court seal accents
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(cx - halfW + 2, rugTop + 2, 2, 2);
    ctx.fillRect(cx + halfW - 4, rugTop + 2, 2, 2);
    ctx.fillRect(cx - halfW + 2, rugTop + rugH - 4, 2, 2);
    ctx.fillRect(cx + halfW - 4, rugTop + rugH - 4, 2, 2);
  }

  ctx.restore();

  // Back-row Việt Xanh Bailiffs spaced wide to the sides so they never block player, wings, or hanging scroll
  drawBailiffNpc(ctx, cx - 72, cy - 4, 'left', elapsedMs, alpha);
  drawBailiffNpc(ctx, cx + 76, cy - 4, 'right', elapsedMs, alpha);

  if (view === 'back') {
    drawThuongQuanCourtDeskInternal(ctx, charX, charY, view, elapsedMs);
  }
}

/**
 * Draw mid-row and front-row Việt Xanh Bailiff NPCs (2 left, 2 right)
 * spaced cleanly outward along the court corridor.
 */
export function drawThuongQuanFrontBailiffs(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number
): void {
  const alpha = getAppearAlpha(elapsedMs);
  if (alpha <= 0.04) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);

  // Mid row
  drawBailiffNpc(ctx, cx - 94, cy + 14, 'left', elapsedMs, alpha);
  drawBailiffNpc(ctx, cx + 98, cy + 14, 'right', elapsedMs, alpha);

  // Front row
  drawBailiffNpc(ctx, cx - 116, cy + 32, 'left', elapsedMs, alpha);
  drawBailiffNpc(ctx, cx + 120, cy + 32, 'right', elapsedMs, alpha);
}

/**
 * Draw Pixel Full HD Khai Phong Magistrate Court Desk (Bàn Công Đường Bao Thanh Thiên)
 * with carved dark rosewood frame, crimson gold-embroidered front silk drape, brush rack, inkstone, and imperial seal box.
 */
function drawThuongQuanCourtDeskInternal(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  view: 'front' | 'back',
  elapsedMs: number
): void {
  const alpha = getAppearAlpha(elapsedMs);
  if (alpha <= 0.04) return;

  // Materialize slightly up -> slam settle
  const dropProgress = Math.min(1, elapsedMs / 240);
  const dropOffset = Math.round((1 - dropProgress) * -5);
  const impactShake =
    elapsedMs >= 740 && elapsedMs < 920
      ? Math.round(Math.sin((elapsedMs - 740) * 0.09) * 1)
      : 0;

  // Place table directly in front of the character
  const dx = Math.round(charX - 24 + impactShake);
  const dy = Math.round(
    (view === 'back' ? charY - 34 : charY - 19) + dropOffset
  );

  ctx.save();
  ctx.globalAlpha = alpha;

  // Ground shadow under desk
  ctx.globalAlpha = alpha * 0.28;
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(dx + 2, dy + 23, 44, 3);
  ctx.globalAlpha = alpha;

  // Dark rosewood tabletop frame (48x23px footprint)
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(dx, dy, 48, 24);

  // Polished rosewood top surface
  ctx.fillStyle = '#5C2C16';
  ctx.fillRect(dx + 1, dy + 1, 46, 5);
  ctx.fillStyle = '#854322';
  ctx.fillRect(dx + 2, dy + 1, 44, 2);
  ctx.fillStyle = '#A85B32';
  ctx.fillRect(dx + 4, dy + 1, 40, 1);

  // Carved wood apron beam beneath tabletop
  ctx.fillStyle = '#3B1A0D';
  ctx.fillRect(dx + 1, dy + 6, 46, 2);

  // Desk legs left & right
  ctx.fillStyle = '#4A2211';
  ctx.fillRect(dx + 2, dy + 8, 3, 15);
  ctx.fillRect(dx + 43, dy + 8, 3, 15);
  ctx.fillStyle = '#6E361B';
  ctx.fillRect(dx + 2, dy + 8, 1, 14);
  ctx.fillRect(dx + 43, dy + 8, 1, 14);

  // Crimson silk embroidered court table drape (Khăn phủ công đường thêu vàng)
  ctx.fillStyle = '#7F1D1D';
  ctx.fillRect(dx + 5, dy + 8, 38, 15);
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(dx + 6, dy + 8, 36, 13);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(dx + 8, dy + 9, 32, 10);

  // Golden border & cloud emblem on drape
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 6, dy + 8, 36, 1);
  ctx.fillRect(dx + 6, dy + 20, 36, 1);
  ctx.fillRect(dx + 6, dy + 8, 1, 13);
  ctx.fillRect(dx + 41, dy + 8, 1, 13);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(dx + 7, dy + 8, 34, 1);
  // Central gold sun/justice medallion
  ctx.fillStyle = '#D97706';
  ctx.fillRect(dx + 20, dy + 11, 8, 7);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 21, dy + 12, 6, 5);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(dx + 22, dy + 13, 4, 3);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(dx + 23, dy + 14, 2, 1);

  // Corner gold embroidery curls
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 9, dy + 11, 2, 2);
  ctx.fillRect(dx + 37, dy + 11, 2, 2);
  ctx.fillRect(dx + 9, dy + 17, 2, 2);
  ctx.fillRect(dx + 37, dy + 17, 2, 2);

  // Court desk props on tabletop:
  // 1) Left: Wooden tally holder barrel (Ống lệnh bài đỏ-vàng)
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(dx + 5, dy - 6, 6, 8);
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(dx + 6, dy - 5, 4, 6);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 6, dy - 3, 4, 1);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(dx + 7, dy - 7, 1, 2);
  ctx.fillRect(dx + 9, dy - 7, 1, 2);

  // 2) Center-left: Inkstone & white paper sheet
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(dx + 14, dy + 2, 5, 3);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(dx + 15, dy + 2, 3, 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(dx + 21, dy + 2, 8, 3);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(dx + 21, dy + 4, 8, 1);

  // 3) Right: Imperial Gold Seal box (Ấn đường) + wooden gavel (Kinh đường mộc)
  ctx.fillStyle = '#1B120E';
  ctx.fillRect(dx + 32, dy - 2, 6, 5);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(dx + 33, dy - 1, 4, 3);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(dx + 34, dy - 1, 2, 1);
  ctx.fillStyle = '#5C2C16';
  ctx.fillRect(dx + 40, dy + 2, 5, 2);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(dx + 41, dy + 2, 3, 1);

  ctx.restore();
}

export function drawThuongQuanCourtDesk(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  view: 'front' | 'back',
  elapsedMs: number
): void {
  // Back-view desk is rendered in drawThuongQuanFloorAndBackBailiffs for crisp layering
  if (view === 'back') return;
  drawThuongQuanCourtDeskInternal(ctx, charX, charY, view, elapsedMs);
}

/**
 * Draw crisp Pixel HD Thrown Judgment Tally Stick (Hỏa Thiêm / Lệnh Bài Phán Quyết),
 * unrolling Hanging Decree Scroll (Quyển Trục Thư) beside the official,
 * and crisp mini decree characters rising & floating out from the open scroll!
 */
export function drawThuongQuanScrollAndTally(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  view: 'front' | 'back',
  elapsedMs: number
): void {
  const alpha = getAppearAlpha(elapsedMs);
  if (alpha <= 0.04) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  // --- 1. HỎA THIÊM / LỆNH BÀI PHÁN QUYẾT (Bolder, Larger Judgment Tally Stick thrown farther forward) ---
  const landCenterX = charX + 4;
  const landCenterY = view === 'back' ? charY - 40 : charY + 23;

  if (elapsedMs < 480) {
    const raiseEase = 1 - Math.pow(1 - elapsedMs / 480, 2);
    const tx = Math.round(charX + 16);
    const ty = Math.round(charY - 29 - raiseEase * 30);

    // Golden glint around raised tally
    if (elapsedMs > 160) {
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(tx - 5, ty - 9, 2, 1);
      ctx.fillRect(tx + 4, ty - 6, 2, 1);
      ctx.globalAlpha = alpha;
    }

    // Prominent vertical crimson-and-gold bamboo decree tally (5x14px)
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(tx - 2, ty - 12, 5, 14);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(tx - 1, ty - 11, 3, 12);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(tx, ty - 9, 1, 8);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(tx - 1, ty - 11, 3, 3);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(tx, ty - 10, 1, 2);
    ctx.fillRect(tx - 1, ty - 5, 3, 1);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(tx - 1, ty - 1, 3, 2);
  } else if (elapsedMs < 860) {
    const p = (elapsedMs - 480) / 380;
    const startX = charX + 16;
    const startY = charY - 58;
    const arc = Math.sin(p * Math.PI) * 24;
    const fx = Math.round(startX + (landCenterX - startX) * p);
    const fy = Math.round(startY + (landCenterY - startY) * p - arc);

    // Rich crimson-gold ember trail behind flying tally
    for (let t = 1; t <= 4; t++) {
      const tp = Math.max(0, p - t * 0.085);
      const tArc = Math.sin(tp * Math.PI) * 24;
      const tx = Math.round(startX + (landCenterX - startX) * tp);
      const ty = Math.round(startY + (landCenterY - startY) * tp - tArc);
      ctx.globalAlpha = alpha * (0.76 - t * 0.16);
      ctx.fillStyle = t === 1 ? '#FFFFFF' : t === 2 ? '#FEF08A' : t === 3 ? '#FACC15' : '#EF4444';
      ctx.fillRect(tx, ty, 2, 2);
    }
    ctx.globalAlpha = alpha;

    // Larger tumbling tally sprite (14x5 or 5x14)
    const spinPhase = Math.floor(p * 6) % 2;
    if (spinPhase === 0) {
      ctx.fillStyle = '#1B120E';
      ctx.fillRect(fx - 7, fy - 2, 14, 5);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(fx - 6, fy - 1, 12, 3);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(fx + 3, fy - 1, 3, 3);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(fx - 2, fy, 3, 1);
    } else {
      ctx.fillStyle = '#1B120E';
      ctx.fillRect(fx - 2, fy - 7, 5, 14);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(fx - 1, fy - 6, 3, 12);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(fx - 1, fy - 6, 3, 3);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(fx, fy - 2, 1, 3);
    }
  } else {
    // Landed prominently on the floor well in front of the magistrate desk
    const landX = Math.round(landCenterX - 7);
    const landY = Math.round(landCenterY - 2);

    if (elapsedMs < 1340) {
      const sp = (elapsedMs - 860) / 480;
      const spread = Math.round(sp * 15);
      ctx.globalAlpha = alpha * (1 - sp);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(landX - 4 - spread, landY + 1, 3, 2);
      ctx.fillRect(landX + 16 + spread, landY + 1, 3, 2);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(landX - 2 - Math.round(spread * 0.65), landY + 4, 2, 1);
      ctx.fillRect(landX + 14 + Math.round(spread * 0.65), landY + 4, 2, 1);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(landX + 5, landY - 3 - Math.round(sp * 7), 5, 2);
      ctx.globalAlpha = alpha;
    }

    // Soft ground shadow under larger landed tally stick
    ctx.globalAlpha = alpha * 0.36;
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(landX, landY + 4, 16, 2);
    ctx.globalAlpha = alpha;

    // Larger landed horizontal crimson-and-gold judgment tally (16x5px)
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(landX - 1, landY - 1, 17, 6);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(landX, landY, 15, 4);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(landX + 1, landY, 12, 3);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(landX + 2, landY + 1, 8, 1);
    // Gold end caps + decree badge band
    ctx.fillStyle = '#D97706';
    ctx.fillRect(landX, landY, 2, 4);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(landX + 11, landY, 4, 4);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(landX + 12, landY + 1, 2, 2);
    ctx.fillRect(landX + 5, landY + 1, 3, 2);
    // Subtle periodic gold shimmer on landed tally
    const shimmer = (Math.floor(elapsedMs / 320) % 4 === 0);
    if (shimmer) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(landX + 12, landY, 2, 1);
      ctx.fillRect(landX + 6, landY + 1, 1, 1);
    }
  }

  // --- 2. QUYỂN TRỤC THƯ (Imperial Hanging Scroll) beside the official ---
  if (elapsedMs >= 740) {
    const unfurlT = Math.min(1, (elapsedMs - 740) / 420);
    const easeUnfurl = 1 - Math.pow(1 - unfurlT, 2);
    const bob = Math.round(Math.sin(elapsedMs * 0.0055) * 1.2);

    const sx = Math.round(charX + 22);
    const sy = Math.round(charY - 62 + bob);
    const bodyH = Math.max(4, Math.round(easeUnfurl * 20));

    // Soft bright gold aura pixel sparkle around scroll right when opening
    if (elapsedMs < 1300) {
      const burstA = Math.sin(((elapsedMs - 740) / 560) * Math.PI);
      if (burstA > 0.1) {
        ctx.globalAlpha = alpha * burstA * 0.85;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(sx - 3, sy + 5, 2, 1);
        ctx.fillRect(sx + 23, sy + 6, 2, 1);
        ctx.fillRect(sx + 10, sy - 4, 1, 2);
        ctx.globalAlpha = alpha;
      }
    }

    // Left & right crimson silk tassels hanging from top roller ends
    const tasselH = Math.min(10, Math.round(3 + easeUnfurl * 7));
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(sx - 2, sy + 2, 3, tasselH + 1);
    ctx.fillRect(sx + 21, sy + 2, 3, tasselH + 1);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(sx - 1, sy + 2, 2, tasselH);
    ctx.fillRect(sx + 21, sy + 2, 2, tasselH);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx - 1, sy + 2, 2, 1);
    ctx.fillRect(sx + 21, sy + 2, 2, 1);

    // Top wooden/golden scroll roller bar (22px wide)
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(sx - 1, sy - 1, 24, 4);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(sx, sy, 22, 2);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx, sy, 3, 2);
    ctx.fillRect(sx + 19, sy, 3, 2);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx + 3, sy, 16, 1);

    // Parchment scroll body unfurling downward
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(sx + 2, sy + 3, 18, bodyH);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(sx + 3, sy + 3, 1, bodyH - 1);
    ctx.fillRect(sx + 18, sy + 3, 1, bodyH - 1);
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(sx + 4, sy + 3, 14, bodyH - 1);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(sx + 5, sy + 4, 12, Math.max(1, bodyH - 3));

    // Tiny calligraphic strokes & cinnabar seal visible inside scroll once unfurled
    if (bodyH >= 12) {
      ctx.fillStyle = '#451A03';
      ctx.fillRect(sx + 14, sy + 5, 2, 1);
      ctx.fillRect(sx + 15, sy + 6, 1, 3);
      ctx.fillRect(sx + 13, sy + 10, 3, 1);
      ctx.fillRect(sx + 10, sy + 5, 2, 1);
      ctx.fillRect(sx + 10, sy + 7, 2, 2);
      ctx.fillRect(sx + 9, sy + 11, 3, 1);
      ctx.fillRect(sx + 6, sy + 6, 2, 1);
      ctx.fillRect(sx + 6, sy + 8, 2, 2);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx + 6, sy + 12, 3, 3);
      ctx.fillStyle = '#FCA5A5';
      ctx.fillRect(sx + 7, sy + 13, 1, 1);
    }

    // Bottom wooden/golden scroll roller bar moving down with unfurl
    const botY = sy + 2 + bodyH;
    ctx.fillStyle = '#1B120E';
    ctx.fillRect(sx - 1, botY, 24, 4);
    ctx.fillStyle = '#92400E';
    ctx.fillRect(sx, botY + 1, 22, 2);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx, botY + 1, 3, 2);
    ctx.fillRect(sx + 19, botY + 1, 3, 2);

    // --- 3. VÀI CHỮ NHỎ BAY RA TỪ TRỤC (Calligraphy Glyphs Floating Out across 8s) ---
    if (elapsedMs >= 1020) {
      const GLYPHS = [
        ['###', '.#.', '###', '.#.'],
        ['.#.', '###', '#.#', '.#.'],
        ['##.', '.#.', '###', '.#.'],
        ['###', '#.#', '###', '#.#'],
        ['.#.', '##.', '.#.', '###'],
      ];

      const SPAWN_SPECS = [
        { delay: 1020, life: 1450, ox: 12, oy: 10, vx: 11, vy: -18, gold: true },
        { delay: 1420, life: 1500, ox: 8, oy: 12, vx: -7, vy: -16, gold: false },
        { delay: 1880, life: 1450, ox: 15, oy: 11, vx: 15, vy: -14, gold: true },
        { delay: 2380, life: 1450, ox: 10, oy: 13, vx: 6, vy: -20, gold: false },
        { delay: 2920, life: 1450, ox: 14, oy: 9, vx: 13, vy: -15, gold: true },
        { delay: 3500, life: 1450, ox: 9, oy: 11, vx: -8, vy: -18, gold: false },
        { delay: 4120, life: 1450, ox: 12, oy: 10, vx: 10, vy: -16, gold: true },
        { delay: 4780, life: 1450, ox: 10, oy: 12, vx: -6, vy: -17, gold: false },
        { delay: 5450, life: 1450, ox: 14, oy: 10, vx: 12, vy: -16, gold: true },
        { delay: 6150, life: 1350, ox: 11, oy: 11, vx: 8, vy: -15, gold: false },
      ];

      for (let i = 0; i < SPAWN_SPECS.length; i++) {
        const sp = SPAWN_SPECS[i];
        const age = elapsedMs - sp.delay;
        if (age <= 0 || age >= sp.life) continue;
        const p = age / sp.life;
        const gx = Math.round(sx + sp.ox + sp.vx * p + Math.sin(p * Math.PI * 2 + i) * 1.6);
        const gy = Math.round(sy + sp.oy + sp.vy * p);
        const gAlpha = Math.sin(p * Math.PI) * alpha;
        if (gAlpha <= 0.08) continue;

        ctx.globalAlpha = gAlpha;
        const glyph = GLYPHS[i % GLYPHS.length];
        ctx.fillStyle = sp.gold ? '#FEF08A' : '#EF4444';
        for (let r = 0; r < glyph.length; r++) {
          const row = glyph[r];
          for (let c = 0; c < row.length; c++) {
            if (row[c] === '#') {
              ctx.fillRect(gx + c, gy + r, 1, 1);
            }
          }
        }
        ctx.fillStyle = sp.gold ? '#FFFFFF' : '#FACC15';
        ctx.fillRect(gx + 1, gy, 1, 1);
      }
    }
  }

  ctx.restore();
}

// ===== MERGED FROM: src/engine/akatsukiVfx.ts =====
export const AKATSUKI_CAST_DURATION_MS = 13600;

export interface AkatsukiCastState {
  active: boolean;
  startedAt: number;
}

export interface AkatsukiPoseMetrics {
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
 * Akatsuki Supreme Tsukuyomi Eclipse & Crow Perch timeline (0..13600ms):
 *  - 0..950ms: Right arm smoothly extends outward for the crow perch; left hand tucks to chest
 *  - 950..13050ms: Holds iconic extended-arm crow perch steady across the 10-second Eclipse spectacle
 *  - 13050..13600ms: Smoothly eases arm back to neutral stance
 */
export function getAkatsukiPoseMetrics(elapsedMs: number): AkatsukiPoseMetrics {
  const e = Math.max(0, Math.min(AKATSUKI_CAST_DURATION_MS, elapsedMs));

  if (e < 950) {
    const t = e / 950;
    const ease = 1 - Math.pow(1 - t, 2);
    return {
      bodyY: 0,
      headY: 0,
      leftHandX: Math.round(33 + ease * 10),
      leftHandY: Math.round(73 - ease * 9),
      rightHandX: Math.round(62 + ease * 12),
      rightHandY: Math.round(73 - ease * 18),
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  if (e < 13050) {
    return {
      bodyY: 0,
      headY: 0,
      leftHandX: 43,
      leftHandY: 64,
      rightHandX: 74,
      rightHandY: 55,
      leftLegDy: 0,
      rightLegDy: 0,
    };
  }

  const outT = (e - 13050) / (AKATSUKI_CAST_DURATION_MS - 13050);
  const easeOut = 1 - outT;
  return {
    bodyY: 0,
    headY: 0,
    leftHandX: Math.round(33 + easeOut * 10),
    leftHandY: Math.round(73 - easeOut * 9),
    rightHandX: Math.round(62 + easeOut * 12),
    rightHandY: Math.round(73 - easeOut * 18),
    leftLegDy: 0,
    rightLegDy: 0,
  };
}

/**
 * Discrete cache-friendly frame index for renderBase2ToCanvas
 * so map player sprite caches stay compact.
 */
export function computeAkatsukiCastFrame(elapsedMs: number): {
  pFrame: number;
  pSampleTick: number;
} {
  const e = Math.max(0, Math.min(AKATSUKI_CAST_DURATION_MS - 1, elapsedMs));
  if (e < 950) {
    const idx = Math.min(3, Math.floor((e / 950) * 4));
    return { pFrame: idx, pSampleTick: idx * 240 + 110 };
  }
  if (e < 13050) {
    return { pFrame: 4, pSampleTick: 2000 };
  }
  return { pFrame: 5, pSampleTick: 13320 };
}

/**
 * Dramatic Akatsuki Eclipse & Crow Flock Web Audio SFX:
 * deep shinobi resonance -> eclipse chime -> blood moon shimmer.
 */
export function playAkatsukiCastSound(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(105, now + 0.05);
    bassOsc.frequency.exponentialRampToValueAtTime(55, now + 2.5);
    bassGain.gain.setValueAtTime(0.001, now + 0.05);
    bassGain.gain.linearRampToValueAtTime(0.085, now + 0.45);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 2.65);

    const bassFilter = ctx.createBiquadFilter();
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(320, now + 0.05);
    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(ctx.destination);
    bassOsc.start(now + 0.05);
    bassOsc.stop(now + 2.75);

    const notes = [
      { t: 0.4, f: 523.25, dur: 0.55, vol: 0.09 },
      { t: 0.85, f: 659.25, dur: 0.65, vol: 0.095 },
      { t: 2.25, f: 1174.66, dur: 1.15, vol: 0.12 },
      { t: 2.42, f: 1760.0, dur: 0.95, vol: 0.095 },
      { t: 2.8, f: 1318.51, dur: 0.85, vol: 0.08 },
    ];
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(n.vol, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.04);
    }

    window.setTimeout(() => {
      void ctx.close();
    }, 4400);
  } catch {
    // Audio optional
  }
}

// ============================================================================
// CRISP FULL-HD PIXEL ART SPRITES (PRE-BAKED ONCE, ZERO PER-FRAME ALLOCATION)
// ============================================================================

const CROW_PALETTE: Record<string, string> = {
  O: '#09090B',
  K: '#18181B',
  B: '#27272A',
  V: '#334155', // deep slate-indigo wing feather tone
  H: '#475569',
  M: '#94A3B8', // crisp moonlight silver rim highlight so crows pop clearly
  E: '#CBD5E1', // bright upper-wing glint
  S: '#64748B',
  L: '#E2E8F0',
  R: '#EF4444',
  W: '#FFFFFF',
};

// 20x14 Flying Pixel Crow — Wings Raised (silver-rimmed wingtips for high contrast)
const CROW_FLY_UP_ROWS = [
  '.OOO............OOO.',
  'OEEBBO........OBBEEO',
  'OMMBBKO......OKBBMMO',
  '.OKHBVKO....OKVBHKO.',
  '..OKBBBOO..OOBBBKO..',
  '...OKKBBBBBBBBKKO...',
  '....OKBKMRWKKMSO....',
  '....OKKBBBBBBBSLO...',
  '...OKKBBBBBBKKOO....',
  '..OKKKBBBBKKO.......',
  '.OKK.OKKKO..........',
  'OOO..O..O...........',
];

// 20x14 Flying Pixel Crow — Wings Level Glide
const CROW_FLY_MID_ROWS = [
  '....................',
  '....................',
  '..OOOOOO....OOOOOO..',
  '.OEEBBBBKOOOKBBBBEEO',
  'OMMBBVKBBBBBBKVBBMMO',
  '.OKKKKKBRWKKBBKKKKO.',
  '...OKKBBBBBBBBBSLO..',
  '..OKKBBBBKKKKO.OO...',
  '.OKK.OKKKKO.........',
  'OOO...O..O..........',
  '....................',
  '....................',
];

// 20x14 Flying Pixel Crow — Wings Swept Down
const CROW_FLY_DOWN_ROWS = [
  '....................',
  '.......OOOOOO.......',
  '.....OKEBBBBKO......',
  '....OKBBRWKBSLO.....',
  '....OKKBBBBBSOO.....',
  '...OKBKKKKKKBKO.....',
  '.OOMBVKO..OKVBMOO...',
  'OEEBHKO....OKHBEEO..',
  'OMMBKO......OKBMMO..',
  'OKKO..........OKKO..',
  'OO..............OO..',
  '....................',
];

// 16x13 Perched Pixel Crow with crisp silver-rimmed wing & glowing crimson eye
const CROW_PERCH_ROWS = [
  '.......OOOOO....',
  '.....OOMEEEKO...',
  '...OLSKBBRWKO...',
  '...OOSKBBBBBKO..',
  '.....OKBMHHBKO..',
  '.....OKMBBVBKKO.',
  '.....OKBBBBBBKO.',
  '......OKBBBBKKO.',
  '......OKKBBKKKO.',
  '.......OKKK.KKKO',
  '.......O..O..KKO',
  '......OO..OO..OO',
];

// 24x11 Authentic 3-lobe Akatsuki crimson-white cloud
const SKY_CLOUD_SMALL_ROWS = [
  '........OOOOOO..........',
  '......OOWWWWWWO.........',
  '..OOOOOWWRRRRWWOOOO.....',
  '.OOWWWWRRRRRRRWWWWOO....',
  'OWWRRRRRRRQRRRRRRRRWO...',
  'OWRRRRRRRRRRRRRRRRRWWO..',
  'OWWRRRRRRRRRRRRRRRRRWWO.',
  '.OWWRRRRRRRRRRRRRRRRWWO.',
  '..OOWWWWWWWWWWWWWWWWWOO.',
  '....OOOOOOOOOOOOOOOOO...',
];

const SKY_CLOUD_PALETTE: Record<string, string> = {
  O: '#2D0A14',
  W: '#FFFFFF',
  R: '#DC2626',
  Q: '#F87171',
};

// 44x15 Billowing multi-puff sky clouds lit with glowing crimson-rose moonlight
const STORM_CLOUD_BANK_ROWS = [
  '...............OOOOOOOOO....................',
  '............OOOMMMMMMMMMOOO.................',
  '.......OOOOOMMMBBBBBBBBBMOOOOO..............',
  '.....OOMMMMBBBBHHHHHHBBBBMMMMMOOO...........',
  '..OOOMMBBBHHHHHBBBBBBHHHHHBBBBMMMOOO........',
  '.OMMMBBHHBBBBBBBBBBBBBBBBBBBBHHBBBMMOO......',
  'OMMBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBMO.....',
  'OMBBBBBKKKKKKKKKKKKBBBBBBBBBBKKKKKKBBBMO....',
  '.OMKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKMO.....',
  '..OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO......',
];

const STORM_CLOUD_PALETTE: Record<string, string> = {
  O: '#2A0B24',
  M: '#FB7185', // glowing blood-moon rim light on top of cloud puffs
  H: '#BE185D', // warm crimson-magenta upper cloud puff
  B: '#581C48', // rich plum-violet cloud body
  K: '#361032', // cloud underside shadow
};

const crowFlyCache = new Map<'up' | 'mid' | 'down', HTMLCanvasElement>();
let cachedCrowPerch: HTMLCanvasElement | null = null;
let cachedSkyCloud: HTMLCanvasElement | null = null;
let cachedStormBank: HTMLCanvasElement | null = null;
let cachedSunSprite: HTMLCanvasElement | null = null;
let cachedSilverMoonSprite: HTMLCanvasElement | null = null;
let cachedBloodMoonSprites: HTMLCanvasElement[] | null = null;
let cachedSkyBackdrop: HTMLCanvasElement | null = null;

function buildPixelSprite(
  rows: string[],
  palette: Record<string, string>
): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0]?.length ?? 1;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        const col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}

function getCrowFlySprite(flap: 'up' | 'mid' | 'down'): HTMLCanvasElement {
  const hit = crowFlyCache.get(flap);
  if (hit) return hit;
  const rows =
    flap === 'up'
      ? CROW_FLY_UP_ROWS
      : flap === 'mid'
        ? CROW_FLY_MID_ROWS
        : CROW_FLY_DOWN_ROWS;
  const sprite = buildPixelSprite(rows, CROW_PALETTE);
  crowFlyCache.set(flap, sprite);
  return sprite;
}

function getCrowPerchSprite(): HTMLCanvasElement {
  if (!cachedCrowPerch) {
    cachedCrowPerch = buildPixelSprite(CROW_PERCH_ROWS, CROW_PALETTE);
  }
  return cachedCrowPerch;
}

function getSkyCloudSprite(): HTMLCanvasElement {
  if (!cachedSkyCloud) {
    cachedSkyCloud = buildPixelSprite(SKY_CLOUD_SMALL_ROWS, SKY_CLOUD_PALETTE);
  }
  return cachedSkyCloud;
}

function getStormBankSprite(): HTMLCanvasElement {
  if (!cachedStormBank) {
    cachedStormBank = buildPixelSprite(STORM_CLOUD_BANK_ROWS, STORM_CLOUD_PALETTE);
  }
  return cachedStormBank;
}

/**
 * Draw crisp Pixel-HD Crow anywhere (used by both passive companion and cast swarm).
 * Center anchor (x, y) for fly; bottom-center claw perch anchor for perch.
 */
export function drawAkatsukiCompanionCrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  mode: 'fly' | 'perch' = 'fly',
  scale = 1,
  flipX = false
): void {
  const sprite =
    mode === 'perch'
      ? getCrowPerchSprite()
      : getCrowFlySprite(
          (['up', 'mid', 'down', 'mid'] as const)[Math.floor(tick / 135) % 4]
        );

  const w = Math.round(sprite.width * scale);
  const h = Math.round(sprite.height * scale);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (flipX) {
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(-1, 1);
    ctx.drawImage(
      sprite,
      Math.round(-w / 2),
      mode === 'perch' ? -h : Math.round(-h / 2),
      w,
      h
    );
  } else {
    ctx.drawImage(
      sprite,
      Math.round(x - w / 2),
      mode === 'perch' ? Math.round(y - h) : Math.round(y - h / 2),
      w,
      h
    );
  }
  ctx.restore();
}

/**
 * Pre-bake wide glowing Crimson-Twilight pixel sky (~360x216) with smooth feathered edge alpha
 * so black/silver-highlighted crows pop out clearly against the crimson mist.
 */
function getSkyBackdropCanvas(): HTMLCanvasElement {
  if (cachedSkyBackdrop) return cachedSkyBackdrop;
  const W = 360;
  const H = 216;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    const cx = W / 2;
    const cy = H * 0.54;
    for (let y = 0; y < H; y += 2) {
      for (let x = 0; x < W; x += 2) {
        const nx = (x - cx) / (W * 0.49);
        const ny = (y - cy) / (H * 0.49);
        const d = nx * nx + ny * ny;
        if (d > 1.0) continue;

        // Smooth edge feathering via continuous alpha + subtle pixel step (no harsh dark checkerboard border)
        const edgeFade = d > 0.58 ? Math.max(0, 1 - (d - 0.58) / 0.42) : 1;
        const vert = y / H;
        ctx.globalAlpha = edgeFade * 0.78;
        if (vert < 0.28) {
          ctx.fillStyle = '#311238';
        } else if (vert < 0.54) {
          ctx.fillStyle = '#5B163C';
        } else if (vert < 0.78) {
          ctx.fillStyle = '#881D37';
        } else {
          ctx.fillStyle = '#A8263C';
        }
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Crisp twinkling night stars across upper crimson-plum twilight
    const stars: Array<[number, number, string]> = [
      [70, 34, '#FFFFFF'], [96, 22, '#FDE047'], [122, 46, '#FFFFFF'],
      [148, 26, '#FCA5A5'], [216, 28, '#FFFFFF'], [242, 46, '#FDE047'],
      [272, 24, '#FFFFFF'], [296, 40, '#FCA5A5'], [76, 68, '#FFFFFF'],
      [286, 72, '#FFFFFF'], [58, 96, '#FCA5A5'], [302, 92, '#FFFFFF'],
      [108, 86, '#FFFFFF'], [254, 84, '#FDE047'],
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, col] = stars[i];
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = col;
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  cachedSkyBackdrop = c;
  return c;
}

/**
 * 44x44 Pixel-HD Golden Sun orb for Eclipse Merge
 */
function getSunSprite(): HTMLCanvasElement {
  if (cachedSunSprite) return cachedSunSprite;
  const size = 44;
  const cx = 21.5;
  const cy = 21.5;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > 21) continue;
        if (d > 17.5) {
          if ((x + y) % 2 === 0) {
            ctx.fillStyle = '#EA580C';
            ctx.fillRect(x, y, 1, 1);
          }
        } else if (d > 14.5) {
          ctx.fillStyle = '#F97316';
          ctx.fillRect(x, y, 1, 1);
        } else if (d > 9.5) {
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x, y, 1, 1);
        } else {
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  cachedSunSprite = c;
  return c;
}

/**
 * 42x42 Pixel-HD Silver Moon orb for Eclipse Merge
 */
function getSilverMoonSprite(): HTMLCanvasElement {
  if (cachedSilverMoonSprite) return cachedSilverMoonSprite;
  const size = 42;
  const cx = 20.5;
  const cy = 20.5;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 19) continue;
        if (d > 16.5) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(x, y, 1, 1);
        } else {
          const crater1 = Math.hypot(x - 15, y - 14) < 3.2;
          const crater2 = Math.hypot(x - 26, y - 24) < 3.8;
          const crater3 = Math.hypot(x - 16, y - 27) < 2.2;
          if (crater1 || crater2 || crater3) {
            ctx.fillStyle = '#94A3B8';
          } else if (dx + dy < -6) {
            ctx.fillStyle = '#FFFFFF';
          } else {
            ctx.fillStyle = '#E2E8F0';
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  cachedSilverMoonSprite = c;
  return c;
}

/**
 * Pre-bake 8 rotation frames of a MASSIVE 88x88 Pixel-HD Crimson Tsukuyomi Blood Moon
 * with true circular glowing crimson corona (no rectangular cross artifacts!).
 */
function getBloodMoonSprite(frameIdx: number): HTMLCanvasElement {
  if (!cachedBloodMoonSprites) {
    cachedBloodMoonSprites = [];
    const size = 88;
    const cx = 43.5;
    const cy = 43.5;
    const outerCoronaR = 43;
    const discR = 34;
    const rimR = 31.5;

    for (let f = 0; f < 8; f++) {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = false;
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const dx = x - cx;
            const dy = y - cy;
            const d = Math.hypot(dx, dy);
            if (d > outerCoronaR) continue;

            if (d > discR) {
              // Smooth circular outer corona glow
              const coronaT = 1 - (d - discR) / (outerCoronaR - discR);
              ctx.globalAlpha = coronaT * 0.42;
              ctx.fillStyle = d > discR + 4 ? '#EF4444' : '#F87171';
              ctx.fillRect(x, y, 1, 1);
              continue;
            }
            ctx.globalAlpha = 1;
            if (d > rimR) {
              ctx.fillStyle = '#450A0A';
              ctx.fillRect(x, y, 1, 1);
            } else if (d > 26.5) {
              ctx.fillStyle = '#991B1B';
              ctx.fillRect(x, y, 1, 1);
            } else if (Math.abs(d - 16.5) < 0.85 || Math.abs(d - 24.5) < 0.72) {
              ctx.fillStyle = '#180406';
              ctx.fillRect(x, y, 1, 1);
            } else if (d > 4.2) {
              const crater =
                Math.hypot(x - 31, y - 30) < 3.4 ||
                Math.hypot(x - 57, y - 51) < 4.1;
              if (crater) {
                ctx.fillStyle = '#B91C1C';
              } else if (d > 17) {
                ctx.fillStyle = '#DC2626';
              } else {
                ctx.fillStyle = '#EF4444';
              }
              ctx.fillRect(x, y, 1, 1);
            } else if (d > 2.2) {
              ctx.fillStyle = '#180406';
              ctx.fillRect(x, y, 1, 1);
            } else {
              ctx.fillStyle = '#FECACA';
              ctx.fillRect(x, y, 1, 1);
            }
          }
        }

        ctx.globalAlpha = 1;
        // Central Sharingan pupil
        ctx.fillStyle = '#09090B';
        ctx.fillRect(42, 42, 4, 4);
        ctx.fillStyle = '#FCA5A5';
        ctx.fillRect(43, 43, 2, 2);

        // 3 Rotating Sharingan Tomoe on inner ring (r=16.5)
        const baseAng = (f / 8) * ((Math.PI * 2) / 3);
        for (let k = 0; k < 3; k++) {
          const ang = baseAng + k * ((Math.PI * 2) / 3);
          const tx = Math.round(cx + Math.cos(ang) * 16.5);
          const ty = Math.round(cy + Math.sin(ang) * 16.5);
          ctx.fillStyle = '#09090B';
          ctx.fillRect(tx - 2, ty - 2, 4, 4);
          const tailAng = ang + 0.34;
          const tailX = Math.round(cx + Math.cos(tailAng) * 17.5);
          const tailY = Math.round(cy + Math.sin(tailAng) * 17.5);
          ctx.fillRect(tailX - 1, tailY - 1, 3, 3);
        }
      }
      cachedBloodMoonSprites.push(c);
    }
  }
  return cachedBloodMoonSprites[((frameIdx % 8) + 8) % 8];
}

// ============================================================================
// CROW FLOCK FLIGHT PATHS (WIDE SKY + CIRCLING CHARACTER FOR FULL 10s HOLD)
// ============================================================================

interface CrowSwarmSpec {
  delay: number;
  startX: number;
  startY: number;
  orbitX: number;
  orbitY: number;
  rx: number;
  ry: number;
  speed: number;
  phase: number;
  flipDir: boolean;
}

const CROW_SWARM_BACK: ReadonlyArray<CrowSwarmSpec> = [
  { delay: 2550, startX: 22, startY: -44, orbitX: -84, orbitY: -102, rx: 28, ry: 12, speed: 0.0014, phase: 0.2, flipDir: true },
  { delay: 2700, startX: 22, startY: -44, orbitX: 88, orbitY: -108, rx: 32, ry: 14, speed: 0.0013, phase: 1.1, flipDir: false },
  { delay: 2900, startX: -12, startY: -48, orbitX: -118, orbitY: -66, rx: 24, ry: 16, speed: 0.0016, phase: 2.0, flipDir: true },
  { delay: 3050, startX: 16, startY: -50, orbitX: 118, orbitY: -68, rx: 26, ry: 15, speed: 0.0015, phase: 2.8, flipDir: false },
  { delay: 3250, startX: 0, startY: -56, orbitX: -52, orbitY: -138, rx: 34, ry: 10, speed: 0.0012, phase: 3.6, flipDir: false },
  { delay: 3400, startX: 10, startY: -56, orbitX: 54, orbitY: -136, rx: 34, ry: 11, speed: 0.0012, phase: 4.3, flipDir: true },
  { delay: 3650, startX: -20, startY: -40, orbitX: -136, orbitY: -118, rx: 20, ry: 12, speed: 0.0017, phase: 5.1, flipDir: true },
  { delay: 3800, startX: 20, startY: -40, orbitX: 136, orbitY: -116, rx: 22, ry: 12, speed: 0.0016, phase: 0.8, flipDir: false },
];

const CROW_SWARM_FRONT: ReadonlyArray<CrowSwarmSpec> = [
  { delay: 2620, startX: 24, startY: -43, orbitX: -64, orbitY: -44, rx: 20, ry: 12, speed: 0.0018, phase: 0.4, flipDir: true },
  { delay: 2820, startX: 24, startY: -43, orbitX: 68, orbitY: -48, rx: 22, ry: 12, speed: 0.0017, phase: 1.9, flipDir: false },
  { delay: 3120, startX: 24, startY: -43, orbitX: -88, orbitY: -12, rx: 22, ry: 11, speed: 0.0015, phase: 2.7, flipDir: true },
  { delay: 3320, startX: 24, startY: -43, orbitX: 90, orbitY: -14, rx: 22, ry: 11, speed: 0.0015, phase: 3.5, flipDir: false },
  { delay: 3580, startX: 0, startY: -52, orbitX: -68, orbitY: -86, rx: 22, ry: 12, speed: 0.0014, phase: 4.1, flipDir: false },
  { delay: 3780, startX: 8, startY: -52, orbitX: 72, orbitY: -88, rx: 22, ry: 12, speed: 0.0014, phase: 5.0, flipDir: true },
  { delay: 4050, startX: -14, startY: -36, orbitX: -118, orbitY: -56, rx: 20, ry: 14, speed: 0.0016, phase: 1.3, flipDir: true },
  { delay: 4250, startX: 14, startY: -36, orbitX: 118, orbitY: -58, rx: 20, ry: 14, speed: 0.0016, phase: 2.4, flipDir: false },
];

const FEATHER_SPECS: ReadonlyArray<{
  dx: number;
  period: number;
  phase: number;
  crimson: boolean;
}> = [
  { dx: -115, period: 1900, phase: 0.08, crimson: false },
  { dx: -86, period: 2150, phase: 0.34, crimson: true },
  { dx: -58, period: 1750, phase: 0.62, crimson: false },
  { dx: -32, period: 2050, phase: 0.19, crimson: false },
  { dx: -8, period: 1850, phase: 0.51, crimson: true },
  { dx: 18, period: 1980, phase: 0.83, crimson: false },
  { dx: 44, period: 1780, phase: 0.27, crimson: true },
  { dx: 72, period: 2100, phase: 0.69, crimson: false },
  { dx: 98, period: 1880, phase: 0.42, crimson: true },
  { dx: 122, period: 2000, phase: 0.77, crimson: false },
];

function getAkatsukiAppearAlpha(elapsedMs: number): number {
  if (elapsedMs < 360) return Math.max(0, elapsedMs / 360);
  if (elapsedMs > AKATSUKI_CAST_DURATION_MS - 520) {
    return Math.max(0, (AKATSUKI_CAST_DURATION_MS - elapsedMs) / 520);
  }
  return 1;
}

function drawCrowSwarmLayer(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number,
  alpha: number,
  specs: ReadonlyArray<CrowSwarmSpec>
): void {
  if (elapsedMs < 2500) return;

  const steppedMs = Math.floor(elapsedMs / 45) * 45;
  ctx.save();
  for (let i = 0; i < specs.length; i++) {
    const sp = specs[i];
    const age = steppedMs - sp.delay;
    if (age < 0) continue;

    // 0..950ms burst outward from character/perch into wide scenic flight orbit, then hold circling smoothly!
    const launchP = Math.min(1, age / 950);
    const easeOut = 1 - Math.pow(1 - launchP, 2);

    const ang = steppedMs * sp.speed + sp.phase;
    const targetX = sp.orbitX + Math.cos(ang) * sp.rx;
    const targetY = sp.orbitY + Math.sin(ang) * sp.ry;

    const px = Math.round(charX + sp.startX + (targetX - sp.startX) * easeOut);
    const py = Math.round(charY + sp.startY + (targetY - sp.startY) * easeOut);
    const localTick = steppedMs + i * 165;
    const facingRight = Math.sin(ang) < 0 ? sp.flipDir : !sp.flipDir;

    ctx.globalAlpha = alpha * Math.min(0.98, 0.4 + launchP * 0.6);
    drawAkatsukiCompanionCrow(ctx, px, py, localTick, 'fly', 1.2, facingRight);
  }
  ctx.restore();
}

/**
 * Wide atmospheric cloudy sky + Sun/Moon eclipse merge into Crimson Blood Moon + back crow flock (NO ground circle).
 */
export function drawAkatsukiBackEffects(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number
): void {
  const alpha = getAkatsukiAppearAlpha(elapsedMs);
  if (alpha <= 0.03) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);

  // 1. Wide crimson-plum twilight sky backdrop behind the character (NO ground shadow/platform under feet)
  const sky = getSkyBackdropCanvas();
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha * 0.86;
  ctx.drawImage(sky, cx - Math.round(sky.width / 2), cy - 196);

  // 2. Rolling billowing twilight cloud banks & crisp Akatsuki red clouds across the wide sky
  const stormBank = getStormBankSprite();
  const skyCloud = getSkyCloudSprite();
  const cloudDrift = Math.floor(elapsedMs / 60) * 0.6;
  const bankPositions: ReadonlyArray<{ x: number; y: number; scale: number; speed: number; a: number }> = [
    { x: -120, y: -158, scale: 2, speed: 0.25, a: 0.72 },
    { x: 42, y: -162, scale: 2, speed: -0.22, a: 0.7 },
    { x: -132, y: -74, scale: 2, speed: 0.32, a: 0.78 },
    { x: 46, y: -70, scale: 2, speed: -0.28, a: 0.78 },
  ];
  for (let i = 0; i < bankPositions.length; i++) {
    const bp = bankPositions[i];
    const bx = Math.round(cx + bp.x + Math.sin(cloudDrift * 0.015 * bp.speed + i) * 10);
    const by = Math.round(cy + bp.y);
    ctx.globalAlpha = alpha * bp.a;
    ctx.drawImage(
      stormBank,
      bx,
      by,
      stormBank.width * bp.scale,
      stormBank.height * bp.scale
    );
  }

  const redCloudPositions: ReadonlyArray<{ dx: number; dy: number; phase: number }> = [
    { dx: -116, dy: -116, phase: 0.2 },
    { dx: 112, dy: -118, phase: 1.5 },
    { dx: -108, dy: -26, phase: 2.8 },
    { dx: 112, dy: -28, phase: 4.1 },
  ];
  for (let i = 0; i < redCloudPositions.length; i++) {
    const rc = redCloudPositions[i];
    const rx = Math.round(cx + rc.dx + Math.sin(elapsedMs * 0.0014 + rc.phase) * 7);
    const ry = Math.round(cy + rc.dy + Math.cos(elapsedMs * 0.0018 + rc.phase) * 2);
    ctx.globalAlpha = alpha * 0.86;
    ctx.drawImage(
      skyCloud,
      rx - skyCloud.width,
      ry - skyCloud.height,
      skyCloud.width * 2,
      skyCloud.height * 2
    );
  }

  // 3. Celestial Sun + Moon Convergence -> Eclipse Merge -> Massive Crimson Blood Moon (held 10s!)
  const moonCx = cx;
  const moonCy = cy - 122;

  if (elapsedMs < 2450) {
    // 0..2450ms: Golden Sun slides from left, Silver Moon slides from right to meet at center!
    const t = Math.min(1, elapsedMs / 2250);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const sep = Math.round((1 - ease) * 96);

    const sun = getSunSprite();
    const moon = getSilverMoonSprite();
    const sunX = moonCx - sep - Math.round(sun.width / 2);
    const sunY = moonCy - Math.round(sun.height / 2);
    const moonX = moonCx + sep - Math.round(moon.width / 2);
    const moonY = moonCy - Math.round(moon.height / 2);

    ctx.globalAlpha = alpha * Math.max(0.25, 1 - Math.max(0, (elapsedMs - 1950) / 500));
    ctx.drawImage(sun, sunX, sunY);
    ctx.drawImage(moon, moonX, moonY);

    // Expanding crimson-gold eclipse corona ring as Sun & Moon lock together (1750..2450ms)
    if (elapsedMs >= 1750) {
      const ep = (elapsedMs - 1750) / 700;
      const ringR = Math.round(22 + ep * 32);
      ctx.globalAlpha = alpha * Math.sin(ep * Math.PI) * 0.85;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(moonCx - ringR, moonCy - 2, ringR * 2, 4);
      ctx.fillRect(moonCx - 2, moonCy - ringR, 4, ringR * 2);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(moonCx - 14, moonCy - 14, 28, 28);
    }
  }

  if (elapsedMs >= 2200) {
    // Merged massive Crimson Blood Moon / Tsukuyomi with circular corona (2200..13600ms -> >10s full glory!)
    const emerge = Math.min(1, (elapsedMs - 2200) / 550);
    const moonFrame = Math.floor(elapsedMs / 240) % 8;
    const bloodMoon = getBloodMoonSprite(moonFrame);
    const bx = moonCx - Math.round(bloodMoon.width / 2);
    const by = moonCy - Math.round(bloodMoon.height / 2);

    ctx.globalAlpha = alpha * Math.min(0.98, 0.35 + emerge * 0.63);
    ctx.drawImage(bloodMoon, bx, by);
  }
  ctx.restore();

  // 4. Back Crow Swarm flying through clouds & Blood Moon sky
  drawCrowSwarmLayer(ctx, charX, charY, elapsedMs, alpha, CROW_SWARM_BACK);
}

/**
 * Draw companion crow flying onto character's outstretched hand & perching for 10s,
 * plus wide swirling front crow flock & drifting raven/crimson feathers.
 */
export function drawAkatsukiFrontEffects(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  elapsedMs: number
): void {
  const alpha = getAkatsukiAppearAlpha(elapsedMs);
  if (alpha <= 0.03) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);
  const pose = getAkatsukiPoseMetrics(elapsedMs);
  const handWorldX = cx + (pose.rightHandX - 48);
  const handWorldY = cy + (pose.rightHandY - 98);

  // 1. Companion Crow flies from left idle hover spot to perch squarely on character's extended hand!
  const idleCrowX = cx - 35;
  const idleCrowY = cy - 53;

  ctx.save();
  ctx.globalAlpha = alpha;
  if (elapsedMs < 1100) {
    // Arc smoothly from idle shoulder hover to extended hand perch
    const t = Math.min(1, elapsedMs / 1100);
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const arcY = -Math.sin(t * Math.PI) * 16;
    const fx = Math.round(idleCrowX + (handWorldX - idleCrowX) * ease);
    const fy = Math.round(idleCrowY + (handWorldY - 7 - idleCrowY) * ease + arcY);
    drawAkatsukiCompanionCrow(ctx, fx, fy, elapsedMs, 'fly', 1, true);
  } else if (elapsedMs < 13050) {
    // Perched proudly right on top of the outstretched hand for the full 10-second hold!
    const headBob = Math.floor(elapsedMs / 900) % 4 === 2 ? -1 : 0;
    drawAkatsukiCompanionCrow(
      ctx,
      handWorldX + 1,
      handWorldY + 1 + headBob,
      elapsedMs,
      'perch',
      1,
      false
    );
  } else {
    // Return flight smoothly back toward idle shoulder hover
    const t = Math.min(1, (elapsedMs - 13050) / (AKATSUKI_CAST_DURATION_MS - 13050));
    const ease = 1 - Math.pow(1 - t, 2);
    const fx = Math.round(handWorldX + (idleCrowX - handWorldX) * ease);
    const fy = Math.round(handWorldY - 7 + (idleCrowY - (handWorldY - 7)) * ease);
    drawAkatsukiCompanionCrow(ctx, fx, fy, elapsedMs, 'fly', 1, false);
  }
  ctx.restore();

  // 2. Burst of crisp animated crows gradually fanning out around character & Blood Moon
  drawCrowSwarmLayer(ctx, charX, charY, elapsedMs, alpha, CROW_SWARM_FRONT);

  // 3. Drifting black raven & crimson feathers across the wide sky
  if (elapsedMs >= 2600) {
    const fElapsed = Math.floor((elapsedMs - 2600) / 65) * 65;
    ctx.save();
    for (let i = 0; i < FEATHER_SPECS.length; i++) {
      const sp = FEATHER_SPECS[i];
      const p = (((fElapsed / sp.period + sp.phase) % 1) + 1) % 1;
      const fx = Math.round(cx + sp.dx + Math.sin(p * Math.PI * 2 + i) * 7);
      const fy = Math.round(cy - 138 + p * 155);
      const fAlpha = Math.sin(p * Math.PI) * alpha * 0.92;
      if (fAlpha <= 0.1) continue;

      ctx.globalAlpha = fAlpha;
      if (sp.crimson) {
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(fx - 1, fy, 3, 1);
        ctx.fillRect(fx, fy - 1, 1, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(fx, fy, 1, 1);
      } else {
        ctx.fillStyle = '#18181B';
        ctx.fillRect(fx, fy, 3, 1);
        ctx.fillRect(fx + 1, fy + 1, 3, 1);
        ctx.fillStyle = '#3F3F46';
        ctx.fillRect(fx + 1, fy, 1, 1);
      }
    }
    ctx.restore();
  }
}
