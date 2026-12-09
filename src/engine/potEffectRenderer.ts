import { POT_BY_ID, PotId } from '../data/potCatalog';
import { getPotDrawRect, POT_WORLD_H, POT_WORLD_W } from './potSpriteLoader';

// Pre-baked offscreen sprite caches (zero per-frame gradient or shadowBlur cost = 60 FPS locked)
const glowStampCache = new Map<string, HTMLCanvasElement>();
const mistStampCache = new Map<string, HTMLCanvasElement>();
const ringStampCache = new Map<string, HTMLCanvasElement>();
const starburstStampCache = new Map<string, HTMLCanvasElement>();

function getGlowStamp(rgb: string, size: number): HTMLCanvasElement {
  const key = `${rgb}|${size}`;
  const hit = glowStampCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const r = size / 2;
  const grad = ctx.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.32, `rgba(${rgb}, 0.72)`);
  grad.addColorStop(0.68, `rgba(${rgb}, 0.25)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  glowStampCache.set(key, c);
  return c;
}

function getMistStamp(rgb: string, size: number): HTMLCanvasElement {
  const key = `${rgb}|${size}`;
  const hit = mistStampCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const r = size / 2;
  const grad = ctx.createRadialGradient(r, r, r * 0.1, r, r, r);
  grad.addColorStop(0, `rgba(${rgb}, 0.65)`);
  grad.addColorStop(0.55, `rgba(${rgb}, 0.3)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  mistStampCache.set(key, c);
  return c;
}

