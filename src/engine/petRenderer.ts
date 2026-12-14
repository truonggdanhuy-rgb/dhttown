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

export type DuckBalloonPhase =
  | 'grounded'
  | 'floating'
  | 'popped_fall'
  | 'getting_up';

export interface PetFollowerState {
  x: number;
  y: number;
  facing: 1 | -1; // 1 = right (canonical), -1 = left (horizontal mirror)
  trailSign: 1 | -1; // remembers which horizontal side the pet trails on
  isMoving: boolean;
  initialized: boolean;
  walkPhaseMs: number;
  duckPhase: DuckBalloonPhase;
  duckPhaseMs: number;
  duckLiftPx: number;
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
    duckPhase: 'grounded',
    duckPhaseMs: 0,
    duckLiftPx: 0,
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
    state.duckPhase = 'grounded';
    state.duckPhaseMs = 0;
    state.duckLiftPx = 0;
    return;
  }

  const dx = followTargetX - state.x;
  const dy = followTargetY - state.y;
  const dist = Math.hypot(dx, dy);

  if (dist > 340) {
    state.x = followTargetX;
    state.y = followTargetY;
    state.isMoving = false;
    state.duckPhase = 'grounded';
    state.duckPhaseMs = 0;
    state.duckLiftPx = 0;
    return;
  }

  // Push pet gently back out if player walks directly on top of it
  const playerSep = Math.hypot(state.x - playerX, (state.y - playerY) * 1.4);
  const startDist = playerSep < 44 ? 8 : playerMoving ? 10 : 14;
  const stopDist = 4;
  const shouldWalk = state.isMoving ? dist > stopDist : dist > startDist;

  if (shouldWalk && dist > 0.5) {
    const speed = dist > 140 ? 330 : dist > 76 ? 240 : 182;
    const step = Math.min(dist - stopDist * 0.5, speed * dt);
    const vx = (dx / dist) * step;
    const vy = (dy / dist) * step;
    state.x += vx;
    state.y += vy;
    state.isMoving = true;
    state.walkPhaseMs += dt * 1000;
    state.duckPhase = 'grounded';
    state.duckPhaseMs = 0;
    state.duckLiftPx = Math.max(0, state.duckLiftPx - 110 * dt);

    if (Math.abs(vx) > 0.25) {
      state.facing = vx >= 0 ? 1 : -1;
    }
  } else {
    state.isMoving = false;
    state.walkPhaseMs = 0;
    if (Math.abs(playerX - state.x) > 10) {
      state.facing = playerX >= state.x ? 1 : -1;
    }

    // Idle balloon-duck lifecycle: 2s grounded -> 3s floating kick -> pop & fall (@@) -> stand up -> repeat
    state.duckPhaseMs += dt * 1000;
    if (state.duckPhase === 'grounded') {
      state.duckLiftPx = 0;
      if (state.duckPhaseMs >= 2000) {
        state.duckPhase = 'floating';
        state.duckPhaseMs = 0;
      }
    } else if (state.duckPhase === 'floating') {
      const riseT = Math.min(1, state.duckPhaseMs / 450);
      const easeOut = 1 - (1 - riseT) * (1 - riseT);
      const bob = Math.sin(state.duckPhaseMs * 0.0085) * 1.6;
      state.duckLiftPx = easeOut * 15 + (riseT >= 1 ? bob : 0);
      if (state.duckPhaseMs >= 3000) {
        state.duckPhase = 'popped_fall';
        state.duckPhaseMs = 0;
      }
    } else if (state.duckPhase === 'popped_fall') {
      if (state.duckPhaseMs < 280) {
        const dropT = state.duckPhaseMs / 280;
        state.duckLiftPx = Math.max(0, 15 * (1 - dropT * dropT));
      } else {
        state.duckLiftPx = 0;
      }
      if (state.duckPhaseMs >= 1750) {
        state.duckPhase = 'getting_up';
        state.duckPhaseMs = 0;
      }
    } else if (state.duckPhase === 'getting_up') {
      state.duckLiftPx = 0;
      if (state.duckPhaseMs >= 650) {
        state.duckPhase = 'grounded';
        state.duckPhaseMs = 0;
      }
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

function getOutlineScratchCanvases(
  width = PET_SPRITE_W,
  height = PET_SPRITE_H
) {
  if (!layerBuf) {
    layerBuf = document.createElement('canvas');
  }
  if (layerBuf.width !== width || layerBuf.height !== height) {
    layerBuf.width = width;
    layerBuf.height = height;
  }
  if (!tintBuf) {
    tintBuf = document.createElement('canvas');
  }
  if (tintBuf.width !== width || tintBuf.height !== height) {
    tintBuf.width = width;
    tintBuf.height = height;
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
  drawInterior: (lCtx: CanvasRenderingContext2D) => void,
  width = PET_SPRITE_W,
  height = PET_SPRITE_H
) {
  const { layer, lCtx, tint, tCtx } = getOutlineScratchCanvases(width, height);
  lCtx.clearRect(0, 0, width, height);
  drawInterior(lCtx);

  tCtx.globalCompositeOperation = 'source-over';
  tCtx.clearRect(0, 0, width, height);
  tCtx.drawImage(layer, 0, 0);
  tCtx.globalCompositeOperation = 'source-in';
  tCtx.fillStyle = outlineHex;
  tCtx.fillRect(0, 0, width, height);
  tCtx.globalCompositeOperation = 'source-over';

  targetCtx.drawImage(tint, -1, 0);
  targetCtx.drawImage(tint, 1, 0);
  targetCtx.drawImage(tint, 0, -1);
  targetCtx.drawImage(tint, 0, 1);
  targetCtx.drawImage(layer, 0, 0);
}

type PetPoseKey = 'idle0' | 'idle1' | 'walk0' | 'walk1' | 'walk2' | 'walk3';

type DuckPoseKey =
  | PetPoseKey
  | 'float0'
  | 'float1'
  | 'float2'
  | 'float3'
  | 'pop'
  | 'splat0'
  | 'splat1'
  | 'getup0'
  | 'getup1';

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
// 4. Slime Xanh & Slime Hồng — Pixel Full HD Viscous Liquid Jelly (Squish/Bounce)
// ---------------------------------------------------------------------------

interface SlimePalette {
  outline: string;
  deepPool: string;
  midGel: string;
  coreGlow: string;
  innerLight: string;
  specular: string;
  wingFar: string;
  wingNear: string;
  wingTip: string;
  cheek: string;
  mouthDark: string;
  tongue: string;
  crestGold: string;
  crestLight: string;
  hornShade: string;
  hornGlow: string;
}

const SLIME_PALETTES: Record<'slime_xanh' | 'slime_hong', SlimePalette> = {
  slime_xanh: {
    outline: '#0F2942',
    deepPool: '#0284C7',
    midGel: '#06B6D4',
    coreGlow: '#38BDF8',
    innerLight: '#7DD3FC',
    specular: '#F0F9FF',
    wingFar: '#0369A1',
    wingNear: '#67E8F9',
    wingTip: '#E0F2FE',
    cheek: '#FB7185',
    mouthDark: '#881337',
    tongue: '#FDA4AF',
    crestGold: '#F59E0B',
    crestLight: '#FEF08A',
    hornShade: '#EA580C',
    hornGlow: '#FBBF24',
  },
  slime_hong: {
    outline: '#4A0E2E',
    deepPool: '#BE185D',
    midGel: '#EC4899',
    coreGlow: '#F472B6',
    innerLight: '#F9A8D4',
    specular: '#FFF1F2',
    wingFar: '#9D174D',
    wingNear: '#FBCFE8',
    wingTip: '#FFF1F2',
    cheek: '#E11D48',
    mouthDark: '#701A3C',
    tongue: '#FDA4AF',
    crestGold: '#F59E0B',
    crestLight: '#FEF08A',
    hornShade: '#DB2777',
    hornGlow: '#FDE047',
  },
};

interface SlimePoseSpec {
  liftY: number;
  rx: number;
  ry: number;
  wingDy: number;
  bubbleDy: number;
  mouthOpen: boolean;
  trailingDrop: boolean;
  puddleWidth: number;
  sparkle: boolean;
}

const SLIME_POSES: Record<PetPoseKey, SlimePoseSpec> = {
  idle0: {
    liftY: 0,
    rx: 15.2,
    ry: 11.4,
    wingDy: 0,
    bubbleDy: 0,
    mouthOpen: false,
    trailingDrop: false,
    puddleWidth: 16.5,
    sparkle: false,
  },
  idle1: {
    liftY: 0,
    rx: 16.6,
    ry: 10.2,
    wingDy: 1,
    bubbleDy: -1,
    mouthOpen: true,
    trailingDrop: false,
    puddleWidth: 18,
    sparkle: true,
  },
  walk0: {
    liftY: 0,
    rx: 17.4,
    ry: 9.4,
    wingDy: 2,
    bubbleDy: 1,
    mouthOpen: false,
    trailingDrop: true,
    puddleWidth: 18.8,
    sparkle: false,
  },
  walk1: {
    liftY: 4,
    rx: 13.4,
    ry: 13.4,
    wingDy: -2,
    bubbleDy: -1,
    mouthOpen: true,
    trailingDrop: true,
    puddleWidth: 11,
    sparkle: true,
  },
  walk2: {
    liftY: 2.5,
    rx: 14.5,
    ry: 12.2,
    wingDy: -1,
    bubbleDy: 0,
    mouthOpen: true,
    trailingDrop: true,
    puddleWidth: 12.5,
    sparkle: false,
  },
  walk3: {
    liftY: 0,
    rx: 17.8,
    ry: 9.0,
    wingDy: 2,
    bubbleDy: 1,
    mouthOpen: false,
    trailingDrop: true,
    puddleWidth: 19.2,
    sparkle: true,
  },
};

function paintSlimeFrame(
  ctx: CanvasRenderingContext2D,
  variant: 'slime_xanh' | 'slime_hong',
  poseKey: PetPoseKey
) {
  const pal = SLIME_PALETTES[variant];
  const pose = SLIME_POSES[poseKey];
  ctx.clearRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);

  const cx = 32;
  const baseY = PET_FOOT_Y - pose.liftY;
  const cy = baseY - pose.ry + 1.5;

  // 0. Viscous trailing gel puddle / droplet when hopping or splatting
  if (pose.trailingDrop) {
    drawOutlinedLayer(ctx, pal.outline, (lCtx) => {
      fillPixelEllipse(lCtx, cx - 18, PET_FOOT_Y - 1.2, 2.4, 1.4, pal.midGel);
      pDot(lCtx, cx - 19, PET_FOOT_Y - 2, pal.innerLight);
      if (pose.liftY >= 2) {
        fillPixelEllipse(lCtx, cx - 13, PET_FOOT_Y - 2.5, 1.6, 1.3, pal.coreGlow);
      }
    });
  }

  // 1. Far-side tiny translucent gel wing-fin & golden-coral tuft (3/4 depth)
  drawOutlinedLayer(ctx, pal.outline, (lCtx) => {
    const wx = cx + pose.rx - 2;
    const wy = cy - 1 + pose.wingDy;
    fillPixelPolygon(
      lCtx,
      [
        [wx - 1, wy + 1],
        [wx + 6, wy - 4],
        [wx + 7, wy - 1],
        [wx + 5, wy + 2],
        [wx, wy + 3],
      ],
      pal.wingFar
    );
    px(lCtx, wx + 2, wy - 2, 3, 2, pal.midGel);

    // Far cute coral/feather ear-horn on crown (matching reference hero slime!)
    fillPixelPolygon(
      lCtx,
      [
        [cx + 4, cy - pose.ry + 3],
        [cx + 8, cy - pose.ry - 4],
        [cx + 10, cy - pose.ry - 2],
        [cx + 7, cy - pose.ry + 3],
      ],
      pal.hornShade
    );
    pDot(lCtx, cx + 8, cy - pose.ry - 3, pal.hornGlow);
  });

  // 2. Main Viscous Liquid Jelly Body + Pooling Base + Inner Bubbles + Face
  drawOutlinedLayer(ctx, pal.outline, (lCtx) => {
    // Wide pooling liquid base skirt so it looks like thick viscous gel resting on ground
    fillPixelEllipse(
      lCtx,
      cx,
      baseY - 2.2,
      pose.puddleWidth,
      3.5,
      pal.deepPool
    );

    // Plump bell/teardrop jelly body
    fillPixelEllipse(lCtx, cx, cy, pose.rx, pose.ry, pal.midGel);

    // Little rounded squishy droplet nubs/feet at bottom front & back
    fillPixelEllipse(lCtx, cx - 7, baseY - 0.8, 3.0, 1.6, pal.deepPool);
    fillPixelEllipse(lCtx, cx + 8, baseY - 0.8, 3.0, 1.6, pal.deepPool);
    px(lCtx, cx - 8, baseY - 1, 2, 1, pal.coreGlow);
    px(lCtx, cx + 7, baseY - 1, 2, 1, pal.coreGlow);

    // Top viscous droplet horn/crest curving smoothly from dome
    fillPixelPolygon(
      lCtx,
      [
        [cx - 5, cy - pose.ry + 3],
        [cx - 2, cy - pose.ry - 4],
        [cx + 2, cy - pose.ry - 5],
        [cx + 4, cy - pose.ry + 2],
      ],
      pal.coreGlow
    );

    // Deep bottom viscous meniscus shading & mid luminous gel core
    fillPixelEllipse(
      lCtx,
      cx + 1,
      baseY - 3.2,
      pose.rx - 2,
      pose.ry * 0.48,
      pal.deepPool
    );
    fillPixelEllipse(
      lCtx,
      cx - 1,
      cy - 1,
      pose.rx * 0.82,
      pose.ry * 0.78,
      pal.coreGlow
    );
    fillPixelEllipse(
      lCtx,
      cx - 3.5,
      cy - pose.ry * 0.28,
      pose.rx * 0.56,
      pose.ry * 0.45,
      pal.innerLight
    );

    // Suspended internal liquid bubbles (for rich "chất lỏng sệt" jelly depth!)
    fillPixelEllipse(
      lCtx,
      cx - 9,
      cy + 2 + pose.bubbleDy,
      1.8,
      1.6,
      pal.innerLight
    );
    pDot(lCtx, cx - 10, cy + 1 + pose.bubbleDy, pal.specular);
    pDot(lCtx, cx + 10, cy + 3 - pose.bubbleDy, pal.innerLight);
    pDot(lCtx, cx + 11, cy - 3 + pose.bubbleDy, pal.innerLight);

    // Glossy wet liquid specular reflections (upper-left dome + puddle sheen + horn tip)
    fillPixelEllipse(
      lCtx,
      cx - pose.rx * 0.42,
      cy - pose.ry * 0.42,
      3.4,
      1.9,
      pal.specular
    );
    px(lCtx, cx - 1, cy - pose.ry - 3, 2, 2, pal.specular);
    pDot(lCtx, cx - pose.rx * 0.58, cy - 1, '#FFFFFF');
    px(lCtx, cx - 4, baseY - 2, 6, 1, pal.innerLight);
    pDot(lCtx, cx - 2, baseY - 2, pal.specular);

    // Golden winged forehead crest (signature motif from reference Slime!)
    const crestY = Math.round(cy - pose.ry * 0.46);
    if (variant === 'slime_xanh') {
      px(lCtx, cx - 1, crestY - 1, 2, 2, pal.crestGold);
      px(lCtx, cx - 4, crestY - 3, 2, 2, pal.crestLight);
      px(lCtx, cx + 3, crestY - 3, 2, 2, pal.crestLight);
      pDot(lCtx, cx - 2, crestY - 2, pal.crestGold);
      pDot(lCtx, cx + 2, crestY - 2, pal.crestGold);
    } else {
      // Cute golden star-heart jewel on Slime Hồng's forehead
      px(lCtx, cx - 1, crestY - 2, 4, 2, pal.crestGold);
      px(lCtx, cx, crestY - 3, 2, 3, pal.crestLight);
      pDot(lCtx, cx, crestY - 1, '#FFFFFF');
    }

    // Big sparkling kawaii eyes (3/4 right perspective)
    const eyeY = Math.round(cy - 2);
    // Left (near) eye
    px(lCtx, cx - 2, eyeY, 3, 4, '#111827');
    pDot(lCtx, cx - 2, eyeY, '#FFFFFF');
    pDot(lCtx, cx, eyeY + 2, pal.innerLight);
    // Right (far) eye
    px(lCtx, cx + 6, eyeY, 3, 4, '#111827');
    pDot(lCtx, cx + 6, eyeY, '#FFFFFF');
    pDot(lCtx, cx + 8, eyeY + 2, pal.innerLight);

    // Rosy liquid cheek blushes
    px(lCtx, cx - 6, eyeY + 4, 3, 2, pal.cheek);
    px(lCtx, cx + 9, eyeY + 4, 3, 1, pal.cheek);

    // Cute expressive mouth
    if (pose.mouthOpen) {
      px(lCtx, cx + 1, eyeY + 4, 4, 3, pal.mouthDark);
      px(lCtx, cx + 2, eyeY + 6, 2, 1, pal.tongue);
    } else {
      px(lCtx, cx + 1, eyeY + 4, 4, 1, pal.mouthDark);
      px(lCtx, cx + 2, eyeY + 5, 2, 1, pal.tongue);
    }
  });

  // 3. Near-side cute translucent wing-fin & tiny golden-amber ear-horn
  drawOutlinedLayer(ctx, pal.outline, (lCtx) => {
    // Near coral/gold mini-horn on left crown
    fillPixelPolygon(
      lCtx,
      [
        [cx - 7, cy - pose.ry + 4],
        [cx - 11, cy - pose.ry - 3],
        [cx - 9, cy - pose.ry - 4],
        [cx - 5, cy - pose.ry + 2],
      ],
      pal.hornShade
    );
    pDot(lCtx, cx - 10, cy - pose.ry - 3, pal.hornGlow);

    // Near scalloped translucent wing-fin
    const wx = cx - pose.rx + 1;
    const wy = cy + pose.wingDy;
    fillPixelPolygon(
      lCtx,
      [
        [wx + 2, wy],
        [wx - 6, wy - 4],
        [wx - 7, wy - 1],
        [wx - 5, wy + 2],
        [wx + 1, wy + 3],
      ],
      pal.wingNear
    );
    px(lCtx, wx - 5, wy - 2, 3, 2, pal.wingTip);
    pDot(lCtx, wx - 5, wy - 3, '#FFFFFF');
  });

  // 4. Tiny floating liquid sparkle droplet
  if (pose.sparkle) {
    pDot(ctx, cx + 15, cy - 11, pal.specular);
    pDot(ctx, cx - 16, cy - 9, pal.innerLight);
  }
}

// ---------------------------------------------------------------------------
// 5. Vịt Bóng Bay (Rank S) — Big Cute White Duck + 3 Balloons + 2s/3s/Pop/@@
// ---------------------------------------------------------------------------

const DUCK_SPRITE_W = 76;
const DUCK_SPRITE_H = 88;
const DUCK_FOOT_Y = 82;

function drawBalloonCluster(
  ctx: CanvasRenderingContext2D,
  attachX: number,
  attachY: number,
  swayX: number,
  scale = 1,
  popped = false
) {
  if (popped) {
    // Crisp Pixel HD comic burst puffs & confetti latex shards where balloons exploded!
    const bx = attachX + swayX;
    const by = attachY - 34;
    // Burst star spikes
    px(ctx, bx - 14, by - 4, 4, 2, '#FDE047');
    px(ctx, bx + 11, by - 6, 4, 2, '#FB7185');
    px(ctx, bx - 4, by - 14, 2, 4, '#38BDF8');
    px(ctx, bx + 2, by + 6, 3, 2, '#F59E0B');
    // Pop confetti triangles/dots (red, blue, yellow balloon remnants)
    px(ctx, bx - 11, by - 11, 3, 3, '#E11D48');
    pDot(ctx, bx - 10, by - 10, '#FDA4AF');
    px(ctx, bx + 8, by - 12, 3, 3, '#0284C7');
    pDot(ctx, bx + 9, by - 11, '#BAE6FD');
    px(ctx, bx - 1, by - 16, 3, 3, '#F59E0B');
    pDot(ctx, bx, by - 15, '#FEF08A');
    // Comic "POP!" white cloud puffs
    fillPixelEllipse(ctx, bx - 5, by - 5, 3, 2.5, '#FFFFFF');
    fillPixelEllipse(ctx, bx + 5, by - 3, 3, 2.5, '#FFFFFF');
    // Snapped dangling string stubs
    px(ctx, attachX, attachY - 6, 1, 6, '#94A3B8');
    px(ctx, attachX + 2, attachY - 5, 1, 5, '#CBD5E1');
    return;
  }

  // Balloon string cord tied around belly rising to 3 balloons
  const b1 = { x: attachX - 9 + swayX, y: attachY - 34, main: '#FB7185', shade: '#BE123C', hi: '#FFE4E6' };
  const b2 = { x: attachX + 1 + swayX, y: attachY - 40, main: '#FACC15', shade: '#CA8A04', hi: '#FEF9C3' };
  const b3 = { x: attachX + 10 + swayX, y: attachY - 33, main: '#38BDF8', shade: '#0369A1', hi: '#E0F2FE' };

  // Crisp pixel cords
  const drawCord = (tx: number, ty: number) => {
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = Math.round(attachX + (tx - attachX) * t);
      const sy = Math.round(attachY + (ty - attachY) * t);
      pDot(ctx, sx, sy, i % 2 === 0 ? '#64748B' : '#94A3B8');
    }
  };
  drawCord(b1.x, b1.y + 6 * scale);
  drawCord(b2.x, b2.y + 7 * scale);
  drawCord(b3.x, b3.y + 6 * scale);

  const drawOneBalloon = (
    bx: number,
    by: number,
    rx: number,
    ry: number,
    main: string,
    shade: string,
    hi: string
  ) => {
    drawOutlinedLayer(
      ctx,
      OUTLINE,
      (lCtx) => {
        fillPixelEllipse(lCtx, bx, by, rx, ry, main);
        fillPixelEllipse(lCtx, bx + 1.5 * scale, by + 2 * scale, rx * 0.72, ry * 0.68, shade);
        fillPixelEllipse(lCtx, bx - 0.5 * scale, by - 0.8 * scale, rx * 0.78, ry * 0.78, main);
        // Glossy specular window
        fillPixelEllipse(
          lCtx,
          bx - rx * 0.36,
          by - ry * 0.34,
          Math.max(1.2, rx * 0.28),
          Math.max(1.4, ry * 0.32),
          hi
        );
        pDot(lCtx, bx - rx * 0.3, by - ry * 0.45, '#FFFFFF');
        // Knot triangle at base
        px(lCtx, bx - 1, by + ry - 0.5, 2, 2, shade);
      },
      DUCK_SPRITE_W,
      DUCK_SPRITE_H
    );
  };

  drawOneBalloon(b1.x, b1.y, 5.8 * scale, 7.0 * scale, b1.main, b1.shade, b1.hi);
  drawOneBalloon(b3.x, b3.y, 5.8 * scale, 7.0 * scale, b3.main, b3.shade, b3.hi);
  drawOneBalloon(b2.x, b2.y, 6.2 * scale, 7.5 * scale, b2.main, b2.shade, b2.hi);
}

function drawDizzyAtAtBubble(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  alt: boolean
) {
  const yShift = alt ? -1 : 0;
  // Crisp Pixel HD white comic bubble containing bold "@@"
  drawOutlinedLayer(
    ctx,
    OUTLINE,
    (lCtx) => {
      px(lCtx, bx - 11, by - 6 + yShift, 22, 11, '#FFFFFF');
      px(lCtx, bx - 10, by - 7 + yShift, 20, 1, '#FFFFFF');
      px(lCtx, bx - 10, by + 5 + yShift, 20, 1, '#E2E8F0');
      px(lCtx, bx - 3, by + 6 + yShift, 3, 2, '#FFFFFF');
      pDot(lCtx, bx - 2, by + 8 + yShift, '#FFFFFF');

      // 6x7 pixel '@' glyph helper
      const drawAtGlyph = (ox: number, oy: number, col: string) => {
        const rows = [
          '.####.',
          '#....#',
          '#.###.',
          '#.#.#.',
          '#.###.',
          '#.....',
          '.####.',
        ];
        for (let r = 0; r < rows.length; r++) {
          for (let c = 0; c < rows[r].length; c++) {
            if (rows[r][c] === '#') {
              pDot(lCtx, ox + c, oy + r, col);
            }
          }
        }
      };

      drawAtGlyph(bx - 8, by - 4 + yShift, '#DC2626');
      drawAtGlyph(bx + 1, by - 4 + yShift, '#DC2626');
    },
    DUCK_SPRITE_W,
    DUCK_SPRITE_H
  );

  // Little comedic dizzy sparks flanking the bubble
  pDot(ctx, bx - 14, by - 4 + yShift, '#F59E0B');
  pDot(ctx, bx + 13, by - 5 + yShift, '#F59E0B');
}

function paintVitBongBayFrame(ctx: CanvasRenderingContext2D, poseKey: DuckPoseKey) {
  ctx.clearRect(0, 0, DUCK_SPRITE_W, DUCK_SPRITE_H);

  const cx = 37;
  const footY = DUCK_FOOT_Y;

  // Handle comedic SPLAT (ngã xuống + @@) & GET-UP frames separately
  if (poseKey === 'splat0' || poseKey === 'splat1') {
    const alt = poseKey === 'splat1';
    const sx = cx;
    const sy = footY - 7;

    // 1. Tumbled white duck flat on tummy, dizzy on the ground!
    drawOutlinedLayer(
      ctx,
      OUTLINE,
      (lCtx) => {
        // Kicked-out webbed orange feet behind!
        px(lCtx, sx - 16, sy + 1, 5, 3, '#EA580C');
        px(lCtx, sx - 18, sy + 2, 3, 2, '#F97316');
        px(lCtx, sx - 15, sy - 3, 5, 3, '#FB923C');

        // Squashed chubby white duck body on ground
        fillPixelEllipse(lCtx, sx - 2, sy + 1, 13, 6.2, '#FFFFFF');
        fillPixelEllipse(lCtx, sx - 2, sy + 3.5, 11.5, 3.2, '#E2E8F0');
        // Splayed wing flopped flat
        fillPixelEllipse(lCtx, sx - 4, sy + 1, 5.5, 3.2, '#F1F5F9');
        px(lCtx, sx - 7, sy + 3, 5, 1, '#CBD5E1');

        // Red balloon-belt ribbon still wrapped around waist
        px(lCtx, sx - 5, sy - 4, 2, 10, '#F43F5E');

        // Head face-planted / resting sideways right
        fillPixelEllipse(lCtx, sx + 10, sy - 1, 7.2, 6.4, '#FFFFFF');
        fillPixelEllipse(lCtx, sx + 10, sy + 2, 6, 3.2, '#E2E8F0');
        // Cute top feather tuft drooping
        px(lCtx, sx + 8, sy - 8, 3, 2, '#F8FAFC');

        // Dizzy spiral/crossed eyes + rosy stunned blush
        px(lCtx, sx + 9, sy - 3, 3, 2, '#1E293B');
        pDot(lCtx, sx + (alt ? 9 : 11), sy - 3, '#FFFFFF');
        px(lCtx, sx + 7, sy, 3, 2, '#FDA4AF');

        // Orange beak smooshed slightly on ground
        fillPixelEllipse(lCtx, sx + 17.5, sy + 1.5, 3.6, 2.0, '#F97316');
        px(lCtx, sx + 16, sy, 3, 1, '#FDBA74');
      },
      DUCK_SPRITE_W,
      DUCK_SPRITE_H
    );

    // 2. Funny "@@" dizzy emoji bubble above fallen duck!
    drawDizzyAtAtBubble(ctx, sx + 10, sy - 18, alt);
    return;
  }

  if (poseKey === 'getup0' || poseKey === 'getup1') {
    const isStep1 = poseKey === 'getup1';
    const by = isStep1 ? 0 : 3;

    // Freshly re-inflating tiny balloons
    drawBalloonCluster(ctx, cx, footY - 17 + by, isStep1 ? 0 : -2, isStep1 ? 0.72 : 0.42, false);

    drawOutlinedLayer(
      ctx,
      OUTLINE,
      (lCtx) => {
        // Two orange feet planting back on ground
        px(lCtx, cx - 5, footY - 3, 5, 3, '#EA580C');
        px(lCtx, cx + 2, footY - 3, 5, 3, '#F97316');

        // Duck pushing upright
        fillPixelEllipse(lCtx, cx, footY - 14 + by, 10.5, 10, '#FFFFFF');
        fillPixelEllipse(lCtx, cx + 1, footY - 10 + by, 8.5, 5.5, '#E2E8F0');
        px(lCtx, cx - 9, footY - 15 + by, 18, 2, '#F43F5E');

        // Duck head shaking off dizziness
        fillPixelEllipse(lCtx, cx + 4, footY - 27 + by, 7.6, 7.2, '#FFFFFF');
        px(lCtx, cx + 1, footY - 35 + by, 3, 2, '#FFFFFF');
        px(lCtx, cx + 5, footY - 29 + by, 2, 2, '#1B120E');
        px(lCtx, cx + 9, footY - 29 + by, 2, 2, '#1B120E');
        px(lCtx, cx + 3, footY - 26 + by, 3, 2, '#FDA4AF');
        fillPixelEllipse(lCtx, cx + 12, footY - 26 + by, 3.6, 2.0, '#F97316');
      },
      DUCK_SPRITE_W,
      DUCK_SPRITE_H
    );
    return;
  }

  // Standard, Floating Kick, & Pop Mid-Air Poses
  let bodyDy = 0;
  let headDy = 0;
  let farFoot = { dx: 3, dy: 0, rot: 0 };
  let nearFoot = { dx: -3, dy: 0, rot: 0 };
  let wingFlapDy = 0;
  let balloonSwayX = 0;
  let isPop = false;
  let isShocked = false;

  if (poseKey === 'idle1') {
    bodyDy = 1;
    headDy = 1;
    balloonSwayX = 1;
  } else if (poseKey === 'walk0') {
    farFoot = { dx: 6, dy: -1, rot: 1 };
    nearFoot = { dx: -5, dy: 0, rot: 0 };
    wingFlapDy = -1;
    balloonSwayX = -2;
  } else if (poseKey === 'walk1') {
    bodyDy = -1;
    farFoot = { dx: 2, dy: -2, rot: 0 };
    nearFoot = { dx: 0, dy: 0, rot: 0 };
    wingFlapDy = 1;
    balloonSwayX = -3;
  } else if (poseKey === 'walk2') {
    farFoot = { dx: -5, dy: 0, rot: 0 };
    nearFoot = { dx: 6, dy: -1, rot: 1 };
    wingFlapDy = -1;
    balloonSwayX = -2;
  } else if (poseKey === 'walk3') {
    bodyDy = -1;
    farFoot = { dx: 0, dy: 0, rot: 0 };
    nearFoot = { dx: 2, dy: -2, rot: 0 };
    wingFlapDy = 1;
    balloonSwayX = -1;
  } else if (
    poseKey === 'float0' ||
    poseKey === 'float1' ||
    poseKey === 'float2' ||
    poseKey === 'float3'
  ) {
    // Floating while pulled by balloons: cute rapid kicking webbed feet & flapping wings!
    const fIdx = Number(poseKey.slice(-1));
    bodyDy = fIdx % 2 === 0 ? -1 : 0;
    headDy = bodyDy;
    wingFlapDy = fIdx % 2 === 0 ? -4 : 2;
    balloonSwayX = fIdx === 1 ? 1 : fIdx === 3 ? -1 : 0;
    if (fIdx === 0) {
      farFoot = { dx: 5, dy: -3, rot: 1 };
      nearFoot = { dx: -5, dy: 1, rot: -1 };
    } else if (fIdx === 1) {
      farFoot = { dx: -2, dy: 1, rot: -1 };
      nearFoot = { dx: 5, dy: -3, rot: 1 };
    } else if (fIdx === 2) {
      farFoot = { dx: 6, dy: -2, rot: 1 };
      nearFoot = { dx: -6, dy: -1, rot: -1 };
    } else {
      farFoot = { dx: -4, dy: -1, rot: -1 };
      nearFoot = { dx: 4, dy: -2, rot: 1 };
    }
  } else if (poseKey === 'pop') {
    isPop = true;
    isShocked = true;
    wingFlapDy = -5;
    farFoot = { dx: 5, dy: -2, rot: 1 };
    nearFoot = { dx: -5, dy: -2, rot: -1 };
  }

  // 1. Far-side webbed orange foot
  drawOutlinedLayer(
    ctx,
    OUTLINE,
    (lCtx) => {
      const fx = cx + 4 + farFoot.dx;
      const fy = footY + farFoot.dy;
      px(lCtx, fx - 1, fy - 5, 2, 4, '#EA580C');
      fillPixelPolygon(
        lCtx,
        [
          [fx - 2, fy - 2],
          [fx + 4, fy - 2 + farFoot.rot],
          [fx + 5, fy],
          [fx - 2, fy],
        ],
        '#EA580C'
      );
    },
    DUCK_SPRITE_W,
    DUCK_SPRITE_H
  );

  // 2. Balloon cluster tied around chubby belly (behind neck/head)
  drawBalloonCluster(ctx, cx - 1, footY - 19 + bodyDy, balloonSwayX, 1, isPop);

  // 3. Cute chubby white duck body, red belly ribbon, fluffy tail & near webbed foot
  drawOutlinedLayer(
    ctx,
    OUTLINE,
    (lCtx) => {
      // Fluffy upturned white duck tail
      fillPixelPolygon(
        lCtx,
        [
          [cx - 10, footY - 18 + bodyDy],
          [cx - 16, footY - 22 + bodyDy],
          [cx - 14, footY - 15 + bodyDy],
          [cx - 9, footY - 12 + bodyDy],
        ],
        '#F1F5F9'
      );

      // Plump rounded chubby white belly & torso
      fillPixelEllipse(lCtx, cx, footY - 14 + bodyDy, 11.2, 10.2, '#FFFFFF');
      fillPixelEllipse(lCtx, cx - 1, footY - 10 + bodyDy, 9.5, 5.5, '#E2E8F0');
      fillPixelEllipse(lCtx, cx + 2, footY - 15 + bodyDy, 7.5, 7.0, '#FFFFFF');

      // Far wing edge peeking on chest right
      fillPixelEllipse(lCtx, cx + 10, footY - 16 + bodyDy + wingFlapDy * 0.5, 2.2, 4.0, '#E2E8F0');

      // Festive red-gold ribbon strap wrapped around belly holding the 3 balloons!
      px(lCtx, cx - 10, footY - 15 + bodyDy, 20, 2, '#E11D48');
      px(lCtx, cx - 8, footY - 15 + bodyDy, 16, 1, '#FB7185');
      px(lCtx, cx - 2, footY - 16 + bodyDy, 3, 3, '#FBBF24'); // little gold knot buckle
      pDot(lCtx, cx - 1, footY - 16 + bodyDy, '#FEF9C3');

      // Near-side stubby white duck wing (flaps up when floating/popped!)
      fillPixelEllipse(
        lCtx,
        cx - 4,
        footY - 15 + bodyDy + wingFlapDy,
        5.4,
        3.8,
        '#F8FAFC'
      );
      px(lCtx, cx - 7, footY - 13 + bodyDy + wingFlapDy, 6, 1, '#CBD5E1');
    },
    DUCK_SPRITE_W,
    DUCK_SPRITE_H
  );

  // Near-side bright orange webbed foot
  drawOutlinedLayer(
    ctx,
    OUTLINE,
    (lCtx) => {
      const nfx = cx - 3 + nearFoot.dx;
      const nfy = footY + nearFoot.dy;
      px(lCtx, nfx - 1, nfy - 5, 2, 4, '#F97316');
      fillPixelPolygon(
        lCtx,
        [
          [nfx - 2, nfy - 2],
          [nfx + 4, nfy - 2 + nearFoot.rot],
          [nfx + 5, nfy],
          [nfx - 2, nfy],
        ],
        '#FB923C'
      );
      px(lCtx, nfx - 1, nfy - 1, 5, 1, '#EA580C');
    },
    DUCK_SPRITE_W,
    DUCK_SPRITE_H
  );

  // 4. Big Super-Cute Chibi White Duck Head & Bright Orange Bill
  drawOutlinedLayer(
    ctx,
    OUTLINE,
    (lCtx) => {
      const hy = footY - 28 + headDy;
      fillPixelEllipse(lCtx, cx + 3.5, hy, 8.2, 7.6, '#FFFFFF');
      fillPixelEllipse(lCtx, cx + 2, hy - 2, 5.5, 4.5, '#FFFFFF');
      fillPixelEllipse(lCtx, cx + 4, hy + 4.5, 6.2, 2.6, '#E2E8F0');

      // Adorable feathery duck crest tuft on top
      fillPixelPolygon(
        lCtx,
        [
          [cx + 1, hy - 7],
          [cx + 3, hy - 11],
          [cx + 6, hy - 8],
        ],
        '#FFFFFF'
      );
      pDot(lCtx, cx + 4, hy - 10, '#F1F5F9');

      // Rosy cute cheeks
      px(lCtx, cx - 1, hy + 1, 3, 2, '#FDA4AF');
      px(lCtx, cx + 9, hy + 1, 2, 1, '#FDA4AF');

      // Expressive eyes (wide shocked O_O during pop, sparkling cute otherwise)
      if (isShocked) {
        px(lCtx, cx + 1, hy - 3, 3, 3, '#FFFFFF');
        pDot(lCtx, cx + 2, hy - 2, '#1B120E');
        px(lCtx, cx + 7, hy - 3, 3, 3, '#FFFFFF');
        pDot(lCtx, cx + 8, hy - 2, '#1B120E');
      } else {
        px(lCtx, cx + 2, hy - 3, 2, 3, '#1B120E');
        pDot(lCtx, cx + 2, hy - 3, '#FFFFFF');
        px(lCtx, cx + 8, hy - 3, 2, 3, '#1B120E');
        pDot(lCtx, cx + 8, hy - 3, '#FFFFFF');
      }

      // Chunky cute bright orange duck bill
      fillPixelEllipse(lCtx, cx + 12.2, hy + 1.5, 4.2, 2.2, '#F97316');
      px(lCtx, cx + 10, hy, 5, 1, '#FDBA74');
      px(lCtx, cx + 10, hy + 2, 5, 1, '#C2410C');
      if (isShocked) {
        // Surprised open O beak!
        px(lCtx, cx + 11, hy + 1, 3, 2, '#7C2D12');
      }
    },
    DUCK_SPRITE_W,
    DUCK_SPRITE_H
  );
}

// ---------------------------------------------------------------------------
// 6. Keroppi — Official Sanrio Frog ("Pet bộ" Bipedal 2-Leg Walk, 1000 Xu)
// ---------------------------------------------------------------------------

function drawKeroppiLeg(
  targetCtx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  footX: number,
  footY: number,
  isFar: boolean
) {
  const green = isFar ? '#22C55E' : '#4ADE80';
  const hi = isFar ? '#4ADE80' : '#86EFAC';
  const foot = isFar ? '#16A34A' : '#4ADE80';

  drawOutlinedLayer(targetCtx, OUTLINE, (ctx) => {
    fillPixelLimbSeg(ctx, hipX, hipY, kneeX, kneeY, 2.0, 1.7, green);
    fillPixelLimbSeg(ctx, kneeX, kneeY, footX, footY - 1, 1.7, 1.4, green);
    pDot(ctx, Math.round((hipX + kneeX) * 0.5), Math.round((hipY + kneeY) * 0.5), hi);
    // Cute rounded frog webbed foot
    px(ctx, footX - 1, footY - 1, 5, 2, foot);
    pDot(ctx, footX + 3, footY - 1, hi);
  });
}

function drawKeroppiArm(
  targetCtx: CanvasRenderingContext2D,
  shX: number,
  shY: number,
  elX: number,
  elY: number,
  handX: number,
  handY: number,
  isFar: boolean
) {
  const sleeve = isFar ? '#DC2626' : '#EF4444';
  const green = isFar ? '#22C55E' : '#4ADE80';
  const hi = isFar ? '#4ADE80' : '#86EFAC';

  drawOutlinedLayer(targetCtx, OUTLINE, (ctx) => {
    fillPixelLimbSeg(ctx, shX, shY, elX, elY, 1.8, 1.4, sleeve);
    fillPixelLimbSeg(ctx, elX, elY, handX, handY, 1.4, 1.2, green);
    pDot(ctx, handX, handY, hi);
    fillPixelEllipse(ctx, handX, handY, 1.4, 1.4, green);
  });
}

function paintKeroppiFrame(ctx: CanvasRenderingContext2D, poseKey: PetPoseKey) {
  const pose = UN_IN_POSES[poseKey];
  const by = pose.bodyShiftY;
  const hy = pose.headShiftY;

  ctx.clearRect(0, 0, PET_SPRITE_W, PET_SPRITE_H);

  const farHip = { x: 35, y: 42 + by };
  const nearHip = { x: 28, y: 42 + by };
  const farShoulder = { x: 37, y: 33 + by };
  const nearShoulder = { x: 26, y: 33 + by };

  // 1. Far-side arm & bipedal leg
  drawKeroppiArm(
    ctx,
    farShoulder.x,
    farShoulder.y,
    farShoulder.x + pose.farArm.elbowDx,
    farShoulder.y + pose.farArm.elbowDy,
    farShoulder.x + pose.farArm.handDx,
    farShoulder.y + pose.farArm.handDy,
    true
  );
  drawKeroppiLeg(
    ctx,
    farHip.x,
    farHip.y,
    farHip.x + pose.farLeg.kneeDx,
    farHip.y + pose.farLeg.kneeDy,
    farHip.x + pose.farLeg.footDx,
    farHip.y + pose.farLeg.footDy,
    true
  );

  // 2. Crisp red-and-white vertical striped shirt/romper torso + collar bow
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 31.5, 36.5 + by, 7.2, 6.0, '#FFFFFF');
    // Signature vertical red stripes
    px(lCtx, 26, 32 + by, 2, 9, '#EF4444');
    px(lCtx, 30, 31 + by, 2, 11, '#EF4444');
    px(lCtx, 34, 32 + by, 2, 10, '#EF4444');
    // Neat white collar + sky-blue & yellow cute Sanrio bow tie
    px(lCtx, 27, 30 + by, 10, 2, '#FFFFFF');
    px(lCtx, 31, 31 + by, 4, 2, '#38BDF8');
    pDot(lCtx, 32, 31 + by, '#FACC15');
    // Bottom green shorts/frog belly rim
    px(lCtx, 26, 40 + by, 11, 2, '#22C55E');
  });

  // 3. Near-side bipedal leg & arm
  drawKeroppiLeg(
    ctx,
    nearHip.x,
    nearHip.y,
    nearHip.x + pose.nearLeg.kneeDx,
    nearHip.y + pose.nearLeg.kneeDy,
    nearHip.x + pose.nearLeg.footDx,
    nearHip.y + pose.nearLeg.footDy,
    false
  );
  drawKeroppiArm(
    ctx,
    nearShoulder.x,
    nearShoulder.y,
    nearShoulder.x + pose.nearArm.elbowDx,
    nearShoulder.y + pose.nearArm.elbowDy,
    nearShoulder.x + pose.nearArm.handDx,
    nearShoulder.y + pose.nearArm.handDy,
    false
  );

  // 4. Wide cute Keroppi Frog Head (meadow green + rosy cheeks + V-smile)
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    fillPixelEllipse(lCtx, 32, 24.5 + hy, 11.2, 6.8, '#4ADE80');
    fillPixelEllipse(lCtx, 30.5, 22.8 + hy, 7.5, 4.2, '#86EFAC');
    // Gentle chin contour
    px(lCtx, 25, 29 + hy, 14, 2, '#22C55E');

    // Signature pink rosy cheeks
    px(lCtx, 23, 25 + hy, 3, 2, '#F472B6');
    pDot(lCtx, 24, 25 + hy, '#FBCFE8');
    px(lCtx, 39, 25 + hy, 3, 2, '#F472B6');
    pDot(lCtx, 40, 25 + hy, '#FBCFE8');

    // Cute Keroppi happy V-shaped frog smile!
    pDot(lCtx, 29, 26 + hy, '#1B120E');
    px(lCtx, 30, 27 + hy, 2, 1, '#1B120E');
    pDot(lCtx, 32, 26 + hy, '#1B120E');
    px(lCtx, 33, 27 + hy, 2, 1, '#1B120E');
    pDot(lCtx, 35, 26 + hy, '#1B120E');
  });

  // 5. Iconic huge round white frog eyes sitting high on top of Keroppi's head!
  drawOutlinedLayer(ctx, OUTLINE, (lCtx) => {
    // Far right eye (slightly smaller for 3/4 depth)
    fillPixelEllipse(lCtx, 37.5, 16.5 + hy, 4.4, 4.6, '#FFFFFF');
    // Near left eye
    fillPixelEllipse(lCtx, 27.5, 16.5 + hy, 4.8, 4.8, '#FFFFFF');

    // Soft sky-pearl shading inside whites
    px(lCtx, 24, 19 + hy, 4, 1, '#E2E8F0');
    px(lCtx, 35, 19 + hy, 3, 1, '#E2E8F0');

    // Glossy big black pupils + sparkling catchlights
    px(lCtx, 27, 15 + hy, 3, 4, '#0F172A');
    pDot(lCtx, 27, 15 + hy, '#FFFFFF');
    px(lCtx, 37, 15 + hy, 3, 4, '#0F172A');
    pDot(lCtx, 37, 15 + hy, '#FFFFFF');
  });
}

