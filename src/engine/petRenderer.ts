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

import { EggPetId, EggPetLevel, PetId } from '../data/petCatalog';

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

// ============================================================================
// EGG PETS RENDERER — "TRỨNG TIỂU LỄ VẬT" PIXEL FULL HD + VFX ENGINE
// ============================================================================

interface GlitterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  star: boolean;
}

interface FallingGiftBox {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetGroundY: number;
  rot: number;
  rotSpeed: number;
  size: number;
  boxColor: string;
  lidColor: string;
  ribbonColor: string;
  strokeColor: string;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  star: boolean;
}

interface FireworkBurst {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  ringColor: string;
  coreColor: string;
  sparks: FireworkSpark[];
}

export interface EggPetFollowerState {
  x: number;
  y: number;
  facing: 1 | -1;
  trailSign: 1 | -1;
  isMoving: boolean;
  initialized: boolean;
  bobPhaseMs: number;
  waveCycleMs: number;
  waveActive: boolean;
  lastTrailMs: number;
  particles: GlitterParticle[];
  lastSpriteW: number;
  lastSpriteH: number;
  lastLiftY: number;
  // Gift Rain action show (Lv 3 Tiểu Lễ Vật!)
  giftRainActive: boolean;
  giftRainElapsed: number;
  giftRainDuration: number;
  giftRainDropTimer: number;
  giftRainBuffed: boolean;
  fallingGifts: FallingGiftBox[];
  fireworks: FireworkBurst[];
}

export function createEggPetFollowerState(x = 0, y = 0): EggPetFollowerState {
  return {
    x,
    y,
    facing: 1,
    trailSign: 1,
    isMoving: false,
    initialized: false,
    bobPhaseMs: 0,
    waveCycleMs: 0,
    waveActive: false,
    lastTrailMs: 0,
    particles: [],
    lastSpriteW: 46,
    lastSpriteH: 46,
    lastLiftY: 0,
    giftRainActive: false,
    giftRainElapsed: 0,
    giftRainDuration: 0,
    giftRainDropTimer: 0,
    giftRainBuffed: false,
    fallingGifts: [],
    fireworks: [],
  };
}

const GIFT_RAIN_PALETTES = [
  { box: '#38BDF8', lid: '#BAE6FD', ribbon: '#FDE047', stroke: '#0C4A6E' },
  { box: '#FB7185', lid: '#FECDD3', ribbon: '#FEF08A', stroke: '#881337' },
  { box: '#A78BFA', lid: '#DDD6FE', ribbon: '#FDE68A', stroke: '#4C1D95' },
  { box: '#34D399', lid: '#A7F3D0', ribbon: '#FFFFFF', stroke: '#065F46' },
  { box: '#FBBF24', lid: '#FEF08A', ribbon: '#FB7185', stroke: '#78350F' },
];

const FIREWORK_PALETTES = [
  ['#FEF08A', '#FDE047', '#38BDF8', '#FFFFFF'],
  ['#FF8FAB', '#FBCFE8', '#FEF08A', '#FFFFFF'],
  ['#C4B5FD', '#7DD3FC', '#86EFAC', '#FEF08A'],
  ['#86EFAC', '#38BDF8', '#FDE047', '#FFFFFF'],
  ['#FBBF24', '#FB7185', '#A78BFA', '#FFFFFF'],
];

export function triggerEggPetGiftRain(
  state: EggPetFollowerState,
  playerX: number,
  playerY: number,
  buffed: boolean
): void {
  if (!state.initialized) {
    state.x = playerX + 58;
    state.y = playerY;
    state.initialized = true;
  }
  state.giftRainActive = true;
  state.giftRainElapsed = 0;
  state.giftRainDuration = buffed ? 6.2 : 5.2;
  state.giftRainDropTimer = 0.08;
  state.giftRainBuffed = buffed;
  state.waveActive = true;
}

const RAINBOW_BLING_COLORS = [
  '#FF8FAB',
  '#FDE047',
  '#86EFAC',
  '#7DD3FC',
  '#D8B4FE',
  '#FFFFFF',
];

const TRAIL_BLING_COLORS = [
  '#E0F2FE',
  '#BAE6FD',
  '#FEF08A',
  '#FBCFE8',
  '#FFFFFF',
];

