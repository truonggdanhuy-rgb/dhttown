import { AvatarConfig, CharacterAction } from '../types/avatar';

export const HOA_THAN_CAST_DURATION_MS = 660;
export const HOA_THAN_IMPACT_MS = 330;

export const HOA_THAN_LV3_CHARGE_MS = 3000;
export const HOA_THAN_LV3_CAST_DURATION_MS = 3480;

export function getHoaThanCastDurationMs(tier: 1 | 2 | 3): number {
  return tier >= 2 ? HOA_THAN_LV3_CAST_DURATION_MS : HOA_THAN_CAST_DURATION_MS;
}

export interface HoaThanGroundFire {
  id: number;
  x: number;
  y: number;
  level: 1 | 2 | 3;
  createdAt: number;
  expiresAt: number;
}

export interface HoaThanFireball {
  id: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  arcHeight: number;
  createdAt: number;
  flightMs: number;
  level: 2 | 3;
  landed: boolean;
}

export interface HoaThanTrailEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dx: number;
  dy: number;
  life: number;
  maxLife: number;
  len: number;
  color: string;
  alpha: number;
}

export interface HoaThanCastState {
  active: boolean;
  startedAt: number;
  tier: 1 | 2 | 3;
  impactSpawned: boolean;
}

export function getHoaThanLevelFromHandId(
  handId: AvatarConfig['handId']
): 1 | 2 | 3 {
  if (handId === 'hoa_than_lv3') return 3;
  if (handId === 'hoa_than_lv2') return 2;
  return 1;
}

export function getHoaThanCastPoseMetrics(
  elapsedMs: number,
  tier: 1 | 2 | 3 = 1
): {
  p: number;
  bodyY: number;
  headY: number;
  handShiftX: number;
  handShiftY: number;
  staffTiltOffset: number;
} {
  if (tier >= 2) {
    const p = Math.max(0, Math.min(1, elapsedMs / HOA_THAN_LV3_CAST_DURATION_MS));
    if (elapsedMs < HOA_THAN_LV3_CHARGE_MS) {
      // 3-second overhead charge: raise quickly (0..260ms) then hold aloft gathering flame
      const liftT = Math.min(1, elapsedMs / 260);
      const ease = 1 - Math.pow(1 - liftT, 2);
      const tremor =
        elapsedMs > 1600 ? Math.round(Math.sin(elapsedMs * 0.03) * 1) : 0;
      return {
        p,
        bodyY: -Math.round(ease * 3),
        headY: -Math.round(ease * 3),
        handShiftX: Math.round(ease * 3) + tremor,
        handShiftY: Math.round(-ease * 30),
        staffTiltOffset: -0.15 * ease,
      };
    }
    if (elapsedMs < 3240) {
      // Launch forward thrust releasing 3 fireballs
      const t = (elapsedMs - HOA_THAN_LV3_CHARGE_MS) / 240;
      const ease = Math.min(1, t * t * (3 - 2 * t));
      return {
        p,
        bodyY: Math.round(-3 + ease * 5),
        headY: Math.round(-3 + ease * 5),
        handShiftX: Math.round(3 + ease * 4),
        handShiftY: Math.round(-30 + ease * 36),
        staffTiltOffset: -0.15 + ease * 1.22,
      };
    }
    // Follow-through recoil
    const t = Math.min(1, (elapsedMs - 3240) / 240);
    const ease = 1 - Math.pow(1 - t, 2);
    return {
      p,
      bodyY: Math.round(2 * (1 - ease)),
      headY: Math.round(2 * (1 - ease)),
      handShiftX: Math.round(5 * (1 - ease)),
      handShiftY: Math.round(6 * (1 - ease)),
      staffTiltOffset: 1.07 * (1 - ease),
    };
  }

  const p = Math.max(0, Math.min(1, elapsedMs / HOA_THAN_CAST_DURATION_MS));

  if (p < 0.42) {
    // Phase 1: Raise scepter heroically overhead
    const t = p / 0.42;
    const ease = 1 - Math.pow(1 - t, 2);
    return {
      p,
      bodyY: -Math.round(ease * 3),
      headY: -Math.round(ease * 3),
      handShiftX: Math.round(-ease * 2),
      handShiftY: Math.round(-ease * 33),
      staffTiltOffset: -0.22 * ease,
    };
  }

  if (p < 0.72) {
    // Phase 2: Rapid slam downward-forward
    const t = (p - 0.42) / 0.3;
    const ease = Math.min(1, t * t * (3 - 2 * t));
    return {
      p,
      bodyY: Math.round(-3 + ease * 5),
      headY: Math.round(-3 + ease * 5),
      handShiftX: Math.round(-2 + ease * 6),
      handShiftY: Math.round(-33 + ease * 40),
      staffTiltOffset: -0.22 + ease * 1.48,
    };
  }

  // Phase 3: Smooth recoil recovery back to rest
  const t = (p - 0.72) / 0.28;
  const ease = 1 - Math.pow(1 - t, 2);
  return {
    p,
    bodyY: Math.round(2 * (1 - ease)),
    headY: Math.round(2 * (1 - ease)),
    handShiftX: Math.round(4 * (1 - ease)),
    handShiftY: Math.round(7 * (1 - ease)),
    staffTiltOffset: 1.26 * (1 - ease),
  };
}

