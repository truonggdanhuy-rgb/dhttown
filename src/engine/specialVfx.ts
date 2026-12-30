import { AvatarConfig, CharacterAction, HandId, ViewDirection } from '../types/avatar';
import { getMountMotionMetrics } from './mountRenderer';

// ===== MERGED FROM: src/engine/upgradeVfx.ts =====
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
  if (action === 'hoa_than_spirit_fly') {
    return isLeftSide ? -0.07 : 0.07;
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

  const mount = getMountMotionMetrics(config.mountId, action, tick);

  if (action === 'idle' || action === 'fish_wait') {
    hy = 71 + (mount.active ? mount.bodyYOffset : action === 'fish_wait' ? (breath === 1 ? 1 : 0) : breath === 1 ? 1 : 0);
  } else if (action === 'walk') {
    const s = Math.sin(walkPhase * Math.PI * 2);
    const bodyY = mount.active ? mount.bodyYOffset : -Math.abs(Math.round(s * 2));
    hx = (isLeftSide ? 28 : 67) - Math.round(s * (mount.active ? 0.6 : 1));
    hy = 71 + bodyY + Math.round((isLeftSide ? s : -s) * 1.1);
  } else if (action === 'jump') {
    const phase = (tick % 680) / 680;
    const arc = Math.round(Math.sin(phase * Math.PI) * 14);
    hx = isLeftSide ? 27 : 68;
    hy = 66 + (mount.active ? mount.bodyYOffset - arc : -arc);
  } else if (action === 'cheer') {
    const bounce = Math.floor(tick / 190) % 2 === 0 ? -2 : 0;
    hx = isLeftSide ? 26 : 69;
    hy = 39 + bounce + (mount.active ? mount.bodyYOffset : 0);
  } else if (action === 'wave') {
    if (!isLeftSide) {
      const sway = Math.round(Math.sin(tick / 150) * 3.5);
      hx = 68 + sway;
      hy = 38 + (mount.active ? mount.bodyYOffset : 0);
    } else {
      hy = 71 + (mount.active ? mount.bodyYOffset : 0);
    }
  } else if (action === 'sit') {
    hx = isLeftSide ? 29 : 66;
    hy = 69 + (breath === 1 ? 1 : 0);
  } else if (action === 'hoa_than_cast') {
    const m = getHoaThanCastPoseMetrics(castSample, level);
    hx = (isLeftSide ? 28 : 67) + (isLeftSide ? m.handShiftX : -m.handShiftX);
    hy = 71 + m.handShiftY + (mount.active ? mount.bodyYOffset : 0);
  } else if (action === 'hoa_than_spirit_fly') {
    hx = isLeftSide ? 26 : 69;
    hy = 34;
  }

  if (mount.active && mount.useHoverStanceArms) {
    const sway = Math.round(Math.sin(mount.pulsePhase * Math.PI * 2) * 1.1);
    hx = isLeftSide ? 24 : 71;
    hy = (isLeftSide ? 64 : 62) + mount.bodyYOffset + (isLeftSide ? sway : -sway);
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
 * Lv2 & Lv3: Bright red-orange fire-mist & smoke magic circle on the ground
 * when standing still > 2 seconds (or while levitating). Pure red-orange mist wisps, zero dark brown!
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
  const rx = isLv3 ? 28 : 25;
  const ry = isLv3 ? 9.5 : 8.5;
  const isFront = layer === 'front';

  ctx.save();

  // 1. Soft translucent red-orange mist perimeter ring (no dark brown!)
  const baseRot = tick * 0.00105;
  const stepCount = isLv3 ? 34 : 28;
  for (let i = 0; i < stepCount; i++) {
    const ang = baseRot + (i * Math.PI * 2) / stepCount;
    const s = Math.sin(ang);
    if (isFront ? s < 0 : s >= 0) continue;
    const px = Math.round(cx + Math.cos(ang) * rx);
    const py = Math.round(cy + s * ry);
    const wave = 0.65 + 0.35 * Math.sin(tick * 0.004 + i * 0.75);

    // Outer translucent orange-red mist haze band
    ctx.globalAlpha = alpha * 0.24 * wave;
    ctx.fillStyle = '#FF4500';
    ctx.fillRect(px - 1, py - 1, 4, 3);

    // Core glowing bright red-orange ring trace
    ctx.globalAlpha = alpha * (i % 2 === 0 ? 0.68 : 0.44) * wave;
    ctx.fillStyle = i % 3 === 0 ? '#FB923C' : i % 2 === 0 ? '#FF3B30' : '#F97316';
    ctx.fillRect(px, py, 2, 1);
  }

  // 1b. Lv3 Inner golden-orange fire-mist halo ring
  if (isLv3) {
    const innerRx = 19;
    const innerRy = 6.2;
    for (let i = 0; i < 20; i++) {
      const ang = -baseRot * 1.25 + (i * Math.PI * 2) / 20;
      const s = Math.sin(ang);
      if (isFront ? s < 0 : s >= 0) continue;
      const px = Math.round(cx + Math.cos(ang) * innerRx);
      const py = Math.round(cy + s * innerRy);
      ctx.globalAlpha = alpha * (i % 2 === 0 ? 0.56 : 0.3);
      ctx.fillStyle = i % 3 === 0 ? '#FDBA74' : '#FB923C';
      ctx.fillRect(px, py, 2, 1);
    }
  }

  // 2. Layered swirling fire-mist / smoke ribbons gliding around the ring
  const ribbonCount = isLv3 ? 4 : 3;
  const ribbonSpin = tick * 0.00175;
  for (let r = 0; r < ribbonCount; r++) {
    const headAng = ribbonSpin + (r * Math.PI * 2) / ribbonCount;
    for (let seg = 0; seg < 10; seg++) {
      const ang = headAng - seg * 0.135;
      const s = Math.sin(ang);
      if (isFront ? s < 0 : s >= 0) continue;
      const lift = Math.round(
        seg * 0.62 + Math.sin(tick * 0.0048 + seg * 0.65 + r) * 0.85
      );
      const radiusDrift = seg >= 5 ? 1 : 0;
      const px = Math.round(cx + Math.cos(ang) * (rx + radiusDrift));
      const py = Math.round(cy + s * ry - lift);
      const segFade = 1 - seg / 10;

      // Soft translucent mist puff body
      ctx.globalAlpha = alpha * (0.14 + segFade * 0.34);
      ctx.fillStyle = seg <= 3 ? '#FDBA74' : seg <= 6 ? '#FB923C' : '#EF4444';
      ctx.fillRect(px - 1, py, seg <= 5 ? 3 : 2, 2);

      // Luminous inner mist thread
      ctx.globalAlpha = alpha * (0.22 + segFade * 0.5);
      ctx.fillStyle =
        seg === 0
          ? '#FEF08A'
          : seg <= 2
            ? '#FDBA74'
            : seg <= 5
              ? '#F97316'
              : '#FF3B30';
      ctx.fillRect(px, py, 2, 1);
    }
  }

  // 3. Soft translucent rising fire-smoke wisps (replacing hard dot sparks!)
  const wispCount = isLv3 ? 6 : 4;
  for (let w = 0; w < wispCount; w++) {
    const p = (((tick / 1900) + w / wispCount) % 1 + 1) % 1;
    const ang = (w * Math.PI * 2) / wispCount + tick * 0.00065;
    const s = Math.sin(ang);
    if (isFront ? s < 0 : s >= 0) continue;
    const curlX = Math.sin(p * Math.PI * 2 + w) * 3.2;
    const wx = Math.round(cx + Math.cos(ang) * (rx - 2) + curlX);
    const wy = Math.round(cy + s * ry - p * (isLv3 ? 16 : 13));
    const fade = Math.sin(p * Math.PI);
    const wAlpha = alpha * fade * (isLv3 ? 0.38 : 0.32);
    if (wAlpha > 0.04) {
      const puffW = p > 0.45 ? 4 : 3;
      ctx.globalAlpha = wAlpha * 0.65;
      ctx.fillStyle = p < 0.35 ? '#F97316' : '#FB923C';
      ctx.fillRect(wx - 1, wy - 1, puffW, 2);
      ctx.globalAlpha = wAlpha;
      ctx.fillStyle = p < 0.3 ? '#FDBA74' : '#FCA5A5';
      ctx.fillRect(wx, wy, puffW - 1, 1);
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

export const HOA_THAN_SPIRIT_MERGE_MS = 480;
export const HOA_THAN_SPIRIT_RAISE_MS = 1480;
export const HOA_THAN_SPIRIT_TARGET_LIFT = 28;

export interface HoaThanSpiritFlyState {
  active: boolean;
  startedAt: number;
  liftY: number;
  mistAlpha: number;
  mergeFromX: number;
  mergeFromY: number;
}

export function createHoaThanSpiritFlyState(): HoaThanSpiritFlyState {
  return {
    active: false,
    startedAt: 0,
    liftY: 0,
    mistAlpha: 0,
    mergeFromX: 0,
    mergeFromY: 0,
  };
}

export function startHoaThanSpiritFly(
  state: HoaThanSpiritFlyState,
  spiritX: number,
  spiritY: number,
  now: number
): void {
  state.active = true;
  state.startedAt = now;
  state.mergeFromX = spiritX;
  state.mergeFromY = spiritY;
}

export function updateHoaThanSpiritFly(
  state: HoaThanSpiritFlyState,
  dt: number,
  now: number,
  isLv3Equipped: boolean,
  isMoving: boolean
): {
  isRaising: boolean;
  isLevitating: boolean;
  liftY: number;
  mistAlpha: number;
  mergeProgress: number;
} {
  if (state.active && (!isLv3Equipped || isMoving)) {
    state.active = false;
  }

  if (state.active) {
    const elapsed = Math.max(0, now - state.startedAt);
    const isRaising = elapsed < HOA_THAN_SPIRIT_RAISE_MS;
    const mergeProgress = Math.min(1, elapsed / HOA_THAN_SPIRIT_MERGE_MS);
    const ascendRaw = Math.min(1, Math.max(0, (elapsed - 160) / 1060));
    const ascendEase = 1 - Math.pow(1 - ascendRaw, 3);
    const hoverDrift =
      ascendRaw >= 0.98 ? Math.sin(now * 0.0032) * 1.6 : 0;
    state.liftY = HOA_THAN_SPIRIT_TARGET_LIFT * ascendEase + hoverDrift;

    const targetMist = isRaising ? 0.96 : 0.52;
    state.mistAlpha += (targetMist - state.mistAlpha) * Math.min(1, dt * 5);

    return {
      isRaising,
      isLevitating: true,
      liftY: state.liftY,
      mistAlpha: state.mistAlpha,
      mergeProgress,
    };
  }

  state.liftY = Math.max(0, state.liftY - dt * 115);
  state.mistAlpha = Math.max(0, state.mistAlpha - dt * 2.8);
  return {
    isRaising: false,
    isLevitating: state.liftY > 0.5,
    liftY: state.liftY,
    mistAlpha: state.mistAlpha,
    mergeProgress: 1,
  };
}

export function drawHoaThanGroundShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  liftY: number
): void {
  if (liftY <= 0.5) return;
  const shrink = Math.min(5, Math.round(liftY / 5.5));
  const rx = Math.max(6, 14 - shrink);
  const ry = Math.max(1.8, 3.2 - shrink * 0.25);
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.2)';
  ctx.beginPath();
  ctx.ellipse(Math.round(x - 0.5), Math.round(y + 1), rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Lv3 Spirit Fly: Crisp HD pixel fire ledge / row of flames ("bệ lửa / hàng lửa")
 * directly beneath the levitating character's lifted shoes, lifting them in mid-air.
 */
export function drawHoaThanSpiritFirePedestal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  liftY: number,
  tick: number,
  layer: 'back' | 'front'
): void {
  if (liftY <= 0.8) return;
  const pop = Math.min(1, liftY / 8);
  const cx = Math.round(x);
  const baseFeetY = Math.round(y - liftY);
  const step = Math.floor(tick / 110);

  ctx.save();

  if (layer === 'back') {
    const halfSpan = Math.max(6, Math.round(14 * pop));

    // Soft ember-glow under-cushion beneath the floating flame ledge
    ctx.globalAlpha = 0.34 * pop;
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(cx - halfSpan - 2, baseFeetY + 1, (halfSpan + 2) * 2, 4);
    ctx.globalAlpha = 0.24 * pop;
    ctx.fillStyle = '#F97316';
    ctx.fillRect(cx - halfSpan + 2, baseFeetY + 4, Math.max(6, (halfSpan - 2) * 2), 2);

    // Crisp horizontal row of HD pixel flame tongues lifting the shoes
    ctx.globalAlpha = 0.96 * pop;
    const cols = [-13, -9, -5, 0, 5, 9, 13];
    for (let i = 0; i < cols.length; i++) {
      const colX = cx + Math.round(cols[i] * pop);
      const wave = (step + i * 2) % 3;
      const distNorm = Math.abs(cols[i]) / 13;
      const h = Math.max(
        4,
        Math.round((9 - distNorm * 3 + (wave === 0 ? 2 : wave === 1 ? 0 : 1)) * pop)
      );
      const topY = baseFeetY - h + 3;

      // Dark crimson pixel outline frame
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(colX - 2, topY + 1, 5, h + 1);
      ctx.fillRect(colX - 1, topY, 3, 1);

      // Outer bright scarlet flame body
      ctx.fillStyle = (step + i) % 2 === 0 ? '#FF3B30' : '#DC2626';
      ctx.fillRect(colX - 1, topY + 1, 3, h);

      // Inner vibrant orange mid-flame
      ctx.fillStyle = '#F97316';
      ctx.fillRect(colX - 1, baseFeetY - Math.max(2, h - 4) + 2, 3, Math.max(2, h - 3));

      // Golden-yellow hot core along the standing ledge
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(colX - 1, baseFeetY - 1, 3, 3);
    }

    // Continuous luminous golden-cream core band directly supporting the soles
    const coreHW = Math.max(4, Math.round(11 * pop));
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(cx - coreHW, baseFeetY - 1, coreHW * 2, 3);
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(cx - Math.max(3, coreHW - 3), baseFeetY, Math.max(6, (coreHW - 3) * 2), 2);

    // Tiny downward thrust embers drifting under the fire pedestal
    for (let j = 0; j < 4; j++) {
      const p = (((tick / 680) + j * 0.25) % 1 + 1) % 1;
      const ex = cx + Math.round((j - 1.5) * 7 * pop + Math.sin(p * 6 + j) * 1.5);
      const ey = Math.round(baseFeetY + 4 + p * 8);
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.78 * pop;
      ctx.fillStyle = j % 2 === 0 ? '#FB923C' : '#FACC15';
      ctx.fillRect(ex, ey, 2, 1);
    }
  } else {
    // Foreground licking flame tips hugging the front lower rim of the shoes
    ctx.globalAlpha = 0.94 * pop;
    const fgCols = [-11, -6, -1, 4, 9];
    for (let i = 0; i < fgCols.length; i++) {
      const colX = cx + Math.round(fgCols[i] * pop);
      const wave = (step + i) % 3;
      const tipH = wave === 0 ? 4 : wave === 1 ? 3 : 2;
      const tipTop = baseFeetY - tipH + 2;

      ctx.fillStyle = '#DC2626';
      ctx.fillRect(colX - 1, tipTop + 1, 3, tipH);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(colX, tipTop, 2, tipH);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(colX, baseFeetY, 2, 1);
    }
  }

  ctx.restore();
}

export function drawHoaThanSpiritMistAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  liftY: number,
  tick: number,
  alpha: number,
  layer: 'back' | 'front'
): void {
  if (alpha <= 0.04) return;
  const cx = Math.round(x);
  const cy = Math.round(y - liftY - 32);
  const isFront = layer === 'front';

  ctx.save();
  // Two gentle spiraling red-orange fire-mist smoke ribbons encircling the levitating hero
  const strands = 3;
  for (let sIdx = 0; sIdx < strands; sIdx++) {
    const baseAng = tick * 0.0024 + (sIdx * Math.PI * 2) / strands;
    for (let seg = 0; seg < 9; seg++) {
      const ang = baseAng - seg * 0.24;
      const sinA = Math.sin(ang);
      if (isFront ? sinA < 0 : sinA >= 0) continue;
      const rx = 20 + Math.sin(seg * 0.5 + tick * 0.003) * 3;
      const vertSpread = (seg - 4) * 4.5 + sIdx * 3;
      const mx = Math.round(cx + Math.cos(ang) * rx);
      const my = Math.round(cy + vertSpread + sinA * 5);
      const fade = (1 - seg / 9) * (0.45 + 0.55 * Math.abs(sinA));

      ctx.globalAlpha = alpha * fade * 0.34;
      ctx.fillStyle = seg <= 2 ? '#FDBA74' : seg <= 5 ? '#FB923C' : '#EF4444';
      ctx.fillRect(mx - 1, my, seg <= 4 ? 4 : 3, 2);

      ctx.globalAlpha = alpha * fade * 0.52;
      ctx.fillStyle = seg === 0 ? '#FEF08A' : seg <= 3 ? '#F97316' : '#FF3B30';
      ctx.fillRect(mx, my, 2, 1);
    }
  }
  ctx.restore();
}

export function updateHoaThanSpirit(
  state: HoaThanSpiritState,
  dt: number,
  playerX: number,
  playerY: number,
  view: AvatarConfig['view'],
  isLv3Equipped: boolean,
  isStandingStill: boolean,
  flyMerge?: { active: boolean; mergeProgress: number; liftY: number }
): number {
  const freeTargetX = playerX + (view === 'back' ? -40 : 40);
  const freeTargetY = playerY - 64;

  if (flyMerge?.active) {
    // Swoop the Fire Spirit straight into the Staff of Homa head when Lv3 Spirit Fly activates!
    const staffTipX = playerX + (view === 'back' ? 25 : -25);
    const staffTipY = playerY - flyMerge.liftY - 106;
    const p = flyMerge.mergeProgress;
    const ease = p * p * (3 - 2 * p);
    const startX = state.initialized ? state.x : freeTargetX;
    const startY = state.initialized ? state.y : freeTargetY;
    state.x = startX + (staffTipX - startX) * Math.min(1, dt * 11 + ease * 0.35);
    state.y = startY + (staffTipY - startY) * Math.min(1, dt * 11 + ease * 0.35);
    state.initialized = true;
    state.stillMs = 0;
    state.alpha = p >= 0.96 ? 0 : Math.max(0, 1 - p * 0.85);
    return state.alpha;
  }

  if (!state.initialized) {
    state.x = freeTargetX;
    state.y = freeTargetY;
    state.initialized = true;
  } else {
    const follow = Math.min(1, dt * 5.8);
    state.x += (freeTargetX - state.x) * follow;
    state.y += (freeTargetY - state.y) * follow;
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
    state.alpha = Math.max(0, state.alpha - dt * 2.8);
  }
  return state.alpha;
}

const SPIRIT_PALETTE: Record<string, string> = {
  o: '#7F1D1D', // Warm fiery dark crimson outline (never muddy brown)
  d: '#B91C1C', // Deep scarlet flame edge
  r: '#EF4444', // Bright flame red
  f: '#F97316', // Radiant orange
  a: '#FB923C', // Soft tangerine highlight
  y: '#FACC15', // Golden flame core
  c: '#FEF9C3', // Creamy sun-gold face
  k: '#1E1010', // Crisp dark eye iris
  w: '#FFFFFF', // Glossy eye catchlight
  p: '#FB7185', // Cute rosy coral cheek
};

// Rich 21x25 HD Pixel Fire Spirit (3 low-FPS animated frames of dancing flame crest & wings!)
const SPIRIT_FRAMES: [string[], string[], string[]] = [
  [
    '.........r...........',
    '........orf..........',
    '........dfyro........',
    '.......oryyyro.......',
    '......orfycyfro......',
    '.....odfycccyfdo.....',
    '....orfycccccyfro....',
    '..o.dfyccwwwccyfd.o..',
    '.oroofyccwkwccyfooro.',
    '.dfodfycckkkccyfdofd.',
    '.fyodfycwcccwcyfdoyf.',
    '.ryoofpcccccccpfooyr.',
    '.odfofycccccccyfofdo.',
    '..orffycccycccyffro..',
    '...odfyycccccryfdo...',
    '....odfyycccyyfdo....',
    '....orfyyyyyyyfro....',
    '.....odfrfffrfdo.....',
    '......odrfffrdo......',
    '.......odrfrdo.......',
    '........odfdo........',
    '........drfrd........',
    '.........rfr.........',
    '..........f..........',
    '.....................',
  ],
  [
    '..........r..........',
    '.........fro.........',
    '........orfyd........',
    '.......oryyyro.......',
    '......orfycyfro......',
    '.....odfycccyfdo.....',
    '....orfycccccyfro....',
    '.o..dfyccwwwccyfd..o.',
    'oro.ofyccwkwccyfo.oro',
    'dfrodfycckkkccyfdorfd',
    'fyrodfycwcccwcyfdoryf',
    '.ryoofpcccccccpfooyr.',
    '.odfofycccccccyfofdo.',
    '..orffycccycccyffro..',
    '...odfyycccccryfdo...',
    '....odfyycccyyfdo....',
    '....orfyyyyyyyfro....',
    '.....odfrfffrfdo.....',
    '......odrfffrdo......',
    '.......odrfrdo.......',
    '........odfdo........',
    '........drfrd........',
    '.........rfr.........',
    '.........r...........',
    '.....................',
  ],
  [
    '...........r.........',
    '..........fro........',
    '........oryfd........',
    '.......oryyyro.......',
    '......orfycyfro......',
    '.....odfycccyfdo.....',
    '....orfycccccyfro....',
    '..o.dfyccwwwccyfd.o..',
    '.oroofyccwkwccyfooro.',
    '.dfodfycckkkccyfdofd.',
    '.fyodfycwcccwcyfdoyf.',
    '.ryoofpcccccccpfooyr.',
    '.odfofycccccccyfofdo.',
    '..orffycccycccyffro..',
    '...odfyycccccryfdo...',
    '....odfyycccyyfdo....',
    '....orfyyyyyyyfro....',
    '.....odfrfffrfdo.....',
    '......odrfffrdo......',
    '.......odrfrdo.......',
    '........odfdo........',
    '........drfrd........',
    '.........rfr.........',
    '...........r.........',
    '.....................',
  ],
];

/**
 * Lv3 Exclusive: Larger HD Pixel Fire Spirit companion hovering cleanly beside the player
 * and gently bobbing in mid-air whenever standing still.
 */
export function drawHoaThanLv3Spirit(
  ctx: CanvasRenderingContext2D,
  spirit: HoaThanSpiritState,
  tick: number
): void {
  if (spirit.alpha <= 0.04) return;
  const bobY = Math.sin(tick * 0.0046) * 3.4;
  const swayX = Math.cos(tick * 0.0026) * 1.3;
  const cx = Math.round(spirit.x + swayX);
  const cy = Math.round(spirit.y + bobY);
  const frameIdx = Math.floor(tick / 160) % 3;
  const rows = SPIRIT_FRAMES[frameIdx];

  ctx.save();

  // Warm soft red-orange flame-mist aura behind the spirit (zero shadowBlur!)
  const pulse = 0.6 + 0.4 * Math.sin(tick * 0.0055);
  ctx.globalAlpha = spirit.alpha * 0.2 * pulse;
  ctx.fillStyle = '#F97316';
  ctx.fillRect(cx - 10, cy - 9, 21, 18);
  ctx.globalAlpha = spirit.alpha * 0.14 * pulse;
  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(cx - 7, cy - 11, 15, 22);

  // Crisp 21x25 HD Pixel Fire Spirit sprite
  ctx.globalAlpha = spirit.alpha * 0.97;
  const topY = cy - 12;
  const leftX = cx - 10;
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

  // Soft rising translucent fire-smoke wisps above the spirit's flame crest
  for (let i = 0; i < 3; i++) {
    const p = (((tick / 1200) + i * 0.33) % 1 + 1) % 1;
    const sx = Math.round(
      cx + (i - 1) * 4 + Math.sin(p * Math.PI * 2 + i) * 1.8
    );
    const sy = Math.round(topY - p * 10);
    const sAlpha = spirit.alpha * Math.sin(p * Math.PI) * 0.48;
    if (sAlpha > 0.04) {
      ctx.globalAlpha = sAlpha;
      ctx.fillStyle = i === 1 ? '#FEF08A' : '#FB923C';
      ctx.fillRect(sx, sy, 2, 1);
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

// ===== MERGED FROM: src/engine/ritaEscanorVfx.ts =====
export type RitaEscanorLevel = 1 | 2 | 3;

export const RITA_ESCANOR_LV1_DURATION_MS = 8200; // 0.7s extend + 7.0s sun orb hold + 0.5s fade
export const RITA_ESCANOR_LV2_DURATION_MS = 11700; // 1.15s launch + 3 heavy cleaves w/ ground fire scars + colossal 2x sun hold
export const RITA_ESCANOR_LV3_DURATION_MS = 12000; // 1.15s launch + 5 ultra-heavy cleaves + volcanic earth rupture + 3x sun splitting in half top-to-bottom

export interface RitaEscanorCastState {
  active: boolean;
  startedAt: number;
  tier: RitaEscanorLevel;
}

export interface RitaEscanorPoseMetrics {
  bodyY: number;
  headY: number;
  leftHandX: number;
  leftHandY: number;
  rightHandX: number;
  rightHandY: number;
  axeAngle: number;
}

interface StrikeSpec {
  start: number;
  windupEnd: number;
  impact: number;
  end: number;
  reverse?: boolean;
  heavy?: boolean;
}

// Lv2: 3 powerful forward cleaves leaving fiery ground scars
const LV2_STRIKES: ReadonlyArray<StrikeSpec> = [
  { start: 2150, windupEnd: 2450, impact: 2600, end: 2900 },
  { start: 2900, windupEnd: 3200, impact: 3350, end: 3650, reverse: true },
  { start: 3650, windupEnd: 4000, impact: 4160, end: 4550, heavy: true },
];

// Lv3: 5 ferocious forward cleaves carving scars after each hit -> colossal earth rupture on #5
const LV3_STRIKES: ReadonlyArray<StrikeSpec> = [
  { start: 1350, windupEnd: 1580, impact: 1710, end: 1950 },
  { start: 1950, windupEnd: 2180, impact: 2310, end: 2550, reverse: true },
  { start: 2550, windupEnd: 2780, impact: 2910, end: 3150 },
  { start: 3150, windupEnd: 3380, impact: 3510, end: 3750, reverse: true },
  { start: 3750, windupEnd: 4080, impact: 4260, end: 4650, heavy: true },
];

export function getRitaEscanorLevelFromHandId(handId: HandId): RitaEscanorLevel {
  if (handId === 'rita_escanor_lv3') return 3;
  if (handId === 'rita_escanor_lv2') return 2;
  return 1;
}

export function getRitaEscanorCastDurationMs(tier: RitaEscanorLevel): number {
  if (tier === 3) return RITA_ESCANOR_LV3_DURATION_MS;
  if (tier === 2) return RITA_ESCANOR_LV2_DURATION_MS;
  return RITA_ESCANOR_LV1_DURATION_MS;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function easeOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - (1 - c) * (1 - c);
}

function easeInQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c;
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function computeSlashPose(
  e: number,
  strikes: ReadonlyArray<StrikeSpec>,
  isBack: boolean
): RitaEscanorPoseMetrics | null {
  const sign = isBack ? 1 : -1;
  const axeSideX = isBack ? 70 : 25;
  const freeSideX = isBack ? 31 : 65;

  for (let i = 0; i < strikes.length; i++) {
    const st = strikes[i];
    if (e < st.start || e >= st.end) continue;

    const powerBoost = st.heavy ? 1.22 : 1.0;
    const revBias = st.reverse ? -0.18 : 0.0;

    // 1. Deep windup: haul Rhitta far back behind shoulder & lift torso
    if (e < st.windupEnd) {
      const t = easeInOutQuad((e - st.start) / (st.windupEnd - st.start));
      const windAngle = -sign * (0.76 * powerBoost + revBias);
      const axX = axeSideX - sign * Math.round(lerp(0, 6, t));
      const axY = Math.round(lerp(60, 42, t));
      const fxX = freeSideX + sign * Math.round(lerp(0, 4, t));
      const fxY = Math.round(lerp(68, 66, t));
      return {
        bodyY: Math.round(lerp(0, -2, t)),
        headY: Math.round(lerp(0, -2, t)),
        leftHandX: isBack ? fxX : axX,
        leftHandY: isBack ? fxY : axY,
        rightHandX: isBack ? axX : fxX,
        rightHandY: isBack ? axY : fxY,
        axeAngle: lerp(sign * 1.1, windAngle, t),
      };
    }

    // 2. Violent lightning-fast cleave forward & down!
    if (e < st.impact) {
      const t = easeInQuad((e - st.windupEnd) / (st.impact - st.windupEnd));
      const windAngle = -sign * (0.76 * powerBoost + revBias);
      const slamAngle = sign * (1.92 + (st.heavy ? 0.14 : 0));
      const axX = axeSideX + sign * Math.round(lerp(-6, st.heavy ? 10 : 8, t));
      const axY = Math.round(lerp(42, 76, t));
      const fxX = freeSideX - sign * Math.round(lerp(-4, 5, t));
      const fxY = Math.round(lerp(66, 73, t));
      return {
        bodyY: Math.round(lerp(-2, st.heavy ? 3 : 2, t)),
        headY: Math.round(lerp(-2, st.heavy ? 3 : 2, t)),
        leftHandX: isBack ? fxX : axX,
        leftHandY: isBack ? fxY : axY,
        rightHandX: isBack ? axX : fxX,
        rightHandY: isBack ? axY : fxY,
        axeAngle: lerp(windAngle, slamAngle, t),
      };
    }

    // 3. Heavy follow-through recoil at end of strike
    const recT = easeOutQuad((e - st.impact) / (st.end - st.impact));
    const slamAngle = sign * (1.92 + (st.heavy ? 0.14 : 0));
    const holdAngle = sign * (st.heavy ? 1.72 : 1.48);
    const axX = axeSideX + sign * Math.round(lerp(st.heavy ? 10 : 8, 5, recT));
    const axY = Math.round(lerp(76, 73, recT));
    const fxX = freeSideX - sign * Math.round(lerp(5, 3, recT));
    const fxY = Math.round(lerp(73, 71, recT));
    return {
      bodyY: Math.round(lerp(st.heavy ? 3 : 2, 1, recT)),
      headY: Math.round(lerp(st.heavy ? 3 : 2, 1, recT)),
      leftHandX: isBack ? fxX : axX,
      leftHandY: isBack ? fxY : axY,
      rightHandX: isBack ? axX : fxX,
      rightHandY: isBack ? axY : fxY,
      axeAngle: lerp(slamAngle, holdAngle, recT),
    };
  }
  return null;
}

/**
 * Character limb & Rhitta orientation metrics across Cấp 1 / 2 / 3 actions.
 * Note: In front view, Rhitta is gripped in the LEFT hand (x≈25, y≈67);
 *       in back view, Rhitta is gripped in the RIGHT hand (x≈70, y≈67).
 */
export function getRitaEscanorPoseMetrics(
  elapsedMs: number,
  tier: RitaEscanorLevel,
  view: ViewDirection
): RitaEscanorPoseMetrics {
  const isBack = view === 'back';
  const duration = getRitaEscanorCastDurationMs(tier);
  const e = Math.max(0, Math.min(duration, elapsedMs));

  const restAxeAngle = isBack ? 0.52 : -0.52;
  const restLeftX = isBack ? 33 : 25;
  const restLeftY = isBack ? 73 : 67;
  const restRightX = isBack ? 70 : 62;
  const restRightY = isBack ? 67 : 73;
  const sign = isBack ? 1 : -1;

  if (tier === 1) {
    const reachT =
      e < 700
        ? easeOutQuad(e / 700)
        : e > duration - 500
          ? 1 - easeOutQuad((e - (duration - 500)) / 500)
          : 1;

    if (!isBack) {
      return {
        bodyY: 0,
        headY: 0,
        leftHandX: Math.round(lerp(restLeftX, 24, reachT)),
        leftHandY: Math.round(lerp(restLeftY, 68, reachT)),
        rightHandX: Math.round(lerp(restRightX, 74, reachT)),
        rightHandY: Math.round(lerp(restRightY, 56, reachT)),
        axeAngle: lerp(restAxeAngle, -0.44, reachT),
      };
    } else {
      return {
        bodyY: 0,
        headY: 0,
        leftHandX: Math.round(lerp(restLeftX, 21, reachT)),
        leftHandY: Math.round(lerp(restLeftY, 56, reachT)),
        rightHandX: Math.round(lerp(restRightX, 71, reachT)),
        rightHandY: Math.round(lerp(restRightY, 68, reachT)),
        axeAngle: lerp(restAxeAngle, 0.44, reachT),
      };
    }
  }

  if (tier === 2) {
    // 0..1150ms: Both arms hoisted skyward summoning the colossal 2x Cruel Sun
    if (e < 1150) {
      const raiseT = easeOutQuad(Math.min(1, e / 850));
      return {
        bodyY: Math.round(-raiseT * 1),
        headY: Math.round(-raiseT * 1),
        leftHandX: Math.round(lerp(restLeftX, isBack ? 29 : 27, raiseT)),
        leftHandY: Math.round(lerp(restLeftY, 43, raiseT)),
        rightHandX: Math.round(lerp(restRightX, isBack ? 68 : 66, raiseT)),
        rightHandY: Math.round(lerp(restRightY, 43, raiseT)),
        axeAngle: lerp(restAxeAngle, sign * 0.16, raiseT),
      };
    }

    // 1150..2150ms: Sun blazes overhead; transition into primed battle stance
    if (e < 2150) {
      const t = easeInOutQuad((e - 1150) / 1000);
      return {
        bodyY: -1,
        headY: -1,
        leftHandX: Math.round(lerp(isBack ? 29 : 27, isBack ? 32 : 25, t)),
        leftHandY: Math.round(lerp(43, isBack ? 68 : 54, t)),
        rightHandX: Math.round(lerp(isBack ? 68 : 66, isBack ? 70 : 64, t)),
        rightHandY: Math.round(lerp(43, isBack ? 54 : 68, t)),
        axeAngle: lerp(sign * 0.16, sign * 0.4, t),
      };
    }

    // 2150..4550ms: 3 mighty forward cleaves
    const slashPose = computeSlashPose(e, LV2_STRIKES, isBack);
    if (slashPose) return slashPose;

    // 4550..11200ms: Heroic grounded post-slash stance while Sun blazes & ground scars smolder
    if (e < 11200) {
      return {
        bodyY: 1,
        headY: 1,
        leftHandX: isBack ? 32 : 29,
        leftHandY: isBack ? 71 : 73,
        rightHandX: isBack ? 66 : 64,
        rightHandY: isBack ? 73 : 71,
        axeAngle: sign * 1.66,
      };
    }

    // 11200..11700ms: Return smoothly to rest
    const outT = easeOutQuad((e - 11200) / 500);
    return {
      bodyY: Math.round(lerp(1, 0, outT)),
      headY: Math.round(lerp(1, 0, outT)),
      leftHandX: Math.round(lerp(isBack ? 32 : 29, restLeftX, outT)),
      leftHandY: Math.round(lerp(isBack ? 71 : 73, restLeftY, outT)),
      rightHandX: Math.round(lerp(isBack ? 66 : 64, restRightX, outT)),
      rightHandY: Math.round(lerp(isBack ? 73 : 71, restRightY, outT)),
      axeAngle: lerp(sign * 1.66, restAxeAngle, outT),
    };
  }

  // Tier 3 (12000ms):
  //  0..1150ms: Fast fierce two-arm raise overhead launching 3x Sun high
  if (e < 1150) {
    const t = easeOutQuad(Math.min(1, e / 640));
    return {
      bodyY: Math.round(-t * 1),
      headY: Math.round(-t * 1),
      leftHandX: Math.round(lerp(restLeftX, isBack ? 30 : 27, t)),
      leftHandY: Math.round(lerp(restLeftY, 42, t)),
      rightHandX: Math.round(lerp(restRightX, isBack ? 68 : 66, t)),
      rightHandY: Math.round(lerp(restRightY, 42, t)),
      axeAngle: lerp(restAxeAngle, sign * 0.14, t),
    };
  }

  //  1150..1350ms: Snap free arm to battle brace for the 5-cleave barrage
  if (e < 1350) {
    const t = easeInOutQuad((e - 1150) / 200);
    return {
      bodyY: -1,
      headY: -1,
      leftHandX: Math.round(lerp(isBack ? 30 : 27, isBack ? 32 : 25, t)),
      leftHandY: Math.round(lerp(42, isBack ? 68 : 50, t)),
      rightHandX: Math.round(lerp(isBack ? 68 : 66, isBack ? 70 : 64, t)),
      rightHandY: Math.round(lerp(42, isBack ? 50 : 68, t)),
      axeAngle: lerp(sign * 0.14, sign * 0.2, t),
    };
  }

  //  1350..4650ms: 5 ferocious forward cleaves!
  const slashPose = computeSlashPose(e, LV3_STRIKES, isBack);
  if (slashPose) return slashPose;

  //  4650..11350ms: Dominant earth-splitting aftermath stance while Sun splits cleanly in two overhead
  if (e < 11350) {
    return {
      bodyY: 1,
      headY: 1,
      leftHandX: isBack ? 32 : 29,
      leftHandY: isBack ? 71 : 74,
      rightHandX: isBack ? 66 : 64,
      rightHandY: isBack ? 74 : 71,
      axeAngle: sign * 1.72,
    };
  }

  //  11350..12000ms: Return smoothly to rest
  const outT = easeOutQuad((e - 11350) / 650);
  return {
    bodyY: Math.round(lerp(1, 0, outT)),
    headY: Math.round(lerp(1, 0, outT)),
    leftHandX: Math.round(lerp(isBack ? 32 : 29, restLeftX, outT)),
    leftHandY: Math.round(lerp(isBack ? 71 : 74, restLeftY, outT)),
    rightHandX: Math.round(lerp(isBack ? 66 : 64, restRightX, outT)),
    rightHandY: Math.round(lerp(isBack ? 74 : 71, restRightY, outT)),
    axeAngle: lerp(sign * 1.72, restAxeAngle, outT),
  };
}

function quantizeStrikesFrame(
  e: number,
  strikes: ReadonlyArray<StrikeSpec>,
  baseFrameOffset: number
): { pFrame: number; pSampleTick: number } | null {
  for (let i = 0; i < strikes.length; i++) {
    const st = strikes[i];
    if (e < st.start || e >= st.end) continue;
    const fBase = baseFrameOffset + i * 4;
    if (e < st.windupEnd) {
      return { pFrame: fBase, pSampleTick: st.windupEnd - 25 };
    }
    if (e < st.impact) {
      return {
        pFrame: fBase + 1,
        pSampleTick: Math.round((st.windupEnd + st.impact) * 0.5),
      };
    }
    if (e < st.impact + (st.end - st.impact) * 0.45) {
      return { pFrame: fBase + 2, pSampleTick: st.impact + 18 };
    }
    return {
      pFrame: fBase + 3,
      pSampleTick: Math.round(st.impact + (st.end - st.impact) * 0.72),
    };
  }
  return null;
}

/**
 * Compact sprite cache keyframes for renderBase2ToCanvas so map sprite caches remain small & crisp.
 */
export function computeRitaEscanorCastFrame(
  elapsedMs: number,
  tier: RitaEscanorLevel
): { pFrame: number; pSampleTick: number } {
  const duration = getRitaEscanorCastDurationMs(tier);
  const e = Math.max(0, Math.min(duration - 1, elapsedMs));

  if (tier === 1) {
    if (e < 700) {
      const idx = Math.min(2, Math.floor((e / 700) * 3));
      return { pFrame: idx, pSampleTick: idx * 230 + 115 };
    }
    if (e < duration - 500) {
      return { pFrame: 3, pSampleTick: 1800 };
    }
    return { pFrame: 4, pSampleTick: duration - 220 };
  }

  if (tier === 2) {
    if (e < 1150) {
      const idx = Math.min(3, Math.floor((e / 1150) * 4));
      return { pFrame: idx, pSampleTick: idx * 260 + 130 };
    }
    if (e < 2150) {
      const idx = e < 1750 ? 4 : 5;
      return { pFrame: idx, pSampleTick: idx === 4 ? 1450 : 1960 };
    }
    const sf = quantizeStrikesFrame(e, LV2_STRIKES, 6);
    if (sf) return sf;
    if (e < 11200) return { pFrame: 18, pSampleTick: 6500 };
    return { pFrame: 19, pSampleTick: 11480 };
  }

  // Tier 3 (12000ms)
  if (e < 1150) {
    const idx = Math.min(3, Math.floor((e / 1150) * 4));
    return { pFrame: idx, pSampleTick: idx * 240 + 120 };
  }
  if (e < 1350) {
    return { pFrame: 4, pSampleTick: 1260 };
  }
  const sf3 = quantizeStrikesFrame(e, LV3_STRIKES, 5);
  if (sf3) return sf3;
  if (e < 11350) return { pFrame: 25, pSampleTick: 7000 };
  return { pFrame: 26, pSampleTick: 11700 };
}

// ============================================================================
// EPIC SOLAR / CLEAVE / EARTH-RUPTURE WEB AUDIO SFX (NO PIANO CHIMES!)
// ============================================================================

function createNoiseBuffer(ctx: AudioContext, seconds = 1.6): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    // Slight warm pink/brownish tilt so fire & rumbles feel deep and weighty
    last = (last + 0.18 * white) / 1.18;
    data[i] = white * 0.55 + last * 0.75;
  }
  return buf;
}

function scheduleSolarIgnitionRoar(
  ctx: AudioContext,
  noiseBuf: AudioBuffer,
  startAt: number,
  durationSec: number,
  gainPeak: number
): void {
  // 1) Fiery solar plasma whoosh
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  noise.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(1.1, startAt);
  bp.frequency.setValueAtTime(190, startAt);
  bp.frequency.exponentialRampToValueAtTime(760, startAt + durationSec * 0.35);
  bp.frequency.exponentialRampToValueAtTime(260, startAt + durationSec);

  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.001, startAt);
  ng.gain.linearRampToValueAtTime(gainPeak, startAt + durationSec * 0.22);
  ng.gain.exponentialRampToValueAtTime(0.001, startAt + durationSec);

  noise.connect(bp);
  bp.connect(ng);
  ng.connect(ctx.destination);
  noise.start(startAt);
  noise.stop(startAt + durationSec + 0.05);

  // 2) Deep warm bass swell
  const sub = ctx.createOscillator();
  const subLp = ctx.createBiquadFilter();
  subLp.type = 'lowpass';
  subLp.frequency.setValueAtTime(240, startAt);
  const sg = ctx.createGain();
  sub.type = 'sawtooth';
  sub.frequency.setValueAtTime(62, startAt);
  sub.frequency.exponentialRampToValueAtTime(108, startAt + durationSec * 0.6);
  sg.gain.setValueAtTime(0.001, startAt);
  sg.gain.linearRampToValueAtTime(gainPeak * 0.75, startAt + durationSec * 0.3);
  sg.gain.exponentialRampToValueAtTime(0.001, startAt + durationSec);
  sub.connect(subLp);
  subLp.connect(sg);
  sg.connect(ctx.destination);
  sub.start(startAt);
  sub.stop(startAt + durationSec + 0.05);
}

function scheduleHeavyCleaveSound(
  ctx: AudioContext,
  noiseBuf: AudioBuffer,
  whooshAt: number,
  impactAt: number,
  power: number
): void {
  // 1) Razor-heavy axe wind slice (bandpass sweep downward)
  const sliceNoise = ctx.createBufferSource();
  sliceNoise.buffer = noiseBuf;
  const sliceBp = ctx.createBiquadFilter();
  sliceBp.type = 'bandpass';
  sliceBp.Q.setValueAtTime(1.8, whooshAt);
  sliceBp.frequency.setValueAtTime(1650, whooshAt);
  sliceBp.frequency.exponentialRampToValueAtTime(260, whooshAt + 0.22);

  const sliceGain = ctx.createGain();
  sliceGain.gain.setValueAtTime(0.001, whooshAt);
  sliceGain.gain.linearRampToValueAtTime(0.13 * power, whooshAt + 0.05);
  sliceGain.gain.exponentialRampToValueAtTime(0.001, whooshAt + 0.24);
  sliceNoise.connect(sliceBp);
  sliceBp.connect(sliceGain);
  sliceGain.connect(ctx.destination);
  sliceNoise.start(whooshAt);
  sliceNoise.stop(whooshAt + 0.26);

  // 2) Heavy impact bass thump + fiery ground crunch
  const thud = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thud.type = 'triangle';
  thud.frequency.setValueAtTime(135 * Math.min(1.15, power), impactAt);
  thud.frequency.exponentialRampToValueAtTime(32, impactAt + 0.28);
  thudGain.gain.setValueAtTime(0.001, impactAt);
  thudGain.gain.linearRampToValueAtTime(0.22 * power, impactAt + 0.015);
  thudGain.gain.exponentialRampToValueAtTime(0.001, impactAt + 0.32);
  thud.connect(thudGain);
  thudGain.connect(ctx.destination);
  thud.start(impactAt);
  thud.stop(impactAt + 0.34);

  // Crisp fiery earth blast at slash hit
  const crunch = ctx.createBufferSource();
  crunch.buffer = noiseBuf;
  const crunchLp = ctx.createBiquadFilter();
  crunchLp.type = 'lowpass';
  crunchLp.frequency.setValueAtTime(1100, impactAt);
  crunchLp.frequency.exponentialRampToValueAtTime(220, impactAt + 0.28);
  const crunchGain = ctx.createGain();
  crunchGain.gain.setValueAtTime(0.001, impactAt);
  crunchGain.gain.linearRampToValueAtTime(0.15 * power, impactAt + 0.018);
  crunchGain.gain.exponentialRampToValueAtTime(0.001, impactAt + 0.3);
  crunch.connect(crunchLp);
  crunchLp.connect(crunchGain);
  crunchGain.connect(ctx.destination);
  crunch.start(impactAt);
  crunch.stop(impactAt + 0.32);
}

function scheduleEarthRuptureAndSunSplitSound(
  ctx: AudioContext,
  noiseBuf: AudioBuffer,
  ruptureAt: number,
  splitStartAt: number
): void {
  // 1) Massive seismic ground-split rumble + stone fracture cracks
  const quake = ctx.createOscillator();
  const quakeLp = ctx.createBiquadFilter();
  quakeLp.type = 'lowpass';
  quakeLp.frequency.setValueAtTime(160, ruptureAt);
  const quakeGain = ctx.createGain();
  quake.type = 'sawtooth';
  quake.frequency.setValueAtTime(76, ruptureAt);
  quake.frequency.exponentialRampToValueAtTime(26, ruptureAt + 1.4);
  quakeGain.gain.setValueAtTime(0.001, ruptureAt);
  quakeGain.gain.linearRampToValueAtTime(0.18, ruptureAt + 0.05);
  quakeGain.gain.exponentialRampToValueAtTime(0.001, ruptureAt + 1.5);
  quake.connect(quakeLp);
  quakeLp.connect(quakeGain);
  quakeGain.connect(ctx.destination);
  quake.start(ruptureAt);
  quake.stop(ruptureAt + 1.55);

  // Cascading rock cracks tearing outward
  for (let c = 0; c < 3; c++) {
    const t0 = ruptureAt + c * 0.14;
    const rock = ctx.createBufferSource();
    rock.buffer = noiseBuf;
    const rockBp = ctx.createBiquadFilter();
    rockBp.type = 'bandpass';
    rockBp.Q.setValueAtTime(2.6, t0);
    rockBp.frequency.setValueAtTime(740 - c * 150, t0);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.001, t0);
    rg.gain.linearRampToValueAtTime(0.14 - c * 0.025, t0 + 0.015);
    rg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    rock.connect(rockBp);
    rockBp.connect(rg);
    rg.connect(ctx.destination);
    rock.start(t0);
    rock.stop(t0 + 0.24);
  }

  // 2) Giant Sun bisecting crack + plasma vent hiss as it splits in half downward
  const crackTimes = [splitStartAt, splitStartAt + 1.6, splitStartAt + 3.4, splitStartAt + 5.1];
  for (let i = 0; i < crackTimes.length; i++) {
    const t = crackTimes[i];
    const snap = ctx.createBufferSource();
    snap.buffer = noiseBuf;
    const snapBp = ctx.createBiquadFilter();
    snapBp.type = 'bandpass';
    snapBp.Q.setValueAtTime(3.2, t);
    snapBp.frequency.setValueAtTime(1950 - i * 240, t);
    snapBp.frequency.exponentialRampToValueAtTime(420, t + 0.34);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.001, t);
    sg.gain.linearRampToValueAtTime(0.095 + (i === 3 ? 0.04 : 0), t + 0.02);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    snap.connect(snapBp);
    snapBp.connect(sg);
    sg.connect(ctx.destination);
    snap.start(t);
    snap.stop(t + 0.45);
  }
}