export function updateEggPetFollower(
  state: EggPetFollowerState,
  dt: number,
  playerX: number,
  playerY: number,
  playerDirX: number,
  playerMoving: boolean,
  level: EggPetLevel,
  buffed: boolean,
  normalPetState: PetFollowerState | null,
  hasNormalPet: boolean,
  snapNow = false
): void {
  // Always pick the OPPOSITE horizontal side from the regular pet so they never collide!
  if (hasNormalPet && normalPetState?.initialized) {
    state.trailSign = normalPetState.trailSign === -1 ? 1 : -1;
  } else if (Math.abs(playerDirX) > 0.2) {
    state.trailSign = playerDirX > 0 ? 1 : -1;
  }

  // Flying levels hover higher and slightly further apart than walking ground pets
  const offsetDistX = level === 0 ? 48 : level === 3 ? 66 : 58;
  const offsetY = level === 0 ? 11 : -4;
  let followTargetX = playerX + state.trailSign * offsetDistX;
  let followTargetY = playerY + offsetY;

  // Extra separation safety so egg pet target never crowds the normal pet
  if (hasNormalPet && normalPetState?.initialized) {
    const pdx = followTargetX - normalPetState.x;
    const pdy = followTargetY - normalPetState.y;
    const pdist = Math.hypot(pdx, pdy);
    const minSep = level >= 3 ? 78 : 66;
    if (pdist < minSep) {
      const pushDir = pdx >= 0 ? 1 : -1;
      followTargetX = normalPetState.x + pushDir * minSep;
      followTargetY = Math.min(followTargetY, normalPetState.y - (level === 0 ? 6 : 18));
    }
  }

  if (!state.initialized || snapNow) {
    state.x = followTargetX;
    state.y = followTargetY;
    state.facing = playerX >= state.x ? 1 : -1;
    state.isMoving = false;
    state.initialized = true;
    state.particles = [];
    return;
  }

  const dx = followTargetX - state.x;
  const dy = followTargetY - state.y;
  const dist = Math.hypot(dx, dy);

  if (dist > 360) {
    state.x = followTargetX;
    state.y = followTargetY;
    state.isMoving = false;
    state.particles = [];
    return;
  }

  const startDist = playerMoving ? 8 : 14;
  const stopDist = 4;
  const shouldMove = state.isMoving ? dist > stopDist : dist > startDist;

  if (state.giftRainActive) {
    state.giftRainElapsed += dt;
    const t = state.giftRainElapsed;
    const dur = state.giftRainDuration;
    if (t >= dur) {
      state.giftRainActive = false;
    } else {
      // Graceful soaring figure-8 flight high above the player!
      const orbitX = Math.sin(t * 2.55) * 118;
      const orbitY = Math.sin(t * 5.1) * 14 - 4;
      const targetX = playerX + orbitX;
      const targetY = playerY + orbitY;
      const prevX = state.x;
      state.x += (targetX - state.x) * Math.min(1, dt * 6.5);
      state.y += (targetY - state.y) * Math.min(1, dt * 5.5);
      const vx = state.x - prevX;
      if (Math.abs(vx) > 0.2) state.facing = vx >= 0 ? 1 : -1;
      state.isMoving = true;
      state.waveActive = true;
      state.lastLiftY = Math.round(92 + Math.sin(t * 4.2) * 14);
      state.bobPhaseMs += dt * 1000;
      state.lastTrailMs += dt * 1000;
      state.waveCycleMs += dt * 1000;

      // Dazzling rainbow sky ribbon wake while flying
      if (state.lastTrailMs >= 32) {
        state.lastTrailMs = 0;
        const cnt = state.giftRainBuffed ? 3 : 2;
        for (let i = 0; i < cnt; i++) {
          state.particles.push({
            x: state.x + (Math.random() - 0.5) * 18,
            y: state.y - state.lastLiftY - 12 + (Math.random() - 0.5) * 16,
            vx: -state.facing * (14 + Math.random() * 18),
            vy: -4 - Math.random() * 14,
            life: 0,
            maxLife: 0.72 + Math.random() * 0.4,
            size: i === 0 ? 4 : 3,
            color: RAINBOW_BLING_COLORS[Math.floor(Math.random() * RAINBOW_BLING_COLORS.length)],
            star: Math.random() > 0.35,
          });
        }
      }

      // Drop cute wrapped mini gift boxes while soaring!
      state.giftRainDropTimer -= dt;
      if (state.giftRainDropTimer <= 0 && t < dur - 0.45) {
        state.giftRainDropTimer = state.giftRainBuffed ? 0.18 : 0.24;
        const dropCount = state.giftRainBuffed ? 2 : 1;
        for (let d = 0; d < dropCount; d++) {
          const pal = GIFT_RAIN_PALETTES[Math.floor(Math.random() * GIFT_RAIN_PALETTES.length)];
          const startX = state.x + (Math.random() - 0.5) * 28;
          const startY = state.y - state.lastLiftY + 6;
          state.fallingGifts.push({
            x: startX,
            y: startY,
            vx: (Math.random() - 0.5) * 44,
            vy: 35 + Math.random() * 35,
            targetGroundY: playerY + (Math.random() * 44 - 16),
            rot: (Math.random() - 0.5) * 0.5,
            rotSpeed: (Math.random() - 0.5) * 6.5,
            size: state.giftRainBuffed ? 18 + Math.random() * 4 : 16 + Math.random() * 3,
            boxColor: pal.box,
            lidColor: pal.lid,
            ribbonColor: pal.ribbon,
            strokeColor: pal.stroke,
          });
        }
      }
    }
  } else {
    if (shouldMove && dist > 0.5) {
      const speed = dist > 150 ? 310 : dist > 80 ? 225 : 168;
      const step = Math.min(dist - stopDist * 0.4, speed * dt);
      const vx = (dx / dist) * step;
      const vy = (dy / dist) * step;
      state.x += vx;
      state.y += vy;
      state.isMoving = true;
      if (Math.abs(vx) > 0.25) {
        state.facing = vx >= 0 ? 1 : -1;
      }
    } else {
      state.isMoving = false;
      if (Math.abs(playerX - state.x) > 10) {
        state.facing = playerX >= state.x ? 1 : -1;
      }
    }

    // Live gentle anti-overlap push between active egg pet and normal pet
    if (hasNormalPet && normalPetState?.initialized) {
      const sx = state.x - normalPetState.x;
      const sy = state.y - normalPetState.y;
      const sd = Math.hypot(sx, sy);
      const liveMinSep = level >= 3 ? 68 : 56;
      if (sd < liveMinSep && sd > 0.01) {
        const push = (liveMinSep - sd) * Math.min(1, dt * 8);
        state.x += (sx / sd) * push;
        state.y += (sy / sd) * push * 0.45;
      }
    }

    state.bobPhaseMs += dt * 1000;
    state.lastTrailMs += dt * 1000;
    state.waveCycleMs += dt * 1000;

    // Periodic Level 3 rainbow glitter fan wave!
    const wavePeriod = buffed ? 2600 : 3400;
    const waveDur = 900;
    const cyclePos = state.waveCycleMs % wavePeriod;
    const wasWaving = state.waveActive;
    state.waveActive = level === 3 && cyclePos < waveDur;

    const baseLift = level === 0 ? 0 : level === 1 ? 26 : level === 2 ? 32 : 38;
    const bob =
      level === 0
        ? state.isMoving
          ? Math.abs(Math.sin(state.bobPhaseMs * 0.012)) * 5
          : Math.abs(Math.sin(state.bobPhaseMs * 0.004)) * 1.5
        : Math.sin(state.bobPhaseMs * 0.0052) * 4.5;
    state.lastLiftY = Math.round(baseLift + bob);

    // Lv 2+ continuous glittering sparkle smoke trail ("vệt khói kim tuyến")
    if (level >= 2) {
      const trailInterval = state.isMoving ? 45 : buffed ? 110 : 190;
      if (state.lastTrailMs >= trailInterval) {
        state.lastTrailMs = 0;
        const count = buffed && state.isMoving ? 2 : 1;
        for (let i = 0; i < count; i++) {
          state.particles.push({
            x: state.x - state.facing * (10 + Math.random() * 8) + (Math.random() - 0.5) * 14,
            y: state.y - state.lastLiftY - 12 + (Math.random() - 0.5) * 14,
            vx: -state.facing * (10 + Math.random() * 14) + (Math.random() - 0.5) * 12,
            vy: -6 - Math.random() * 14,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.45,
            size: Math.random() > 0.45 ? 3 : 2,
            color: TRAIL_BLING_COLORS[Math.floor(Math.random() * TRAIL_BLING_COLORS.length)],
            star: Math.random() > 0.55,
          });
        }
      }
    }

    // Lv 3 burst of fan-shaped rainbow glitter dots when waving hand out of the gift box!
    if (level === 3 && state.waveActive && !wasWaving) {
      const originX = state.x + state.facing * 8;
      const originY = state.y - state.lastLiftY - 24;
      const burstCount = buffed ? 26 : 18;
      for (let i = 0; i < burstCount; i++) {
        const spread = -Math.PI * 0.88 + (i / (burstCount - 1)) * Math.PI * 0.76;
        const speed = 34 + Math.random() * (buffed ? 48 : 34);
        state.particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(spread) * speed * (state.facing > 0 ? 1 : 0.9),
          vy: Math.sin(spread) * speed - 8,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.45,
          size: i % 3 === 0 ? 4 : 3,
          color: RAINBOW_BLING_COLORS[i % RAINBOW_BLING_COLORS.length],
          star: i % 2 === 0,
        });
      }
    }
  }

  // Step falling gift boxes & trigger blooming FIREWORKS on ground impact!
  const remainingGifts: FallingGiftBox[] = [];
  for (const g of state.fallingGifts) {
    g.vy += 265 * dt;
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    g.rot += g.rotSpeed * dt;
    if (g.y >= g.targetGroundY) {
      // Explode into vibrant blooming firework burst!
      const pal = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const sparkCount = state.giftRainBuffed ? 22 : 16;
      const sparks: FireworkSpark[] = [];
      for (let si = 0; si < sparkCount; si++) {
        const ang = (si / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const spd = 48 + Math.random() * (state.giftRainBuffed ? 98 : 76);
        sparks.push({
          x: g.x,
          y: g.targetGroundY - 6,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 52,
          life: 0,
          maxLife: 0.58 + Math.random() * 0.42,
          size: si % 3 === 0 ? 5.2 : 3.2,
          color: pal[si % pal.length],
          star: si % 2 === 0,
        });
      }
      state.fireworks.push({
        x: g.x,
        y: g.targetGroundY - 6,
        life: 0,
        maxLife: 0.72,
        maxRadius: state.giftRainBuffed ? 58 : 46,
        ringColor: pal[0],
        coreColor: '#FFFFFF',
        sparks,
      });
    } else {
      remainingGifts.push(g);
    }
  }
  state.fallingGifts = remainingGifts.length > 26 ? remainingGifts.slice(-26) : remainingGifts;

  // Step active firework explosions
  const remainingFw: FireworkBurst[] = [];
  for (const fw of state.fireworks) {
    fw.life += dt;
    let aliveSparks = false;
    for (const sp of fw.sparks) {
      sp.life += dt;
      if (sp.life < sp.maxLife) {
        aliveSparks = true;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= Math.pow(0.28, dt);
        sp.vy += 120 * dt;
      }
    }
    if (fw.life < fw.maxLife || aliveSparks) {
      remainingFw.push(fw);
    }
  }
  state.fireworks = remainingFw.length > 14 ? remainingFw.slice(-14) : remainingFw;

  // Step & cap glitter particles for zero-lag performance
  const nextParticles: GlitterParticle[] = [];
  for (const p of state.particles) {
    p.life += dt;
    if (p.life < p.maxLife) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 12 * dt; // soft sparkle drift
      nextParticles.push(p);
    }
  }
  state.particles = nextParticles.length > 68 ? nextParticles.slice(-68) : nextParticles;
}

// --- Offscreen TRUE Pixel Full HD Chibi Anime Sprites for Egg Pets ---
const eggSpriteCache = new Map<string, HTMLCanvasElement>();
const eggThumbCache = new Map<string, string>();

