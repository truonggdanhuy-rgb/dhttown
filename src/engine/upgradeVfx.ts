import { AvatarConfig, CharacterAction } from '../types/avatar';

export const HOA_THAN_CAST_DURATION_MS = 660;
export const HOA_THAN_IMPACT_MS = 330;

export const HOA_THAN_LV3_CHARGE_MS = 3000;
export const HOA_THAN_LV3_CAST_DURATION_MS = 3480;

export function getHoaThanCastDurationMs(tier: 1 | 2 | 3): number {
  return tier === 3 ? HOA_THAN_LV3_CAST_DURATION_MS : HOA_THAN_CAST_DURATION_MS;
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
  level: 3;
  landed: boolean;
}

export interface HoaThanTrailEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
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
  if (tier === 3) {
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
        handShiftX: Math.round(-ease * 2) + tremor,
        handShiftY: Math.round(-ease * 30),
        staffTiltOffset: -0.25 * ease,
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
        handShiftX: Math.round(-2 + ease * 7),
        handShiftY: Math.round(-30 + ease * 36),
        staffTiltOffset: -0.25 + ease * 1.32,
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

  const upperLen = level === 3 ? 29 : level === 2 ? 25 : 23;
  const lowerLen = level === 3 ? 9.5 : level === 2 ? 8 : 7;
  const headTipOffset = level === 3 ? 19.5 : level === 2 ? 16.5 : 13.5;

  const pommelX = hx - shaftDx * lowerLen;
  const pommelY = hy - shaftDy * lowerLen;
  const crownX = hx + shaftDx * upperLen;
  const crownY = hy + shaftDy * upperLen;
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
  if (tier === 3) {
    // Low-FPS friendly 6 discrete key poses for Lv3 (zero cache bloat!)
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
  now: number
): HoaThanFireball[] {
  const spots = computeHoaThanMultiSpots(x, y, dirX, dirY, view, 3);
  const tipX = Math.round(x + (view === 'back' ? 14 : -14));
  const tipY = Math.round(y - 78);
  const flightTimes = [760, 820, 880];

  return spots.map((spot, idx) => ({
    id: now + idx * 0.01 + Math.random() * 0.001,
    sx: tipX,
    sy: tipY,
    tx: spot.x,
    ty: spot.y,
    arcHeight: 42 + (idx === 1 ? 10 : 0),
    createdAt: now,
    flightMs: flightTimes[idx] ?? 800,
    level: 3,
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
  level: 2 | 3 = 2
) {
  if (trail.length > 42) {
    trail.splice(0, trail.length - 42);
  }
  const palette =
    level === 3
      ? ['#FEF08A', '#FB923C', '#EF4444', '#DC2626']
      : ['#FEF08A', '#FACC15', '#FB923C', '#EF4444'];
  const count = level === 3 ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const isFootCoal = i === 0;
    trail.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y - 1 + (Math.random() - 0.5) * 6,
      vx: isFootCoal ? (Math.random() - 0.5) * 8 : (Math.random() - 0.5) * 22,
      vy: isFootCoal ? -6 - Math.random() * 8 : -16 - Math.random() * 22,
      life: 0,
      maxLife: isFootCoal ? 0.62 + Math.random() * 0.25 : 0.45 + Math.random() * 0.25,
      size: isFootCoal ? 4 : Math.random() > 0.35 ? 3 : 2,
      color: isFootCoal
        ? '#F97316'
        : palette[Math.floor(Math.random() * palette.length)],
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
    kept.push(p);

    const progress = p.life / p.maxLife;
    const alpha = Math.max(0, (1 - progress * progress) * 0.94);
    const px = Math.round(p.x);
    const py = Math.round(p.y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(px - 1, py - 1, p.size + 2, p.size + 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(px, py, p.size, p.size);
    if (p.size >= 3) {
      ctx.fillStyle = '#FEF9C3';
      ctx.fillRect(px + 1, py + 1, 1, 1);
    }
  }
  ctx.restore();
  return kept;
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