/**
 * Visceral solar roar, heavy blade cleaves, earth-split cracks, and sun-split plasma Web Audio SFX.
 */
export function playRitaEscanorCastSound(tier: RitaEscanorLevel): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const noiseBuf = createNoiseBuffer(ctx, 1.8);

    if (tier === 1) {
      scheduleSolarIgnitionRoar(ctx, noiseBuf, now + 0.03, 1.35, 0.085);
      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 2200);
      return;
    }

    if (tier === 2) {
      // Colossal sun launch roar
      scheduleSolarIgnitionRoar(ctx, noiseBuf, now + 0.03, 1.55, 0.1);
      // 3 heavy cleaves synced exactly with LV2_STRIKES
      for (let i = 0; i < LV2_STRIKES.length; i++) {
        const st = LV2_STRIKES[i];
        scheduleHeavyCleaveSound(
          ctx,
          noiseBuf,
          now + st.windupEnd / 1000,
          now + st.impact / 1000,
          st.heavy ? 1.18 : 0.92 + i * 0.06
        );
      }
      window.setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 5500);
      return;
    }

    // Tier 3: Giant Sun ignition + 5 brutal cleaves + earth rupture + sun bisecting crack
    scheduleSolarIgnitionRoar(ctx, noiseBuf, now + 0.02, 1.35, 0.115);
    for (let i = 0; i < LV3_STRIKES.length; i++) {
      const st = LV3_STRIKES[i];
      scheduleHeavyCleaveSound(
        ctx,
        noiseBuf,
        now + st.windupEnd / 1000,
        now + st.impact / 1000,
        st.heavy ? 1.35 : 0.96 + i * 0.05
      );
    }
    scheduleEarthRuptureAndSunSplitSound(ctx, noiseBuf, now + 4.26, now + 4.55);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 12500);
  } catch {
    // Audio optional
  }
}

