import { AvatarConfig } from '../types/avatar';
import {
  BASE2_CENTER_X,
  BASE2_TOP_PAD,
  BailiffPoseSpec,
  renderBase2ToCanvas,
} from './base2Renderer';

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