export function getHoaThanScepterAngle(
  isLeftSide: boolean,
  action: CharacterAction,
  tick: number,
  tier: 1 | 2 | 3 = 1
): number {
  const dir = isLeftSide ? -1 : 1;
  const restAngle = isLeftSide ? -0.34 : 0.34;
  if (action === 'hoa_than_cast') {
    const dur = getHoaThanCastDurationMs(tier);
    const metrics = getHoaThanCastPoseMetrics(Math.min(dur - 1, tick), tier);
    return restAngle + metrics.staffTiltOffset * dir;
  }
  if (action === 'walk') {
    const sway = Math.sin(((tick % 640) / 640) * Math.PI * 2) * 0.08;
    return restAngle + sway * dir;
  }
  return restAngle;
}

export function getHoaThanStaffGeometry(
  hx: number,
  hy: number,
  isLeftSide: boolean,
  level: 1 | 2 | 3,
  action: CharacterAction,
  tick: number
): {
  angle: number;
  gripX: number;
  gripY: number;
  pommelX: number;
  pommelY: number;
  crownX: number;
  crownY: number;
  eyeX: number;
  eyeY: number;
  tipX: number;
  tipY: number;
  shaftDx: number;
  shaftDy: number;
  perpX: number;
  perpY: number;
} {
  const angle = getHoaThanScepterAngle(isLeftSide, action, tick, level);
  const shaftDx = Math.sin(angle);
  const shaftDy = -Math.cos(angle);
  const perpX = Math.cos(angle);
  const perpY = Math.sin(angle);

  const upperLen = level === 3 ? 32 : level === 2 ? 29 : 26;
  const lowerLen = level === 3 ? 13 : level === 2 ? 11 : 10;
  const headTipOffset = level === 3 ? 24 : level === 2 ? 21 : 18;
  const eyeOffset = level === 3 ? 10 : level === 2 ? 9 : 7;

  const pommelX = hx - shaftDx * lowerLen;
  const pommelY = hy - shaftDy * lowerLen;
  const crownX = hx + shaftDx * upperLen;
  const crownY = hy + shaftDy * upperLen;
  const eyeX = crownX + shaftDx * eyeOffset;
  const eyeY = crownY + shaftDy * eyeOffset;
  const tipX = crownX + shaftDx * headTipOffset;
  const tipY = crownY + shaftDy * headTipOffset;

  return {
    angle,
    gripX: hx,
    gripY: hy,
    pommelX,
    pommelY,
    crownX,
    crownY,
    eyeX,
    eyeY,
    tipX,
    tipY,
    shaftDx,
    shaftDy,
    perpX,
    perpY,
  };
}

export function getHoaThanTipSpriteCoords(
  config: AvatarConfig,
  action: CharacterAction,
  tick: number,
  castElapsedMs?: number
): {
  tipX: number;
  tipY: number;
  eyeX: number;
  eyeY: number;
  crownX: number;
  crownY: number;
  pommelX: number;
  pommelY: number;
} | null {
  if (
    config.handId !== 'hoa_than_lv1' &&
    config.handId !== 'hoa_than_lv2' &&
    config.handId !== 'hoa_than_lv3'
  ) {
    return null;
  }
  const level = getHoaThanLevelFromHandId(config.handId);
  const isLeftSide = config.view !== 'back';
  const breath = Math.floor(tick / 650) % 2;
  const walkPhase = (tick % 640) / 640;

  let hx = isLeftSide ? 28 : 67;
  let hy = 71;

  const castSample =
    castElapsedMs !== undefined
      ? castElapsedMs
      : tick % getHoaThanCastDurationMs(level);

  if (action === 'idle' || action === 'fish_wait') {
    hy = 71 + (breath === 1 ? 1 : 0);
  } else if (action === 'walk') {
    const s = Math.sin(walkPhase * Math.PI * 2);
    const bodyY = -Math.abs(Math.round(s * 2));
    hx = (isLeftSide ? 28 : 67) - Math.round(s * 1);
    hy = 71 + bodyY + Math.round((isLeftSide ? s : -s) * 1.2);
  } else if (action === 'jump') {
    const phase = (tick % 680) / 680;
    const arc = Math.round(Math.sin(phase * Math.PI) * 14);
    hx = isLeftSide ? 27 : 68;
    hy = 66 - arc;
  } else if (action === 'cheer') {
    const bounce = Math.floor(tick / 190) % 2 === 0 ? -2 : 0;
    hx = isLeftSide ? 26 : 69;
    hy = 39 + bounce;
  } else if (action === 'wave') {
    if (!isLeftSide) {
      const sway = Math.round(Math.sin(tick / 150) * 3.5);
      hx = 68 + sway;
      hy = 38;
    }
  } else if (action === 'sit') {
    hx = isLeftSide ? 29 : 66;
    hy = 69 + (breath === 1 ? 1 : 0);
  } else if (action === 'hoa_than_cast') {
    const m = getHoaThanCastPoseMetrics(castSample, level);
    hx = (isLeftSide ? 28 : 67) + (isLeftSide ? m.handShiftX : -m.handShiftX);
    hy = 71 + m.handShiftY;
  }

  const geom = getHoaThanStaffGeometry(
    hx,
    hy,
    isLeftSide,
    level,
    action,
    action === 'hoa_than_cast' ? castSample : tick
  );
  return {
    tipX: geom.tipX,
    tipY: geom.tipY,
    eyeX: geom.eyeX,
    eyeY: geom.eyeY,
    crownX: geom.crownX,
    crownY: geom.crownY,
    pommelX: geom.pommelX,
    pommelY: geom.pommelY,
  };
}