// Helper: crisp rounded polygon/ellipse anime outline using tinted dark indigo (never ugly black squares!)
function strokeAndFillShape(
  ctx: CanvasRenderingContext2D,
  drawPath: () => void,
  fill: string | CanvasGradient,
  strokeColor = '#1E294D',
  lineWidth = 3.5
) {
  ctx.beginPath();
  drawPath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = strokeColor;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  color: string,
  coreColor = '#FFFFFF'
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(1.2, rInner * 0.65), 0, Math.PI * 2);
  ctx.fillStyle = coreColor;
  ctx.fill();
}

function drawAnimeEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  irisTop: string,
  irisBot: string
) {
  // Soft white sclera base
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Deep jewel iris gradient
  const grad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
  grad.addColorStop(0, '#0F1B3D');
  grad.addColorStop(0.45, irisTop);
  grad.addColorStop(1, irisBot);
  ctx.beginPath();
  ctx.ellipse(cx, cy + ry * 0.05, rx * 0.86, ry * 0.88, 0, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Pupil depth
  ctx.beginPath();
  ctx.ellipse(cx, cy - ry * 0.02, rx * 0.44, ry * 0.48, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0B132B';
  ctx.fill();

  // Upper crisp eyelash arc
  ctx.beginPath();
  ctx.ellipse(cx, cy - ry * 0.14, rx * 1.05, ry * 0.88, 0, Math.PI * 1.06, Math.PI * 1.94);
  ctx.strokeStyle = '#141D38';
  ctx.lineWidth = Math.max(2.2, rx * 0.36);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Sparkling dual catchlights + bottom jewel crescent
  ctx.beginPath();
  ctx.ellipse(cx - rx * 0.32, cy - ry * 0.34, rx * 0.32, ry * 0.28, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + rx * 0.32, cy + ry * 0.26, Math.max(1.2, rx * 0.18), 0, Math.PI * 2);
  ctx.fillStyle = '#E0F2FE';
  ctx.fill();
}

function drawHdEggCanvas(id: EggPetId): HTMLCanvasElement {
  const S = 114; // 3x crisp HD art -> displayed ~38x42 in world!
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const cx = S / 2;
  const cy = S / 2 + 8;

  const eggPath = () => {
    ctx.moveTo(cx, cy - 42);
    ctx.bezierCurveTo(cx + 26, cy - 42, cx + 36, cy - 4, cx + 34, cy + 16);
    ctx.bezierCurveTo(cx + 32, cy + 36, cx + 18, cy + 44, cx, cy + 44);
    ctx.bezierCurveTo(cx - 18, cy + 44, cx - 32, cy + 36, cx - 34, cy + 16);
    ctx.bezierCurveTo(cx - 36, cy - 4, cx - 26, cy - 42, cx, cy - 42);
    ctx.closePath();
  };

  // Base porcelain gradient
  const grad = ctx.createRadialGradient(cx - 12, cy - 16, 4, cx, cy + 6, 48);
  if (id === 'tieu_le_vat') {
    grad.addColorStop(0, '#E0F7FF');
    grad.addColorStop(0.45, '#38BDF8');
    grad.addColorStop(0.85, '#0284C7');
    grad.addColorStop(1, '#0C4A6E');
  } else if (id === 'tieu_tho') {
    grad.addColorStop(0, '#FFF1F7');
    grad.addColorStop(0.5, '#F9A8D4');
    grad.addColorStop(1, '#DB2777');
  } else {
    grad.addColorStop(0, '#F5F3FF');
    grad.addColorStop(0.45, '#A78BFA');
    grad.addColorStop(1, '#5B21B6');
  }

  ctx.save();
  ctx.beginPath();
  eggPath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.clip();

  if (id === 'tieu_le_vat') {
    // Crisp curved porcelain white diagonal candy stripes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      const oy = cy + i * 21;
      ctx.moveTo(cx - 48, oy - 10);
      ctx.quadraticCurveTo(cx, oy - 24, cx + 48, oy + 4);
      ctx.lineTo(cx + 48, oy + 14);
      ctx.quadraticCurveTo(cx, oy - 14, cx - 48, oy);
      ctx.closePath();
      ctx.fill();
    }
    // Delicate sky-gold satin shadow glaze across right/bottom curve
    const sh = ctx.createLinearGradient(cx - 20, cy - 20, cx + 32, cy + 40);
    sh.addColorStop(0, 'rgba(255,255,255,0.22)');
    sh.addColorStop(0.55, 'rgba(2,132,199,0)');
    sh.addColorStop(1, 'rgba(12,74,110,0.34)');
    ctx.fillStyle = sh;
    ctx.fillRect(0, 0, S, S);
    // Satin golden ribbon belt wrapped around waist with filigree pearl trim
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(cx - 42, cy + 2);
    ctx.quadraticCurveTo(cx, cy + 16, cx + 42, cy + 2);
    ctx.lineTo(cx + 42, cy + 13);
    ctx.quadraticCurveTo(cx, cy + 27, cx - 42, cy + 13);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Tiny pearl studs shimmering along golden ribbon waist
    ctx.fillStyle = '#FEF9C3';
    for (const px of [-24, -12, 0, 12, 24]) {
      ctx.beginPath();
      ctx.arc(cx + px, cy + 12 + (1 - Math.abs(px) / 36) * 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'tieu_tho') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(cx - 40, cy - 4, 80, 10);
    ctx.fillRect(cx - 40, cy + 14, 80, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx - 8, cy + 2, 4, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy + 2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Glowing diamond facets
    ctx.fillStyle = 'rgba(224,242,254,0.42)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 36);
    ctx.lineTo(cx + 22, cy - 4);
    ctx.lineTo(cx, cy + 28);
    ctx.lineTo(cx - 22, cy - 4);
    ctx.closePath();
    ctx.fill();
    drawFourPointStar(ctx, cx, cy - 4, 14, 5, '#E0F2FE');
  }

  // Soft glossy highlight pill + bottom bounce rim light
  ctx.beginPath();
  ctx.ellipse(cx - 15, cy - 17, 7.5, 14, 0.35, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy + 28, 22, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Crisp colored outer contour
  ctx.beginPath();
  eggPath();
  ctx.strokeStyle = id === 'tieu_le_vat' ? '#0C3B5E' : id === 'tieu_tho' ? '#831843' : '#3B0764';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Species crown accent
  if (id === 'tieu_le_vat') {
    // Twin dangling golden ribbon tails & star charms
    for (const dir of [-1, 1]) {
      strokeAndFillShape(
        ctx,
        () => {
          ctx.moveTo(cx + dir * 2, cy - 34);
          ctx.quadraticCurveTo(cx + dir * 16, cy - 26, cx + dir * 20, cy - 14);
          ctx.lineTo(cx + dir * 13, cy - 18);
          ctx.lineTo(cx + dir * 11, cy - 12);
          ctx.closePath();
        },
        '#F59E0B',
        '#92400E',
        2.3
      );
    }
    // Plump double-layered golden satin bow atop crown
    const bowY = cy - 36;
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(cx, bowY);
        ctx.bezierCurveTo(cx - 11, bowY - 16, cx - 28, bowY - 11, cx - 21, bowY + 4);
        ctx.bezierCurveTo(cx - 15, bowY + 13, cx - 4, bowY + 6, cx, bowY + 2);
      },
      '#FEF08A',
      '#92400E',
      3
    );
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(cx, bowY);
        ctx.bezierCurveTo(cx + 11, bowY - 16, cx + 28, bowY - 11, cx + 21, bowY + 4);
        ctx.bezierCurveTo(cx + 15, bowY + 13, cx + 4, bowY + 6, cx, bowY + 2);
      },
      '#FACC15',
      '#92400E',
      3
    );
    strokeAndFillShape(ctx, () => ctx.arc(cx, bowY + 1, 6.2, 0, Math.PI * 2), '#38BDF8', '#92400E', 2.6);
    drawFourPointStar(ctx, cx, cy + 16, 8.5, 3, '#FEF08A');
    drawFourPointStar(ctx, cx + 27, cy - 27, 7.5, 2.4, '#FEF08A');
    drawFourPointStar(ctx, cx - 28, cy - 16, 5.5, 1.8, '#E0F2FE');
  } else if (id === 'tieu_tho') {
    for (const dir of [-1, 1]) {
      strokeAndFillShape(
        ctx,
        () => ctx.ellipse(cx + dir * 13, cy - 42, 7, 15, dir * 0.25, 0, Math.PI * 2),
        '#FCE7F3',
        '#831843',
        3
      );
      ctx.beginPath();
      ctx.ellipse(cx + dir * 13, cy - 42, 3.2, 9, dir * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#F472B6';
      ctx.fill();
    }
  } else {
    drawFourPointStar(ctx, cx, cy - 42, 12, 4, '#38BDF8');
    drawFourPointStar(ctx, cx + 24, cy - 28, 7, 2.2, '#E0F2FE');
  }

  return c;
}

// --- Lush 3/4 Perspective Satin Gift Box (Shared by Lv1, Lv2, Lv3, Buffed!) ---
function drawSatinGiftBox3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  bw: number,
  bh: number,
  buffed: boolean,
  lidOpen: boolean,
  withCuteFace: boolean
) {
  const hw = bw / 2;
  const hh = bh / 2;
  const out = buffed ? '#451A03' : '#163554';

  const bodyGrad = ctx.createLinearGradient(cx - hw, cy - hh, cx + hw, cy + hh);
  if (buffed) {
    bodyGrad.addColorStop(0, '#3B82F6');
    bodyGrad.addColorStop(0.55, '#1D4ED8');
    bodyGrad.addColorStop(1, '#1E3A8A');
  } else {
    bodyGrad.addColorStop(0, '#7DD3FC');
    bodyGrad.addColorStop(0.55, '#0EA5E9');
    bodyGrad.addColorStop(1, '#0369A1');
  }

  const ribGrad = ctx.createLinearGradient(cx - 8, cy - hh, cx + 8, cy + hh);
  if (buffed) {
    ribGrad.addColorStop(0, '#FEF9C3');
    ribGrad.addColorStop(0.5, '#FACC15');
    ribGrad.addColorStop(1, '#D97706');
  } else {
    ribGrad.addColorStop(0, '#FFFFFF');
    ribGrad.addColorStop(0.55, '#F8FAFC');
    ribGrad.addColorStop(1, '#CBD5E1');
  }

  // Main box body with soft rounded corners
  strokeAndFillShape(
    ctx,
    () => {
      ctx.roundRect(cx - hw, cy - hh + 4, bw, bh - 4, 8);
    },
    bodyGrad,
    out,
    3.4
  );

  // Subtle glossy diagonal sheen inside front face
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx - hw + 2, cy - hh + 6, bw - 4, bh - 8, 6);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy - hh);
  ctx.lineTo(cx - hw + bw * 0.42, cy - hh);
  ctx.lineTo(cx - hw + bw * 0.14, cy + hh);
  ctx.lineTo(cx - hw - 10, cy + hh);
  ctx.closePath();
  ctx.fill();
  // Deeper shaded right bevel for crisp 3D volume
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.fillRect(cx + hw - bw * 0.24, cy - hh, bw * 0.28, bh);

  // Vertical & Horizontal satin ribbons
  const rw = Math.max(8, Math.round(bw * 0.19));
  ctx.fillStyle = ribGrad;
  ctx.fillRect(cx - rw / 2, cy - hh, rw, bh + 4);
  if (!withCuteFace) {
    ctx.fillRect(cx - hw, cy - 3, bw, Math.max(7, Math.round(bh * 0.18)));
  }
  ctx.restore();

  // Golden corner ornaments & diamond clasp when Buffed!
  if (buffed) {
    for (const dx of [-hw + 6, hw - 6]) {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(cx + dx, cy + hh - 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Radiant light burst pouring OUT of slightly lifted lid on Level 3!
  if (lidOpen) {
    const glow = ctx.createRadialGradient(cx, cy - hh + 6, 2, cx, cy - hh - 8, bw * 0.85);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    glow.addColorStop(0.35, buffed ? 'rgba(254, 240, 138, 0.85)' : 'rgba(253, 224, 71, 0.65)');
    glow.addColorStop(0.68, 'rgba(196, 181, 253, 0.35)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(cx - hw + 2, cy - hh + 8);
    ctx.lineTo(cx - hw - 18, cy - hh - 32);
    ctx.lineTo(cx + hw + 18, cy - hh - 32);
    ctx.lineTo(cx + hw - 2, cy - hh + 8);
    ctx.closePath();
    ctx.fill();
  }

  // Lid (slightly tilted open if lidOpen === true!)
  ctx.save();
  if (lidOpen) {
    ctx.translate(cx - hw, cy - hh + 4);
    ctx.rotate(-0.34);
    ctx.translate(-(cx - hw), -(cy - hh + 4));
  }
  const lidY = cy - hh - 3;
  const lidH = Math.max(12, Math.round(bh * 0.25));
  strokeAndFillShape(
    ctx,
    () => {
      ctx.roundRect(cx - hw - 4, lidY, bw + 8, lidH, 6);
    },
    buffed ? '#60A5FA' : '#BAE6FD',
    out,
    3.2
  );
  // Lid ribbon stripe
  ctx.fillStyle = ribGrad;
  ctx.fillRect(cx - Math.max(4, Math.round(bw * 0.1)), lidY + 1.5, Math.max(8, Math.round(bw * 0.2)), lidH - 3);

  // Plump layered 3D satin bow loops atop lid
  const bowY = lidY - 2;
  const bowW = Math.round(bw * 0.38);
  const bowH = Math.round(bh * 0.28);
  // Ribbon trailing tails
  for (const dir of [-1, 1]) {
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(cx + dir * 2, bowY + 2);
        ctx.quadraticCurveTo(cx + dir * (bowW * 0.72), bowY + 6, cx + dir * (bowW * 0.85), bowY + 16);
        ctx.lineTo(cx + dir * (bowW * 0.56), bowY + 14);
        ctx.lineTo(cx + dir * (bowW * 0.45), bowY + 18);
        ctx.quadraticCurveTo(cx + dir * (bowW * 0.3), bowY + 8, cx + dir * 1, bowY + 4);
        ctx.closePath();
      },
      buffed ? '#F59E0B' : '#E2E8F0',
      out,
      2.3
    );
  }
  // Left & right plump bow loops
  for (const dir of [-1, 1]) {
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(cx, bowY);
        ctx.bezierCurveTo(
          cx + dir * (bowW * 0.45),
          bowY - bowH * 1.15,
          cx + dir * (bowW * 1.05),
          bowY - bowH * 0.55,
          cx + dir * (bowW * 0.85),
          bowY + bowH * 0.28
        );
        ctx.bezierCurveTo(
          cx + dir * (bowW * 0.55),
          bowY + bowH * 0.58,
          cx + dir * 3,
          bowY + 4,
          cx,
          bowY + 2
        );
      },
      ribGrad,
      out,
      2.8
    );
  }
  // Center jewel/knot
  strokeAndFillShape(
    ctx,
    () => ctx.roundRect(cx - 6.5, bowY - 4.5, 13, 10, 4),
    buffed ? '#38BDF8' : '#FDE047',
    out,
    2.6
  );
  ctx.restore();

  // Adorable kawaii chibi face for Lv 1 Flying Gift Box!
  if (withCuteFace) {
    drawAnimeEye(ctx, cx - bw * 0.22, cy + 5, 6.2, 7.6, '#0284C7', '#7DD3FC');
    drawAnimeEye(ctx, cx + bw * 0.22, cy + 5, 6.2, 7.6, '#0284C7', '#7DD3FC');
    // Rosy gradient cheeks
    for (const dir of [-1, 1]) {
      const ch = ctx.createRadialGradient(
        cx + dir * bw * 0.34,
        cy + 14,
        1,
        cx + dir * bw * 0.34,
        cy + 14,
        8
      );
      ch.addColorStop(0, 'rgba(251, 113, 133, 0.72)');
      ch.addColorStop(1, 'rgba(251, 113, 133, 0)');
      ctx.fillStyle = ch;
      ctx.beginPath();
      ctx.arc(cx + dir * bw * 0.34, cy + 14, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sweet tiny cat-smile ω
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy + 13);
    ctx.quadraticCurveTo(cx - 2.5, cy + 17, cx, cy + 13.5);
    ctx.quadraticCurveTo(cx + 2.5, cy + 17, cx + 5, cy + 13);
    ctx.strokeStyle = '#1E294D';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Jewel star clasp on buffed Lv 3 box center
  if (buffed && !withCuteFace) {
    drawFourPointStar(ctx, cx, cy + 3, 9, 3.2, '#FEF08A', '#FFFFFF');
  }
}

function drawCurvedAngelWing(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  dir: 1 | -1,
  scale: number,
  wingUp: boolean
) {
  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.scale(dir, 1);
  ctx.rotate(wingUp ? -0.26 : 0.16);
  const g = ctx.createLinearGradient(0, -18 * scale, 26 * scale, 10 * scale);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.65, '#E0F2FE');
  g.addColorStop(1, '#7DD3FC');
  strokeAndFillShape(
    ctx,
    () => {
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(10 * scale, -20 * scale, 28 * scale, -18 * scale, 26 * scale, -2 * scale);
      ctx.quadraticCurveTo(22 * scale, 6 * scale, 15 * scale, 3 * scale);
      ctx.quadraticCurveTo(18 * scale, 11 * scale, 9 * scale, 9 * scale);
      ctx.quadraticCurveTo(10 * scale, 16 * scale, 1 * scale, 10 * scale);
      ctx.closePath();
    },
    g,
    '#1D4E89',
    2.6
  );
  ctx.restore();
}

