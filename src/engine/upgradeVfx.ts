import { AvatarConfig, CharacterAction } from '../types/avatar';

export const HOA_THAN_CAST_DURATION_MS = 660;
export const HOA_THAN_IMPACT_MS = 330;

export interface HoaThanGroundFire {
  id: number;
  x: number;
  y: number;
  level: 1 | 2;
  createdAt: number;
  expiresAt: number;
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
  tier: 1 | 2;
  impactSpawned: boolean;
}

export function getHoaThanCastPoseMetrics(elapsedMs: number): {
  p: number;
  bodyY: number;
  headY: number;
  handShiftX: number;
  handShiftY: number;
  staffTiltOffset: number;
} {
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
  tick: number
): number {
  const dir = isLeftSide ? -1 : 1;
  const restAngle = isLeftSide ? -0.34 : 0.34;
  if (action === 'hoa_than_cast') {
    const metrics = getHoaThanCastPoseMetrics(tick % HOA_THAN_CAST_DURATION_MS);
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
  level: 1 | 2,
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
  const angle = getHoaThanScepterAngle(isLeftSide, action, tick);
  const shaftDx = Math.sin(angle);
  const shaftDy = -Math.cos(angle);
  const perpX = Math.cos(angle);
  const perpY = Math.sin(angle);

  const upperLen = level === 2 ? 22 : 19;
  const lowerLen = level === 2 ? 7 : 5.5;

  const pommelX = hx - shaftDx * lowerLen;
  const pommelY = hy - shaftDy * lowerLen;
  const crownX = hx + shaftDx * upperLen;
  const crownY = hy + shaftDy * upperLen;
  const tipX = crownX + shaftDx * (level === 2 ? 14 : 10.5);
  const tipY = crownY + shaftDy * (level === 2 ? 14 : 10.5);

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
  tick: number
): { tipX: number; tipY: number; crownX: number; crownY: number } | null {
  if (config.handId !== 'hoa_than_lv1' && config.handId !== 'hoa_than_lv2') {
    return null;
  }
  const level: 1 | 2 = config.handId === 'hoa_than_lv2' ? 2 : 1;
  const isLeftSide = config.view !== 'back';
  const breath = Math.floor(tick / 650) % 2;
  const walkPhase = (tick % 640) / 640;

  let hx = isLeftSide ? 28 : 67;
  let hy = 71;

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
    const m = getHoaThanCastPoseMetrics(tick % HOA_THAN_CAST_DURATION_MS);
    hx = (isLeftSide ? 28 : 67) + (isLeftSide ? m.handShiftX : -m.handShiftX);
    hy = 71 + m.handShiftY;
  }

  const geom = getHoaThanStaffGeometry(hx, hy, isLeftSide, level, action, tick);
  return {
    tipX: geom.tipX,
    tipY: geom.tipY,
    crownX: geom.crownX,
    crownY: geom.crownY,
  };
}