export function computeHoaThanCastFrame(
  elapsedMs: number,
  tier: 1 | 2 | 3 = 1
): {
  pFrame: number;
  pSampleTick: number;
} {
  if (tier >= 2) {
    // Low-FPS friendly 6 discrete key poses for Lv2 & Lv3 charge (zero cache bloat!)
    if (elapsedMs < 180) return { pFrame: 0, pSampleTick: 120 };
    if (elapsedMs < 1800) return { pFrame: 1, pSampleTick: 900 };
    if (elapsedMs < HOA_THAN_LV3_CHARGE_MS) {
      const alt = Math.floor(elapsedMs / 180) % 2;
      return alt === 0
        ? { pFrame: 1, pSampleTick: 900 }
        : { pFrame: 2, pSampleTick: 2220 };
    }
    if (elapsedMs < 3120) return { pFrame: 3, pSampleTick: 3090 };
    if (elapsedMs < 3300) return { pFrame: 4, pSampleTick: 3210 };
    return { pFrame: 5, pSampleTick: 3370 };
  }

  const clamped = Math.max(0, Math.min(HOA_THAN_CAST_DURATION_MS - 1, elapsedMs));
  const pFrame = Math.min(5, Math.floor((clamped / HOA_THAN_CAST_DURATION_MS) * 6));
  const pSampleTick = pFrame * 110 + 45;
  return { pFrame, pSampleTick };
}

export function computeHoaThanFrontSpot(
  x: number,
  y: number,
  dirX: number,
  dirY: number,
  view: AvatarConfig['view']
): { x: number; y: number } {
  const len = Math.hypot(dirX, dirY);
  if (len > 0.25) {
    return {
      x: Math.round(x + (dirX / len) * 28),
      y: Math.round(y + (dirY / len) * 24 + (view === 'back' ? -6 : 12)),
    };
  }
  return {
    x: Math.round(x),
    y: Math.round(y + (view === 'back' ? -26 : 32)),
  };
}

export function computeHoaThanMultiSpots(
  x: number,
  y: number,
  dirX: number,
  dirY: number,
  view: AvatarConfig['view'],
  count: 1 | 2 | 3
): Array<{ x: number; y: number }> {
  const len = Math.hypot(dirX, dirY);
  const fx = len > 0.25 ? dirX / len : 0;
  const fy = len > 0.25 ? dirY / len : view === 'back' ? -1 : 1;
  const px = -fy;
  const py = fx;

  if (count === 1) {
    return [computeHoaThanFrontSpot(x, y, dirX, dirY, view)];
  }

  if (count === 2) {
    // 2 lush side-by-side ground fires clearly separated in front of player
    const baseDist = 34;
    const spread = 22;
    const baseX = x + fx * baseDist;
    const baseY = y + fy * (baseDist * 0.85) + (view === 'back' ? -4 : 10);
    return [
      {
        x: Math.round(baseX - px * spread),
        y: Math.round(baseY - py * (spread * 0.72)),
      },
      {
        x: Math.round(baseX + px * spread),
        y: Math.round(baseY + py * (spread * 0.72)),
      },
    ];
  }

  // Count === 3: Grand triangular fan of 3 fireball landing spots ahead
  const centerDist = 84;
  const sideForward = 66;
  const sideSpread = 44;
  const yBias = view === 'back' ? -4 : 10;

  return [
    {
      x: Math.round(x + fx * sideForward - px * sideSpread),
      y: Math.round(y + fy * (sideForward * 0.82) - py * (sideSpread * 0.65) + yBias),
    },
    {
      x: Math.round(x + fx * centerDist),
      y: Math.round(y + fy * (centerDist * 0.85) + yBias),
    },
    {
      x: Math.round(x + fx * sideForward + px * sideSpread),
      y: Math.round(y + fy * (sideForward * 0.82) + py * (sideSpread * 0.65) + yBias),
    },
  ];
}