// ============================================================================
// PASSIVE IN-WORLD BLADE SHIMMER + TIER 2/3 GOLDEN FLAME & LIGHTNING SPARKS
// ============================================================================

function toAxeWorldPoint(
  hx: number,
  hy: number,
  bladeSide: number,
  angle: number,
  u: number,
  v: number
): [number, number] {
  const shaftDx = Math.sin(angle);
  const shaftDy = -Math.cos(angle);
  const perpX = Math.cos(angle);
  const perpY = Math.sin(angle);
  const su = u * bladeSide;
  return [
    Math.round(hx + su * perpX + v * shaftDx),
    Math.round(hy + su * perpY + v * shaftDy),
  ];
}

/**
 * Drawn in BASE2 unpadded coordinates (inside premiumEffects.ts).
 * - Lv1+: Glossy sweeping light flash + crisp diamond glints along Rhitta's crescent blade
 * - Lv2+: Tasteful golden flame wisps + periodic subtle lightning-fire spark at the axe head
 */
export function drawRitaEscanorPassiveGlintAndSparks(
  ctx: CanvasRenderingContext2D,
  level: RitaEscanorLevel,
  hx: number,
  hy: number,
  bladeSide: number,
  angle: number,
  tick: number,
  isCast: boolean
): void {
  ctx.save();

  // 1. ALL TIERS: Sweeping glossy shine & crisp 4-point glints along the crescent edge
  const sweepCycle = ((tick % 2400) + 2400) % 2400;
  if (sweepCycle < 580) {
    const p = sweepCycle / 580;
    const sweepV = 48 - p * 34;
    const sweepU = 17 + Math.sin(p * Math.PI) * 8.5;
    const [gx, gy] = toAxeWorldPoint(hx, hy, bladeSide, angle, sweepU, sweepV);
    const fade = Math.sin(p * Math.PI);
    ctx.globalAlpha = 0.88 * fade;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(gx - 1, gy, 3, 1);
    ctx.fillRect(gx, gy - 1, 1, 3);
    if (fade > 0.5) {
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(gx - 2, gy, 1, 1);
      ctx.fillRect(gx + 2, gy, 1, 1);
      ctx.fillRect(gx, gy - 2, 1, 1);
      ctx.fillRect(gx, gy + 2, 1, 1);
    }
  }

  const glintA = ((tick + 400) % 1900) / 1900;
  if (glintA < 0.24) {
    const aFade = Math.sin((glintA / 0.24) * Math.PI);
    const [sx, sy] = toAxeWorldPoint(hx, hy, bladeSide, angle, 24.5, 31);
    ctx.globalAlpha = 0.92 * aFade;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 1, sy, 3, 1);
    ctx.fillRect(sx, sy - 1, 1, 3);
  }
  const glintB = ((tick + 1250) % 2100) / 2100;
  if (glintB < 0.22) {
    const bFade = Math.sin((glintB / 0.22) * Math.PI);
    const [sx, sy] = toAxeWorldPoint(hx, hy, bladeSide, angle, 19.5, 19);
    ctx.globalAlpha = 0.86 * bFade;
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(sx - 1, sy, 3, 1);
    ctx.fillRect(sx, sy - 1, 1, 3);
  }

  // 2. LV2 & LV3: Golden flame wisps + occasional subtle lightning-fire sparks on axe head
  if (level >= 2) {
    const wispCount = level === 3 ? 4 : 3;
    const anchors: ReadonlyArray<[number, number]> = [
      [18, 43],
      [23, 30],
      [14, 21],
      [2, 47],
    ];
    for (let i = 0; i < wispCount; i++) {
      const phase = ((tick / (780 + i * 110) + i * 0.29) % 1 + 1) % 1;
      const [au, av] = anchors[i];
      const [bx, by] = toAxeWorldPoint(hx, hy, bladeSide, angle, au, av);
      const wx = Math.round(bx + Math.sin(phase * Math.PI * 2 + i) * 1.4);
      const wy = Math.round(by - phase * (isCast ? 9 : 6.5));
      const a = Math.sin(phase * Math.PI) * 0.78;
      if (a <= 0.1) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = phase < 0.45 ? '#FACC15' : '#FB923C';
      ctx.fillRect(wx, wy, 2, 2);
      if (phase < 0.55) {
        ctx.fillStyle = '#FEF9C3';
        ctx.fillRect(wx, wy, 1, 1);
      }
    }

    const sparkCycle = ((tick % 2700) + 2700) % 2700;
    const activeWindow = level === 3 ? 340 : 250;
    if (sparkCycle < activeWindow || (isCast && sparkCycle < 420)) {
      const f = 1 - sparkCycle / (isCast ? 420 : activeWindow);
      const toggle = Math.floor(tick / 65) % 2;
      const [tipX, tipY] = toAxeWorldPoint(hx, hy, bladeSide, angle, 0, 50);
      const [hornX, hornY] = toAxeWorldPoint(hx, hy, bladeSide, angle, 19, 44);
      ctx.globalAlpha = Math.min(0.92, f * 1.15);
      ctx.fillStyle = '#FACC15';
      const jx1 = Math.round((tipX + hornX) * 0.5) + (toggle === 0 ? -1 : 1);
      const jy1 = Math.round((tipY + hornY) * 0.5) + (toggle === 0 ? -2 : 1);
      ctx.fillRect(tipX, tipY, 2, 1);
      ctx.fillRect(jx1, jy1, 2, 1);
      ctx.fillRect(hornX, hornY, 1, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(jx1, jy1, 1, 1);
      ctx.fillRect(tipX, tipY, 1, 1);
    }
  }

  ctx.restore();
}