export function computeHoaThanCastFrame(elapsedMs: number): {
  pFrame: number;
  pSampleTick: number;
} {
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

export function spawnHoaThanTrailEmber(
  trail: HoaThanTrailEmber[],
  x: number,
  y: number
) {
  if (trail.length > 36) {
    trail.splice(0, trail.length - 36);
  }
  const palette = ['#FEF08A', '#FB923C', '#F97316', '#EF4444'];
  const count = 1 + (Math.random() > 0.55 ? 1 : 0);
  for (let i = 0; i < count; i++) {
    trail.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y - 2 + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 14,
      vy: -14 - Math.random() * 18,
      life: 0,
      maxLife: 0.36 + Math.random() * 0.22,
      size: Math.random() > 0.45 ? 3 : 2,
      color: palette[Math.floor(Math.random() * palette.length)],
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
  for (const p of trail) {
    p.life += dt;
    if (p.life >= p.maxLife) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    kept.push(p);

    const alpha = Math.max(0, (1 - p.life / p.maxLife) * 0.72);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, p.size + 2, p.size + 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    ctx.restore();
  }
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

  const fx = Math.round(fire.x);
  const fy = Math.round(fire.y);
  const step = Math.floor(tick / 90);

  ctx.save();
  ctx.globalAlpha = fadeOut;

  // 1. Charred ember ground scorch ring + glowing ash bed
  const rx = isLv2 ? 19 : 11;
  const ry = isLv2 ? 7 : 4.5;
  ctx.fillStyle = 'rgba(40, 12, 8, 0.55)';
  ctx.beginPath();
  ctx.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isLv2 ? 'rgba(234, 88, 12, 0.42)' : 'rgba(249, 115, 22, 0.32)';
  ctx.beginPath();
  ctx.ellipse(fx, fy - 1, rx - 3, ry - 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glowing ember pebbles around base
  const pebbleOffsets = isLv2
    ? [-14, -8, -3, 4, 10, 14]
    : [-7, -2, 3, 7];
  for (let i = 0; i < pebbleOffsets.length; i++) {
    const px = fx + pebbleOffsets[i];
    const py = fy + ((i % 2 === 0) ? 1 : -2);
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(px - 1, py - 1, 4, 3);
    ctx.fillStyle = (step + i) % 2 === 0 ? '#FB923C' : '#FACC15';
    ctx.fillRect(px, py, 2, 1);
  }

  // 2. Pixel HD Layered Flame Tongues (anchored around (fx, fy))
  const drawFlameColumn = (
    cx: number,
    baseY: number,
    w: number,
    h: number,
    phaseIdx: number
  ) => {
    const flick = Math.sin(tick * 0.015 + phaseIdx * 1.9);
    const sway = Math.round(Math.cos(tick * 0.011 + phaseIdx * 2.3) * 1.6);
    const actualH = Math.max(8, Math.round((h + flick * 3.2) * spawnPop));
    const halfW = Math.max(2, Math.floor(w / 2));

    // Dark crimson outline silhouette
    for (let row = 0; row < actualH; row++) {
      const t = row / actualH;
      const rowHW = Math.max(1, Math.round(halfW * (1 - t * 0.88) + Math.sin(t * Math.PI) * 1.4));
      const rowShift = Math.round(sway * t * t);
      const ryPos = baseY - row;
      ctx.fillStyle = '#450A0A';
      ctx.fillRect(cx - rowHW - 1 + rowShift, ryPos, rowHW * 2 + 3, 1);
    }

    // Crimson outer flame -> Orange mid flame -> Yellow inner core -> White-hot heart
    for (let row = 1; row < actualH - 1; row++) {
      const t = row / actualH;
      const rowHW = Math.max(1, Math.round(halfW * (1 - t * 0.88) + Math.sin(t * Math.PI) * 1.2));
      const rowShift = Math.round(sway * t * t);
      const ryPos = baseY - row;

      ctx.fillStyle = t > 0.72 ? '#DC2626' : '#B91C1C';
      ctx.fillRect(cx - rowHW + rowShift, ryPos, rowHW * 2 + 1, 1);

      if (t < 0.82 && rowHW >= 2) {
        const innerHW = Math.max(1, Math.round(rowHW * 0.72));
        ctx.fillStyle = '#F97316';
        ctx.fillRect(cx - innerHW + rowShift, ryPos, innerHW * 2 + 1, 1);
      }
      if (t < 0.56 && rowHW >= 3) {
        const goldHW = Math.max(1, Math.round(rowHW * 0.45));
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(cx - goldHW + rowShift, ryPos, goldHW * 2 + 1, 1);
      }
      if (t < 0.28 && rowHW >= 3) {
        ctx.fillStyle = '#FEF9C3';
        ctx.fillRect(cx - 1 + rowShift, ryPos, 3, 1);
      }
    }
  };

  if (!isLv2) {
    // Level 1: Compact single central spell fire + two tiny side licks (3s duration)
    drawFlameColumn(fx - 5, fy - 1, 8, 15, 1);
    drawFlameColumn(fx + 5, fy - 1, 8, 14, 2);
    drawFlameColumn(fx, fy, 14, 24, 0);
  } else {
    // Level 2: Grand multi-layered inferno blaze (wider, taller, denser, 5s duration)
    drawFlameColumn(fx - 13, fy - 2, 10, 22, 1);
    drawFlameColumn(fx + 13, fy - 2, 10, 21, 2);
    drawFlameColumn(fx - 7, fy - 1, 14, 30, 3);
    drawFlameColumn(fx + 7, fy - 1, 14, 29, 4);
    drawFlameColumn(fx, fy, 20, 38, 0);
  }

  // 3. Rising Pixel HD Embers
  const sparkCount = isLv2 ? 7 : 3;
  for (let i = 0; i < sparkCount; i++) {
    const period = isLv2 ? 950 : 1100;
    const sp = ((tick / period + i * (1 / sparkCount)) % 1 + 1) % 1;
    const sx = Math.round(
      fx + Math.sin(sp * Math.PI * 2 + i * 2.1) * (isLv2 ? 14 : 7)
    );
    const sy = Math.round(fy - 10 - sp * (isLv2 ? 40 : 24));
    ctx.globalAlpha = fadeOut * Math.sin(sp * Math.PI) * 0.9;
    ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
    ctx.fillRect(sx, sy, isLv2 && i % 3 === 0 ? 3 : 2, isLv2 && i % 3 === 0 ? 3 : 2);
  }

  ctx.restore();
}
