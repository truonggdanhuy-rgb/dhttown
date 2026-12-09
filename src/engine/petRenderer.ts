/**
 * ============================================================================
 * DHTTOWN PET RENDERER — CANONICAL 3/4 POSE ENGINE (NATIVE 1:1 HD PIXEL)
 * ============================================================================
 * Standard rule (see src/PET_STANDARD.md):
 * - Every pet is drawn ONCE in a 3/4 diagonal side-profile facing RIGHT.
 * - Never draw separate front/back/4-direction sprite variants for pets.
 * - When facing/moving LEFT (`facing < 0`), mirror horizontally (`scale(-1, 1)`).
 * - Drawn natively at 1:1 world pixel density matching `base2Renderer.ts`
 *   (continuous 1px `#1B120E` outlines, zero downsampling loss, zero `shadowBlur`).
 * ============================================================================
 */

import { PetId } from '../data/petCatalog';

// Native 1:1 world sprite dimensions (~43px tall = 50% of ~84px player character)
export const PET_SPRITE_W = 62;
export const PET_SPRITE_H = 50;
export const PET_FOOT_Y = 46;

const OUTLINE = '#1B120E';

export interface PetFollowerState {
  x: number;
  y: number;
  facing: 1 | -1; // 1 = right (canonical), -1 = left (horizontal mirror)
  isMoving: boolean;
  initialized: boolean;
  walkPhaseMs: number;
}

export function createPetFollowerState(x = 0, y = 0): PetFollowerState {
  return {
    x,
    y,
    facing: 1,
    isMoving: false,
    initialized: false,
    walkPhaseMs: 0,
  };
}

export function updatePetFollower(
  state: PetFollowerState,
  dt: number,
  playerX: number,
  playerY: number,
  playerDirX: number,
  playerMoving: boolean,
  snapNow = false
): void {
  const trailSign = Math.abs(playerDirX) > 0.2 ? (playerDirX > 0 ? -1 : 1) : -1;
  const followTargetX = playerX + trailSign * 38;
  const followTargetY = playerY + 4;

  if (!state.initialized || snapNow) {
    state.x = followTargetX;
    state.y = followTargetY;
    state.facing = playerX >= state.x ? 1 : -1;
    state.isMoving = false;
    state.initialized = true;
    return;
  }

  const dx = followTargetX - state.x;
  const dy = followTargetY - state.y;
  const dist = Math.hypot(dx, dy);

  if (dist > 340) {
    state.x = followTargetX;
    state.y = followTargetY;
    state.isMoving = false;
    return;
  }

  const startDist = playerMoving ? 14 : 22;
  const stopDist = 6;
  const shouldWalk = state.isMoving ? dist > stopDist : dist > startDist;

  if (shouldWalk && dist > 0.5) {
    const speed = dist > 72 ? 215 : 178;
    const step = Math.min(dist - stopDist * 0.5, speed * dt);
    const vx = (dx / dist) * step;
    const vy = (dy / dist) * step;
    state.x += vx;
    state.y += vy;
    state.isMoving = true;
    state.walkPhaseMs += dt * 1000;

    if (Math.abs(vx) > 0.25) {
      state.facing = vx >= 0 ? 1 : -1;
    }
  } else {
    state.isMoving = false;
    state.walkPhaseMs = 0;
  }
}

// ---------------------------------------------------------------------------
// Crisp Native 1:1 Pixel Rasterizers (matches base2Renderer sharpness)
// ---------------------------------------------------------------------------

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  if (w <= 0 || h <= 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pDot(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

function fillPixelPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  color: string
) {
  if (pts.length < 3) return;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [, py] of pts) {
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const yStart = Math.floor(minY);
  const yEnd = Math.ceil(maxY);

  ctx.fillStyle = color;
  for (let y = yStart; y <= yEnd; y++) {
    const scanY = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= scanY && y2 > scanY) || (y2 <= scanY && y1 > scanY)) {
        const t = (scanY - y1) / (y2 - y1);
        xs.push(x1 + t * (x2 - x1));
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const lx = Math.floor(xs[i]);
      const rx = Math.ceil(xs[i + 1]);
      if (rx > lx) {
        ctx.fillRect(lx, y, rx - lx, 1);
      }
    }
  }
}

function fillPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  ctx.fillStyle = color;
  for (let y = y0; y <= y1; y++) {
    const ny = (y - cy) / (ry || 1);
    if (ny * ny > 1) continue;
    let spanStart = -1;
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / (rx || 1);
      if (nx * nx + ny * ny <= 1) {
        if (spanStart === -1) spanStart = x;
      } else if (spanStart !== -1) {
        ctx.fillRect(spanStart, y, x - spanStart, 1);
        spanStart = -1;
      }
    }
    if (spanStart !== -1) {
      ctx.fillRect(spanStart, y, x1 + 1 - spanStart, 1);
    }
  }
}

function fillPixelLimbSeg(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r1: number,
  r2: number,
  color: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  fillPixelPolygon(
    ctx,
    [
      [x1 + nx * r1, y1 + ny * r1],
      [x2 + nx * r2, y2 + ny * r2],
      [x2 - nx * r2, y2 - ny * r2],
      [x1 - nx * r1, y1 - ny * r1],
    ],
    color
  );
  fillPixelEllipse(ctx, x1, y1, r1, r1, color);
  fillPixelEllipse(ctx, x2, y2, r2, r2, color);
}

// Reusable scratch buffers for unbroken 1px cardinal outline stamping
let layerBuf: HTMLCanvasElement | null = null;
let tintBuf: HTMLCanvasElement | null = null;

function getOutlineScratchCanvases() {
  if (!layerBuf) {
    layerBuf = document.createElement('canvas');
    layerBuf.width = PET_SPRITE_W;
    layerBuf.height = PET_SPRITE_H;
  }
  if (!tintBuf) {
    tintBuf = document.createElement('canvas');
    tintBuf.width = PET_SPRITE_W;
    tintBuf.height = PET_SPRITE_H;
  }
  const lCtx = layerBuf.getContext('2d')!;
  const tCtx = tintBuf.getContext('2d')!;
  lCtx.imageSmoothingEnabled = false;
  tCtx.imageSmoothingEnabled = false;
  return { layer: layerBuf, lCtx, tint: tintBuf, tCtx };
}

/**
 * Renders one anatomical layer with an unbroken 1px pixel outline onto targetCtx.
 */
function drawOutlinedLayer(
  targetCtx: CanvasRenderingContext2D,
  outlineHex: string,
  drawInterior: (lCtx: CanvasRenderingContext2D) => void
) {
  const { layer, lCtx, tint, tCtx } = getOutlineScratchCanvases();
  lCtx.clearRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);
  drawInterior(lCtx);

  tCtx.globalCompositeOperation = 'source-over';
  tCtx.clearRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);
  tCtx.drawImage(layer, 0, 0);
  tCtx.globalCompositeOperation = 'source-in';
  tCtx.fillStyle = outlineHex;
  tCtx.fillRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);
  tCtx.globalCompositeOperation = 'source-over';

  targetCtx.drawImage(tint, -1, 0);
  targetCtx.drawImage(tint, 1, 0);
  targetCtx.drawImage(tint, 0, -1);
  targetCtx.drawImage(tint, 0, 1);
  targetCtx.drawImage(layer, 0, 0);
}

// ---------------------------------------------------------------------------
// Siêu Khuyển Cảnh Sát — Native 1:1 Crisp Pixel Art (62 x 50, feet at y = 46)
// ---------------------------------------------------------------------------

interface K9PoseSpec {
  bodyShiftY: number;
  headShiftY: number;
  tailLiftY: number;
  tonguePulse: boolean;
  beaconAlt: boolean;
  farFront: { kneeDx: number; kneeDy: number; pawDx: number; pawDy: number };
  nearFront: { kneeDx: number; kneeDy: number; pawDx: number; pawDy: number };
  farBack: { kneeDx: number; kneeDy: number; pawDx: number; pawDy: number };
  nearBack: { kneeDx: number; kneeDy: number; pawDx: number; pawDy: number };
}

const K9_POSES: Record<
  'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3',
  K9PoseSpec