export function spawnHoaThanFireballs(
  x: number,
  y: number,
  dirX: number,
  dirY: number,
  view: AvatarConfig['view'],
  now: number,
  level: 2 | 3 = 3
): HoaThanFireball[] {
  const spots = computeHoaThanMultiSpots(x, y, dirX, dirY, view, level);
  const tipX = Math.round(x + (view === 'back' ? 14 : -14));
  const tipY = Math.round(y - 78);
  const flightTimes = level === 3 ? [760, 820, 880] : [720, 790];

  return spots.map((spot, idx) => ({
    id: now + idx * 0.01 + Math.random() * 0.001,
    sx: tipX,
    sy: tipY,
    tx: spot.x,
    ty: spot.y,
    arcHeight: (level === 3 ? 42 : 36) + (idx === 1 ? 8 : 0),
    createdAt: now,
    flightMs: flightTimes[idx] ?? 780,
    level,
    landed: false,
  }));
}

export function updateAndDrawHoaThanFireballs(
  ctx: CanvasRenderingContext2D,
  fireballs: HoaThanFireball[],
  now: number,
  tick: number,
  onImpact: (fb: HoaThanFireball) => void
): HoaThanFireball[] {
  if (fireballs.length === 0) return fireballs;
  const active: HoaThanFireball[] = [];
  const flick = Math.floor(tick / 90) % 2;

  ctx.save();
  for (const fb of fireballs) {
    const elapsed = now - fb.createdAt;
    const p = Math.min(1, Math.max(0, elapsed / fb.flightMs));

    if (p >= 1) {
      if (!fb.landed) {
        fb.landed = true;
        onImpact(fb);
      }
      continue;
    }

    active.push(fb);

    const cx = Math.round(fb.sx + (fb.tx - fb.sx) * p);
    const arc = Math.sin(p * Math.PI) * fb.arcHeight;
    const cy = Math.round(fb.sy + (fb.ty - fb.sy) * p - arc);

    // Subtle ground shadow beneath airborne fireball
    ctx.globalAlpha = 0.28 + p * 0.25;
    ctx.fillStyle = '#450A0A';
    const groundY = Math.round(fb.sy + 68 * p + (fb.ty - (fb.sy + 68)) * p);
    ctx.fillRect(cx - 5, groundY - 1, 10, 3);

    // Trailing crisp ember tail (2 short stepped offsets behind motion vector)
    const prevP = Math.max(0, p - 0.09);
    const tx1 = Math.round(fb.sx + (fb.tx - fb.sx) * prevP);
    const ty1 = Math.round(
      fb.sy + (fb.ty - fb.sy) * prevP - Math.sin(prevP * Math.PI) * fb.arcHeight
    );
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(tx1 - 4, ty1 - 4, 8, 8);
    ctx.fillStyle = '#FB923C';
    ctx.fillRect(tx1 - 2, ty1 - 2, 4, 4);

    // Pixel HD Blazing Fireball Core (zero shadowBlur!)
    const r = flick === 0 ? 7 : 8;
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(cx - r - 1, cy - r + 1, (r + 1) * 2, (r - 1) * 2);
    ctx.fillRect(cx - r + 1, cy - r - 1, (r - 1) * 2, (r + 1) * 2);

    ctx.fillStyle = '#DC2626';
    ctx.fillRect(cx - r, cy - r + 1, r * 2, (r - 1) * 2);
    ctx.fillRect(cx - r + 1, cy - r, (r - 1) * 2, r * 2);

    ctx.fillStyle = '#F97316';
    ctx.fillRect(cx - 5, cy - 4, 10, 8);
    ctx.fillRect(cx - 4, cy - 5, 8, 10);

    ctx.fillStyle = '#FACC15';
    ctx.fillRect(cx - 3, cy - 3, 6, 6);

    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(cx - 1, cy - 1, 3, 3);
  }
  ctx.restore();
  return active;
}

export function spawnHoaThanTrailEmber(
  trail: HoaThanTrailEmber[],
  x: number,
  y: number,
  level: 2 | 3 = 2,
  dirX = 0,
  dirY = 1
) {
  if (trail.length > 36) {
    trail.splice(0, trail.length - 36);
  }
  const len = Math.hypot(dirX, dirY);
  const fx = len > 0.1 ? dirX / len : 0;
  const fy = len > 0.1 ? dirY / len : 1;
  // Perpendicular vector for subtle twin rolling wheel tracks
  const px = -fy;
  const py = fx;

  // Bright scarlet-red & luminous vermilion-orange (zero muddy wine-red!)
  const ribbonColors =
    level === 3
      ? ['#FF3B30', '#EF4444', '#F87171', '#FB923C']
      : ['#EF4444', '#F87171', '#FB923C', '#FCA5A5'];

  const trackCount = level === 3 ? 3 : 2;
  for (let i = 0; i < trackCount; i++) {
    const side = i === 0 ? -4 : i === 1 ? 4 : (Math.random() - 0.5) * 6;
    const isSpark = i === 2;
    const rollSpeed = isSpark ? 22 : 16 + Math.random() * 8;
    trail.push({
      x: x + px * side - fx * 3 + (Math.random() - 0.5) * 2,
      y: y - 1 + py * (side * 0.55) - fy * 2,
      vx: -fx * rollSpeed + (Math.random() - 0.5) * 5,
      vy: -fy * (rollSpeed * 0.65) - (isSpark ? 10 + Math.random() * 8 : 4 + Math.random() * 5),
      dx: fx,
      dy: fy,
      life: 0,
      maxLife: isSpark ? 0.36 + Math.random() * 0.14 : 0.42 + Math.random() * 0.16,
      len: isSpark ? 1 : level === 3 ? 3 : 2,
      color: ribbonColors[Math.floor(Math.random() * ribbonColors.length)],
      alpha: isSpark ? 0.58 : level === 3 ? 0.54 : 0.46,
    });
  }
}

