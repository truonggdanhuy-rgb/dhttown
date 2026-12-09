import { AvatarConfig, CharacterAction } from '../types/avatar';
import {
  getHoaThanCastPoseMetrics,
  getHoaThanLevelFromHandId,
  getHoaThanTipSpriteCoords,
  HOA_THAN_LV3_CHARGE_MS,
} from './upgradeVfx';

const TOP_PAD = 32;

const SNOWFLAKE_AURA_SPECS = [
  { baseX: 25, startY: 16, spanY: 42, period: 3100, phase: 0.05, ampX: 2.2, large: true },
  { baseX: 69, startY: 14, spanY: 44, period: 3400, phase: 0.38, ampX: 2.0, large: false },
  { baseX: 22, startY: 44, spanY: 44, period: 2900, phase: 0.67, ampX: 2.4, large: false },
  { baseX: 72, startY: 42, spanY: 46, period: 3250, phase: 0.19, ampX: 2.1, large: true },
  { baseX: 29, startY: 28, spanY: 50, period: 3600, phase: 0.52, ampX: 1.8, large: false },
  { baseX: 65, startY: 26, spanY: 52, period: 3000, phase: 0.84, ampX: 1.9, large: false },
] as const;

const FROST_MOTES = [
  { x: 32, y: 55, period: 1700, phase: 0.1 },
  { x: 63, y: 61, period: 1900, phase: 0.48 },
  { x: 48, y: 86, period: 2100, phase: 0.77 },
] as const;

const VIET_DO_MALE_HAT_SPARKLES = [
  { x: 36, y: 21, phase: 0.0 },
  { x: 48, y: 20, phase: 0.35 },
  { x: 59, y: 22, phase: 0.68 },
] as const;

const VIET_DO_FEMALE_HAT_SPARKLES = [
  { x: 39, y: 11, phase: 0.12 },
  { x: 48, y: 10, phase: 0.46 },
  { x: 57, y: 12, phase: 0.79 },
] as const;

const VIET_DO_OUTFIT_FRONT_SPARKLES = [
  { x: 42, y: 59, phase: 0.08, period: 1900 },
  { x: 54, y: 63, phase: 0.36, period: 2100 },
  { x: 48, y: 72, phase: 0.62, period: 1800 },
  { x: 39, y: 78, phase: 0.85, period: 2200 },
] as const;

const VIET_DO_OUTFIT_BACK_SPARKLES = [
  { x: 45, y: 58, phase: 0.12, period: 1950 },
  { x: 53, y: 66, phase: 0.42, period: 2100 },
  { x: 42, y: 74, phase: 0.68, period: 1850 },
  { x: 55, y: 78, phase: 0.91, period: 2150 },
] as const;

const VIET_DO_SILK_MOTES = [
  { x: 35, y: 80, phase: 0.15, period: 2400 },
  { x: 60, y: 76, phase: 0.62, period: 2600 },
] as const;

const FLOATING_RED_HEART_SPECS = [
  { baseX: 25, startY: 74, riseY: 44, period: 3600, phase: 0.04, ampX: 2.0, large: true },
  { baseX: 70, startY: 72, riseY: 46, period: 3850, phase: 0.31, ampX: 1.9, large: false },
  { baseX: 22, startY: 56, riseY: 38, period: 3300, phase: 0.56, ampX: 2.2, large: false },
  { baseX: 72, startY: 54, riseY: 40, period: 3500, phase: 0.81, ampX: 2.1, large: true },
  { baseX: 29, startY: 84, riseY: 42, period: 4000, phase: 0.43, ampX: 1.7, large: false },
  { baseX: 66, startY: 82, riseY: 42, period: 3700, phase: 0.69, ampX: 1.8, large: false },
] as const;

const RED_HEART_MOTES = [
  { x: 32, y: 66, riseY: 16, period: 2500, phase: 0.14 },
  { x: 62, y: 64, riseY: 18, period: 2700, phase: 0.58 },
] as const;

