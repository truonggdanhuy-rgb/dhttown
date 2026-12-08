import { POT_BY_ID, PotId } from '../data/potCatalog';
import { getPotDrawRect, POT_WORLD_H, POT_WORLD_W } from './potSpriteLoader';

// Pre-baked offscreen sprite caches (zero per-frame gradient or shadowBlur cost = 60 FPS locked)
const glowStampCache = new Map<string, HTMLCanvasElement>();
const mistStampCache = new Map<string, HTMLCanvasElement>();
const ringStampCache = new Map<string, HTMLCanvasElement>();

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
  grad.addColorStop(0.32, `rgba(${rgb}, 0.68)`);
  grad.addColorStop(0.68, `rgba(${rgb}, 0.22)`);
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
  grad.addColorStop(0, `rgba(${rgb}, 0.62)`);
  grad.addColorStop(0.55, `rgba(${rgb}, 0.28)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  mistStampCache.set(key, c);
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

  // Outer luminous ring
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.44, 0, Math.PI * 2);
  ctx.strokeStyle = outerHex;
  ctx.lineWidth = doubleRing ? 3 : 2;
  ctx.stroke();

  if (doubleRing) {
    // Inner 3D pedestal ring + cardinal rune dots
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
 * - Rank B: zero overhead
 * - Rank A: luminous ground magic ring + vivid back halo matching pot theme
 * - Rank S: bold 3D elevated pedestal base + double rune ring + vibrant dual aura + rising back mist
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
  const pulse = 0.5 + 0.5 * Math.sin(tick * 0.0036 + seed * 1.7);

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

    const backGlow = getGlowStamp(rgb, 78);
    const ring = getMagicRingStamp(ringHex, '#FFFFFF', 64, 20, false);

    ctx.save();
    // Luminous magic aura behind pot
    ctx.globalAlpha = 0.36 + pulse * 0.22;
    ctx.drawImage(backGlow, Math.round(cx - 39), Math.round(cy - 39));
    // Crisp glowing ground circle under pot
    ctx.globalAlpha = 0.42 + pulse * 0.3;
    ctx.drawImage(ring, Math.round(cx - 32), Math.round(baseY - 10));
    ctx.restore();
    return;
  }

  // ======================== RANK S: 3D PEDESTAL + DOUBLE RUNE RING + BACK MIST ========================
  let outerRgb = '236, 72, 153';
  let innerRgb = '250, 204, 21';
  let mistRgb = '253, 224, 246';
  let outerRingHex = '#F472B6';
  let innerRingHex = '#FDE047';

  if (potId === 'tinh_van_co_nguyet') {
    outerRgb = '99, 102, 241';
    innerRgb = '56, 189, 248';
    mistRgb = '186, 230, 253';
    outerRingHex = '#818CF8';
    innerRingHex = '#7DD3FC';
  } else if (potId === 'xich_long_de_vuong') {
    outerRgb = '239, 68, 68';
    innerRgb = '251, 191, 36';
    mistRgb = '254, 215, 170';
    outerRingHex = '#EF4444';
    innerRingHex = '#FDE047';
  }

  const outerStamp = getGlowStamp(outerRgb, 96);
  const innerStamp = getGlowStamp(innerRgb, 68);
  const pedestalRing = getMagicRingStamp(
    outerRingHex,
    innerRingHex,
    74,
    24,
    true
  );

  ctx.save();
  // 1) 3D Ground Drop-Shadow + Radiant Magic Pedestal ("nổi khối")
  ctx.fillStyle = 'rgba(12, 18, 12, 0.34)';
  ctx.fillRect(Math.round(cx - 25), Math.round(baseY), 50, 5);
  ctx.fillRect(Math.round(cx - 19), Math.round(baseY + 5), 38, 2);

  ctx.globalAlpha = 0.5 + pulse * 0.28;
  ctx.drawImage(
    innerStamp,
    Math.round(cx - 34),
    Math.round(baseY - 14),
    68,
    24
  );

  ctx.globalAlpha = 0.68 + pulse * 0.28;
  ctx.drawImage(pedestalRing, Math.round(cx - 37), Math.round(baseY - 11));

  // 2) Vivid Dual-Tone Mythic Back Aura
  ctx.globalAlpha = 0.54 + pulse * 0.26;
  ctx.drawImage(outerStamp, Math.round(cx - 48), Math.round(cy - 48));
  ctx.globalAlpha = 0.42 + pulse * 0.24;
  ctx.drawImage(innerStamp, Math.round(cx - 34), Math.round(cy - 36));

  // 3) Soft drifting back mist plumes rising behind rim ("khói nhẹ")
  const tSmoke = tick * 0.00042 + seed * 0.29;
  drawRisingMistPuff(ctx, mistRgb, cx - 16, drawY + 18, tSmoke, 28, 5, 28, 0.52);
  drawRisingMistPuff(ctx, mistRgb, cx + 16, drawY + 16, tSmoke + 0.48, 30, 6, 28, 0.5);
  ctx.restore();
}

/**
 * Rendered directly IN FRONT of the pot sprite:
 * - Rank B: zero overhead
 * - Rank A: bold, clear themed sparkles, fireflies, wind ribbons, cherry blossoms, or crystal prism bursts
 * - Rank S: mythic flowing mist wisps, orbiting light orbs, neon gems, and blazing NEON dragon eye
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
    const t = tick * 0.0026 + seed * 1.43;

    if (potId === 'lien_hoa_tien_canh') {
      // Twin jade tassel star flares + rising glowing pink-gold lotus petals
      for (let i = 0; i < 2; i++) {
        const p = 0.45 + 0.55 * Math.sin(tick * 0.0046 + seed + i * Math.PI);
        ctx.globalAlpha = p * 0.95;
        drawStarFlare(
          ctx,
          sx + (i === 0 ? dw * 0.07 : dw * 0.93),
          sy + dh * 0.68,
          p > 0.72 ? 3 : 2,
          '#5EEAD4',
          '45, 212, 191',
          16
        );
      }
      for (let i = 0; i < 3; i++) {
        const loop = ((tick * 0.015 + seed * 9 + i * 11) % 34) / 34;
        const px = cx + Math.sin(loop * Math.PI * 2 + i * 2.1) * 18;
        const py = sy + dh * 0.78 - loop * 38;
        ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.9;
        ctx.fillStyle = i === 1 ? '#FDE047' : '#F9A8D4';
        ctx.fillRect(Math.round(px - 1), Math.round(py), 3, 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
    } else if (potId === 'nguyet_than') {
      // Orbiting celestial golden stars + violet stardust glow
      for (let i = 0; i < 4; i++) {
        const ang = t * 0.85 + (i * Math.PI) / 2;
        const bx = cx + Math.cos(ang) * (dw * 0.46);
        const by = sy + dh * 0.5 + Math.sin(ang) * 15;
        const twinkle = 0.5 + 0.5 * Math.sin(tick * 0.0055 + i * 1.7);
        ctx.globalAlpha = 0.45 + twinkle * 0.55;
        drawStarFlare(
          ctx,
          bx,
          by,
          twinkle > 0.7 ? 3 : 2,
          i % 2 === 0 ? '#FDE047' : '#7DD3FC',
          i % 2 === 0 ? '250, 204, 21' : '56, 189, 248',
          14
        );
      }
      // Subtle center star gem glint
      const cp = 0.5 + 0.5 * Math.sin(tick * 0.0048 + seed);
      ctx.globalAlpha = 0.4 + cp * 0.55;
      drawStarFlare(ctx, cx, sy + dh * 0.34, 3, '#BAE6FD', '56, 189, 248', 18);
    } else if (potId === 'rung_co_thu') {
      // 5 glowing magical forest fireflies with luminous halos
      const fireflyGlow = getGlowStamp('163, 230, 53', 16);
      for (let i = 0; i < 5; i++) {
        const p = tick * 0.0022 + seed * 1.9 + i * 1.26;
        const fx = cx + Math.cos(p * 1.15 + i) * (16 + (i % 3) * 6);
        const fy = sy + dh * 0.45 + Math.sin(p * 1.45 + i * 0.8) * 16;
        const glow = 0.48 + 0.52 * Math.sin(tick * 0.0052 + i * 1.9);
        ctx.globalAlpha = glow * 0.92;
        ctx.drawImage(fireflyGlow, Math.round(fx - 8), Math.round(fy - 8));
        ctx.fillStyle = '#BEF264';
        ctx.fillRect(Math.round(fx - 1), Math.round(fy - 1), 3, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(fx), Math.round(fy), 1, 1);
      }
    } else if (potId === 'truc_thanh_phong') {
      // Flowing emerald wind ribbons + drifting bamboo leaves & jade glints
      for (let i = 0; i < 2; i++) {
        const loop = ((tick * 0.018 + seed * 11 + i * 18) % 44) / 44;
        const wx = sx + dw - 2 - loop * (dw + 8);
        const wy = sy + dh * (0.35 + i * 0.32) + Math.sin(loop * 6.28 + i) * 5;
        ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.72;
        ctx.fillStyle = '#A7F3D0';
        ctx.fillRect(Math.round(wx), Math.round(wy), 10, 1);
        ctx.fillRect(Math.round(wx + 3), Math.round(wy - 1), 6, 1);
        // Bamboo leaf tip
        ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.95;
        ctx.fillStyle = '#4ADE80';
        ctx.fillRect(Math.round(wx - 2), Math.round(wy + 1), 4, 2);
      }
      const p = 0.5 + 0.5 * Math.sin(tick * 0.0044 + seed);
      ctx.globalAlpha = 0.4 + p * 0.55;
      drawStarFlare(ctx, sx + dw * 0.22, sy + dh * 0.26, 3, '#6EE7B7', '52, 211, 153', 16);
      drawStarFlare(ctx, sx + dw * 0.8, sy + dh * 0.58, 2, '#A7F3D0', '52, 211, 153', 14);
    } else if (potId === 'ho_ly_hy_su') {
      // Swirling sakura petals + blazing golden glints on both fox bells
      for (let i = 0; i < 4; i++) {
        const loop = ((tick * 0.014 + seed * 13 + i * 11) % 38) / 38;
        const px = sx + 6 + ((i * 15 + loop * 24) % (dw - 8));
        const py = sy + 2 + loop * (dh - 4);
        ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.92;
        ctx.fillStyle = i % 2 === 0 ? '#F9A8D4' : '#FCE7F3';
        ctx.fillRect(Math.round(px), Math.round(py), 3, 2);
        ctx.fillStyle = '#F472B6';
        ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
      const bellPulse = 0.48 + 0.52 * Math.sin(tick * 0.005 + seed);
      ctx.globalAlpha = 0.45 + bellPulse * 0.55;
      drawStarFlare(
        ctx,
        sx + dw * 0.14,
        sy + dh * 0.52,
        bellPulse > 0.72 ? 3 : 2,
        '#FDE047',
        '250, 204, 21',
        16
      );
      drawStarFlare(
        ctx,
        sx + dw * 0.86,
        sy + dh * 0.52,
        bellPulse > 0.72 ? 3 : 2,
        '#FDE047',
        '250, 204, 21',
        16
      );
    } else if (potId === 'thuy_tinh_huyen_bi') {
      // Vivid electric cyan-violet crystal prism bursts
      const spots: Array<[number, number, string, string]> = [
        [sx + dw * 0.17, sy + dh * 0.25, '#7DD3FC', '56, 189, 248'],
        [cx, sy + dh * 0.47, '#E0F2FE', '56, 189, 248'],
        [sx + dw * 0.85, sy + dh * 0.36, '#DDD6FE', '167, 139, 250'],
        [sx + dw * 0.2, sy + dh * 0.8, '#BAE6FD', '56, 189, 248'],
      ];
      for (let i = 0; i < spots.length; i++) {
        const p = 0.5 + 0.5 * Math.sin(tick * 0.0052 + seed + i * 1.6);
        if (p < 0.22) continue;
        ctx.globalAlpha = p * 0.96;
        drawStarFlare(
          ctx,
          spots[i][0],
          spots[i][1],
          p > 0.7 ? 3 : 2,
          spots[i][2],
          spots[i][3],
          16
        );
      }
    }

    ctx.restore();
    return;
  }

  // ======================== RANK S: MYTHIC MIST + ORBS + NEON GEMS & EYES ========================
  const tMist = tick * 0.00052 + seed * 0.37;

  if (potId === 'cuu_lien_ngoc_hoang') {
    // 1) Soft luminous rose-gold incense vapor drifting up around lotus rim ("khói nhẹ")
    drawRisingMistPuff(ctx, '251, 207, 232', cx - 12, sy + 14, tMist, 24, 5, 22, 0.55);
    drawRisingMistPuff(ctx, '254, 240, 138', cx + 12, sy + 16, tMist + 0.52, 26, 5, 20, 0.5);

    // 2) Three blazing NEON Amethyst gem flares (top, bottom, and side pearls)
    const gemPulse = 0.55 + 0.45 * Math.sin(tick * 0.0055 + seed);
    ctx.globalAlpha = 0.55 + gemPulse * 0.45;
    drawStarFlare(ctx, sx + dw * 0.48, sy + dh * 0.391, 4, '#F5D0FE', '232, 121, 249', 24);
    drawStarFlare(ctx, sx + dw * 0.48, sy + dh * 0.76, 3, '#F0ABFC', '217, 70, 239', 18);
    ctx.globalAlpha = 0.4 + gemPulse * 0.45;
    drawStarFlare(ctx, sx + dw * 0.145, sy + dh * 0.43, 2, '#FBCFE8', '244, 114, 182', 14);
    drawStarFlare(ctx, sx + dw * 0.845, sy + dh * 0.43, 2, '#FBCFE8', '244, 114, 182', 14);

    // 3) 5 orbiting radiant gold & pink lotus orbs circling the pot
    for (let i = 0; i < 5; i++) {
      const ang = tick * 0.0022 + seed + (i * Math.PI * 2) / 5;
      const bx = cx + Math.cos(ang) * (dw * 0.48);
      const by = sy + dh * 0.48 + Math.sin(ang) * 18;
      const twinkle = 0.55 + 0.45 * Math.sin(tick * 0.0062 + i * 1.5);
      ctx.globalAlpha = twinkle;
      drawStarFlare(
        ctx,
        bx,
        by,
        twinkle > 0.75 ? 3 : 2,
        i % 2 === 0 ? '#FDE047' : '#F9A8D4',
        i % 2 === 0 ? '250, 204, 21' : '244, 114, 182',
        14
      );
    }
  } else if (potId === 'tinh_van_co_nguyet') {
    // 1) Celestial nebula mist billowing around clouds ("khói nhẹ")
    drawRisingMistPuff(ctx, '125, 211, 252', cx - 14, sy + dh * 0.72, tMist, 26, 6, 24, 0.58);
    drawRisingMistPuff(ctx, '196, 181, 253', cx + 14, sy + dh * 0.68, tMist + 0.46, 28, 6, 24, 0.55);

    // 2) Neon glowing crescent moon aura + 4 electric sapphire gem flares
    const pulse = 0.55 + 0.45 * Math.sin(tick * 0.0056 + seed);
    const moonGlow = getGlowStamp('253, 224, 71', 26);
    ctx.globalAlpha = 0.32 + pulse * 0.25;
    ctx.drawImage(
      moonGlow,
      Math.round(sx + dw * 0.43 - 13),
      Math.round(sy + dh * 0.57 - 13)
    );

    ctx.globalAlpha = 0.55 + pulse * 0.45;
    drawStarFlare(ctx, sx + dw * 0.515, sy + dh * 0.361, 4, '#E0F2FE', '56, 189, 248', 24);
    drawStarFlare(ctx, sx + dw * 0.515, sy + dh * 0.761, 3, '#7DD3FC', '56, 189, 248', 18);
    // Hanging diamond crystals neon flares
    drawStarFlare(ctx, sx + dw * 0.105, sy + dh * 0.72, 3, '#BAE6FD', '56, 189, 248', 18);
    drawStarFlare(ctx, sx + dw * 0.905, sy + dh * 0.72, 3, '#BAE6FD', '56, 189, 248', 18);

    // 3) 5 orbiting cosmic gold & cyan stars
    for (let i = 0; i < 5; i++) {
      const ang = -tick * 0.002 + seed + (i * Math.PI * 2) / 5;
      const bx = cx + Math.cos(ang) * (dw * 0.48);
      const by = sy + dh * 0.5 + Math.sin(ang) * 18;
      const twinkle = 0.55 + 0.45 * Math.sin(tick * 0.0068 + i * 1.7);
      ctx.globalAlpha = twinkle;
      drawStarFlare(
        ctx,
        bx,
        by,
        twinkle > 0.75 ? 3 : 2,
        i % 2 === 0 ? '#FDE047' : '#7DD3FC',
        i % 2 === 0 ? '250, 204, 21' : '56, 189, 248',
        14
      );
    }
  } else if (potId === 'xich_long_de_vuong') {
    // 1) Imperial dragon mist + snout vapor breath + 6 blazing rising golden embers
    drawRisingMistPuff(ctx, '253, 224, 71', cx - 10, sy + dh * 0.45, tMist, 26, 5, 22, 0.52);
    // Dragon breath curling softly from dragon snout
    drawRisingMistPuff(
      ctx,
      '254, 215, 170',
      sx + dw * 0.66,
      sy + dh * 0.5,
      tMist * 1.35 + 0.3,
      18,
      4,
      16,
      0.56
    );

    const emberGlow = getGlowStamp('251, 146, 60', 12);
    for (let i = 0; i < 6; i++) {
      const loop = ((tick * 0.02 + seed * 11 + i * 9) % 42) / 42;
      const ex = cx - 26 + ((i * 11 + Math.sin(loop * 6.28 + i) * 6));
      const ey = sy + dh * 0.8 - loop * 46;
      ctx.globalAlpha = Math.sin(loop * Math.PI) * 0.95;
      ctx.drawImage(emberGlow, Math.round(ex - 6), Math.round(ey - 6));
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
      ctx.fillRect(Math.round(ex - 1), Math.round(ey - 1), 2, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1);
    }

    // 2) BLAZING NEON DRAGON EYE ("neon mắt của sinh vật")
    const eyePulse = 0.62 + 0.38 * Math.sin(tick * 0.0072 + seed);
    const eyeX = sx + dw * 0.744;
    const eyeY = sy + dh * 0.416;
    const neonEyeHalo = getGlowStamp('255, 45, 32', 22);
    ctx.globalAlpha = 0.65 + eyePulse * 0.35;
    ctx.drawImage(neonEyeHalo, Math.round(eyeX - 11), Math.round(eyeY - 11));
    // Sharp horizontal neon dragon eye glint + glowing golden pupil
    ctx.globalAlpha = 0.98;
    ctx.fillStyle = '#FF1E42';
    ctx.fillRect(Math.round(eyeX - 4), Math.round(eyeY), 9, 1);
    ctx.fillRect(Math.round(eyeX - 1), Math.round(eyeY - 1), 3, 3);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(Math.round(eyeX - 1), Math.round(eyeY), 3, 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(eyeX), Math.round(eyeY), 1, 1);

    // 3) Neon crimson chest & bottom ruby gem flares + golden dragon crest sparkles
    const rx = sx + dw * 0.488;
    ctx.globalAlpha = 0.55 + eyePulse * 0.45;
    drawStarFlare(ctx, rx, sy + dh * 0.402, 4, '#FECDD3', '244, 63, 94', 22);
    drawStarFlare(ctx, rx, sy + dh * 0.771, 3, '#FDA4AF', '244, 63, 94', 18);
    drawStarFlare(
      ctx,
      sx + dw * 0.88,
      sy + dh * 0.24,
      eyePulse > 0.75 ? 3 : 2,
      '#FDE047',
      '250, 204, 21',
      14
    );
  }

  ctx.restore();
}