function getStarburstStamp(rgb: string, size: number): HTMLCanvasElement {
  const key = `${rgb}|${size}`;
  const hit = starburstStampCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.48;

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    const len = i % 2 === 0 ? maxR : maxR * 0.74;
    const grad = ctx.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, `rgba(${rgb}, 0.88)`);
    grad.addColorStop(0.45, `rgba(${rgb}, 0.34)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.lineTo(len, 0);
    ctx.lineTo(0, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  starburstStampCache.set(key, c);
  return c;
}

function getMagicRingStamp(
  outerHex: string,
  innerHex: string,
  w: number,
  h: number,
  doubleRing: boolean
): HTMLCanvasElement {
  const key = `${outerHex}|${innerHex}|${w}|${h}|${doubleRing ? 2 : 1}`;
  const hit = ringStampCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const cx = w / 2;
  const cy = h / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, h / w);

  ctx.beginPath();
  ctx.arc(0, 0, w * 0.44, 0, Math.PI * 2);
  ctx.strokeStyle = outerHex;
  ctx.lineWidth = doubleRing ? 3 : 1.75;
  ctx.stroke();

  if (doubleRing) {
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.34, 0, Math.PI * 2);
    ctx.strokeStyle = innerHex;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rx = Math.cos(ang) * w * 0.39;
      const ry = Math.sin(ang) * w * 0.39;
      ctx.fillRect(Math.round(rx - 1.5), Math.round(ry - 1.5), 3, 3);
    }
  }
  ctx.restore();
  ringStampCache.set(key, c);
  return c;
}

function drawStarFlare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  arm: number,
  color: string,
  haloRgb?: string,
  haloSize = 16
) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (haloRgb) {
    const glow = getGlowStamp(haloRgb, haloSize);
    ctx.drawImage(
      glow,
      Math.round(ix - haloSize / 2),
      Math.round(iy - haloSize / 2)
    );
  }
  ctx.fillStyle = color;
  ctx.fillRect(ix - arm, iy, arm * 2 + 1, 1);
  ctx.fillRect(ix, iy - arm, 1, arm * 2 + 1);
  if (arm >= 3) {
    ctx.fillRect(ix - 1, iy - 1, 3, 3);
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(ix, iy, 1, 1);
}

/**
 * Crisp 4-point diamond prism glint + diagonal facet rays for dazzling Rank S shimmer
 */
function drawDiamondSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  arm: number,
  rayColor: string,
  haloRgb: string,
  haloSize = 18
) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const glow = getGlowStamp(haloRgb, haloSize);
  ctx.drawImage(
    glow,
    Math.round(ix - haloSize / 2),
    Math.round(iy - haloSize / 2)
  );

  // Outer long cross rays
  ctx.fillStyle = rayColor;
  ctx.fillRect(ix - arm, iy, arm * 2 + 1, 1);
  ctx.fillRect(ix, iy - arm, 1, arm * 2 + 1);

  // Subtle diagonal crystal facets when arm >= 3
  if (arm >= 3) {
    ctx.fillRect(ix - 1, iy - 1, 3, 3);
    ctx.fillRect(ix - 2, iy - 2, 1, 1);
    ctx.fillRect(ix + 2, iy - 2, 1, 1);
    ctx.fillRect(ix - 2, iy + 2, 1, 1);
    ctx.fillRect(ix + 2, iy + 2, 1, 1);
  }

  // Hot white star core
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(ix - Math.max(1, arm - 2), iy, Math.max(1, arm - 2) * 2 + 1, 1);
  ctx.fillRect(ix, iy - Math.max(1, arm - 2), 1, Math.max(1, arm - 2) * 2 + 1);
}

function drawRisingMistPuff(
  ctx: CanvasRenderingContext2D,
  rgb: string,
  cx: number,
  startY: number,
  phase: number,
  riseDist: number,
  swayAmp: number,
  size: number,
  peakAlpha: number
) {
  const p = ((phase % 1) + 1) % 1;
  const alpha = Math.sin(p * Math.PI) * peakAlpha;
  if (alpha <= 0.03) return;
  const x = cx + Math.sin(p * Math.PI * 2 + phase * 3.1) * swayAmp;
  const y = startY - p * riseDist;
  const curSize = Math.round(size * (0.75 + p * 0.55));
  const stamp = getMistStamp(rgb, size);
  ctx.globalAlpha = alpha;
  ctx.drawImage(
    stamp,
    Math.round(x - curSize / 2),
    Math.round(y - curSize / 2),
    curSize,
    curSize
  );
}

/**
 * Rendered directly BEHIND the pot sprite:
 * - Rank B: zero effect
 * - Rank A: gentle luminous back glow + soft floor ring ("hiệu ứng chút xíu")
 * - Rank S: blazing radiant starburst + rotating rune pedestal + dual mythic aura + shimmering mist
 */
export function drawPotBackEffect(
  ctx: CanvasRenderingContext2D,
  potId: PotId,
  drawX: number,
  drawY: number,
  tick: number,
  seed: number
) {
  const meta = POT_BY_ID[potId];
  if (!meta || meta.rank === 'B') return;

  const cx = drawX + POT_WORLD_W / 2;
  const cy = drawY + POT_WORLD_H / 2 + 4;
  const baseY = drawY + POT_WORLD_H - 4;
  const pulse = 0.5 + 0.5 * Math.sin(tick * 0.0038 + seed * 1.7);

  if (meta.rank === 'A') {
    let rgb = '244, 114, 182';
    let ringHex = '#F472B6';
    if (potId === 'nguyet_than') {
      rgb = '167, 139, 250';
      ringHex = '#FDE047';
    } else if (potId === 'rung_co_thu') {
      rgb = '132, 204, 22';
      ringHex = '#A3E635';
    } else if (potId === 'truc_thanh_phong') {
      rgb = '52, 211, 153';
      ringHex = '#6EE7B7';
    } else if (potId === 'ho_ly_hy_su') {
      rgb = '251, 113, 133';
      ringHex = '#FDA4AF';
    } else if (potId === 'thuy_tinh_huyen_bi') {
      rgb = '56, 189, 248';
      ringHex = '#7DD3FC';
    }

    const backGlow = getGlowStamp(rgb, 72);
    const ring = getMagicRingStamp(ringHex, '#FFFFFF', 58, 18, false);

    ctx.save();
    ctx.globalAlpha = 0.24 + pulse * 0.16;
    ctx.drawImage(backGlow, Math.round(cx - 36), Math.round(cy - 36));
    ctx.globalAlpha = 0.28 + pulse * 0.2;
    ctx.drawImage(ring, Math.round(cx - 29), Math.round(baseY - 9));
    ctx.restore();
    return;
  }

  // ======================== RANK S: MYTHIC RADIANCE + ROTATING RUNE MANDALA ========================
  let outerRgb = '236, 72, 153';
  let innerRgb = '250, 204, 21';
  let rayRgb = '253, 224, 71';
  let mistRgb = '253, 224, 246';
  let outerRingHex = '#F472B6';
  let innerRingHex = '#FDE047';
  let runeHex = '#FEF08A';

  if (potId === 'tinh_van_co_nguyet') {
    outerRgb = '99, 102, 241';
    innerRgb = '56, 189, 248';
    rayRgb = '125, 211, 252';
    mistRgb = '186, 230, 253';
    outerRingHex = '#818CF8';
    innerRingHex = '#7DD3FC';
    runeHex = '#E0F2FE';
  } else if (potId === 'xich_long_de_vuong') {
    outerRgb = '239, 68, 68';
    innerRgb = '251, 191, 36';
    rayRgb = '253, 224, 71';
    mistRgb = '254, 215, 170';
    outerRingHex = '#EF4444';
    innerRingHex = '#FDE047';
    runeHex = '#FEF08A';
  }

  const outerStamp = getGlowStamp(outerRgb, 108);
  const innerStamp = getGlowStamp(innerRgb, 76);
  const starburst = getStarburstStamp(rayRgb, 94);
  const pedestalRing = getMagicRingStamp(
    outerRingHex,
    innerRingHex,
    78,
    25,
    true
  );

  ctx.save();
  // 1) Crisp pedestal shadow + pulsing base radiance + double rune ring
  ctx.fillStyle = 'rgba(12, 18, 12, 0.36)';
  ctx.fillRect(Math.round(cx - 26), Math.round(baseY), 52, 5);
  ctx.fillRect(Math.round(cx - 20), Math.round(baseY + 5), 40, 2);

  ctx.globalAlpha = 0.62 + pulse * 0.28;
  ctx.drawImage(
    innerStamp,
    Math.round(cx - 38),
    Math.round(baseY - 15),
    76,
    26
  );

  ctx.globalAlpha = 0.78 + pulse * 0.22;
  ctx.drawImage(pedestalRing, Math.round(cx - 39), Math.round(baseY - 12));

  // Orbiting floor rune sparks gliding along the base mandala
  for (let i = 0; i < 6; i++) {
    const ang = tick * 0.0022 + seed + (i * Math.PI * 2) / 6;
    const rx = cx + Math.cos(ang) * 32;
    const ry = baseY + Math.sin(ang) * 9.5;
    const gPulse = 0.55 + 0.45 * Math.sin(tick * 0.006 + i * 1.3);
    ctx.globalAlpha = gPulse;
    ctx.fillStyle = runeHex;
    ctx.fillRect(Math.round(rx - 1), Math.round(ry - 1), 3, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(rx), Math.round(ry), 1, 1);
  }

  // 2) Dual-Tone Mythic Back Aura + Slowly Rotating 8-Ray Halo Starburst
  ctx.globalAlpha = 0.62 + pulse * 0.28;
  ctx.drawImage(outerStamp, Math.round(cx - 54), Math.round(cy - 54));
  ctx.globalAlpha = 0.5 + pulse * 0.28;
  ctx.drawImage(innerStamp, Math.round(cx - 38), Math.round(cy - 40));

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy - 2));
  ctx.rotate(tick * 0.00045 + seed);
  ctx.globalAlpha = 0.34 + pulse * 0.24;
  ctx.drawImage(starburst, -47, -47);
  ctx.restore();

  // 3) Luminous drifting mythic mist plumes rising behind rim
  const tSmoke = tick * 0.00048 + seed * 0.29;
  drawRisingMistPuff(ctx, mistRgb, cx - 18, drawY + 18, tSmoke, 30, 6, 30, 0.58);
  drawRisingMistPuff(ctx, mistRgb, cx + 18, drawY + 16, tSmoke + 0.48, 32, 6, 30, 0.55);
  ctx.restore();
}

/**
 * Rendered directly IN FRONT of the pot sprite:
 * - Rank B: zero effect
 * - Rank A: delicate, charming themed glints ("hiệu ứng chút xíu")
 * - Rank S: dazzling diamond sparkles, shimmering stardust trails, radiant orbs, mist, and neon focal points
 */
export function drawPotFrontEffect(
  ctx: CanvasRenderingContext2D,
  potId: PotId,
  drawX: number,
  drawY: number,
  tick: number,
  seed: number
) {
  const meta = POT_BY_ID[potId];
  if (!meta || meta.rank === 'B') return;

  const { dx, dy, dw, dh } = getPotDrawRect(potId);
  const sx = drawX + dx;
  const sy = drawY + dy;
  const cx = drawX + POT_WORLD_W / 2;

  ctx.save();

  if (meta.rank === 'A') {
    const t = tick * 0.0024 + seed * 1.43;

    if (potId === 'lien_hoa_tien_canh') {
      for (let i = 0; i < 2; i++) {
        const p = 0.4 + 0.6 * Math.sin(tick * 0.0044 + seed + i * Math.PI);
        ctx.globalAlpha = p * 0.85;
        drawStarFlare(
          ctx,
          sx + (i === 0 ? dw * 0.09 : dw * 0.91),
          sy + dh * 0.66,
          2,
          '#5EEAD4',
          '45, 212, 191',
          14
        );
      }
      for (let i = 0; i < 2; i++) {
        const loop = ((tick * 0.013 + seed * 9 + i * 15) % 36) / 36;
        const px = cx + Math.sin(loop * Math.PI * 2 + i * 2.4) * 16;
        const py = sy + dh * 0.78 - loop * 34;
        ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.8;
        ctx.fillStyle = '#F9A8D4';
        ctx.fillRect(Math.round(px - 1), Math.round(py), 2, 2);
      }
    } else if (potId === 'nguyet_than') {
      for (let i = 0; i < 3; i++) {
        const ang = t * 0.8 + (i * Math.PI * 2) / 3;
        const bx = cx + Math.cos(ang) * (dw * 0.44);
        const by = sy + dh * 0.5 + Math.sin(ang) * 13;
        const twinkle = 0.45 + 0.55 * Math.sin(tick * 0.0052 + i * 1.7);
        ctx.globalAlpha = twinkle * 0.9;
        drawStarFlare(
          ctx,
          bx,
          by,
          2,
          i % 2 === 0 ? '#FDE047' : '#7DD3FC',
          i % 2 === 0 ? '250, 204, 21' : '56, 189, 248',
          12
        );
      }
    } else if (potId === 'rung_co_thu') {
      const fireflyGlow = getGlowStamp('163, 230, 53', 14);
      for (let i = 0; i < 3; i++) {
        const p = tick * 0.002 + seed * 1.9 + i * 2.1;
        const fx = cx + Math.cos(p * 1.1 + i) * (15 + i * 4);
        const fy = sy + dh * 0.46 + Math.sin(p * 1.4 + i) * 14;
        const glow = 0.45 + 0.55 * Math.sin(tick * 0.005 + i * 1.9);
        ctx.globalAlpha = glow * 0.85;
        ctx.drawImage(fireflyGlow, Math.round(fx - 7), Math.round(fy - 7));
        ctx.fillStyle = '#BEF264';
        ctx.fillRect(Math.round(fx - 1), Math.round(fy - 1), 2, 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1);
      }
    } else if (potId === 'truc_thanh_phong') {
      for (let i = 0; i < 2; i++) {
        const loop = ((tick * 0.016 + seed * 11 + i * 20) % 44) / 44;
        const wx = sx + dw - 2 - loop * (dw + 6);
        const wy = sy + dh * (0.36 + i * 0.3) + Math.sin(loop * 6.28 + i) * 4;
        ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.65;
        ctx.fillStyle = '#A7F3D0';
        ctx.fillRect(Math.round(wx), Math.round(wy), 8, 1);
        ctx.fillStyle = '#4ADE80';
        ctx.fillRect(Math.round(wx - 2), Math.round(wy + 1), 3, 2);
      }
      const p = 0.45 + 0.55 * Math.sin(tick * 0.0045 + seed);
      ctx.globalAlpha = p * 0.85;
      drawStarFlare(ctx, sx + dw * 0.24, sy + dh * 0.3, 2, '#6EE7B7', '52, 211, 153', 13);
    } else if (potId === 'ho_ly_hy_su') {
      for (let i = 0; i < 3; i++) {
        const loop = ((tick * 0.013 + seed * 13 + i * 12) % 38) / 38;
        const px = sx + 6 + ((i * 17 + loop * 22) % (dw - 8));
        const py = sy + 2 + loop * (dh - 4);
        ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.82;
        ctx.fillStyle = i % 2 === 0 ? '#F9A8D4' : '#FCE7F3';
        ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
      }
      const bellPulse = 0.45 + 0.55 * Math.sin(tick * 0.0048 + seed);
      ctx.globalAlpha = bellPulse * 0.9;
      drawStarFlare(ctx, sx + dw * 0.14, sy + dh * 0.52, 2, '#FDE047', '250, 204, 21', 13);
      drawStarFlare(ctx, sx + dw * 0.86, sy + dh * 0.52, 2, '#FDE047', '250, 204, 21', 13);
    } else if (potId === 'thuy_tinh_huyen_bi') {
      const spots: Array<[number, number, string, string]> = [
        [sx + dw * 0.19, sy + dh * 0.28, '#7DD3FC', '56, 189, 248'],
        [cx, sy + dh * 0.48, '#E0F2FE', '56, 189, 248'],
        [sx + dw * 0.84, sy + dh * 0.38, '#DDD6FE', '167, 139, 250'],
      ];
      for (let i = 0; i < spots.length; i++) {
        const p = 0.45 + 0.55 * Math.sin(tick * 0.005 + seed + i * 1.9);
        if (p < 0.25) continue;
        ctx.globalAlpha = p * 0.88;
        drawStarFlare(ctx, spots[i][0], spots[i][1], 2, spots[i][2], spots[i][3], 13);
      }
    }

    ctx.restore();
    return;
  }

  // ======================== RANK S: DAZZLING DIAMOND SPARKLES + MYTHIC ORBS ========================
  const tMist = tick * 0.00056 + seed * 0.37;

  // Shared 8-point popping glitter diamond bursts across the pot silhouette
  const glitterAnchors: Array<[number, number]> = [
    [0.14, 0.22],
    [0.86, 0.24],
    [0.26, 0.56],
    [0.74, 0.54],
    [0.12, 0.78],
    [0.88, 0.76],
    [0.36, 0.3],
    [0.65, 0.84],
  ];

  if (potId === 'cuu_lien_ngoc_hoang') {
    // 1) Radiant rose-gold lotus vapor + drifting golden-pink blossom petals
    drawRisingMistPuff(ctx, '251, 207, 232', cx - 13, sy + 14, tMist, 26, 5, 24, 0.6);
    drawRisingMistPuff(ctx, '254, 240, 138', cx + 13, sy + 16, tMist + 0.52, 28, 5, 22, 0.55);

    for (let i = 0; i < 4; i++) {
      const loop = ((tick * 0.015 + seed * 7 + i * 9) % 36) / 36;
      const px = cx + Math.sin(loop * Math.PI * 2 + i * 1.6) * 24;
      const py = sy + dh * 0.82 - loop * 46;
      ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.95;
      ctx.fillStyle = i % 2 === 0 ? '#F9A8D4' : '#FEF08A';
      ctx.fillRect(Math.round(px - 1), Math.round(py), 3, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
    }

    // 2) Twin blazing amethyst diamond prism flares + side lotus pearl flares
    const gemPulse = 0.55 + 0.45 * Math.sin(tick * 0.0062 + seed);
    ctx.globalAlpha = 0.65 + gemPulse * 0.35;
    drawDiamondSparkle(
      ctx,
      sx + dw * 0.48,
      sy + dh * 0.391,
      gemPulse > 0.6 ? 5 : 4,
      '#F5D0FE',
      '232, 121, 249',
      28
    );
    drawDiamondSparkle(
      ctx,
      sx + dw * 0.48,
      sy + dh * 0.76,
      4,
      '#F0ABFC',
      '217, 70, 239',
      22
    );
    drawDiamondSparkle(ctx, sx + dw * 0.145, sy + dh * 0.43, 3, '#FBCFE8', '244, 114, 182', 18);
    drawDiamondSparkle(ctx, sx + dw * 0.845, sy + dh * 0.43, 3, '#FBCFE8', '244, 114, 182', 18);

    // 3) 6 orbiting gold & pink mythic stardust orbs with shimmering trails
    for (let i = 0; i < 6; i++) {
      const ang = tick * 0.0024 + seed + (i * Math.PI * 2) / 6;
      const bx = cx + Math.cos(ang) * (dw * 0.5);
      const by = sy + dh * 0.48 + Math.sin(ang) * 19;
      const tx = cx + Math.cos(ang - 0.18) * (dw * 0.5);
      const ty = sy + dh * 0.48 + Math.sin(ang - 0.18) * 19;
      const twinkle = 0.55 + 0.45 * Math.sin(tick * 0.007 + i * 1.4);
      ctx.globalAlpha = twinkle * 0.65;
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FBCFE8';
      ctx.fillRect(Math.round(tx), Math.round(ty), 2, 2);

      ctx.globalAlpha = twinkle;
      drawDiamondSparkle(
        ctx,
        bx,
        by,
        twinkle > 0.68 ? 4 : 3,
        i % 2 === 0 ? '#FDE047' : '#F9A8D4',
        i % 2 === 0 ? '250, 204, 21' : '244, 114, 182',
        18
      );
    }

    // 4) Popping diamond micro-sparkles over pot facets
    for (let i = 0; i < glitterAnchors.length; i++) {
      const raw = Math.sin(tick * 0.0085 + seed * 2.1 + i * 1.85);
      if (raw < 0.2) continue;
      const gx = sx + dw * glitterAnchors[i][0];
      const gy = sy + dh * glitterAnchors[i][1];
      ctx.globalAlpha = raw;
      drawDiamondSparkle(
        ctx,
        gx,
        gy,
        raw > 0.72 ? 3 : 2,
        i % 2 === 0 ? '#FEF08A' : '#FBCFE8',
        i % 2 === 0 ? '250, 204, 21' : '244, 114, 182',
        14
      );
    }
  } else if (potId === 'tinh_van_co_nguyet') {
    // 1) Celestial cosmic nebula mist billowing around clouds
    drawRisingMistPuff(ctx, '125, 211, 252', cx - 14, sy + dh * 0.72, tMist, 28, 6, 26, 0.64);
    drawRisingMistPuff(ctx, '196, 181, 253', cx + 14, sy + dh * 0.68, tMist + 0.46, 30, 6, 26, 0.6);

    // 2) Luminous crescent moon halo + dazzling electric sapphire diamond bursts
    const pulse = 0.55 + 0.45 * Math.sin(tick * 0.0062 + seed);
    const moonGlow = getGlowStamp('253, 224, 71', 32);
    ctx.globalAlpha = 0.42 + pulse * 0.3;
    ctx.drawImage(
      moonGlow,
      Math.round(sx + dw * 0.43 - 16),
      Math.round(sy + dh * 0.57 - 16)
    );

    ctx.globalAlpha = 0.65 + pulse * 0.35;
    drawDiamondSparkle(
      ctx,
      sx + dw * 0.515,
      sy + dh * 0.361,
      pulse > 0.6 ? 5 : 4,
      '#E0F2FE',
      '56, 189, 248',
      28
    );
    drawDiamondSparkle(ctx, sx + dw * 0.515, sy + dh * 0.761, 4, '#7DD3FC', '56, 189, 248', 22);
    drawDiamondSparkle(ctx, sx + dw * 0.105, sy + dh * 0.72, 4, '#BAE6FD', '56, 189, 248', 20);
    drawDiamondSparkle(ctx, sx + dw * 0.905, sy + dh * 0.72, 4, '#BAE6FD', '56, 189, 248', 20);

    // 3) 6 orbiting cosmic stardust orbs with luminous tails
    for (let i = 0; i < 6; i++) {
      const ang = -tick * 0.0023 + seed + (i * Math.PI * 2) / 6;
      const bx = cx + Math.cos(ang) * (dw * 0.5);
      const by = sy + dh * 0.5 + Math.sin(ang) * 19;
      const tx = cx + Math.cos(ang + 0.18) * (dw * 0.5);
      const ty = sy + dh * 0.5 + Math.sin(ang + 0.18) * 19;
      const twinkle = 0.55 + 0.45 * Math.sin(tick * 0.0074 + i * 1.5);
      ctx.globalAlpha = twinkle * 0.68;
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#BAE6FD';
      ctx.fillRect(Math.round(tx), Math.round(ty), 2, 2);

      ctx.globalAlpha = twinkle;
      drawDiamondSparkle(
        ctx,
        bx,
        by,
        twinkle > 0.68 ? 4 : 3,
        i % 2 === 0 ? '#FDE047' : '#7DD3FC',
        i % 2 === 0 ? '250, 204, 21' : '56, 189, 248',
        18
      );
    }

    // 4) Crystal constellation micro-sparkles across pot surface
    for (let i = 0; i < glitterAnchors.length; i++) {
      const raw = Math.sin(tick * 0.0088 + seed * 1.7 + i * 2.05);
      if (raw < 0.2) continue;
      const gx = sx + dw * glitterAnchors[i][0];
      const gy = sy + dh * glitterAnchors[i][1];
      ctx.globalAlpha = raw;
      drawDiamondSparkle(
        ctx,
        gx,
        gy,
        raw > 0.72 ? 3 : 2,
        i % 2 === 0 ? '#E0F2FE' : '#DDD6FE',
        i % 2 === 0 ? '56, 189, 248' : '167, 139, 250',
        14
      );
    }
  } else if (potId === 'xich_long_de_vuong') {
    // 1) Imperial golden-crimson dragon mist + breath vapor + 8 rising bright golden sparks
    drawRisingMistPuff(ctx, '253, 224, 71', cx - 10, sy + dh * 0.45, tMist, 28, 5, 24, 0.58);
    drawRisingMistPuff(
      ctx,
      '254, 215, 170',
      sx + dw * 0.66,
      sy + dh * 0.5,
      tMist * 1.35 + 0.3,
      20,
      4,
      18,
      0.6
    );

    const emberGlow = getGlowStamp('251, 146, 60', 14);
    for (let i = 0; i < 8; i++) {
      const loop = ((tick * 0.022 + seed * 11 + i * 7) % 42) / 42;
      const ex = cx - 28 + ((i * 9 + Math.sin(loop * 6.28 + i) * 7));
      const ey = sy + dh * 0.84 - loop * 50;
      ctx.globalAlpha = Math.sin(loop * Math.PI);
      ctx.drawImage(emberGlow, Math.round(ex - 7), Math.round(ey - 7));
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
      ctx.fillRect(Math.round(ex - 1), Math.round(ey - 1), 3, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1);
    }

    // 2) BLAZING NEON DRAGON EYE
    const eyePulse = 0.62 + 0.38 * Math.sin(tick * 0.0076 + seed);
    const eyeX = sx + dw * 0.744;
    const eyeY = sy + dh * 0.416;
    const neonEyeHalo = getGlowStamp('255, 45, 32', 26);
    ctx.globalAlpha = 0.72 + eyePulse * 0.28;
    ctx.drawImage(neonEyeHalo, Math.round(eyeX - 13), Math.round(eyeY - 13));
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#FF1E42';
    ctx.fillRect(Math.round(eyeX - 5), Math.round(eyeY), 11, 1);
    ctx.fillRect(Math.round(eyeX - 1), Math.round(eyeY - 1), 3, 3);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(Math.round(eyeX - 1), Math.round(eyeY), 3, 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(eyeX), Math.round(eyeY), 1, 1);

    // 3) Crimson ruby prism diamond flares + orbiting imperial golden dragon orbs
    const rx = sx + dw * 0.488;
    ctx.globalAlpha = 0.68 + eyePulse * 0.32;
    drawDiamondSparkle(
      ctx,
      rx,
      sy + dh * 0.402,
      eyePulse > 0.65 ? 5 : 4,
      '#FECDD3',
      '244, 63, 94',
      26
    );
    drawDiamondSparkle(ctx, rx, sy + dh * 0.771, 4, '#FDA4AF', '244, 63, 94', 22);
    drawDiamondSparkle(ctx, sx + dw * 0.88, sy + dh * 0.24, 4, '#FDE047', '250, 204, 21', 18);

    for (let i = 0; i < 6; i++) {
      const ang = tick * 0.0025 + seed + (i * Math.PI * 2) / 6;
      const bx = cx + Math.cos(ang) * (dw * 0.5);
      const by = sy + dh * 0.48 + Math.sin(ang) * 19;
      const twinkle = 0.55 + 0.45 * Math.sin(tick * 0.0072 + i * 1.6);
      ctx.globalAlpha = twinkle;
      drawDiamondSparkle(
        ctx,
        bx,
        by,
        twinkle > 0.68 ? 4 : 3,
        i % 2 === 0 ? '#FEF08A' : '#FDA4AF',
        i % 2 === 0 ? '250, 204, 21' : '244, 63, 94',
        18
      );
    }

    // 4) Popping golden-ruby scale glints across body
    for (let i = 0; i < glitterAnchors.length; i++) {
      const raw = Math.sin(tick * 0.009 + seed * 2.3 + i * 1.9);
      if (raw < 0.2) continue;
      const gx = sx + dw * glitterAnchors[i][0];
      const gy = sy + dh * glitterAnchors[i][1];
      ctx.globalAlpha = raw;
      drawDiamondSparkle(
        ctx,
        gx,
        gy,
        raw > 0.72 ? 3 : 2,
        i % 2 === 0 ? '#FEF08A' : '#FECDD3',
        i % 2 === 0 ? '250, 204, 21' : '244, 63, 94',
        14
      );
    }
  }

  ctx.restore();
}