// ============================================================================
// FAST PRE-BAKED HD PIXEL SUN SPRITES (UP TO 3X COLOSSAL 84PX RADIUS!)
// ============================================================================

const sunOrbCache = new Map<string, HTMLCanvasElement>();

function getSunOrbSprite(radius: number, frame: number): HTMLCanvasElement {
  const rInt = Math.max(6, Math.round(radius));
  const f = ((frame % 4) + 4) % 4;
  const key = `${rInt}_${f}`;
  const cached = sunOrbCache.get(key);
  if (cached) return cached;

  const pad = Math.max(4, Math.round(rInt * 0.22));
  const size = (rInt + pad) * 2 + 1;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const data = img.data;
    const cx = rInt + pad;
    const cy = rInt + pad;
    const phase = (f / 4) * Math.PI * 2;
    const invR = 1 / rInt;

    for (let y = 0; y < size; y++) {
      const dy = y - cy;
      for (let x = 0; x < size; x++) {
        const dx = x - cx;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const flare =
          Math.sin(ang * 8 + phase) * 0.55 + Math.cos(ang * 13 - phase) * 0.45;
        const outerR = rInt + pad * 0.66 + flare * (pad * 0.42);
        if (dist > outerR) continue;

        const norm = dist * invR;
        let r = 255;
        let g = 251;
        let b = 235;
        let a = 255;

        if (norm > 1.02) {
          const edgeAlpha = Math.max(0, 1 - (dist - rInt) / (pad * 1.02));
          a = Math.round(188 * edgeAlpha);
          if (norm > 1.13) {
            r = 220;
            g = 38;
            b = 38;
          } else {
            r = 234;
            g = 88;
            b = 12;
          }
        } else {
          if (norm > 0.91) {
            r = 220;
            g = 38;
            b = 38;
          } else if (norm > 0.78) {
            r = 234;
            g = 88;
            b = 12;
          } else if (norm > 0.64) {
            r = 249;
            g = 115;
            b = 22;
          } else if (norm > 0.42) {
            r = 250;
            g = 204;
            b = 21;
          } else if (norm > 0.22) {
            r = 254;
            g = 240;
            b = 138;
          } else {
            r = 255;
            g = 251;
            b = 235;
          }

          // Rich solar plasma convection filaments for large suns
          if (norm > 0.28 && norm < 0.9) {
            const swirl =
              Math.sin(ang * 6 + norm * 7.5 + phase) * 0.65 +
              Math.cos(ang * 11 - norm * 5 + phase) * 0.35;
            if (swirl > 0.62 && norm < 0.72) {
              r = 249;
              g = 115;
              b = 22;
            } else if (swirl < -0.68 && norm > 0.45) {
              r = 254;
              g = 240;
              b = 138;
            }
          }
        }

        const idx = (y * size + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = a;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  if (sunOrbCache.size > 48) {
    sunOrbCache.clear();
  }
  sunOrbCache.set(key, c);
  return c;
}

function drawFloatingSunEmbers(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  spreadR: number,
  elapsedMs: number,
  count: number,
  alpha: number
): void {
  const stepMs = Math.floor(elapsedMs / 55) * 55;
  for (let i = 0; i < count; i++) {
    const p = ((stepMs / (860 + (i % 4) * 180) + i * 0.17) % 1 + 1) % 1;
    const ang = (i / count) * Math.PI * 2 + stepMs * 0.0018;
    const r = spreadR * (0.76 + p * 0.68);
    const ex = Math.round(ox + Math.cos(ang) * r);
    const ey = Math.round(oy + Math.sin(ang) * r * 0.86 - p * 14);
    const ea = Math.sin(p * Math.PI) * alpha;
    if (ea <= 0.08) continue;
    ctx.globalAlpha = ea;
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#FEF08A' : '#FB923C';
    ctx.fillRect(ex, ey, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
  }
}

function drawJaggedLine(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<[number, number]>,
  width: number,
  color: string
): void {
  ctx.fillStyle = color;
  const half = Math.floor(width / 2);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      ctx.fillRect(px - half, py - half, width, width);
    }
  }
}

function drawGroundFireScar(
  ctx: CanvasRenderingContext2D,
  pts: ReadonlyArray<[number, number]>,
  ageMs: number,
  alpha: number,
  elapsedMs: number,
  widthBoost = 0
): void {
  if (ageMs < 0) return;
  const appear = Math.min(1, ageMs / 180);
  const a = alpha * appear;
  if (a <= 0.03) return;

  // Fresh fiery flash right on impact
  if (ageMs < 260) {
    const burst = 1 - ageMs / 260;
    ctx.globalAlpha = alpha * burst * 0.9;
    drawJaggedLine(ctx, pts, 7 + widthBoost, '#FEF08A');
  }

  // Charred scorched crust rim
  ctx.globalAlpha = a * 0.92;
  drawJaggedLine(ctx, pts, 5 + widthBoost, '#1C1917');
  // Molten orange-red fire trench
  ctx.globalAlpha = a * 0.95;
  drawJaggedLine(ctx, pts, 3 + Math.min(2, widthBoost), '#EA580C');
  // Incandescent gold inner ember line
  const flicker = 0.8 + 0.2 * Math.sin(elapsedMs * 0.013 + pts[0][0]);
  ctx.globalAlpha = a * flicker;
  drawJaggedLine(ctx, pts, 1 + (widthBoost > 1 ? 1 : 0), '#FACC15');

  // Dancing pixel flames & sparks rising along the fire scar
  const midPt = pts[Math.floor(pts.length / 2)];
  const stepMs = Math.floor(elapsedMs / 65) * 65;
  for (let i = 0; i < 4; i++) {
    const basePt = pts[Math.min(pts.length - 1, i)];
    const p = ((stepMs / (560 + i * 110) + i * 0.27) % 1 + 1) % 1;
    const fx = Math.round(lerp(basePt[0], midPt[0], 0.3) + Math.sin(p * 6 + i) * 2);
    const fy = Math.round(basePt[1] - p * 12);
    ctx.globalAlpha = a * Math.sin(p * Math.PI) * 0.92;
    ctx.fillStyle = p < 0.4 ? '#FEF08A' : p < 0.75 ? '#F97316' : '#EF4444';
    ctx.fillRect(fx, fy, p < 0.45 ? 2 : 1, p < 0.45 ? 2 : 1);
  }
}

function getSplitCrackOffsetX(normY: number, radius: number): number {
  // Deterministic jagged vertical fault line down the giant Sun
  const zigzag =
    Math.sin(normY * Math.PI * 5.0) * 0.55 +
    Math.sin(normY * Math.PI * 11.0 + 1.2) * 0.28 +
    Math.cos(normY * Math.PI * 3.0) * 0.17;
  return Math.round(zigzag * Math.max(4, radius * 0.11));
}

function drawSplittingGiantSun(
  ctx: CanvasRenderingContext2D,
  sunCenterX: number,
  sunCenterY: number,
  sunR: number,
  sunFrame: number,
  elapsedMs: number,
  splitStartMs: number,
  splitFinishMs: number,
  shatterStartMs: number,
  durationMs: number
): void {
  const shatterT =
    elapsedMs > shatterStartMs
      ? Math.min(1, (elapsedMs - shatterStartMs) / (durationMs - shatterStartMs))
      : 0;
  const sunDrawAlpha =
    shatterT > 0 ? Math.max(0, 1 - shatterT * 1.12) : Math.min(1, elapsedMs / 180);
  if (sunDrawAlpha <= 0.03) return;

  const orbSprite = getSunOrbSprite(sunR + shatterT * 8, sunFrame);
  const size = orbSprite.width;
  const halfSize = size / 2;
  const leftDraw = Math.round(sunCenterX - halfSize);
  const topDraw = Math.round(sunCenterY - halfSize);

  // Before split begins: draw whole colossal Sun cleanly
  if (elapsedMs < splitStartMs) {
    ctx.globalAlpha = sunDrawAlpha;
    ctx.drawImage(orbSprite, leftDraw, topDraw);

    if (elapsedMs >= 720) {
      const beamLen = Math.round(sunR + 22 + Math.sin(elapsedMs * 0.011) * 5);
      ctx.globalAlpha = sunDrawAlpha * 0.44;
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(sunCenterX - beamLen, sunCenterY - 1, beamLen * 2, 3);
      ctx.fillRect(sunCenterX - 1, sunCenterY - beamLen, 3, beamLen * 2);
    }

    drawFloatingSunEmbers(ctx, sunCenterX, sunCenterY, sunR + 8, elapsedMs, 18, sunDrawAlpha);
    return;
  }

  // Sun is actively splitting in half top-to-bottom ("nứt làm đôi, lan dần xuống")
  const crackDownP = easeInOutQuad(
    Math.min(1, (elapsedMs - splitStartMs) / (splitFinishMs - splitStartMs))
  );
  const postSplitDrift =
    elapsedMs > splitFinishMs
      ? Math.min(1, (elapsedMs - splitFinishMs) / (shatterStartMs - splitFinishMs))
      : 0;

  const sunTopInSprite = Math.max(0, Math.round(halfSize - sunR));
  const sunBotInSprite = Math.min(size, Math.round(halfSize + sunR));
  const cutRowInSprite = Math.round(
    lerp(sunTopInSprite + 4, sunBotInSprite + 4, crackDownP)
  );

  // Subtle ambient halo beams behind the splitting halves
  if (shatterT < 0.75) {
    const beamLen = Math.round(sunR + 24 + crackDownP * 14 + Math.sin(elapsedMs * 0.011) * 4);
    ctx.globalAlpha = sunDrawAlpha * 0.42;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sunCenterX - beamLen, sunCenterY - 1, beamLen * 2, 2);
  }

  // Draw crisp 2px horizontal bands: split above cutRowInSprite, intact below
  const stripH = 2;
  for (let sy = 0; sy < size; sy += stripH) {
    const h = Math.min(stripH, size - sy);
    const dy = topDraw + sy;

    if (sy >= cutRowInSprite) {
      ctx.globalAlpha = sunDrawAlpha;
      ctx.drawImage(orbSprite, 0, sy, size, h, leftDraw, dy, size, h);
      continue;
    }

    const normY = Math.max(
      0,
      Math.min(1, (sy - sunTopInSprite) / Math.max(1, sunBotInSprite - sunTopInSprite))
    );
    const seamOff = getSplitCrackOffsetX(normY, sunR);
    const splitX = Math.max(2, Math.min(size - 2, Math.round(halfSize + seamOff)));

    // Gap is widest at top & tapers cleanly to the advancing fracture point
    const localOpen = Math.min(1, (cutRowInSprite - sy) / Math.max(24, sunR * 0.85));
    const halfGap = Math.round(
      localOpen * (3 + crackDownP * 11 + postSplitDrift * 7 + shatterT * 14)
    );

    // Draw LEFT Sun half shifted left
    ctx.globalAlpha = sunDrawAlpha;
    ctx.drawImage(orbSprite, 0, sy, splitX, h, leftDraw - halfGap, dy, splitX, h);
    // Draw RIGHT Sun half shifted right
    const rightW = size - splitX;
    ctx.drawImage(
      orbSprite,
      splitX,
      sy,
      rightW,
      h,
      leftDraw + splitX + halfGap,
      dy,
      rightW,
      h
    );

    // Paint glowing white-gold plasma & dark fractured inner wall inside the split seam
    const distFromCenterY = Math.abs(sy - halfSize);
    if (distFromCenterY < sunR * 0.97) {
      const seamCenterX = leftDraw + splitX;
      // Dark charred rim clinging to both inner faces
      ctx.globalAlpha = sunDrawAlpha * 0.92;
      ctx.fillStyle = '#450A0A';
      ctx.fillRect(seamCenterX - halfGap - 2, dy, 2, h);
      ctx.fillRect(seamCenterX + halfGap, dy, 2, h);

      // Searing gold-white solar interior light pouring between the separated halves
      if (halfGap >= 1) {
        const coreHalf = Math.max(1, Math.round(halfGap * 0.72));
        ctx.globalAlpha = sunDrawAlpha * (0.85 - shatterT * 0.3);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(seamCenterX - halfGap, dy, halfGap * 2, h);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(seamCenterX - coreHalf, dy, coreHalf * 2, h);
      } else {
        ctx.globalAlpha = sunDrawAlpha;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(seamCenterX - 1, dy, 2, h);
      }
    }
  }

  // Blinding flare right at the downward-advancing fracture tip!
  if (crackDownP < 0.98) {
    const tipNormY = Math.min(1, (cutRowInSprite - sunTopInSprite) / Math.max(1, sunR * 2));
    const tipX = sunCenterX + getSplitCrackOffsetX(tipNormY, sunR);
    const tipY = topDraw + cutRowInSprite;
    const tipPulse = 0.75 + 0.25 * Math.sin(elapsedMs * 0.025);
    ctx.globalAlpha = sunDrawAlpha * tipPulse;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(tipX - 14, tipY - 1, 29, 3);
    ctx.fillRect(tipX - 1, tipY - 10, 3, 21);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(tipX - 4, tipY - 2, 9, 5);
  }

  // Explosive horizontal light burst escaping the central seam once split opens
  if (crackDownP > 0.35 && shatterT < 0.85) {
    const rayAlpha = sunDrawAlpha * Math.min(0.85, (crackDownP - 0.3) * 1.1) * (1 - shatterT);
    const rayW = Math.round(sunR * (0.95 + crackDownP * 0.45));
    ctx.globalAlpha = rayAlpha * 0.65;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sunCenterX - rayW, sunCenterY - 2, rayW * 2, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sunCenterX - Math.round(rayW * 0.6), sunCenterY - 1, Math.round(rayW * 1.2), 2);
  }

  // Final shatter burst sparks as the split finishes & fades cleanly
  const leakCount = Math.floor(14 + crackDownP * 14 + shatterT * 12);
  drawFloatingSunEmbers(
    ctx,
    sunCenterX,
    sunCenterY,
    sunR + 8 + shatterT * 18,
    elapsedMs * 1.3,
    leakCount,
    sunDrawAlpha
  );
}

