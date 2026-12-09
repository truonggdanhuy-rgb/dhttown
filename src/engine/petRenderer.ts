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

// Native 1:1 world sprite dimensions (tall enough for crowned/anime bipedal pets)
export const PET_SPRITE_W = 64;
export const PET_SPRITE_H = 56;
export const PET_FOOT_Y = 52;

const OUTLINE = '#1B120E';

export interface PetFollowerState {
  x: number;
  y: number;
  facing: 1 | -1; // 1 = right (canonical), -1 = left (horizontal mirror)
  trailSign: 1 | -1; // remembers which horizontal side the pet trails on
  isMoving: boolean;
  initialized: boolean;
  walkPhaseMs: number;
}

export function createPetFollowerState(x = 0, y = 0): PetFollowerState {
  return {
    x,
    y,
    facing: 1,
    trailSign: -1,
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
  if (Math.abs(playerDirX) > 0.2) {
    state.trailSign = playerDirX > 0 ? -1 : 1;
  }

  // Comfortable companion offset so pet never clips into the player's body
  const followTargetX = playerX + state.trailSign * 56;
  const followTargetY = playerY + 7;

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

  // Push pet gently back out if player walks directly on top of it
  const playerSep = Math.hypot(state.x - playerX, (state.y - playerY) * 1.4);
  const startDist = playerSep < 44 ? 8 : playerMoving ? 10 : 14;
  const stopDist = 4;
  const shouldWalk = state.isMoving ? dist > stopDist : dist > startDist;

  if (shouldWalk && dist > 0.5) {
    const speed = dist > 76 ? 220 : 182;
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
    if (Math.abs(playerX - state.x) > 10) {
      state.facing = playerX >= state.x ? 1 : -1;
    }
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

type PetPoseKey = 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3';

// ---------------------------------------------------------------------------
// 1. Siêu Khuyển Cảnh Sát — Native 1:1 Crisp Pixel Art (quadruped, feet y = 52)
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

const K9_POSES: Record<PetPoseKey, K9PoseSpec> = {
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
    pDot(ctx, Math.round((hipX + kneeX) * 0.5) + 1, Math.round((hipY + kneeY) * 0.5), lightCoat);
    pDot(ctx, Math.round((hipX + kneeX) * 0.5) - 1, Math.round((hipY + kneeY) * 0.5), shadeCoat);

    px(ctx, pawX - 1, pawY - 1, 4, 2, pawCoat);
    if (!isFar) {
      pDot(ctx, pawX + 2, pawY, '#B87236');
    }
  });
}

function paintSieuKhuyenCanhSatFrame(
  ctx: CanvasRenderingContext2D,
  poseKey: PetPoseKey
) {
  const pose = K9_POSES[poseKey];
  const by = pose.bodyShiftY;
  const hy = pose.headShiftY;

  ctx.clearRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);
  ctx.save();
  ctx.translate(1, 6); // Align original y=46 paws to PET_FOOT_Y=52

  const farFrontHip = { x: 40, y: 31 + by };
  const nearFrontHip = { x: 35, y: 31 + by };
  const farBackHip = { x: 22, y: 32 + by };
  const nearBackHip = { x: 17, y: 32 + by };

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

    px(lCtx, 20, 21 + by, 14, 2, '#BC6C26');
    px(lCtx, 23, 24 + by, 11, 3, '#F2B463');
    px(lCtx, 24, 31 + by, 12, 2, '#F8D498');
    px(lCtx, 39, 24 + by, 4, 6, '#F7CA84');
    px(lCtx, 41, 25 + by, 2, 4, '#FCE4B8');

    px(lCtx, 28, 21 + by, 2, 12, '#1E293B');
    pDot(lCtx, 28, 31 + by, '#94A3B8');
    px(lCtx, 32, 21 + by, 6, 2, '#1E293B');
    px(lCtx, 36, 23 + by, 5, 1, '#1E293B');
  });

  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    px(lCtx, 28, 11 + by, 1, 5, '#CBD5E1');
    px(lCtx, 27, 15 + by, 3, 1, '#64748B');
    const beaconCol = pose.beaconAlt ? '#38BDF8' : '#FB7185';
    const beaconSpark = pose.beaconAlt ? '#E0F2FE' : '#FFE4E6';
    px(lCtx, 27, 9 + by, 3, 2, beaconCol);
    pDot(lCtx, 28, 9 + by, beaconSpark);

    px(lCtx, 24, 16 + by, 9, 5, '#273347');
    px(lCtx, 25, 16 + by, 7, 1, '#64748B');
    px(lCtx, 25, 18 + by, 7, 2, '#161F2D');
    px(lCtx, 25, 18 + by, 2, 1, '#EF4444');
    px(lCtx, 28, 18 + by, 2, 1, '#38BDF8');
    px(lCtx, 31, 18 + by, 1, 2, '#94A3B8');
  });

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
    px(lCtx, 35, 19 + hy, 8, 2, '#2563EB');
    px(lCtx, 36, 19 + hy, 6, 1, '#60A5FA');
    px(lCtx, 40, 21 + hy, 2, 2, '#F59E0B');
    pDot(lCtx, 40, 21 + hy, '#FDE047');
  });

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

    px(lCtx, 37, 10 + hy, 7, 2, '#F2B96D');
    px(lCtx, 36, 15 + hy, 4, 3, '#F8D498');
    px(lCtx, 47, 15 + hy, 7, 4, '#F8D498');
    px(lCtx, 49, 15 + hy, 5, 2, '#FCE4B8');
    px(lCtx, 42, 18 + hy, 7, 2, '#F2BA72');

    px(lCtx, 41, 12 + hy, 2, 3, '#1B120E');
    pDot(lCtx, 41, 12 + hy, '#FFFFFF');
    pDot(lCtx, 42, 14 + hy, '#B45309');
    px(lCtx, 47, 12 + hy, 2, 3, '#1B120E');
    pDot(lCtx, 47, 12 + hy, '#FFFFFF');
    pDot(lCtx, 48, 14 + hy, '#B45309');

    px(lCtx, 53, 15 + hy, 2, 2, '#111827');
    pDot(lCtx, 53, 15 + hy, '#94A3B8');

    px(lCtx, 49, 18 + hy, 4, 1, '#78350F');

    const tongueH = pose.tonguePulse ? 4 : 3;
    px(lCtx, 47, 18 + hy, 3, tongueH, '#BE123C');
    px(lCtx, 47, 18 + hy, 2, tongueH - 1, '#FB7185');
    pDot(lCtx, 48, 19 + hy, '#FFE4E6');
  });

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2. Ủn Ỉn — Cute Royal Chibi Piglet, Crown, Bipedal 2-Leg Walk (Pixel HD)
// ---------------------------------------------------------------------------

