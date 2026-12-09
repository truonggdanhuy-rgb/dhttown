import { AvatarConfig, CharacterAction } from '../types/avatar';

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

const TINH_KHOI_FEMALE_EAR_BLINGS = [
  { x: 32, y: -2, phase: 0.05 },
  { x: 63, y: 0, phase: 0.52 },
] as const;

const TINH_KHOI_MALE_EAR_BLINGS = [
  { x: 29, y: 8, phase: 0.12 },
  { x: 66, y: 9, phase: 0.58 },
] as const;

const TINH_KHOI_CHOCO_BLINGS = [
  { x: 34, y: 65, phase: 0.08, period: 2000 },
  { x: 60, y: 69, phase: 0.37, period: 2200 },
  { x: 40, y: 75, phase: 0.61, period: 1900 },
  { x: 56, y: 58, phase: 0.84, period: 2300 },
] as const;

const TINH_KHOI_CHOCO_MOTES = [
  { x: 37, y: 82, phase: 0.2, period: 2600 },
  { x: 58, y: 78, phase: 0.68, period: 2800 },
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

function getBodyAndHeadOffset(action: CharacterAction, tick: number): { bodyY: number; headY: number } {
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

function drawChocoBlingSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  period: number,
  phaseOffset: number,
  maxAlpha = 0.84
) {
  const p = (((tick / period) + phaseOffset) % 1 + 1) % 1;
  if (p > 0.54) return;
  const local = p / 0.54;
  const intensity = Math.sin(local * Math.PI);
  const alpha = intensity * maxAlpha;
  if (alpha <= 0.08) return;

  ctx.globalAlpha = alpha;
  if (intensity > 0.58) {
    ctx.fillStyle = '#C89B6E';
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillRect(x, y - 1, 1, 3);
    ctx.fillStyle = '#FFF5E4';
    ctx.fillRect(x, y, 1, 1);
  } else {
    ctx.fillStyle = '#A67B51';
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
    config.setId === 'tinh_khoi_male' ||
    config.setId === 'tinh_khoi_female' ||
    config.topId === 'tinh_khoi_male_top' ||
    config.topId === 'tinh_khoi_female_top' ||
    config.hairStyle === 'tinh_khoi_hair_male' ||
    config.hairStyle === 'tinh_khoi_hair_female' ||
    config.setId === 'ngay_hanh_phuc_male' ||
    config.setId === 'ngay_hanh_phuc_female' ||
    config.topId === 'ngay_hanh_phuc_male_top' ||
    config.topId === 'ngay_hanh_phuc_female_top' ||
    config.hairStyle === 'ngay_hanh_phuc_hair_male' ||
    config.hairStyle === 'ngay_hanh_phuc_hair_female'
  );
}

/**
 * Lightweight 60fps pixel-art effect overlay for Premium outfits.
 * Draws directly with crisp integer fillRects (zero allocations, zero shadowBlur).
 */
export function drawPremiumAvatarEffects(
  ctx: CanvasRenderingContext2D,
  config: AvatarConfig,
  originX: number,
  originY: number,
  tick: number,
  scale = 1,
  action: CharacterAction = 'idle'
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

  const isTinhKhoiMaleEar = config.hairStyle === 'tinh_khoi_hair_male';
  const isTinhKhoiFemaleEar = config.hairStyle === 'tinh_khoi_hair_female';
  const isTinhKhoiOutfit =
    config.setId === 'tinh_khoi_male' ||
    config.setId === 'tinh_khoi_female' ||
    config.topId === 'tinh_khoi_male_top' ||
    config.topId === 'tinh_khoi_female_top';

  const isNgayHanhPhucOutfit =
    config.setId === 'ngay_hanh_phuc_male' ||
    config.setId === 'ngay_hanh_phuc_female' ||
    config.topId === 'ngay_hanh_phuc_male_top' ||
    config.topId === 'ngay_hanh_phuc_female_top' ||
    config.hairStyle === 'ngay_hanh_phuc_hair_male' ||
    config.hairStyle === 'ngay_hanh_phuc_hair_female';

  const { bodyY, headY } = getBodyAndHeadOffset(action, tick);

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

  // 4. Tinh Khôi (Đồng Dao) Subtle Bling on Ears (Bling nhẹ trên lỗ tai thỏ / tai gấu)
  if (isTinhKhoiMaleEar || isTinhKhoiFemaleEar) {
    const earPts = isTinhKhoiFemaleEar
      ? TINH_KHOI_FEMALE_EAR_BLINGS
      : TINH_KHOI_MALE_EAR_BLINGS;
    for (let i = 0; i < earPts.length; i++) {
      const pt = earPts[i];
      drawChocoBlingSparkle(
        ctx,
        pt.x,
        pt.y + headY + TOP_PAD,
        tick,
        1950,
        pt.phase,
        0.74
      );
    }
  }

  // 5. Tinh Khôi Choco Bling-Bling Aura around outfit & woven crossbody satchel
  if (isTinhKhoiOutfit) {
    for (let i = 0; i < TINH_KHOI_CHOCO_BLINGS.length; i++) {
      const pt = TINH_KHOI_CHOCO_BLINGS[i];
      drawChocoBlingSparkle(
        ctx,
        pt.x,
        pt.y + bodyY + TOP_PAD,
        tick,
        pt.period,
        pt.phase,
        0.82
      );
    }

    for (let i = 0; i < TINH_KHOI_CHOCO_MOTES.length; i++) {
      const m = TINH_KHOI_CHOCO_MOTES[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.62;
      if (alpha > 0.08) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#C89B6E' : '#F3D9B1';
        ctx.fillRect(m.x, Math.round(m.y - p * 4 + bodyY + TOP_PAD), 1, 1);
      }
    }
  }

  // 6. Ngày Hạnh Phúc: Translucent floating red hearts gently rising upward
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

  ctx.restore();
}