function drawIridescentFairyWings(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  level: 2 | 3,
  wingUp: boolean,
  buffed: boolean
) {
  const sc = level === 2 ? 1.0 : buffed ? 1.48 : 1.32;
  const strokeCol = buffed ? '#D97706' : level === 3 ? '#6D28D9' : '#0284C7';
  const tilt = wingUp ? -0.22 : 0.14;

  for (const dir of [-1, 1] as const) {
    ctx.save();
    ctx.translate(cx + dir * (10 * sc), cy);
    ctx.scale(dir, 1);
    ctx.rotate(tilt);

    // Lower teardrop fairy wing petal
    const lowGrad = ctx.createRadialGradient(12 * sc, 10 * sc, 2, 18 * sc, 18 * sc, 28 * sc);
    if (buffed) {
      lowGrad.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
      lowGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.85)');
      lowGrad.addColorStop(1, 'rgba(244, 114, 182, 0.72)');
    } else if (level === 3) {
      lowGrad.addColorStop(0, 'rgba(224, 242, 254, 0.9)');
      lowGrad.addColorStop(0.55, 'rgba(165, 243, 252, 0.78)');
      lowGrad.addColorStop(1, 'rgba(216, 180, 254, 0.78)');
    } else {
      lowGrad.addColorStop(0, 'rgba(255,255,255,0.92)');
      lowGrad.addColorStop(1, 'rgba(125,211,252,0.72)');
    }
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(0, 2 * sc);
        ctx.bezierCurveTo(18 * sc, 0, 34 * sc, 14 * sc, 26 * sc, 28 * sc);
        ctx.bezierCurveTo(18 * sc, 36 * sc, 4 * sc, 26 * sc, 0, 12 * sc);
        ctx.closePath();
      },
      lowGrad,
      strokeCol,
      buffed ? 2.8 : 2.3
    );

    // Upper sweeping grand butterfly-sylph wing
    const upGrad = ctx.createLinearGradient(0, -34 * sc, 46 * sc, 6 * sc);
    if (buffed) {
      upGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
      upGrad.addColorStop(0.35, 'rgba(254,240,138,0.88)');
      upGrad.addColorStop(0.68, 'rgba(125,211,252,0.88)');
      upGrad.addColorStop(1, 'rgba(249,168,212,0.85)');
    } else if (level === 3) {
      upGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
      upGrad.addColorStop(0.45, 'rgba(125,211,252,0.88)');
      upGrad.addColorStop(0.75, 'rgba(167,243,208,0.78)');
      upGrad.addColorStop(1, 'rgba(244,114,182,0.78)');
    } else {
      upGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
      upGrad.addColorStop(0.6, 'rgba(186,230,253,0.88)');
      upGrad.addColorStop(1, 'rgba(56,189,248,0.75)');
    }
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(14 * sc, -26 * sc, 44 * sc, -38 * sc, 48 * sc, -14 * sc);
        ctx.bezierCurveTo(50 * sc, 2 * sc, 26 * sc, 10 * sc, 2 * sc, 8 * sc);
        ctx.closePath();
      },
      upGrad,
      strokeCol,
      buffed ? 3.1 : 2.5
    );

    // Delicate glowing stained-glass veins inside upper wing
    ctx.strokeStyle = buffed ? 'rgba(254, 240, 138, 0.92)' : 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = buffed ? 2.0 : 1.5;
    ctx.beginPath();
    ctx.moveTo(2 * sc, 0);
    ctx.quadraticCurveTo(22 * sc, -16 * sc, 40 * sc, -14 * sc);
    ctx.moveTo(8 * sc, -4 * sc);
    ctx.quadraticCurveTo(20 * sc, -4 * sc, 34 * sc, -2 * sc);
    ctx.stroke();

    // Sparkling pearl dot accents along wing tips (Lv 3 & Buffed!)
    if (level === 3) {
      drawFourPointStar(ctx, 37 * sc, -14 * sc, buffed ? 6.5 : 4.5, 1.8, '#FFFFFF');
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(27 * sc, -20 * sc, 2.4 * sc, 0, Math.PI * 2);
      ctx.arc(19 * sc, 18 * sc, 2.1 * sc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function buildGiftBoxLv1Sprite(frame: 0 | 1): HTMLCanvasElement {
  const S = 114; // 3x HD bake -> crisp ~60x60 world sprite!
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const cx = S / 2;
  const cy = S / 2 + 8;

  // Lush pastel halo glow behind box spirit
  const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 56);
  aura.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
  aura.addColorStop(0.6, 'rgba(125, 211, 252, 0.3)');
  aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();

  // Back secondary feathered angel wing layer for luxury 3D fullness
  drawCurvedAngelWing(ctx, cx - 22, cy + 5, -1, 0.92, frame === 1);
  drawCurvedAngelWing(ctx, cx + 22, cy + 5, 1, 0.92, frame === 1);
  // Front grand feathered angel wings
  drawCurvedAngelWing(ctx, cx - 25, cy - 3, -1, 1.24, frame === 0);
  drawCurvedAngelWing(ctx, cx + 25, cy - 3, 1, 1.24, frame === 0);

  // Subtle floating mini golden halo hovering above bow crown
  ctx.save();
  ctx.strokeStyle = '#FEF08A';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy - 42, 16, 4.8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();

  drawSatinGiftBox3D(ctx, cx, cy + 4, 62, 54, false, false, true);

  // Gold filigree corner brackets on Lv 1 box for deluxe polish
  ctx.strokeStyle = '#FEF08A';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * 22, cy + 29);
    ctx.lineTo(cx + sx * 29, cy + 29);
    ctx.lineTo(cx + sx * 29, cy + 22);
    ctx.stroke();
  }

  drawFourPointStar(ctx, frame === 0 ? cx - 39 : cx + 39, cy - 32, 8.5, 2.8, '#FEF08A');
  drawFourPointStar(ctx, frame === 0 ? cx + 41 : cx - 41, cy - 12, 6, 2, '#FFFFFF');
  return c;
}

