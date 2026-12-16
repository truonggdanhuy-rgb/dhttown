import {
  AvatarConfig,
  BASE2_SIDE_PAD,
  BASE2_TOP_PAD,
  CharacterAction,
  MountId,
} from '../types/avatar';
import {
  drawCrystalFlowerRoofBloom,
  getCrystalFlowerQuantizedTick,
  getMountMotionMetrics,
  isActionSuspendingHandItem,
} from './mountRenderer';
import {
  drawMountBackViewEffects,
  MountVfxController,
} from './mountEffects';
import {
  getHoaThanCastPoseMetrics,
  getHoaThanLevelFromHandId,
  getHoaThanTipSpriteCoords,
  HOA_THAN_LV3_CHARGE_MS,
} from './upgradeVfx';
import { getThuongQuanPoseMetrics } from './thuongQuanVfx';
import {
  drawPhucThanIdleGoldIngot,
  getPhucThanPoseMetrics,
} from './phucThanVfx';
import {
  drawAkatsukiCompanionCrow,
  getAkatsukiPoseMetrics,
} from './akatsukiVfx';
import {
  drawRitaEscanorPassiveGlintAndSparks,
  getRitaEscanorLevelFromHandId,
  getRitaEscanorPoseMetrics,
} from './ritaEscanorVfx';
import { getUnifiedActiveVfxSpecs } from './unifiedOutfitEngine';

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

const THUONG_QUAN_BLING_STARS = [
  { x: 24, y: 12, period: 1650, phase: 0.04, size: 'large', tone: 'gold' },
  { x: 68, y: 10, period: 1850, phase: 0.28, size: 'large', tone: 'jade' },
  { x: 16, y: 36, period: 1750, phase: 0.52, size: 'medium', tone: 'jade' },
  { x: 78, y: 32, period: 1600, phase: 0.74, size: 'medium', tone: 'gold' },
  { x: 20, y: 66, period: 1900, phase: 0.19, size: 'large', tone: 'gold' },
  { x: 74, y: 62, period: 1700, phase: 0.44, size: 'large', tone: 'jade' },
  { x: 32, y: 84, period: 2000, phase: 0.66, size: 'medium', tone: 'gold' },
  { x: 64, y: 86, period: 1800, phase: 0.88, size: 'medium', tone: 'jade' },
  { x: 34, y: 6, period: 1450, phase: 0.37, size: 'small', tone: 'gold' },
  { x: 58, y: 24, period: 1500, phase: 0.61, size: 'small', tone: 'jade' },
  { x: 28, y: 50, period: 1550, phase: 0.82, size: 'small', tone: 'gold' },
  { x: 69, y: 48, period: 1480, phase: 0.11, size: 'small', tone: 'jade' },
] as const;

const THUONG_QUAN_SILK_MOTES = [
  { x: 37, y: 82, period: 2200, phase: 0.08, rise: 10 },
  { x: 58, y: 83, period: 2400, phase: 0.41, rise: 11 },
  { x: 42, y: 78, period: 2100, phase: 0.69, rise: 9 },
  { x: 53, y: 79, period: 2300, phase: 0.89, rise: 10 },
] as const;

const PHUC_THAN_BLING_STARS = [
  { x: 24, y: 10, period: 1700, phase: 0.06, size: 'large', tone: 'gold' },
  { x: 70, y: 12, period: 1850, phase: 0.31, size: 'large', tone: 'jade' },
  { x: 14, y: 34, period: 1650, phase: 0.54, size: 'medium', tone: 'jade' },
  { x: 80, y: 36, period: 1600, phase: 0.78, size: 'medium', tone: 'gold' },
  { x: 24, y: 68, period: 1900, phase: 0.21, size: 'medium', tone: 'gold' },
  { x: 74, y: 66, period: 1750, phase: 0.47, size: 'large', tone: 'jade' },
  { x: 36, y: 4, period: 1500, phase: 0.64, size: 'small', tone: 'gold' },
  { x: 60, y: 22, period: 1550, phase: 0.87, size: 'small', tone: 'gold' },
] as const;

const THO_DAN_MALE_CROWN_SPARKLES = [
  { x: 24, y: 1, phase: 0.08, period: 2100 },
  { x: 48, y: -5, phase: 0.41, period: 1950 },
  { x: 72, y: 2, phase: 0.73, period: 2200 },
] as const;

const THO_DAN_MOTES = [
  { x: 29, y: 58, period: 2400, phase: 0.16, tone: 'gold' },
  { x: 66, y: 56, period: 2600, phase: 0.52, tone: 'turquoise' },
  { x: 53, y: 74, period: 2250, phase: 0.84, tone: 'gold' },
] as const;

const TAY_BAC_MALE_HAT_SPARKLES = [
  { x: 34, y: 15, period: 1500, phase: 0.05, tone: 'gold' },
  { x: 46, y: 13, period: 1650, phase: 0.36, tone: 'cyan' },
  { x: 58, y: 15, period: 1550, phase: 0.69, tone: 'gold' },
  { x: 40, y: 17, period: 1750, phase: 0.21, tone: 'pearl' },
  { x: 52, y: 17, period: 1700, phase: 0.84, tone: 'cyan' },
] as const;

const TAY_BAC_FEMALE_HAT_SPARKLES = [
  { x: 32, y: 10, period: 1550, phase: 0.06, tone: 'gold' },
  { x: 47, y: 7, period: 1650, phase: 0.34, tone: 'pink' },
  { x: 61, y: 10, period: 1500, phase: 0.64, tone: 'gold' },
  { x: 24, y: 19, period: 1850, phase: 0.19, tone: 'pearl' },
  { x: 33, y: 17, period: 1750, phase: 0.51, tone: 'pearl' },
  { x: 53, y: 17, period: 1800, phase: 0.78, tone: 'pearl' },
  { x: 62, y: 19, period: 1700, phase: 0.91, tone: 'pearl' },
] as const;

const TAY_BAC_FEMALE_CHEST_FRONT_SPARKLES = [
  { x: 48, y: 56, period: 1450, phase: 0.04, tone: 'gold' },
  { x: 44, y: 54, period: 1650, phase: 0.31, tone: 'pearl' },
  { x: 52, y: 58, period: 1600, phase: 0.57, tone: 'pink' },
  { x: 48, y: 65, period: 1850, phase: 0.79, tone: 'gold' },
] as const;

const TAY_BAC_FEMALE_CHEST_BACK_SPARKLES = [
  { x: 48, y: 56, period: 1500, phase: 0.12, tone: 'gold' },
  { x: 45, y: 55, period: 1750, phase: 0.48, tone: 'pearl' },
  { x: 48, y: 65, period: 1850, phase: 0.76, tone: 'gold' },
] as const;

const TAY_BAC_MALE_CHEST_FRONT_SPARKLES = [
  { x: 48, y: 54, period: 1500, phase: 0.08, tone: 'gold' },
  { x: 47, y: 58, period: 1650, phase: 0.39, tone: 'gold' },
  { x: 48, y: 62, period: 1550, phase: 0.67, tone: 'gold' },
  { x: 43, y: 65, period: 1850, phase: 0.85, tone: 'cyan' },
] as const;

const TAY_BAC_MALE_CHEST_BACK_SPARKLES = [
  { x: 48, y: 57, period: 1500, phase: 0.14, tone: 'gold' },
  { x: 48, y: 53, period: 1750, phase: 0.52, tone: 'pearl' },
  { x: 48, y: 65, period: 1850, phase: 0.81, tone: 'cyan' },
] as const;