function getBodyAndHeadOffset(
  action: CharacterAction,
  tick: number,
  scepterTier: 1 | 2 | 3 = 1,
  castElapsedMs?: number
): { bodyY: number; headY: number } {
  const breath = Math.floor(tick / 650) % 2;
  if (action === 'idle' || action === 'feed' || action === 'fish_wait') {
    return { bodyY: 0, headY: breath === 1 ? 1 : 0 };
  }
  if (action === 'walk') {
    const walkPhase = (tick % 640) / 640;
    const bodyY = -Math.abs(Math.round(Math.sin(walkPhase * Math.PI * 2) * 2));
    return { bodyY, headY: bodyY };
  }
  if (action === 'jump') {
    const phase = (tick % 680) / 680;
    const arc = Math.round(Math.sin(phase * Math.PI) * 14);
    return { bodyY: -arc, headY: -arc };
  }
  if (action === 'cheer') {
    const bodyY = Math.floor(tick / 190) % 2 === 0 ? -2 : 0;
    return { bodyY, headY: bodyY };
  }
  if (action === 'wave') {
    return { bodyY: 0, headY: Math.floor(tick / 320) % 2 };
  }
  if (action === 'cry') {
    return { bodyY: 1, headY: 2 + (Math.floor(tick / 180) % 2) };
  }
  if (action === 'sit') {
    return { bodyY: -4, headY: -4 + (breath === 1 ? 1 : 0) };
  }
  if (action === 'fish_bite') {
    const tug = Math.floor(tick / 120) % 2;
    return { bodyY: -1, headY: -1 + tug };
  }
  if (action === 'hoa_than_cast') {
    const m = getHoaThanCastPoseMetrics(castElapsedMs ?? tick, scepterTier);
    return { bodyY: m.bodyY, headY: m.headY };
  }
  return { bodyY: 0, headY: 0 };
}

function drawMicroSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  alpha: number,
  large: boolean
) {
  if (alpha <= 0.06) return;
  ctx.globalAlpha = alpha;
  if (large) {
    // Delicate 5x5 pixel crystal
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(x - 1, y - 1, 1, 1);
    ctx.fillRect(x + 1, y - 1, 1, 1);
    ctx.fillRect(x - 1, y + 1, 1, 1);
    ctx.fillRect(x + 1, y + 1, 1, 1);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(x - 2, y, 5, 1);
    ctx.fillRect(x, y - 2, 1, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, 1, 1);
  } else {
    // Crisp 3x3 pixel snowflake
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillRect(x, y - 1, 1, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, 1, 1);
  }
}

function drawGentleGoldSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  period: number,
  phaseOffset: number,
  maxAlpha = 0.88
) {
  const p = (((tick / period) + phaseOffset) % 1 + 1) % 1;
  // Active twinkle window ~55% of cycle so sparkles feel soft and unhurried
  if (p > 0.56) return;
  const local = p / 0.56;
  const intensity = Math.sin(local * Math.PI);
  const alpha = intensity * maxAlpha;
  if (alpha <= 0.08) return;

  ctx.globalAlpha = alpha;
  if (intensity > 0.55) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillRect(x, y - 1, 1, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, 1, 1);
  } else {
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(x, y, 1, 1);
  }
}

function drawTranslucentRedHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  alpha: number,
  large: boolean
) {
  if (alpha <= 0.05) return;
  ctx.globalAlpha = alpha;
  if (large) {
    // 7x6 translucent crimson pixel heart with soft rose highlight
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(x - 2, y - 2, 2, 1);
    ctx.fillRect(x + 1, y - 2, 2, 1);
    ctx.fillRect(x - 3, y - 1, 7, 1);
    ctx.fillRect(x - 3, y, 7, 1);
    ctx.fillRect(x - 2, y + 1, 5, 1);
    ctx.fillRect(x - 1, y + 2, 3, 1);
    ctx.fillRect(x, y + 3, 1, 1);
    ctx.fillStyle = '#FCA5A5';
    ctx.fillRect(x - 2, y - 1, 1, 1);
    ctx.fillRect(x - 1, y - 2, 1, 1);
  } else {
    // 5x4 translucent rose-red pixel heart
    ctx.fillStyle = '#F43F5E';
    ctx.fillRect(x - 2, y - 1, 2, 1);
    ctx.fillRect(x + 1, y - 1, 2, 1);
    ctx.fillRect(x - 2, y, 5, 1);
    ctx.fillRect(x - 1, y + 1, 3, 1);
    ctx.fillRect(x, y + 2, 1, 1);
    ctx.fillStyle = '#FECDD3';
    ctx.fillRect(x - 1, y - 1, 1, 1);
  }
}

export function hasPremiumVisualEffect(config: AvatarConfig): boolean {
  return (
    config.setId === 'winter_gala_male' ||
    config.setId === 'winter_gala_female' ||
    config.setId === 'snow_prince' ||
    config.topId === 'winter_gala_coat' ||
    config.topId === 'winter_gala_blouse' ||
    config.topId === 'snow_prince_tunic' ||
    config.setId === 'viet_do_male' ||
    config.setId === 'viet_do_female' ||
    config.topId === 'viet_do_male_top' ||
    config.topId === 'viet_do_female_top' ||
    config.hairStyle === 'viet_do_hair_male' ||
    config.hairStyle === 'viet_do_hair_female' ||
    config.setId === 'ngay_hanh_phuc_male' ||
    config.setId === 'ngay_hanh_phuc_female' ||
    config.topId === 'ngay_hanh_phuc_male_top' ||
    config.topId === 'ngay_hanh_phuc_female_top' ||
    config.hairStyle === 'ngay_hanh_phuc_hair_male' ||
    config.hairStyle === 'ngay_hanh_phuc_hair_female' ||
    config.handId === 'hoa_than_lv1' ||
    config.handId === 'hoa_than_lv2' ||
    config.handId === 'hoa_than_lv3'
  );
}

/**
 * Lightweight 60fps pixel-art effect overlay for Premium outfits & Mythic Weapons.
 * Draws directly with crisp integer fillRects (zero allocations, zero shadowBlur).
 */