interface BipedalPoseSpec {
  bodyShiftY: number;
  headShiftY: number;
  capeSway: number;
  sparkle: boolean;
  farLeg: { kneeDx: number; kneeDy: number; footDx: number; footDy: number };
  nearLeg: { kneeDx: number; kneeDy: number; footDx: number; footDy: number };
  farArm: { elbowDx: number; elbowDy: number; handDx: number; handDy: number };
  nearArm: { elbowDx: number; elbowDy: number; handDx: number; handDy: number };
}

const UN_IN_POSES: Record<PetPoseKey, BipedalPoseSpec> = {
  idle0: {
    bodyShiftY: 0,
    headShiftY: 0,
    capeSway: 0,
    sparkle: false,
    farLeg: { kneeDx: 1, kneeDy: 4, footDx: 1, footDy: 9 },
    nearLeg: { kneeDx: 0, kneeDy: 4, footDx: 0, footDy: 9 },
    farArm: { elbowDx: 2, elbowDy: 3, handDx: 3, handDy: 5 },
    nearArm: { elbowDx: -1, elbowDy: 3, handDx: 0, handDy: 6 },
  },
  idle1: {
    bodyShiftY: 0,
    headShiftY: 0,
    capeSway: -1,
    sparkle: true,
    farLeg: { kneeDx: 1, kneeDy: 4, footDx: 1, footDy: 9 },
    nearLeg: { kneeDx: 0, kneeDy: 4, footDx: 0, footDy: 9 },
    farArm: { elbowDx: 2, elbowDy: 3, handDx: 4, handDy: 4 },
    nearArm: { elbowDx: -1, elbowDy: 3, handDx: -1, handDy: 5 },
  },
  walk0: {
    bodyShiftY: 0,
    headShiftY: 0,
    capeSway: -1,
    sparkle: false,
    farLeg: { kneeDx: -2, kneeDy: 4, footDx: -4, footDy: 9 },
    nearLeg: { kneeDx: 2, kneeDy: 4, footDx: 4, footDy: 9 },
    farArm: { elbowDx: 3, elbowDy: 2, handDx: 5, handDy: 5 },
    nearArm: { elbowDx: -2, elbowDy: 3, handDx: -4, handDy: 6 },
  },
  walk1: {
    bodyShiftY: 1,
    headShiftY: 0,
    capeSway: -2,
    sparkle: true,
    farLeg: { kneeDx: 3, kneeDy: 3, footDx: 2, footDy: 6 },
    nearLeg: { kneeDx: 0, kneeDy: 4, footDx: 0, footDy: 8 },
    farArm: { elbowDx: 1, elbowDy: 3, handDx: 2, handDy: 6 },
    nearArm: { elbowDx: 0, elbowDy: 3, handDx: 0, handDy: 6 },
  },
  walk2: {
    bodyShiftY: 0,
    headShiftY: 0,
    capeSway: 0,
    sparkle: false,
    farLeg: { kneeDx: 2, kneeDy: 4, footDx: 4, footDy: 9 },
    nearLeg: { kneeDx: -2, kneeDy: 4, footDx: -4, footDy: 9 },
    farArm: { elbowDx: -1, elbowDy: 3, handDx: -3, handDy: 6 },
    nearArm: { elbowDx: 3, elbowDy: 2, handDx: 5, handDy: 5 },
  },
  walk3: {
    bodyShiftY: 1,
    headShiftY: 0,
    capeSway: -1,
    sparkle: true,
    farLeg: { kneeDx: 0, kneeDy: 4, footDx: 0, footDy: 8 },
    nearLeg: { kneeDx: 3, kneeDy: 3, footDx: 2, footDy: 6 },
    farArm: { elbowDx: 0, elbowDy: 3, handDx: 1, handDy: 6 },
    nearArm: { elbowDx: 1, elbowDy: 3, handDx: 2, handDy: 6 },
  },
};