/**
 * BACK EFFECTS:
 * - Warm solar heat shimmer under feet (all tiers)
 * - Lv2: 3 persistent blazing ground fire scars + colossal 2x Cruel Sun high in sky (after launch)
 * - Lv3: Progressive ground slash scars after each of the 5 cleaves -> Grand Volcanic Chasm ("nứt toạc đẹp hơn") + Colossal 3x Sun splitting in half top-to-bottom!
 */
export function drawRitaEscanorBackEffects(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  view: ViewDirection,
  elapsedMs: number,
  tier: RitaEscanorLevel
): void {
  const duration = getRitaEscanorCastDurationMs(tier);
  if (elapsedMs < 0 || elapsedMs > duration) return;

  const alpha =
    elapsedMs < 350
      ? elapsedMs / 350
      : elapsedMs > duration - 550
        ? Math.max(0, (duration - elapsedMs) / 550)
        : 1;
  if (alpha <= 0.03) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);
  const isBack = view === 'back';
  const fDirY = isBack ? -1 : 1; // "về trước" relative to character's facing direction
  const sunFrame = Math.floor(elapsedMs / 95) % 4;

  ctx.save();

  // Warm golden heat aura beneath feet
  const heatRx = tier === 1 ? 18 : tier === 2 ? 30 : 38;
  const pulse = 0.72 + 0.28 * Math.sin(elapsedMs * 0.008);
  ctx.globalAlpha = alpha * 0.28 * pulse;
  ctx.fillStyle = '#F97316';
  ctx.fillRect(cx - heatRx, cy - 3, heatRx * 2, 7);
  ctx.globalAlpha = alpha * 0.34 * pulse;
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(cx - Math.round(heatRx * 0.72), cy - 2, Math.round(heatRx * 1.44), 5);

  // -------------------------------------------------------------------------
  // CẤP 2: 3 Ground Fire Scars + Colossal 2x Sun High Above (after 1150ms launch)
  // -------------------------------------------------------------------------
  if (tier === 2) {
    const scars: ReadonlyArray<{
      at: number;
      pts: ReadonlyArray<[number, number]>;
      wBoost: number;
    }> = [
      {
        at: LV2_STRIKES[0].impact,
        pts: [
          [cx - 32, cy + fDirY * 14],
          [cx - 12, cy + fDirY * 19],
          [cx + 6, cy + fDirY * 22],
          [cx + 22, cy + fDirY * 27],
        ],
        wBoost: 0,
      },
      {
        at: LV2_STRIKES[1].impact,
        pts: [
          [cx + 30, cy + fDirY * 12],
          [cx + 10, cy + fDirY * 18],
          [cx - 8, cy + fDirY * 25],
          [cx - 28, cy + fDirY * 31],
        ],
        wBoost: 1,
      },
      {
        at: LV2_STRIKES[2].impact,
        pts: [
          [cx - 6, cy + fDirY * 8],
          [cx - 2, cy + fDirY * 20],
          [cx + 3, cy + fDirY * 32],
          [cx - 1, cy + fDirY * 44],
        ],
        wBoost: 2,
      },
    ];

    for (const sc of scars) {
      if (elapsedMs >= sc.at) {
        drawGroundFireScar(ctx, sc.pts, elapsedMs - sc.at, alpha, elapsedMs, sc.wBoost);
      }
    }

    // Colossal 2x Sun high above character (drawn behind character/nameplate so it never covers them!)
    if (elapsedMs >= 1150) {
      const sunCenterX = cx;
      const sunCenterY = cy - 188 + Math.round(Math.sin(elapsedMs * 0.003) * 1.5);
      const swellT = easeOutQuad(Math.min(1, (elapsedMs - 1150) / 1400));
      const orbR = lerp(42, 56, swellT) + Math.sin(elapsedMs * 0.008) * 0.9;
      const orbSprite = getSunOrbSprite(orbR, sunFrame);

      ctx.globalAlpha = alpha;
      ctx.drawImage(
        orbSprite,
        Math.round(sunCenterX - orbSprite.width / 2),
        Math.round(sunCenterY - orbSprite.height / 2)
      );

      // Radiant golden cross beams
      const beamLen = Math.round(orbR + 18 + Math.sin(elapsedMs * 0.009) * 4);
      ctx.globalAlpha = alpha * 0.44;
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(sunCenterX - beamLen, sunCenterY - 1, beamLen * 2, 2);
      ctx.fillRect(sunCenterX - 1, sunCenterY - beamLen, 2, beamLen * 2);

      drawFloatingSunEmbers(ctx, sunCenterX, sunCenterY, orbR + 8, elapsedMs, 18, alpha * 0.92);
    }

    ctx.restore();
    return;
  }

  // -------------------------------------------------------------------------
  // CẤP 3: 5 Progressive Ground Scars -> Grand Volcanic Chasm + 3x Splitting Sun!
  // -------------------------------------------------------------------------
  if (tier === 3) {
    // Ground hằn lên sau mỗi nhát (Strikes 1..4 carve glowing earth scars forward!)
    const hitScars: ReadonlyArray<{
      at: number;
      pts: ReadonlyArray<[number, number]>;
    }> = [
      {
        at: LV3_STRIKES[0].impact,
        pts: [
          [cx - 38, cy + fDirY * 12],
          [cx - 18, cy + fDirY * 18],
          [cx - 2, cy + fDirY * 22],
        ],
      },
      {
        at: LV3_STRIKES[1].impact,
        pts: [
          [cx + 38, cy + fDirY * 13],
          [cx + 18, cy + fDirY * 19],
          [cx + 2, cy + fDirY * 24],
        ],
      },
      {
        at: LV3_STRIKES[2].impact,
        pts: [
          [cx - 26, cy + fDirY * 24],
          [cx - 6, cy + fDirY * 32],
          [cx + 14, cy + fDirY * 38],
        ],
      },
      {
        at: LV3_STRIKES[3].impact,
        pts: [
          [cx + 28, cy + fDirY * 24],
          [cx + 8, cy + fDirY * 33],
          [cx - 14, cy + fDirY * 40],
        ],
      },
    ];

    for (let i = 0; i < hitScars.length; i++) {
      const hs = hitScars[i];
      if (elapsedMs >= hs.at) {
        drawGroundFireScar(ctx, hs.pts, elapsedMs - hs.at, alpha, elapsedMs, 1);
      }
    }

    // Strike 5 Impact (4260ms): COLOSSAL VOLCANIC EARTH SPLIT ("nứt toạc đẹp hơn")!
    const impact5 = LV3_STRIKES[4].impact;
    if (elapsedMs >= impact5) {
      const age = elapsedMs - impact5;
      const grow = easeOutQuad(Math.min(1, age / 340));
      const baseY = cy + fDirY * 10;

      const mainChasm: Array<[number, number]> = [
        [cx - 4, baseY],
        [cx + Math.round(5 * grow), baseY + Math.round(fDirY * 12 * grow)],
        [cx - Math.round(7 * grow), baseY + Math.round(fDirY * 24 * grow)],
        [cx + Math.round(4 * grow), baseY + Math.round(fDirY * 36 * grow)],
        [cx - Math.round(3 * grow), baseY + Math.round(fDirY * 49 * grow)],
      ];

      const wingLeft: Array<[number, number]> = [
        mainChasm[1],
        [cx - Math.round(22 * grow), baseY + Math.round(fDirY * 20 * grow)],
        [cx - Math.round(46 * grow), baseY + Math.round(fDirY * 26 * grow)],
      ];
      const wingRight: Array<[number, number]> = [
        mainChasm[1],
        [cx + Math.round(24 * grow), baseY + Math.round(fDirY * 19 * grow)],
        [cx + Math.round(48 * grow), baseY + Math.round(fDirY * 27 * grow)],
      ];
      const forkLeft: Array<[number, number]> = [
        mainChasm[3],
        [cx - Math.round(18 * grow), baseY + Math.round(fDirY * 43 * grow)],
        [cx - Math.round(34 * grow), baseY + Math.round(fDirY * 52 * grow)],
      ];
      const forkRight: Array<[number, number]> = [
        mainChasm[3],
        [cx + Math.round(20 * grow), baseY + Math.round(fDirY * 44 * grow)],
        [cx + Math.round(36 * grow), baseY + Math.round(fDirY * 53 * grow)],
      ];

      // 1) Displaced dark basalt soil mound halo under chasm
      ctx.globalAlpha = alpha * 0.72;
      drawJaggedLine(ctx, mainChasm, 14, '#292524');
      // 2) Deep obsidian crack wall
      ctx.globalAlpha = alpha * 0.96;
      drawJaggedLine(ctx, mainChasm, 10, '#0C0A09');
      drawJaggedLine(ctx, wingLeft, 6, '#1C1917');
      drawJaggedLine(ctx, wingRight, 6, '#1C1917');
      drawJaggedLine(ctx, forkLeft, 5, '#1C1917');
      drawJaggedLine(ctx, forkRight, 5, '#1C1917');

      // 3) Deep volcanic crimson-orange crust
      ctx.globalAlpha = alpha * 0.96;
      drawJaggedLine(ctx, mainChasm, 6, '#DC2626');
      drawJaggedLine(ctx, wingLeft, 4, '#EA580C');
      drawJaggedLine(ctx, wingRight, 4, '#EA580C');
      drawJaggedLine(ctx, forkLeft, 3, '#DC2626');
      drawJaggedLine(ctx, forkRight, 3, '#DC2626');

      // 4) Blazing gold & blinding white lava heart
      const magmaPulse = 0.82 + 0.18 * Math.sin(elapsedMs * 0.014);
      ctx.globalAlpha = alpha * magmaPulse;
      drawJaggedLine(ctx, mainChasm, 4, '#F97316');
      drawJaggedLine(ctx, mainChasm, 2, '#FACC15');
      drawJaggedLine(ctx, mainChasm.slice(0, 4), 1, '#FFFBEB');
      drawJaggedLine(ctx, wingLeft, 2, '#FACC15');
      drawJaggedLine(ctx, wingRight, 2, '#FACC15');
      drawJaggedLine(ctx, forkLeft, 1, '#FEF08A');
      drawJaggedLine(ctx, forkRight, 1, '#FEF08A');

      // 5) Upturned rock boulders & earth clods framing the chasm rim
      const boulders: ReadonlyArray<[number, number]> = [
        [cx - 12, baseY + fDirY * 8],
        [cx + 14, baseY + fDirY * 14],
        [cx - 24, baseY + fDirY * 28],
        [cx + 22, baseY + fDirY * 32],
        [cx - 10, baseY + fDirY * 44],
        [cx + 13, baseY + fDirY * 46],
      ];
      for (let i = 0; i < boulders.length; i++) {
        if (grow < 0.25 + i * 0.11) continue;
        const [bx, by] = boulders[i];
        ctx.globalAlpha = alpha * 0.95;
        ctx.fillStyle = '#1C1917';
        ctx.fillRect(bx - 2, by - 2, 5, 4);
        ctx.fillStyle = '#57534E';
        ctx.fillRect(bx - 1, by - 1, 3, 2);
        ctx.fillStyle = '#EA580C';
        ctx.fillRect(bx, by + 1, 2, 1);
      }

      // 6) Flying magma eruption embers & rock sparks venting out of the torn chasm
      const stepMs = Math.floor(elapsedMs / 55) * 55;
      for (let i = 0; i < 14; i++) {
        const p = ((stepMs / (680 + (i % 5) * 110) + i * 0.19) % 1 + 1) % 1;
        const anchor = mainChasm[Math.min(mainChasm.length - 1, i % 5)];
        const spreadX = (i % 2 === 0 ? -1 : 1) * (4 + (i % 4) * 5);
        const ex = Math.round(anchor[0] + spreadX * p + Math.sin(p * 6 + i) * 3);
        const ey = Math.round(anchor[1] - p * 32);
        ctx.globalAlpha = alpha * Math.sin(p * Math.PI);
        ctx.fillStyle = i % 3 === 0 ? '#FFFBEB' : i % 3 === 1 ? '#FACC15' : '#EA580C';
        ctx.fillRect(ex, ey, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
      }
    }

    // Giant 3x Cruel Sun high overhead (never covers character!) -> splits cleanly in half top-to-bottom!
    if (elapsedMs >= 720) {
      const sunCenterX = cx;
      const sunCenterY = cy - 210 + Math.round(Math.sin(elapsedMs * 0.0025) * 1.5);
      const swellT = easeOutQuad(Math.min(1, (elapsedMs - 720) / 1100));
      const sunR = lerp(62, 84, swellT) + Math.sin(elapsedMs * 0.007) * 0.8;

      drawSplittingGiantSun(
        ctx,
        sunCenterX,
        sunCenterY,
        sunR,
        sunFrame,
        elapsedMs,
        4400,
        9600,
        11350,
        duration
      );
    }
  }

  ctx.restore();
}

function drawPowerfulSlashArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  view: ViewDirection,
  slashElapsedMs: number,
  slashDurationMs: number,
  variant: number,
  heavy: boolean
): void {
  if (slashElapsedMs < 0 || slashElapsedMs > slashDurationMs) return;
  const p = slashElapsedMs / slashDurationMs;
  const slashAlpha = Math.sin(Math.min(1, p) * Math.PI);
  if (slashAlpha <= 0.05) return;

  const isBack = view === 'back';
  const fDirY = isBack ? -1 : 1;
  const sweepDir = variant % 2 === 0 ? 1 : -1;
  const radiusX = heavy ? 46 : 36;
  const radiusY = heavy ? 28 : 22;
  const centerX = cx + sweepDir * Math.round((1 - p) * 6);
  const centerY =
    cy + (isBack ? -12 - Math.round(p * 12) : -22 + Math.round(p * 16));

  // Arc tilt per combo hit so 3-slash & 5-slash chains slice dynamically!
  const tilt =
    variant === 0
      ? 0.28
      : variant === 1
        ? -0.32
        : variant === 2
          ? 0.08
          : variant === 3
            ? -0.18
            : 0.0;

  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  // Sweeping arc window travels quickly across -80deg..+80deg
  const headDeg = -84 + p * 195;
  const tailDeg = headDeg - (heavy ? 120 : 95);

  ctx.save();
  for (let deg = Math.max(-92, Math.floor(tailDeg)); deg <= Math.min(92, Math.ceil(headDeg)); deg += 4) {
    const localProgress = Math.max(0, Math.min(1, (deg - tailDeg) / Math.max(1, headDeg - tailDeg)));
    const rad = (deg * Math.PI) / 180;
    const rawX = Math.sin(rad) * radiusX * sweepDir;
    const rawY = (Math.cos(rad) * radiusY * fDirY) + (heavy ? p * 10 * fDirY : 0);
    const sx = Math.round(centerX + rawX * cosT - rawY * sinT);
    const sy = Math.round(centerY + rawX * sinT + rawY * cosT);

    const wScale = (0.45 + 0.55 * localProgress) * (heavy ? 1.35 : 1);
    const rOut = Math.max(2, Math.round(4 * wScale));
    const rMid = Math.max(2, Math.round(3 * wScale));
    const rCore = Math.max(1, Math.round(2 * wScale));

    ctx.globalAlpha = slashAlpha * (0.45 + 0.55 * localProgress);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(sx - rOut, sy - rOut, rOut * 2, rOut * 2);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(sx - rMid, sy - rMid, rMid * 2, rMid * 2);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx - rCore, sy - rCore, rCore * 2, rCore * 2);
    if (localProgress > 0.55) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
  }

  // Ground impact shockwave flash right as the strike hits the ground!
  if (p >= 0.35 && p <= 0.88) {
    const impP = (p - 0.35) / 0.53;
    const waveR = Math.round((heavy ? 14 : 10) + impP * (heavy ? 48 : 34));
    const waveY = cy + fDirY * (heavy ? 24 : 18);
    ctx.globalAlpha = (1 - impP) * 0.92;
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(cx - waveR, waveY - 2, waveR * 2, 5);
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(cx - Math.round(waveR * 0.72), waveY - 1, Math.round(waveR * 1.44), 2);
    if (heavy) {
      // Mighty vertical shock pillar on finisher slam
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(cx - 5, waveY - Math.round(waveR * 0.85), 10, Math.round(waveR * 1.1));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 2, waveY - Math.round(waveR * 0.72), 4, Math.round(waveR * 0.85));
    }
  }

  ctx.restore();
}