> = {
  idle0: {
    bodyShiftY: 0,
    headShiftY: 0,
    tailLiftY: 0,
    tonguePulse: false,
    beaconAlt: false,
    farFront: { kneeDx: 1, kneeDy: 7, pawDx: 2, pawDy: 14 },
    nearFront: { kneeDx: 0, kneeDy: 7, pawDx: 1, pawDy: 14 },
    farBack: { kneeDx: 1, kneeDy: 6, pawDx: 1, pawDy: 13 },
    nearBack: { kneeDx: -2, kneeDy: 6, pawDx: -1, pawDy: 13 },
  },
  idle1: {
    bodyShiftY: 0,
    headShiftY: 0,
    tailLiftY: -1,
    tonguePulse: true,
    beaconAlt: true,
    farFront: { kneeDx: 1, kneeDy: 7, pawDx: 2, pawDy: 14 },
    nearFront: { kneeDx: 0, kneeDy: 7, pawDx: 1, pawDy: 14 },
    farBack: { kneeDx: 1, kneeDy: 6, pawDx: 1, pawDy: 13 },
    nearBack: { kneeDx: -2, kneeDy: 6, pawDx: -1, pawDy: 13 },
  },
  // 4-frame diagonal quadruped trot stride (zero awkward body bounce)
  walk0: {
    bodyShiftY: 0,
    headShiftY: 0,
    tailLiftY: -1,
    tonguePulse: false,
    beaconAlt: false,
    farFront: { kneeDx: 0, kneeDy: 7, pawDx: 1, pawDy: 14 },
    nearFront: { kneeDx: 2, kneeDy: 7, pawDx: 3, pawDy: 14 },
    farBack: { kneeDx: -2, kneeDy: 6, pawDx: -3, pawDy: 13 },
    nearBack: { kneeDx: 0, kneeDy: 6, pawDx: 0, pawDy: 13 },
  },
  walk1: {
    bodyShiftY: 0,
    headShiftY: 0,
    tailLiftY: -2,
    tonguePulse: true,
    beaconAlt: true,
    farFront: { kneeDx: -1, kneeDy: 7, pawDx: -1, pawDy: 14 },
    nearFront: { kneeDx: 4, kneeDy: 6, pawDx: 6, pawDy: 12 },
    farBack: { kneeDx: -4, kneeDy: 6, pawDx: -6, pawDy: 12 },
    nearBack: { kneeDx: 2, kneeDy: 5, pawDx: 3, pawDy: 11 },
  },
  walk2: {
    bodyShiftY: 1,
    headShiftY: 0,
    tailLiftY: -1,
    tonguePulse: true,
    beaconAlt: false,
    farFront: { kneeDx: 3, kneeDy: 5, pawDx: 3, pawDy: 11 },
    nearFront: { kneeDx: -1, kneeDy: 7, pawDx: -1, pawDy: 14 },
    farBack: { kneeDx: 2, kneeDy: 5, pawDx: 2, pawDy: 11 },
    nearBack: { kneeDx: -3, kneeDy: 6, pawDx: -3, pawDy: 13 },
  },
  walk3: {
    bodyShiftY: 0,
    headShiftY: 0,
    tailLiftY: -2,
    tonguePulse: false,
    beaconAlt: true,
    farFront: { kneeDx: 4, kneeDy: 6, pawDx: 6, pawDy: 12 },
    nearFront: { kneeDx: -2, kneeDy: 7, pawDx: -3, pawDy: 14 },
    farBack: { kneeDx: 2, kneeDy: 5, pawDx: 3, pawDy: 11 },
    nearBack: { kneeDx: -4, kneeDy: 6, pawDx: -6, pawDy: 12 },
  },
};

function drawDogLeg1x(
  targetCtx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  pawX: number,
  pawY: number,
  isFar: boolean,
  isHind: boolean
) {
  const baseCoat = isFar ? '#A65B24' : '#DE8E3E';
  const shadeCoat = isFar ? '#824418' : '#BC6C26';
  const lightCoat = isFar ? '#BD7132' : '#F2B463';
  const pawCoat = isFar ? '#BA7439' : '#F8D498';
  const upperR = isHind ? 2.2 : 1.8;
  const kneeR = isHind ? 1.5 : 1.3;
  const ankleR = 1.15;

  drawOutlinedLayer(targetCtx, OUTLINE, (ctx) => {
    fillPixelLimbSeg(ctx, hipX, hipY, kneeX, kneeY, upperR, kneeR, baseCoat);
    fillPixelLimbSeg(
      ctx,
      kneeX,
      kneeY,
      pawX,
      pawY - 1,
      kneeR,
      ankleR,
      baseCoat
    );
    // Clean 1px front highlight & rear shade
    pDot(ctx, Math.round((hipX + kneeX) * 0.5) + 1, Math.round((hipY + kneeY) * 0.5), lightCoat);
    pDot(ctx, Math.round((hipX + kneeX) * 0.5) - 1, Math.round((hipY + kneeY) * 0.5), shadeCoat);

    // Crisp dog paw pointing right (+X)
    px(ctx, pawX - 1, pawY - 1, 4, 2, pawCoat);
    if (!isFar) {
      pDot(ctx, pawX + 2, pawY, '#B87236');
    }
  });
}