function drawPigBipedalLeg(
  targetCtx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  footX: number,
  footY: number,
  isFar: boolean
) {
  const skin = isFar ? '#DB2777' : '#F9A8D4';
  const skinLight = isFar ? '#F472B6' : '#FCE7F3';
  const hoof = isFar ? '#701A3C' : '#9D174D';
  const hoofShade = isFar ? '#500724' : '#831843';

  drawOutlinedLayer(targetCtx, OUTLINE, (ctx) => {
    fillPixelLimbSeg(ctx, hipX, hipY, kneeX, kneeY, 2.2, 1.8, skin);
    fillPixelLimbSeg(ctx, kneeX, kneeY, footX, footY - 1, 1.8, 1.5, skin);
    pDot(ctx, Math.round((hipX + kneeX) * 0.5) + 1, Math.round((hipY + kneeY) * 0.5), skinLight);
    px(ctx, footX - 1, footY - 1, 4, 2, hoof);
    pDot(ctx, footX + 2, footY, hoofShade);
    if (!isFar) {
      pDot(ctx, footX, footY - 1, '#DB2777');
    }
  });
}

function drawPigArm(
  targetCtx: CanvasRenderingContext2D,
  shX: number,
  shY: number,
  elX: number,
  elY: number,
  handX: number,
  handY: number,
  isFar: boolean
) {
  const skin = isFar ? '#DB2777' : '#F9A8D4';
  const light = isFar ? '#F472B6' : '#FCE7F3';
  const handCol = isFar ? '#BE185D' : '#F472B6';

  drawOutlinedLayer(targetCtx, OUTLINE, (ctx) => {
    fillPixelLimbSeg(ctx, shX, shY, elX, elY, 1.7, 1.4, skin);
    fillPixelLimbSeg(ctx, elX, elY, handX, handY, 1.4, 1.3, skin);
    pDot(ctx, shX + 1, shY + 1, light);
    fillPixelEllipse(ctx, handX, handY, 1.5, 1.5, handCol);
  });
}