/**
 * FRONT EFFECTS:
 *  - Lv1: Glowing golden-orange Cruel Sun orb hovering on the free hand for 7s
 *  - Lv2: Fireball over hand shoots high into sky (0..1150ms) -> 3 mighty forward slash arcs!
 *  - Lv3: Fast fiery launch into sky (0..720ms) -> 5 ultra-powerful forward slash arcs & impact shockwaves!
 */
export function drawRitaEscanorFrontEffects(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  view: ViewDirection,
  elapsedMs: number,
  tier: RitaEscanorLevel
): void {
  const duration = getRitaEscanorCastDurationMs(tier);
  if (elapsedMs < 0 || elapsedMs > duration) return;

  const fadeOut =
    elapsedMs > duration - 550
      ? Math.max(0, (duration - elapsedMs) / 550)
      : 1;
  if (fadeOut <= 0.03) return;

  const cx = Math.round(charX);
  const cy = Math.round(charY);
  const pose = getRitaEscanorPoseMetrics(elapsedMs, tier, view);
  const isBack = view === 'back';
  const sunFrame = Math.floor(elapsedMs / 95) % 4;

  ctx.save();

  // -------------------------------------------------------------------------
  // CẤP 1: Glowing Golden-Orange Solar Orb gathered in free hand (7s hold)
  // -------------------------------------------------------------------------
  if (tier === 1) {
    const freeHandX = cx + ((isBack ? pose.leftHandX : pose.rightHandX) - 48);
    const freeHandY = cy + ((isBack ? pose.leftHandY : pose.rightHandY) - 98);
    const sunX = freeHandX + (isBack ? -2 : 2);
    const sunY = freeHandY - 12;

    const gatherT = Math.min(1, Math.max(0, (elapsedMs - 260) / 520));
    if (gatherT > 0.05) {
      const orbR = 3 + gatherT * 6.5 + Math.sin(elapsedMs * 0.01) * 0.4;
      const orbSprite = getSunOrbSprite(orbR, sunFrame);
      ctx.globalAlpha = fadeOut * Math.min(1, gatherT * 1.15);
      ctx.drawImage(
        orbSprite,
        Math.round(sunX - orbSprite.width / 2),
        Math.round(sunY - orbSprite.height / 2)
      );

      const rayPulse = 0.65 + 0.35 * Math.sin(elapsedMs * 0.012);
      ctx.globalAlpha = fadeOut * rayPulse * 0.85;
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(sunX - 10, sunY, 21, 1);
      ctx.fillRect(sunX, sunY - 10, 1, 21);

      drawFloatingSunEmbers(ctx, sunX, sunY, orbR + 3, elapsedMs, 8, fadeOut * 0.9);
    }
    ctx.restore();
    return;
  }

  // -------------------------------------------------------------------------
  // CẤP 2: Launching Fireball (0..1150ms) + 3 Powerful Forward Cleave Waves
  // -------------------------------------------------------------------------
  if (tier === 2) {
    if (elapsedMs < 1150) {
      const handWorldX = cx + ((isBack ? pose.leftHandX : pose.rightHandX) - 48);
      const handWorldY = cy + ((isBack ? pose.leftHandY : pose.rightHandY) - 98) - 10;
      const upT = easeOutQuad(Math.max(0, (elapsedMs - 220) / 930));
      const sunX = Math.round(lerp(handWorldX, cx, upT));
      const sunY = Math.round(lerp(handWorldY, cy - 188, upT));
      const orbR = lerp(10, 42, upT);
      const orbSprite = getSunOrbSprite(orbR, sunFrame);

      ctx.globalAlpha = fadeOut * Math.min(1, elapsedMs / 200);
      ctx.drawImage(
        orbSprite,
        Math.round(sunX - orbSprite.width / 2),
        Math.round(sunY - orbSprite.height / 2)
      );
      drawFloatingSunEmbers(ctx, sunX, sunY, orbR + 6, elapsedMs, 12, fadeOut * 0.9);
    }

    // 3 heavy forward slash waves
    for (let i = 0; i < LV2_STRIKES.length; i++) {
      const st = LV2_STRIKES[i];
      if (elapsedMs >= st.windupEnd && elapsedMs <= st.end + 120) {
        drawPowerfulSlashArc(
          ctx,
          cx,
          cy,
          view,
          elapsedMs - st.windupEnd,
          st.end + 120 - st.windupEnd,
          i,
          Boolean(st.heavy)
        );
      }
    }

    ctx.restore();
    return;
  }

  // -------------------------------------------------------------------------
  // CẤP 3: Fast Fireball Launch (0..720ms) + 5 Ultra-Powerful Forward Cleaves
  // -------------------------------------------------------------------------
  if (elapsedMs < 720) {
    const t = easeOutQuad(Math.max(0, (elapsedMs - 60) / 660));
    const handY = cy + (pose.rightHandY - 98) - 10;
    const launchY = Math.round(lerp(handY, cy - 210, t));
    const launchR = lerp(16, 62, t);
    const orbSprite = getSunOrbSprite(launchR, sunFrame);

    ctx.globalAlpha = Math.min(1, elapsedMs / 150);
    ctx.drawImage(
      orbSprite,
      Math.round(cx - orbSprite.width / 2),
      Math.round(launchY - orbSprite.height / 2)
    );
    drawFloatingSunEmbers(ctx, cx, launchY, launchR + 6, elapsedMs, 14, 0.95);
  }

  // 5 ferocious forward slash waves!
  for (let i = 0; i < LV3_STRIKES.length; i++) {
    const st = LV3_STRIKES[i];
    if (elapsedMs >= st.windupEnd && elapsedMs <= st.end + 140) {
      drawPowerfulSlashArc(
        ctx,
        cx,
        cy,
        view,
        elapsedMs - st.windupEnd,
        st.end + 140 - st.windupEnd,
        i,
        Boolean(st.heavy)
      );
    }
  }

  ctx.restore();
}

// --- Merged from ritaEscanorSprite.ts ---
/**
 * Season 2 Relic: Rìu Rita Escanor (Divine Axe Rhitta — Base Version)
 * Faithful Full-HD Pixel Art analytical sampler used identically for both
 * in-world character rendering and Quầy Nâng Cấp / Túi đồ thumbnails.
 *
 * Local weapon coordinate system (origin = hand grip center):
 *  - v: shaft axis (bottom pommel v = -14 .. sun disc v = +31 .. axial spear tip v = +53)
 *  - u: perpendicular axis (u > 0 = crescent blade & D-guard side, u < 0 = rear spear side)
 */

export const RITA_ESCANOR_BOUNDS = {
  uMin: -21,
  uMax: 29,
  vMin: -15,
  vMax: 55,
} as const;

const OUT_GOLD = '#451A03';
const OUT_STEEL = '#1E293B';
const OUT_LEATHER = '#1E1035';

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { dist: number; t: number } {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const lenSq = vx * vx + vy * vy;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq)) : 0;
  const cx = x1 + t * vx;
  const cy = y1 + t * vy;
  return { dist: Math.hypot(px - cx, py - cy), t };
}