export function updateAndDrawHoaThanTrail(
  ctx: CanvasRenderingContext2D,
  trail: HoaThanTrailEmber[],
  dt: number
): HoaThanTrailEmber[] {
  if (trail.length === 0) return trail;
  const kept: HoaThanTrailEmber[] = [];
  ctx.save();
  for (const p of trail) {
    p.life += dt;
    if (p.life >= p.maxLife) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    // Gentle upward curl like rolling wheel flame wisps
    p.vy -= 12 * dt;
    kept.push(p);

    const progress = p.life / p.maxLife;
    const fade = Math.pow(1 - progress, 1.45) * p.alpha;
    if (fade <= 0.04) continue;

    const px = Math.round(p.x);
    const py = Math.round(p.y);

    if (p.len <= 1) {
      ctx.globalAlpha = fade;
      ctx.fillStyle = p.color;
      ctx.fillRect(px, py, 1, 1);
      continue;
    }

    // Crisp thin rolling flame-ribbon streak along travel vector (no thick dark outline!)
    const tx = Math.round(p.x - p.dx * 2);
    const ty = Math.round(p.y - p.dy * 1.5);
    ctx.globalAlpha = fade * 0.6;
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(tx, ty, 2, 1);

    ctx.globalAlpha = fade;
    ctx.fillStyle = p.color;
    ctx.fillRect(px, py, p.len, 1);

    if (progress < 0.45) {
      ctx.globalAlpha = fade * 0.85;
      ctx.fillStyle = '#FED7AA';
      ctx.fillRect(px, py, 1, 1);
    }
  }
  ctx.restore();
  return kept;
}

export interface HoaThanIdleAuraState {
  stillMs: number;
  alpha: number;
}

export function createHoaThanIdleAuraState(): HoaThanIdleAuraState {
  return { stillMs: 0, alpha: 0 };
}

export function updateHoaThanIdleAura(
  state: HoaThanIdleAuraState,
  dt: number,
  isLv2Or3Equipped: boolean,
  isStandingStill: boolean
): number {
  if (!isLv2Or3Equipped || !isStandingStill) {
    state.stillMs = 0;
    state.alpha = Math.max(0, state.alpha - dt * 4.5);
    return state.alpha;
  }
  state.stillMs += dt * 1000;
  if (state.stillMs >= 2000) {
    state.alpha = Math.min(1, state.alpha + dt * 1.6);
  } else {
    state.alpha = Math.max(0, state.alpha - dt * 4.5);
  }
  return state.alpha;
}

/**
 * Lv2 & Lv3: Crisp, vivid, lightweight pixel HD magic fire-mist circle on the ground
 * when standing still > 2 seconds. Split into 'back' and 'front' arcs so player stands inside!
 */