export function drawPremiumAvatarEffects(
  ctx: CanvasRenderingContext2D,
  config: AvatarConfig,
  originX: number,
  originY: number,
  tick: number,
  scale = 1,
  action: CharacterAction = 'idle',
  castElapsedMs?: number
): void {
  if (!hasPremiumVisualEffect(config)) return;

  const isWinterPremium =
    config.setId === 'winter_gala_male' ||
    config.setId === 'winter_gala_female' ||
    config.setId === 'snow_prince' ||
    config.topId === 'winter_gala_coat' ||
    config.topId === 'winter_gala_blouse' ||
    config.topId === 'snow_prince_tunic';

  const isVietDoHatMale = config.hairStyle === 'viet_do_hair_male';
  const isVietDoHatFemale = config.hairStyle === 'viet_do_hair_female';
  const isVietDoOutfit =
    config.setId === 'viet_do_male' ||
    config.setId === 'viet_do_female' ||
    config.topId === 'viet_do_male_top' ||
    config.topId === 'viet_do_female_top';

  const isNgayHanhPhucOutfit =
    config.setId === 'ngay_hanh_phuc_male' ||
    config.setId === 'ngay_hanh_phuc_female' ||
    config.topId === 'ngay_hanh_phuc_male_top' ||
    config.topId === 'ngay_hanh_phuc_female_top' ||
    config.hairStyle === 'ngay_hanh_phuc_hair_male' ||
    config.hairStyle === 'ngay_hanh_phuc_hair_female';

  const scepterTier = getHoaThanLevelFromHandId(config.handId);
  const { bodyY, headY } = getBodyAndHeadOffset(
    action,
    tick,
    scepterTier,
    castElapsedMs
  );

  ctx.save();
  ctx.translate(originX, originY);
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }

  // 1. Shared Winter Snowflake Aura (Dạ tiệc mùa đông Nam/Nữ + Hoàng tử tuyết)
  if (isWinterPremium) {
    for (let i = 0; i < SNOWFLAKE_AURA_SPECS.length; i++) {
      const sp = SNOWFLAKE_AURA_SPECS[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.85;
      const sx = Math.round(sp.baseX + Math.sin(p * Math.PI * 2 + i * 1.7) * sp.ampX);
      const sy = Math.round(sp.startY + p * sp.spanY + bodyY + TOP_PAD);
      drawMicroSnowflake(ctx, sx, sy, alpha, sp.large);
    }

    for (let i = 0; i < FROST_MOTES.length; i++) {
      const m = FROST_MOTES[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.72;
      if (alpha > 0.08) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#BAE6FD';
        ctx.fillRect(m.x, m.y + bodyY + TOP_PAD, 1, 1);
      }
    }
  }

  // 2. Việt Đỏ Red Headpiece Subtle Sparkle (Phần đội đỏ)
  if (isVietDoHatMale || isVietDoHatFemale) {
    const hatPts = isVietDoHatMale
      ? VIET_DO_MALE_HAT_SPARKLES
      : VIET_DO_FEMALE_HAT_SPARKLES;
    for (let i = 0; i < hatPts.length; i++) {
      const pt = hatPts[i];
      drawGentleGoldSparkle(
        ctx,
        pt.x,
        pt.y + headY + TOP_PAD,
        tick,
        1750,
        pt.phase,
        0.82
      );
    }
  }

  // 3. Việt Đỏ Outfit Subtle Shimmer (Trang phục Việt đỏ)
  if (isVietDoOutfit) {
    const isBack = config.view === 'back';
    const pts = isBack ? VIET_DO_OUTFIT_BACK_SPARKLES : VIET_DO_OUTFIT_FRONT_SPARKLES;
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      drawGentleGoldSparkle(
        ctx,
        pt.x,
        pt.y + bodyY + TOP_PAD,
        tick,
        pt.period,
        pt.phase,
        0.78
      );
    }

    for (let i = 0; i < VIET_DO_SILK_MOTES.length; i++) {
      const m = VIET_DO_SILK_MOTES[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.65;
      if (alpha > 0.08) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(m.x, Math.round(m.y - p * 5 + bodyY + TOP_PAD), 1, 1);
      }
    }
  }

  // 4. Ngày Hạnh Phúc: Translucent floating red hearts gently rising upward
  if (isNgayHanhPhucOutfit) {
    for (let i = 0; i < FLOATING_RED_HEART_SPECS.length; i++) {
      const sp = FLOATING_RED_HEART_SPECS[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.68;
      const hx = Math.round(sp.baseX + Math.sin(p * Math.PI * 2 + i * 1.4) * sp.ampX);
      const hy = Math.round(sp.startY - p * sp.riseY + bodyY + TOP_PAD);
      drawTranslucentRedHeart(ctx, hx, hy, alpha, sp.large);
    }

    for (let i = 0; i < RED_HEART_MOTES.length; i++) {
      const m = RED_HEART_MOTES[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.48;
      if (alpha > 0.06) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#FDA4AF' : '#FEF08A';
        ctx.fillRect(m.x, Math.round(m.y - p * m.riseY + bodyY + TOP_PAD), 1, 1);
      }
    }
  }

  // 5. Quyền trượng Hỏa Thần (Staff of Homa) live Pixel HD flame, orbiting embers & Lv3 fire-mist
  const scepterTip =
    action !== 'cry' && action !== 'feed' && action !== 'fish_wait' && action !== 'fish_bite'
      ? getHoaThanTipSpriteCoords(config, action, tick, castElapsedMs)
      : null;
  if (scepterTip) {
    const tx = Math.round(scepterTip.tipX);
    const ty = Math.round(scepterTip.tipY) + TOP_PAD;
    const cx = Math.round(scepterTip.crownX);
    const cy = Math.round(scepterTip.crownY) + TOP_PAD;
    const px = scepterTip.pommelX;
    const py = scepterTip.pommelY + TOP_PAD;
    const eyeX = Math.round(scepterTip.crownX + (scepterTip.tipX - scepterTip.crownX) * 0.34);
    const eyeY = Math.round(scepterTip.crownY + (scepterTip.tipY - scepterTip.crownY) * 0.34) + TOP_PAD;

    if (config.handId === 'hoa_than_lv1') {
      // Lv1: Gentle sparkling light shimmer around the spearhead & hollow eye
      const pulse = 0.4 + 0.6 * Math.sin(tick * 0.0085);
      const twinklePhase = Math.floor(tick / 360) % 2;
      ctx.globalAlpha = 0.85 * pulse;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(eyeX, eyeY, 1, 1);
      const sx = tx + (twinklePhase === 0 ? -3 : 3);
      const sy = ty + (twinklePhase === 0 ? 2 : 5);
      ctx.fillStyle = '#FECACA';
      ctx.fillRect(sx - 1, sy, 3, 1);
      ctx.fillRect(sx, sy - 1, 1, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx, sy, 1, 1);
      ctx.fillRect(tx, ty - 1, 1, 2);
    } else {
      // Lv2 & Lv3: Vivid crimson-amber spearhead flame + pulsing star eye + crisp orbiting embers
      const isLv3 = config.handId === 'hoa_than_lv3';
      const flick = Math.floor(tick / 90) % 3;
      const eyePulse = 0.72 + 0.28 * Math.sin(tick * 0.012);

      // Lv3 Exclusive: Sinuous red fire-mist shroud coiling around the longer shaft
      if (isLv3) {
        const dx = cx - px;
        const dy = cy - py;
        const len = Math.hypot(dx, dy) || 1;
        const perpX = -dy / len;
        const perpY = dx / len;
        for (let i = 0; i < 8; i++) {
          const t = 0.08 + i * 0.115;
          const wave1 = Math.sin(t * Math.PI * 3.2 - tick * 0.005) * 3.4;
          const wave2 = Math.sin(t * Math.PI * 3.2 - tick * 0.005 + Math.PI) * 3.2;
          const mx1 = Math.round(px + dx * t + perpX * wave1);
          const my1 = Math.round(py + dy * t + perpY * wave1);
          const mx2 = Math.round(px + dx * t + perpX * wave2);
          const my2 = Math.round(py + dy * t + perpY * wave2);

          // Soft crimson outer fire-mist + bright scarlet inner ribbon
          ctx.globalAlpha = 0.42;
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(mx1 - 2, my1 - 1, 5, 3);
          ctx.fillRect(mx2 - 1, my2 - 1, 4, 3);

          ctx.globalAlpha = 0.68;
          ctx.fillStyle = i % 2 === 0 ? '#EF4444' : '#F87171';
          ctx.fillRect(mx1 - 1, my1, 3, 2);
          ctx.fillRect(mx2, my2, 2, 2);

          if (i % 3 === 1) {
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(mx1, my1, 1, 1);
          }
        }
      }

      // Pulsing 4-point star sparkle at Staff of Homa eye
      ctx.globalAlpha = eyePulse;
      ctx.fillStyle = '#F87171';
      ctx.fillRect(eyeX - 2, eyeY, 5, 1);
      ctx.fillRect(eyeX, eyeY - 2, 1, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(eyeX - 1, eyeY, 3, 1);
      ctx.fillRect(eyeX, eyeY - 1, 1, 3);

      // Live flickering flame plume leaping from crimson spear tip
      ctx.globalAlpha = 0.94;
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(tx - 1, ty - (isLv3 ? 6 : 4) - (flick === 1 ? 1 : 0), 3, isLv3 ? 6 : 4);
      ctx.fillStyle = '#F97316';
      ctx.fillRect(tx - 1, ty - (isLv3 ? 4 : 3) - (flick === 2 ? 1 : 0), 2, isLv3 ? 4 : 3);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(tx, ty - (isLv3 ? 4 : 3) - (flick === 0 ? 1 : 0), 1, isLv3 ? 4 : 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(tx, ty - 1, 1, 1);

      // Clearer, crisp layered orbiting fire embers circling the spearhead/crown
      const orbitCount = isLv3 ? 5 : 4;
      const orbitRx = isLv3 ? 10.5 : 9.2;
      const orbitRy = isLv3 ? 6.2 : 5.4;
      for (let i = 0; i < orbitCount; i++) {
        const ang = tick * 0.0052 + (i * Math.PI * 2) / orbitCount;
        const ox = Math.round(cx + Math.cos(ang) * orbitRx);
        const oy = Math.round(cy + Math.sin(ang) * orbitRy - 5);
        // Trailing spark slightly behind orbit
        const tailAng = ang - 0.35;
        const tailX = Math.round(cx + Math.cos(tailAng) * orbitRx);
        const tailY = Math.round(cy + Math.sin(tailAng) * orbitRy - 5);

        ctx.globalAlpha = 0.7;
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(tailX, tailY, 2, 2);

        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#450A0A';
        ctx.fillRect(ox - 1, oy - 1, 4, 4);
        ctx.fillStyle = i % 2 === 0 ? '#F97316' : '#EF4444';
        ctx.fillRect(ox, oy, 2, 2);
        ctx.fillStyle = '#FEF9C3';
        ctx.fillRect(ox, oy, 1, 1);
      }

      // Lv3 3-Second Overhead Charge Blazing Fire Aura on Spear Tip!
      if (isLv3 && action === 'hoa_than_cast') {
        const elapsed = castElapsedMs ?? 0;
        if (elapsed < HOA_THAN_LV3_CHARGE_MS) {
          const chargeRatio = Math.min(1, elapsed / HOA_THAN_LV3_CHARGE_MS);
          const flameR = Math.round(4 + chargeRatio * 9 + (flick === 1 ? 2 : 0));

          // Expanding blazing inferno orb at raised tip
          ctx.globalAlpha = 0.55 + chargeRatio * 0.4;
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(tx - flameR, ty - flameR - 2, flameR * 2, flameR * 2);

          const midR = Math.max(2, Math.round(flameR * 0.68));
          ctx.globalAlpha = 0.88;
          ctx.fillStyle = '#F97316';
          ctx.fillRect(tx - midR, ty - midR - 2, midR * 2, midR * 2);

          const coreR = Math.max(1, Math.round(flameR * 0.36));
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(tx - coreR, ty - coreR - 2, coreR * 2, coreR * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(tx - 1, ty - 3, 2, 2);

          // Converging charge embers spiraling inward toward tip
          for (let i = 0; i < 4; i++) {
            const p = ((tick / 420 + i * 0.25) % 1 + 1) % 1;
            const dist = (1 - p) * (10 + chargeRatio * 10);
            const ang = tick * 0.008 + i * (Math.PI / 2);
            const ex = Math.round(tx + Math.cos(ang) * dist);
            const ey = Math.round(ty - 2 + Math.sin(ang) * dist * 0.7);
            ctx.globalAlpha = 0.85 * Math.sin(p * Math.PI);
            ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#EF4444';
            ctx.fillRect(ex, ey, 2, 2);
          }
        }
      }
    }
  }

  ctx.restore();
}