// ---------------------------------------------------------------------------
// Offscreen Frame Cache & Public Draw/Thumbnail API
// ---------------------------------------------------------------------------

const petSpriteCache = new Map<string, HTMLCanvasElement>();
const petThumbCache = new Map<PetId, string>();

function getPetFrameCanvas(
  petId: PetId,
  poseKey: DuckPoseKey
): HTMLCanvasElement {
  const key = `${petId}|${poseKey}|1x_v3`;
  const existing = petSpriteCache.get(key);
  if (existing) return existing;

  const isDuck = petId === 'vit_bong_bay';
  const canvas = document.createElement('canvas');
  canvas.width = isDuck ? DUCK_SPRITE_W : PET_SPRITE_W;
  canvas.height = isDuck ? DUCK_SPRITE_H : PET_SPRITE_H;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    if (petId === 'sieu_khuyen_canh_sat') {
      paintSieuKhuyenCanhSatFrame(ctx, poseKey as PetPoseKey);
    } else if (petId === 'un_in') {
      paintUnInFrame(ctx, poseKey as PetPoseKey);
    } else if (petId === 'hiep_si_lon') {
      paintHiepSiLonFrame(ctx, poseKey as PetPoseKey);
    } else if (petId === 'slime_xanh' || petId === 'slime_hong') {
      paintSlimeFrame(ctx, petId, poseKey as PetPoseKey);
    } else if (petId === 'vit_bong_bay') {
      paintVitBongBayFrame(ctx, poseKey);
    } else if (petId === 'keroppi') {
      paintKeroppiFrame(ctx, poseKey as PetPoseKey);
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

  let poseKey: DuckPoseKey;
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
  } else if (petId === 'vit_bong_bay') {
    if (state.duckPhase === 'floating') {
      const fIdx = Math.floor(state.duckPhaseMs / 105) % 4;
      poseKey =
        fIdx === 0
          ? 'float0'
          : fIdx === 1
            ? 'float1'
            : fIdx === 2
              ? 'float2'
              : 'float3';
    } else if (state.duckPhase === 'popped_fall') {
      if (state.duckPhaseMs < 280) {
        poseKey = 'pop';
      } else {
        poseKey = Math.floor(state.duckPhaseMs / 170) % 2 === 0 ? 'splat0' : 'splat1';
      }
    } else if (state.duckPhase === 'getting_up') {
      poseKey = state.duckPhaseMs < 320 ? 'getup0' : 'getup1';
    } else {
      poseKey = Math.floor(tick / 520) % 2 === 0 ? 'idle0' : 'idle1';
    }
  } else {
    poseKey = Math.floor(tick / 520) % 2 === 0 ? 'idle0' : 'idle1';
  }

  const sprite = getPetFrameCanvas(petId, poseKey);
  const footY = petId === 'vit_bong_bay' ? DUCK_FOOT_Y : PET_FOOT_Y;
  const liftY = petId === 'vit_bong_bay' ? Math.round(state.duckLiftPx) : 0;
  const cx = Math.round(state.x);
  const cy = Math.round(state.y);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = alpha;

  // Soft ground shadow beneath feet/paws (shrinks subtly while Balloon Duck floats!)
  const shadowScale = Math.max(0.55, 1 - liftY * 0.025);
  ctx.fillStyle = `rgba(15, 23, 42, ${(0.22 * shadowScale).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 14 * shadowScale, 4.2 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal mirror ONLY when facing left (NEVER redraw front/back sprites!)
  ctx.translate(cx, cy - liftY);
  if (state.facing < 0) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(sprite, -Math.round(sprite.width / 2), -footY);

  ctx.restore();
}

export function getPetThumbUrl(petId: PetId): string {
  const cached = petThumbCache.get(petId);
  if (cached) return cached;

  const base = getPetFrameCanvas(petId, 'idle0');
  const out = document.createElement('canvas');
  const scale = 3;
  if (petId === 'vit_bong_bay') {
    const side = Math.max(base.width, base.height);
    out.width = side * scale;
    out.height = side * scale;
    const ctx = out.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      const dx = Math.round(((side - base.width) / 2) * scale);
      const dy = Math.round(((side - base.height) / 2) * scale);
      ctx.drawImage(base, dx, dy, base.width * scale, base.height * scale);
    }
  } else {
    out.width = PET_SPRITE_W * scale;
    out.height = PET_SPRITE_H * scale;
    const ctx = out.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(base, 0, 0, out.width, out.height);
    }
  }
  const url = out.toDataURL();
  petThumbCache.set(petId, url);
  return url;
}