export function drawHoaThanLv3GroundCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  alpha: number,
  layer: 'back' | 'front',
  level: 2 | 3 = 3
): void {
  if (alpha <= 0.03) return;
  const cx = Math.round(x);
  const cy = Math.round(y - 1);
  const isLv3 = level === 3;
  const rx = isLv3 ? 27 : 24;
  const ry = isLv3 ? 9 : 8;
  const isFront = layer === 'front';

  ctx.save();

  // 1. Subtle crimson contrast trace + bright glowing perimeter ring (clearly pops on grass & sand!)
  const baseRot = tick * 0.00095;
  const stepCount = isLv3 ? 32 : 26;
  for (let i = 0; i < stepCount; i++) {
    const ang = baseRot + (i * Math.PI * 2) / stepCount;
    const s = Math.sin(ang);
    if (isFront ? s < 0 : s >= 0) continue;
    const px = Math.round(cx + Math.cos(ang) * rx);
    const py = Math.round(cy + s * ry);
    const shimmer = 0.72 + 0.28 * Math.sin(tick * 0.0045 + i * 0.8);

    // Subtle dark crimson halo under-pixel so bright scarlet stays crisp on green grass
    ctx.globalAlpha = alpha * 0.34;
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(px - 1, py, 3, 2);

    ctx.globalAlpha = alpha * (i % 2 === 0 ? 0.76 : 0.54) * shimmer;
    ctx.fillStyle = i % 3 === 0 ? '#FB923C' : '#FF3B30';
    ctx.fillRect(px, py, 2, 1);
  }

  // 1b. Lv3 Exclusive inner arcane sigil ring & golden-scarlet rune nodes
  if (isLv3) {
    const innerRx = 18;
    const innerRy = 5.8;
    for (let i = 0; i < 16; i++) {
      const ang = -baseRot * 1.3 + (i * Math.PI * 2) / 16;
      const s = Math.sin(ang);
      if (isFront ? s < 0 : s >= 0) continue;
      const px = Math.round(cx + Math.cos(ang) * innerRx);
      const py = Math.round(cy + s * innerRy);
      ctx.globalAlpha = alpha * (i % 2 === 0 ? 0.68 : 0.38);
      ctx.fillStyle = i % 2 === 0 ? '#FACC15' : '#F87171';
      ctx.fillRect(px, py, i % 2 === 0 ? 2 : 1, 1);
    }
  }

  // 2. Luminous thin swirling fire-mist ribbons gliding along the circle
  const ribbonCount = isLv3 ? 4 : 3;
  const ribbonSpin = tick * 0.0018;
  for (let r = 0; r < ribbonCount; r++) {
    const headAng = ribbonSpin + (r * Math.PI * 2) / ribbonCount;
    for (let seg = 0; seg < 8; seg++) {
      const ang = headAng - seg * 0.13;
      const s = Math.sin(ang);
      if (isFront ? s < 0 : s >= 0) continue;
      const lift = Math.round(seg * 0.52 + Math.sin(tick * 0.0055 + seg + r) * 0.7);
      const px = Math.round(cx + Math.cos(ang) * (rx + (seg % 2 === 0 ? 1 : 0)));
      const py = Math.round(cy + s * ry - lift);
      const segFade = 1 - seg / 8;

      ctx.globalAlpha = alpha * (0.28 + segFade * 0.62);
      ctx.fillStyle =
        seg === 0
          ? '#FEF08A'
          : seg <= 2
            ? '#FB923C'
            : seg <= 5
              ? '#FF3B30'
              : '#FCA5A5';
      ctx.fillRect(px, py, seg <= 3 ? 2 : 1, 1);
    }
  }

  // 3. Featherlight rising fire-smoke sparks off the circle rim
  const moteCount = isLv3 ? 7 : 5;
  for (let m = 0; m < moteCount; m++) {
    const p = (((tick / 1550) + m / moteCount) % 1 + 1) % 1;
    const ang = (m * Math.PI * 2) / moteCount + tick * 0.0007;
    const s = Math.sin(ang);
    if (isFront ? s < 0 : s >= 0) continue;
    const mx = Math.round(cx + Math.cos(ang) * (rx - 1) + Math.sin(p * Math.PI * 2) * 1.8);
    const my = Math.round(cy + s * ry - p * (isLv3 ? 15 : 12));
    const mAlpha = alpha * Math.sin(p * Math.PI) * (isLv3 ? 0.82 : 0.72);
    if (mAlpha > 0.05) {
      ctx.globalAlpha = mAlpha;
      ctx.fillStyle = m % 3 === 0 ? '#FEF08A' : m % 2 === 0 ? '#FB923C' : '#EF4444';
      ctx.fillRect(mx, my, m % 2 === 0 ? 2 : 1, 1);
    }
  }

  ctx.restore();
}

export interface HoaThanSpiritState {
  x: number;
  y: number;
  initialized: boolean;
  stillMs: number;
  alpha: number;
}

export function createHoaThanSpiritState(): HoaThanSpiritState {
  return { x: 0, y: 0, initialized: false, stillMs: 0, alpha: 0 };
}

export function updateHoaThanSpirit(
  state: HoaThanSpiritState,
  dt: number,
  playerX: number,
  playerY: number,
  view: AvatarConfig['view'],
  isLv3Equipped: boolean,
  isStandingStill: boolean
): number {
  const targetX = playerX + (view === 'back' ? -23 : 23);
  const targetY = playerY - 56;
  if (!state.initialized) {
    state.x = targetX;
    state.y = targetY;
    state.initialized = true;
  } else {
    const follow = Math.min(1, dt * 6.5);
    state.x += (targetX - state.x) * follow;
    state.y += (targetY - state.y) * follow;
  }

  if (!isLv3Equipped) {
    state.stillMs = 0;
    state.alpha = Math.max(0, state.alpha - dt * 5);
    return state.alpha;
  }

  if (isStandingStill) {
    state.stillMs += dt * 1000;
    if (state.stillMs >= 420) {
      state.alpha = Math.min(1, state.alpha + dt * 2.2);
    }
  } else {
    state.stillMs = 0;
    state.alpha = Math.max(0, state.alpha - dt * 2.6);
  }
  return state.alpha;
}

const SPIRIT_PALETTE: Record<string, string> = {
  o: '#7F1D1D',
  r: '#EF4444',
  f: '#F97316',
  y: '#FACC15',
  c: '#FEF9C3',
  k: '#1B120E',
  w: '#FFFFFF',
  p: '#FB7185',
};