/**
 * Sample exact pixel color for Rìu Rita Escanor at weapon-local (u, v).
 * Returns null when transparent.
 */
export function sampleRitaEscanorPixel(
  u: number,
  v: number,
  isBackView = false,
  level: 1 | 2 | 3 = 1
): string | null {
  const hubV = 31.0;
  const dv = v - hubV;

  // -------------------------------------------------------------------------
  // 1. MASSIVE CRESCENT AXE BLADE (Gold inner + 5-wave scalloped Silver outer edge)
  // -------------------------------------------------------------------------
  const dOut = Math.hypot(u - 2.0, dv);
  const dIn = Math.hypot(u + 18.0, dv);
  const rOut = 24.5;
  const rIn = 35.5;

  if (u > 7.4 && dOut <= rOut + 0.9 && dIn >= rIn - 0.9) {
    const insideBlade = dOut <= rOut && dIn >= rIn;
    if (!insideBlade) {
      const onOuterTip = dOut <= rOut + 0.9 && dIn >= rIn - 0.25;
      return onOuterTip && u > 12 ? OUT_STEEL : OUT_GOLD;
    }

    const rSpan = Math.max(0.4, (rOut - dOut) + (dIn - rIn));
    const ratio = (dIn - rIn) / rSpan; // 0 = inner gold spine, 1 = outer silver edge
    const bladeAng = Math.atan2(dv, u - 2.0);
    // Authentic scalloped golden wave junction between gold body & steel edge
    const waveBoundary = 0.50 + 0.095 * Math.cos(bladeAng * 13.5);

    if (ratio < waveBoundary) {
      // Inner polished royal gold blade body (brighter imperial solar gold on Lv2/Lv3)
      if (dIn < rIn + 0.95) return level === 3 ? '#C2410C' : '#B45309';
      if (ratio > waveBoundary - 0.08) return level >= 2 ? '#EA580C' : '#D97706';
      if (dv < -4) return level === 3 ? '#FEF9C3' : '#FEF08A';
      if (u > 19.5) return level >= 2 ? '#FDE047' : '#FACC15';
      return level === 3 ? '#FACC15' : '#F59E0B';
    } else {
      // Razor-sharp silver-steel outer cutting bevel
      if (dOut > rOut - 0.95) return level >= 2 ? '#FFFFFF' : '#F8FAFC';
      if (ratio < waveBoundary + 0.075) return level === 3 ? '#94A3B8' : '#64748B';
      if (dv < 0) return level === 3 ? '#F8FAFC' : '#E2E8F0';
      return level === 3 ? '#E2E8F0' : '#CBD5E1';
    }
  }

  // -------------------------------------------------------------------------
  // 2. SCULPTED GOLDEN MAIDEN & OUTSTRETCHED RIBBED WINGS (with sky cutouts)
  // -------------------------------------------------------------------------
  if (u >= 3.8 && u <= 18.2 && Math.abs(dv) <= 18.8) {
    // 2A. Maiden head, shoulders, slender waist & flared gown along u = 5.4..17.6
    const headDist = Math.hypot(u - 6.9, dv);
    if (headDist <= 2.35) {
      if (headDist > 1.72) return OUT_GOLD;
      return dv < -0.3 || u < 6.7 ? (level === 3 ? '#FEF9C3' : '#FEF08A') : '#FACC15';
    }

    let bodyHalfW = 0;
    if (u >= 8.3 && u <= 17.6) {
      if (u < 10.6) {
        bodyHalfW = 2.15 - (u - 8.3) * 0.35;
      } else if (u < 12.8) {
        bodyHalfW = 1.32;
      } else {
        bodyHalfW = 1.32 + (u - 12.8) * 0.42;
      }
      if (Math.abs(dv) <= bodyHalfW + 0.72) {
        if (Math.abs(dv) > bodyHalfW) return OUT_GOLD;
        if (Math.abs(dv) > bodyHalfW - 0.55) return '#B45309';
        if (isBackView && u < 11.4 && Math.abs(dv) < 0.75) return '#D97706';
        if (u > 12.8 && Math.abs(Math.abs(dv) - bodyHalfW * 0.45) < 0.38) {
          return '#B45309';
        }
        return dv < 0 ? (level === 3 ? '#FEF9C3' : '#FEF08A') : '#FACC15';
      }
    }

    // 2B. Twin sweeping ribbed golden wings (connecting maiden shoulders to crescent inner curve)
    const absDv = Math.abs(dv);
    if (absDv >= 1.4 && absDv <= 17.5) {
      const wingT = (absDv - 1.4) / 15.8;
      const wingCenterU = 8.4 + 6.1 * Math.pow(wingT, 0.74);
      const wingThick = wingT < 0.35 ? 1.7 : wingT < 0.75 ? 1.45 : 1.2;
      const wingDist = Math.abs(u - wingCenterU);
      if (wingDist <= wingThick + 0.68) {
        if (wingDist > wingThick) return OUT_GOLD;
        const ribPhase = (absDv * 0.85) % 2.1;
        if (u < wingCenterU - 0.2 && ribPhase < 0.75) return level >= 2 ? '#C2410C' : '#B45309';
        return u >= wingCenterU ? (level === 3 ? '#FEF9C3' : '#FEF08A') : '#F59E0B';
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3. TWO KEEN SPEAR POINTS (Axial top + Rear perpendicular, gold rib + silver blade)
  // -------------------------------------------------------------------------
  // 3A. Axial Spear Point along shaft (v = 36.8 .. 53.5)
  if (v >= 36.8 && v <= 53.5 && Math.abs(u) <= 3.9) {
    if (v <= 39.4) {
      const collarW = 2.0 + Math.sin(((v - 36.8) / 2.6) * Math.PI) * 0.85;
      if (Math.abs(u) <= collarW + 0.7) {
        if (Math.abs(u) > collarW) return OUT_GOLD;
        return u < 0 ? '#FEF08A' : '#D97706';
      }
    } else {
      const sT = (v - 39.4) / 13.4;
      const spearW = Math.max(0, (1 - Math.pow(sT, 0.92)) * 2.95);
      if (Math.abs(u) <= spearW + 0.72) {
        if (Math.abs(u) > spearW) return sT > 0.35 ? OUT_STEEL : OUT_GOLD;
        const innerGoldW = spearW * 0.42;
        if (Math.abs(u) <= innerGoldW) {
          return level === 3 && sT < 0.45 ? '#F97316' : u < 0 ? '#FEF08A' : '#D97706';
        }
        if (sT > 0.82) return '#FFFFFF';
        return u < 0 ? '#F8FAFC' : level >= 2 ? '#E2E8F0' : '#CBD5E1';
      }
    }
  }

  // 3B. Rear Perpendicular Spear Point (u = -5.8 .. -19.8, v around 31)
  if (u <= -5.8 && u >= -19.8 && Math.abs(dv) <= 3.7) {
    if (u >= -8.1) {
      const collarW = 1.9 + Math.sin(((-5.8 - u) / 2.3) * Math.PI) * 0.8;
      if (Math.abs(dv) <= collarW + 0.7) {
        if (Math.abs(dv) > collarW) return OUT_GOLD;
        return dv < 0 ? '#FEF08A' : '#D97706';
      }
    } else {
      const sT = (-8.1 - u) / 11.1;
      const spearW = Math.max(0, (1 - Math.pow(sT, 0.92)) * 2.85);
      if (Math.abs(dv) <= spearW + 0.72) {
        if (Math.abs(dv) > spearW) return sT > 0.35 ? OUT_STEEL : OUT_GOLD;
        const innerGoldW = spearW * 0.42;
        if (Math.abs(dv) <= innerGoldW) {
          return level === 3 && sT < 0.45 ? '#F97316' : dv < 0 ? '#FEF08A' : '#D97706';
        }
        if (sT > 0.82) return '#FFFFFF';
        return dv < 0 ? '#F8FAFC' : level >= 2 ? '#E2E8F0' : '#CBD5E1';
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. CIRCULAR SUN MEDALLION HUB (engraved starburst rays at u = 0, v = 31)
  // -------------------------------------------------------------------------
  const discR = Math.hypot(u, dv);
  if (discR <= 6.25) {
    if (discR > 5.35) return OUT_GOLD;
    if (discR > 4.55) return u + dv < 0 ? (level === 3 ? '#FEF9C3' : '#FEF08A') : '#FACC15';
    if (discR < 1.35) return level === 3 ? '#FFFFFF' : level === 2 ? '#FEF9C3' : '#FEF08A';
    const ang = Math.atan2(dv, u);
    const rayWave = Math.abs(Math.sin(ang * 4.0));
    const rayThreshold = (discR - 1.35) / 3.2;
    if (rayWave < 0.24 + rayThreshold * 0.32 && discR > 1.7 && discR < 4.35) {
      return level === 3 ? '#DC2626' : level === 2 ? '#C2410C' : '#92400E';
    }
    return u + dv < 0 ? '#FDE047' : level >= 2 ? '#FB923C' : '#F59E0B';
  }

  // -------------------------------------------------------------------------
  // 5. SPIKED GOLDEN D-GUARD & 4 CONICAL SPIKES (u = 0 .. 14.5, v = -11 .. +6)
  // -------------------------------------------------------------------------
  const guardCenterU = 0.2;
  const guardCenterV = -2.8;
  const guardRu = 9.4;
  const guardRv = 7.4;

  // 5A. Semi-circular golden knuckle-guard bow checked first for seamless base join
  const inGuardBody =
    u >= 0.4 &&
    (() => {
      const ellD = Math.hypot(
        (u - guardCenterU) / guardRu,
        (v - guardCenterV) / guardRv
      );
      return ellD >= 0.91 && ellD <= 1.09;
    })();

  // 5B. 4 Sharp Conical Golden Spikes radiating evenly along the D-guard curve
  const spikeAngles = [-0.94, -0.32, 0.32, 0.94];
  for (let i = 0; i < spikeAngles.length; i++) {
    const a = spikeAngles[i];
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const baseU = guardCenterU + cosA * (guardRu + 0.15);
    const baseV = guardCenterV + sinA * (guardRv + 0.15);
    const nx = cosA / guardRu;
    const ny = sinA / guardRv;
    const nLen = Math.hypot(nx, ny) || 1;
    const dirU = nx / nLen;
    const dirV = ny / nLen;
    const tipU = baseU + dirU * 4.9;
    const tipV = baseV + dirV * 4.9;

    const { dist, t } = distToSegment(u, v, baseU, baseV, tipU, tipV);
    const spikeR = (1 - t) * 1.32;
    if (dist <= spikeR) {
      if (t > 0.78) return '#FEF9C3';
      return (u - baseU) * dirV - (v - baseV) * dirU < 0 ? '#FEF08A' : '#D97706';
    }
    if (dist <= spikeR + 0.65 && t > 0.14 && !inGuardBody) {
      return OUT_GOLD;
    }
  }

  if (u >= 0.4) {
    const ellD = Math.hypot((u - guardCenterU) / guardRu, (v - guardCenterV) / guardRv);
    if (ellD >= 0.86 && ellD <= 1.15) {
      if (ellD < 0.93 || ellD > 1.08) return OUT_GOLD;
      return ellD < 1.0 ? '#FDE047' : '#D97706';
    }
  }

  // -------------------------------------------------------------------------
  // 6. LONG RIBBED GOLDEN SHAFT, FLARED GUARD COLLAR, PURPLE GRIP & POMMEL KNOB
  // -------------------------------------------------------------------------
  // 6A. Long ribbed golden shaft (v = +7.5 .. +25.5)
  if (v >= 7.5 && v <= 25.5) {
    const shaftHalfW = 1.15;
    if (Math.abs(u) <= shaftHalfW + 0.72) {
      if (Math.abs(u) > shaftHalfW) return OUT_GOLD;
      const rib = ((v - 7.5) % 2.2) < 0.72;
      if (rib) return '#B45309';
      return u < 0 ? '#FEF08A' : '#F59E0B';
    }
  }

  // 6B. Flared golden conical collar above purple grip (v = +3.5 .. +7.8)
  if (v >= 3.5 && v < 7.8) {
    const t = (v - 3.5) / 4.3;
    const collarHalfW = 2.45 - Math.pow(t, 0.75) * 1.25;
    if (Math.abs(u) <= collarHalfW + 0.72) {
      if (Math.abs(u) > collarHalfW) return OUT_GOLD;
      if (v < 4.5) return '#B45309';
      return u < -0.2 ? '#FEF08A' : u > 0.6 ? '#D97706' : '#FACC15';
    }
  }

  // 6C. Royal purple leather-wrapped grip (v = -9.6 .. +3.5)
  if (v >= -9.6 && v < 3.5) {
    const gripHalfW = 1.45;
    if (Math.abs(u) <= gripHalfW + 0.72) {
      if (Math.abs(u) > gripHalfW) return OUT_LEATHER;
      const wrapGroove = ((v + 9.6) % 2.1) < 0.68;
      if (wrapGroove) return '#2E1065';
      return u < 0 ? '#7C3AED' : '#5B21B6';
    }
  }

  // 6D. Bottom gold pommel collar & rounded knob (v = -13.6 .. -9.6)
  if (v >= -13.6 && v < -9.6) {
    const pomHalfW = v >= -10.8 ? 2.15 : Math.max(0.7, 1.75 - (-10.8 - v) * 0.35);
    if (Math.abs(u) <= pomHalfW + 0.72) {
      if (Math.abs(u) > pomHalfW) return OUT_GOLD;
      return u < 0 ? '#FEF08A' : '#D97706';
    }
  }

  return null;
}