function paintSieuKhuyenCanhSatFrame(
  ctx: CanvasRenderingContext2D,
  poseKey: keyof typeof K9_POSES
) {
  const pose = K9_POSES[poseKey];
  const by = pose.bodyShiftY;
  const hy = pose.headShiftY;

  ctx.clearRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);

  // Joint anchors in native 62x50 grid (feet at y = 46)
  const farFrontHip = { x: 40, y: 31 + by };
  const nearFrontHip = { x: 35, y: 31 + by };
  const farBackHip = { x: 22, y: 32 + by };
  const nearBackHip = { x: 17, y: 32 + by };

  // 1. Far-side legs (behind torso)
  drawDogLeg1x(
    ctx,
    farBackHip.x,
    farBackHip.y,
    farBackHip.x + pose.farBack.kneeDx,
    farBackHip.y + pose.farBack.kneeDy,
    farBackHip.x + pose.farBack.pawDx,
    farBackHip.y + pose.farBack.pawDy,
    true,
    true
  );
  drawDogLeg1x(
    ctx,
    farFrontHip.x,
    farFrontHip.y,
    farFrontHip.x + pose.farFront.kneeDx,
    farFrontHip.y + pose.farFront.kneeDy,
    farFrontHip.x + pose.farFront.pawDx,
    farFrontHip.y + pose.farFront.pawDy,
    true,
    false
  );

  // 2. Fluffy sweeping canine tail (extending left)
  const tl = pose.tailLiftY;
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelPolygon(
      lCtx,
      [
        [15, 25 + by],
        [9, 28 + by + tl],
        [4, 32 + by + tl],
        [5, 34 + by + tl],
        [11, 31 + by + tl],
        [17, 28 + by],
      ],
      '#CE7A32'
    );
    px(lCtx, 9, 28 + by + tl, 5, 1, '#F2B463');
    px(lCtx, 6, 32 + by + tl, 4, 1, '#F8D498');
    px(lCtx, 4, 32 + by + tl, 2, 2, '#824418');
  });

  // 3. Sleek athletic golden-fawn torso (NO vest!)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelPolygon(
      lCtx,
      [
        [14, 25 + by],
        [20, 22 + by],
        [32, 21 + by],
        [40, 20 + by],
        [44, 25 + by],
        [42, 31 + by],
        [35, 33 + by],
        [24, 33 + by],
        [16, 31 + by],
      ],
      '#DE8E3E'
    );

    // Clean cel-shaded back & warm highlight & cream chest/belly
    px(lCtx, 20, 21 + by, 14, 2, '#BC6C26');
    px(lCtx, 23, 24 + by, 11, 3, '#F2B463');
    px(lCtx, 24, 31 + by, 12, 2, '#F8D498');
    // Proud cream-gold chest ruff
    px(lCtx, 39, 24 + by, 4, 6, '#F7CA84');
    px(lCtx, 41, 25 + by, 2, 4, '#FCE4B8');

    // Slim dark strap securing the back transmitter unit (no vest)
    px(lCtx, 28, 21 + by, 2, 12, '#1E293B');
    pDot(lCtx, 28, 31 + by, '#94A3B8'); // tiny buckle glint
    px(lCtx, 32, 21 + by, 6, 2, '#1E293B');
    px(lCtx, 36, 23 + by, 5, 1, '#1E293B');
  });

  // 4. Compact High-Tech K9 Transmitter Pack + Antenna on middle back
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    // Sleek vertical antenna mast + blinking beacon tip
    px(lCtx, 28, 11 + by, 1, 5, '#CBD5E1');
    px(lCtx, 27, 15 + by, 3, 1, '#64748B');
    const beaconCol = pose.beaconAlt ? '#38BDF8' : '#FB7185';
    const beaconSpark = pose.beaconAlt ? '#E0F2FE' : '#FFE4E6';
    px(lCtx, 27, 9 + by, 3, 2, beaconCol);
    pDot(lCtx, 28, 9 + by, beaconSpark);

    // Compact rounded tech pack housing on back
    px(lCtx, 24, 16 + by, 9, 5, '#273347');
    px(lCtx, 25, 16 + by, 7, 1, '#64748B'); // metallic bevel
    px(lCtx, 25, 18 + by, 7, 2, '#161F2D'); // recessed face
    // Micro police LED indicators (red + cyan)
    px(lCtx, 25, 18 + by, 2, 1, '#EF4444');
    px(lCtx, 28, 18 + by, 2, 1, '#38BDF8');
    px(lCtx, 31, 18 + by, 1, 2, '#94A3B8');
  });

  // 5. Muscular near-side legs (drawn over torso)
  drawDogLeg1x(
    ctx,
    nearBackHip.x,
    nearBackHip.y,
    nearBackHip.x + pose.nearBack.kneeDx,
    nearBackHip.y + pose.nearBack.kneeDy,
    nearBackHip.x + pose.nearBack.pawDx,
    nearBackHip.y + pose.nearBack.pawDy,
    false,
    true
  );
  drawDogLeg1x(
    ctx,
    nearFrontHip.x,
    nearFrontHip.y,
    nearFrontHip.x + pose.nearFront.kneeDx,
    nearFrontHip.y + pose.nearFront.kneeDy,
    nearFrontHip.x + pose.nearFront.pawDx,
    nearFrontHip.y + pose.nearFront.pawDy,
    false,
    false
  );

  // 6. Neck + Royal-Blue Police K9 Collar with Gold Shield Tag
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelPolygon(
      lCtx,
      [
        [34, 16 + hy],
        [42, 16 + hy],
        [44, 22 + by],
        [35, 22 + by],
      ],
      '#E39546'
    );
    px(lCtx, 38, 17 + hy, 4, 3, '#F6CA86');
    px(lCtx, 35, 19 + hy, 8, 2, '#2563EB'); // police blue collar
    px(lCtx, 36, 19 + hy, 6, 1, '#60A5FA'); // top highlight
    px(lCtx, 40, 21 + hy, 2, 2, '#F59E0B'); // gold shield tag
    pDot(lCtx, 40, 21 + hy, '#FDE047');
  });

  // 7. Upright Pointed Ears (clean warm golden-fawn, NO black mask)
  // Far-side right ear
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelPolygon(
      lCtx,
      [
        [43, 10 + hy],
        [46, 4 + hy],
        [49, 11 + hy],
      ],
      '#C8762E'
    );
    px(lCtx, 46, 6 + hy, 2, 4, '#8C4726');
    pDot(lCtx, 46, 4 + hy, '#7C3F19');
  });

  // Near-side left ear
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelPolygon(
      lCtx,
      [
        [35, 11 + hy],
        [38, 4 + hy],
        [42, 10 + hy],
      ],
      '#E39546'
    );
    px(lCtx, 37, 6 + hy, 3, 4, '#9A512E');
    px(lCtx, 38, 8 + hy, 2, 2, '#E2A08D');
    pDot(lCtx, 38, 4 + hy, '#8C4B1A');
  });

  // 8. Handsome Warm Golden-Fawn 3/4 Head (unbroken crisp 1px pixel art, NO black mask)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelPolygon(
      lCtx,
      [
        [35, 10 + hy],
        [43, 9 + hy],
        [47, 11 + hy],
        [50, 14 + hy],
        [55, 15 + hy],
        [55, 18 + hy],
        [51, 20 + hy],
        [39, 20 + hy],
        [35, 16 + hy],
      ],
      '#E6994B'
    );

    // Forehead & cheek golden fur highlights
    px(lCtx, 37, 10 + hy, 7, 2, '#F2B96D');
    px(lCtx, 36, 15 + hy, 4, 3, '#F8D498');
    // Soft lighter cream muzzle & chin (clean friendly face)
    px(lCtx, 47, 15 + hy, 7, 4, '#F8D498');
    px(lCtx, 49, 15 + hy, 5, 2, '#FCE4B8');
    px(lCtx, 42, 18 + hy, 7, 2, '#F2BA72');

    // Crisp expressive eyes (matching base2Renderer eye crispness!)
    // Near-side left eye
    px(lCtx, 41, 12 + hy, 2, 3, '#1B120E');
    pDot(lCtx, 41, 12 + hy, '#FFFFFF');
    pDot(lCtx, 42, 14 + hy, '#B45309');
    // Far-side right eye (3/4 profile)
    px(lCtx, 47, 12 + hy, 2, 3, '#1B120E');
    pDot(lCtx, 47, 12 + hy, '#FFFFFF');
    pDot(lCtx, 48, 14 + hy, '#B45309');

    // Glossy black button nose at snout tip
    px(lCtx, 53, 15 + hy, 2, 2, '#111827');
    pDot(lCtx, 53, 15 + hy, '#94A3B8');

    // Neat smiling mouth line
    px(lCtx, 49, 18 + hy, 4, 1, '#78350F');

    // Cute pink tongue hanging slightly
    const tongueH = pose.tonguePulse ? 4 : 3;
    px(lCtx, 47, 18 + hy, 3, tongueH, '#BE123C');
    px(lCtx, 47, 18 + hy, 2, tongueH - 1, '#FB7185');
    pDot(lCtx, 48, 19 + hy, '#FFE4E6');
  });
}