function buildFairyBoySprite(
  level: 2 | 3,
  buffed: boolean,
  wingUp: boolean,
  waving: boolean
): HTMLCanvasElement {
  // Dramatic size & craftsmanship progression:
  // Lv 2: 168x168 HD -> drawn ~56x56 in world
  // Lv 3: 222x222 HD -> drawn ~74x74 in world (distinct royal prince!)
  // Lv 3 Buffed: 240x240 HD -> drawn ~80x80 in world (radiant celestial angel!)
  const S = level === 2 ? 168 : buffed ? 240 : 222;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  const cx = S / 2;
  const sc = level === 2 ? 1.0 : buffed ? 1.28 : 1.18;
  const headY = level === 2 ? 58 : buffed ? 82 : 76;
  const bodyY = headY + Math.round(33 * sc);
  const out = '#1D2746';

  // 1. Soft radiant halo aura behind Level 3 / Buffed fairy!
  if (level === 3) {
    const aura = ctx.createRadialGradient(cx, bodyY, 10, cx, bodyY, S * 0.48);
    aura.addColorStop(0, buffed ? 'rgba(254, 240, 138, 0.55)' : 'rgba(186, 230, 253, 0.45)');
    aura.addColorStop(0.55, buffed ? 'rgba(125, 211, 252, 0.25)' : 'rgba(216, 180, 254, 0.18)');
    aura.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, bodyY, S * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Flowing Prince Cape / Celestial Sash billowing behind Lv 3 fairy!
  if (level === 3) {
    const capeGrad = ctx.createLinearGradient(cx - 42 * sc, bodyY, cx + 48 * sc, bodyY + 62 * sc);
    if (buffed) {
      capeGrad.addColorStop(0, '#1E3A8A');
      capeGrad.addColorStop(0.55, '#2563EB');
      capeGrad.addColorStop(1, '#7C3AED');
    } else {
      capeGrad.addColorStop(0, '#0EA5E9');
      capeGrad.addColorStop(0.6, '#38BDF8');
      capeGrad.addColorStop(1, '#818CF8');
    }
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(cx - 18 * sc, bodyY - 2 * sc);
        ctx.bezierCurveTo(cx - 44 * sc, bodyY + 14 * sc, cx - 50 * sc, bodyY + 42 * sc, cx - 32 * sc, bodyY + 56 * sc);
        ctx.quadraticCurveTo(cx - 8 * sc, bodyY + 46 * sc, cx + 10 * sc, bodyY + 54 * sc);
        ctx.quadraticCurveTo(cx + 34 * sc, bodyY + 58 * sc, cx + 40 * sc, bodyY + 34 * sc);
        ctx.bezierCurveTo(cx + 36 * sc, bodyY + 14 * sc, cx + 24 * sc, bodyY + 2 * sc, cx + 16 * sc, bodyY - 2 * sc);
        ctx.closePath();
      },
      capeGrad,
      buffed ? '#D97706' : '#1E3A8A',
      buffed ? 3.2 : 2.6
    );
    // Sparkling stars embroidered on royal cape hem
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(cx - 24 * sc, bodyY + 40 * sc, 2.5 * sc, 0, Math.PI * 2);
    ctx.arc(cx + 22 * sc, bodyY + 38 * sc, 2.2 * sc, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Fluttering Iridescent Fairy Wings
  drawIridescentFairyWings(ctx, cx, bodyY + 4 * sc, level, wingUp, buffed);

  // 4. Floating Golden Double-Halo Crown for Buffed Level 3!
  if (buffed) {
    ctx.save();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(cx, headY - 40 * sc, 30 * sc, 9 * sc, -0.05, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawFourPointStar(ctx, cx, headY - 49 * sc, 10, 3.2, '#FEF08A');
    drawFourPointStar(ctx, cx - 32 * sc, headY - 37 * sc, 6.5, 2, '#7DD3FC');
    drawFourPointStar(ctx, cx + 32 * sc, headY - 38 * sc, 6.5, 2, '#F9A8D4');
    ctx.restore();
  }

  // 5. Cute floating tucked legs & royal cuffed boots
  for (const dir of [-1, 1] as const) {
    const lx = cx + dir * (10 * sc);
    const ly = bodyY + 30 * sc;
    strokeAndFillShape(
      ctx,
      () => ctx.ellipse(lx, ly + 8 * sc, 7 * sc, 10 * sc, dir * 0.25, 0, Math.PI * 2),
      buffed ? '#1E3A8A' : '#0284C7',
      out,
      2.8
    );
    // White fur cuff
    ctx.beginPath();
    ctx.ellipse(lx, ly + 1 * sc, 6.5 * sc, 3.6 * sc, dir * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  }

  // 6. Chibi Male Fairy Tunic / Royal Prince Waistcoat
  strokeAndFillShape(
    ctx,
    () => {
      ctx.moveTo(cx - 17 * sc, bodyY);
      ctx.quadraticCurveTo(cx, bodyY - 5 * sc, cx + 17 * sc, bodyY);
      ctx.bezierCurveTo(cx + 21 * sc, bodyY + 14 * sc, cx + 22 * sc, bodyY + 26 * sc, cx + 15 * sc, bodyY + 32 * sc);
      ctx.quadraticCurveTo(cx, bodyY + 36 * sc, cx - 15 * sc, bodyY + 32 * sc);
      ctx.bezierCurveTo(cx - 22 * sc, bodyY + 26 * sc, cx - 21 * sc, bodyY + 14 * sc, cx - 17 * sc, bodyY);
      ctx.closePath();
    },
    level === 3 ? (buffed ? '#FEF3C7' : '#EFF6FF') : '#FFFFFF',
    out,
    3.0
  );
  // Blue-gold collar scarf & brooch
  strokeAndFillShape(
    ctx,
    () => {
      ctx.moveTo(cx - 14 * sc, bodyY + 2 * sc);
      ctx.quadraticCurveTo(cx, bodyY + 13 * sc, cx + 14 * sc, bodyY + 2 * sc);
      ctx.quadraticCurveTo(cx, bodyY - 4 * sc, cx - 14 * sc, bodyY + 2 * sc);
    },
    buffed ? '#2563EB' : '#0EA5E9',
    out,
    2.4
  );
  drawFourPointStar(ctx, cx, bodyY + 7 * sc, 5.5 * sc, 2.2 * sc, '#FACC15');

  // 7. Back Hair Volume (soft layered silky anime hair!)
  const hairGrad = ctx.createLinearGradient(cx, headY - 36 * sc, cx, headY + 28 * sc);
  if (buffed) {
    hairGrad.addColorStop(0, '#93C5FD');
    hairGrad.addColorStop(0.45, '#2563EB');
    hairGrad.addColorStop(1, '#1E3A8A');
  } else if (level === 3) {
    hairGrad.addColorStop(0, '#BAE6FD');
    hairGrad.addColorStop(0.45, '#0284C7');
    hairGrad.addColorStop(1, '#312E81');
  } else {
    hairGrad.addColorStop(0, '#7DD3FC');
    hairGrad.addColorStop(0.55, '#0284C7');
    hairGrad.addColorStop(1, '#0C4A6E');
  }
  strokeAndFillShape(
    ctx,
    () => {
      ctx.moveTo(cx - 28 * sc, headY + 4 * sc);
      ctx.bezierCurveTo(cx - 34 * sc, headY - 30 * sc, cx - 14 * sc, headY - 38 * sc, cx, headY - 36 * sc);
      ctx.bezierCurveTo(cx + 18 * sc, headY - 38 * sc, cx + 34 * sc, headY - 26 * sc, cx + 30 * sc, headY + 6 * sc);
      // Flowing windswept side tufts
      ctx.quadraticCurveTo(cx + 36 * sc, headY + 18 * sc, cx + 24 * sc, headY + 26 * sc);
      ctx.quadraticCurveTo(cx, headY + 28 * sc, cx - 24 * sc, headY + 26 * sc);
      ctx.quadraticCurveTo(cx - 34 * sc, headY + 18 * sc, cx - 28 * sc, headY + 4 * sc);
      ctx.closePath();
    },
    hairGrad,
    out,
    3.4
  );

  // Pointed cute fairy elf ears peeking from silky hair!
  for (const dir of [-1, 1] as const) {
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(cx + dir * 19 * sc, headY + 4 * sc);
        ctx.quadraticCurveTo(cx + dir * 32 * sc, headY - 2 * sc, cx + dir * 35 * sc, headY - 8 * sc);
        ctx.quadraticCurveTo(cx + dir * 31 * sc, headY + 8 * sc, cx + dir * 20 * sc, headY + 13 * sc);
        ctx.closePath();
      },
      '#FFE0C4',
      '#5C3D2E',
      2.2
    );
  }

  // 8. Soft Rounded Anime Face (warm peachy skin gradient!)
  const skinGrad = ctx.createRadialGradient(cx - 6 * sc, headY + 4 * sc, 4, cx, headY + 10 * sc, 28 * sc);
  skinGrad.addColorStop(0, '#FFF2E6');
  skinGrad.addColorStop(0.7, '#FFE0C4');
  skinGrad.addColorStop(1, '#F6C2A3');
  strokeAndFillShape(
    ctx,
    () => {
      ctx.moveTo(cx - 22 * sc, headY + 2 * sc);
      ctx.bezierCurveTo(cx - 23 * sc, headY - 18 * sc, cx + 23 * sc, headY - 18 * sc, cx + 22 * sc, headY + 2 * sc);
      ctx.bezierCurveTo(cx + 22 * sc, headY + 20 * sc, cx + 10 * sc, headY + 26 * sc, cx, headY + 26 * sc);
      ctx.bezierCurveTo(cx - 10 * sc, headY + 26 * sc, cx - 22 * sc, headY + 20 * sc, cx - 22 * sc, headY + 2 * sc);
      ctx.closePath();
    },
    skinGrad,
    '#5C3D2E',
    2.6
  );

  // Rosy blush & Sparkling Sapphire Anime Eyes!
  for (const dir of [-1, 1] as const) {
    const blush = ctx.createRadialGradient(
      cx + dir * 13 * sc,
      headY + 14 * sc,
      1,
      cx + dir * 13 * sc,
      headY + 14 * sc,
      7.5 * sc
    );
    blush.addColorStop(0, 'rgba(251, 113, 133, 0.56)');
    blush.addColorStop(1, 'rgba(251, 113, 133, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx + dir * 13 * sc, headY + 14 * sc, 7.5 * sc, 0, Math.PI * 2);
    ctx.fill();
  }
  drawAnimeEye(ctx, cx - 9.5 * sc, headY + 9 * sc, 6.2 * sc, 7.6 * sc, level === 3 ? '#6366F1' : '#0284C7', '#7DD3FC');
  drawAnimeEye(ctx, cx + 9.5 * sc, headY + 9 * sc, 6.2 * sc, 7.6 * sc, level === 3 ? '#6366F1' : '#0284C7', '#7DD3FC');

  // Sweet bright cheerful smile
  ctx.beginPath();
  ctx.arc(cx, headY + 16 * sc, 4.2 * sc, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#9A3412';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.stroke();

  // 9. Layered Anime Front Bangs + Silky Gloss Halo + Ahoge Tuft
  strokeAndFillShape(
    ctx,
    () => {
      ctx.moveTo(cx - 26 * sc, headY + 6 * sc);
      ctx.bezierCurveTo(cx - 29 * sc, headY - 26 * sc, cx - 10 * sc, headY - 34 * sc, cx + 4 * sc, headY - 33 * sc);
      ctx.bezierCurveTo(cx + 22 * sc, headY - 33 * sc, cx + 29 * sc, headY - 18 * sc, cx + 26 * sc, headY + 6 * sc);
      // Curved layered boy-fairy bangs framing face
      ctx.quadraticCurveTo(cx + 20 * sc, headY - 4 * sc, cx + 16 * sc, headY + 5 * sc);
      ctx.quadraticCurveTo(cx + 10 * sc, headY - 6 * sc, cx + 5 * sc, headY + 2 * sc);
      ctx.quadraticCurveTo(cx, headY - 9 * sc, cx - 6 * sc, headY + 3 * sc);
      ctx.quadraticCurveTo(cx - 12 * sc, headY - 6 * sc, cx - 17 * sc, headY + 5 * sc);
      ctx.quadraticCurveTo(cx - 21 * sc, headY - 3 * sc, cx - 26 * sc, headY + 6 * sc);
      ctx.closePath();
    },
    hairGrad,
    out,
    2.8
  );
  // Silky anime crescent highlight band across hair crown
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 3.2 * sc;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - 2 * sc, headY - 8 * sc, 16 * sc, Math.PI * 1.15, Math.PI * 1.72);
  ctx.stroke();

  // Golden starlight tiara/circlet on Level 3 Prince Fairy!
  if (level === 3) {
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(cx - 18 * sc, headY - 16 * sc);
        ctx.lineTo(cx - 10 * sc, headY - 26 * sc);
        ctx.lineTo(cx - 3 * sc, headY - 19 * sc);
        ctx.lineTo(cx, headY - 31 * sc);
        ctx.lineTo(cx + 3 * sc, headY - 19 * sc);
        ctx.lineTo(cx + 10 * sc, headY - 26 * sc);
        ctx.lineTo(cx + 18 * sc, headY - 16 * sc);
        ctx.quadraticCurveTo(cx, headY - 13 * sc, cx - 18 * sc, headY - 16 * sc);
        ctx.closePath();
      },
      '#FDE047',
      '#92400E',
      2.3
    );
    ctx.beginPath();
    ctx.arc(cx, headY - 20 * sc, 3.2 * sc, 0, Math.PI * 2);
    ctx.fillStyle = buffed ? '#F43F5E' : '#38BDF8';
    ctx.fill();
  }

  // Cute swooping ahoge tuft
  strokeAndFillShape(
    ctx,
    () => {
      ctx.moveTo(cx - 2 * sc, headY - 33 * sc);
      ctx.bezierCurveTo(cx - 4 * sc, headY - 46 * sc, cx + 14 * sc, headY - 46 * sc, cx + 10 * sc, headY - 36 * sc);
      ctx.quadraticCurveTo(cx + 4 * sc, headY - 38 * sc, cx + 2 * sc, headY - 33 * sc);
    },
    '#7DD3FC',
    out,
    2.4
  );

  // 10. Ornate Gift Box hugged proudly in front (OPEN glowing box on Lv 3!)
  const boxCx = level === 3 && waving ? cx - 6 * sc : cx;
  const boxCy = bodyY + 26 * sc;
  drawSatinGiftBox3D(
    ctx,
    boxCx,
    boxCy,
    level === 2 ? 48 : 58,
    level === 2 ? 36 : 44,
    buffed,
    level === 3 && waving,
    false
  );

  // 11. Cute rounded chibi hands (on Lv 3 waving frame, right arm sweeps gracefully outward scattering bling!)
  if (level === 3 && waving) {
    strokeAndFillShape(
      ctx,
      () => ctx.arc(boxCx - 29, boxCy + 2, 7.5 * sc, 0, Math.PI * 2),
      '#FFE0C4',
      '#5C3D2E',
      2.4
    );
    // Graceful raised right arm holding a glowing golden STARLIGHT WAND!
    strokeAndFillShape(
      ctx,
      () => {
        ctx.moveTo(cx + 16 * sc, bodyY + 12 * sc);
        ctx.quadraticCurveTo(cx + 38 * sc, bodyY + 4 * sc, cx + 44 * sc, bodyY - 22 * sc);
        ctx.quadraticCurveTo(cx + 34 * sc, bodyY - 24 * sc, cx + 30 * sc, bodyY - 4 * sc);
        ctx.quadraticCurveTo(cx + 18 * sc, bodyY + 4 * sc, cx + 12 * sc, bodyY + 8 * sc);
        ctx.closePath();
      },
      '#FFFFFF',
      out,
      2.5
    );
    // Golden celestial wand shaft
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 38 * sc, bodyY - 24 * sc);
    ctx.lineTo(cx + 52 * sc, bodyY - 48 * sc);
    ctx.stroke();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    strokeAndFillShape(
      ctx,
      () => ctx.arc(cx + 38 * sc, bodyY - 24 * sc, 7.2 * sc, 0, Math.PI * 2),
      '#FFE0C4',
      '#5C3D2E',
      2.4
    );
    drawFourPointStar(ctx, cx + 53 * sc, bodyY - 50 * sc, 13.5, 4.4, '#FEF08A', '#FFFFFF');
    drawFourPointStar(ctx, cx + 36 * sc, bodyY - 56 * sc, 6, 2, '#7DD3FC');
  } else {
    for (const dir of [-1, 1] as const) {
      strokeAndFillShape(
        ctx,
        () => ctx.arc(boxCx + dir * (level === 2 ? 23 : 28), boxCy + 2, 7 * sc, 0, Math.PI * 2),
        '#FFE0C4',
        '#5C3D2E',
        2.3
      );
    }
  }

  return c;
}

