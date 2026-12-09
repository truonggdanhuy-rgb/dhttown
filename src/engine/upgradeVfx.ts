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

  const upperLen = level === 2 ? 25 : 23;
  const lowerLen = level === 2 ? 8 : 7;

  const pommelX = hx - shaftDx * lowerLen;
  const pommelY = hy - shaftDy * lowerLen;
  const crownX = hx + shaftDx * upperLen;
  const crownY = hy + shaftDy * upperLen;
  const tipX = crownX + shaftDx * (level === 2 ? 16.5 : 13.5);
  const tipY = crownY + shaftDy * (level === 2 ? 16.5 : 13.5);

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
  ctx.save();
  for (const p of trail) {
    p.life += dt;
    if (p.life >= p.maxLife) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    kept.push(p);

    const alpha = Math.max(0, (1 - p.life / p.maxLife) * 0.72);
    const px = Math.round(p.x);
    const py = Math.round(p.y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(px - 1, py - 1, p.size + 2, p.size + 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(px, py, p.size, p.size);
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

  const fx = Math.round(fire.x);
  const fy = Math.round(fire.y);
  const step = Math.floor(tick / 90);

  ctx.save();
  ctx.globalAlpha = fadeOut;

  // 1. Charred ember ground scorch ring + glowing ash bed (wider on both Lv1 & Lv2)
  const rx = isLv2 ? 23 : 16;
  const ry = isLv2 ? 8.5 : 6.2;
  ctx.fillStyle = 'rgba(40, 12, 8, 0.52)';
  ctx.beginPath();
  ctx.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isLv2 ? 'rgba(234, 88, 12, 0.45)' : 'rgba(220, 38, 38, 0.38)';
  ctx.beginPath();
  ctx.ellipse(fx, fy - 1, rx - 3, ry - 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glowing red-amber ember coals around base
  const pebbleOffsets = isLv2
    ? [-17, -11, -5, 0, 6, 12, 17]
    : [-12, -6, 0, 6, 12];
  for (let i = 0; i < pebbleOffsets.length; i++) {
    const px = fx + pebbleOffsets[i];
    const py = fy + ((i % 2 === 0) ? 1 : -2);
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(px - 1, py - 1, 4, 3);
    ctx.fillStyle = (step + i) % 2 === 0 ? '#EF4444' : '#FB923C';
    ctx.fillRect(px, py, 2, 1);
  }

  // 2. Zero-lag Pixel HD Stepped Flame Columns (2px crisp steps cut draw calls >50%)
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
      const rowHW = Math.max(1, Math.round(halfW * (1 - t * 0.86) + Math.sin(t * Math.PI) * 1.6));
      const rowShift = Math.round(sway * t * t);
      ctx.fillRect(cx - rowHW - 1 + rowShift, baseY - row - 1, rowHW * 2 + 3, 2);
    }

    // Pass B: Outer scarlet flame
    for (let row = 1; row < actualH - 1; row += 2) {
      const t = row / actualH;
      const rowHW = Math.max(1, Math.round(halfW * (1 - t * 0.86) + Math.sin(t * Math.PI) * 1.3));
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

  if (!isLv2) {
    // Level 1: Lush, wider & prettier crimson-gold fire cluster (3s duration)
    drawFlameColumn(fx - 11, fy - 2, 10, 17, 1);
    drawFlameColumn(fx + 11, fy - 2, 10, 16, 2);
    drawFlameColumn(fx - 6, fy - 1, 14, 24, 3);
    drawFlameColumn(fx + 6, fy - 1, 14, 23, 4);
    drawFlameColumn(fx, fy, 20, 32, 0);
  } else {
    // Level 2: Grand multi-layered inferno blaze (5s duration)
    drawFlameColumn(fx - 16, fy - 2, 12, 24, 1);
    drawFlameColumn(fx + 16, fy - 2, 12, 23, 2);
    drawFlameColumn(fx - 9, fy - 1, 16, 33, 3);
    drawFlameColumn(fx + 9, fy - 1, 16, 32, 4);
    drawFlameColumn(fx, fy, 24, 43, 0);
  }

  // 3. Rising Pixel HD Red/Scarlet Embers ("than đỏ bay trên đóm lửa")
  const sparkCount = isLv2 ? 12 : 7;
  for (let i = 0; i < sparkCount; i++) {
    const period = isLv2 ? 950 : 1050;
    const sp = ((tick / period + i * (1 / sparkCount)) % 1 + 1) % 1;
    const sx = Math.round(
      fx + Math.sin(sp * Math.PI * 2 + i * 2.15) * (isLv2 ? 18 : 13)
    );
    const sy = Math.round(fy - 10 - sp * (isLv2 ? 48 : 34));
    const emberSize = i % 3 === 0 ? 3 : 2;
    ctx.globalAlpha = fadeOut * Math.sin(sp * Math.PI) * 0.94;
    // Deep shadow edge + vivid glowing red coal core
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