// ---------------------------------------------------------------------------
// Offscreen Frame Cache & Public Draw/Thumbnail API
// ---------------------------------------------------------------------------

const petSpriteCache = new Map<string, HTMLCanvasElement>();
const petThumbCache = new Map<PetId, string>();

function getPetFrameCanvas(
  petId: PetId,
  poseKey: keyof typeof K9_POSES
): HTMLCanvasElement {
  const key = `${petId}|${poseKey}|1x`;
  const existing = petSpriteCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = PET_SPRITE_W;
  canvas.height = PET_SPRITE_H;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    if (petId === 'sieu_khuyen_canh_sat') {
      paintSieuKhuyenCanhSatFrame(ctx, poseKey);
    }
  }
  petSpriteCache.set(key, canvas);
  return canvas;
}

/**
 * Draw the equipped pet at native 1:1 world pixel density.
 * Follows the Single 3/4 Canonical Pose Standard:
 * - facing === 1 -> draws canonical right-facing sprite
 * - facing === -1 -> horizontally mirrors via ctx.scale(-1, 1)
 */
export function drawPetFollower(
  ctx: CanvasRenderingContext2D,
  petId: PetId,
  state: PetFollowerState,
  tick: number,
  alpha = 1
): void {
  if (!state.initialized || alpha <= 0.02) return;

  let poseKey: keyof typeof K9_POSES;
  if (state.isMoving) {
    const walkFrame = Math.floor(state.walkPhaseMs / 135) % 4;
    poseKey =
      walkFrame === 0
        ? 'walk0'
        : walkFrame === 1
          ? 'walk1'
          : walkFrame === 2
            ? 'walk2'
            : 'walk3';
  } else {
    poseKey = Math.floor(tick / 520) % 2 === 0 ? 'idle0' : 'idle1';
  }

  const sprite = getPetFrameCanvas(petId, poseKey);
  const cx = Math.round(state.x);
  const cy = Math.round(state.y);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;

  // Soft ground shadow beneath paws
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal mirror ONLY when facing left (NEVER redraw front/back sprites!)
  ctx.translate(cx, cy);
  if (state.facing < 0) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(sprite, -Math.round(PET_SPRITE_W / 2), -PET_FOOT_Y);

  ctx.restore();
}

export function getPetThumbUrl(petId: PetId): string {
  const cached = petThumbCache.get(petId);
  if (cached) return cached;

  const base = getPetFrameCanvas(petId, 'idle0');
  const out = document.createElement('canvas');
  const scale = 3;
  out.width = PET_SPRITE_W * scale;
  out.height = PET_SPRITE_H * scale;
  const ctx = out.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(base, 0, 0, out.width, out.height);
  }
  const url = out.toDataURL();
  petThumbCache.set(petId, url);
  return url;
}