function paintUnInFrame(ctx: CanvasRenderingContext2D, poseKey: PetPoseKey) {
  const pose = UN_IN_POSES[poseKey];
  const by = pose.bodyShiftY;
  const hy = pose.headShiftY;
  const cs = pose.capeSway;

  ctx.clearRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);

  const farHip = { x: 35, y: 42 + by };
  const nearHip = { x: 28, y: 42 + by };
  const farShoulder = { x: 37, y: 33 + by };
  const nearShoulder = { x: 26, y: 33 + by };

  // 1. Far-side arm & bipedal leg
  drawPigArm(
    ctx,
    farShoulder.x,
    farShoulder.y,
    farShoulder.x + pose.farArm.elbowDx,
    farShoulder.y + pose.farArm.elbowDy,
    farShoulder.x + pose.farArm.handDx,
    farShoulder.y + pose.farArm.handDy,
    true
  );
  drawPigBipedalLeg(
    ctx,
    farHip.x,
    farHip.y,
    farHip.x + pose.farLeg.kneeDx,
    farHip.y + pose.farLeg.kneeDy,
    farHip.x + pose.farLeg.footDx,
    farHip.y + pose.farLeg.footDy,
    true
  );

  // 2. Cute curly tail + soft draped royal velvet mini-mantle (natural curved folds, no stiff rectangle)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    // Curly pink piggy tail
    px(lCtx, 20, 39 + by, 3, 2, '#F472B6');
    pDot(lCtx, 19, 38 + by, '#F9A8D4');
    pDot(lCtx, 20, 37 + by, '#FCE7F3');

    // Flowing rounded royal crimson shoulder mantle
    fillPixelPolygon(
      lCtx,
      [
        [26, 30 + by],
        [21 + cs, 33 + by],
        [19 + cs, 37 + by],
        [21 + cs, 39 + by],
        [25, 38 + by],
      ],
      '#BE123C'
    );
    px(lCtx, 22 + cs, 33 + by, 2, 4, '#FB7185');
    pDot(lCtx, 20 + cs, 38 + by, '#FDE047'); // subtle gold tassel corner
  });

  // 3. Plump chibi torso + royal ermine collar & golden bell
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 31.5, 37 + by, 7.2, 6.2, '#F9A8D4');
    fillPixelEllipse(lCtx, 33.5, 37 + by, 4.4, 4.2, '#FCE7F3');
    px(lCtx, 32, 34 + by, 4, 4, '#FDF2F8');
    px(lCtx, 26, 41 + by, 10, 2, '#F472B6');

    // Plush scalloped ermine fur collar + royal velvet tie & golden bell
    fillPixelEllipse(lCtx, 28, 31 + by, 3, 1.5, '#FFFFFF');
    fillPixelEllipse(lCtx, 32, 31.5 + by, 3.2, 1.5, '#F8FAFC');
    fillPixelEllipse(lCtx, 36, 31 + by, 2.5, 1.4, '#E2E8F0');
    px(lCtx, 32, 31 + by, 3, 2, '#E11D48');
    px(lCtx, 33, 32 + by, 2, 2, '#FBBF24');
    pDot(lCtx, 33, 32 + by, '#FEF9C3');
  });

  // 4. Near-side bipedal leg & arm
  drawPigBipedalLeg(
    ctx,
    nearHip.x,
    nearHip.y,
    nearHip.x + pose.nearLeg.kneeDx,
    nearHip.y + pose.nearLeg.kneeDy,
    nearHip.x + pose.nearLeg.footDx,
    nearHip.y + pose.nearLeg.footDy,
    false
  );
  drawPigArm(
    ctx,
    nearShoulder.x,
    nearShoulder.y,
    nearShoulder.x + pose.nearArm.elbowDx,
    nearShoulder.y + pose.nearArm.elbowDy,
    nearShoulder.x + pose.nearArm.handDx,
    nearShoulder.y + pose.nearArm.handDy,
    false
  );

  // 5. Far-side cute rounded pig ear
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 37.5, 15.5 + hy, 2.8, 3.2, '#DB2777');
    fillPixelEllipse(lCtx, 37.5, 16 + hy, 1.4, 1.8, '#F472B6');
  });

  // 6. Big Super-Cute Chibi Piggy Head (eyes high & completely clear of snout!)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 31, 22.5 + hy, 9.8, 7.2, '#FBCFE8');
    fillPixelEllipse(lCtx, 29.5, 20.5 + hy, 5.8, 3.8, '#FCE7F3');
    px(lCtx, 25, 25 + hy, 5, 3, '#FCE7F3');
    px(lCtx, 25, 28 + hy, 11, 2, '#F472B6');

    // Soft rosy cheeks
    px(lCtx, 25, 24 + hy, 3, 2, '#FB7185');
    px(lCtx, 36, 24 + hy, 2, 1, '#FB7185');

    // Sparkling cute eyes (y = 19..21, well above snout!)
    px(lCtx, 28, 19 + hy, 2, 3, '#1B120E');
    pDot(lCtx, 28, 19 + hy, '#FFFFFF');
    pDot(lCtx, 29, 21 + hy, '#BE185D');

    px(lCtx, 35, 19 + hy, 2, 3, '#1B120E');
    pDot(lCtx, 35, 19 + hy, '#FFFFFF');
    pDot(lCtx, 36, 21 + hy, '#BE185D');

    // Cute happy smile below snout
    px(lCtx, 33, 27 + hy, 3, 1, '#9D174D');
  });

  // 7. Cute protruding oval piggy snout (y = 24..28, zero overlap with far eye!)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 40, 25.8 + hy, 3.5, 2.1, '#F472B6');
    px(lCtx, 38, 24 + hy, 4, 1, '#FDA4AF');
    px(lCtx, 39, 25 + hy, 1, 2, '#831843');
    px(lCtx, 41, 25 + hy, 1, 2, '#831843');
  });

  // 8. Near-side rounded floppy pig ear
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 22.5, 16 + hy, 3, 3.3, '#F9A8D4');
    fillPixelEllipse(lCtx, 23, 16.5 + hy, 1.5, 1.9, '#FDA4AF');
    pDot(lCtx, 21, 14 + hy, '#FCE7F3');
  });

  // 9. Refined Royal Gold Crown
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    px(lCtx, 26, 13 + hy, 10, 3, '#F59E0B');
    px(lCtx, 26, 13 + hy, 10, 1, '#FEF08A');
    px(lCtx, 26, 10 + hy, 2, 3, '#FBBF24');
    px(lCtx, 30, 9 + hy, 2, 4, '#FDE047');
    px(lCtx, 34, 10 + hy, 2, 3, '#FBBF24');
    pDot(lCtx, 26, 9 + hy, '#FFFBEB');
    pDot(lCtx, 30, 8 + hy, '#FFFBEB');
    pDot(lCtx, 35, 9 + hy, '#FFFBEB');
    px(lCtx, 30, 13 + hy, 2, 2, '#F43F5E');
    pDot(lCtx, 30, 13 + hy, '#FFE4E6');
    pDot(lCtx, 27, 14 + hy, '#38BDF8');
    pDot(lCtx, 34, 14 + hy, '#38BDF8');
  });

  if (pose.sparkle) {
    pDot(ctx, 31, 6 + hy, '#FEF08A');
    pDot(ctx, 30, 7 + hy, '#FFFFFF');
  }
}