export function getEggPetSpriteCanvas(
  id: EggPetId,
  level: EggPetLevel,
  buffed: boolean,
  frameKey: string
): HTMLCanvasElement {
  const key = `hd4_${id}_${level}_${buffed ? 1 : 0}_${frameKey}`;
  const cached = eggSpriteCache.get(key);
  if (cached) return cached;

  let canvas: HTMLCanvasElement;
  if (level === 0 || id !== 'tieu_le_vat') {
    canvas = drawHdEggCanvas(id);
  } else if (level === 1) {
    canvas = buildGiftBoxLv1Sprite(frameKey === 'f1' ? 1 : 0);
  } else {
    const wingUp = frameKey.startsWith('u');
    const waving = frameKey.endsWith('w');
    canvas = buildFairyBoySprite(level, buffed, wingUp, waving);
  }
  eggSpriteCache.set(key, canvas);
  return canvas;
}

export function getEggPetThumbUrl(
  id: EggPetId,
  level: EggPetLevel,
  buffed = false
): string {
  const key = `hd4_${id}_${level}_${buffed ? 1 : 0}`;
  const cached = eggThumbCache.get(key);
  if (cached) return cached;
  // Use waving heroic pose for Level 3 thumb so player immediately sees the awesome fan glow!
  const sprite = getEggPetSpriteCanvas(id, level, buffed, level === 3 ? 'uw' : 'u');
  const url = sprite.toDataURL();
  eggThumbCache.set(key, url);
  return url;
}