const SPIRIT_FRAMES: [string[], string[]] = [
  [
    '.....r.......',
    '.....rf......',
    '....oryr.....',
    '....rfyfr....',
    '...orfcyfo...',
    '..orfycyfro..',
    '..rfycccyfr..',
    '.ofywcccwyfo.',
    '.ofykccckyfo.',
    '.ofpcccccpfo.',
    '..ofycccyfo..',
    '..orfyyyfro..',
    '...orfrfro...',
    '....orfro....',
    '.....oro.....',
    '......r......',
  ],
  [
    '.......r.....',
    '......fr.....',
    '.....ryro....',
    '....rfyfr....',
    '...ofycfro...',
    '..orfycyfro..',
    '..rfycccyfr..',
    '.ofywcccwyfo.',
    '.ofykccckyfo.',
    '.ofpcccccpfo.',
    '..ofycccyfo..',
    '..orfyyyfro..',
    '...orfrfro...',
    '....orfro....',
    '.....oro.....',
    '......r......',
  ],
];

/**
 * Lv3 Exclusive: Cute HD Pixel Fire Spirit companion hovering and gently bobbing in mid-air
 * whenever the player stands still.
 */
export function drawHoaThanLv3Spirit(
  ctx: CanvasRenderingContext2D,
  spirit: HoaThanSpiritState,
  tick: number
): void {
  if (spirit.alpha <= 0.04) return;
  const bobY = Math.sin(tick * 0.0048) * 3.2;
  const swayX = Math.cos(tick * 0.0028) * 1.1;
  const cx = Math.round(spirit.x + swayX);
  const cy = Math.round(spirit.y + bobY);
  const frameIdx = Math.floor(tick / 150) % 2;
  const rows = SPIRIT_FRAMES[frameIdx];

  ctx.save();

  // Subtle warm floating aura glints around the spirit
  const pulse = 0.55 + 0.45 * Math.sin(tick * 0.006);
  ctx.globalAlpha = spirit.alpha * 0.24 * pulse;
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(cx - 6, cy - 5, 13, 11);

  // Crisp 13x16 HD Pixel Fire Spirit sprite
  ctx.globalAlpha = spirit.alpha * 0.96;
  const topY = cy - 8;
  const leftX = cx - 6;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.') continue;
      const col = SPIRIT_PALETTE[ch];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(leftX + c, topY + r, 1, 1);
      }
    }
  }

  // Two tiny rising golden-scarlet sparks above the spirit's flame crest
  for (let i = 0; i < 2; i++) {
    const p = (((tick / 920) + i * 0.5) % 1 + 1) % 1;
    const sx = Math.round(cx + (i === 0 ? -4 : 4) + Math.sin(p * Math.PI * 2) * 1.4);
    const sy = Math.round(topY + 1 - p * 8);
    const sAlpha = spirit.alpha * Math.sin(p * Math.PI) * 0.85;
    if (sAlpha > 0.05) {
      ctx.globalAlpha = sAlpha;
      ctx.fillStyle = i === 0 ? '#FEF08A' : '#FB923C';
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  ctx.restore();
}

export function drawHoaThanGroundFire(
  ctx: CanvasRenderingContext2D,
  fire: HoaThanGroundFire,
  now: number,
  tick: number
) {
  const remaining = fire.expiresAt - now;
  if (remaining <= 0) return;

  const age = now - fire.createdAt;
  const spawnPop = age < 140 ? 0.65 + (age / 140) * 0.35 : 1;
  const fadeOut = remaining < 360 ? Math.max(0, remaining / 360) : 1;
  const isLv2 = fire.level === 2;
  const isLv3 = fire.level === 3;

  const fx = Math.round(fire.x);
  const fy = Math.round(fire.y);
  const step = Math.floor(tick / 90);

  ctx.save();
  ctx.globalAlpha = fadeOut;

  // 1. Charred ember ground scorch ring + glowing ash bed
  const rx = isLv3 ? 25 : isLv2 ? 23 : 16;
  const ry = isLv3 ? 9 : isLv2 ? 8.5 : 6.2;
  ctx.fillStyle = 'rgba(40, 12, 8, 0.52)';
  ctx.beginPath();
  ctx.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isLv3
    ? 'rgba(220, 38, 38, 0.48)'
    : isLv2
      ? 'rgba(234, 88, 12, 0.45)'
      : 'rgba(220, 38, 38, 0.38)';
  ctx.beginPath();
  ctx.ellipse(fx, fy - 1, rx - 3, ry - 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glowing red-amber ember coals around base
  const pebbleOffsets = isLv3 || isLv2
    ? [-17, -11, -5, 0, 6, 12, 17]
    : [-12, -6, 0, 6, 12];
  for (let i = 0; i < pebbleOffsets.length; i++) {
    const px = fx + pebbleOffsets[i];
    const py = fy + (i % 2 === 0 ? 1 : -2);
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(px - 1, py - 1, 4, 3);
    ctx.fillStyle = (step + i) % 2 === 0 ? '#EF4444' : '#FB923C';
    ctx.fillRect(px, py, 2, 1);
  }

  // 2. Zero-lag Pixel HD Stepped Flame Columns (2px steps cut draw calls >50%)
  const drawFlameColumn = (
    cx: number,
    baseY: number,
    w: number,
    h: number,
    phaseIdx: number
  ) => {
    const flick = Math.sin(tick * 0.015 + phaseIdx * 1.9);
    const sway = Math.round(Math.cos(tick * 0.011 + phaseIdx * 2.3) * 1.8);
    const actualH = Math.max(10, Math.round((h + flick * 3.4) * spawnPop));
    const halfW = Math.max(2, Math.floor(w / 2));

    // Pass A: Deep crimson outline silhouette
    ctx.fillStyle = '#450A0A';
    for (let row = 0; row < actualH; row += 2) {
      const t = row / actualH;
      const rowHW = Math.max(
        1,
        Math.round(halfW * (1 - t * 0.86) + Math.sin(t * Math.PI) * 1.6)
      );
      const rowShift = Math.round(sway * t * t);
      ctx.fillRect(cx - rowHW - 1 + rowShift, baseY - row - 1, rowHW * 2 + 3, 2);
    }

    // Pass B: Outer scarlet flame
    for (let row = 1; row < actualH - 1; row += 2) {
      const t = row / actualH;
      const rowHW = Math.max(
        1,
        Math.round(halfW * (1 - t * 0.86) + Math.sin(t * Math.PI) * 1.3)
      );
      const rowShift = Math.round(sway * t * t);
      const ryPos = baseY - row - 1;

      ctx.fillStyle = t > 0.68 ? '#EF4444' : '#DC2626';
      ctx.fillRect(cx - rowHW + rowShift, ryPos, rowHW * 2 + 1, 2);

      if (t < 0.82 && rowHW >= 2) {
        const innerHW = Math.max(1, Math.round(rowHW * 0.72));
        ctx.fillStyle = '#F97316';
        ctx.fillRect(cx - innerHW + rowShift, ryPos, innerHW * 2 + 1, 2);
      }
      if (t < 0.56 && rowHW >= 3) {
        const goldHW = Math.max(1, Math.round(rowHW * 0.45));
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(cx - goldHW + rowShift, ryPos, goldHW * 2 + 1, 2);
      }
      if (t < 0.28 && rowHW >= 3) {
        ctx.fillStyle = '#FEF9C3';
        ctx.fillRect(cx - 1 + rowShift, ryPos, 3, 2);
      }
    }
  };

  if (fire.level === 1) {
    // Level 1: Lush, wider crimson-gold fire cluster (3s duration)
    drawFlameColumn(fx - 11, fy - 2, 10, 17, 1);
    drawFlameColumn(fx + 11, fy - 2, 10, 16, 2);
    drawFlameColumn(fx - 6, fy - 1, 14, 24, 3);
    drawFlameColumn(fx + 6, fy - 1, 14, 23, 4);
    drawFlameColumn(fx, fy, 20, 32, 0);
  } else if (fire.level === 2) {
    // Level 2: Grand multi-layered inferno blaze (5s duration)
    drawFlameColumn(fx - 16, fy - 2, 12, 24, 1);
    drawFlameColumn(fx + 16, fy - 2, 12, 23, 2);
    drawFlameColumn(fx - 9, fy - 1, 16, 33, 3);
    drawFlameColumn(fx + 9, fy - 1, 16, 32, 4);
    drawFlameColumn(fx, fy, 24, 43, 0);
  } else {
    // Level 3: Blazing Supreme Inferno (fast 4-column cluster so 3 fires remain zero-lag!)
    drawFlameColumn(fx - 15, fy - 2, 12, 26, 1);
    drawFlameColumn(fx + 15, fy - 2, 12, 25, 2);
    drawFlameColumn(fx - 7, fy - 1, 16, 36, 3);
    drawFlameColumn(fx + 7, fy - 1, 16, 35, 4);
    drawFlameColumn(fx, fy, 25, 46, 0);
  }

  // 3. Rising Pixel HD Red/Scarlet Embers (capped at 8 sparks per fire for zero lag)
  const sparkCount = isLv3 ? 8 : isLv2 ? 10 : 7;
  for (let i = 0; i < sparkCount; i++) {
    const period = isLv3 ? 900 : isLv2 ? 950 : 1050;
    const sp = ((tick / period + i * (1 / sparkCount)) % 1 + 1) % 1;
    const sx = Math.round(
      fx + Math.sin(sp * Math.PI * 2 + i * 2.15) * (isLv3 ? 20 : isLv2 ? 18 : 13)
    );
    const sy = Math.round(fy - 10 - sp * (isLv3 ? 52 : isLv2 ? 48 : 34));
    const emberSize = i % 3 === 0 ? 3 : 2;
    ctx.globalAlpha = fadeOut * Math.sin(sp * Math.PI) * 0.94;
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(sx - 1, sy - 1, emberSize + 2, emberSize + 2);
    ctx.fillStyle =
      i % 3 === 0 ? '#EF4444' : i % 3 === 1 ? '#FB923C' : '#F87171';
    ctx.fillRect(sx, sy, emberSize, emberSize);
    if (i % 2 === 0) {
      ctx.fillStyle = '#FECACA';
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  ctx.restore();
}