// ---------------------------------------------------------------------------
// 3. Hiệp Sĩ Lợn — True Pixel HD Anime Pig-Girl Knight (bipedal 2-leg walk)
// ---------------------------------------------------------------------------

const HIEP_SI_POSES: Record<PetPoseKey, BipedalPoseSpec> = {
  idle0: {
    bodyShiftY: 0,
    headShiftY: 0,
    capeSway: 0,
    sparkle: false,
    farLeg: { kneeDx: 1, kneeDy: 6, footDx: 1, footDy: 12 },
    nearLeg: { kneeDx: 0, kneeDy: 6, footDx: 0, footDy: 12 },
    farArm: { elbowDx: 2, elbowDy: 4, handDx: 4, handDy: 7 },
    nearArm: { elbowDx: 1, elbowDy: 4, handDx: 4, handDy: 7 },
  },
  idle1: {
    bodyShiftY: 0,
    headShiftY: 0,
    capeSway: -1,
    sparkle: true,
    farLeg: { kneeDx: 1, kneeDy: 6, footDx: 1, footDy: 12 },
    nearLeg: { kneeDx: 0, kneeDy: 6, footDx: 0, footDy: 12 },
    farArm: { elbowDx: 2, elbowDy: 4, handDx: 4, handDy: 6 },
    nearArm: { elbowDx: 1, elbowDy: 4, handDx: 4, handDy: 6 },
  },
  walk0: {
    bodyShiftY: 0,
    headShiftY: 0,
    capeSway: -2,
    sparkle: false,
    farLeg: { kneeDx: -2, kneeDy: 6, footDx: -4, footDy: 12 },
    nearLeg: { kneeDx: 3, kneeDy: 6, footDx: 5, footDy: 12 },
    farArm: { elbowDx: 3, elbowDy: 3, handDx: 5, handDy: 6 },
    nearArm: { elbowDx: -1, elbowDy: 4, handDx: 2, handDy: 7 },
  },
  walk1: {
    bodyShiftY: 1,
    headShiftY: 0,
    capeSway: -3,
    sparkle: true,
    farLeg: { kneeDx: 4, kneeDy: 4, footDx: 3, footDy: 9 },
    nearLeg: { kneeDx: 0, kneeDy: 6, footDx: 0, footDy: 11 },
    farArm: { elbowDx: 2, elbowDy: 4, handDx: 4, handDy: 7 },
    nearArm: { elbowDx: 1, elbowDy: 4, handDx: 4, handDy: 7 },
  },
  walk2: {
    bodyShiftY: 0,
    headShiftY: 0,
    capeSway: -1,
    sparkle: false,
    farLeg: { kneeDx: 3, kneeDy: 6, footDx: 5, footDy: 12 },
    nearLeg: { kneeDx: -2, kneeDy: 6, footDx: -4, footDy: 12 },
    farArm: { elbowDx: -1, elbowDy: 4, handDx: 2, handDy: 7 },
    nearArm: { elbowDx: 3, elbowDy: 3, handDx: 5, handDy: 6 },
  },
  walk3: {
    bodyShiftY: 1,
    headShiftY: 0,
    capeSway: -2,
    sparkle: true,
    farLeg: { kneeDx: 0, kneeDy: 6, footDx: 0, footDy: 11 },
    nearLeg: { kneeDx: 4, kneeDy: 4, footDx: 3, footDy: 9 },
    farArm: { elbowDx: 1, elbowDy: 4, handDx: 3, handDy: 7 },
    nearArm: { elbowDx: 2, elbowDy: 4, handDx: 5, handDy: 7 },
  },
};