export function drawEggPetFollower(
  ctx: CanvasRenderingContext2D,
  id: EggPetId,
  level: EggPetLevel,
  buffed: boolean,
  state: EggPetFollowerState,
  tick: number,
  _displayName?: string // Name intentionally NOT displayed floating in world!
): void {
  if (!state.initialized) return;

  const wingUp = Math.floor(tick / 190) % 2 === 0;
  const frameKey =
    level === 1
      ? Math.floor(tick / 340) % 2 === 0
        ? 'f0'
        : 'f1'
      : state.waveActive
        ? `${wingUp ? 'u' : 'd'}w`
        : wingUp
          ? 'u'
          : 'd';

  const sprite = getEggPetSpriteCanvas(id, level, buffed, frameKey);
  // Render 3x HD offscreen sprite down cleanly to exact balanced world size with crisp smooth HD edges!
  const drawSize =
    level === 0 ? 46 : level === 1 ? 60 : level === 2 ? 68 : buffed ? 98 : 88;
  state.lastSpriteW = drawSize;
  state.lastSpriteH = drawSize;

  const cx = Math.round(state.x);
  const cy = Math.round(state.y);
  const liftY = state.lastLiftY;

  ctx.save();

  // 1. Ground contact shadow (soft shrinking oval for flying pets!)
  const shadowScale = level === 0 ? 1 : Math.max(0.42, 0.78 - liftY * 0.008);
  ctx.fillStyle = `rgba(15, 23, 42, ${(0.2 * shadowScale).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 2, 13 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Bling-bling glitter smoke trail & rainbow fan sparkle particles
  for (const p of state.particles) {
    const a = Math.max(0, 1 - p.life / p.maxLife);
    ctx.globalAlpha = a * 0.96;
    if (p.star && p.size >= 3) {
      drawFourPointStar(ctx, p.x, p.y, p.size * 1.4, p.size * 0.45, p.color, '#FFFFFF');
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // 3. Lv 3 Waving Fan-Shaped Rainbow Glitter Arc ("cầu vồng dẻ quạt kim tuyến bling bling")
  if (level === 3 && state.waveActive) {
    const prog = (state.waveCycleMs % (buffed ? 2600 : 3400)) / 900;
    const arcAlpha = Math.max(0, Math.sin(prog * Math.PI)) * (buffed ? 0.96 : 0.85);
    const fanR = (buffed ? 56 : 44) + prog * 18;
    const fanCx = cx + state.facing * 4;
    const fanCy = cy - liftY - drawSize * 0.44;
    const bandCols = ['#FF8FAB', '#FDE047', '#86EFAC', '#7DD3FC', '#C4B5FD'];
    ctx.save();
    ctx.globalAlpha = arcAlpha;
    for (let bi = 0; bi < bandCols.length; bi++) {
      ctx.strokeStyle = bandCols[bi];
      ctx.lineWidth = buffed ? 4.2 : 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const startA = state.facing > 0 ? -Math.PI * 0.94 : -Math.PI * 0.82;
      const endA = state.facing > 0 ? -Math.PI * 0.18 : -Math.PI * 0.06;
      ctx.arc(fanCx, fanCy, Math.max(10, fanR - bi * 5.2), startA, endA);
      ctx.stroke();
    }
    // Twinkling stars shimmering all along the fan arc
    for (let si = 0; si < (buffed ? 9 : 6); si++) {
      const a = -Math.PI * 0.88 + si * (buffed ? 0.18 : 0.24);
      const sx = fanCx + Math.cos(a) * fanR;
      const sy = fanCy + Math.sin(a) * fanR;
      drawFourPointStar(ctx, sx, sy, buffed ? 5.2 : 3.8, 1.5, '#FEF08A', '#FFFFFF');
    }
    ctx.restore();
  }

  // 4. Constant orbiting diamond stars for Buffed Lv 3
  if (level === 3 && buffed) {
    for (let i = 0; i < 4; i++) {
      const ang = tick * 0.0024 + i * (Math.PI / 2);
      const ox = cx + Math.cos(ang) * 34;
      const oy = cy - liftY - drawSize * 0.48 + Math.sin(ang) * 20;
      drawFourPointStar(ctx, ox, oy, 5.2, 1.6, i % 2 === 0 ? '#FEF08A' : '#7DD3FC', '#FFFFFF');
    }
  }

  // 5. Crisp High-Definition Sprite drawn with smooth high-quality downsampling
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(cx, cy - liftY);
  if (level === 0) {
    const wobble = Math.sin(state.bobPhaseMs * 0.0055) * (state.isMoving ? 0.12 : 0.06);
    ctx.rotate(wobble);
  } else if (state.facing < 0) {
    ctx.scale(-1, 1);
  }
  ctx.drawImage(
    sprite,
    -Math.round(drawSize / 2),
    -drawSize + 4,
    drawSize,
    drawSize
  );
  ctx.restore();

  // 6. Falling Mini 3D Gift Boxes (Gift Rain action!)
  for (const g of state.fallingGifts) {
    // Ground contact shadow right at landing spot
    const fallDist = Math.max(0, g.targetGroundY - g.y);
    const shScale = Math.max(0.25, 1 - fallDist / 160);
    ctx.fillStyle = `rgba(15, 23, 42, ${(0.22 * shScale).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(g.x, g.targetGroundY + 2, g.size * 0.55 * shScale, 3.2 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute tumbling 3D gift box with cross ribbons & mini bow
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(g.rot);
    const hs = g.size / 2;
    ctx.fillStyle = g.boxColor;
    ctx.strokeStyle = g.strokeColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-hs, -hs, g.size, g.size, 3);
    ctx.fill();
    ctx.stroke();

    // Satin cross ribbon
    ctx.fillStyle = g.ribbonColor;
    ctx.fillRect(-2.4, -hs, 4.8, g.size);
    ctx.fillRect(-hs, -2.4, g.size, 4.8);

    // Lid rim
    ctx.fillStyle = g.lidColor;
    ctx.beginPath();
    ctx.roundRect(-hs - 1.5, -hs - 2, g.size + 3, 5.5, 2);
    ctx.fill();
    ctx.stroke();

    // Top mini bow loops
    ctx.fillStyle = g.ribbonColor;
    ctx.beginPath();
    ctx.ellipse(-3.8, -hs - 3.6, 3.5, 2.2, -0.35, 0, Math.PI * 2);
    ctx.ellipse(3.8, -hs - 3.6, 3.5, 2.2, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 7. Vibrant Blooming Firework Explosions when gifts hit the ground!
  for (const fw of state.fireworks) {
    const p = Math.min(1, fw.life / fw.maxLife);
    if (p < 1) {
      const easeOut = 1 - Math.pow(1 - p, 3);
      const r = 6 + easeOut * fw.maxRadius;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.88);
      ctx.strokeStyle = fw.ringColor;
      ctx.lineWidth = Math.max(1.2, 4.5 * (1 - p));
      ctx.beginPath();
      ctx.arc(fw.x, fw.y, r, 0, Math.PI * 2);
      ctx.stroke();

      // Inner bright core flash on impact
      if (p < 0.35) {
        ctx.fillStyle = fw.coreColor;
        ctx.globalAlpha = (1 - p / 0.35) * 0.92;
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 14 * (1 - p), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    for (const sp of fw.sparks) {
      if (sp.life >= sp.maxLife) continue;
      const a = Math.max(0, 1 - sp.life / sp.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      if (sp.star) {
        drawFourPointStar(ctx, sp.x, sp.y, sp.size * (0.7 + a * 0.7), sp.size * 0.32, sp.color, '#FFFFFF');
      } else {
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

export function getEggPetWorldHitRect(state: EggPetFollowerState): {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
} {
  const halfW = Math.max(22, Math.round(state.lastSpriteW * 0.54));
  const bottomY = state.y - state.lastLiftY + 8;
  const topY = bottomY - Math.max(38, state.lastSpriteH + 10);
  return {
    x1: state.x - halfW,
    y1: topY,
    x2: state.x + halfW,
    y2: bottomY,
  };
}