function getBodyAndHeadOffset(
  action: CharacterAction,
  tick: number,
  scepterTier: 1 | 2 | 3 = 1,
  castElapsedMs?: number,
  mountId?: MountId,
  ritaTier: 1 | 2 | 3 = 1
): { bodyY: number; headY: number } {
  const breath = Math.floor(tick / 650) % 2;
  const mount = getMountMotionMetrics(mountId, action, tick);

  if (action === 'idle') {
    if (mount.active) {
      return { bodyY: mount.bodyYOffset, headY: mount.headYOffset };
    }
    return { bodyY: 0, headY: breath === 1 ? 1 : 0 };
  }
  if (action === 'feed' || action === 'fish_wait') {
    const by = mount.active ? mount.bodyYOffset : 0;
    return { bodyY: by, headY: (breath === 1 ? 1 : 0) + by };
  }
  if (action === 'walk' || action === 'serve_cloche') {
    if (mount.active) {
      return { bodyY: mount.bodyYOffset, headY: mount.headYOffset };
    }
    const walkPhase = (tick % 640) / 640;
    const amp = action === 'serve_cloche' ? 1.4 : 2;
    const bodyY = -Math.abs(Math.round(Math.sin(walkPhase * Math.PI * 2) * amp));
    return { bodyY, headY: bodyY };
  }
  if (action === 'jump') {
    const phase = (tick % 680) / 680;
    const arc = Math.round(Math.sin(phase * Math.PI) * 14);
    if (mount.active) {
      return { bodyY: mount.bodyYOffset - arc, headY: mount.headYOffset - arc };
    }
    return { bodyY: -arc, headY: -arc };
  }
  if (action === 'cheer') {
    const bodyY =
      (Math.floor(tick / 190) % 2 === 0 ? -2 : 0) +
      (mount.active ? mount.bodyYOffset : 0);
    return { bodyY, headY: bodyY };
  }
  if (action === 'wave') {
    const by = mount.active ? mount.bodyYOffset : 0;
    return { bodyY: by, headY: (Math.floor(tick / 320) % 2) + by };
  }
  if (action === 'cry') {
    return { bodyY: 1, headY: 2 + (Math.floor(tick / 180) % 2) };
  }
  if (action === 'sit') {
    return { bodyY: -4, headY: -4 + (breath === 1 ? 1 : 0) };
  }
  if (action === 'fish_bite') {
    const tug = Math.floor(tick / 120) % 2;
    const bodyY = -1 + (mount.active ? mount.bodyYOffset : 0);
    return { bodyY, headY: bodyY + tug };
  }
  if (action === 'hoa_than_cast') {
    const m = getHoaThanCastPoseMetrics(castElapsedMs ?? tick, scepterTier);
    return {
      bodyY: m.bodyY + (mount.active ? mount.bodyYOffset : 0),
      headY: m.headY + (mount.active ? mount.headYOffset : 0),
    };
  }
  if (action === 'hoa_than_spirit_fly') {
    return { bodyY: -2, headY: -2 };
  }
  if (action === 'thuong_quan_cast') {
    const m = getThuongQuanPoseMetrics(castElapsedMs ?? tick);
    return {
      bodyY: m.bodyY + (mount.active ? mount.bodyYOffset : 0),
      headY: m.headY + (mount.active ? mount.headYOffset : 0),
    };
  }
  if (action === 'phuc_than_cast') {
    const m = getPhucThanPoseMetrics(castElapsedMs ?? tick);
    return {
      bodyY: m.bodyY + (mount.active ? mount.bodyYOffset : 0),
      headY: m.headY + (mount.active ? mount.headYOffset : 0),
    };
  }
  if (action === 'akatsuki_cast') {
    const m = getAkatsukiPoseMetrics(castElapsedMs ?? tick);
    return {
      bodyY: m.bodyY + (mount.active ? mount.bodyYOffset : 0),
      headY: m.headY + (mount.active ? mount.headYOffset : 0),
    };
  }
  if (action === 'rita_escanor_cast') {
    const m = getRitaEscanorPoseMetrics(
      castElapsedMs ?? tick,
      ritaTier,
      'front'
    );
    return {
      bodyY: m.bodyY + (mount.active ? mount.bodyYOffset : 0),
      headY: m.headY + (mount.active ? mount.headYOffset : 0),
    };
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

function drawTayBacJewelSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  period: number,
  phaseOffset: number,
  tone: 'gold' | 'cyan' | 'pink' | 'pearl'
) {
  const p = (((tick / period) + phaseOffset) % 1 + 1) % 1;
  if (p > 0.64) return;
  const local = p / 0.64;
  const intensity = Math.sin(local * Math.PI);
  if (intensity <= 0.1) return;

  const outerColor =
    tone === 'gold'
      ? '#FACC15'
      : tone === 'cyan'
        ? '#38BDF8'
        : tone === 'pink'
          ? '#F472B6'
          : '#E0F2FE';
  const rayColor =
    tone === 'gold'
      ? '#FEF08A'
      : tone === 'cyan'
        ? '#BAE6FD'
        : tone === 'pink'
          ? '#FBCFE8'
          : '#FFFFFF';

  ctx.globalAlpha = Math.min(1, intensity * 0.96);
  if (intensity > 0.72) {
    ctx.fillStyle = outerColor;
    ctx.fillRect(x - 2, y, 5, 1);
    ctx.fillRect(x, y - 2, 1, 5);
    ctx.fillStyle = rayColor;
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillRect(x, y - 1, 1, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, 1, 1);
  } else if (intensity > 0.35) {
    ctx.fillStyle = rayColor;
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillRect(x, y - 1, 1, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, 1, 1);
  } else {
    ctx.fillStyle = rayColor;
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

function drawThuongQuanBlingStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  period: number,
  phaseOffset: number,
  size: 'small' | 'medium' | 'large',
  tone: 'gold' | 'jade'
) {
  const p = (((tick / period) + phaseOffset) % 1 + 1) % 1;
  if (p > 0.68) return;
  const local = p / 0.68;
  const intensity = Math.sin(local * Math.PI);
  if (intensity <= 0.1) return;

  const driftY = Math.round(-local * 3);
  const py = y + driftY;
  const outerCol = tone === 'gold' ? '#FACC15' : '#34D399';
  const rayCol = tone === 'gold' ? '#FEF08A' : '#A7F3D0';

  ctx.globalAlpha = Math.min(1, intensity * 0.94);
  if (size === 'large' && intensity > 0.45) {
    ctx.fillStyle = outerCol;
    ctx.fillRect(x - 1, py - 1, 3, 3);
    ctx.fillStyle = rayCol;
    ctx.fillRect(x - 3, py, 7, 1);
    ctx.fillRect(x, py - 3, 1, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 2, py, 5, 1);
    ctx.fillRect(x, py - 2, 1, 5);
  } else if (size !== 'small' && intensity > 0.32) {
    ctx.fillStyle = outerCol;
    ctx.fillRect(x - 2, py, 5, 1);
    ctx.fillRect(x, py - 2, 1, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 1, py, 3, 1);
    ctx.fillRect(x, py - 1, 1, 3);
  } else {
    ctx.fillStyle = rayCol;
    ctx.fillRect(x - 1, py, 3, 1);
    ctx.fillRect(x, py - 1, 1, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, py, 1, 1);
  }
}

function drawDragonflyWingFlash(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  intensity: number
) {
  if (intensity <= 0.08) return;
  const ray = intensity > 0.68 ? 5 : intensity > 0.38 ? 3 : 2;

  ctx.globalAlpha = intensity * 0.38;
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(wx - 2, wy - 2, 5, 5);

  ctx.globalAlpha = intensity * 0.86;
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(wx - ray, wy, ray * 2 + 1, 1);
  ctx.fillRect(wx, wy - ray, 1, ray * 2 + 1);

  ctx.globalAlpha = Math.min(1, intensity * 1.05);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(wx - 1, wy - 1, 3, 3);

  if (intensity > 0.52) {
    ctx.globalAlpha = intensity * 0.8;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(wx - 2, wy - 2, 1, 1);
    ctx.fillRect(wx + 2, wy - 2, 1, 1);
    ctx.fillRect(wx - 2, wy + 2, 1, 1);
    ctx.fillRect(wx + 2, wy + 2, 1, 1);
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
    config.setId === 'thuong_quan' ||
    config.topId === 'thuong_quan_top' ||
    config.hairStyle === 'thuong_quan_hair' ||
    config.setId === 'phuc_than' ||
    config.topId === 'phuc_than_top' ||
    config.hairStyle === 'phuc_than_hair' ||
    config.bottomId === 'phuc_than_bottom' ||
    config.setId === 'akatsuki_male' ||
    config.setId === 'akatsuki_female' ||
    config.topId === 'akatsuki_male_top' ||
    config.topId === 'akatsuki_female_top' ||
    config.bottomId === 'akatsuki_male_bottom' ||
    config.bottomId === 'akatsuki_female_bottom' ||
    config.hairStyle === 'akatsuki_hair_male' ||
    config.hairStyle === 'akatsuki_hair_female' ||
    config.setId === 'tho_dan_male' ||
    config.setId === 'tho_dan_female' ||
    config.topId === 'tho_dan_male_top' ||
    config.topId === 'tho_dan_female_top' ||
    config.hairStyle === 'tho_dan_hair_male' ||
    config.hairStyle === 'tho_dan_hair_female' ||
    config.setId === 'tay_bac_male' ||
    config.setId === 'tay_bac_female' ||
    config.topId === 'tay_bac_male_top' ||
    config.topId === 'tay_bac_female_top' ||
    config.hairStyle === 'tay_bac_hair_male' ||
    config.hairStyle === 'tay_bac_hair_female' ||
    config.handId === 'hoa_than_lv1' ||
    config.handId === 'hoa_than_lv2' ||
    config.handId === 'hoa_than_lv3' ||
    config.handId === 'retro_camera' ||
    config.hairStyle === 'thien_menh_hair' ||
    config.headwearId === 'oni_horns_halo' ||
    config.mountId === 'cuu_kiem_hoang_kim' ||
    config.mountId === 'crystal_flower' ||
    config.mountId === 'lung_nguyet_toa' ||
    getUnifiedActiveVfxSpecs(config).length > 0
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
  castElapsedMs?: number,
  isPreview = false,
  mountVfx?: MountVfxController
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

  const hasThuongQuanHat = config.hairStyle === 'thuong_quan_hair';
  const isThuongQuanSupreme =
    config.setId === 'thuong_quan' ||
    config.topId === 'thuong_quan_top' ||
    hasThuongQuanHat;
  const hasPhucThanHat = config.hairStyle === 'phuc_than_hair';
  const isPhucThanSupreme =
    config.setId === 'phuc_than' ||
    config.topId === 'phuc_than_top' ||
    hasPhucThanHat ||
    config.bottomId === 'phuc_than_bottom';
  const showPhucThanIdleIngot =
    (config.setId === 'phuc_than' || config.topId === 'phuc_than_top') &&
    action !== 'phuc_than_cast';
  const isAkatsukiSupreme =
    config.setId === 'akatsuki_male' ||
    config.setId === 'akatsuki_female' ||
    config.topId === 'akatsuki_male_top' ||
    config.topId === 'akatsuki_female_top' ||
    config.bottomId === 'akatsuki_male_bottom' ||
    config.bottomId === 'akatsuki_female_bottom' ||
    config.hairStyle === 'akatsuki_hair_male' ||
    config.hairStyle === 'akatsuki_hair_female';
  const showAkatsukiPassiveAura =
    (config.setId === 'akatsuki_male' ||
      config.setId === 'akatsuki_female' ||
      config.topId === 'akatsuki_male_top' ||
      config.topId === 'akatsuki_female_top') &&
    action !== 'akatsuki_cast';
  const isThoDanMaleHair = config.hairStyle === 'tho_dan_hair_male';
  const isThoDanFemaleHair = config.hairStyle === 'tho_dan_hair_female';
  const isThoDanOutfit =
    config.setId === 'tho_dan_male' ||
    config.setId === 'tho_dan_female' ||
    config.topId === 'tho_dan_male_top' ||
    config.topId === 'tho_dan_female_top';
  const isTayBacMaleHair = config.hairStyle === 'tay_bac_hair_male';
  const isTayBacFemaleHair = config.hairStyle === 'tay_bac_hair_female';
  const isTayBacMaleChest =
    config.setId === 'tay_bac_male' || config.topId === 'tay_bac_male_top';
  const isTayBacFemaleChest =
    config.setId === 'tay_bac_female' || config.topId === 'tay_bac_female_top';
  const hideHandFx = isActionSuspendingHandItem(action, config.mountId);

  const scepterTier = getHoaThanLevelFromHandId(config.handId);
  const ritaTier = getRitaEscanorLevelFromHandId(config.handId);
  const effectiveMountId =
    action === 'jump' ||
    action === 'cheer' ||
    action === 'wave' ||
    action === 'cry' ||
    action === 'sit' ||
    action === 'feed' ||
    action === 'hoa_than_cast' ||
    action === 'hoa_than_spirit_fly' ||
    action === 'thuong_quan_cast' ||
    action === 'phuc_than_cast' ||
    action === 'akatsuki_cast' ||
    action === 'rita_escanor_cast'
      ? 'none'
      : config.mountId;
  const { bodyY: rawBodyY, headY: rawHeadY } = getBodyAndHeadOffset(
    action,
    tick,
    scepterTier,
    castElapsedMs,
    effectiveMountId,
    ritaTier
  );
  const crystalBackLift =
    config.view === 'back' && effectiveMountId === 'crystal_flower' ? -4 : 0;
  const bodyY = rawBodyY + crystalBackLift;
  const headY = rawHeadY + crystalBackLift;

  ctx.save();
  ctx.translate(originX, originY);
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }
  ctx.translate(BASE2_SIDE_PAD, BASE2_TOP_PAD);

  // Back-mounted Thất Kiếm Hoàng Kim: khi quay lưng lại (view === 'back'), vẽ phía trước lưng nhân vật
  if (
    !isPreview &&
    config.view === 'back' &&
    effectiveMountId === 'cuu_kiem_hoang_kim'
  ) {
    drawMountBackViewEffects(ctx, config, tick, action, mountVfx);
  }

  // Blooming & sparkling crystal lotus blossom on top of Hoa Thủy Tinh (S+) roof in both world maps & previews
  if (effectiveMountId === 'crystal_flower') {
    const cfQuantTick = getCrystalFlowerQuantizedTick(action, tick);
    const cfBodyY = getBodyAndHeadOffset(
      action,
      cfQuantTick,
      scepterTier,
      castElapsedMs,
      effectiveMountId,
      ritaTier
    ).bodyY;

    // Hero blooming + sparkling lotus flower attached to upper-right roof canopy
    drawCrystalFlowerRoofBloom(ctx, 79, cfBodyY - 29, tick, 1);

    // Synchronized prism glints on apex diamond finial & upper-left canopy crystal rose
    const roofGlints = [
      { x: 48, y: cfBodyY - 47, phase: 0.15, big: true },
      { x: 16, y: cfBodyY - 11, phase: 0.55, big: false },
    ];
    for (const g of roofGlints) {
      const gp = (((tick / 920) + g.phase) % 1 + 1) % 1;
      const ga = Math.sin(gp * Math.PI);
      if (ga <= 0.15) continue;
      ctx.save();
      ctx.globalAlpha = ga * 0.92;
      ctx.fillStyle = g.big ? '#BAE6FD' : '#E9D5FF';
      const arm = g.big ? 3 : 2;
      ctx.fillRect(Math.round(g.x - arm), Math.round(g.y), arm * 2 + 1, 1);
      ctx.fillRect(Math.round(g.x), Math.round(g.y - arm), 1, arm * 2 + 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(g.x), Math.round(g.y), 1, 1);
      ctx.restore();
    }

    // Live 60fps prism sparkle shimmer for Hoa Thủy Tinh (S+) in world maps
    if (!isPreview) {
      const prismPts = [
        { x: 10, y: -42 + cfBodyY, phase: 0, big: true },
        { x: 88, y: -48 + cfBodyY, phase: 1, big: true },
        { x: 48, y: -56 + cfBodyY, phase: 2, big: true },
        { x: 2, y: 12 + cfBodyY, phase: 3, big: false },
        { x: 96, y: 8 + cfBodyY, phase: 4, big: true },
        { x: 10, y: 66 + cfBodyY, phase: 5, big: true },
        { x: 86, y: 62 + cfBodyY, phase: 2, big: false },
        { x: 48, y: 84 + cfBodyY, phase: 0, big: true },
      ];
      for (const sp of prismPts) {
        const p = (((tick / 1050) + sp.phase * 0.17) % 1 + 1) % 1;
        const a = Math.sin(p * Math.PI);
        if (a <= 0.15) continue;
        ctx.globalAlpha = a * 0.95;
        ctx.fillStyle = sp.phase % 2 === 0 ? '#BAE6FD' : '#E9D5FF';
        const arm = sp.big ? 2 : 1;
        ctx.fillRect(Math.round(sp.x - arm), Math.round(sp.y), arm * 2 + 1, 1);
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y - arm), 1, arm * 2 + 1);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 1, 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  // Calm, serene emerald & golden lunar shimmer for Lung Nguyệt Tọa (S+)
  if (effectiveMountId === 'lung_nguyet_toa' && !isPreview) {
    const lunarPts = [
      { x: 47, y: -56 + bodyY, phase: 0, gold: false, big: true },
      { x: 84, y: -32 + bodyY, phase: 1, gold: true, big: true },
      { x: -8, y: 24 + bodyY, phase: 2, gold: false, big: true },
      { x: 10, y: 90 + bodyY, phase: 3, gold: true, big: false },
      { x: 96, y: 78 + bodyY, phase: 4, gold: false, big: true },
      { x: 55, y: 98 + bodyY, phase: 5, gold: false, big: true },
    ];
    for (const sp of lunarPts) {
      const p = (((tick / 1550) + sp.phase * 0.17) % 1 + 1) % 1;
      const a = Math.sin(p * Math.PI);
      if (a <= 0.16) continue;
      ctx.globalAlpha = a * 0.92;
      ctx.fillStyle = sp.gold ? '#FEF08A' : '#A7F3D0';
      const arm = sp.big ? 2 : 1;
      ctx.fillRect(Math.round(sp.x - arm), Math.round(sp.y), arm * 2 + 1, 1);
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y - arm), 1, arm * 2 + 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // 1. Shared Winter Snowflake Aura (Dạ tiệc mùa đông Nam/Nữ + Hoàng tử tuyết)
  if (isWinterPremium) {
    for (let i = 0; i < SNOWFLAKE_AURA_SPECS.length; i++) {
      const sp = SNOWFLAKE_AURA_SPECS[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.85;
      const sx = Math.round(sp.baseX + Math.sin(p * Math.PI * 2 + i * 1.7) * sp.ampX);
      const sy = Math.round(sp.startY + p * sp.spanY + bodyY);
      drawMicroSnowflake(ctx, sx, sy, alpha, sp.large);
    }

    for (let i = 0; i < FROST_MOTES.length; i++) {
      const m = FROST_MOTES[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.72;
      if (alpha > 0.08) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#BAE6FD';
        ctx.fillRect(m.x, m.y + bodyY, 1, 1);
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
        pt.y + headY,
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
        pt.y + bodyY,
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
        ctx.fillRect(m.x, Math.round(m.y - p * 5 + bodyY), 1, 1);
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
      const hy = Math.round(sp.startY - p * sp.riseY + bodyY);
      drawTranslucentRedHeart(ctx, hx, hy, alpha, sp.large);
    }

    for (let i = 0; i < RED_HEART_MOTES.length; i++) {
      const m = RED_HEART_MOTES[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.48;
      if (alpha > 0.06) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#FDA4AF' : '#FEF08A';
        ctx.fillRect(m.x, Math.round(m.y - p * m.riseY + bodyY), 1, 1);
      }
    }
  }

  // 4b. Supreme Thượng Quan Luminous Imperial Gold & Jade Aura + Dragonfly Hat Wing Light Flashes
  if (isThuongQuanSupreme) {
    for (let i = 0; i < THUONG_QUAN_BLING_STARS.length; i++) {
      const st = THUONG_QUAN_BLING_STARS[i];
      drawThuongQuanBlingStar(
        ctx,
        st.x,
        st.y + bodyY,
        tick,
        st.period,
        st.phase,
        st.size,
        st.tone
      );
    }

    for (let i = 0; i < THUONG_QUAN_SILK_MOTES.length; i++) {
      const m = THUONG_QUAN_SILK_MOTES[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.72;
      if (alpha > 0.08) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#A7F3D0';
        ctx.fillRect(m.x, Math.round(m.y - p * m.rise + bodyY), 1, 1);
      }
    }

    // Subtle gleam on chest imperial badge & jade waist seal
    drawGentleGoldSparkle(
      ctx,
      48,
      57 + bodyY,
      tick,
      2100,
      0.22,
      0.86
    );
    if (config.view !== 'back') {
      drawGentleGoldSparkle(
        ctx,
        48,
        67 + bodyY,
        tick,
        2400,
        0.64,
        0.82
      );
    }
  }

  // Dragonfly hat wings periodic bright light flash ("hai bên mũ chuồn chuồn lâu lâu sẽ lóa ánh sáng")
  if (hasThuongQuanHat) {
    const hatCycle = ((tick % 3200) + 3200) % 3200;
    const wy = 17 + headY;

    // Left dragonfly wing bright flare (0..540ms)
    if (hatCycle < 540) {
      const g = Math.sin((hatCycle / 540) * Math.PI);
      drawDragonflyWingFlash(ctx, 21, wy, g);
    }
    // Right dragonfly wing bright flare (140..680ms)
    if (hatCycle >= 140 && hatCycle < 680) {
      const g = Math.sin(((hatCycle - 140) / 540) * Math.PI);
      drawDragonflyWingFlash(ctx, 74, wy, g);
    }
    // Subtle twin wing lock sparkle mid-cycle (1780..2260ms)
    if (hatCycle >= 1780 && hatCycle < 2260) {
      const sg = Math.sin(((hatCycle - 1780) / 480) * Math.PI) * 0.78;
      if (sg > 0.12) {
        ctx.globalAlpha = sg;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(36, wy, 3, 1);
        ctx.fillRect(37, wy - 1, 1, 3);
        ctx.fillRect(57, wy, 3, 1);
        ctx.fillRect(58, wy - 1, 1, 3);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(37, wy, 1, 1);
        ctx.fillRect(58, wy, 1, 1);
      }
    }
  }

  // 4c. Supreme Phúc Thần Radiant Gold-Jade Sparkles + Signature Left-Side Golden Ingot
  if (isPhucThanSupreme) {
    for (let i = 0; i < PHUC_THAN_BLING_STARS.length; i++) {
      const st = PHUC_THAN_BLING_STARS[i];
      drawThuongQuanBlingStar(
        ctx,
        st.x,
        st.y + bodyY,
        tick,
        st.period,
        st.phase,
        st.size,
        st.tone
      );
    }

    if (hasPhucThanHat) {
      // Top pearl gem gleam + ruby forehead jewel gleam
      drawGentleGoldSparkle(ctx, 48, -7 + headY, tick, 1850, 0.14, 0.9);
      if (config.view !== 'back') {
        drawGentleGoldSparkle(ctx, 48, 18 + headY, tick, 2100, 0.48, 0.88);
      }
    }
    if (config.view !== 'back') {
      drawGentleGoldSparkle(ctx, 48, 56 + bodyY, tick, 1950, 0.25, 0.85);
      drawGentleGoldSparkle(ctx, 48, 66 + bodyY, tick, 2250, 0.68, 0.85);
    }
  }

  if (showPhucThanIdleIngot) {
    drawPhucThanIdleGoldIngot(ctx, 13, 45 + bodyY, tick);
  }

  // 4c-bis. Supreme Akatsuki Companion Crow & Crimson Chakra / Raven Feather Aura
  if (isAkatsukiSupreme) {
    const crowBob = Math.round(Math.sin(tick * 0.0046) * 2.2);
    if (showAkatsukiPassiveAura) {
      drawAkatsukiCompanionCrow(
        ctx,
        13,
        45 + bodyY + crowBob,
        tick,
        'fly',
        1,
        true
      );
      // Subtle crimson wind trail behind hovering crow
      const trailPhase = ((tick / 900) % 1 + 1) % 1;
      ctx.globalAlpha = (1 - trailPhase) * 0.72;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(Math.round(7 - trailPhase * 4), Math.round(48 + bodyY + crowBob + trailPhase * 3), 2, 1);
    }

    // Crisp Supreme crimson-ruby sparkles & drifting obsidian-red feathers around the cloak
    const akatsukiPts = [
      { x: 25, y: 24 + headY, period: 1650, phase: 0.1 },
      { x: 72, y: 26 + headY, period: 1850, phase: 0.45 },
      { x: 29, y: 54 + bodyY, period: 1550, phase: 0.25 },
      { x: 67, y: 56 + bodyY, period: 1750, phase: 0.68 },
      { x: 33, y: 79 + bodyY, period: 1950, phase: 0.85 },
      { x: 63, y: 81 + bodyY, period: 2050, phase: 0.35 },
    ];
    for (let i = 0; i < akatsukiPts.length; i++) {
      const pt = akatsukiPts[i];
      const p = (((tick / pt.period) + pt.phase) % 1 + 1) % 1;
      if (p > 0.62) continue;
      const intensity = Math.sin((p / 0.62) * Math.PI);
      if (intensity <= 0.1) continue;
      ctx.globalAlpha = intensity * 0.9;
      ctx.fillStyle = i % 2 === 0 ? '#EF4444' : '#FCA5A5';
      ctx.fillRect(pt.x - 2, pt.y, 5, 1);
      ctx.fillRect(pt.x, pt.y - 2, 1, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(pt.x, pt.y, 1, 1);
    }

    // Floating micro black/crimson raven feathers around cloak
    const featherSpecs = [
      { dx: 24, startY: 28, span: 48, period: 2400, phase: 0.12, crimson: false },
      { dx: 73, startY: 32, span: 46, period: 2600, phase: 0.56, crimson: true },
      { dx: 31, startY: 42, span: 44, period: 2200, phase: 0.38, crimson: true },
      { dx: 66, startY: 36, span: 48, period: 2500, phase: 0.81, crimson: false },
    ];
    for (let i = 0; i < featherSpecs.length; i++) {
      const sp = featherSpecs[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      const a = Math.sin(p * Math.PI) * 0.82;
      if (a <= 0.1) continue;
      const fx = Math.round(sp.dx + Math.sin(p * Math.PI * 2 + i) * 3);
      const fy = Math.round(sp.startY + p * sp.span + bodyY);
      ctx.globalAlpha = a;
      ctx.fillStyle = sp.crimson ? '#DC2626' : '#18181B';
      ctx.fillRect(fx, fy, 2, 1);
      ctx.fillRect(fx + 1, fy + 1, 2, 1);
    }
  }

  // 4d. Thổ Dân Premium Sun-Gold & Turquoise Shimmer
  if (isThoDanMaleHair) {
    for (let i = 0; i < THO_DAN_MALE_CROWN_SPARKLES.length; i++) {
      const pt = THO_DAN_MALE_CROWN_SPARKLES[i];
      drawGentleGoldSparkle(
        ctx,
        pt.x,
        pt.y + headY,
        tick,
        pt.period,
        pt.phase,
        0.78
      );
    }
    if (config.view !== 'back') {
      drawGentleGoldSparkle(ctx, 24, 19 + headY, tick, 2000, 0.28, 0.85);
    }
  } else if (isThoDanFemaleHair) {
    const broochX = config.view === 'back' ? 72 : 23;
    drawGentleGoldSparkle(ctx, broochX, 20 + headY, tick, 1900, 0.19, 0.84);
    drawGentleGoldSparkle(
      ctx,
      config.view === 'back' ? 70 : 25,
      10 + headY,
      tick,
      2300,
      0.62,
      0.74
    );
  }

  if (isThoDanOutfit) {
    if (config.view !== 'back') {
      drawGentleGoldSparkle(ctx, 48, 53 + bodyY, tick, 2050, 0.12, 0.84);
      drawGentleGoldSparkle(ctx, 54, 67 + bodyY, tick, 2350, 0.56, 0.78);
    }
    for (let i = 0; i < THO_DAN_MOTES.length; i++) {
      const m = THO_DAN_MOTES[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.62;
      if (alpha > 0.08) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = m.tone === 'turquoise' ? '#5EEAD4' : '#FEF08A';
        ctx.fillRect(m.x, Math.round(m.y - p * 5 + bodyY), 1, 1);
      }
    }
  }

  // 4e. Tây Bắc Premium Headband/Hat & Chest Brocade Sparkles (Lấp lánh phần mũ và phần ngực)
  if (isTayBacMaleHair) {
    for (let i = 0; i < TAY_BAC_MALE_HAT_SPARKLES.length; i++) {
      const sp = TAY_BAC_MALE_HAT_SPARKLES[i];
      drawTayBacJewelSparkle(
        ctx,
        sp.x,
        sp.y + headY,
        tick,
        sp.period,
        sp.phase,
        sp.tone
      );
    }
    drawTayBacJewelSparkle(
      ctx,
      config.view === 'back' ? 65 : 25,
      41 + headY,
      tick,
      1950,
      0.44,
      'cyan'
    );
  } else if (isTayBacFemaleHair) {
    for (let i = 0; i < TAY_BAC_FEMALE_HAT_SPARKLES.length; i++) {
      const sp = TAY_BAC_FEMALE_HAT_SPARKLES[i];
      drawTayBacJewelSparkle(
        ctx,
        sp.x,
        sp.y + headY,
        tick,
        sp.period,
        sp.phase,
        sp.tone
      );
    }
  }

  if (isTayBacFemaleChest) {
    const chestPts =
      config.view === 'back'
        ? TAY_BAC_FEMALE_CHEST_BACK_SPARKLES
        : TAY_BAC_FEMALE_CHEST_FRONT_SPARKLES;
    for (let i = 0; i < chestPts.length; i++) {
      const sp = chestPts[i];
      drawTayBacJewelSparkle(
        ctx,
        sp.x,
        sp.y + bodyY,
        tick,
        sp.period,
        sp.phase,
        sp.tone
      );
    }
  } else if (isTayBacMaleChest) {
    const chestPts =
      config.view === 'back'
        ? TAY_BAC_MALE_CHEST_BACK_SPARKLES
        : TAY_BAC_MALE_CHEST_FRONT_SPARKLES;
    for (let i = 0; i < chestPts.length; i++) {
      const sp = chestPts[i];
      drawTayBacJewelSparkle(
        ctx,
        sp.x,
        sp.y + bodyY,
        tick,
        sp.period,
        sp.phase,
        sp.tone
      );
    }
  }

  // 4e-bis. Thiên Mệnh Hair: Flickering & Crackling Electric Lightning Arcs ("ẩn hiện các tia điện rất ngầu")
  if (config.hairStyle === 'thien_menh_hair') {
    const isBack = config.view === 'back';
    // 6 independent staggered lightning bolts that crackle into view, fork, and vanish organically
    const bolts: ReadonlyArray<{
      period: number;
      offset: number;
      activeMs: number;
      tone: 'cyan' | 'gold';
      pts: ReadonlyArray<readonly [number, number]>;
      branch?: ReadonlyArray<readonly [number, number]>;
    }> = isBack
      ? [
          {
            period: 1080,
            offset: 90,
            activeMs: 470,
            tone: 'cyan',
            pts: [
              [26, 22],
              [21, 17],
              [24, 12],
              [19, 7],
            ],
            branch: [
              [21, 17],
              [17, 20],
            ],
          },
          {
            period: 1290,
            offset: 40,
            activeMs: 450,
            tone: 'gold',
            pts: [
              [69, 21],
              [74, 16],
              [71, 11],
              [76, 6],
            ],
            branch: [
              [74, 16],
              [78, 19],
            ],
          },
          {
            period: 940,
            offset: 120,
            activeMs: 420,
            tone: 'cyan',
            pts: [
              [36, 9],
              [40, 4],
              [37, 0],
              [41, -4],
            ],
            branch: [
              [40, 4],
              [44, 2],
            ],
          },
          {
            period: 1420,
            offset: 760,
            activeMs: 460,
            tone: 'gold',
            pts: [
              [57, 9],
              [61, 4],
              [58, 0],
              [63, -4],
            ],
          },
          {
            period: 1580,
            offset: 980,
            activeMs: 440,
            tone: 'cyan',
            pts: [
              [25, 33],
              [19, 30],
              [22, 26],
              [17, 23],
            ],
          },
          {
            period: 1360,
            offset: 510,
            activeMs: 430,
            tone: 'cyan',
            pts: [
              [70, 33],
              [75, 29],
              [72, 25],
              [77, 21],
            ],
          },
        ]
      : [
          {
            period: 1120,
            offset: 110,
            activeMs: 480,
            tone: 'gold',
            pts: [
              [25, 28],
              [19, 24],
              [22, 18],
              [17, 13],
            ],
            branch: [
              [19, 24],
              [15, 27],
            ],
          },
          {
            period: 1280,
            offset: 20,
            activeMs: 470,
            tone: 'cyan',
            pts: [
              [70, 27],
              [75, 21],
              [72, 15],
              [77, 9],
            ],
            branch: [
              [75, 21],
              [79, 24],
            ],
          },
          {
            period: 940,
            offset: 80,
            activeMs: 430,
            tone: 'cyan',
            pts: [
              [35, 9],
              [31, 4],
              [35, 0],
              [30, -4],
            ],
            branch: [
              [31, 4],
              [27, 3],
            ],
          },
          {
            period: 1460,
            offset: 740,
            activeMs: 470,
            tone: 'gold',
            pts: [
              [60, 10],
              [64, 5],
              [61, 0],
              [66, -4],
            ],
            branch: [
              [64, 5],
              [69, 6],
            ],
          },
          {
            period: 1580,
            offset: 980,
            activeMs: 450,
            tone: 'cyan',
            pts: [
              [70, 34],
              [76, 31],
              [73, 27],
              [79, 23],
            ],
          },
          {
            period: 1340,
            offset: 480,
            activeMs: 440,
            tone: 'cyan',
            pts: [
              [24, 18],
              [19, 13],
              [22, 8],
              [18, 3],
            ],
          },
        ];

    const drawPixelSeg = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      color: string,
      thickness = 1
    ) => {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      ctx.fillStyle = color;
      for (let s = 0; s <= steps; s++) {
        const px = Math.round(x0 + ((x1 - x0) * s) / steps);
        const py = Math.round(y0 + ((y1 - y0) * s) / steps);
        ctx.fillRect(px, py, thickness, thickness);
      }
    };

    for (let i = 0; i < bolts.length; i++) {
      const b = bolts[i];
      const cyc = (((tick + b.offset) % b.period) + b.period) % b.period;
      if (cyc >= b.activeMs) continue;
      const p = cyc / b.activeMs;
      // Sharp crackle flicker modulation so bolt pulses & hides/reappears organically
      const flicker = Math.floor(cyc / 42) % 3 === 1 ? 0.62 : 1.0;
      const alpha = Math.min(1, Math.sin(p * Math.PI) * 1.15 * flicker);
      if (alpha <= 0.14) continue;

      const jitterX = (Math.floor(cyc / 58) + i) % 2 === 0 ? 0 : (i % 2 === 0 ? -1 : 1);
      const boltColor = b.tone === 'cyan' ? '#38BDF8' : '#FACC15';
      const tipColor = b.tone === 'cyan' ? '#E0F2FE' : '#FEF9C3';

      // Strictly 1px razor-thin lightning filament
      ctx.globalAlpha = Math.min(1, alpha * 0.96);
      for (let k = 0; k < b.pts.length - 1; k++) {
        drawPixelSeg(
          b.pts[k][0] + (k > 0 ? jitterX : 0),
          b.pts[k][1] + headY,
          b.pts[k + 1][0] + jitterX,
          b.pts[k + 1][1] + headY,
          k === b.pts.length - 2 ? tipColor : boltColor,
          1
        );
      }
      if (b.branch) {
        ctx.globalAlpha = alpha * 0.8;
        drawPixelSeg(
          b.branch[0][0] + jitterX,
          b.branch[0][1] + headY,
          b.branch[1][0] + jitterX,
          b.branch[1][1] + headY,
          tipColor,
          1
        );
      }
      // Crisp 1x1 white-hot electric crackle pinpoints at bends
      ctx.globalAlpha = Math.min(1, alpha * 1.0);
      ctx.fillStyle = '#FFFFFF';
      for (let k = 1; k < b.pts.length; k++) {
        if ((k + Math.floor(cyc / 50)) % 2 === 0) {
          ctx.fillRect(b.pts[k][0] + jitterX, b.pts[k][1] + headY, 1, 1);
        }
      }
    }

    // Subtle hidden/reappearing 1px electric micro-sparks around the hair tips
    const elecSparks = [
      { x: 26, y: 17, period: 1250, phase: 0.14, color: '#7DD3FC' },
      { x: 70, y: 16, period: 1380, phase: 0.49, color: '#FEF08A' },
      { x: 48, y: -1, period: 1180, phase: 0.72, color: '#38BDF8' },
      { x: 21, y: 31, period: 1440, phase: 0.33, color: '#FDE047' },
      { x: 75, y: 30, period: 1510, phase: 0.85, color: '#7DD3FC' },
      { x: 39, y: 1, period: 1310, phase: 0.24, color: '#FEF08A' },
      { x: 57, y: 0, period: 1410, phase: 0.61, color: '#7DD3FC' },
    ];
    for (let i = 0; i < elecSparks.length; i++) {
      const sp = elecSparks[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      if (p > 0.38) continue;
      const g = Math.sin((p / 0.38) * Math.PI);
      if (g <= 0.16) continue;
      const sy = sp.y + headY;
      ctx.globalAlpha = g * 0.88;
      ctx.fillStyle = sp.color;
      ctx.fillRect(sp.x, sy, 1, 1);
      if (g > 0.68) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(sp.x, sy, 1, 1);
      }
    }
  }

  // 4f. Unified Data-Driven Outfit VFX (sparkles & motes declared inside JSON packs or built-in defs)
  const unifiedVfxSpecs = getUnifiedActiveVfxSpecs(config);
  for (let s = 0; s < unifiedVfxSpecs.length; s++) {
    const vfx = unifiedVfxSpecs[s];
    const hairPts = config.view === 'back' ? vfx.hairBackSparkles : vfx.hairFrontSparkles;
    if (hairPts) {
      for (let i = 0; i < hairPts.length; i++) {
        const sp = hairPts[i];
        if (sp.kind === 'bling') {
          drawThuongQuanBlingStar(
            ctx,
            sp.x,
            sp.y + headY,
            tick,
            sp.period,
            sp.phase,
            sp.size ?? 'medium',
            sp.tone === 'jade' ? 'jade' : 'gold'
          );
        } else if (sp.kind === 'jewel') {
          drawTayBacJewelSparkle(
            ctx,
            sp.x,
            sp.y + headY,
            tick,
            sp.period,
            sp.phase,
            sp.tone === 'gold' || sp.tone === 'cyan' || sp.tone === 'pearl' || sp.tone === 'pink'
              ? sp.tone
              : 'gold'
          );
        } else {
          drawGentleGoldSparkle(ctx, sp.x, sp.y + headY, tick, sp.period, sp.phase, sp.maxAlpha ?? 0.82);
        }
      }
    }

    const chestPts = config.view === 'back' ? vfx.chestBackSparkles : vfx.chestFrontSparkles;
    if (chestPts) {
      for (let i = 0; i < chestPts.length; i++) {
        const sp = chestPts[i];
        if (sp.kind === 'bling') {
          drawThuongQuanBlingStar(
            ctx,
            sp.x,
            sp.y + bodyY,
            tick,
            sp.period,
            sp.phase,
            sp.size ?? 'medium',
            sp.tone === 'jade' ? 'jade' : 'gold'
          );
        } else if (sp.kind === 'jewel') {
          drawTayBacJewelSparkle(
            ctx,
            sp.x,
            sp.y + bodyY,
            tick,
            sp.period,
            sp.phase,
            sp.tone === 'gold' || sp.tone === 'cyan' || sp.tone === 'pearl' || sp.tone === 'pink'
              ? sp.tone
              : 'gold'
          );
        } else {
          drawGentleGoldSparkle(ctx, sp.x, sp.y + bodyY, tick, sp.period, sp.phase, sp.maxAlpha ?? 0.82);
        }
      }
    }

    if (vfx.motes) {
      for (let i = 0; i < vfx.motes.length; i++) {
        const m = vfx.motes[i];
        const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
        const alpha = Math.sin(p * Math.PI) * (m.maxAlpha ?? 0.65);
        if (alpha > 0.08) {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = m.color;
          ctx.fillRect(m.x, Math.round(m.y - p * m.rise + bodyY), 1, 1);
        }
      }
    }
  }

  // 4g. Sừng Oni (oni_horns_halo): subtle crimson halo pulse sparkles & delicate drifting ember motes
  if (config.headwearId === 'oni_horns_halo') {
    const haloBobY = Math.sin((tick / 2200) * Math.PI * 2) * 0.85;
    const oniSparkles = [
      { x: 38, y: -5, period: 2100, phase: 0.08 },
      { x: 58, y: -4, period: 2350, phase: 0.42 },
      { x: 48, y: -1, period: 1950, phase: 0.74 },
    ];
    for (let i = 0; i < oniSparkles.length; i++) {
      const sp = oniSparkles[i];
      const p = (((tick / sp.period) + sp.phase) % 1 + 1) % 1;
      if (p > 0.54) continue;
      const g = Math.sin((p / 0.54) * Math.PI);
      if (g <= 0.14) continue;
      const sx = sp.x;
      const sy = Math.round(sp.y + headY + haloBobY);
      ctx.globalAlpha = g * 0.72;
      ctx.fillStyle = '#FB923C';
      ctx.fillRect(sx - 1, sy, 3, 1);
      ctx.fillRect(sx, sy - 1, 1, 3);
      ctx.fillStyle = '#FED7AA';
      ctx.fillRect(sx, sy, 1, 1);
    }

    const oniEmbers = [
      { x: 35, y: -1, period: 2600, phase: 0.16, rise: 6 },
      { x: 61, y: 0, period: 2800, phase: 0.58, rise: 6 },
      { x: 44, y: -6, period: 2400, phase: 0.34, rise: 5 },
      { x: 52, y: -6, period: 2500, phase: 0.82, rise: 5 },
    ];
    for (let i = 0; i < oniEmbers.length; i++) {
      const m = oniEmbers[i];
      const p = (((tick / m.period) + m.phase) % 1 + 1) % 1;
      const alpha = Math.sin(p * Math.PI) * 0.58;
      if (alpha > 0.08) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = i % 2 === 0 ? '#EF4444' : '#FDBA74';
        ctx.fillRect(m.x, Math.round(m.y - p * m.rise + headY + haloBobY), 1, 1);
      }
    }
  }

  // 5. Quyền trượng Hỏa Thần (Staff of Homa) live Pixel HD gleams, orbiting embers & Lv3 charge flame
  const scepterTip =
    !hideHandFx &&
    action !== 'cry' &&
    action !== 'feed' &&
    action !== 'fish_wait' &&
    action !== 'fish_bite'
      ? getHoaThanTipSpriteCoords(config, action, tick, castElapsedMs)
      : null;
  if (scepterTip) {
    const tx = Math.round(scepterTip.tipX);
    const ty = Math.round(scepterTip.tipY);
    const eyeX = Math.round(scepterTip.eyeX);
    const eyeY = Math.round(scepterTip.eyeY);

    if (config.handId === 'hoa_than_lv1') {
      // Lv1: Gentle sparkling light shimmer around the spearhead & hollow eye
      const pulse = 0.4 + 0.6 * Math.sin(tick * 0.0085);
      const twinklePhase = Math.floor(tick / 360) % 2;
      ctx.globalAlpha = 0.85 * pulse;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(eyeX, eyeY, 1, 1);
      const sx = tx + (twinklePhase === 0 ? -3 : 3);
      const sy = ty + (twinklePhase === 0 ? 3 : 6);
      ctx.fillStyle = '#FECACA';
      ctx.fillRect(sx - 1, sy, 3, 1);
      ctx.fillRect(sx, sy - 1, 1, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx, sy, 1, 1);
    } else {
      // Lv2 & Lv3: Pulsing star eye + 3s tip gleam + delicate slow orbiting embers
      const isLv3 = config.handId === 'hoa_than_lv3';
      const flick = Math.floor(tick / 85) % 3;
      const eyePulse = 0.72 + 0.28 * Math.sin(tick * 0.011);

      // Pulsing 4-point star sparkle at Staff of Homa eye
      ctx.globalAlpha = eyePulse;
      ctx.fillStyle = '#F87171';
      ctx.fillRect(eyeX - 2, eyeY, 5, 1);
      ctx.fillRect(eyeX, eyeY - 2, 1, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(eyeX - 1, eyeY, 3, 1);
      ctx.fillRect(eyeX, eyeY - 1, 1, 3);

      // Lv2 & Lv3: Crisp jewel-like light gleam on spear tip every 3 seconds
      const gleamCycleMs = ((tick % 3000) + 3000) % 3000;
      if (gleamCycleMs < 520) {
        const g = Math.sin((gleamCycleMs / 520) * Math.PI);
        if (g > 0.1) {
          const rayLen = g > 0.68 ? 3 : 2;
          ctx.globalAlpha = g * 0.72;
          ctx.fillStyle = '#FECDD3';
          ctx.fillRect(tx - rayLen, ty, rayLen * 2 + 1, 1);
          ctx.fillRect(tx, ty - rayLen, 1, rayLen * 2 + 1);

          ctx.globalAlpha = g * 0.96;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(tx - 1, ty, 3, 1);
          ctx.fillRect(tx, ty - 1, 1, 3);

          if (g > 0.62) {
            ctx.globalAlpha = g * 0.65;
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(tx - 1, ty - 1, 1, 1);
            ctx.fillRect(tx + 1, ty - 1, 1, 1);
            ctx.fillRect(tx - 1, ty + 1, 1, 1);
            ctx.fillRect(tx + 1, ty + 1, 1, 1);
          }
        }
      }

      // Smaller, slower, delicate orbiting fire embers circling the spearhead
      const orbitCount = isLv3 ? 5 : 4;
      const orbitRx = isLv3 ? 9.5 : 8.5;
      const orbitRy = isLv3 ? 5.2 : 4.6;
      for (let i = 0; i < orbitCount; i++) {
        const ang = tick * 0.0026 + (i * Math.PI * 2) / orbitCount;
        const ox = Math.round(eyeX + Math.cos(ang) * orbitRx);
        const oy = Math.round(eyeY + Math.sin(ang) * orbitRy);

        const tail1Ang = ang - 0.14;
        const tail2Ang = ang - 0.28;
        const t1x = Math.round(eyeX + Math.cos(tail1Ang) * orbitRx);
        const t1y = Math.round(eyeY + Math.sin(tail1Ang) * orbitRy);
        const t2x = Math.round(eyeX + Math.cos(tail2Ang) * orbitRx);
        const t2y = Math.round(eyeY + Math.sin(tail2Ang) * orbitRy);

        ctx.globalAlpha = 0.36;
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(t2x, t2y, 1, 1);

        ctx.globalAlpha = 0.58;
        ctx.fillStyle = '#FB923C';
        ctx.fillRect(t1x, t1y, 1, 1);

        if (i % 2 === 0) {
          ctx.globalAlpha = 0.88;
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(ox, oy, 2, 2);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(ox, oy, 1, 1);
        } else {
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = '#FB923C';
          ctx.fillRect(ox, oy, 2, 1);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(ox, oy, 1, 1);
        }
      }

      // Lv2 & Lv3 3-Second Overhead Charge: Organic HD Pixel Teardrop Flame Crown (zero boxy squares!)
      if (action === 'hoa_than_cast') {
        const elapsed = castElapsedMs ?? 0;
        if (elapsed < HOA_THAN_LV3_CHARGE_MS) {
          const chargeRatio = Math.min(1, elapsed / HOA_THAN_LV3_CHARGE_MS);
          const tierScale = isLv3 ? 1 : 0.84;
          const flameH = Math.round((6 + chargeRatio * 10) * tierScale + (flick === 1 ? 1 : 0));
          const maxHW = Math.max(2, Math.round((2.2 + chargeRatio * 3.4) * tierScale));
          const baseY = ty + 1;
          const swayDir = Math.sin(tick * 0.014) * 1.4;

          for (let row = 0; row < flameH; row++) {
            const p = row / flameH;
            // Smooth teardrop profile: swells near bottom third, tapers to sharp flame tongue
            const profile = Math.sin(Math.pow(1 - p, 0.72) * Math.PI * 0.82);
            const hw = Math.max(0, Math.round(maxHW * profile));
            const shiftX = Math.round(swayDir * p * p);
            const ry = baseY - row;

            ctx.globalAlpha = 0.78 + chargeRatio * 0.18;
            ctx.fillStyle = p > 0.72 ? '#EF4444' : '#DC2626';
            ctx.fillRect(tx - hw + shiftX, ry, hw * 2 + 1, 1);

            if (p < 0.78 && hw >= 1) {
              const midHW = Math.max(0, Math.round(hw * 0.68));
              ctx.fillStyle = '#F97316';
              ctx.fillRect(tx - midHW + shiftX, ry, midHW * 2 + 1, 1);
            }
            if (p < 0.54 && hw >= 1) {
              const goldHW = Math.max(0, Math.round(hw * 0.38));
              ctx.fillStyle = '#FACC15';
              ctx.fillRect(tx - goldHW + shiftX, ry, goldHW * 2 + 1, 1);
            }
            if (p < 0.3) {
              ctx.fillStyle = '#FEF9C3';
              ctx.fillRect(tx + shiftX, ry, 1, 1);
            }
          }

          // Twin curling side flame licks as charge builds
          if (chargeRatio > 0.3) {
            const lickH = Math.round(2 + chargeRatio * 3);
            const lickX = Math.max(3, maxHW);
            ctx.globalAlpha = 0.82;
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(tx - lickX, baseY - lickH - (flick === 0 ? 1 : 0), 1, lickH);
            ctx.fillRect(tx + lickX, baseY - lickH - (flick === 2 ? 1 : 0), 1, lickH);
            ctx.fillStyle = '#FB923C';
            ctx.fillRect(tx - lickX + 1, baseY - Math.max(1, lickH - 1), 1, Math.max(1, lickH - 1));
            ctx.fillRect(tx + lickX - 1, baseY - Math.max(1, lickH - 1), 1, Math.max(1, lickH - 1));
          }

          // Bright white-gold core & charge glint at spear tip
          ctx.globalAlpha = 0.96;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(tx, ty - 1, 1, 2);
          if (chargeRatio > 0.65 && flick === 1) {
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(tx - 2, ty, 5, 1);
            ctx.fillRect(tx, ty - 2, 1, 5);
          }

          // Fine 1x1 pixel embers spiraling inward toward tip
          for (let i = 0; i < 6; i++) {
            const p = ((tick / 460 + i / 6) % 1 + 1) % 1;
            const dist = (1 - p) * (9 + chargeRatio * 9);
            const ang = tick * 0.0075 + i * (Math.PI / 3);
            const ex = Math.round(tx + Math.cos(ang) * dist);
            const ey = Math.round(ty - 3 + Math.sin(ang) * dist * 0.72);
            ctx.globalAlpha = 0.88 * Math.sin(p * Math.PI);
            ctx.fillStyle = i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#FB923C' : '#EF4444';
            ctx.fillRect(ex, ey, 1, 1);
          }
        }
      }

      // Lv3 Spirit Fly Infusion Starburst at Spearhead
      if (action === 'hoa_than_spirit_fly') {
        const pulseStar = 0.65 + 0.35 * Math.sin(tick * 0.015);
        ctx.globalAlpha = 0.55 * pulseStar;
        ctx.fillStyle = '#F97316';
        ctx.fillRect(tx - 4, ty - 4, 9, 9);
        ctx.globalAlpha = 0.9 * pulseStar;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(tx - 5, ty, 11, 1);
        ctx.fillRect(tx, ty - 5, 1, 11);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(tx - 1, ty - 1, 3, 3);
      }
    }
  }

  // 6. Neck-Hung Retro Camera periodic bright flash & lens sparkle ("sáng lóe lấp lánh")
  if (
    !hideHandFx &&
    config.handId === 'retro_camera' &&
    config.view !== 'back' &&
    action !== 'cry' &&
    action !== 'feed' &&
    action !== 'serve_cloche'
  ) {
    const fx = 42;
    const fy = 66 + bodyY;
    const lx = 48;
    const ly = 71 + bodyY;
    const camCycle = ((tick % 3200) + 3200) % 3200;

    // Periodic bright flash burst (0..440ms)
    if (camCycle < 440) {
      const g = Math.sin((camCycle / 440) * Math.PI);
      if (g > 0.08) {
        const ray = g > 0.65 ? 4 : g > 0.35 ? 3 : 2;
        ctx.globalAlpha = g * 0.45;
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(fx - 2, fy - 2, 5, 5);

        ctx.globalAlpha = g * 0.88;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(fx - ray, fy, ray * 2 + 1, 1);
        ctx.fillRect(fx, fy - ray, 1, ray * 2 + 1);

        ctx.globalAlpha = Math.min(1, g * 1.05);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(fx - 1, fy - 1, 3, 3);

        // Diagonal sparkle glints around camera body during flash
        if (g > 0.45) {
          ctx.globalAlpha = g * 0.85;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(fx - 3, fy - 3, 1, 1);
          ctx.fillRect(lx + 5, ly - 3, 1, 1);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(fx - ray + 1, fy + 3, 1, 1);
        }
      }
    }

    // Secondary crisp jewel sparkle across glass lens (1450..2050ms)
    if (camCycle >= 1450 && camCycle < 2050) {
      const sg = Math.sin(((camCycle - 1450) / 600) * Math.PI);
      if (sg > 0.15) {
        const sRay = sg > 0.65 ? 2 : 1;
        ctx.globalAlpha = sg * 0.92;
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(lx - sRay, ly, sRay * 2 + 1, 1);
        ctx.fillRect(lx, ly - sRay, 1, sRay * 2 + 1);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(lx, ly, 1, 1);
      }
    }
  }

  // 7. Rìu Rita Escanor Cấp 1/2/3 blade glints, golden fire wisps & occasional tip lightning sparks
  if (
    !hideHandFx &&
    config.handId.startsWith('rita_escanor_') &&
    action !== 'cry' &&
    action !== 'feed' &&
    action !== 'serve_cloche' &&
    action !== 'fish_wait' &&
    action !== 'fish_bite'
  ) {
    const isBack = config.view === 'back';
    const bladeSide = isBack ? 1 : -1;
    const dir = isBack ? -1 : 1;
    let hx = isBack ? 70 : 25;
    let hy = 67 + bodyY;
    let angle = isBack ? 0.52 : -0.52;

    if (action === 'rita_escanor_cast') {
      const m = getRitaEscanorPoseMetrics(castElapsedMs ?? tick, ritaTier, config.view);
      hx = isBack ? m.rightHandX : m.leftHandX;
      hy = isBack ? m.rightHandY : m.leftHandY;
      angle = m.axeAngle;
    } else if (action === 'walk') {
      const walkPhase = (tick % 640) / 640;
      const s = Math.sin(walkPhase * Math.PI * 2);
      hx = (isBack ? 70 : 25) - Math.round(s * (effectiveMountId !== 'none' ? 0.6 : 1));
      hy = 67 + bodyY + (isBack ? -1 : 1) * Math.round(s * 1.2);
      angle += Math.sin(walkPhase * Math.PI * 2) * 0.045 * dir;
    } else if (action === 'sit') {
      const breath = Math.floor(tick / 650) % 2;
      hx = isBack ? 70 : 25;
      hy = 67 - 4 + (breath === 1 ? 1 : 0);
      angle = isBack ? 0.64 : -0.64;
    } else if (action === 'idle') {
      angle += Math.sin(tick * 0.002) * 0.014 * dir;
    }

    drawRitaEscanorPassiveGlintAndSparks(
      ctx,
      ritaTier,
      hx,
      hy,
      bladeSide,
      angle,
      tick,
      action === 'rita_escanor_cast'
    );
  }

  ctx.restore();
}