function drawKnightLeg(
  targetCtx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  footX: number,
  footY: number,
  isFar: boolean
) {
  const thigh = isFar ? '#DB2777' : '#FBCFE8';
  const steel = isFar ? '#64748B' : '#CBD5E1';
  const steelHi = isFar ? '#94A3B8' : '#F8FAFC';
  const boot = isFar ? '#1E293B' : '#334155';
  const goldTrim = isFar ? '#B45309' : '#FBBF24';

  drawOutlinedLayer(targetCtx, OUTLINE, (ctx) => {
    fillPixelLimbSeg(ctx, hipX, hipY, kneeX, kneeY, 1.7, 1.4, thigh);
    fillPixelLimbSeg(ctx, kneeX, kneeY, footX, footY - 2, 1.6, 1.3, steel);
    pDot(ctx, kneeX + 1, kneeY, steelHi);
    pDot(ctx, kneeX, kneeY - 1, goldTrim);
    px(ctx, footX - 1, footY - 2, 5, 3, boot);
    px(ctx, footX, footY - 2, 3, 1, goldTrim);
    if (!isFar) {
      pDot(ctx, footX + 2, footY - 1, '#64748B');
    }
  });
}

function paintHiepSiLonFrame(ctx: CanvasRenderingContext2D, poseKey: PetPoseKey) {
  const pose = HIEP_SI_POSES[poseKey];
  const by = pose.bodyShiftY;
  const hy = pose.headShiftY;
  const cs = pose.capeSway;

  ctx.clearRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);

  const farHip = { x: 33, y: 40 + by };
  const nearHip = { x: 27, y: 40 + by };
  const farSh = { x: 35, y: 28 + by };
  const nearSh = { x: 25, y: 28 + by };

  // 1. Tapered Flowing Crimson Knight Cape (curved folds, refined 1px gold trim)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelPolygon(
      lCtx,
      [
        [25, 27 + by],
        [18 + cs, 32 + by],
        [14 + cs, 42 + by],
        [20 + cs, 44 + by],
        [27, 39 + by],
      ],
      '#9F1239'
    );
    fillPixelPolygon(
      lCtx,
      [
        [24, 29 + by],
        [19 + cs, 34 + by],
        [16 + cs, 41 + by],
        [21 + cs, 42 + by],
      ],
      '#E11D48'
    );
    px(lCtx, 18 + cs, 35 + by, 2, 5, '#FB7185');
    // Subtle scalloped gold piping along cape edge
    px(lCtx, 15 + cs, 42 + by, 5, 1, '#FBBF24');
  });

  // 2. Far-side armored arm + petite silver-blue buckler shield
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    const fElX = farSh.x + pose.farArm.elbowDx;
    const fElY = farSh.y + pose.farArm.elbowDy;
    const fHX = farSh.x + pose.farArm.handDx;
    const fHY = farSh.y + pose.farArm.handDy;
    fillPixelLimbSeg(lCtx, farSh.x, farSh.y, fElX, fElY, 1.4, 1.2, '#64748B');
    fillPixelLimbSeg(lCtx, fElX, fElY, fHX, fHY, 1.2, 1.2, '#94A3B8');
    fillPixelEllipse(lCtx, fHX + 2, fHY, 2.3, 3.0, '#1D4ED8');
    px(lCtx, fHX + 1, fHY - 2, 2, 4, '#CBD5E1');
    pDot(lCtx, fHX + 2, fHY, '#FBBF24');
  });

  // 3. Far-side bipedal knight leg
  drawKnightLeg(
    ctx,
    farHip.x,
    farHip.y,
    farHip.x + pose.farLeg.kneeDx,
    farHip.y + pose.farLeg.kneeDy,
    farHip.x + pose.farLeg.footDx,
    farHip.y + pose.farLeg.footDy,
    true
  );

  // 4. Silky Tapered Anime Ponytail (curved strands, NO blob!)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelPolygon(
      lCtx,
      [
        [24, 16 + hy],
        [19 + cs, 19 + hy],
        [16 + cs, 26 + hy],
        [18 + cs, 31 + hy],
        [21 + cs, 27 + hy],
        [24, 21 + hy],
      ],
      '#F59E0B'
    );
    fillPixelPolygon(
      lCtx,
      [
        [23, 17 + hy],
        [19 + cs, 20 + hy],
        [18 + cs, 27 + hy],
        [21 + cs, 25 + hy],
      ],
      '#FEF08A'
    );
    px(lCtx, 21, 16 + hy, 3, 2, '#E11D48'); // crimson ribbon
  });

  // 5. Silver-Steel Anime Knight Breastplate & Royal-Blue Pleated Skirt
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    // Flared royal-blue anime battle skirt with crisp white lace trim
    fillPixelPolygon(
      lCtx,
      [
        [25, 34 + by],
        [35, 34 + by],
        [38, 40 + by],
        [22, 40 + by],
      ],
      '#1E40AF'
    );
    px(lCtx, 25, 35 + by, 2, 4, '#3B82F6');
    px(lCtx, 30, 35 + by, 2, 4, '#1D4ED8');
    px(lCtx, 34, 35 + by, 2, 4, '#3B82F6');
    px(lCtx, 23, 39 + by, 14, 1, '#F8FAFC'); // crisp white petticoat hem

    // Sleek silver breastplate
    fillPixelPolygon(
      lCtx,
      [
        [25, 27 + by],
        [35, 27 + by],
        [34, 34 + by],
        [26, 34 + by],
      ],
      '#CBD5E1'
    );
    px(lCtx, 27, 28 + by, 6, 4, '#F8FAFC');
    px(lCtx, 26, 32 + by, 8, 1, '#94A3B8');
    px(lCtx, 30, 29 + by, 2, 2, '#F59E0B'); // gold crest
    pDot(lCtx, 30, 29 + by, '#FEF08A');
    // Leather belt + gold buckle
    px(lCtx, 25, 33 + by, 10, 2, '#78350F');
    px(lCtx, 30, 33 + by, 2, 2, '#FBBF24');
  });

  // 6. Near-side bipedal knight leg
  drawKnightLeg(
    ctx,
    nearHip.x,
    nearHip.y,
    nearHip.x + pose.nearLeg.kneeDx,
    nearHip.y + pose.nearLeg.kneeDy,
    nearHip.x + pose.nearLeg.footDx,
    nearHip.y + pose.nearLeg.footDy,
    false
  );

  // 7. Far-side cute rounded pig ear (NOT a sharp cat triangle!)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 37, 11.5 + hy, 2.5, 2.8, '#DB2777');
    fillPixelEllipse(lCtx, 37, 12 + hy, 1.3, 1.5, '#F472B6');
  });

  // 8. Cute Anime Pig-Girl Head, Big Sparkling Anime Eyes, Silky Bangs & Winged Circlet
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 31, 18.5 + hy, 8.2, 6.8, '#FBCFE8');
    px(lCtx, 27, 16 + hy, 8, 6, '#FDF2F8');
    px(lCtx, 26, 23 + hy, 9, 2, '#F472B6');

    // Soft anime cheek blush
    px(lCtx, 25, 20 + hy, 3, 1, '#FB7185');
    px(lCtx, 35, 20 + hy, 2, 1, '#FB7185');

    // Big expressive anime eyes (well above snout!)
    px(lCtx, 27, 16 + hy, 3, 3, '#1B120E');
    px(lCtx, 28, 17 + hy, 2, 2, '#4F46E5');
    pDot(lCtx, 28, 16 + hy, '#FFFFFF');
    pDot(lCtx, 29, 18 + hy, '#38BDF8');

    px(lCtx, 34, 16 + hy, 2, 3, '#1B120E');
    px(lCtx, 34, 17 + hy, 2, 2, '#4F46E5');
    pDot(lCtx, 34, 16 + hy, '#FFFFFF');
    pDot(lCtx, 35, 18 + hy, '#38BDF8');

    // Confident smile below snout
    px(lCtx, 32, 23 + hy, 3, 1, '#9D174D');

    // Layered honey-blonde anime bangs framing face
    fillPixelPolygon(
      lCtx,
      [
        [23, 16 + hy],
        [25, 11 + hy],
        [36, 11 + hy],
        [38, 14 + hy],
        [33, 14 + hy],
        [30, 13 + hy],
        [26, 16 + hy],
        [25, 21 + hy],
        [23, 20 + hy],
      ],
      '#FBBF24'
    );
    px(lCtx, 26, 12 + hy, 8, 2, '#FEF9C3');
    px(lCtx, 24, 16 + hy, 2, 4, '#F59E0B');

    // Winged Knight Tiara / Circlet
    px(lCtx, 25, 11 + hy, 11, 2, '#CBD5E1');
    px(lCtx, 26, 11 + hy, 9, 1, '#FBBF24');
    px(lCtx, 30, 10 + hy, 2, 3, '#38BDF8'); // sapphire gem
    pDot(lCtx, 30, 10 + hy, '#E0F2FE');
    px(lCtx, 23, 10 + hy, 2, 2, '#FFFFFF');
    px(lCtx, 36, 10 + hy, 2, 2, '#FFFFFF');
  });

  // 9. Distinct Cute Pink Piggy Snout (3/4 right, 100% clear of sword & eyes!)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 38.5, 21 + hy, 3.2, 2.0, '#F472B6');
    px(lCtx, 37, 20 + hy, 3, 1, '#FDA4AF');
    pDot(lCtx, 37, 21 + hy, '#831843');
    pDot(lCtx, 39, 21 + hy, '#831843');
  });

  // 10. Near-side cute rounded pig ear (unmistakably piggy, NOT cat!)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 22.5, 12 + hy, 2.8, 3.0, '#F9A8D4');
    fillPixelEllipse(lCtx, 23, 12.5 + hy, 1.4, 1.7, '#FDA4AF');
    pDot(lCtx, 21, 10 + hy, '#FCE7F3');
  });

  // 11. Near-side Pauldron, Gauntlet Arm & Gleaming Silver Sword (held forward-low, NEVER touching face!)
  const nElX = nearSh.x + pose.nearArm.elbowDx;
  const nElY = nearSh.y + pose.nearArm.elbowDy;
  const nHX = nearSh.x + pose.nearArm.handDx;
  const nHY = nearSh.y + pose.nearArm.handDy;

  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    // Sword angled cleanly forward-right BELOW chin/snout (y ~ 28..35)
    const tipX = nHX + 16;
    const tipY = nHY - 6;
    fillPixelLimbSeg(lCtx, nHX + 1, nHY, tipX, tipY, 1.2, 0.65, '#CBD5E1');
    // Crisp white blade highlight edge
    for (let s = 2; s <= 14; s++) {
      const bx = nHX + 1 + s;
      const by2 = Math.round(nHY - (s / 15) * 6);
      pDot(lCtx, bx, by2 - 1, '#FFFFFF');
      pDot(lCtx, bx, by2 + 1, '#64748B');
    }
    // Gold crossguard & sapphire pommel
    px(lCtx, nHX - 1, nHY - 2, 3, 4, '#F59E0B');
    pDot(lCtx, nHX, nHY - 1, '#FEF08A');
    px(lCtx, nHX - 3, nHY, 2, 2, '#78350F');
    pDot(lCtx, nHX - 4, nHY + 1, '#38BDF8');

    // Armored near arm + rounded silver-gold pauldron
    fillPixelLimbSeg(lCtx, nearSh.x, nearSh.y, nElX, nElY, 1.7, 1.3, '#CBD5E1');
    fillPixelLimbSeg(lCtx, nElX, nElY, nHX, nHY, 1.3, 1.4, '#E2E8F0');
    fillPixelEllipse(lCtx, nearSh.x, nearSh.y, 2.7, 2.2, '#F8FAFC');
    px(lCtx, nearSh.x - 2, nearSh.y + 1, 5, 1, '#FBBF24');
    px(lCtx, nHX - 1, nHY - 1, 3, 3, '#94A3B8');
  });

  if (pose.sparkle) {
    pDot(ctx, nHX + 15, nHY - 7, '#FFFFFF');
    pDot(ctx, 31, 8 + hy, '#FEF08A');
  }
}

// ---------------------------------------------------------------------------
// Offscreen Frame Cache & Public Draw/Thumbnail API
// ---------------------------------------------------------------------------

const petSpriteCache = new Map<string, HTMLCanvasElement>();
const petThumbCache = new Map<PetId, string>();

function getPetFrameCanvas(
  petId: PetId,
  poseKey: PetPoseKey
): HTMLCanvasElement {
  const key = `${petId}|${poseKey}|1x_v2`;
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
    } else if (petId === 'un_in') {
      paintUnInFrame(ctx, poseKey);
    } else if (petId === 'hiep_si_lon') {
      paintHiepSiLonFrame(ctx, poseKey);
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

  let poseKey: PetPoseKey;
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

  // Soft ground shadow beneath feet/paws
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 14, 4.2, 0, 0, Math.PI * 2);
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
