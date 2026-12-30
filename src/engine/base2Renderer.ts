import '../data/builtInSetPacks';
import { MANNEQUIN_BASE_CONFIG } from '../data/catalog';
import { isConstrainedPerfMode } from './displaySettings';
import { CROPPED_HAIR_SPRITES, CroppedHairStyleId, getImageHairEntry, getLoadedHairSheetImage, ImageHairRectSpec, SHEET_HAIR_SPRITES, SheetHairStyleId, TRADITIONAL_HAIR_SPRITES, TraditionalHairId } from '../data/hairSprites';
import { BEAR_SLIPPER_BACK_ROWS, BEAR_SLIPPER_FRONT_ROWS, BEAR_SLIPPER_PALETTE, HD_OUTFIT_TORSO_SPRITES, HdOutfitSpriteId, MINION_CLOG_BACK_ROWS, MINION_CLOG_LEFT_FRONT_ROWS, MINION_CLOG_PALETTE, MINION_CLOG_RIGHT_FRONT_ROWS, TRADITIONAL_TORSO_SPRITES, TraditionalOutfitId } from '../data/outfitSprites';
import { AvatarConfig, BASE2_CENTER_X, BASE2_HEIGHT, BASE2_SIDE_PAD, BASE2_TOP_PAD, BASE2_WIDTH, CharacterAction, SkinToneId } from '../types/avatar';
import { drawCrystalFlowerRoofBloom, drawMountHiResTopLayer, drawMountHiResUnderRider, drawMountOverRider, drawMountTopLayer, drawMountUnderRider, getMountMotionMetrics, isActionSuspendingHandItem, isActionSuspendingMount, MountMotionMetrics } from './mountRenderer';
import { getThuongQuanPoseMetrics, drawPhucThanIdleGoldIngot, getPhucThanPoseMetrics, getAkatsukiPoseMetrics } from './outfitVfx';
import { getRitaEscanorLevelFromHandId, getRitaEscanorPoseMetrics, RITA_ESCANOR_BOUNDS, sampleRitaEscanorPixel, getHoaThanCastPoseMetrics, getHoaThanLevelFromHandId, getHoaThanStaffGeometry } from './specialVfx';
import { ensureOutfitPackForConfig, subscribePackLoaded } from './packLoader';
import { createHairMaskedPixelWriter, drawUnifiedBehindBody, drawUnifiedBoots, drawUnifiedBottomOverlay, drawUnifiedBottomUnder, drawUnifiedFaceMask, drawUnifiedHair, drawUnifiedHairBehind, drawUnifiedHeadwear, drawUnifiedHiResHeadwear, drawUnifiedHiResOutfit, drawUnifiedTop, getUnifiedTopRenderOptions, hasLoadedUnifiedHiResBoots, hasLoadedUnifiedHiResHeadwear, hasLoadedUnifiedHiResOutfit, hasLoadedUnifiedHiResShoes, hasUnifiedBoots, hasUnifiedBottomSkirt, hasUnifiedTop, PixelWriter } from './unifiedOutfitEngine';
import { drawPremiumAvatarEffects } from './premiumEffects';

export {
  BASE2_CENTER_X,
  BASE2_HEIGHT,
  BASE2_SIDE_PAD,
  BASE2_TOP_PAD,
  BASE2_WIDTH,
};

const OUTLINE = '#1B120E';

const SKIN_PALETTES: Record<
  SkinToneId,
  { base: string; shade: string; light: string; deep: string }
> = {
  peach: {
    base: '#FCD5B5',
    shade: '#E5AA80',
    light: '#FFEAD9',
    deep: '#C8885C',
  },
  fair: {
    base: '#FFE0CC',
    shade: '#EAB89B',
    light: '#FFF3EB',
    deep: '#CF9372',
  },
  porcelain: {
    base: '#FFF0E5',
    shade: '#E6C2B0',
    light: '#FFFFFF',
    deep: '#C79B86',
  },
  warm_tan: {
    base: '#E8B287',
    shade: '#C68557',
    light: '#F7CAA8',
    deep: '#A3663B',
  },
  honey: {
    base: '#D19363',
    shade: '#A86B3E',
    light: '#E3AA7D',
    deep: '#854D27',
  },
  cocoa: {
    base: '#9C623E',
    shade: '#7A4728',
    light: '#B77952',
    deep: '#5C321A',
  },
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function adjustColor(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + amount, g + amount, b + amount);
}

function hairOutlineColor(baseHex: string): string {
  const [r, g, b] = hexToRgb(baseHex);
  const [or, og, ob] = hexToRgb(OUTLINE);
  return rgbToHex(
    or * 0.85 + r * 0.15,
    og * 0.85 + g * 0.15,
    ob * 0.85 + b * 0.15
  );
}

class CrispPixelBuffer {
  ctx: CanvasRenderingContext2D;
  private lastColor = '';

  constructor(canvas: HTMLCanvasElement) {
    canvas.width = BASE2_WIDTH;
    canvas.height = BASE2_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not initialize 2D context');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
    this.ctx.clearRect(0, 0, BASE2_WIDTH, BASE2_HEIGHT);
  }

  reset() {
    this.lastColor = '';
    this.ctx.clearRect(0, 0, BASE2_WIDTH, BASE2_HEIGHT);
  }

  px(x: number, y: number, color: string) {
    const ix = Math.round(x) + BASE2_SIDE_PAD;
    const iy = Math.round(y) + BASE2_TOP_PAD;
    if (ix < 0 || iy < 0 || ix >= BASE2_WIDTH || iy >= BASE2_HEIGHT) return;
    if (color !== this.lastColor) {
      this.ctx.fillStyle = color;
      this.lastColor = color;
    }
    this.ctx.fillRect(ix, iy, 1, 1);
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    if (color !== this.lastColor) {
      this.ctx.fillStyle = color;
      this.lastColor = color;
    }
    this.ctx.fillRect(
      Math.round(x) + BASE2_SIDE_PAD,
      Math.round(y) + BASE2_TOP_PAD,
      Math.round(w),
      Math.round(h)
    );
  }

  fillCircle(cx: number, cy: number, r: number, color: string) {
    const r2 = r * r;
    const minY = Math.floor(cy - r);
    const maxY = Math.ceil(cy + r);
    const minX = Math.floor(cx - r);
    const maxX = Math.ceil(cx + r);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          this.px(x, y, color);
        }
      }
    }
  }

  fillEllipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    const minY = Math.floor(cy - ry);
    const maxY = Math.ceil(cy + ry);
    const minX = Math.floor(cx - rx);
    const maxX = Math.ceil(cx + rx);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          this.px(x, y, color);
        }
      }
    }
  }

  fillCapsule(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    radius: number,
    color: string
  ) {
    const minX = Math.floor(Math.min(x1, x2) - radius - 1);
    const maxX = Math.ceil(Math.max(x1, x2) + radius + 1);
    const minY = Math.floor(Math.min(y1, y2) - radius - 1);
    const maxY = Math.ceil(Math.max(y1, y2) + radius + 1);
    const abx = x2 - x1;
    const aby = y2 - y1;
    const abLen2 = abx * abx + aby * aby || 1;
    const r2 = radius * radius;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const apx = x - x1;
        const apy = y - y1;
        const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLen2));
        const cx = x1 + abx * t;
        const cy = y1 + aby * t;
        const dx = x - cx;
        const dy = y - cy;
        if (dx * dx + dy * dy <= r2) {
          this.px(x, y, color);
        }
      }
    }
  }

  fillRoundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string
  ) {
    for (let py = y; py < y + h; py++) {
      for (let px = x; px < x + w; px++) {
        const cx =
          px < x + r ? x + r : px > x + w - 1 - r ? x + w - 1 - r : px;
        const cy =
          py < y + r ? y + r : py > y + h - 1 - r ? y + h - 1 - r : py;
        const dx = px - cx;
        const dy = py - cy;
        if (dx * dx + dy * dy <= r * r + 0.35) {
          this.px(px, py, color);
        }
      }
    }
  }

  bitmap(
    ox: number,
    oy: number,
    rows: string[],
    palette: Record<string, string | undefined>
  ) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (color) {
          this.px(ox + c, oy + r, color);
        }
      }
    }
  }

  bitmapFiltered(
    ox: number,
    oy: number,
    rows: string[],
    palette: Record<string, string | undefined>,
    dx: number,
    dy: number,
    predicate?: (absX: number, absY: number) => boolean
  ) {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      const absY = oy + r;
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        const absX = ox + c;
        if (predicate && !predicate(absX, absY)) continue;
        const color = palette[ch];
        if (color) {
          this.px(absX + dx, absY + dy, color);
        }
      }
    }
  }
}

function resolveHandExtension(config: AvatarConfig, hideHandItem = false) {
  const hasHandItem = !hideHandItem && config.handId !== 'none';
  const isBack = config.view === 'back';
  const isCamera = !hideHandItem && config.handId === 'retro_camera';
  return {
    leftExtended: hasHandItem && !isBack && !isCamera,
    rightExtended: hasHandItem && isBack && !isCamera,
  };
}

export interface BailiffPoseSpec {
  side: 'left' | 'right';
  liftPx: number;
  dipY: number;
}

function getBase2Anim(
  action: CharacterAction,
  tick: number,
  config: AvatarConfig,
  hideHandItem = false,
  bailiffPose?: BailiffPoseSpec
) {
  const breath = Math.floor(tick / 650) % 2;
  const walkPhase = (tick % 640) / 640;
  const blinkPhase = tick % 3400;
  const isBlinking = blinkPhase > 3260;

  const { leftExtended, rightExtended } = resolveHandExtension(config, hideHandItem);
  const isParasol = !hideHandItem && config.handId === 'sakura_parasol';
  const isCamera = !hideHandItem && config.handId === 'retro_camera';
  const isRitaAxe = !hideHandItem && config.handId.startsWith('rita_escanor_');

  const restLeftX = isCamera ? 34 : leftExtended ? (isParasol ? 20 : isRitaAxe ? 25 : 28) : 33;
  const restRightX = isCamera ? 61 : rightExtended ? (isParasol ? 75 : isRitaAxe ? 70 : 67) : 62;
  const restLeftY = isCamera ? 71 : leftExtended ? (isParasol ? 66 : isRitaAxe ? 67 : 71) : 73;
  const restRightY = isCamera ? 71 : rightExtended ? (isParasol ? 66 : isRitaAxe ? 67 : 71) : 73;

  let bodyY = 0;
  let headY = 0;
  let leftLegDy = 0;
  let rightLegDy = 0;
  let leftHandX = restLeftX;
  let leftHandY = restLeftY;
  let rightHandX = restRightX;
  let rightHandY = restRightY;
  let cryDrop = 0;

  let mount = getMountMotionMetrics(config.mountId, action, tick);

  if (action === 'idle') {
    const bob = breath === 1 ? 1 : 0;
    if (mount.active) {
      bodyY = mount.bodyYOffset;
      headY = mount.headYOffset;
      if (mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
      if (mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
      leftHandY = (isCamera ? restLeftY : restLeftY) + bodyY;
      rightHandY = (isCamera ? restRightY : restRightY) + bodyY;
    } else {
      bodyY = bob;
      headY = bob;
      leftLegDy = -bob;
      rightLegDy = -bob;
      leftHandY = restLeftY + bob;
      rightHandY = restRightY + bob;
    }
  } else if (action === 'walk') {
    if (mount.active) {
      bodyY = mount.bodyYOffset;
      headY = mount.headYOffset;
      if (mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
      if (mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
      if (isCamera) {
        leftHandX = restLeftX;
        rightHandX = restRightX;
        leftHandY = restLeftY + bodyY;
        rightHandY = restRightY + bodyY;
      } else {
        const s = Math.sin(walkPhase * Math.PI * 2);
        leftHandX = restLeftX - Math.round(s * 0.6);
        rightHandX = restRightX - Math.round(s * 0.6);
        leftHandY = restLeftY + bodyY + Math.round(s * 1.1);
        rightHandY = restRightY + bodyY - Math.round(s * 1.1);
      }
    } else {
      const s = Math.sin(walkPhase * Math.PI * 2);
      bodyY = -Math.abs(Math.round(s * 2));
      headY = bodyY;
      leftLegDy = Math.round(Math.max(0, s) * -3);
      rightLegDy = Math.round(Math.max(0, -s) * -3);
      if (isCamera) {
        leftHandX = restLeftX;
        rightHandX = restRightX;
        leftHandY = restLeftY + bodyY;
        rightHandY = restRightY + bodyY;
      } else {
        leftHandX = restLeftX - Math.round(s * (isParasol ? 0.5 : leftExtended ? 1 : 0.8));
        leftHandY =
          restLeftY + bodyY + Math.round(s * (isParasol ? 0.9 : leftExtended ? 1.2 : 2.2));
        rightHandX = restRightX - Math.round(s * (isParasol ? 0.5 : rightExtended ? 1 : 0.8));
        rightHandY =
          restRightY + bodyY - Math.round(s * (isParasol ? 0.9 : rightExtended ? 1.2 : 2.2));
      }
    }
  } else if (action === 'jump') {
    const phase = (tick % 680) / 680;
    const arc = Math.round(Math.sin(phase * Math.PI) * 14);
    if (mount.active) {
      mount = { ...mount, boardLiftPx: mount.boardLiftPx + arc };
      bodyY = mount.bodyYOffset - arc;
      headY = mount.headYOffset - arc;
      if (mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
      if (mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
    } else {
      bodyY = -arc;
      headY = -arc;
      leftLegDy = arc > 4 ? -2 : 0;
      rightLegDy = arc > 4 ? -2 : 0;
    }
    leftHandX = isCamera ? 34 : leftExtended ? (isParasol ? 20 : 27) : 31;
    leftHandY = (isCamera ? 71 : isParasol ? 62 : 66) + (mount.active ? bodyY : -arc);
    rightHandX = isCamera ? 61 : rightExtended ? (isParasol ? 75 : 68) : 64;
    rightHandY = (isCamera ? 71 : isParasol ? 62 : 66) + (mount.active ? bodyY : -arc);
  } else if (action === 'cheer') {
    const bounce = Math.floor(tick / 190) % 2;
    bodyY = (bounce === 0 ? -2 : 0) + (mount.active ? mount.bodyYOffset : 0);
    headY = bodyY;
    leftHandX = 26;
    leftHandY = 39 + bodyY;
    rightHandX = 69;
    rightHandY = 39 + bodyY;
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  } else if (action === 'wave') {
    const sway = Math.round(Math.sin(tick / 150) * 3.5);
    bodyY = mount.active ? mount.bodyYOffset : 0;
    headY = (Math.floor(tick / 320) % 2) + bodyY;
    leftHandX = restLeftX;
    leftHandY = restLeftY + bodyY;
    rightHandX = 68 + sway;
    rightHandY = 38 + bodyY;
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  } else if (action === 'cry') {
    const sob = Math.floor(tick / 180) % 2;
    headY = 2 + sob;
    bodyY = 1;
    leftHandX = 36;
    leftHandY = 42 + headY;
    rightHandX = 59;
    rightHandY = 42 + headY;
    cryDrop = Math.floor(tick / 140) % 6;
  } else if (action === 'sit') {
    const bob = breath === 1 ? 1 : 0;
    const swing = Math.round(Math.sin(tick / 520) * 1);
    bodyY = -4;
    headY = -4 + bob;
    leftLegDy = -2 + (swing > 0 ? -1 : 0);
    rightLegDy = -2 + (swing < 0 ? -1 : 0);
    leftHandX = isCamera ? 34 : leftExtended ? (isParasol ? 21 : 29) : 34;
    leftHandY = (isCamera ? 67 : isParasol ? 63 : 69) + bob;
    rightHandX = isCamera ? 61 : rightExtended ? (isParasol ? 74 : 66) : 61;
    rightHandY = (isCamera ? 67 : isParasol ? 63 : 69) + bob;
  } else if (action === 'feed') {
    const bob = breath === 1 ? 1 : 0;
    const toss = Math.sin((tick % 480) / 480 * Math.PI * 2);
    bodyY = mount.active ? mount.bodyYOffset : bob;
    headY = bob + (mount.active ? mount.bodyYOffset : 0);
    if (!mount.active) {
      leftLegDy = -bob;
      rightLegDy = -bob;
    }
    leftHandX = 28;
    leftHandY = 67 + bob + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = 63 + Math.round(toss * 5);
    rightHandY = 58 + bodyY + Math.round(Math.cos((tick % 480) / 480 * Math.PI * 2) * 5);
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  } else if (action === 'fish_wait') {
    const bob = breath === 1 ? 1 : 0;
    bodyY = mount.active ? mount.bodyYOffset : bob;
    headY = bob + (mount.active ? mount.bodyYOffset : 0);
    if (!mount.active) {
      leftLegDy = -bob;
      rightLegDy = -bob;
    }
    leftHandX = leftExtended ? 27 : 33;
    leftHandY = 68 + bob + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = rightExtended ? 68 : 62;
    rightHandY = 68 + bob + (mount.active ? mount.bodyYOffset : 0);
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  } else if (action === 'fish_bite') {
    const tug = Math.floor(tick / 120) % 2;
    bodyY = -1 + (mount.active ? mount.bodyYOffset : 0);
    headY = bodyY + tug;
    leftLegDy = mount.active && mount.leftLegDyOverride !== null ? mount.leftLegDyOverride : -1;
    rightLegDy = mount.active && mount.rightLegDyOverride !== null ? mount.rightLegDyOverride : 0;
    leftHandX = leftExtended ? 26 : 31;
    leftHandY = 58 + tug + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = rightExtended ? 69 : 64;
    rightHandY = 58 + tug + (mount.active ? mount.bodyYOffset : 0);
  } else if (action === 'mine') {
    const phase = (tick % 440) / 440;
    const strike = Math.sin(phase * Math.PI * 2);
    bodyY = (strike < -0.2 ? 1 : 0) + (mount.active ? mount.bodyYOffset : 0);
    headY = bodyY;
    leftHandX = leftExtended ? 26 + Math.round(strike * 3) : 33;
    leftHandY = (leftExtended ? 61 + Math.round(strike * 9) : 71) + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = rightExtended ? 69 - Math.round(strike * 3) : 62;
    rightHandY = (rightExtended ? 61 + Math.round(strike * 9) : 71) + (mount.active ? mount.bodyYOffset : 0);
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  } else if (action === 'hoa_than_cast') {
    const scepterLv = getHoaThanLevelFromHandId(config.handId);
    const m = getHoaThanCastPoseMetrics(tick, scepterLv);
    bodyY = m.bodyY + (mount.active ? mount.bodyYOffset : 0);
    headY = m.headY + (mount.active ? mount.headYOffset : 0);
    leftHandX = leftExtended ? 28 + m.handShiftX : 33;
    leftHandY = (leftExtended ? 71 + m.handShiftY : 73 + m.bodyY) + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = rightExtended ? 67 - m.handShiftX : 62;
    rightHandY = (rightExtended ? 71 + m.handShiftY : 73 + m.bodyY) + (mount.active ? mount.bodyYOffset : 0);
  } else if (action === 'hoa_than_spirit_fly') {
    const sway = Math.round(Math.sin(tick * 0.008) * 1);
    bodyY = -2;
    headY = -2;
    leftHandX = leftExtended ? 26 : 31;
    leftHandY = leftExtended ? 34 + sway : 68;
    rightHandX = rightExtended ? 69 : 64;
    rightHandY = rightExtended ? 34 + sway : 68;
  } else if (action === 'serve_cloche') {
    if (mount.active) {
      bodyY = mount.bodyYOffset;
      headY = mount.headYOffset;
      if (mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
      if (mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
    } else {
      const s = Math.sin(walkPhase * Math.PI * 2);
      bodyY = -Math.abs(Math.round(s * 1.4));
      headY = bodyY;
      leftLegDy = Math.round(Math.max(0, s) * -3);
      rightLegDy = Math.round(Math.max(0, -s) * -3);
    }
    leftHandX = 33;
    leftHandY = 73 + bodyY;
    rightHandX = 68;
    rightHandY = 59 + bodyY;
  } else if (action === 'thuong_quan_cast') {
    const m = getThuongQuanPoseMetrics(tick);
    bodyY = m.bodyY + (mount.active ? mount.bodyYOffset : 0);
    headY = m.headY + (mount.active ? mount.headYOffset : 0);
    leftHandX = leftExtended ? 28 : m.leftHandX;
    leftHandY = m.leftHandY + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = m.rightHandX;
    rightHandY = m.rightHandY + (mount.active ? mount.bodyYOffset : 0);
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  } else if (action === 'phuc_than_cast') {
    const m = getPhucThanPoseMetrics(tick);
    bodyY = m.bodyY + (mount.active ? mount.bodyYOffset : 0);
    headY = m.headY + (mount.active ? mount.headYOffset : 0);
    leftHandX = m.leftHandX;
    leftHandY = m.leftHandY + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = m.rightHandX;
    rightHandY = m.rightHandY + (mount.active ? mount.bodyYOffset : 0);
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  } else if (action === 'akatsuki_cast') {
    const m = getAkatsukiPoseMetrics(tick);
    bodyY = m.bodyY + (mount.active ? mount.bodyYOffset : 0);
    headY = m.headY + (mount.active ? mount.headYOffset : 0);
    leftHandX = m.leftHandX;
    leftHandY = m.leftHandY + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = m.rightHandX;
    rightHandY = m.rightHandY + (mount.active ? mount.bodyYOffset : 0);
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  } else if (action === 'rita_escanor_cast') {
    const ritaLevel = getRitaEscanorLevelFromHandId(config.handId);
    const m = getRitaEscanorPoseMetrics(tick, ritaLevel, config.view);
    bodyY = m.bodyY + (mount.active ? mount.bodyYOffset : 0);
    headY = m.headY + (mount.active ? mount.headYOffset : 0);
    leftHandX = m.leftHandX;
    leftHandY = m.leftHandY + (mount.active ? mount.bodyYOffset : 0);
    rightHandX = m.rightHandX;
    rightHandY = m.rightHandY + (mount.active ? mount.bodyYOffset : 0);
    if (mount.active && mount.leftLegDyOverride !== null) leftLegDy = mount.leftLegDyOverride;
    if (mount.active && mount.rightLegDyOverride !== null) rightLegDy = mount.rightLegDyOverride;
  }

  // Cool surf-hover balance arm pose when riding Ván Phản Lực
  if (
    action !== 'thuong_quan_cast' &&
    action !== 'phuc_than_cast' &&
    action !== 'akatsuki_cast' &&
    action !== 'rita_escanor_cast' &&
    action !== 'hoa_than_cast' &&
    mount.active &&
    mount.useHoverStanceArms &&
    !isCamera &&
    !isParasol
  ) {
    const sway = Math.round(Math.sin(mount.pulsePhase * Math.PI * 2) * 1.1);
    leftHandX = leftExtended ? 24 : 26;
    leftHandY = 64 + bodyY + sway;
    rightHandX = rightExtended ? 71 : 69;
    rightHandY = 62 + bodyY - sway;
  } else if (
    action !== 'thuong_quan_cast' &&
    action !== 'phuc_than_cast' &&
    action !== 'akatsuki_cast' &&
    action !== 'rita_escanor_cast' &&
    action !== 'hoa_than_cast' &&
    mount.active &&
    mount.useSkatingStanceArms &&
    !isCamera &&
    !isParasol
  ) {
    // Fluid two-foot skating arm glide balance (matches forward speed carve)
    const swing = Math.sin(mount.pulsePhase * Math.PI * 2);
    leftHandX = leftExtended ? 28 : Math.round(31 - swing * 2.2);
    leftHandY = 71 + bodyY + Math.round(swing * 1.4);
    rightHandX = rightExtended ? 67 : Math.round(64 + swing * 2.2);
    rightHandY = 71 + bodyY - Math.round(swing * 1.4);
  } else if (
    action !== 'thuong_quan_cast' &&
    action !== 'phuc_than_cast' &&
    action !== 'akatsuki_cast' &&
    action !== 'rita_escanor_cast' &&
    action !== 'hoa_than_cast' &&
    action !== 'serve_cloche' &&
    mount.active &&
    mount.useDandelionGripPose &&
    !isCamera
  ) {
    const sway = Math.round(Math.sin(mount.pulsePhase * Math.PI * 2) * 0.9);
    const isMovingDandelion = action === 'walk';
    if (isMovingDandelion) {
      leftHandX = leftExtended ? 25 : 24;
      leftHandY = 62 + bodyY + sway;
      rightHandX = 71;
      rightHandY = 45 + bodyY;
    } else {
      leftHandX = leftExtended ? 27 : 28;
      leftHandY = 65 + bodyY + sway;
      rightHandX = 72;
      rightHandY = 47 + bodyY;
    }
  } else if (
    action !== 'thuong_quan_cast' &&
    action !== 'phuc_than_cast' &&
    action !== 'akatsuki_cast' &&
    action !== 'rita_escanor_cast' &&
    action !== 'hoa_than_cast' &&
    action !== 'serve_cloche' &&
    mount.active &&
    mount.useBroomGripPose &&
    !isCamera
  ) {
    const sway = Math.round(Math.sin(mount.pulsePhase * Math.PI * 2) * 0.7);
    leftHandX = 33;
    leftHandY = 79 + bodyY + sway;
    rightHandX = 62;
    rightHandY = 79 + bodyY - sway;
  } else if (
    action !== 'thuong_quan_cast' &&
    action !== 'phuc_than_cast' &&
    action !== 'akatsuki_cast' &&
    action !== 'rita_escanor_cast' &&
    action !== 'hoa_than_cast' &&
    action !== 'serve_cloche' &&
    mount.active &&
    mount.useCrystalPillarGripPose &&
    !isCamera
  ) {
    // Ngồi trên Hoa Thủy Tinh: 1 tay đặt lên thanh trụ pha lê bên trái (x=22), 1 tay giữ nguyên tư thế bình thường
    leftHandX = 22;
    leftHandY = 61 + bodyY;
    rightHandX = rightExtended ? 67 : 62;
    rightHandY = (rightExtended ? 71 : 73) + bodyY;
  } else if (
    action === 'idle' &&
    mount.active &&
    mount.useSwordMasterIdlePose &&
    !isCamera &&
    !isParasol
  ) {
    // Tư thế thả lỏng lơ lửng ung dung, hai tay mở nhẹ bên hông luôn hiển thị rõ
    const sway = Math.round(Math.sin(mount.pulsePhase * Math.PI * 2) * 0.8);
    leftHandX = leftExtended ? 27 : 30;
    leftHandY = 67 + bodyY + sway;
    rightHandX = rightExtended ? 68 : 65;
    rightHandY = 67 + bodyY - sway;
  }

  if (bailiffPose) {
    bodyY = bailiffPose.dipY;
    headY = bailiffPose.dipY;
    if (bailiffPose.side === 'left') {
      rightHandX = 63;
      rightHandY = 67 - bailiffPose.liftPx + bailiffPose.dipY;
      leftHandX = 33;
      leftHandY = 73 + bailiffPose.dipY;
    } else {
      leftHandX = 32;
      leftHandY = 67 - bailiffPose.liftPx + bailiffPose.dipY;
      rightHandX = 62;
      rightHandY = 73 + bailiffPose.dipY;
    }
  }

  if (config.view === 'back' && mount.active && mount.mountId === 'crystal_flower') {
    // Nhìn từ sau: nhấc nhân vật ngồi cao hơn 4px trên đệm pha lê (tránh lọt thỏm) mà vẫn lộ bàn chân dưới đáy đĩa
    bodyY -= 4;
    headY -= 4;
    leftHandY -= 4;
    rightHandY -= 4;
    leftLegDy += 1;
    rightLegDy += 1;
  }

  return {
    bodyY,
    headY,
    leftLegDy,
    rightLegDy,
    leftHandX,
    leftHandY,
    rightHandX,
    rightHandY,
    leftExtended,
    rightExtended,
    isBlinking,
    cryDrop,
    mount,
  };
}

type CrispWingKind = 'snow' | 'bat';
const wingPixelCache = new Map<string, Array<[number, number, string]>>();

function buildCrispWingPixels(kind: CrispWingKind, frame: number, isBack: boolean): Array<[number, number, string]> {
  const map = new Map<string, string>();
  const cx = 47.5;
  const px = (x: number, y: number, color: string) => {
    map.set(`${Math.round(x)},${Math.round(y)}`, color);
  };
  const ellipse = (ex: number, ey: number, rx: number, ry: number, color: string) => {
    const x0 = Math.floor(ex - rx - 1);
    const x1 = Math.ceil(ex + rx + 1);
    const y0 = Math.floor(ey - ry - 1);
    const y1 = Math.ceil(ey + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - ex) / rx;
        const dy = (y - ey) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, color);
      }
    }
  };

  if (kind === 'snow') {
    const lift = frame === 1 ? -2.5 : 0;
    const spread = frame === 1 ? 0.94 : 1.0;
    const makeFeatherPoints = (
      sx: number,
      sy: number,
      tx: number,
      ty: number,
      w0: number,
      w1: number,
      bowY: number
    ) => {
      const pts: Array<[number, number, number, number]> = [];
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = sx + (tx - sx) * t;
        const y = sy + (ty - sy) * t + Math.sin(t * Math.PI) * bowY;
        const r = w0 + (w1 - w0) * Math.pow(t, 0.85);
        pts.push([x, y, r, t]);
      }
      return pts;
    };

    for (const dir of [-1, 1]) {
      const rootX = cx + dir * 4.5;
      const rootY = 58;
      const primaries: Array<[number, number, number, number, number]> = [
        [35 * spread, -19 + lift * 1.15, 4.4, 1.3, -4.5],
        [32 * spread, -10 + lift * 0.95, 4.6, 1.4, -2.8],
        [27 * spread, -1 + lift * 0.72, 4.5, 1.5, -1.6],
        [21 * spread, 7 + lift * 0.5, 4.2, 1.5, -0.8],
        [15 * spread, 14 + lift * 0.28, 3.8, 1.4, -0.4],
        [9 * spread, 19 + lift * 0.12, 3.3, 1.3, 0.0],
      ];
      const secondaries: Array<[number, number, number, number, number]> = [
        [25 * spread, -12 + lift * 0.8, 4.4, 1.7, -3.2],
        [22 * spread, -4 + lift * 0.62, 4.3, 1.7, -2.0],
        [17 * spread, 3 + lift * 0.42, 4.0, 1.6, -1.0],
        [12 * spread, 9 + lift * 0.22, 3.6, 1.4, -0.4],
      ];
      const coverts: Array<[number, number, number, number, number]> = [
        [16 * spread, -8 + lift * 0.5, 4.5, 2.2, -2.8],
        [13 * spread, -1 + lift * 0.3, 4.2, 2.0, -1.5],
        [9 * spread, 5 + lift * 0.15, 3.8, 1.7, -0.6],
      ];
      const allP = primaries.map(([dx, dy, w0, w1, bow]) =>
        makeFeatherPoints(rootX, rootY, rootX + dir * dx, rootY + dy, w0, w1, bow)
      );
      const allS = secondaries.map(([dx, dy, w0, w1, bow]) =>
        makeFeatherPoints(rootX, rootY, rootX + dir * dx, rootY + dy, w0, w1, bow)
      );
      const allC = coverts.map(([dx, dy, w0, w1, bow]) =>
        makeFeatherPoints(rootX, rootY, rootX + dir * dx, rootY + dy, w0, w1, bow)
      );

      for (const group of [allP, allS, allC]) {
        for (const pts of group) {
          for (const [x, y, r] of pts) {
            ellipse(x, y, r + 1.15, r + 1.15, '#1B4970');
          }
        }
      }
      for (let fi = allP.length - 1; fi >= 0; fi--) {
        const pts = allP[fi];
        for (const [x, y, r, t] of pts) {
          ellipse(x, y + 0.4, r, r, t > 0.7 ? '#7DD3FC' : '#BAE6FD');
        }
        for (const [x, y, r, t] of pts) {
          if (t > 0.32 && t < 0.94) {
            ellipse(x, y + r * 0.52, r * 0.78, Math.max(0.6, r * 0.34), '#38BDF8');
          }
        }
        for (const [x, y, r, t] of pts) {
          ellipse(x, y - 0.55, r * 0.76, Math.max(0.6, r * 0.62), t > 0.85 ? '#F0F9FF' : '#FFFFFF');
        }
      }
      for (let fi = allS.length - 1; fi >= 0; fi--) {
        const pts = allS[fi];
        for (const [x, y, r] of pts) ellipse(x, y + 0.9, r + 0.5, r + 0.4, '#38BDF8');
        for (const [x, y, r] of pts) ellipse(x, y + 0.25, r, r, '#E0F2FE');
        for (const [x, y, r] of pts) {
          ellipse(x, y - 0.55, r * 0.75, Math.max(0.6, r * 0.62), '#FFFFFF');
        }
      }
      for (let fi = allC.length - 1; fi >= 0; fi--) {
        const pts = allC[fi];
        for (const [x, y, r] of pts) ellipse(x, y + 0.8, r + 0.4, r + 0.3, '#7DD3FC');
        for (const [x, y, r] of pts) ellipse(x, y - 0.2, r, r * 0.92, '#FFFFFF');
      }
      const topPts = allP[0];
      for (const [x, y, r, t] of topPts) {
        if (t > 0.08 && t < 0.82) px(x, y - r * 0.55, '#FFFFFF');
      }
      const tipX = topPts[topPts.length - 1][0];
      const tipY = topPts[topPts.length - 1][1];
      if (frame === 0) {
        px(tipX + dir * 2, tipY - 3, '#7DD3FC');
        px(tipX + dir * 2, tipY - 2, '#FFFFFF');
        px(tipX + dir * 2, tipY - 1, '#BAE6FD');
        px(tipX + dir * 1, tipY - 2, '#E0F2FE');
        px(tipX + dir * 3, tipY - 2, '#E0F2FE');
      } else {
        px(tipX + dir * 3, tipY - 1, '#FFFFFF');
        px(tipX + dir * 2, tipY - 1, '#BAE6FD');
      }
    }
    if (isBack) {
      ellipse(cx + 0.5, 57.5, 5.4, 3.8, '#1B4970');
      ellipse(cx + 0.5, 57.5, 4.2, 2.6, '#E0F2FE');
      ellipse(cx + 0.5, 57.0, 2.8, 1.5, '#FFFFFF');
      px(cx + 0.5, 57.5, '#38BDF8');
    }
  } else {
    const lift = frame === 1 ? -2.8 : 0;
    const spread = frame === 1 ? 0.94 : 1.0;
    const distToSeg = (px0: number, py0: number, x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px0 - x1) * dx + (py0 - y1) * dy) / len2));
      return Math.hypot(px0 - (x1 + t * dx), py0 - (y1 + t * dy));
    };
    const scallop = (x1: number, y1: number, cxq: number, cyq: number, x2: number, y2: number) => {
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const it = 1 - t;
        pts.push([it * it * x1 + 2 * it * t * cxq + t * t * x2, it * it * y1 + 2 * it * t * cyq + t * t * y2]);
      }
      return pts;
    };

    for (const dir of [-1, 1]) {
      const sx = cx + dir * 5.5;
      const sy = 59;
      const elbowX = sx + dir * (10 * spread);
      const elbowY = 53 + lift * 0.35;
      const wristX = sx + dir * (20 * spread);
      const wristY = 43 + lift * 0.9;
      const clawX = wristX + dir * 1;
      const clawY = wristY - 5;
      const tips: Array<[number, number]> = [
        [sx + dir * (35 * spread), 45 + lift * 1.15],
        [sx + dir * (30 * spread), 60 + lift * 0.8],
        [sx + dir * (21 * spread), 70 + lift * 0.45],
        [sx + dir * (11 * spread), 73 + lift * 0.2],
      ];
      const bodyAnchor: [number, number] = [sx, 68];

      const poly: Array<[number, number]> = [
        [sx, sy],
        [elbowX, elbowY],
        [wristX, wristY],
        ...scallop(wristX, wristY, wristX + dir * 8.5, 42 + lift, tips[0][0], tips[0][1]).slice(1),
        ...scallop(
          tips[0][0],
          tips[0][1],
          (tips[0][0] + tips[1][0]) * 0.5 - dir * 4.6,
          (tips[0][1] + tips[1][1]) * 0.5 - 2.2,
          tips[1][0],
          tips[1][1]
        ).slice(1),
        ...scallop(
          tips[1][0],
          tips[1][1],
          (tips[1][0] + tips[2][0]) * 0.5 - dir * 3.8,
          (tips[1][1] + tips[2][1]) * 0.5 - 3.6,
          tips[2][0],
          tips[2][1]
        ).slice(1),
        ...scallop(
          tips[2][0],
          tips[2][1],
          (tips[2][0] + tips[3][0]) * 0.5 - dir * 2.2,
          (tips[2][1] + tips[3][1]) * 0.5 - 3.8,
          tips[3][0],
          tips[3][1]
        ).slice(1),
        ...scallop(
          tips[3][0],
          tips[3][1],
          (tips[3][0] + bodyAnchor[0]) * 0.5 - dir * 0.8,
          (tips[3][1] + bodyAnchor[1]) * 0.5 - 3.4,
          bodyAnchor[0],
          bodyAnchor[1]
        ).slice(1),
      ];

      const inPoly = (px0: number, py0: number) => {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const xi = poly[i][0];
          const yi = poly[i][1];
          const xj = poly[j][0];
          const yj = poly[j][1];
          if (yi > py0 !== yj > py0 && px0 < ((xj - xi) * (py0 - yi)) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
      };

      const xMin = Math.floor(Math.min(...poly.map((p) => p[0])) - 2);
      const xMax = Math.ceil(Math.max(...poly.map((p) => p[0])) + 2);
      const yMin = Math.floor(Math.min(...poly.map((p) => p[1])) - 2);
      const yMax = Math.ceil(Math.max(...poly.map((p) => p[1])) + 2);

      for (let y = yMin; y <= yMax; y++) {
        for (let x = xMin; x <= xMax; x++) {
          if (inPoly(x, y)) continue;
          if (inPoly(x - 1, y) || inPoly(x + 1, y) || inPoly(x, y - 1) || inPoly(x, y + 1)) {
            px(x, y, '#140C20');
          }
        }
      }
      for (let y = yMin; y <= yMax; y++) {
        for (let x = xMin; x <= xMax; x++) {
          if (!inPoly(x, y)) continue;
          const dBone = Math.min(
            distToSeg(x, y, wristX, wristY, tips[0][0], tips[0][1]),
            distToSeg(x, y, wristX, wristY, tips[1][0], tips[1][1]),
            distToSeg(x, y, wristX, wristY, tips[2][0], tips[2][1]),
            distToSeg(x, y, wristX, wristY, tips[3][0], tips[3][1])
          );
          const nearEdge = !inPoly(x, y + 1.8) || !inPoly(x + dir * 1.8, y + 0.8) || !inPoly(x - dir * 1.8, y + 0.8);
          const dWrist = Math.hypot(x - wristX, y - wristY);
          let col = '#4C1D95';
          if (nearEdge) col = '#271342';
          else if (dBone < 1.6) col = '#311B54';
          else if (y < wristY + 12 && dWrist < 18) col = '#6D28D9';
          else if (dWrist < 24 && y < 62) col = '#5B21B6';
          if (!nearEdge && (!inPoly(x, y + 2.9) || !inPoly(x + dir * 2.8, y + 1.5))) col = '#7C3AED';
          px(x, y, col);
        }
      }

      const drawBone = (x1: number, y1: number, x2: number, y2: number, r: number, hiCol: string, baseCol: string) => {
        const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2.5));
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const rr = r * (1 - t * 0.45);
          ellipse(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, rr + 0.65, rr + 0.65, '#140C20');
        }
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const bx = x1 + (x2 - x1) * t;
          const byp = y1 + (y2 - y1) * t;
          const rr = r * (1 - t * 0.45);
          ellipse(bx, byp, rr, rr, baseCol);
          px(bx, byp - 0.5, hiCol);
        }
      };
      drawBone(wristX, wristY, tips[3][0], tips[3][1], 0.85, '#6D5499', '#31234A');
      drawBone(wristX, wristY, tips[2][0], tips[2][1], 0.95, '#7B61AA', '#362652');
      drawBone(wristX, wristY, tips[1][0], tips[1][1], 1.05, '#8C70BD', '#3E2A5C');
      drawBone(sx, sy, elbowX, elbowY, 1.7, '#9D83CC', '#4A346E');
      drawBone(elbowX, elbowY, wristX, wristY, 1.6, '#A78BFA', '#4A346E');
      drawBone(wristX, wristY, tips[0][0], tips[0][1], 1.2, '#A78BFA', '#4A346E');
      drawBone(wristX, wristY, clawX, clawY, 0.95, '#E9D5FF', '#6B5294');
      px(clawX, clawY, '#F5F3FF');
    }
    if (isBack) {
      ellipse(cx + 0.5, 59, 4.8, 3.2, '#140C20');
      ellipse(cx + 0.5, 59, 3.6, 2.0, '#4A346E');
      px(cx + 0.5, 58.5, '#C4B5FD');
    }
  }

  const out: Array<[number, number, string]> = [];
  for (const [k, color] of map.entries()) {
    const [xStr, yStr] = k.split(',');
    out.push([Number(xStr), Number(yStr), color]);
  }
  return out;
}

function drawCrispCachedWing(
  b: CrispPixelBuffer,
  kind: CrispWingKind,
  by: number,
  frame: number,
  isBack: boolean
) {
  const key = `${kind}:${frame}:${isBack ? 1 : 0}`;
  let pixels = wingPixelCache.get(key);
  if (!pixels) {
    pixels = buildCrispWingPixels(kind, frame, isBack);
    wingPixelCache.set(key, pixels);
  }
  for (let i = 0; i < pixels.length; i++) {
    const [x, y, color] = pixels[i];
    b.px(x, y + by, color);
  }
}

function drawBackAccessory(
  b: CrispPixelBuffer,
  config: AvatarConfig,
  anim: ReturnType<typeof getBase2Anim>,
  pass: 'behind' | 'frontOfBack',
  tick: number,
  action: CharacterAction
) {
  if (config.backId === 'none') return;
  const by = anim.bodyY;
  const isBack = config.view === 'back';
  const isSit = action === 'sit' || anim.mount.useSeatedMountPose;

  const isScarf =
    config.backId === 'winter_scarf' ||
    config.backId === 'blue_scarf' ||
    config.backId === 'knit_scarf';

  // In front view: capes/wings draw behind body; scarves wrap over shirt/neck in 'frontOfBack'
  // In back view: all back accessories draw over the back torso in 'frontOfBack'
  if (pass === 'behind' && (isBack || isScarf)) return;
  if (pass === 'frontOfBack' && !isBack && !isScarf) return;

  if (config.backId === 'snow_prince_cape') {
    const capeRows = isSit ? 26 : 38;
    const swayPhase = tick / 320;
    for (let row = 0; row < capeRows; row++) {
      const y = 51 + by + row;
      const spread = Math.floor(row / 3.6);
      const flutter = Math.round(Math.sin(swayPhase - row * 0.22) * (row / 20));
      const xL = 33 - spread + flutter;
      const xR = 62 + spread + Math.round(flutter * 0.65);
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row >= capeRows - 1) continue;

      if (row >= capeRows - 4) {
        // Plush snow-ermine trim + gold royal border
        const furCol =
          row === capeRows - 4
            ? '#FACC15'
            : row === capeRows - 3
              ? '#E0F2FE'
              : '#FFFFFF';
        b.rect(xL + 1, y, xR - xL - 1, 1, furCol);
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, isBack ? '#1E3A8A' : '#1E40AF');
        if (isBack) {
          // Smoothly flowing sapphire velvet folds & ice-blue sheen
          b.rect(xL + 2, y, xR - xL - 3, 1, '#1D4ED8');
          const shimmerShift = Math.round(Math.sin(swayPhase * 0.9 - row * 0.16) * 1.4);
          const f1 = 41 + shimmerShift - Math.floor(row / 10);
          const f2 = 47 + Math.round(shimmerShift * 0.5);
          const f3 = 53 + shimmerShift + Math.floor(row / 10);
          b.rect(f1, y, 2, 1, '#2563EB');
          b.rect(f2, y, 2, 1, '#38BDF8');
          b.rect(f3, y, 2, 1, '#2563EB');
          // Subtle frost-gold edge piping
          b.px(xL + 1, y, '#E0F2FE');
          b.px(xR - 1, y, '#E0F2FE');
        } else {
          // Ermine white inner lining visible at outer cape edges
          b.rect(xL + 1, y, 2, 1, '#FFFFFF');
          b.rect(xR - 2, y, 2, 1, '#FFFFFF');
        }
      }
    }
    if (isBack) {
      // Ermine fur mantle collar & golden filigree clasp medallions
      b.fillRoundedRect(34, 49 + by, 28, 7, 3, OUTLINE);
      b.fillRoundedRect(35, 50 + by, 26, 5, 2.5, '#E2E8F0');
      b.fillRoundedRect(36, 50 + by, 24, 4, 2, '#FFFFFF');
      b.rect(40, 54 + by, 16, 1, '#FACC15');
      b.fillCircle(37, 53 + by, 1.8, '#FACC15');
      b.px(37, 53 + by, '#FEF08A');
      b.fillCircle(58, 53 + by, 1.8, '#FACC15');
      b.px(58, 53 + by, '#FEF08A');

      // Subtle floating frost/gold glints along the flowing cape
      const sparkStep = Math.floor(tick / 260) % 4;
      const sx1 = 34 + sparkStep * 4;
      const sy1 = 68 + by + (sparkStep % 2) * 7;
      b.px(sx1, sy1, '#E0F2FE');
      b.px(61 - sparkStep * 3, sy1 + 5, '#FEF08A');
    }
  } else if (config.backId === 'royal_cape') {
    const capeRows = isSit ? 26 : 36;
    const swayPhase = tick / 340;
    for (let row = 0; row < capeRows; row++) {
      const y = 51 + by + row;
      const spread = Math.floor(row / 3.4);
      const flutter = Math.round(Math.sin(swayPhase - row * 0.2) * (row / 26));
      const xL = 33 - spread + flutter;
      const xR = 62 + spread + Math.round(flutter * 0.6);
      b.rect(xL, y, xR - xL + 1, 1, '#2B080A');
      if (row >= capeRows - 1) continue;
      if (row >= capeRows - 5) {
        if (row === capeRows - 5) {
          b.rect(xL + 1, y, xR - xL - 1, 1, '#D97706');
          for (let fx = xL + 2; fx < xR - 1; fx += 3) b.px(fx, y, '#FEF08A');
        } else if (row === capeRows - 4) {
          b.rect(xL + 1, y, xR - xL - 1, 1, '#FACC15');
          b.rect(xL + 2, y, xR - xL - 3, 1, '#FDE047');
          for (let fx = xL + 3; fx < xR - 2; fx += 4) b.px(fx, y, '#B45309');
        } else if (row === capeRows - 3) {
          b.rect(xL + 1, y, xR - xL - 1, 1, '#F8FAFC');
          for (let fx = xL + 4; fx < xR - 2; fx += 6) b.px(fx, y, '#1E293B');
        } else {
          b.rect(xL + 1, y, xR - xL - 1, 1, '#E2E8F0');
          for (let fx = xL + 3; fx < xR - 2; fx += 5) b.px(fx, y, '#FFFFFF');
        }
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, isBack ? '#7F1D1D' : '#881337');
        if (isBack) {
          b.rect(xL + 2, y, xR - xL - 3, 1, '#991B1B');
          const off = Math.floor(row / 9);
          const valleys = [40 - off, 47, 54 + off];
          const crests = [37 - off, 43, 50, 58 + off];
          for (const vx of valleys) {
            b.px(vx + flutter, y, '#450A0A');
            b.px(vx + 1 + flutter, y, '#7F1D1D');
          }
          for (const cx of crests) {
            b.rect(cx + flutter, y, 2, 1, '#DC2626');
            b.px(cx + flutter, y, '#EF4444');
          }
          b.px(xL + 1, y, '#D97706');
          b.px(xR - 1, y, '#D97706');
          if (row % 3 === 0) {
            b.px(xL + 2, y, '#FACC15');
            b.px(xR - 2, y, '#FACC15');
          }
        } else {
          b.rect(xL + 1, y, 2, 1, '#F8FAFC');
          b.px(xL + 3, y, '#FACC15');
          b.rect(xR - 2, y, 2, 1, '#F8FAFC');
          b.px(xR - 3, y, '#FACC15');
        }
      }
    }
    if (isBack) {
      b.fillRoundedRect(34, 49 + by, 28, 7, 3, '#2B080A');
      b.fillRoundedRect(35, 50 + by, 26, 5, 2.5, '#E2E8F0');
      b.fillRoundedRect(36, 50 + by, 24, 3, 2, '#FFFFFF');
      for (let sx = 39; sx <= 56; sx += 5) b.px(sx, 52 + by, '#334155');
      b.rect(38, 54 + by, 20, 1, '#D97706');
      for (let x = 39; x <= 56; x++) {
        const drop = Math.round(Math.sin(((x - 39) / 17) * Math.PI) * 3.0);
        b.px(x, 55 + by + drop, x % 2 === 0 ? '#FACC15' : '#FEF08A');
        b.px(x, 56 + by + drop, '#B45309');
      }
      for (const mx of [37, 58]) {
        b.fillCircle(mx, 54 + by, 2.4, '#2B080A');
        b.fillCircle(mx, 54 + by, 1.7, '#F59E0B');
        b.px(mx, 53 + by, '#FEF08A');
        b.px(mx, 54 + by, '#DC2626');
      }
    }
  } else if (config.backId === 'snow_wings') {
    const frame = Math.floor(tick / 520) % 2;
    drawCrispCachedWing(b, 'snow', by, frame, isBack);
  } else if (config.backId === 'bat_wings') {
    const frame = Math.floor(tick / 520) % 2;
    drawCrispCachedWing(b, 'bat', by, frame, isBack);
  } else if (config.backId === 'academy_backpack') {
    if (!isBack) return;
    // Classic full-size Academy Satchel form in high-contrast Cream Canvas & Burgundy/Caramel Leather
    b.rect(44, 50 + by, 8, 3, OUTLINE);
    b.rect(45, 51 + by, 6, 1, '#D97706');
    // Structured side pouches
    b.fillRoundedRect(35, 59 + by, 5, 11, 2, OUTLINE);
    b.rect(36, 60 + by, 3, 9, '#E5D5BE');
    b.rect(36, 62 + by, 3, 2, '#C7B193');
    b.fillRoundedRect(56, 59 + by, 5, 11, 2, OUTLINE);
    b.rect(57, 60 + by, 3, 9, '#E5D5BE');
    b.rect(57, 62 + by, 3, 2, '#C7B193');
    // Main academy satchel body (warm cream canvas so it pops sharply against dark navy blazer)
    b.fillRoundedRect(37, 52 + by, 22, 22, 4, OUTLINE);
    b.fillRoundedRect(38, 53 + by, 20, 20, 3, '#FAF3E6');
    b.rect(39, 64 + by, 18, 8, '#E7D8C3');
    // Rich burgundy leather top flap + twin stitched caramel straps
    b.fillRoundedRect(38, 53 + by, 20, 10, 3, '#991B1B');
    b.fillRoundedRect(39, 54 + by, 18, 7, 2, '#DC2626');
    b.rect(40, 54 + by, 16, 2, '#EF4444');
    b.rect(41, 56 + by, 2, 16, '#92400E');
    b.rect(53, 56 + by, 2, 16, '#92400E');
    // Brass buckles + gold academy crest clasp
    b.rect(41, 64 + by, 2, 2, '#FACC15');
    b.rect(53, 64 + by, 2, 2, '#FACC15');
    b.fillRoundedRect(46, 61 + by, 4, 4, 1, '#FACC15');
    b.rect(47, 62 + by, 2, 2, '#FEF08A');
    // Bottom leather guard
    b.rect(39, 71 + by, 18, 2, '#78350F');
  } else if (config.backId === 'mini_backpack') {
    if (!isBack) return;
    // Crisp Vintage Stitched Saddle-Leather Backpack (twin brass buckles, compass tag & zip pouch)
    b.rect(44, 50 + by, 8, 3, '#2A1408');
    b.rect(45, 51 + by, 6, 1, '#D97706');
    b.px(46, 51 + by, '#FBBF24');
    // Structured side pockets w/ brass snaps + mini compass charm
    for (const sx of [35, 57]) {
      b.fillRoundedRect(sx, 59 + by, 4, 11, 1.5, '#2A1408');
      b.rect(sx + 1, 60 + by, 2, 9, '#92400E');
      b.rect(sx + 1, 60 + by, 2, 2, '#B45309');
      b.px(sx + 1, 63 + by, '#FACC15');
    }
    b.rect(36, 68 + by, 2, 2, '#FACC15');
    b.px(36, 68 + by, '#FEF08A');
    // Main structured vintage saddle-leather body
    b.fillRoundedRect(37, 52 + by, 22, 22, 4, '#2A1408');
    b.fillRoundedRect(38, 53 + by, 20, 20, 3, '#9A4A12');
    b.rect(39, 54 + by, 18, 18, '#B45309');
    // Rounded flap w/ sunlit sheen & dotted stitch line
    b.fillRoundedRect(38, 53 + by, 20, 10, 3, '#C2610C');
    b.rect(39, 54 + by, 18, 6, '#D97706');
    b.rect(40, 54 + by, 16, 2, '#F59E0B');
    b.rect(41, 55 + by, 8, 1, '#FDE68A');
    b.rect(39, 62 + by, 18, 1, '#5C2607');
    for (let x = 40; x <= 55; x += 2) b.px(x, 61 + by, '#FCD34D');
    // Twin vertical espresso leather buckle straps + gleaming brass buckles
    for (const bx of [41, 53]) {
      b.rect(bx, 54 + by, 2, 13, '#5C2607');
      b.rect(bx, 55 + by, 1, 11, '#78350F');
      b.rect(bx - 1, 62 + by, 4, 3, '#2A1408');
      b.rect(bx, 62 + by, 2, 2, '#FACC15');
      b.px(bx, 62 + by, '#FEF9C3');
    }
    // Stitched lower zippered front pouch & bottom reinforced corner guards
    b.fillRoundedRect(43, 65 + by, 10, 6, 1.5, '#78350F');
    b.rect(44, 66 + by, 8, 4, '#92400E');
    b.rect(44, 66 + by, 8, 1, '#FCD34D');
    b.rect(47, 67 + by, 2, 1, '#FEF08A');
    b.rect(39, 71 + by, 18, 2, '#5C2607');
    b.rect(39, 70 + by, 3, 2, '#78350F');
    b.rect(54, 70 + by, 3, 2, '#78350F');
  } else if (config.backId === 'randoseru_red') {
    if (!isBack) return;
    // Glossy Crimson-Red Japanese School Randoseru w/ stitched flap, side carabiner & silver bottom reflector bar
    b.rect(44, 50 + by, 8, 3, OUTLINE);
    b.rect(45, 51 + by, 6, 1, '#EF4444');
    // Structured side gussets & metallic D-ring hook on right
    b.fillRoundedRect(35, 58 + by, 4, 12, 1.5, OUTLINE);
    b.rect(36, 59 + by, 2, 10, '#991B1B');
    b.fillRoundedRect(57, 58 + by, 4, 12, 1.5, OUTLINE);
    b.rect(58, 59 + by, 2, 10, '#991B1B');
    b.rect(58, 62 + by, 2, 1, '#E2E8F0');
    b.px(59, 63 + by, '#CBD5E1');
    b.px(59, 64 + by, '#94A3B8');
    // Full structured rigid leather body & long rounded flap
    b.fillRoundedRect(37, 52 + by, 22, 22, 4, OUTLINE);
    b.fillRoundedRect(38, 53 + by, 20, 20, 3, '#B91C1C');
    b.fillRoundedRect(39, 53 + by, 18, 19, 2.5, '#DC2626');
    // Top curved leather shine + rectangular stitch frame
    b.rect(40, 54 + by, 16, 3, '#EF4444');
    b.rect(41, 55 + by, 10, 1, '#F87171');
    b.rect(40, 58 + by, 1, 10, '#991B1B');
    b.rect(55, 58 + by, 1, 10, '#991B1B');
    b.rect(40, 67 + by, 16, 1, '#991B1B');
    // Horizontal silver reflector bar & twin rivets near bottom
    b.rect(42, 69 + by, 12, 3, '#7F1D1D');
    b.rect(43, 69 + by, 10, 2, '#E2E8F0');
    b.rect(44, 69 + by, 8, 1, '#FFFFFF');
    b.px(43, 70 + by, '#64748B');
    b.px(52, 70 + by, '#64748B');
  } else if (config.backId === 'office_brief_pack') {
    if (!isBack) return;
    // Sleek Matte-Black & Charcoal Structured Office Backpack
    b.rect(44, 50 + by, 8, 3, OUTLINE);
    b.rect(45, 51 + by, 6, 1, '#475569');
    // Side compartments + brushed steel travel bottle on left
    b.fillRoundedRect(35, 59 + by, 4, 11, 1.5, OUTLINE);
    b.rect(36, 60 + by, 2, 9, '#1E293B');
    b.rect(36, 58 + by, 2, 4, '#CBD5E1');
    b.px(36, 58 + by, '#FFFFFF');
    b.fillRoundedRect(57, 59 + by, 4, 11, 1.5, OUTLINE);
    b.rect(58, 60 + by, 2, 9, '#1E293B');
    // Main structured charcoal-black body
    b.fillRoundedRect(37, 52 + by, 22, 22, 4, OUTLINE);
    b.fillRoundedRect(38, 53 + by, 20, 20, 3, '#1E293B');
    b.fillRoundedRect(39, 54 + by, 18, 7, 2, '#334155');
    b.rect(40, 54 + by, 16, 2, '#475569');
    // Brushed silver nameplate & top zip trim
    b.rect(45, 56 + by, 6, 2, '#CBD5E1');
    b.rect(46, 56 + by, 4, 1, '#F8FAFC');
    b.rect(39, 61 + by, 18, 1, '#94A3B8');
    // Front laptop accessory pocket
    b.fillRoundedRect(40, 63 + by, 16, 8, 2, '#0F172A');
    b.rect(41, 64 + by, 14, 1, '#64748B');
    b.rect(47, 65 + by, 2, 1, '#E2E8F0');
  } else if (config.backId === 'pastel_campus_pack') {
    if (!isBack) return;
    // Crisp Two-Tone Cream & Mint-Teal Campus School Backpack
    b.rect(44, 50 + by, 8, 3, OUTLINE);
    b.rect(45, 51 + by, 6, 1, '#14B8A6');
    // Side pockets + pastel water bottle
    b.fillRoundedRect(35, 59 + by, 4, 11, 1.5, OUTLINE);
    b.rect(36, 60 + by, 2, 9, '#0F766E');
    b.rect(36, 58 + by, 2, 4, '#7DD3FC');
    b.px(36, 58 + by, '#E0F2FE');
    b.fillRoundedRect(57, 59 + by, 4, 11, 1.5, OUTLINE);
    b.rect(58, 60 + by, 2, 9, '#0F766E');
    // Main crisp cream canvas body w/ teal lower base
    b.fillRoundedRect(37, 52 + by, 22, 22, 4, OUTLINE);
    b.fillRoundedRect(38, 53 + by, 20, 20, 3, '#F8F4EA');
    b.rect(39, 54 + by, 18, 3, '#FFFFFF');
    b.rect(38, 66 + by, 20, 6, '#0D9488');
    b.rect(39, 71 + by, 18, 2, '#115E59');
    // Teal zippered front pouch + varsity star pin
    b.fillRoundedRect(41, 61 + by, 14, 8, 2, '#14B8A6');
    b.rect(42, 62 + by, 12, 1, '#FEF9C3');
    b.rect(47, 63 + by, 2, 1, '#FACC15');
    b.rect(49, 56 + by, 3, 3, '#FACC15');
    b.px(50, 57 + by, '#FEF08A');
  } else if (isScarf) {
    // Crisp Pixel Full HD Winter Scarves: properly oriented front wrap/chest drape (front) & neck wrap/back tail (back)
    const SCARF_PAL: Record<string, string> =
      config.backId === 'blue_scarf'
        ? {
            o: '#172554', // deep midnight-navy outline
            a: '#93C5FD', // frosty ice highlight
            b: '#38BDF8', // vibrant sky blue knit
            c: '#0284C7', // rich cerulean body
            d: '#1D4ED8', // deep cobalt fold shadow
            s: '#FFFFFF', // crisp snowy stripe/fringe
            t: '#E0F2FE', // soft frost stripe
          }
        : config.backId === 'knit_scarf'
          ? {
              o: '#451A03', // warm cocoa-wool outline
              a: '#FFFBEB', // soft cream highlight
              b: '#FEF3C7', // chunky oatmeal yarn
              c: '#FDE68A', // warm butter-cream knit
              d: '#D97706', // cozy caramel cable shadow
              s: '#FFFFFF', // fluffy wool highlight/tassels
              t: '#F59E0B', // honey-amber knit accent
            }
          : {
              // winter_scarf: Crimson & Tartan Pixel HD Scarf
              o: '#450A0A', // deep burgundy outline
              a: '#FCA5A5', // warm coral highlight
              b: '#EF4444', // vibrant crimson wool
              c: '#DC2626', // rich berry red body
              d: '#991B1B', // deep velvet fold shadow
              s: '#FEF9C3', // warm cream tartan/fringe
              t: '#FACC15', // subtle gold tartan stitch
            };

    if (!isBack) {
      // FRONT VIEW: Cozy folded neck collar (y=48..54) + knotted front wrap + layered pleated chest tail w/ swaying fringe
      const frontRows = [
        '...oooooooooooooooooo...',
        '..obbaaacccccbbccddbbdo.',
        '.obbbccsscccstttccbbbddo',
        '.occcbbbbcccccddddcccddo',
        '..ooodddddbccccccddddoo.',
        '.....ooobbbaacccddoo....',
        '.......obbbccsttbdo.....',
        '.......obbbccccccdo.....',
        '.......occcssccccdo.....',
        '.......occcttscccdo.....',
        '.......occcccddddoo.....',
        '.......oddbccccccdo.....',
        '.......odbbccssssdo.....',
        '.......odccbcddddo......',
        '.......odddo.odddo......',
        '.......osos..ososo......',
        '.......o.so..o.s.o......',
      ];
      b.bitmap(36, 48 + by, frontRows, SCARF_PAL);
    } else {
      // BACK VIEW: Cleanly wrapped back-of-neck loop + draped shoulder tail w/ wool fringe
      const backRows = [
        '...oooooooooooooooooo...',
        '..obbaaacccccbbbcccbbdo.',
        '.obbbccsscccstttccbbbddo',
        '.occcbbbbcccccddddcccddo',
        '..oooddddbbbbbccdddddoo.',
        '.....ooobcccaaccddoo....',
        '.......obccsscccdo......',
        '.......obccttcccdo......',
        '.......occcccdddo.......',
        '.......odddssssdo.......',
        '.......odddccccdo.......',
        '........oosoooso........',
        '........o.so.o.o........',
      ];
      b.bitmap(36, 48 + by, backRows, SCARF_PAL);
    }
  } else if (config.backId === 'spider_legs' || config.backId === 'spider_legs_white') {
    // Rich Metallic Iron-Spider 4 Mechanical Articulated Legs (2 UP, 2 DOWN; Gold for Male, Pearl White for Female)
    const cx = 47.5;
    const isMoving = tick > 0;
    const phase = (tick / 960) * Math.PI * 2;
    const isWhite = config.backId === 'spider_legs_white';

    const cShadowDark = isWhite ? '#475569' : '#B45309';
    const cShadowBase = isWhite ? '#64748B' : '#C2410C';
    const cBodyTip = isWhite ? '#FFFFFF' : '#FACC15';
    const cBodyMid = isWhite ? '#E2E8F0' : '#F59E0B';
    const cSpecTip = isWhite ? '#FFFFFF' : '#FEF9C3';
    const cSpecMid = isWhite ? '#F8FAFC' : '#FEF08A';
    const cJointMid = isWhite ? '#94A3B8' : '#EA580C';
    const cJointCore = isWhite ? '#F8FAFC' : '#FACC15';
    const cJointGleam = isWhite ? '#FFFFFF' : '#FEF9C3';

    const drawLegSeg = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      r0: number,
      r1: number
    ) => {
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(4, Math.ceil(dist * 2.2));
      // Pass 1: crisp dark #1B120E outline
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = x0 + (x1 - x0) * t;
        const py = y0 + (y1 - y0) * t;
        const rad = r0 + (r1 - r0) * t;
        b.fillCircle(px, py, rad + 0.9, OUTLINE);
      }
      // Pass 2: rich metallic shadow base
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = x0 + (x1 - x0) * t;
        const py = y0 + (y1 - y0) * t;
        const rad = r0 + (r1 - r0) * t;
        b.fillCircle(px, py, rad, t > 0.72 ? cShadowDark : cShadowBase);
      }
      // Pass 3: luminous armor core
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = x0 + (x1 - x0) * t;
        const py = y0 + (y1 - y0) * t - 0.25;
        const rad = Math.max(0.45, (r0 + (r1 - r0) * t) * 0.72);
        b.fillCircle(px, py, rad, t > 0.68 ? cBodyTip : cBodyMid);
      }
      // Pass 4: sharp Pixel-HD specular edge highlight
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = Math.round(x0 + (x1 - x0) * t);
        const py = Math.round(y0 + (y1 - y0) * t - 0.55);
        b.px(px, py, t > 0.6 ? cSpecTip : cSpecMid);
      }
    };

    const drawJoint = (jx: number, jy: number, rad: number) => {
      b.fillCircle(jx, jy, rad + 0.85, OUTLINE);
      b.fillCircle(jx, jy, rad, cJointMid);
      b.fillCircle(jx, jy, Math.max(0.6, rad * 0.65), cJointCore);
      b.px(Math.round(jx), Math.round(jy - 0.5), cJointGleam);
    };

    const legConfigs = [
      // 2 UPPER LEGS: sweep up & high above shoulders/head (2 UP)
      {
        dir: -1,
        rootY: 52 + by,
        elbowX: cx - 23,
        elbowY: 19 + by,
        foreX: cx - 29,
        foreY: 4 + by,
        tipX: cx - 21,
        tipY: -9 + by,
        phaseOff: 0.0,
        amp: 2.1,
      },
      {
        dir: 1,
        rootY: 52 + by,
        elbowX: cx + 23,
        elbowY: 19 + by,
        foreX: cx + 29,
        foreY: 4 + by,
        tipX: cx + 21,
        tipY: -9 + by,
        phaseOff: 1.45,
        amp: 2.1,
      },
      // 2 LOWER LEGS: sweep out & angle boldly downward (2 DOWN)
      {
        dir: -1,
        rootY: 57 + by,
        elbowX: cx - 24,
        elbowY: 41 + by,
        foreX: cx - 32,
        foreY: 64 + by,
        tipX: cx - 24,
        tipY: 88 + by,
        phaseOff: 2.55,
        amp: 2.2,
      },
      {
        dir: 1,
        rootY: 57 + by,
        elbowX: cx + 24,
        elbowY: 41 + by,
        foreX: cx + 32,
        foreY: 64 + by,
        tipX: cx + 24,
        tipY: 88 + by,
        phaseOff: 0.8,
        amp: 2.2,
      },
    ];

    for (let i = 0; i < legConfigs.length; i++) {
      const leg = legConfigs[i];
      const s1 = isMoving ? Math.sin(phase + leg.phaseOff) : 0;
      const c1 = isMoving ? Math.cos(phase + leg.phaseOff * 1.15) : 0;
      const s2 = isMoving ? Math.sin(phase + leg.phaseOff + 1.1) : 0;

      const rx = cx + leg.dir * 4.2;
      const ry = leg.rootY;
      const ex = leg.elbowX + s1 * leg.amp * 0.8 * leg.dir;
      const ey = leg.elbowY + c1 * leg.amp * 0.9;
      const fx = leg.foreX + s2 * leg.amp * leg.dir;
      const fy = leg.foreY + s1 * (leg.amp * 0.75);
      const tx = leg.tipX + c1 * (leg.amp * 1.1) * leg.dir;
      const ty = leg.tipY + s2 * (leg.amp * 0.85);

      // Rich fuller metallic tubular segments (Round 1 look) tapering to sharp tip
      drawLegSeg(rx, ry, ex, ey, 1.45, 1.3);
      drawLegSeg(ex, ey, fx, fy, 1.25, 1.0);
      drawLegSeg(fx, fy, tx, ty, 1.0, 0.42);

      // Mechanical joints at elbow & forearm bend
      drawJoint(ex, ey, 1.65);
      drawJoint(fx, fy, 1.35);
      // Glowing blade tip
      b.px(Math.round(tx), Math.round(ty), cSpecTip);
    }

    if (isBack) {
      // Compact 10x8 Iron-Spider dorsal carapace mount matching gold or pearl-white legs
      const MOUNT_PAL: Record<string, string> = isWhite
        ? {
            O: OUTLINE,
            R: '#B91C1C',
            K: '#1E293B',
            G: '#94A3B8',
            Y: '#E2E8F0',
            L: '#FFFFFF',
          }
        : {
            O: OUTLINE,
            R: '#B91C1C',
            K: '#0F172A',
            G: '#F59E0B',
            Y: '#FACC15',
            L: '#FEF08A',
          };
      const mountRows = [
        '..OOOOOO..',
        '.OGKKKKGO.',
        'OGKRRRRKGO',
        'OYKRLYLRKO',
        'OYKRYYYRKO',
        'OGKRRRRKGO',
        '.OGKKKKGO.',
        '..OOOOOO..',
      ];
      b.bitmap(43, 52 + by, mountRows, MOUNT_PAL);
    }
  }
}

function drawOrientedSprite(
  b: CrispPixelBuffer,
  anchorX: number,
  anchorY: number,
  rows: string[],
  palette: Record<string, string | undefined>,
  dir: number,
  gripCol: number,
  gripRow: number
) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const py = anchorY + (r - gripRow);
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (!col) continue;
      // du > 0 pushes outward (away from body) in both left (dir=-1) and right (dir=+1) hands
      const du = gripCol - c;
      const px = anchorX + dir * du;
      b.px(px, py, col);
    }
  }
}

function drawHandItem(
  b: CrispPixelBuffer,
  config: AvatarConfig,
  hx: number,
  hy: number,
  isLeftSide: boolean,
  action: CharacterAction = 'idle',
  tick = 0
) {
  if (config.handId === 'none') return;
  const dir = isLeftSide ? -1 : 1;

  if (config.handId === 'star_wand') {
    // Crisp Pixel HD Celestial Star Wand: tilted pearl-gold spiral shaft, tilted pink bow, & larger tilted 5-point golden star
    const sx0 = hx - dir * 3;
    const sy0 = hy + 3;
    const sx1 = hx + dir * 16;
    const sy1 = hy - 16;

    // 1) Crisp diagonal pearl-gold spiral shaft
    b.fillCapsule(sx0, sy0, sx1, sy1, 1.85, '#3B1D0A');
    b.fillCapsule(sx0, sy0, sx1, sy1, 0.9, '#F59E0B');
    const shaftSteps = 18;
    for (let i = 0; i <= shaftSteps; i++) {
      const t = i / shaftSteps;
      const sx = Math.round(sx0 + (sx1 - sx0) * t);
      const sy = Math.round(sy0 + (sy1 - sy0) * t);
      if (i === 0) {
        b.fillCircle(sx, sy, 1.7, '#3B1D0A');
        b.px(sx, sy, '#FACC15');
      } else {
        const col = i % 3 === 0 ? '#92400E' : i % 3 === 1 ? '#FEF9C3' : '#FACC15';
        b.px(sx, sy, col);
      }
    }

    // 2) Tilted rose-pink satin bow at the neck of the wand
    const bowCx = hx + dir * 15;
    const bowCy = hy - 15;
    // Dangling tails aligned slightly downward-inward
    b.fillCapsule(bowCx, bowCy + 1, bowCx - dir * 3, bowCy + 5, 1.15, '#581C47');
    b.fillCapsule(bowCx, bowCy + 1, bowCx + dir * 2, bowCy + 5, 1.15, '#581C47');
    b.fillCapsule(bowCx, bowCy + 1, bowCx - dir * 3, bowCy + 4.5, 0.55, '#F472B6');
    b.fillCapsule(bowCx, bowCy + 1, bowCx + dir * 2, bowCy + 4.5, 0.55, '#DB2777');
    // Perpendicular tilted bow wings (axis rotated ~39 deg matching shaft tilt)
    const wingAxisX = 0.72;
    const wingAxisY = dir * 0.69;
    b.fillCapsule(
      bowCx - wingAxisX * 4,
      bowCy - wingAxisY * 4,
      bowCx + wingAxisX * 4,
      bowCy + wingAxisY * 4,
      2.1,
      '#581C47'
    );
    b.fillCircle(bowCx - wingAxisX * 2.7, bowCy - wingAxisY * 2.7, 1.35, '#F472B6');
    b.fillCircle(bowCx + wingAxisX * 2.7, bowCy + wingAxisY * 2.7, 1.35, '#F472B6');
    b.px(Math.round(bowCx - wingAxisX * 3), Math.round(bowCy - wingAxisY * 3), '#FBCFE8');
    b.px(Math.round(bowCx + wingAxisX * 3), Math.round(bowCy + wingAxisY * 3), '#FBCFE8');
    b.fillCircle(bowCx, bowCy, 1.4, '#DB2777');
    b.px(bowCx, bowCy, '#FCE7F3');

    // 3) Large Plump Tilted Pixel HD 5-Point Golden Star (~23px diameter, angled along wand shaft!)
    const starCx = hx + dir * 23.5;
    const starCy = hy - 23.5;
    const rot = dir * 0.68; // ~-39 deg in front-left view so top arm leans cleanly left with wand shaft
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    const outerR = 11.4;
    const innerR = 5.7;
    const sector = (2 * Math.PI) / 5;
    const halfSector = sector / 2;
    const tipB_x = innerR * Math.sin(halfSector);
    const tipB_y = innerR * Math.cos(halfSector);
    const edgeEx = tipB_x;
    const edgeEy = tipB_y - outerR;
    const edgeLen2 = edgeEx * edgeEx + edgeEy * edgeEy;

    const minX = Math.floor(starCx - 13);
    const maxX = Math.ceil(starCx + 13);
    const minY = Math.floor(starCy - 13);
    const maxY = Math.ceil(starCy + 13);

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const dx = px - starCx;
        const dy = py - starCy;
        const lx = dx * cosR + dy * sinR;
        const ly = -dx * sinR + dy * cosR;
        const r = Math.hypot(lx, ly);
        const phi = Math.atan2(lx, -ly);
        let a = ((phi % sector) + sector) % sector;
        if (a > halfSector) a = sector - a;

        const qx = r * Math.sin(a);
        const qy = r * Math.cos(a);
        const cross = edgeEx * (qy - outerR) - edgeEy * qx;
        const t = Math.max(0, Math.min(1, (qx * edgeEx + (qy - outerR) * edgeEy) / edgeLen2));
        const projX = t * edgeEx;
        const projY = outerR + t * edgeEy;
        const distEdge = Math.hypot(qx - projX, qy - projY);
        const sdf = cross <= 0 ? -distEdge : distEdge;

        if (sdf > 1.15) continue;

        if (sdf > -0.15) {
          b.px(px, py, '#6B2D0B');
        } else if (sdf > -1.3) {
          b.px(px, py, dx + dy > 2.5 ? '#D97706' : '#F59E0B');
        } else if (dx + dy < -2.2) {
          b.px(px, py, '#FEF08A');
        } else if (dx + dy > 4.2) {
          b.px(px, py, '#F59E0B');
        } else {
          b.px(px, py, '#FACC15');
        }
      }
    }

    // Star upper glossy highlight & ruby heart gem
    b.px(Math.round(starCx + dir * 2), Math.round(starCy - 4), '#FFFFFF');
    b.px(Math.round(starCx + dir * 3), Math.round(starCy - 3), '#FFFFFF');
    b.px(Math.round(starCx + dir * 1), Math.round(starCy - 4), '#FEF9C3');
    // Crisp ruby center gem
    const gcx = Math.round(starCx);
    const gcy = Math.round(starCy);
    b.rect(gcx - 1, gcy - 1, 3, 3, '#9F1239');
    b.px(gcx, gcy, '#F43F5E');
    b.px(gcx - 1, gcy, '#FB7185');
    b.px(gcx, gcy - 1, '#FFFFFF');

    // Subtle crisp sparkle accents
    if (Math.floor(tick / 320) % 2 === 0) {
      b.px(Math.round(starCx + dir * 11), Math.round(starCy - 9), '#FEF08A');
      b.px(Math.round(starCx - dir * 10), Math.round(starCy - 10), '#FFFFFF');
    } else {
      b.px(Math.round(starCx + dir * 12), Math.round(starCy + 6), '#FEF08A');
      b.px(Math.round(starCx - dir * 11), Math.round(starCy - 8), '#FFFFFF');
    }
  } else if (config.handId === 'wooden_sword') {
    // Sleek Pixel HD Katana/Practice Sword: razor-slim pale ivory-gold tapered blade (~17 deg outward-downward), ornate brass tsuba & wrapped hilt
    const tx = dir * 0.955;
    const ty = 0.296;
    const nx = dir * 0.296;
    const ny = -0.955; // upward perpendicular normal from blade spine

    const minX = Math.round(Math.min(hx - 10, hx + dir * 34)) - 2;
    const maxX = Math.round(Math.max(hx + 10, hx + dir * 34)) + 2;
    const minY = Math.round(hy - 8);
    const maxY = Math.round(hy + 16);

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const dx = px - hx;
        const dy = py - hy;
        // u along sword axis from behind wrist (-9) to sharp tip (+31), v upward from centerline
        const u = dx * tx + dy * ty;
        const v = dx * nx + dy * ny;

        // 1) Ornate brass Tsuba crossguard (u in [2.6, 4.7], v in [-4.5, 4.5])
        if (u >= 2.2 && u <= 5.1 && Math.abs(v) <= 4.7) {
          const isBorder = u < 3.0 || u > 4.3 || Math.abs(v) > 3.7;
          if (isBorder) {
            b.px(px, py, '#1E1612');
          } else if (Math.abs(v) < 0.7) {
            b.px(px, py, '#10B981'); // emerald inlay center
          } else if (v > 0.7) {
            b.px(px, py, '#FEF08A');
          } else {
            b.px(px, py, '#F59E0B');
          }
          continue;
        }

        // 2) Wrapped hilt & gold kashira pommel (u in [-9.2, 2.5])
        if (u >= -9.5 && u <= 2.5 && Math.abs(v) <= 2.25) {
          if (u < -8.3 || Math.abs(v) > 1.25) {
            b.px(px, py, '#1E1612');
          } else if (u < -6.8) {
            b.px(px, py, v > 0 ? '#FDE047' : '#D97706'); // gold pommel cap
          } else {
            const stripe = Math.floor(u + 12) % 2 === 0;
            b.px(px, py, stripe ? '#DC2626' : '#292524'); // crimson & charcoal diamond wrap
          }
          continue;
        }

        // 3) Sleek tapering sharp blade (u in [4.7, 31.2])
        if (u >= 4.7 && u <= 31.4) {
          const taper = u > 24.5 ? Math.max(0.25, (31.4 - u) / 6.9) : 1;
          const halfW = 1.48 * taper;
          if (Math.abs(v) > halfW + 1.05 || u > 30.8) {
            if (Math.abs(v) <= halfW + 1.05 && u <= 31.4) {
              b.px(px, py, '#1E1B18');
            }
            continue;
          }
          if (Math.abs(v) > halfW) {
            b.px(px, py, '#1E1B18');
          } else if (u > 28.5 || v > 0.35) {
            // Crisp bright sunlit ivory-cream cutting edge (matching Pixel HD katana shine)
            b.px(px, py, u > 29.0 || v > 0.85 ? '#FFFBEB' : '#FEF3C7');
          } else if (v > -0.45) {
            b.px(px, py, '#FDE68A'); // polished pale honey-gold fuller
          } else {
            b.px(px, py, '#D97706'); // sleek warm oak spine
          }
        }
      }
    }
  } else if (config.handId === 'lantern') {
    // Pixel HD Generous Festival Lantern on dead-straight lacquered carrying rod
    const rodStartX = hx - dir * 4;
    const rodStartY = hy + 4;
    const rodTipX = hx + dir * 23;
    const rodTipY = hy - 22;

    // 1) Straight crimson-lacquered carrying rod with crisp outline
    b.fillCapsule(rodStartX, rodStartY, rodTipX, rodTipY, 1.9, OUTLINE);
    b.fillCapsule(rodStartX, rodStartY, rodTipX, rodTipY, 0.9, '#DC2626');
    b.fillCapsule(rodStartX + dir * 2, rodStartY - 2, rodTipX - dir * 1, rodTipY + 1, 0.4, '#FCA5A5');

    // Gold rod ferrule cap
    b.fillCircle(rodTipX, rodTipY, 1.8, OUTLINE);
    b.px(rodTipX, rodTipY, '#FACC15');

    // 2) Hanging cord dropping cleanly from near rod tip
    const hangX = hx + dir * 21;
    const cordTopY = hy - 19;
    for (let cy = cordTopY; cy <= cordTopY + 5; cy++) {
      b.px(hangX, cy, '#78350F');
    }

    // 3) Large Plump Glowing Pixel HD Festival Lantern
    const LANTERN_PAL: Record<string, string> = {
      o: '#2A120A', // deep outline
      g: '#B45309', // gold trim shade
      a: '#F59E0B', // gold cap
      c: '#FACC15', // bright gold highlight
      r: '#991B1B', // deep lantern crimson
      v: '#DC2626', // lantern mid red
      f: '#F97316', // warm glowing orange
      y: '#FDE047', // radiant amber paper glow
      w: '#FEF9C3', // bright sunlit lantern core
      '*': '#FFFFFF', // crisp inner sparkle
      p: '#FCA5A5', // silk tassel accent
    };
    const lanternRows = [
      '.....oogaaagoo.....',
      '....ogccaaaccgo....',
      '..oorrvfffffvrroo..',
      '.orrvfywwwwwyfvrro.',
      'orvfyyww***wwyyfvro',
      'orvfyyww*w*wwyyfvro',
      'orvfyyywwwwwyyyfvro',
      'orvffyyyyyyyyyffvro',
      '.orvvfffffffffvvvo.',
      '..oorrvvvvvvvvrroo.',
      '....oogaaacaaaoo...',
      '......oagggao......',
      '.......orpro.......',
      '.......ovpvo.......',
      '.......orpro.......',
      '........o.o........',
    ];
    drawOrientedSprite(b, hangX, cordTopY + 5, lanternRows, LANTERN_PAL, dir, 9, 0);

    // Subtle crisp Pixel HD warm light sparkles around lantern
    const lanternCy = cordTopY + 11;
    if (Math.floor(tick / 340) % 2 === 0) {
      b.px(hangX + dir * 11, lanternCy - 2, '#FEF08A');
      b.px(hangX - dir * 11, lanternCy + 3, '#FEF08A');
    } else {
      b.px(hangX + dir * 10, lanternCy + 4, '#FEF08A');
      b.px(hangX - dir * 10, lanternCy - 3, '#FEF08A');
    }
  } else if (config.handId === 'milk_tea') {
    // True Pixel HD Boba Milk Tea Cup (no front-view hand overlay covering the pearls!)
    const BOBA_PAL: Record<string, string> = {
      o: '#26140D', // deep espresso ink outline
      s: '#18181B', // wide dark boba straw
      k: '#A1A1AA', // straw highlight
      w: '#FFFFFF', // crisp dome & cup shine
      g: '#E0F2FE', // translucent ice dome lid
      l: '#BAE6FD', // dome rim shade
      r: '#F1F5F9', // lid collar rim
      f: '#FFFBEB', // whipped cheese foam crown
      q: '#FEF3C7', // cheese foam shadow drip
      m: '#F5D0A9', // creamy milk tea highlight
      t: '#E2AC76', // classic milk tea mid
      a: '#C68642', // warm milk tea shade
      c: '#92400E', // brown-sugar tiger caramel swirl
      d: '#5C280B', // deep brown-sugar syrup
      b: '#140905', // dark glossy tapioca boba pearls
    };
    const rows = [
      '....ooo..........',
      '...oskso.........',
      '....oskso........',
      '.....oskso.......',
      '...ooosksooo.....',
      '..oggosksoogo....',
      '.owwgosssooglo...',
      '.owgggggggggglo..',
      'oooooooooooooooo.',
      '.orrrrrrrrrrrro..',
      '.owfffffffffqro..',
      '.owffqqfffqqffo..',
      '..ocmmmmmmmmmco..',
      '..owmcmmttmmcco..',
      '..owmtccmmttcao..',
      '..owmmttcmmccao..',
      '..owmbbmtcbbmao..',
      '...owbwbdbbwbbo..',
      '...owbbbdwbbbbo..',
      '...odbbwbbbbdbo..',
      '....oddddddddo...',
      '....oooooooooo...',
    ];
    // Centered crisply beside/over hand position without blocking the cup or torso
    drawOrientedSprite(b, hx + dir * 2, hy - 8, rows, BOBA_PAL, dir, 7, 15);
  } else if (config.handId === 'ice_bouquet') {
    // Lush Pixel Full HD Snow-Rose Bouquet: crisp sapphire petal creases, vivid golden centers, emerald-mint foliage & structured 3D wrap
    const BOUQUET_PAL: Record<string, string> = {
      o: '#0F172A', // deep midnight ink outline
      u: '#1D4ED8', // deep sapphire petal separator (sharp flower definition!)
      v: '#3B82F6', // cerulean petal fold shade
      b: '#93C5FD', // glacial blue shadow petal
      i: '#E0F2FE', // frosted ice petal
      w: '#FFFFFF', // snow-white highlight petal
      y: '#FACC15', // golden blossom heart
      a: '#D97706', // amber stamen center
      f: '#064E3B', // deep emerald leaf outline
      t: '#0F766E', // rich teal leaf body
      m: '#2DD4BF', // frosted mint leaf highlight
      s: '#64748B', // silver-slate wrap shadow
      l: '#CBD5E1', // pearl-silver origami wrap
      r: '#1E40AF', // royal sapphire ribbon
      p: '#60A5FA', // ribbon bright sheen
      c: '#BAE6FD', // sparkling ice crystal dust
    };
    const rows = [
      '...........ooooooooo...........',
      '..........owwwuwwiiwo..........',
      '.....ooooowiuwbybwiuwooooo.....',
      '....owwwuwiwbyaaybwwiuwwwwo....',
      '...owiuwbiwwuuyyuuwibwubuiwo...',
      '..owwbyabwiuwbuubwiwwiyabywwo..',
      '..owiuyyuiwoofttfoowiuyyuiwbo..',
      '.oowwbuubwiofmtmmfoowwbuubwioo.',
      'owwwuoooooofmtfftmfoooooouwwwwo',
      'owiwiowwwuwwiwfmmfwiwwuwwiwiwbo',
      'owbybowiuwbiuwuyyuuwibwuiwbybwo',
      'ooyyuoowwbuwbyaaybwwubwwoouyyoo',
      '.ooboowiuwbywuyyuuwbybwiuwoboo.',
      '.oftfowwbuwiuwbuubwiuwubwwoftfo',
      '.omtfowwiuwwiuuuuuuiwwuiwwofmto',
      '..ofmoooowwbuwwiiwwubwwoooofmo.',
      '...ooowwuowwiuwbbwuiwwoowwooo..',
      '....owiuwwowwbuuuubwwoowiuwo...',
      '....owbbyooolllllllloooybbwo...',
      '.....oooo.olwwwllwwlso.oooo....',
      '.....oftfo.olllssllso.oftfo....',
      '......ofmo.olllssllso.omfo.....',
      '.......oo...olrrrrlo...oo......',
      '...........orppprppro..........',
      '..........orprprprprro.........',
      '..........oorrlsslrroo.........',
      '...........orooollsoro.........',
      '...........oo..olssso..........',
      '...............olssso..........',
      '...............olssso..........',
      '................olsso..........',
      '................olso...........',
      '.................oo............',
    ];
    drawOrientedSprite(b, hx + dir * 2, hy + 1, rows, BOUQUET_PAL, dir, 15, 24);

    // Subtle crisp ice-crystal glints around bouquet
    if (Math.floor(tick / 350) % 2 === 0) {
      b.px(hx + dir * 18, hy - 22, BOUQUET_PAL.c);
      b.px(hx - dir * 11, hy - 14, BOUQUET_PAL.w);
    } else {
      b.px(hx + dir * 19, hy - 11, BOUQUET_PAL.w);
      b.px(hx - dir * 12, hy - 21, BOUQUET_PAL.c);
    }
  } else if (config.handId === 'star_balloons') {
    // New Handheld: Star & Pastel Balloon Cluster floating on curved string from character's right hand (NO numbers on star)
    const floatBob = action === 'idle' || action === 'sit' ? Math.round(Math.sin(tick / 420) * 0.8) : 0;
    const p0x = hx;
    const p0y = hy;
    const p2x = hx + dir * 35;
    const p2y = hy - 34 + floatBob;
    const p1x = hx + dir * 26;
    const p1y = hy - 2;

    // 1) Thin crisp curved dark-brown string trailing up & away from torso
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      const sx = omt * omt * p0x + 2 * omt * t * p1x + t * t * p2x;
      const sy = omt * omt * p0y + 2 * omt * t * p1y + t * t * p2y;
      b.px(sx, sy, '#3B2314');
    }

    // 2) Surrounding pastel balloons behind the star (mint top, sky-blue outer, pink inner-low)
    const mintX = p2x + dir * 2;
    const mintY = p2y - 25;
    b.fillCircle(mintX, mintY, 6.2, '#15803D');
    b.fillCircle(mintX, mintY, 5.1, '#4ADE80');
    b.fillCircle(mintX + dir * 0.8, mintY - 0.8, 4.0, '#86EFAC');
    b.px(mintX + dir * 2, mintY - 2, '#FFFFFF');

    const blueX = p2x + dir * 10;
    const blueY = p2y - 18;
    b.fillCircle(blueX, blueY, 6.5, '#0369A1');
    b.fillCircle(blueX, blueY, 5.4, '#38BDF8');
    b.fillCircle(blueX + dir * 0.9, blueY - 0.9, 4.2, '#7DD3FC');
    b.rect(blueX + dir * 1.5, blueY - 2.5, 2, 2, '#FFFFFF');

    const pinkX = p2x - dir * 9;
    const pinkY = p2y - 13;
    b.fillCircle(pinkX, pinkY, 6.3, '#BE185D');
    b.fillCircle(pinkX, pinkY, 5.2, '#F472B6');
    b.fillCircle(pinkX + dir * 0.7, pinkY - 0.8, 4.0, '#F9A8D4');
    b.px(pinkX + dir * 2, pinkY - 2, '#FFFFFF');

    // 3) Center Hero Plump Golden 5-Point Star Balloon (NO numbers, pure Pixel HD luster)
    const STAR_PAL: Record<string, string> = {
      o: '#92400E',
      a: '#F59E0B',
      y: '#FACC15',
      l: '#FDE047',
      c: '#FEF9C3',
      '*': '#FFFFFF',
    };
    const starRows = [
      '.........ooo.........',
      '........olllo........',
      '.......olccylo.......',
      '.......ol**lyo.......',
      '......olccyyyoo......',
      '..oooollyyyyyyoooo...',
      '.olccyyyyyyyyyyyyyo..',
      '.o**lyyyyyyyyyyyaao..',
      '..olcyyyyyyyyyyyaao..',
      '...olyyyyyyyyyyaao...',
      '....olyyyyyyyyyao....',
      '....olyyyyyyyyyao....',
      '...olyyyyyyyyyaayo...',
      '...olyyyyyyyyyaaao...',
      '..olyyyaaoooolyyaao..',
      '..olyyaao....ooaaao..',
      '..ooaaoo.......oooo..',
    ];
    drawOrientedSprite(b, p2x, p2y - 15, starRows, STAR_PAL, dir, 10, 8);

    // 4) Pastel Blue Ribbon Bow tied at the knot
    const BOW_PAL: Record<string, string> = {
      o: '#1E3A8A',
      d: '#0284C7',
      b: '#38BDF8',
      l: '#7DD3FC',
      w: '#E0F2FE',
    };
    const bowRows = [
      '..ooo...ooo..',
      '.olwbo.obwlo.',
      '.obbboobbbdo.',
      '..oddbwbddo..',
      '...oobwboo...',
      '..obdo.odbo..',
      '.oblo...oldo.',
      '.ooo.....ooo.',
    ];
    drawOrientedSprite(b, p2x, p2y, bowRows, BOW_PAL, dir, 6, 3);

    // 5) Crisp Pixel HD Sparkle Glints around cluster
    const glints: [number, number, string][] = [
      [p2x + dir * 14, p2y - 27, '#FFFFFF'],
      [p2x - dir * 11, p2y - 24, '#FEF08A'],
      [p2x - dir * 14, p2y - 6, '#FBCFE8'],
      [p2x + dir * 16, p2y - 8, '#BAE6FD'],
    ];
    const phase = Math.floor(tick / 280) % 2;
    glints.forEach(([gx, gy, col], idx) => {
      if ((idx + phase) % 2 === 0) {
        b.px(gx, gy, col);
        b.px(gx - 1, gy, col);
        b.px(gx + 1, gy, col);
        b.px(gx, gy - 1, col);
        b.px(gx, gy + 1, col);
      } else {
        b.px(gx, gy, col);
      }
    });
  } else if (
    config.handId === 'hellokitty_balloon' ||
    config.handId === 'pompompurin_balloon' ||
    config.handId === 'melody_balloon' ||
    config.handId === 'kuromi_balloon' ||
    config.handId === 'cinnamoroll_balloon'
  ) {
    // Crisp Full-HD Giant Sanrio character foil balloons floating on curved string from hand
    const floatBob = action === 'idle' || action === 'sit' ? Math.round(Math.sin(tick / 420) * 1) : 0;
    const p0x = hx;
    const p0y = hy;
    const p2x = hx + dir * 24;
    const p2y = hy - 29 + floatBob;
    const p1x = hx + dir * 19;
    const p1y = hy - 2;

    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      const sx = omt * omt * p0x + 2 * omt * t * p1x + t * t * p2x;
      const sy = omt * omt * p0y + 2 * omt * t * p1y + t * t * p2y;
      b.px(sx, sy, '#3B2314');
      b.px(sx + dir, sy, '#78350F');
    }

    let glintCols: [string, string, string, string] = ['#FFFFFF', '#FBCFE8', '#FEF08A', '#FFFFFF'];

    if (config.handId === 'hellokitty_balloon') {
      const HK_PAL: Record<string, string> = {
        o: '#1B120E', // Crisp ink outline & glossy symmetric oval eyes
        k: '#1E293B', // Crisp dark slate whiskers
        w: '#FFFFFF', // Pure pearl-white foil balloon surface
        f: '#F8FAFC', // Porcelain bright face tone
        l: '#E2E8F0', // Soft cool Mylar midtone
        s: '#CBD5E1', // Foil underside shadow curve
        p: '#FBCFE8', // Soft sakura-pink inner ear & blush cheeks
        m: '#F9A8D4', // Richer pink blush center
        r: '#E11D48', // Signature cherry-red Hello Kitty bow
        b: '#FB7185', // Red bow glossy highlight
        d: '#9F1239', // Deep crimson bow crease
        y: '#FACC15', // Golden Kitty oval nose
        g: '#FEF08A', // Nose specular highlight
        n: '#F472B6', // Pink balloon neck ribbon
        z: '#DB2777', // Ribbon fold shadow
      };
      const hkRows = [
        '...............................................',
        '...............................................',
        '..........oooo...................oooo..........',
        '.........owwwwo.................owwwwo.........',
        '.........owwwwo............oooo.owwwwooooo.....',
        '........owwwwwwo..........obbbrrowwwwobbbro....',
        '........owwppwwo.........obrrrrrroooobrrrro....',
        '.......owwppppwwo........obrrrdrrobborrbrro....',
        '.......owwppppwwo........orrrddrrorrrorrdro....',
        '......owwppppppwwo...ooooorrrddroddrorrdddo....',
        '......owwppppppwwoooowwwwworrddrooooorrddo.....',
        '.....owwwwwwwwwwwwwwwwwwwwwoooowwwwwwooooo.....',
        '.....owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo.....',
        '......oooooowwwwfffffffwwwwwwwwwwwwoooooo......',
        '..........owwwfffffffffwwwwwwwwwwwwwo..........',
        '.........owwwwfffffffffwwwwwwwwwwwwwwo.........',
        '........owwwwwfffffffffwwwwwwwwwwwwwwwo........',
        '...kk...owwwwwfffffffffwwwwwwwwwwwwwwwo...kk...',
        '.....kkowwwwwwowwwwwwwwwwwwwwwwwowwwwwwokk.....',
        '.......owwwwwooowwwwwwwwwwwwwwwooowwwwwo.......',
        '.......owwwwwooowwwwwwwwwwwwwwwooowwwwwo.......',
        '...kkkkowwwwwwowwwwwwwwwwwwwwwwwowwwwwwokkkk...',
        '.......owwppwwwwwwwwwwooowwwwwwwwwwppwwo.......',
        '.......owpmmpwwwwwwwwogyyowwwwwwwwpmmpwo.......',
        '.....kkowwwwwwwwwwwwwwooowwwwwwwwwwwwwwokk.....',
        '...kk...owwwwwwwwwwwwwwwwwwwwwwwwwwwwwo...kk...',
        '........owwwwwwwwwwwwwwwwwwwwwwwwwwwwwo........',
        '.........osssswwwwwwwwwwwwwwwwwwwsssso.........',
        '..........ossslllllllllllllllllllssso..........',
        '...........osslllllllllllllllllllsso...........',
        '............oosssssssssssssssssssoo............',
        '..............oosssssssssssssssoo..............',
        '................ooooosssssooooo................',
        '....................ooooooo....................',
        '....................owwllso....................',
        '.....................olsso.....................',
        '.....................ooooo.....................',
        '.....................onnzo.....................',
        '....................onzonzo....................',
        '...................onzo.onzo...................',
        '...................ozo...ozo...................',
        '....................o.....o....................',
        '...............................................',
        '...............................................',
      ];
      drawOrientedSprite(b, p2x, p2y, hkRows, HK_PAL, dir, 23, 41);
    } else if (config.handId === 'pompompurin_balloon') {
      glintCols = ['#FEF08A', '#FDE68A', '#FDBA74', '#FFFFFF'];
      const POM_PAL: Record<string, string> = {
        o: '#2E1608', // Warm dark cocoa outline
        w: '#FFFFFF', // Glossy foil highlight & knot specular
        f: '#FEF9C3', // Buttercream forehead highlight
        y: '#FDE047', // Custard-yellow pudding puppy surface
        k: '#FACC15', // Golden pudding mid-shade
        a: '#F59E0B', // Warm amber ear & underside shade
        c: '#78350F', // Signature chocolate-brown beret
        h: '#92400E', // Beret warm caramel highlight
        d: '#451A03', // Deep espresso beret rim shade
        b: '#3B1D0A', // Cute brown eyes, nose & mouth
        p: '#FDBA74', // Soft peachy blush
        m: '#FB923C', // Peach blush center
        l: '#E2E8F0', // Foil neck silver midtone
        s: '#CBD5E1', // Foil neck shadow
        n: '#F59E0B', // Caramel-gold ribbon
        z: '#D97706', // Ribbon fold shadow
      };
      const pomRows = [
        '.......................o.......................',
        '......................oco......................',
        '.....................occco.....................',
        '......................ooo......................',
        '.................oooooohoooooo.................',
        '...............oohhhhhhhccccccoo...............',
        '..............occccccccccccccccco..............',
        '.............occccccccccccccccccco.............',
        '.............occccccccccccccccccco.............',
        '..............occccccccccccccccco..............',
        '...............odddddddddddddddo...............',
        '........oooo...ooooodddddddooooo...oooo........',
        '.......oyyyyoofwwwffffyyyyyyyyyyyooyyyyo.......',
        '.....ooyyyyyyfwwffffffyyyyyyyyyyyyyyyyyyoo.....',
        '....oyyyyyyyyfffffffffyyyyyyyyyyyyyyyyyyyyo....',
        '....oyyyyyyyyfffffffffyyyyyyyyyyyyyyyyyyyyo....',
        '...oyyyyyyyyyfffffffffyyyyyyyyyyyyyyyyyyyyyo...',
        '...oyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyo...',
        '...oyyyyyyyyyyybbyyyyyyyyyyyyybbyyyyyyyyyyyo...',
        '..oyyyyyyyyyyyybbyyyyyyyyyyyyybbyyyyyyyyyyyyo..',
        '..oyyyyyyyyyyyyyyyyyyybbbyyyyyyyyyyyyyyyyyyyo..',
        '..oyyyyyyyyppyyyyyyyyyybyyyyyyyyyyppyyyyyyyyo..',
        '...oyyyyyypmmpyyyyyybyybyybyyyyyypmmpyyyyyyo...',
        '...oyyyyyyoyyyyyyyyyybbybbyyyyyyyyyyoyyyyyyo...',
        '...oaaaaaaoyyyyyyyyyyyyyyyyyyyyyyyyyoaaaaaao...',
        '....oaaaaaoyyyyyyyyyyyyyyyyyyyyyyyyyoaaaaao....',
        '.....oaaaooyyyyyyyyyyyyyyyyyyyyyyyyyooaaao.....',
        '......ooo.okkkkkkkkkkkkkkkkkkkkkkkkko.ooo......',
        '...........okkkkkkkkkkkkkkkkkkkkkkko...........',
        '............oaaaaaaaaaaaaaaaaaaaaao............',
        '.............ooaaaaaaaaaaaaaaaaaoo.............',
        '...............ooaaaaaaaaaaaaaoo...............',
        '.................oooaaaaaaaooo.................',
        '....................ooooooo....................',
        '....................owwllso....................',
        '.....................olsso.....................',
        '.....................ooooo.....................',
        '.....................onnzo.....................',
        '....................onzonzo....................',
        '...................onzo.onzo...................',
        '...................ozo...ozo...................',
        '....................o.....o....................',
        '...............................................',
        '...............................................',
      ];
      drawOrientedSprite(b, p2x, p2y, pomRows, POM_PAL, dir, 23, 41);
    } else if (config.handId === 'melody_balloon') {
      glintCols = ['#FFFFFF', '#F9A8D4', '#FEF08A', '#FBCFE8'];
      const MEL_PAL: Record<string, string> = {
        o: '#3D0E24', // Deep berry-plum ink outline
        w: '#FFFFFF', // Pure white flower petals, face & gloss
        c: '#FCE7F3', // Soft cream-pink lower face tone
        p: '#F472B6', // Signature pastel rose-pink bunny hood
        h: '#F9A8D4', // Soft pastel highlight & cheeks
        k: '#EC4899', // Rosy pink hood mid-shade
        d: '#DB2777', // Deep berry hood bottom shadow
        y: '#FACC15', // Golden flower center & nose
        g: '#FEF08A', // Golden specular highlight
        e: '#2D161E', // Dark espresso oval eyes & smile
        l: '#E2E8F0', // Foil neck silver midtone
        s: '#CBD5E1', // Foil neck shadow
        n: '#F472B6', // Pink ribbon tie
        z: '#BE185D', // Ribbon fold shadow
      };
      const melRows = [
        '..............oo...............................',
        '.............oppo..............................',
        '............oppppo.............................',
        '............opwppo...........oooo..............',
        '...........opphhppo.........oppppoooooo........',
        '...........opphhppo........opppppppppppo.......',
        '...........opphhppo........oppppppppppppo......',
        '..........oppohhpppo.......oppppppppppppo......',
        '..........opowohpppo.......opppppppppppppo.....',
        '..........oowwwooppo.......opppppppppppppo.....',
        '.........owowwwowopo.......oppppppoopppppo.....',
        '........owwwogowwwo........oppppppo.oppppo.....',
        '........owwwyyywwwo.ooooooooppppppo..oppo......',
        '.........owwyyywwooopppppppoppppppo...oo.......',
        '.........owwwowwwopppppppppppppppo.............',
        '.........owwwowwwohhhhhpppppppppoo.............',
        '..........owopowohhhhhhpppppppppppo............',
        '...........opphohhhooooooooopppppppo...........',
        '..........oppphhhoowwwwwwwwwooppppppo..........',
        '.........opppphhowwwwwwwwwwwwwoppppppo.........',
        '.........opppppowwwwwwwwwwwwwwwopppppo.........',
        '........opppppowwwwwwwwwwwwwwwwwopppppo........',
        '........oppppowwwewwwwwwwwwwwewwwoppppo........',
        '........opppowwweeewwwwwwwwweeewwwopppo........',
        '........opppowwweeewwwwwwwwweeewwwopppo........',
        '........opppowwwwewwwwygywwwwewwwwopppo........',
        '........opppowhphwwwwwyyywwwwwhphwopppo........',
        '........opppowhphwwwwwwwwwwwwwhphwopppo........',
        '.........opppowwwwwwwweeewwwwwwwwopppo.........',
        '.........okkkkocccccccccccccccccokkkko.........',
        '..........okkkkocccccccccccccccokkkko..........',
        '...........oddddocccccccccccccoddddo...........',
        '............oddddoocccccccccooddddo............',
        '.............ooddddoooooooooddddoo.............',
        '...............odddddddddddddddo...............',
        '................ooooooooooooooo................',
        '....................owwllso....................',
        '.....................olsso.....................',
        '.....................ooooo.....................',
        '.....................onnzo.....................',
        '....................onzonzo....................',
        '...................onzo.onzo...................',
        '...................ozo...ozo...................',
        '....................o.....o....................',
        '...............................................',
        '...............................................',
      ];
      drawOrientedSprite(b, p2x, p2y, melRows, MEL_PAL, dir, 23, 44);
    } else if (config.handId === 'kuromi_balloon') {
      glintCols = ['#FBCFE8', '#C4B5FD', '#FFFFFF', '#F472B6'];
      const KUR_PAL: Record<string, string> = {
        o: '#0F0D18', // Crisp midnight ink outline & cheeky eyes
        b: '#1E1B2E', // Sleek obsidian-violet jester hood
        v: '#3B3355', // Glossy dark-violet hood highlight
        w: '#FFFFFF', // Pearl-white face window & gloss
        l: '#E2E8F0', // Cool Mylar & face bottom midtone
        s: '#CBD5E1', // Foil knot shadow
        p: '#F472B6', // Iconic pastel-pink skull, pom-poms & button nose
        h: '#FBCFE8', // Soft sakura highlight & cheeks
        d: '#DB2777', // Deep rose nose shade
        n: '#EC4899', // Hot-pink Kuromi ribbon
        z: '#9D174D', // Dark berry ribbon shadow
      };
      const kurRows = [
        '.......ooo.............................ooo.......',
        '......ohhho...........................ohhho......',
        '.....ohhhhho.........................ohhhhho.....',
        '.....ohhhhho.........................ohhhhho.....',
        '.....opppppo.........................opppppo.....',
        '......opppvvo.......................ovvpppo......',
        '.......ovvvvvo......................ovvvvo.......',
        '........ovvvvo.....................ovvvvo........',
        '........ovvvvvo...................ovvvvvo........',
        '.........ovvvvvo.................ovvvvvo.........',
        '.........ovvvvvvo...............ovvvvvvo.........',
        '.........ovvvvvvbo....hhppp....obvvvvvvo.........',
        '..........ovvvvvbbo..ppppppp..obbvvvvvo..........',
        '..........ovvvvvbbboopoopoopoobbbvvvvvo..........',
        '...........obbbbbbbbbbpppppbbbbbbbbbbo...........',
        '...........obvvvvvvvbbpbpbpbbbbbbbbbbo...........',
        '............ovvvvvvvbbbbbbbbbbbbbbbbo............',
        '............ovvvvvvvbbbbbbbbbbbbbbbbo............',
        '...........obbbbbbbbbbbbbbbbbbbbbbbbbo...........',
        '..........obbbbbbbbwwwwwbwwwwwbbbbbbbbo..........',
        '.........obbbbbbbwwwwwwwwwwwwwwwbbbbbbbo.........',
        '.........obbbbbbwwwwwwwwwwwwwwwwwbbbbbbo.........',
        '.........obbbbbwoowwwwwwwwwwwwwoowbbbbbo.........',
        '.........obbbbbwwooowwwwwwwwwooowwbbbbbo.........',
        '........obbbbbwwwooowwwwwwwwwooowwwbbbbbo........',
        '.........obbbbwwwwowwwwphpwwwwowwwwbbbbo.........',
        '........obbbbbwhphwwwwwdpdwwwwwhphwbbbbbo........',
        '.......obbbbbbwwwwwwwwwwwwowwwwwwwwbbbbbbo.......',
        '.......obbbbbbbwwwwwwwoooowwwwwwwwbbbbbbbo.......',
        '.......obbbbbbbwwwwwwwwwwwwwwwwwwwbbbbbbbo.......',
        '.......obbbbbbbbwwwwwwwwwwwwwwwwwbbbbbbbbo.......',
        '.......obbbbbbbbblllllllllllllllbbbbbbbbbo.......',
        '........obbbbbbbbbblllllllllllbbbbbbbbbbo........',
        '.........oobboobbbbbbbbblbbbbbbbbboobboo.........',
        '...........oo..oobbbbbbbbbbbbbbboo..oo...........',
        '.................ooooooooooooooo.................',
        '.....................owwllso.....................',
        '......................olsso......................',
        '......................ooooo......................',
        '......................onnzo......................',
        '.....................onzonzo.....................',
        '....................onzo.onzo....................',
        '....................ozo...ozo....................',
        '.....................o.....o.....................',
        '.................................................',
        '.................................................',
      ];
      drawOrientedSprite(b, p2x, p2y, kurRows, KUR_PAL, dir, 24, 44);
    } else if (config.handId === 'cinnamoroll_balloon') {
      glintCols = ['#FFFFFF', '#BAE6FD', '#FBCFE8', '#7DD3FC'];
      const CIN_PAL: Record<string, string> = {
        o: '#334155', // Soft slate-blue outline & tiny 'w' mouth
        w: '#FFFFFF', // Fluffy cloud-white head & floppy ears
        f: '#F8FAFC', // Bright porcelain highlight
        l: '#E0F2FE', // Soft pastel sky-blue ear/foil midtone
        s: '#BAE6FD', // Sky-blue underside shading
        u: '#0284C7', // Bright sky-blue outer eye iris
        b: '#38BDF8', // Luminous azure eye center
        c: '#7DD3FC', // Sparkling sky-blue eye catchlight
        p: '#FBCFE8', // Sakura-pink cheek blush
        m: '#F9A8D4', // Rosy pink blush center
        n: '#38BDF8', // Sky-blue Cinnamoroll ribbon
        z: '#0284C7', // Azure ribbon fold shadow
      };
      const cinRows = [
        '.....................................................',
        '.....................................................',
        '.....................................................',
        '.....................................................',
        '.....................................................',
        '.....................................................',
        '.....................................................',
        '.....................................................',
        '.....................................................',
        '.....................................................',
        '......................ooooooooo......................',
        '...................ooowwwwwwwwwooo...................',
        '..................ofwwwfffwwwwwwwwo..................',
        '................oofwwfffffwwwwwwwwwoo................',
        '...............owfffffffffwwwwwwwwwwwo...............',
        '..............owwfffffffffwwwwwwwwwwwwo..............',
        '......ooooooooowwwwwwwwwwwwwwwwwwwwwwwooooooooo......',
        '.....owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo.....',
        '....owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo....',
        '...owwwwwwwwwwwwwwwuwwwwwwwwwwwwwuwwwwwwwwwwwwwwwo...',
        '..owwwwwwwwwwwwwwwubuwwwwwwwwwwwubuwwwwwwwwwwwwwwwo..',
        '.owwwwwwwwwwwwwwwwbcbwwwwwwwwwwwbcbwwwwwwwwwwwwwwwwo.',
        '.owwwwwwwwwwwwwppwwbwwwwowowowwwwbwwppwwwwwwwwwwwwwo.',
        '.ollllllllllllpmmpwwwwwwwowowwwwwwwpmmpllllllllllllo.',
        '.ossssssssssssswwwwwwwwwwwwwwwwwwwwwwwssssssssssssso.',
        '.ossssssssssssswwwwwwwwwwwwwwwwwwwwwwwssssssssssssso.',
        '..ossssssssssoowwwwwwwwwwwwwwwwwwwwwwwoosssssssssso..',
        '...oooooooooo.olllllllllllllllllllllllo.oooooooooo...',
        '...............olllllllllllllllllllllo...............',
        '................oosssssssssssssssssoo................',
        '..................ossssssssssssssso..................',
        '...................ooosssssssssooo...................',
        '......................ooooooooo......................',
        '.......................owwllso.......................',
        '........................olsso........................',
        '........................ooooo........................',
        '........................onnzo........................',
        '.......................onzonzo.......................',
        '......................onzo.onzo......................',
        '......................ozo...ozo......................',
        '.......................o.....o.......................',
        '.....................................................',
        '.....................................................',
        '.....................................................',
      ];
      drawOrientedSprite(b, p2x, p2y, cinRows, CIN_PAL, dir, 26, 41);
    }

    const glints: [number, number, string][] = [
      [p2x + dir * 18, p2y - 31, glintCols[0]],
      [p2x - dir * 18, p2y - 29, glintCols[1]],
      [p2x + dir * 20, p2y - 12, glintCols[2]],
      [p2x - dir * 17, p2y - 10, glintCols[3]],
    ];
    const phase = Math.floor(tick / 300) % 2;
    glints.forEach(([gx, gy, col], idx) => {
      if ((idx + phase) % 2 === 0) {
        b.px(gx, gy, col);
        b.px(gx - 1, gy, col);
        b.px(gx + 1, gy, col);
        b.px(gx, gy - 1, col);
        b.px(gx, gy + 1, col);
      } else {
        b.px(gx, gy, col);
      }
    });
  } else if (config.handId === 'strawberry_crepe') {
    // Pixel Full HD Harajuku Strawberry & Whipped Cream Crepe Cone
    const CREPE_PAL: Record<string, string> = {
      o: '#2A120A', // crisp cocoa-ink outline
      w: '#FFFFFF', // whipped cream & berry specular gloss
      q: '#FEF9C3', // vanilla cream shadow
      r: '#DC2626', // ruby ripe strawberry
      b: '#EF4444', // bright strawberry highlight
      d: '#991B1B', // strawberry shade
      s: '#FEF08A', // golden berry seeds
      g: '#065F46', // crisp dark mint leaf edge
      m: '#34D399', // fresh emerald mint highlight
      c: '#6D3214', // chocolate Pocky biscuit stick
      h: '#A16207', // Pocky biscuit stem
      k: '#FDE68A', // golden crepe batter light
      a: '#F59E0B', // warm toasted crepe mid
      t: '#B45309', // toasted crepe fold shadow
      p: '#FDF2F8', // pastel pink parchment paper
      l: '#FBCFE8', // parchment fold shadow
      v: '#EC4899', // pink ribbon tie & gingham stripe
    };
    const rows = [
      '.............oo....',
      '............occho..',
      '......ooo..occho...',
      '.....ogmgo.occho...',
      '....ogmmrooooho....',
      '...oowrbrrbwwwro...',
      '..owwwrbsbrwwwbbo..',
      '..owqwrbbdrwqqbsro.',
      '.oowqqddddoqqqrddo.',
      '.owwqqqwwwwwqqqddo.',
      '.okkkwqqwwwqqwkkko.',
      'ookkaakkkkkkkkaakko',
      '.okaatkkkaaakktaao.',
      '.okaaaaaaaaaaaatto.',
      '..opppppppppppplo..',
      '..oplpvlpvlpvlplo..',
      '...opppppppppplo...',
      '...oovvvvvvvvvoo...',
      '....ovvvwovvvlo....',
      '....opvvplvvplo....',
      '.....opppplplo.....',
      '.....oppplplpo.....',
      '......opppllo......',
      '.......opplo.......',
      '.......oplo........',
      '........oo.........',
    ];
    drawOrientedSprite(b, hx + dir * 2, hy - 8, rows, CREPE_PAL, dir, 9, 18);
  } else if (config.handId === 'sakura_fan') {
    // Pixel Full HD Pleated Japanese Sakura Folding Fan (Sensu) + crimson silk tassel
    const px0 = hx + dir * 2;
    const py0 = hy - 1;
    const baseAngle = -Math.PI / 2 + dir * 0.42;
    const halfSpread = 1.04;
    const rOuter = 21;
    const rInner = 8.4;

    // 1) Hanging crimson silk cord & tassel from pivot rivet
    for (let ty = 2; ty <= 9; ty++) {
      const col = ty === 3 ? '#FACC15' : ty % 2 === 0 ? '#DC2626' : '#F87171';
      b.px(px0, py0 + ty, col);
      if (ty >= 5) {
        b.px(px0 - 1, py0 + ty, '#991B1B');
        b.px(px0 + 1, py0 + ty, '#EF4444');
      }
    }

    // 2) Pleated sakura silk fan canopy + carved bamboo ribs
    for (let py = Math.floor(py0 - 23); py <= Math.ceil(py0 + 4); py++) {
      for (let px = Math.floor(px0 - 23); px <= Math.ceil(px0 + 23); px++) {
        const dx = px - px0;
        const dy = py - py0;
        const r = Math.hypot(dx, dy);
        if (r < 2.2 || r > rOuter + 1.1) continue;

        let da = Math.atan2(dy, dx) - baseAngle;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;

        if (Math.abs(da) > halfSpread + 0.07) continue;

        // Bamboo handle ribs below silk canopy
        if (r < rInner) {
          const ribIdx = ((da / halfSpread + 1) * 4);
          const ribDist = Math.abs(ribIdx - Math.round(ribIdx));
          if (ribDist < 0.28 || r < 3.6) {
            b.px(px, py, r < 3.6 ? '#451A03' : ribDist < 0.14 ? '#D97706' : '#78350F');
          }
          continue;
        }

        // Crisp ink borders along outer arc, inner paper rim, & outer bamboo guards
        if (r > rOuter - 0.1 || r < rInner + 0.9 || Math.abs(da) > halfSpread - 0.045) {
          b.px(px, py, '#2A120A');
          continue;
        }

        // Outer lacquered guard sticks
        if (Math.abs(da) > halfSpread - 0.13) {
          b.px(px, py, '#92400E');
          continue;
        }

        // Accordion pleats & rosy-ivory sakura gradient
        const pleat = ((da / halfSpread + 1) * 4.5) % 1;
        const shade = pleat < 0.36;
        let col =
          r > 17.5
            ? shade ? '#EC4899' : '#F472B6'
            : r > 13.5
              ? shade ? '#F9A8D4' : '#FBCFE8'
              : shade ? '#FCE7F3' : '#FFF1F2';

        // 3 painted sakura blossoms across the fan face
        const blooms: [number, number][] = [
          [15.4, -0.46 * dir],
          [14.2, 0.08 * dir],
          [16.0, 0.50 * dir],
        ];
        for (const [br, bda] of blooms) {
          const bAng = baseAngle + bda;
          const bx = br * Math.cos(bAng);
          const by = br * Math.sin(bAng);
          const dBloom = Math.hypot(dx - bx, dy - by);
          if (dBloom < 0.9) {
            col = '#FACC15';
            break;
          } else if (dBloom < 2.2) {
            col = dBloom < 1.35 ? '#DB2777' : '#FFFFFF';
            break;
          }
        }
        b.px(px, py, col);
      }
    }

    // Pivot brass rivet
    b.fillCircle(px0, py0, 1.9, '#2A120A');
    b.px(px0, py0, '#FACC15');
  } else if (config.handId === 'retro_camera') {
    // Neck-hung retro camera is drawn directly in renderBase2ToCanvas so both hands cradle it on the chest
  } else if (config.handId === 'plush_bunny') {
    // Ultra-cute Pixel Full HD Snow-White Plush Bunny w/ sky ribbon & golden bell
    const BUNNY_PAL: Record<string, string> = {
      o: '#2E1A2B',
      w: '#FFFFFF',
      c: '#FEF9C3',
      s: '#CBD5E1',
      p: '#FBCFE8',
      k: '#F472B6',
      e: '#1E1B2E',
      b: '#38BDF8',
      r: '#0284C7',
      y: '#FACC15',
    };
    const rows = [
      '....ooo.....ooo....',
      '...owwwo...owwwo...',
      '...owpwo...owpwo...',
      '...owpwo...owpwo...',
      '...owpwo...owpwo...',
      '...owcwo...owcwo...',
      '....ooowwwwwwooo...',
      '...owwwwwwwwwwwco..',
      '..owwwwwwwwwwwwcso.',
      '..owwewwwwwwwewcso.',
      '..owwewkwpkwewccso.',
      '..owcwwwwwwwwwwcso.',
      '...oowwbbbbbwwcoo..',
      '...oobrbyybbrboo...',
      '..owwobbrbbrbowwo..',
      '.owwwoowwwwwowwwco.',
      '.owcwsswwwwwwsscwo.',
      '..oooowwwwwwwwsooo.',
      '....owwwwwwwwwso...',
      '....owcwwwwwwcso...',
      '....oowwwsoowwso...',
      '...owpwo..owpwo....',
      '...owwwo..owwwo....',
      '....ooo....ooo.....',
    ];
    drawOrientedSprite(b, hx + dir * 3, hy - 5, rows, BUNNY_PAL, dir, 9, 15);
  } else if (config.handId === 'sakura_parasol') {
    // Grand Pixel Full HD Upright Sakura Parasol: slender vertical pole clear of cheek/hair, wider & higher dome cleanly above head/hair
    const shaftX = Math.round(hx);
    const rimY = Math.round(hy - 67); // raised high (y ~ -1) so canopy hovers comfortably above even curly hairstyles & hats

    // 1) Sleek slender vertical pole (2px crisp width) & warm amber handle grip
    for (let sy = rimY; sy <= hy + 7; sy++) {
      if (sy >= hy - 4 && sy <= hy + 7) {
        b.px(shaftX - 1, sy, '#2A120A');
        b.px(shaftX, sy, sy === hy + 7 ? '#2A120A' : sy % 2 === 0 ? '#FACC15' : '#F59E0B');
        b.px(shaftX + 1, sy, '#451A03');
      } else {
        b.px(shaftX, sy, sy % 5 === 0 ? '#FDE68A' : '#D97706');
        b.px(shaftX + dir, sy, '#3B1A08');
      }
    }
    b.px(shaftX, hy + 8, '#2A120A');
    b.px(shaftX - dir, hy + 7, '#B45309');

    // 2) Tall, Wide Scalloped Pixel Full HD Sakura Canopy (63px wide × 27px tall centered cleanly on straight shaft)
    const halfW = 31.5;
    const domeH = 22;
    const xStart = Math.floor(shaftX - halfW - 1);
    const xEnd = Math.ceil(shaftX + halfW + 1);
    const yStart = rimY - domeH - 5;
    const yEnd = rimY + 3;

    // Gold finial spire at apex
    b.px(shaftX, rimY - domeH - 4, '#3B0D26');
    b.px(shaftX - 1, rimY - domeH - 3, '#3B0D26');
    b.px(shaftX, rimY - domeH - 3, '#FEF08A');
    b.px(shaftX + 1, rimY - domeH - 3, '#3B0D26');
    b.px(shaftX - 1, rimY - domeH - 2, '#3B0D26');
    b.px(shaftX, rimY - domeH - 2, '#FACC15');
    b.px(shaftX + 1, rimY - domeH - 2, '#3B0D26');
    b.rect(shaftX - 2, rimY - domeH - 1, 5, 1, '#B45309');

    for (let px = xStart; px <= xEnd; px++) {
      const dx = px - shaftX;
      const t = Math.abs(dx) / halfW;
      if (t > 1) continue;

      const topY = Math.round(rimY - domeH * Math.sqrt(Math.max(0, 1 - Math.pow(t, 1.85))));
      const scallop = Math.abs(Math.sin(t * Math.PI * 3)) * 2.5;
      const botY = Math.round(rimY - scallop + 1.0);

      for (let py = Math.max(yStart, topY); py <= Math.min(yEnd, botY); py++) {
        const isEdge =
          py === topY ||
          py === botY ||
          Math.abs(dx) >= halfW - 1.1;

        if (isEdge) {
          b.px(px, py, '#3B0D26');
          continue;
        }

        const seamDist = Math.min(
          Math.abs(t - 0.0),
          Math.abs(t - 0.34),
          Math.abs(t - 0.68)
        );
        if (seamDist < 0.022 && py > topY + 1) {
          b.px(px, py, py > botY - 3 ? '#6B1D45' : '#BE185D');
          continue;
        }

        const u = (rimY - py) / domeH;
        const sideLit = dx * dir > 2 ? 0.14 : -0.05;
        const light = u + sideLit;

        let col =
          py >= botY - 2
            ? '#DB2777'
            : light > 0.74
              ? '#FFFFFF'
              : light > 0.56
                ? '#FFF1F2'
                : light > 0.36
                  ? '#FBCFE8'
                  : light > 0.16
                    ? '#F9A8D4'
                    : '#F472B6';

        const motifs: [number, number][] = [
          [shaftX - 16, rimY - 9],
          [shaftX, rimY - 13],
          [shaftX + 16, rimY - 9],
        ];
        for (const [mx, my] of motifs) {
          const md = Math.hypot(px - mx, py - my);
          if (md < 0.85) {
            col = '#FACC15';
            break;
          } else if (md < 2.25) {
            col = md < 1.35 ? '#DB2777' : '#FFFFFF';
            break;
          }
        }
        b.px(px, py, col);
      }

      if (
        Math.abs(dx) === 0 ||
        Math.abs(Math.abs(dx) - 11) < 0.6 ||
        Math.abs(Math.abs(dx) - 21) < 0.6 ||
        Math.abs(Math.abs(dx) - 31) < 0.6
      ) {
        b.px(px, botY + 1, '#FACC15');
      }
    }

    if (Math.floor(tick / 380) % 2 === 0) {
      b.px(shaftX + dir * 27, rimY + 5, '#FBCFE8');
      b.px(shaftX - dir * 25, rimY + 7, '#F472B6');
    } else {
      b.px(shaftX + dir * 24, rimY + 8, '#F9A8D4');
      b.px(shaftX - dir * 28, rimY + 4, '#FFFFFF');
    }
  } else if (config.handId === 'crystal_scepter') {
    // Radiant Pixel Full HD Crescent-Moon & Faceted Aurora Crystal Scepter (tilted cleanly like wand!)
    const sx0 = hx - dir * 4;
    const sy0 = hy + 4;
    const sx1 = hx + dir * 16;
    const sy1 = hy - 16;

    // 1) Amethyst & pearl-silver spiral staff
    b.fillCapsule(sx0, sy0, sx1, sy1, 1.9, '#1E1B4B');
    b.fillCapsule(sx0, sy0, sx1, sy1, 0.9, '#A855F7');
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const sx = Math.round(sx0 + (sx1 - sx0) * t);
      const sy = Math.round(sy0 + (sy1 - sy0) * t);
      if (i === 0) {
        b.fillCircle(sx, sy, 1.8, '#1E1B4B');
        b.px(sx, sy, '#67E8F9');
      } else {
        b.px(sx, sy, i % 3 === 0 ? '#7E22CE' : i % 3 === 1 ? '#F1F5F9' : '#C084FC');
      }
    }

    // 2) Twin golden filigree wing guard at neck
    const gx0 = hx + dir * 15.5;
    const gy0 = hy - 15.5;
    const wingAxisX = 0.72;
    const wingAxisY = dir * 0.69;
    b.fillCapsule(
      gx0 - wingAxisX * 5.5,
      gy0 - wingAxisY * 5.5,
      gx0 + wingAxisX * 5.5,
      gy0 + wingAxisY * 5.5,
      1.9,
      '#451A03'
    );
    b.fillCapsule(
      gx0 - wingAxisX * 4.5,
      gy0 - wingAxisY * 4.5,
      gx0 + wingAxisX * 4.5,
      gy0 + wingAxisY * 4.5,
      0.9,
      '#FACC15'
    );
    b.fillCircle(gx0, gy0, 1.8, '#3B1D0A');
    b.px(gx0, gy0, '#38BDF8');

    // 3) Tilted Golden Crescent Moon cradling an Iridescent Diamond Crystal
    const moonCx = hx + dir * 23;
    const moonCy = hy - 23;
    const rot = dir * 0.65;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);

    for (let py = Math.floor(moonCy - 12); py <= Math.ceil(moonCy + 12); py++) {
      for (let px = Math.floor(moonCx - 12); px <= Math.ceil(moonCx + 12); px++) {
        const dx = px - moonCx;
        const dy = py - moonCy;
        const lx = dx * cosR + dy * sinR;
        const ly = -dx * sinR + dy * cosR;

        // Faceted Aurora Crystal centered slightly forward in crescent cradle
        const cDist = Math.abs(lx - 0.8) / 3.4 + Math.abs(ly) / 5.2;
        if (cDist <= 1.25) {
          if (cDist > 0.95) {
            b.px(px, py, '#0F172A');
          } else if (lx < 0.8 && ly < 0) {
            b.px(px, py, '#FFFFFF');
          } else if (ly < 0) {
            b.px(px, py, '#67E8F9');
          } else if (lx < 0.8) {
            b.px(px, py, '#38BDF8');
          } else {
            b.px(px, py, '#C084FC');
          }
          continue;
        }

        // Crescent moon formed by outer circle minus offset inner cutout circle
        const dOut = Math.hypot(lx, ly);
        const dCut = Math.hypot(lx - 3.6, ly - 0.4);
        const inMoon = dOut <= 9.2 && dCut >= 6.4;
        const inBorder = dOut <= 10.3 && dCut >= 5.3;

        if (inMoon) {
          if (dOut > 8.1 || dCut < 7.4) {
            b.px(px, py, '#F59E0B');
          } else if (lx < -2 && ly < 2) {
            b.px(px, py, '#FEF9C3');
          } else {
            b.px(px, py, '#FACC15');
          }
        } else if (inBorder && (dOut <= 10.3 && dCut >= 5.4)) {
          // Ensure crisp outline around crescent horn tips
          if (Math.hypot(lx - 0.5, ly) <= 10.2 && lx <= 4.6) {
            b.px(px, py, '#451A03');
          }
        }
      }
    }

    // Animated stardust sparkles
    if (Math.floor(tick / 300) % 2 === 0) {
      b.px(Math.round(moonCx + dir * 10), Math.round(moonCy - 9), '#67E8F9');
      b.px(Math.round(moonCx - dir * 9), Math.round(moonCy - 10), '#FFFFFF');
    } else {
      b.px(Math.round(moonCx + dir * 11), Math.round(moonCy + 5), '#FEF08A');
      b.px(Math.round(moonCx - dir * 10), Math.round(moonCy - 7), '#C084FC');
    }
  } else if (config.handId === 'bamboo_rod') {
    // Long, graceful golden bamboo fishing rod with cork grip, bamboo nodes, slight tip flex & hanging bobber
    const buttX = hx - dir * 5;
    const buttY = hy + 9;
    const tipX = hx + dir * 19;
    const tipY = hy - 56;
    const steps = 42;

    // Pass 1: crisp dark outline along gracefully flexed rod curve
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const flexX = Math.pow(t, 2.2) * dir * 3.5;
      const flexY = Math.sin(t * Math.PI) * -2.2;
      const rx = buttX + (tipX - buttX) * t + flexX;
      const ry = buttY + (tipY - buttY) * t + flexY;
      const rad = t < 0.25 ? 2.1 : t < 0.72 ? 1.65 : 1.25;
      b.fillCircle(rx, ry, rad, OUTLINE);
    }

    // Pass 2: bamboo shaft, dark joints & cork grip
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const flexX = Math.pow(t, 2.2) * dir * 3.5;
      const flexY = Math.sin(t * Math.PI) * -2.2;
      const rx = buttX + (tipX - buttX) * t + flexX;
      const ry = buttY + (tipY - buttY) * t + flexY;
      const isNode = i > 8 && i % 9 === 0;
      const col =
        t < 0.22
          ? '#92400E'
          : isNode
            ? '#713F12'
            : t > 0.72
              ? '#FDE047'
              : '#EAB308';
      b.px(rx, ry, col);
      if (t < 0.6) {
        b.px(rx - dir * 0.5, ry, t < 0.22 ? '#B45309' : '#FACC15');
      }
    }

    // Small brass reel & tip eyelet
    b.fillCircle(hx - dir * 2, hy + 2, 2.2, OUTLINE);
    b.px(hx - dir * 2, hy + 2, '#FACC15');

    const finalTipX = Math.round(tipX + dir * 3.5);
    const finalTipY = Math.round(tipY);
    b.px(finalTipX, finalTipY, '#FEF08A');

    // Hanging fishing line + red-and-white bobber
    for (let ly = 1; ly <= 13; ly++) {
      const swayX = ly > 6 ? dir * -1 : 0;
      b.px(finalTipX + swayX, finalTipY + ly, '#E2E8F0');
    }
    const bobX = finalTipX - dir * 1;
    const bobY = finalTipY + 15;
    b.fillCircle(bobX, bobY, 2.4, OUTLINE);
    b.rect(bobX - 1, bobY - 1, 2, 1, '#EF4444');
    b.rect(bobX - 1, bobY, 2, 1, '#FFFFFF');
  } else if (config.handId === 'wooden_pickaxe') {
    // Sturdy wooden-handle pickaxe with steel-curved head (swings when action === 'mine')
    const swingAngle =
      action === 'mine' ? Math.sin(((tick % 440) / 440) * Math.PI * 2) * 0.72 : 0;
    const baseAngle = (isLeftSide ? -0.62 : 0.62) + swingAngle * dir;
    const handleLen = 20;
    const shaftDx = Math.sin(baseAngle);
    const shaftDy = -Math.cos(baseAngle);

    const gripX = hx - shaftDx * 4;
    const gripY = hy - shaftDy * 4;
    const headX = hx + shaftDx * handleLen;
    const headY = hy + shaftDy * handleLen;

    b.fillCapsule(gripX, gripY, headX, headY, 2.2, OUTLINE);
    b.fillCapsule(gripX, gripY, headX, headY, 1.15, '#92400E');
    b.fillCapsule(
      hx + shaftDx * 2,
      hy + shaftDy * 2,
      headX - shaftDx * 2,
      headY - shaftDy * 2,
      0.55,
      '#D97706'
    );

    // Perpendicular curved pickaxe head
    const perpX = Math.cos(baseAngle);
    const perpY = Math.sin(baseAngle);
    const leftTipX = headX - perpX * 10 - shaftDx * 2.5;
    const leftTipY = headY - perpY * 10 - shaftDy * 2.5;
    const rightTipX = headX + perpX * 10 - shaftDx * 2.5;
    const rightTipY = headY + perpY * 10 - shaftDy * 2.5;

    b.fillCapsule(leftTipX, leftTipY, headX, headY, 2.3, OUTLINE);
    b.fillCapsule(rightTipX, rightTipY, headX, headY, 2.3, OUTLINE);
    b.fillCapsule(leftTipX, leftTipY, headX, headY, 1.25, '#94A3B8');
    b.fillCapsule(rightTipX, rightTipY, headX, headY, 1.25, '#CBD5E1');
    b.px(Math.round(leftTipX), Math.round(leftTipY), '#F8FAFC');
    b.px(Math.round(rightTipX), Math.round(rightTipY), '#F8FAFC');

    // Wooden collar joint
    b.fillCircle(headX, headY, 2.5, OUTLINE);
    b.fillCircle(headX, headY, 1.5, '#78350F');
  } else if (config.handId === 'metal_detector') {
    // Larger, razor-crisp Pixel HD tactical Metal Detector using continuous SDF ellipse math (zero spiky gaps!)
    const sweep = Math.sin(tick * 0.0038) * 0.08;
    const shaftAngle = dir * (0.86 + sweep); // boldly extended outward-downward over the desert sand
    const dx = Math.sin(shaftAngle);
    const dy = Math.cos(shaftAngle);
    // Perpendicular pointing UPWARD/OUTWARD above the shaft for both dir = -1 (front) and dir = +1 (back)!
    const perpX = dy * dir;
    const perpY = -dx * dir;

    const cuffX = hx - dx * 10.5;
    const cuffY = hy - dy * 10.5 - 0.5;
    const midX = hx + dx * 14.5;
    const midY = hy + dy * 11.2;
    const coilX = hx + dx * 30.5;
    const coilY = hy + dy * 22.0;

    // Subtle soft ground shadow directly beneath the hovering search coil
    b.fillEllipse(coilX, coilY + 4.4, 10.0, 2.3, 'rgba(15, 23, 42, 0.22)');

    // 1. Sleek padded forearm U-cuff extending up-back from the wrist + amber velcro strap
    b.fillCapsule(cuffX, cuffY, hx - dx * 2.2, hy - dy * 2.2, 3.1, OUTLINE);
    b.fillCapsule(cuffX, cuffY, hx - dx * 2.2, hy - dy * 2.2, 2.1, '#334155');
    b.fillCapsule(
      cuffX + perpX * 0.85,
      cuffY + perpY * 0.85,
      hx - dx * 3.8 + perpX * 0.85,
      hy - dy * 3.8 + perpY * 0.85,
      0.85,
      '#94A3B8'
    );
    // Warm amber strap band around forearm cuff
    b.fillCapsule(
      cuffX + dx * 1.8 - perpX * 1.8,
      cuffY + dy * 1.8 - perpY * 1.8,
      cuffX + dx * 1.8 + perpX * 1.8,
      cuffY + dy * 1.8 + perpY * 1.8,
      1.05,
      '#F59E0B'
    );
    b.px(
      Math.round(cuffX + dx * 1.8 + perpX * 1.2),
      Math.round(cuffY + dy * 1.8 + perpY * 1.2),
      '#FEF08A'
    );

    // 2. Telescoping shaft: matte carbon-graphite upper -> bright brushed titanium-silver lower
    b.fillCapsule(hx, hy, coilX, coilY - 1.4, 2.45, OUTLINE);
    b.fillCapsule(hx, hy, midX, midY, 1.4, '#334155');
    b.fillCapsule(
      hx + perpX * 0.45,
      hy + perpY * 0.45,
      midX + perpX * 0.45,
      midY + perpY * 0.45,
      0.55,
      '#64748B'
    );
    // High-contrast bright brushed titanium lower tube (pops cleanly over warm desert sand!)
    b.fillCapsule(midX, midY, coilX, coilY - 1.4, 1.35, '#94A3B8');
    b.fillCapsule(
      midX + perpX * 0.5,
      midY + perpY * 0.5,
      coilX + perpX * 0.5,
      coilY - 1.4 + perpY * 0.5,
      0.6,
      '#F8FAFC'
    );

    // Subtle dark spiral signal cable wrapping neatly along the underside of the shaft
    for (let i = 1; i <= 5; i++) {
      const t = 0.20 + i * 0.125;
      const kx = Math.round(hx + dx * 30.5 * t - perpX * 1.45);
      const ky = Math.round(hy + dy * 22.0 * t - perpY * 1.45);
      b.px(kx, ky, '#0F172A');
      b.px(kx + Math.round(perpX), ky + Math.round(perpY), '#475569');
    }

    // 3. Prominent anodized gold/amber cam-lock adjustment collar
    b.fillCircle(midX, midY, 2.7, OUTLINE);
    b.fillCircle(midX, midY, 1.85, '#D97706');
    b.px(Math.round(midX + perpX * 0.8), Math.round(midY + perpY * 0.8), '#FEF08A');

    // 4. Smooth hollow open DD search coil (drawn pixel-by-pixel via exact ellipse SDF!)
    const outerRx = 10.6;
    const outerRy = 5.0;
    const innerRx = 5.6;
    const innerRy = 2.1;
    const coilMinX = Math.floor(coilX - outerRx - 1.5);
    const coilMaxX = Math.ceil(coilX + outerRx + 1.5);
    const coilMinY = Math.floor(coilY - outerRy - 1.5);
    const coilMaxY = Math.ceil(coilY + outerRy + 1.5);

    for (let py = coilMinY; py <= coilMaxY; py++) {
      for (let px = coilMinX; px <= coilMaxX; px++) {
        const ex = px - coilX;
        const ey = py - coilY;
        const dOut = (ex * ex) / (outerRx * outerRx) + (ey * ey) / (outerRy * outerRy);
        const dIn = (ex * ex) / (innerRx * innerRx) + (ey * ey) / (innerRy * innerRy);

        // Open cutaway center showing desert sand cleanly through the DD coil
        if (dIn < 0.72) continue;

        if (dOut <= 1.24 && dOut > 0.94) {
          b.px(px, py, '#0F172A'); // razor-clean dark outer rim
        } else if (dIn >= 0.72 && dIn < 1.0) {
          b.px(px, py, '#0F172A'); // clean inner cutaway border
        } else if (dOut <= 0.94 && dIn >= 1.0) {
          // Brushed carbon-slate pancake body + crisp golden-amber ring rim
          if (dOut >= 0.70) {
            b.px(px, py, ey < -0.5 ? '#FCD34D' : ey > 1.4 ? '#B45309' : '#F59E0B');
          } else if (ey < -0.6 && Math.abs(ex) < 7.2) {
            b.px(px, py, '#64748B'); // top metallic sheen
          } else {
            b.px(px, py, ey > 0.9 ? '#1E293B' : '#334155');
          }
        }
      }
    }
    // Clean center cross-brace & yoke mounting bracket joining shaft to DD coil
    b.fillCapsule(coilX, coilY - 2.8, coilX, coilY + 2.4, 1.45, '#0F172A');
    b.fillCapsule(coilX, coilY - 2.4, coilX, coilY + 1.8, 0.8, '#64748B');
    b.fillCircle(coilX, coilY - 1.4, 2.0, '#0F172A');
    b.fillCircle(coilX, coilY - 1.4, 1.2, '#E2E8F0');
    b.px(Math.round(coilX - 0.5), Math.round(coilY - 1.9), '#FFFFFF');

    // 5. Ergonomic dark rubber pistol grip directly under the hand
    b.fillCapsule(hx, hy, hx - dx * 2.0, hy + 5.0, 1.9, OUTLINE);
    b.fillCapsule(hx, hy, hx - dx * 2.0, hy + 5.0, 1.0, '#1E293B');
    b.px(Math.round(hx + dx * 1.1), Math.round(hy + 1.6), '#EF4444'); // tiny red pinpoint trigger button

    // 6. Crisp enlarged Digital Control Box perched PROUDLY ABOVE the shaft/grip!
    const boxX = Math.round(hx + dx * 5.2 + perpX * 5.8);
    const boxY = Math.round(hy + dy * 3.8 + perpY * 5.8);
    // Support stalk from shaft up to control box
    b.fillCapsule(hx + dx * 3.5, hy + dy * 2.5, boxX, boxY, 1.65, OUTLINE);
    b.fillCapsule(hx + dx * 3.5, hy + dy * 2.5, boxX, boxY, 0.75, '#475569');
    // Outer anodized casing (11 x 8 crisp beveled rectangle!)
    b.rect(boxX - 5, boxY - 4, 11, 8, OUTLINE);
    b.rect(boxX - 4, boxY - 3, 9, 6, '#334155');
    b.rect(boxX - 4, boxY - 3, 9, 1, '#94A3B8'); // metallic top bevel highlight
    // Bright backlit emerald LCD readout screen + crisp signal strength bars
    b.rect(boxX - 3, boxY - 2, 6, 4, '#064E3B');
    b.rect(boxX - 2, boxY - 1, 4, 2, '#10B981');
    b.px(boxX - 2, boxY, '#D1FAE5');
    b.px(boxX - 1, boxY - 1, '#FFFFFF');
    b.px(boxX + 1, boxY - 1, '#FEF08A');
    // Live red power LED + amber sensitivity dial on housing side
    b.px(boxX + 4, boxY - 1, '#EF4444');
    b.px(boxX + 4, boxY + 1, '#F59E0B');
  } else if (
    config.handId === 'hoa_than_lv1' ||
    config.handId === 'hoa_than_lv2' ||
    config.handId === 'hoa_than_lv3'
  ) {
    const level = getHoaThanLevelFromHandId(config.handId);
    const geom = getHoaThanStaffGeometry(hx, hy, isLeftSide, level, action, tick);

    const HOMA_PALETTE: Record<string, string> = {
      k: '#090709',
      s: '#18141C',
      h: '#352E3D',
      o: '#450A0A',
      d: '#991B1B',
      r: '#DC2626',
      b: '#EF4444',
      p: '#FCA5A5',
      w: '#FECDD3',
      '*': '#FFFFFF',
      e: '#0B090E',
      G: '#423321',
      g: '#8C744E',
      m: '#C8B07C',
      l: '#EAD9A8',
      c: '#FFF6DC',
    };

    const topV = level === 3 ? 24 : level === 2 ? 21 : 18;
    const headRows: string[] =
      level === 3
        ? [
            '........o........', // +24
            '........w........', // +23
            '.......obo.......', // +22
            '.......opo.......', // +21
            '......odrdo......', // +20
            '......opwpo......', // +19
            '.....odpbpdo.....', // +18
            '.....orpbpro.....', // +17
            '....odpbobpdo....', // +16
            '...oborpbprobo...', // +15
            '....odpbebpdo....', // +14
            '...odrpbeeprdo...', // +13
            '..odprbeeebrpdo..', // +12
            '..odrpbewebrpdo..', // +11
            '..odpbew*webpdo..', // +10 (eye star center)
            '..odrpbewebrpdo..', // +9
            '..odprbeeebrpdo..', // +8
            '...odrpbeeprdo...', // +7
            '...odrpbcbprdo...', // +6
            '....odpblbpdo....', // +5
            '....odmGmGmdo....', // +4
            '..GmlGddmddGlmG..', // +3
            '.GclmGmclcGmGlcG.', // +2
            'GcmG.GmlclmG.GmcG', // +1
            'GgG..GmlclmG..GgG', // 0 (crown)
            'GG....GmlmG....GG', // -1
            '......GkckG......', // -2
            '......GlklG......', // -3
            '......GkckG......', // -4
            '......GlklG......', // -5
            '......GkckG......', // -6
            '.....GmlclmG.....', // -7
            '......GmcmG......', // -8
          ]
        : level === 2
          ? [
              '........o........', // +21
              '........w........', // +20
              '.......obo.......', // +19
              '.......opo.......', // +18
              '......odpdo......', // +17
              '......opwpo......', // +16
              '.....odpbpdo.....', // +15
              '....odpbobpdo....', // +14
              '...oborpbprobo...', // +13
              '....odpbebpdo....', // +12
              '...odrpbeeprdo...', // +11
              '...odpbewebpdo...', // +10
              '..odpbew*webpdo..', // +9 (eye star center)
              '...odpbewebpdo...', // +8
              '...odrpbeeprdo...', // +7
              '....odpbcbpdo....', // +6
              '....odmblbmdo....', // +5
              '....GdmGmGmdG....', // +4
              '..GmlGddmddGlmG..', // +3
              '.GclmGmclcGmGlcG.', // +2
              '.GcmGGmlclmGGmcG.', // +1
              '.GgG..GmlmG..GgG.', // 0 (crown)
              '......GkckG......', // -1
              '......GlklG......', // -2
              '......GkckG......', // -3
              '......GlklG......', // -4
              '.....GmlclmG.....', // -5
              '......GmcmG......', // -6
            ]
          : [
              '........o........', // +18
              '........p........', // +17
              '.......obo.......', // +16
              '......odrdo......', // +15
              '......opwpo......', // +14
              '.....odpbpdo.....', // +13
              '.....orpbpro.....', // +12
              '....odpbobpdo....', // +11
              '....odpbebpdo....', // +10
              '...odrpbeeprdo...', // +9
              '...odpbewebpdo...', // +8
              '...odpbe*ebpdo...', // +7 (eye star center)
              '...odpbeeebpdo...', // +6
              '....odpbcbpdo....', // +5
              '....odmGmGmdo....', // +4
              '...GmlGdmdGlmG...', // +3
              '..GclmGclcGmlcG..', // +2
              '..GcmGGmlmGGmcG..', // +1
              '..GgG.GmlmG.GgG..', // 0 (crown)
              '......GkckG......', // -1
              '......GlklG......', // -2
              '......GkckG......', // -3
              '.....GmlclmG.....', // -4
              '......GmcmG......', // -5
            ];

    const pommelRows = [
      '......GmlmG......',
      '......GmcmG......',
      '.....GclmlcG.....',
      '.....GgmlmgG.....',
      '......GmcmG......',
      '.......GlG.......',
      '.......GmG.......',
      '.......GgG.......',
      '........G........',
    ];

    const headBotV = topV - headRows.length + 1;
    const shaftLen = level === 3 ? 32 : level === 2 ? 29 : 26;
    const pomTopV = headBotV - shaftLen;
    const pomBotV = pomTopV - pommelRows.length + 1;

    // Sample sprite pixel at integer (iu, iv) relative to crown (0, 0)
    const sampleHomaPixel = (iu: number, iv: number): string | null => {
      if (iu < -8 || iu > 8) return null;
      if (iv <= topV && iv >= headBotV) {
        const ch = headRows[topV - iv][iu + 8];
        return ch && ch !== '.' ? (HOMA_PALETTE[ch] ?? null) : null;
      }
      if (iv < headBotV && iv > pomTopV) {
        // Optional subtle mid-shaft champagne ring for Lv3
        if (level === 3 && iv === headBotV - 17) {
          if (iu >= -2 && iu <= 2) {
            const ringCh = 'GmbmG'[iu + 2];
            return HOMA_PALETTE[ringCh] ?? null;
          }
          return null;
        }
        // Sleek 3px obsidian shaft (core + subtle highlight edge)
        if (iu === -1) return HOMA_PALETTE.k;
        if (iu === 0) return iv % 3 === 0 ? HOMA_PALETTE.h : HOMA_PALETTE.s;
        if (iu === 1) return HOMA_PALETTE.k;
        return null;
      }
      if (iv <= pomTopV && iv >= pomBotV) {
        const ch = pommelRows[pomTopV - iv][iu + 8];
        return ch && ch !== '.' ? (HOMA_PALETTE[ch] ?? null) : null;
      }
      return null;
    };

    // Tight rotated bounding box around sprite corners
    const corners = [
      [-9, pomBotV - 1],
      [9, pomBotV - 1],
      [-9, topV + 1],
      [9, topV + 1],
    ];
    let minPx = Infinity;
    let maxPx = -Infinity;
    let minPy = Infinity;
    let maxPy = -Infinity;
    for (const [cu, cv] of corners) {
      const wx = geom.crownX + cu * geom.perpX + cv * geom.shaftDx;
      const wy = geom.crownY + cu * geom.perpY + cv * geom.shaftDy;
      if (wx < minPx) minPx = wx;
      if (wx > maxPx) maxPx = wx;
      if (wy < minPy) minPy = wy;
      if (wy > maxPy) maxPy = wy;
    }

    const x0 = Math.floor(minPx);
    const x1 = Math.ceil(maxPx);
    const y0 = Math.floor(minPy);
    const y1 = Math.ceil(maxPy);
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const dx = px - geom.crownX;
        const dy = py - geom.crownY;
        const iu = Math.round(dx * geom.perpX + dy * geom.perpY);
        const iv = Math.round(dx * geom.shaftDx + dy * geom.shaftDy);
        const col = sampleHomaPixel(iu, iv);
        if (col) {
          b.px(px, py, col);
        }
      }
    }
  } else if (config.handId.startsWith('rita_escanor_')) {
    const isBack = config.view === 'back';
    const level = getRitaEscanorLevelFromHandId(config.handId);
    const bladeSide = isLeftSide ? -1 : 1;
    let angle = isLeftSide ? -0.52 : 0.52;
    if (action === 'rita_escanor_cast') {
      angle = getRitaEscanorPoseMetrics(tick, level, config.view).axeAngle;
    } else if (action === 'walk') {
      angle += Math.sin(((tick % 640) / 640) * Math.PI * 2) * 0.045 * dir;
    } else if (action === 'cheer') {
      angle = isLeftSide ? -0.22 : 0.22;
    } else if (action === 'sit') {
      angle = isLeftSide ? -0.64 : 0.64;
    } else if (action === 'idle') {
      angle += Math.sin(tick * 0.002) * 0.014 * dir;
    }

    const shaftDx = Math.sin(angle);
    const shaftDy = -Math.cos(angle);
    const perpX = Math.cos(angle);
    const perpY = Math.sin(angle);

    const corners = [
      [RITA_ESCANOR_BOUNDS.uMin * bladeSide, RITA_ESCANOR_BOUNDS.vMin],
      [RITA_ESCANOR_BOUNDS.uMax * bladeSide, RITA_ESCANOR_BOUNDS.vMin],
      [RITA_ESCANOR_BOUNDS.uMin * bladeSide, RITA_ESCANOR_BOUNDS.vMax],
      [RITA_ESCANOR_BOUNDS.uMax * bladeSide, RITA_ESCANOR_BOUNDS.vMax],
    ];
    let minPx = Infinity;
    let maxPx = -Infinity;
    let minPy = Infinity;
    let maxPy = -Infinity;
    for (const [cu, cv] of corners) {
      const wx = hx + cu * perpX + cv * shaftDx;
      const wy = hy + cu * perpY + cv * shaftDy;
      if (wx < minPx) minPx = wx;
      if (wx > maxPx) maxPx = wx;
      if (wy < minPy) minPy = wy;
      if (wy > maxPy) maxPy = wy;
    }

    const x0 = Math.floor(minPx);
    const x1 = Math.ceil(maxPx);
    const y0 = Math.floor(minPy);
    const y1 = Math.ceil(maxPy);
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const dx = px - hx;
        const dy = py - hy;
        const u = (dx * perpX + dy * perpY) * bladeSide;
        const v = dx * shaftDx + dy * shaftDy;
        const col = sampleRitaEscanorPixel(u, v, isBack, level);
        if (col) {
          b.px(px, py, col);
        }
      }
    }
  }

  // In front view, cosmetic handheld items render cleanly without overlapping hand/finger sprites
  const isTool =
    config.handId === 'bamboo_rod' ||
    config.handId === 'wooden_pickaxe' ||
    config.handId === 'metal_detector' ||
    config.handId.startsWith('hoa_than_') ||
    config.handId.startsWith('rita_escanor_');
  if (config.view !== 'front' || isTool) {
    const skin = SKIN_PALETTES[config.skinTone];
    b.fillCircle(hx, hy, 2.3, skin.base);
    b.px(hx, hy + 1, skin.shade);
  }
}

function drawMascot(
  _b: CrispPixelBuffer,
  _config: AvatarConfig,
  _tick: number
) {
  // Full-body mascot system not yet implemented
  return;
}

function drawShadow(
  b: CrispPixelBuffer,
  action: CharacterAction,
  bodyY: number,
  mount?: MountMotionMetrics
) {
  if (action === 'sit') return;
  if (mount?.active && mount.mountId === 'jet_hoverboard') {
    b.fillEllipse(47.5, 99, 17, 3.0, 'rgba(15, 23, 42, 0.22)');
    return;
  }
  if (mount?.active && mount.mountId === 'dandelion_mount') {
    b.fillEllipse(47.5, 99, 10.5, 2.2, 'rgba(15, 23, 42, 0.18)');
    return;
  }
  if (mount?.active && mount.mountId === 'spring_broom') {
    b.fillEllipse(47.5, 99, 14.5, 2.6, 'rgba(15, 23, 42, 0.2)');
    return;
  }
  if (mount?.active && mount.mountId === 'cuu_kiem_hoang_kim') {
    b.fillEllipse(47.5, 99, 12.0, 2.3, 'rgba(15, 23, 42, 0.18)');
    return;
  }
  if (mount?.active && mount.mountId === 'crystal_flower') {
    b.fillEllipse(47.5, 99, 26.0, 3.8, 'rgba(30, 27, 75, 0.24)');
    return;
  }
  if (mount?.active && mount.mountId === 'lung_nguyet_toa') {
    b.fillEllipse(47.5, 99, 23.0, 3.4, 'rgba(6, 78, 59, 0.24)');
    return;
  }
  const shrink = action === 'jump' ? Math.min(4, Math.round(-bodyY / 3)) : 0;
  b.fillEllipse(
    47.5,
    99,
    14 - shrink,
    3.2 - shrink * 0.3,
    'rgba(15, 23, 42, 0.2)'
  );
}

function drawBodyAndArms(
  b: CrispPixelBuffer,
  config: AvatarConfig,
  anim: ReturnType<typeof getBase2Anim>,
  action: CharacterAction
) {
  const skin = SKIN_PALETTES[config.skinTone];
  const by = anim.bodyY;
  const isBack = config.view === 'back';

  const isSit = action === 'sit' || anim.mount.useSeatedMountPose;
  const lDx = isSit ? 0 : anim.mount.leftLegDx;
  const rDx = isSit ? 0 : anim.mount.rightLegDx;
  const lHipX = isSit ? 41.5 : 42.5;
  const rHipX = isSit ? 53.5 : 52.5;
  const lLegX = lHipX + lDx;
  const rLegX = rHipX + rDx;
  const lLegBottom = 97 + by + anim.leftLegDy;
  const rLegBottom = 97 + by + anim.rightLegDy;

  const lShoulderX = 38.5;
  const rShoulderX = 56.5;
  const shoulderY = 55.5 + by;

  // Unified behind-body layers (e.g. "dải yếm" Phúc Thần & future set wings/ribbons)
  drawUnifiedBehindBody(b, config, by, isBack);

  // PASS 1: Unified Outer Outline
  b.fillRoundedRect(43, 46 + by, 10, 8, 2, OUTLINE);
  b.fillRoundedRect(37, 51 + by, 22, 28, 4.5, OUTLINE);

  b.fillCapsule(
    lShoulderX,
    shoulderY,
    anim.leftHandX,
    anim.leftHandY,
    3.8,
    OUTLINE
  );
  b.fillCircle(anim.leftHandX, anim.leftHandY, 4.1, OUTLINE);
  b.fillCapsule(
    rShoulderX,
    shoulderY,
    anim.rightHandX,
    anim.rightHandY,
    3.8,
    OUTLINE
  );
  b.fillCircle(anim.rightHandX, anim.rightHandY, 4.1, OUTLINE);

  if (isSit) {
    // Bent lap thighs + dangling shins & feet
    b.fillRoundedRect(37, 74 + by, 22, 9, 3, OUTLINE);
    b.fillCapsule(lHipX, 79 + by, lLegX, lLegBottom - 2, 4.2, OUTLINE);
    b.fillRoundedRect(37, lLegBottom - 4, 9, 5, 2, OUTLINE);
    b.fillCapsule(rHipX, 79 + by, rLegX, rLegBottom - 2, 4.2, OUTLINE);
    b.fillRoundedRect(49, rLegBottom - 4, 9, 5, 2, OUTLINE);
  } else {
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 2, 4.4, OUTLINE);
    b.fillRoundedRect(38 + lDx, lLegBottom - 4, 9, 5, 2, OUTLINE);
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 2, 4.4, OUTLINE);
    b.fillRoundedRect(48 + rDx, rLegBottom - 4, 9, 5, 2, OUTLINE);
  }

  // PASS 2: Unified Skin Fill
  b.fillRoundedRect(
    44,
    46 + by,
    8,
    8,
    1.5,
    skin.shade
  );
  b.fillRoundedRect(38, 52 + by, 20, 26, 3.6, skin.base);

  b.fillCapsule(
    lShoulderX,
    shoulderY,
    anim.leftHandX,
    anim.leftHandY,
    2.7,
    skin.base
  );
  b.fillCircle(anim.leftHandX, anim.leftHandY, 3.0, skin.base);
  b.fillCapsule(
    rShoulderX,
    shoulderY,
    anim.rightHandX,
    anim.rightHandY,
    2.7,
    skin.base
  );
  b.fillCircle(anim.rightHandX, anim.rightHandY, 3.0, skin.base);

  if (isSit) {
    b.fillRoundedRect(38, 75 + by, 20, 7, 2.5, skin.base);
    b.fillCapsule(lHipX, 79 + by, lLegX, lLegBottom - 4, 3.1, skin.base);
    b.fillRoundedRect(38, lLegBottom - 3, 7, 3, 1.5, skin.base);
    b.fillCapsule(rHipX, 79 + by, rLegX, rLegBottom - 4, 3.1, skin.base);
    b.fillRoundedRect(50, rLegBottom - 3, 7, 3, 1.5, skin.base);
    // Seated knee-fold shadow separator
    b.rect(39, 80 + by, 18, 1, skin.shade);
    b.rect(47, 76 + by, 2, 6, OUTLINE);
  } else {
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 4, 3.3, skin.base);
    b.fillRoundedRect(39 + lDx, lLegBottom - 3, 7, 3, 1.5, skin.base);
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 4, 3.3, skin.base);
    b.fillRoundedRect(49 + rDx, rLegBottom - 3, 7, 3, 1.5, skin.base);

    b.rect(39, 73 + by, 18, 5, skin.base);
    b.rect(47, 77 + by, 2, 3, OUTLINE);
  }

  if (!isBack) {
    b.rect(40, 53 + by, 16, 2, skin.light);
    b.px(42, 60 + by, skin.shade);
    b.px(53, 60 + by, skin.shade);
    b.rect(40, 74 + by, 16, 2, skin.shade);
  } else {
    b.rect(41, 55 + by, 4, 4, skin.shade);
    b.rect(50, 55 + by, 4, 4, skin.shade);
    b.rect(47, 54 + by, 2, 18, skin.shade);
  }

  b.px(anim.leftHandX + 1, anim.leftHandY + 1, skin.shade);
  b.px(anim.rightHandX - 1, anim.rightHandY + 1, skin.shade);
  b.rect((isSit ? 39 : 40) + lDx, 86 + by + anim.leftLegDy, 5, 1, skin.shade);
  b.rect((isSit ? 51 : 50) + rDx, 86 + by + anim.rightLegDy, 5, 1, skin.shade);
  b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 1, 5, 1, skin.shade);
  b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 1, 5, 1, skin.shade);

  // Separate bare torso/belly skin from bare arms below armpit before bottoms & tops layer over
  const baseArmpitY = 60 + by;
  const baseTorsoSideBottom = (isSit ? 76 : 74) + by;
  const lStartY = anim.leftHandY < baseArmpitY ? 58 + by : baseArmpitY;
  const rStartY = anim.rightHandY < baseArmpitY ? 58 + by : baseArmpitY;
  if (anim.leftHandX <= 39 && lStartY < baseTorsoSideBottom) {
    b.rect(37, lStartY, 1, baseTorsoSideBottom - lStartY, OUTLINE);
    if (config.topId === 'none' && anim.leftHandY >= baseArmpitY) {
      b.px(38, baseArmpitY - 1, skin.shade);
      b.px(38, baseArmpitY, skin.shade);
    }
  }
  if (anim.rightHandX >= 56 && rStartY < baseTorsoSideBottom) {
    b.rect(58, rStartY, 1, baseTorsoSideBottom - rStartY, OUTLINE);
    if (config.topId === 'none' && anim.rightHandY >= baseArmpitY) {
      b.px(57, baseArmpitY - 1, skin.shade);
      b.px(57, baseArmpitY, skin.shade);
    }
  }

  // PASS 3A: Bottoms
  if (config.bottomId === 'none') {
    b.rect(38, 72 + by, 20, 5, '#F8FAFC');
    b.rect(38, 72 + by, 20, 1, '#CBD5E1');
    b.rect(39, 77 + by, 7, 3, '#E2E8F0');
    b.rect(50, 77 + by, 7, 3, '#E2E8F0');
    b.rect(46, 77 + by, 4, 1, '#CBD5E1');
    b.rect(47, 78 + by, 2, 2, OUTLINE);
  } else if (config.bottomId === 'winter_gala_pants') {
    b.rect(39, 73 + by, 18, 6, '#1E293B');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.3, '#1E293B');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.3, '#1E293B');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#0F172A');
      b.rect(40, 82 + by, 2, 6, '#334155');
      b.rect(53, 82 + by, 2, 6, '#334155');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 79 + by, 2, 10, '#334155');
      b.rect(52 + Math.round(rDx * 0.5), 79 + by, 2, 10, '#334155');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'starter_shorts') {
    b.rect(38, 72 + by, 20, 6, '#334155');
    b.rect(39, 78 + by, 7, 5, '#334155');
    b.rect(50, 78 + by, 7, 5, '#334155');
    b.rect(47, 78 + by, 2, 5, OUTLINE);
  } else if (config.bottomId === 'denim_jeans') {
    b.rect(39, 72 + by, 18, 6, '#1D4ED8');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.3, '#1D4ED8');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.3, '#1D4ED8');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#1E3A8A');
      b.rect(40, 82 + by, 2, 6, '#3B82F6');
      b.rect(53, 82 + by, 2, 6, '#3B82F6');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 2, 11, '#3B82F6');
      b.rect(52 + Math.round(rDx * 0.5), 78 + by, 2, 11, '#3B82F6');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'cream_joggers') {
    b.rect(39, 72 + by, 18, 6, '#E2E8F0');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.3, '#E2E8F0');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.3, '#E2E8F0');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#CBD5E1');
    }
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 6, 5, 2, '#94A3B8');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 6, 5, 2, '#94A3B8');
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'snow_prince_pants') {
    // Crisp pure snow-white aristocratic trousers with subtle ice/gold piping
    b.rect(39, 73 + by, 18, 6, '#FFFFFF');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.3, '#FFFFFF');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.3, '#FFFFFF');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#CBD5E1');
      b.rect(39, 82 + by, 1, 6, '#BAE6FD');
      b.rect(55, 82 + by, 1, 6, '#BAE6FD');
      b.rect(41, 82 + by, 2, 6, '#E2E8F0');
      b.rect(52, 82 + by, 2, 6, '#E2E8F0');
    } else {
      b.rect(40 + Math.round(lDx * 0.5), 77 + by, 1, 12, '#BAE6FD');
      b.rect(55 + Math.round(rDx * 0.5), 77 + by, 1, 12, '#BAE6FD');
      b.rect(42 + Math.round(lDx * 0.5), 79 + by, 2, 10, '#E2E8F0');
      b.rect(51 + Math.round(rDx * 0.5), 79 + by, 2, 10, '#E2E8F0');
      // Crisp gold cuff piping above boots
      b.rect(40 + lDx, lLegBottom - 7, 5, 1, '#FACC15');
      b.rect(50 + rDx, rLegBottom - 7, 5, 1, '#FACC15');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'pleated_shorts') {
    b.rect(38, 72 + by, 20, 6, '#78350F');
    b.rect(38, 72 + by, 20, 2, '#451A03');
    if (!isBack) {
      b.rect(46, 72 + by, 4, 2, '#FACC15');
    }
    b.rect(39, 78 + by, 7, 5, '#78350F');
    b.rect(50, 78 + by, 7, 5, '#78350F');
    b.rect(41, 76 + by, 1, 6, '#92400E');
    b.rect(54, 76 + by, 1, 6, '#92400E');
    b.rect(39, 82 + by, 7, 1, '#451A03');
    b.rect(50, 82 + by, 7, 1, '#451A03');
    b.rect(47, 78 + by, 2, 5, OUTLINE);
  } else if (config.bottomId === 'academy_skirt') {
    // Crisp white knee-high school socks with navy stripe
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 10, 5, 6, '#FFFFFF');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 10, 5, 6, '#FFFFFF');
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 10, 5, 1, '#1E3A8A');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 10, 5, 1, '#1E3A8A');
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 6, 5, 1, '#CBD5E1');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 6, 5, 1, '#CBD5E1');

    // Cozy dark inner shorts underneath skirt
    b.rect(39, 73 + by, 18, 4, '#0F172A');
    b.rect(47, 77 + by, 2, 2, OUTLINE);
    const maxSkirtRow = isSit ? 8 : 13;
    for (let row = 0; row <= maxSkirtRow; row++) {
      const y = 71 + by + row;
      const spread = Math.floor(row / 2.4);
      const xL = 37 - spread;
      const xR = 58 + spread;
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row === maxSkirtRow) continue;
      if (row <= 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#172554');
      } else if (row === maxSkirtRow - 2) {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#E2E8F0');
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#1E3A8A');
        const off = Math.floor(row / 4);
        b.px(42 - off, y, '#172554');
        b.px(47, y, '#172554');
        b.px(53 + off, y, '#172554');
        b.px(44 - off, y, '#2563EB');
        b.px(51 + off, y, '#2563EB');
      }
    }
  } else if (config.bottomId === 'winter_gala_skirt') {
    // Cozy dark inner shorts/tights underneath skirt
    b.rect(39, 73 + by, 18, 5, '#1E293B');
    b.rect(47, 77 + by, 2, 3, OUTLINE);
    const maxSkirtRow = isSit ? 9 : 15;
    for (let row = 0; row <= maxSkirtRow; row++) {
      const y = 71 + by + row;
      const spread = Math.floor(row / 2.3);
      const xL = 37 - spread;
      const xR = 58 + spread;
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row === maxSkirtRow) continue;
      if (row >= maxSkirtRow - 2) {
        b.rect(
          xL + 1,
          y,
          xR - xL - 1,
          1,
          row === maxSkirtRow - 2 ? '#E2E8F0' : '#FFFFFF'
        );
      } else if (row <= 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#1E293B');
        if (!isBack) {
          b.rect(46, y, 4, 1, '#FACC15');
        }
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#DC2626');
        // Pleat shading & soft highlights
        const off = Math.floor(row / 4);
        b.px(42 - off, y, '#991B1B');
        b.px(47, y, '#991B1B');
        b.px(53 + off, y, '#991B1B');
        b.px(44 - off, y, '#EF4444');
        b.px(51 + off, y, '#EF4444');
      }
    }
  } else if (
    config.bottomId === 'ba_ba_male_bottom' ||
    config.bottomId === 'ba_ba_female_bottom'
  ) {
    // Traditional loose black silk Bà ba trousers ending slightly above ankles
    b.rect(39, 72 + by, 18, 6, '#1C1C22');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 6, 3.6, '#1C1C22');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 6, 3.6, '#1C1C22');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#111116');
      b.rect(41, 82 + by, 1, 5, '#32323D');
      b.rect(54, 82 + by, 1, 5, '#32323D');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 1, 10, '#32323D');
      b.rect(54 + Math.round(rDx * 0.5), 78 + by, 1, 10, '#32323D');
      b.rect(39 + lDx, lLegBottom - 6, 6, 1, '#111116');
      b.rect(50 + rDx, rLegBottom - 6, 6, 1, '#111116');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (
    config.bottomId === 'viet_xanh_male_bottom' ||
    config.bottomId === 'viet_xanh_female_bottom'
  ) {
    // Crisp off-white silk trousers underneath Đất Việt Xanh robe
    b.rect(39, 73 + by, 18, 6, '#F1F5F9');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.5, '#F1F5F9');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.5, '#F1F5F9');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#CBD5E1');
      b.rect(40, 82 + by, 2, 5, '#FFFFFF');
      b.rect(53, 82 + by, 2, 5, '#FFFFFF');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 79 + by, 2, 10, '#FFFFFF');
      b.rect(52 + Math.round(rDx * 0.5), 79 + by, 2, 10, '#FFFFFF');
      b.rect(43 + Math.round(lDx * 0.5), 82 + by, 1, 7, '#CBD5E1');
      b.rect(51 + Math.round(rDx * 0.5), 82 + by, 1, 7, '#CBD5E1');
      b.rect(39 + lDx, lLegBottom - 5, 6, 1, '#94A3B8');
      b.rect(50 + rDx, rLegBottom - 5, 6, 1, '#94A3B8');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'viet_do_male_bottom') {
    // Warm ivory-cream wide silk trousers underneath Đất Việt Đỏ male robe
    b.rect(39, 73 + by, 18, 6, '#F5ECE2');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.5, '#F5ECE2');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.5, '#F5ECE2');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#D6C7B6');
      b.rect(40, 82 + by, 2, 5, '#FFFBF7');
      b.rect(53, 82 + by, 2, 5, '#FFFBF7');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 79 + by, 2, 10, '#FFFBF7');
      b.rect(52 + Math.round(rDx * 0.5), 79 + by, 2, 10, '#FFFBF7');
      b.rect(43 + Math.round(lDx * 0.5), 82 + by, 1, 7, '#D6C7B6');
      b.rect(51 + Math.round(rDx * 0.5), 82 + by, 1, 7, '#D6C7B6');
      b.rect(39 + lDx, lLegBottom - 5, 6, 1, '#C4B29E');
      b.rect(50 + rDx, rLegBottom - 5, 6, 1, '#C4B29E');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'viet_do_female_bottom') {
    // Flowing cream pleated inner skirt (váy kem) underneath Đất Việt Đỏ female robe
    b.rect(39, 73 + by, 18, 5, '#F5ECE2');
    b.rect(47, 77 + by, 2, 2, OUTLINE);
    const maxSkirtRow = isSit ? 11 : 17;
    const walkShift = isSit ? 0 : Math.round((anim.leftLegDy + anim.rightLegDy) * 0.35);
    for (let row = 0; row <= maxSkirtRow; row++) {
      const y = 73 + by + walkShift + row;
      const spread = Math.floor(row / 3.2);
      const xL = 37 - spread;
      const xR = 58 + spread;
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row === maxSkirtRow) continue;
      if (row >= maxSkirtRow - 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#E2D3C1');
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#F5ECE2');
        const off = Math.floor(row / 5);
        b.px(41 - off, y, '#D6C7B6');
        b.px(45, y, '#D6C7B6');
        b.px(50, y, '#D6C7B6');
        b.px(54 + off, y, '#D6C7B6');
        b.px(43 - off, y, '#FFFBF7');
        b.px(48, y, '#FFFBF7');
        b.px(52 + off, y, '#FFFBF7');
      }
    }
  } else if (config.bottomId === 'tinh_khoi_female_bottom') {
    // Relaxed wide-leg ivory-cream linen trousers
    b.rect(38, 72 + by, 20, 6, '#F7F2E7');
    b.rect(38, 72 + by, 20, 1, '#D5CCB9');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 4, 3.8, '#F7F2E7');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 4, 3.8, '#F7F2E7');
    if (isSit) {
      b.rect(38, 79 + by, 20, 2, '#DFD7C5');
      b.rect(40, 82 + by, 2, 6, '#FFFFFF');
      b.rect(53, 82 + by, 2, 6, '#FFFFFF');
      b.rect(39, lLegBottom - 5, 5, 1, '#CFC4AC');
      b.rect(51, rLegBottom - 5, 5, 1, '#CFC4AC');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 2, 12, '#FFFFFF');
      b.rect(52 + Math.round(rDx * 0.5), 78 + by, 2, 12, '#FFFFFF');
      b.rect(44 + Math.round(lDx * 0.5), 79 + by, 1, 10, '#E2DAC9');
      b.rect(50 + Math.round(rDx * 0.5), 79 + by, 1, 10, '#E2DAC9');
      b.rect(39 + lDx, lLegBottom - 5, 7, 1, '#CFC4AC');
      b.rect(49 + rDx, rLegBottom - 5, 7, 1, '#CFC4AC');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'tinh_khoi_male_bottom') {
    // Earthy choco-brown relaxed cotton trousers with subtle warm cuff accent
    b.rect(38, 72 + by, 20, 6, '#8B6747');
    b.rect(38, 72 + by, 20, 1, '#694B32');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 4, 3.6, '#8B6747');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 4, 3.6, '#8B6747');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#563C27');
      b.rect(40, 82 + by, 2, 6, '#A6805E');
      b.rect(53, 82 + by, 2, 6, '#A6805E');
      b.rect(39, lLegBottom - 5, 5, 1, '#563C27');
      b.rect(51, rLegBottom - 5, 5, 1, '#563C27');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 2, 12, '#A6805E');
      b.rect(52 + Math.round(rDx * 0.5), 78 + by, 2, 12, '#A6805E');
      b.rect(44 + Math.round(lDx * 0.5), 79 + by, 1, 10, '#694B32');
      b.rect(50 + Math.round(rDx * 0.5), 79 + by, 1, 10, '#694B32');
      // Subtle warm sketch mark near right cuff
      b.px(53 + rDx, rLegBottom - 8, '#D7BA95');
      b.px(54 + rDx, rLegBottom - 7, '#E8D5BA');
      b.rect(39 + lDx, lLegBottom - 5, 7, 1, '#563C27');
      b.rect(49 + rDx, rLegBottom - 5, 7, 1, '#563C27');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (
    config.bottomId === 'ngay_hanh_phuc_male_bottom' ||
    config.bottomId === 'ngay_hanh_phuc_female_bottom'
  ) {
    // Crisp ivory-white silk trousers worn under red brocade Áo dài cưới
    b.rect(39, 73 + by, 18, 6, '#F8FAFC');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.5, '#F8FAFC');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.5, '#F8FAFC');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#CBD5E1');
      b.rect(40, 82 + by, 2, 5, '#FFFFFF');
      b.rect(53, 82 + by, 2, 5, '#FFFFFF');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 79 + by, 2, 10, '#FFFFFF');
      b.rect(52 + Math.round(rDx * 0.5), 79 + by, 2, 10, '#FFFFFF');
      b.rect(43 + Math.round(lDx * 0.5), 82 + by, 1, 7, '#E2E8F0');
      b.rect(51 + Math.round(rDx * 0.5), 82 + by, 1, 7, '#E2E8F0');
      b.rect(39 + lDx, lLegBottom - 5, 6, 1, '#CBD5E1');
      b.rect(50 + rDx, rLegBottom - 5, 6, 1, '#CBD5E1');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'thuong_quan_bottom') {
    // Deep navy silk inner trousers under Thượng Quan court robe
    b.rect(39, 73 + by, 18, 6, '#112257');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.5, '#112257');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.5, '#112257');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#0B173D');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 79 + by, 2, 10, '#1E3A8A');
      b.rect(52 + Math.round(rDx * 0.5), 79 + by, 2, 10, '#1E3A8A');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'phuc_than_bottom') {
    // Deep imperial crimson silk inner trousers under Phúc Thần robe
    b.rect(39, 73 + by, 18, 6, '#7F1D1D');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.5, '#7F1D1D');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.5, '#7F1D1D');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#450A0A');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 79 + by, 2, 10, '#991B1B');
      b.rect(52 + Math.round(rDx * 0.5), 79 + by, 2, 10, '#991B1B');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'tho_dan_male_bottom') {
    // Camel suede tribal trousers matching Thổ dân Male set
    b.rect(38, 72 + by, 20, 6, '#C88840');
    b.rect(38, 72 + by, 20, 1, '#9E6330');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.85, '#A86830');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.85, '#A86830');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.45, '#C88840');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.45, '#C88840');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#A86830');
      b.rect(41, 82 + by, 1, 5, '#DC9D54');
      b.rect(54, 82 + by, 1, 5, '#DC9D54');
    } else {
      b.rect(40 + Math.round(lDx * 0.5), 78 + by, 2, 10, '#DC9D54');
      b.rect(53 + Math.round(rDx * 0.5), 78 + by, 2, 10, '#DC9D54');
      b.rect(43 + Math.round(lDx * 0.5), 80 + by, 1, 7, '#A86830');
      b.rect(51 + Math.round(rDx * 0.5), 80 + by, 1, 7, '#A86830');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'tho_dan_female_bottom') {
    // Dark suede inner modesty shorts underneath the flared tribal skirt
    b.rect(39, 73 + by, 18, 4, '#2E1A12');
    b.rect(47, 77 + by, 2, 2, OUTLINE);
  } else if (config.bottomId === 'tay_bac_male_bottom') {
    // Deep midnight indigo trousers matching Tây Bắc Male set
    b.rect(38, 72 + by, 20, 6, '#151E42');
    b.rect(38, 72 + by, 20, 1, '#0B122A');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.85, '#0B122A');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.85, '#0B122A');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.45, '#151E42');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.45, '#151E42');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#0B122A');
      b.rect(41, 82 + by, 1, 5, '#213468');
      b.rect(54, 82 + by, 1, 5, '#213468');
    } else {
      b.rect(40 + Math.round(lDx * 0.5), 78 + by, 2, 10, '#213468');
      b.rect(53 + Math.round(rDx * 0.5), 78 + by, 2, 10, '#213468');
      b.rect(43 + Math.round(lDx * 0.5), 80 + by, 1, 7, '#0B122A');
      b.rect(51 + Math.round(rDx * 0.5), 80 + by, 1, 7, '#0B122A');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'tay_bac_female_bottom') {
    // Deep plum inner modesty shorts underneath the flared Tây Bắc skirt
    b.rect(39, 73 + by, 18, 4, '#280A3A');
    b.rect(47, 77 + by, 2, 2, OUTLINE);
  } else if (
    drawUnifiedBottomUnder(
      b,
      config,
      by,
      isSit,
      lHipX,
      rHipX,
      lLegX,
      rLegX,
      lLegBottom,
      rLegBottom
    )
  ) {
    // Inner shorts/thigh fill handled by UnifiedOutfitDefinition.bottomUnder
  } else if (config.bottomId === 'cong_so_male_bottom') {
    // Tailored dark charcoal dress trousers with leather belt & silver buckle
    b.rect(39, 72 + by, 18, 7, '#272B30');
    b.rect(38, 72 + by, 20, 2, '#111827');
    b.px(40, 72 + by, '#090D16');
    b.px(44, 72 + by, '#090D16');
    b.px(51, 72 + by, '#090D16');
    b.px(55, 72 + by, '#090D16');
    if (!isBack) {
      b.rect(46, 72 + by, 4, 2, '#CBD5E1');
      b.rect(47, 72 + by, 2, 2, '#475569');
      b.px(46, 72 + by, '#FFFFFF');
    } else {
      b.rect(41, 75 + by, 4, 1, '#3F4652');
      b.rect(51, 75 + by, 4, 1, '#3F4652');
    }
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.45, '#272B30');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.45, '#272B30');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#181B20');
      b.rect(41, 82 + by, 1, 5, '#3B414C');
      b.rect(54, 82 + by, 1, 5, '#3B414C');
      b.rect(39, lLegBottom - 5, 5, 1, '#111827');
      b.rect(51, rLegBottom - 5, 5, 1, '#111827');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 1, 10, '#3B414C');
      b.rect(53 + Math.round(rDx * 0.5), 78 + by, 1, 10, '#3B414C');
      b.rect(39 + lDx, lLegBottom - 6, 6, 2, '#1E2228');
      b.rect(50 + rDx, rLegBottom - 6, 6, 2, '#1E2228');
      b.rect(39 + lDx, lLegBottom - 5, 6, 1, '#111827');
      b.rect(50 + rDx, rLegBottom - 5, 6, 1, '#111827');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'cong_so_female_bottom') {
    // Sleek high-waisted charcoal-black A-line office mini skirt
    b.rect(39, 73 + by, 18, 4, '#0F172A');
    b.rect(47, 77 + by, 2, 2, OUTLINE);
    const maxSkirtRow = isSit ? 7 : 10;
    for (let row = 0; row <= maxSkirtRow; row++) {
      const y = 70 + by + row;
      const spread = Math.floor(row / 3.5);
      const xL = 37 - spread;
      const xR = 58 + spread;
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row === maxSkirtRow) continue;
      if (row <= 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#181B20');
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#272B30');
        b.px(42, y, '#3B414C');
        b.px(53, y, '#3B414C');
        b.px(45, y, '#1E2228');
        b.px(50, y, '#1E2228');
      }
    }
  } else if (config.bottomId === 'gau_nau_male_bottom') {
    // Cozy full-length chocolate brown pajama pants with cream ankle cuffs & bear paw / bear face print
    b.rect(38, 72 + by, 20, 6, '#6E4328');
    b.rect(38, 72 + by, 20, 1, '#4A2B18');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.6, '#6E4328');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.6, '#6E4328');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#4A2B18');
      b.rect(40, 81 + by, 2, 2, '#D9BD98');
      b.px(41, 80 + by, '#E9D7BE');
      b.rect(52, 81 + by, 2, 2, '#D9BD98');
      b.px(53, 80 + by, '#E9D7BE');
      b.rect(39, lLegBottom - 6, 5, 2, '#E9D7BE');
      b.rect(51, rLegBottom - 6, 5, 2, '#E9D7BE');
    } else {
      // Subtle seam folds
      b.rect(44, 78 + by, 1, 6, '#53301B');
      b.rect(50, 78 + by, 1, 6, '#53301B');
      // Cute tan bear paw print on upper left leg
      b.rect(40, 78 + by, 2, 2, '#D9BD98');
      b.px(40, 77 + by, '#E9D7BE');
      b.px(42, 77 + by, '#E9D7BE');
      // Cute tiny bear head print on mid-right leg
      b.px(52, 79 + by, '#D9BD98');
      b.px(54, 79 + by, '#D9BD98');
      b.rect(52, 80 + by, 3, 2, '#E9D7BE');
      b.px(53, 81 + by, '#4A2B18');
      // Lower left bear paw accent
      b.rect(41 + Math.round(lDx * 0.5), 82 + by, 2, 1, '#E9D7BE');
      b.px(40 + Math.round(lDx * 0.5), 81 + by, '#D9BD98');
      b.px(42 + Math.round(lDx * 0.5), 81 + by, '#D9BD98');
      // Crisp cream ankle cuff bands above bear slippers
      b.rect(39 + lDx, lLegBottom - 7, 6, 1, '#F9EFE1');
      b.rect(39 + lDx, lLegBottom - 6, 6, 1, '#D9BD98');
      b.rect(50 + rDx, rLegBottom - 7, 6, 1, '#F9EFE1');
      b.rect(50 + rDx, rLegBottom - 6, 6, 1, '#D9BD98');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'gau_nau_female_bottom') {
    // Cute chocolate brown pajama shorts with cream hem trim & bear paw prints
    b.rect(38, 72 + by, 20, 6, '#6E4328');
    b.rect(38, 72 + by, 20, 1, '#4A2B18');
    const legH = isSit ? 2 : 4;
    b.rect(39, 78 + by, 7, legH, '#6E4328');
    b.rect(50, 78 + by, 7, legH, '#6E4328');
    // Subtle bear paw print on each pajama short leg
    b.rect(41, 76 + by, 2, 2, '#E9D7BE');
    b.px(40, 75 + by, '#D9BD98');
    b.px(42, 75 + by, '#D9BD98');
    b.rect(52, 76 + by, 2, 2, '#E9D7BE');
    b.px(52, 75 + by, '#D9BD98');
    b.px(54, 75 + by, '#D9BD98');
    // Cream pajama shorts hem trim
    const trimY = (isSit ? 78 : 80) + by;
    b.rect(39, trimY, 7, 1, '#F9EFE1');
    b.rect(50, trimY, 7, 1, '#F9EFE1');
    b.rect(39, trimY + 1, 7, 1, '#D9BD98');
    b.rect(50, trimY + 1, 7, 1, '#D9BD98');
    b.rect(47, 77 + by, 2, 5, OUTLINE);
  } else if (config.bottomId === 'hoodie_m_male_bottom') {
    // Wide charcoal-black cargo pants with integrated upper-thigh flap pockets & subtle baggy drape
    b.rect(38, 72 + by, 20, 6, '#24252B');
    b.rect(38, 72 + by, 20, 2, '#18191D');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 4.0, '#24252B');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 4.0, '#24252B');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#18191D');
      b.rect(37, 77 + by, 2, 3, OUTLINE);
      b.rect(38, 77 + by, 2, 3, '#383A44');
      b.rect(57, 77 + by, 2, 3, OUTLINE);
      b.rect(56, 77 + by, 2, 3, '#383A44');
      b.rect(39, lLegBottom - 6, 6, 2, '#18191D');
      b.rect(51, rLegBottom - 6, 6, 2, '#18191D');
    } else {
      // Integrated upper-thigh cargo flap pockets hugging leg contours cleanly
      b.rect(37, 76 + by, 2, 5, OUTLINE);
      b.rect(38, 77 + by, 2, 3, '#383A44');
      b.rect(38, 78 + by, 2, 1, '#18191D');
      b.rect(57, 76 + by, 2, 5, OUTLINE);
      b.rect(56, 77 + by, 2, 3, '#383A44');
      b.rect(56, 78 + by, 2, 1, '#18191D');
      // Leg fabric creases & baggy ankle gather
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 2, 10, '#383A44');
      b.rect(52 + Math.round(rDx * 0.5), 78 + by, 2, 10, '#383A44');
      b.rect(43 + Math.round(lDx * 0.5), 81 + by, 1, 7, '#18191D');
      b.rect(51 + Math.round(rDx * 0.5), 81 + by, 1, 7, '#18191D');
      b.rect(38 + lDx, lLegBottom - 6, 8, 2, '#18191D');
      b.rect(49 + rDx, rLegBottom - 6, 8, 2, '#18191D');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'len_gau_nau_male_bottom') {
    // Relaxed medium-wash blue denim jeans with pale-cream star thigh patch
    b.rect(38, 72 + by, 20, 6, '#6D809E');
    b.rect(38, 72 + by, 20, 1, '#536582');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.7, '#6D809E');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.7, '#6D809E');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#536582');
      if (!isBack) {
        b.px(53, 81 + by, '#FFFBF5');
        b.px(52, 82 + by, '#F5EDE2');
        b.px(54, 82 + by, '#F5EDE2');
      }
      b.rect(39, lLegBottom - 6, 5, 2, '#536582');
      b.rect(51, rLegBottom - 6, 5, 2, '#536582');
    } else {
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 2, 11, '#889DBC');
      b.rect(52 + Math.round(rDx * 0.5), 78 + by, 2, 11, '#889DBC');
      b.rect(44 + Math.round(lDx * 0.5), 80 + by, 1, 8, '#536582');
      b.rect(51 + Math.round(rDx * 0.5), 80 + by, 1, 8, '#536582');
      if (!isBack) {
        // Cute pale-cream star patch on viewer's right thigh
        b.px(53, 79 + by, '#FFFBF5');
        b.rect(52, 80 + by, 3, 1, '#F5EDE2');
        b.px(53, 81 + by, '#FFFBF5');
        b.px(52, 81 + by, '#536582');
        b.px(54, 81 + by, '#536582');
      }
      b.rect(39 + lDx, lLegBottom - 6, 6, 2, '#536582');
      b.rect(50 + rDx, rLegBottom - 6, 6, 2, '#536582');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'be_hoa_female_bottom') {
    // Crisp white ankle socks peeking above sneakers
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 8, 5, 4, '#FFFFFF');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 8, 5, 4, '#FFFFFF');
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 8, 5, 1, '#CBD5E1');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 8, 5, 1, '#CBD5E1');

    // Cozy inner shorts underneath skirt
    b.rect(39, 73 + by, 18, 4, '#1E1B18');
    b.rect(47, 77 + by, 2, 2, OUTLINE);
    const maxSkirtRow = isSit ? 7 : 11;
    for (let row = 0; row <= maxSkirtRow; row++) {
      const y = 70 + by + row;
      const spread = Math.floor(row / 2.6);
      const xL = 37 - spread;
      const xR = 58 + spread;
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row === maxSkirtRow) continue;
      if (row <= 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#D17B86');
      } else if (row === maxSkirtRow - 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#D17B86');
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#EB9AA4');
        const off = Math.floor(row / 4);
        b.px(42 - off, y, '#D17B86');
        b.px(47, y, '#D17B86');
        b.px(53 + off, y, '#D17B86');
        b.px(44 - off, y, '#FAD1D6');
        b.px(51 + off, y, '#FAD1D6');
      }
    }
  } else if (config.bottomId === 'catshirt_male_bottom') {
    // Stone-cream baggy cargo pants with integrated upper-thigh flap pockets & warm highlights
    b.rect(38, 72 + by, 20, 6, '#E5DDD2');
    b.rect(38, 72 + by, 20, 1, '#C7BCB0');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 4.0, '#E5DDD2');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 4.0, '#E5DDD2');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#C7BCB0');
      b.rect(37, 77 + by, 2, 3, OUTLINE);
      b.rect(38, 77 + by, 2, 3, '#F6EFE6');
      b.rect(57, 77 + by, 2, 3, OUTLINE);
      b.rect(56, 77 + by, 2, 3, '#F6EFE6');
      b.rect(39, lLegBottom - 6, 6, 2, '#C7BCB0');
      b.rect(51, rLegBottom - 6, 6, 2, '#C7BCB0');
    } else {
      // Integrated upper-thigh side cargo flap pockets
      b.rect(37, 76 + by, 2, 5, OUTLINE);
      b.rect(38, 77 + by, 2, 3, '#F6EFE6');
      b.rect(38, 78 + by, 2, 1, '#C7BCB0');
      b.rect(57, 76 + by, 2, 5, OUTLINE);
      b.rect(56, 77 + by, 2, 3, '#F6EFE6');
      b.rect(56, 78 + by, 2, 1, '#C7BCB0');
      // Soft fabric fold highlights
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 2, 10, '#F6EFE6');
      b.rect(52 + Math.round(rDx * 0.5), 78 + by, 2, 10, '#F6EFE6');
      b.rect(44 + Math.round(lDx * 0.5), 81 + by, 1, 7, '#C7BCB0');
      b.rect(50 + Math.round(rDx * 0.5), 81 + by, 1, 7, '#C7BCB0');
      b.rect(38 + lDx, lLegBottom - 6, 8, 2, '#C7BCB0');
      b.rect(49 + rDx, rLegBottom - 6, 8, 2, '#C7BCB0');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'xuong_pho_male_bottom') {
    // Crisp white crew socks above street sneakers
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 7, 5, 3, '#FFFFFF');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 7, 5, 3, '#FFFFFF');
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 7, 5, 1, '#CBD5E1');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 7, 5, 1, '#CBD5E1');

    // Wide knee-length charcoal cargo shorts with crisp side straps & white drawcord detail
    b.rect(38, 72 + by, 20, 6, '#23252C');
    b.rect(38, 72 + by, 20, 1, '#16171C');
    const shortH = isSit ? 4 : 6;
    b.rect(38, 78 + by, 8, shortH, '#23252C');
    b.rect(50, 78 + by, 8, shortH, '#23252C');
    b.rect(47, 77 + by, 2, shortH + 1, OUTLINE);
    if (!isSit) {
      // Soft cargo folds & crisp light drawcord strings
      b.rect(41, 77 + by, 2, 6, '#353844');
      b.rect(52, 77 + by, 2, 6, '#353844');
      b.rect(40, 76 + by, 1, 3, '#E2E8F0');
      b.rect(55, 76 + by, 1, 3, '#E2E8F0');
      // Subtle outer cargo pockets & hanging streetwear strap tabs
      b.rect(37, 77 + by, 2, 4, OUTLINE);
      b.rect(38, 78 + by, 1, 2, '#353844');
      b.rect(57, 77 + by, 2, 4, OUTLINE);
      b.rect(57, 78 + by, 1, 2, '#353844');
      b.rect(38, 83 + by, 8, 1, '#16171C');
      b.rect(50, 83 + by, 8, 1, '#16171C');
      b.rect(37, 83 + by, 1, 2, '#1B1D24');
      b.rect(58, 83 + by, 1, 2, '#1B1D24');
    } else {
      b.rect(38, 81 + by, 8, 1, '#16171C');
      b.rect(50, 81 + by, 8, 1, '#16171C');
    }
  } else if (config.bottomId === 'cardigan_tri_thuc_male_bottom') {
    // Wide charcoal-grey preppy cargo trousers with subtle thigh pockets & clean tailored drape
    b.rect(38, 72 + by, 20, 6, '#32343D');
    b.rect(38, 72 + by, 20, 1, '#202229');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.95, '#32343D');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.95, '#32343D');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#202229');
      b.rect(41, 82 + by, 1, 5, '#484B58');
      b.rect(54, 82 + by, 1, 5, '#484B58');
      b.rect(39, lLegBottom - 6, 6, 2, '#202229');
      b.rect(51, rLegBottom - 6, 6, 2, '#202229');
    } else {
      // Sleek integrated thigh cargo seams
      b.rect(37, 76 + by, 2, 5, OUTLINE);
      b.rect(38, 77 + by, 2, 3, '#484B58');
      b.rect(57, 76 + by, 2, 5, OUTLINE);
      b.rect(56, 77 + by, 2, 3, '#484B58');
      // Soft trouser crease & wide flared cuffs
      b.rect(41 + Math.round(lDx * 0.5), 78 + by, 2, 10, '#484B58');
      b.rect(52 + Math.round(rDx * 0.5), 78 + by, 2, 10, '#484B58');
      b.rect(43 + Math.round(lDx * 0.5), 81 + by, 1, 7, '#202229');
      b.rect(51 + Math.round(rDx * 0.5), 81 + by, 1, 7, '#202229');
      b.rect(38 + lDx, lLegBottom - 6, 8, 2, '#202229');
      b.rect(49 + rDx, rLegBottom - 6, 8, 2, '#202229');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'tuoi_tre_male_bottom') {
    // Crisp white ankle socks peeking cleanly
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 7, 5, 3, '#FFFFFF');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 7, 5, 3, '#FFFFFF');
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 7, 5, 1, '#CBD5E1');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 7, 5, 1, '#CBD5E1');

    // Clean matte-black casual everyday shorts
    b.rect(38, 72 + by, 20, 6, '#23252C');
    b.rect(38, 72 + by, 20, 1, '#16171C');
    const legH = isSit ? 3 : 5;
    b.rect(39, 78 + by, 7, legH, '#23252C');
    b.rect(50, 78 + by, 7, legH, '#23252C');
    b.rect(41, 76 + by, 1, legH + 1, '#383B47');
    b.rect(54, 76 + by, 1, legH + 1, '#383B47');
    const hemY = (isSit ? 80 : 82) + by;
    b.rect(39, hemY, 7, 1, '#16171C');
    b.rect(50, hemY, 7, 1, '#16171C');
    b.rect(47, 78 + by, 2, 5, OUTLINE);
  } else if (config.bottomId === 'tuoi_tre_female_bottom') {
    // Crisp white ankle socks
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 8, 5, 4, '#FFFFFF');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 8, 5, 4, '#FFFFFF');
    b.rect((isSit ? 39 : 40) + lDx, lLegBottom - 8, 5, 1, '#CBD5E1');
    b.rect((isSit ? 51 : 50) + rDx, rLegBottom - 8, 5, 1, '#CBD5E1');

    // Inner safety shorts + sleek charcoal-black pleated mini skirt
    b.rect(39, 73 + by, 18, 4, '#111216');
    b.rect(47, 77 + by, 2, 2, OUTLINE);
    const maxSkirtRow = isSit ? 7 : 11;
    for (let row = 0; row <= maxSkirtRow; row++) {
      const y = 70 + by + row;
      const spread = Math.floor(row / 2.7);
      const xL = 37 - spread;
      const xR = 58 + spread;
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row === maxSkirtRow) continue;
      if (row <= 1 || row === maxSkirtRow - 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#17181E');
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, '#262832');
        const off = Math.floor(row / 4);
        b.px(42 - off, y, '#17181E');
        b.px(47, y, '#17181E');
        b.px(53 + off, y, '#17181E');
        b.px(44 - off, y, '#393C4A');
        b.px(51 + off, y, '#393C4A');
      }
    }
  } else if (config.bottomId === 'genz_street_male_bottom') {
    // Wide-leg washed sky-denim cargo pants with subtle cargo pockets & knee stitch
    b.rect(38, 72 + by, 20, 6, '#5E799B');
    b.rect(38, 72 + by, 20, 1, '#415773');
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 4.0, '#5E799B');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 4.0, '#5E799B');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#415773');
      b.rect(41, 82 + by, 1, 5, '#83A1C4');
      b.rect(54, 82 + by, 1, 5, '#83A1C4');
      b.rect(39, lLegBottom - 6, 6, 2, '#415773');
      b.rect(51, rLegBottom - 6, 6, 2, '#415773');
    } else {
      // Integrated side thigh cargo pockets
      b.rect(37, 76 + by, 2, 5, OUTLINE);
      b.rect(38, 77 + by, 2, 3, '#7C99BC');
      b.rect(57, 76 + by, 2, 5, OUTLINE);
      b.rect(56, 77 + by, 2, 3, '#7C99BC');
      // Washed denim highlight & knee dart seam
      b.rect(40 + Math.round(lDx * 0.5), 77 + by, 3, 11, '#7C99BC');
      b.rect(52 + Math.round(rDx * 0.5), 77 + by, 3, 11, '#7C99BC');
      b.rect(40 + Math.round(lDx * 0.5), 82 + by, 5, 1, '#415773');
      b.rect(51 + Math.round(rDx * 0.5), 82 + by, 5, 1, '#415773');
      b.rect(38 + lDx, lLegBottom - 6, 8, 2, '#415773');
      b.rect(49 + rDx, rLegBottom - 6, 8, 2, '#415773');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (config.bottomId === 'genz_y2k_female_bottom') {
    // High-waist charcoal-denim Y2K parachute cargo pants with silver belt & wide drape
    b.rect(38, 70 + by, 20, 8, '#343A46');
    b.rect(38, 70 + by, 20, 1, OUTLINE);
    b.rect(39, 71 + by, 18, 1, '#212630');
    if (!isBack) {
      // Sleek silver Y2K belt buckle at high waist
      b.rect(46, 70 + by, 4, 2, '#E2E8F0');
      b.rect(47, 70 + by, 2, 2, '#94A3B8');
    }
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 4.05, '#343A46');
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 4.05, '#343A46');
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, '#212630');
      b.rect(41, 82 + by, 1, 5, '#4F5869');
      b.rect(54, 82 + by, 1, 5, '#4F5869');
      b.rect(39, lLegBottom - 6, 6, 2, '#212630');
      b.rect(51, rLegBottom - 6, 6, 2, '#212630');
    } else {
      // Side parachute cargo pockets + Y2K seam wash highlights
      b.rect(37, 77 + by, 2, 5, OUTLINE);
      b.rect(38, 78 + by, 2, 3, '#4F5869');
      b.rect(57, 77 + by, 2, 5, OUTLINE);
      b.rect(56, 78 + by, 2, 3, '#4F5869');
      b.rect(40 + Math.round(lDx * 0.5), 77 + by, 2, 11, '#4F5869');
      b.rect(53 + Math.round(rDx * 0.5), 77 + by, 2, 11, '#4F5869');
      b.rect(40 + Math.round(lDx * 0.5), 82 + by, 5, 1, '#212630');
      b.rect(51 + Math.round(rDx * 0.5), 82 + by, 5, 1, '#212630');
      // Subtle wide hem drawstring band
      b.rect(38 + lDx, lLegBottom - 6, 8, 2, '#212630');
      b.rect(49 + rDx, rLegBottom - 6, 8, 2, '#212630');
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (
    config.bottomId === 'cargo_shorts_khaki' ||
    config.bottomId === 'cargo_shorts_olive'
  ) {
    // Quần short túi hộp Pixel HD (Kaki / Rêu) với túi đùi 3D & đường chỉ nổi
    const isOlive = config.bottomId === 'cargo_shorts_olive';
    const base = isOlive ? '#4A5D3F' : '#C2A882';
    const dark = isOlive ? '#33422B' : '#967D59';
    const hi = isOlive ? '#68805A' : '#DFC7A4';
    const belt = isOlive ? '#232B1D' : '#5C4630';

    b.rect(38, 72 + by, 20, 6, base);
    b.rect(38, 72 + by, 20, 2, belt);
    b.px(40, 72 + by, dark);
    b.px(44, 72 + by, dark);
    b.px(51, 72 + by, dark);
    b.px(55, 72 + by, dark);
    if (!isBack) {
      b.rect(46, 72 + by, 4, 2, '#CBD5E1');
      b.rect(47, 72 + by, 2, 2, '#64748B');
    }
    const shortH = isSit ? 4 : 6;
    b.rect(38, 78 + by, 8, shortH, base);
    b.rect(50, 78 + by, 8, shortH, base);
    b.rect(47, 77 + by, 2, shortH + 1, OUTLINE);
    if (!isSit) {
      b.rect(41, 76 + by, 2, 6, hi);
      b.rect(53, 76 + by, 2, 6, hi);
      // Prominent stitched 3D thigh cargo flap pockets
      b.rect(36, 77 + by, 3, 5, OUTLINE);
      b.rect(37, 78 + by, 2, 3, hi);
      b.rect(37, 79 + by, 2, 1, dark);
      b.rect(57, 77 + by, 3, 5, OUTLINE);
      b.rect(57, 78 + by, 2, 3, hi);
      b.rect(57, 79 + by, 2, 1, dark);
      b.rect(38, 83 + by, 8, 1, dark);
      b.rect(50, 83 + by, 8, 1, dark);
    } else {
      b.rect(38, 81 + by, 8, 1, dark);
      b.rect(50, 81 + by, 8, 1, dark);
    }
  } else if (
    config.bottomId === 'sweatpants_black' ||
    config.bottomId === 'sweatpants_brown' ||
    config.bottomId === 'sweatpants_grey'
  ) {
    // Quần nỉ suông form rộng thoải mái (Đen / Nâu / Xám)
    const spec =
      config.bottomId === 'sweatpants_brown'
        ? { base: '#6F4E37', dark: '#4E3423', hi: '#8E684D', cord: '#F5EBDC' }
        : config.bottomId === 'sweatpants_grey'
          ? { base: '#94A3B8', dark: '#64748B', hi: '#CBD5E1', cord: '#F8FAFC' }
          : { base: '#22242C', dark: '#14151B', hi: '#3B3F4C', cord: '#E2E8F0' };

    b.rect(38, 72 + by, 20, 6, spec.base);
    b.rect(38, 72 + by, 20, 2, spec.dark);
    if (!isBack) {
      b.rect(46, 73 + by, 1, 3, spec.cord);
      b.rect(49, 73 + by, 1, 3, spec.cord);
    }
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 5, 3.9, spec.base);
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 5, 3.9, spec.base);
    if (isSit) {
      b.rect(39, 80 + by, 18, 1, spec.dark);
      b.rect(41, 82 + by, 1, 5, spec.hi);
      b.rect(54, 82 + by, 1, 5, spec.hi);
      b.rect(39, lLegBottom - 6, 6, 2, spec.dark);
      b.rect(51, rLegBottom - 6, 6, 2, spec.dark);
    } else {
      // Straight-leg cozy fleece folds & wide open hem
      b.rect(41 + Math.round(lDx * 0.5), 77 + by, 2, 11, spec.hi);
      b.rect(52 + Math.round(rDx * 0.5), 77 + by, 2, 11, spec.hi);
      b.rect(44 + Math.round(lDx * 0.5), 80 + by, 1, 8, spec.dark);
      b.rect(51 + Math.round(rDx * 0.5), 80 + by, 1, 8, spec.dark);
      b.rect(38 + lDx, lLegBottom - 6, 8, 2, spec.dark);
      b.rect(49 + rDx, rLegBottom - 6, 8, 2, spec.dark);
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (
    config.bottomId === 'shorts_black_white_cord' ||
    config.bottomId === 'shorts_white_black_cord'
  ) {
    // Quần short dây rút tương phản (Đen dây trắng / Trắng dây đen)
    const isWhite = config.bottomId === 'shorts_white_black_cord';
    const base = isWhite ? '#F8FAFC' : '#20222A';
    const dark = isWhite ? '#CBD5E1' : '#121318';
    const hi = isWhite ? '#FFFFFF' : '#383C4A';
    const cord = isWhite ? '#181A22' : '#FFFFFF';

    b.rect(38, 72 + by, 20, 6, base);
    b.rect(38, 72 + by, 20, 2, dark);
    const legH = isSit ? 3 : 5;
    b.rect(39, 78 + by, 7, legH, base);
    b.rect(50, 78 + by, 7, legH, base);
    b.rect(41, 76 + by, 1, legH + 1, hi);
    b.rect(54, 76 + by, 1, legH + 1, hi);
    // Contrasting sporty side hem accent
    b.rect(38, 77 + by, 1, legH, cord);
    b.rect(57, 77 + by, 1, legH, cord);
    if (!isBack) {
      // Bold contrasting drawstrings dangling cleanly from center waist!
      b.rect(46, 73 + by, 1, 4, cord);
      b.rect(49, 73 + by, 1, 4, cord);
      b.px(46, 77 + by, hi);
      b.px(49, 77 + by, hi);
    }
    const hemY = (isSit ? 80 : 82) + by;
    b.rect(39, hemY, 7, 1, dark);
    b.rect(50, hemY, 7, 1, dark);
    b.rect(47, 78 + by, 2, 5, OUTLINE);
  } else if (
    config.bottomId === 'flare_pants_black' ||
    config.bottomId === 'flare_pants_white'
  ) {
    // Quần ống loe nữ cạp cao (Đen / Trắng) ôm đùi trên, loe rộng thanh lịch ở gấu quần
    const isWhite = config.bottomId === 'flare_pants_white';
    const base = isWhite ? '#F8FAFC' : '#1E2028';
    const dark = isWhite ? '#CBD5E1' : '#111218';
    const hi = isWhite ? '#FFFFFF' : '#393E4D';

    // High-waist sculpted waistband (y=70..76)
    b.rect(38, 70 + by, 20, 8, base);
    b.rect(38, 70 + by, 20, 1, OUTLINE);
    b.rect(39, 71 + by, 18, 1, dark);
    if (!isBack) {
      b.px(47, 71 + by, isWhite ? '#94A3B8' : '#E2E8F0');
    }
    // Sleek fitted upper thigh tapering down to knee
    b.fillCapsule(lHipX, 76 + by, lLegX, lLegBottom - 8, 3.25, base);
    b.fillCapsule(rHipX, 76 + by, rLegX, rLegBottom - 8, 3.25, base);

    if (isSit) {
      b.rect(39, 80 + by, 18, 1, dark);
      b.rect(41, 82 + by, 1, 5, hi);
      b.rect(54, 82 + by, 1, 5, hi);
      b.rect(37, lLegBottom - 6, 8, 2, base);
      b.rect(50, rLegBottom - 6, 8, 2, base);
    } else {
      // Distinctive A-flare bell cuffs widening from calf to ankle!
      for (let i = 0; i < 6; i++) {
        const yL = lLegBottom - 9 + i;
        const yR = rLegBottom - 9 + i;
        const flare = Math.floor(i / 2); // 0, 0, 1, 1, 2, 2 outward flare!
        b.rect(39 + lDx - flare, yL, 7 + flare, 1, OUTLINE);
        b.rect(40 + lDx - flare, yL, 5 + flare, 1, i >= 4 ? dark : base);
        b.px(42 + lDx, yL, hi);

        b.rect(50 + rDx, yR, 7 + flare, 1, OUTLINE);
        b.rect(51 + rDx, yR, 5 + flare, 1, i >= 4 ? dark : base);
        b.px(53 + rDx, yR, hi);
      }
      // Subtle center vertical seam highlight on upper leg
      b.rect(42 + Math.round(lDx * 0.5), 77 + by, 1, 10, hi);
      b.rect(53 + Math.round(rDx * 0.5), 77 + by, 1, 10, hi);
    }
    b.rect(47, 77 + by, 2, 4, OUTLINE);
  } else if (
    config.bottomId === 'chiffon_skirt_cream' ||
    config.bottomId === 'chiffon_skirt_blush' ||
    config.bottomId === 'chiffon_skirt_black'
  ) {
    // Váy voan nữ bồng bềnh xếp ly rủ mềm mại (Trắng kem / Hồng phấn / Đen)
    const spec =
      config.bottomId === 'chiffon_skirt_blush'
        ? {
            base: '#FBCFE8',
            dark: '#F472B6',
            hi: '#FFF1F7',
            sheer: '#FDF2F8',
            lining: '#F9A8D4',
          }
        : config.bottomId === 'chiffon_skirt_black'
          ? {
              base: '#272934',
              dark: '#14151C',
              hi: '#4A4F63',
              sheer: '#64748B',
              lining: '#111217',
            }
          : {
              base: '#FAF3E6',
              dark: '#DFD2BC',
              hi: '#FFFFFF',
              sheer: '#FFFDF8',
              lining: '#EFE6D5',
            };

    // Inner safety lining
    b.rect(39, 73 + by, 18, 5, spec.lining);
    b.rect(47, 77 + by, 2, 2, OUTLINE);

    const maxSkirtRow = isSit ? 9 : 16;
    const walkShift = isSit ? 0 : Math.round((anim.leftLegDy + anim.rightLegDy) * 0.25);
    for (let row = 0; row <= maxSkirtRow; row++) {
      const y = 70 + by + walkShift + row;
      const spread = Math.floor(row / 2.15);
      const xL = 37 - spread;
      const xR = 58 + spread;
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row === maxSkirtRow) continue;
      if (row <= 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, spec.dark);
      } else if (row >= maxSkirtRow - 2) {
        // Airy sheer ruffled chiffon hem!
        for (let px = xL + 1; px < xR; px++) {
          b.px(
            px,
            y,
            row === maxSkirtRow - 1
              ? px % 3 === 0
                ? spec.hi
                : spec.sheer
              : px % 2 === 0
                ? spec.base
                : spec.hi
          );
        }
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, spec.base);
        const off = Math.floor(row / 3.8);
        b.px(41 - off, y, spec.dark);
        b.px(45, y, spec.dark);
        b.px(50, y, spec.dark);
        b.px(54 + off, y, spec.dark);
        b.px(43 - off, y, spec.hi);
        b.px(48, y, spec.hi);
        b.px(52 + off, y, spec.hi);
      }
    }
  } else if (config.bottomId === 'melody_pink_shorts') {
    // Quần short hồng Melody pastel tươi sáng kèm viền ren trắng & nơ xinh
    const base = '#F9A8D4';
    const dark = '#F472B6';
    const hi = '#FCE7F3';
    const trim = '#FFFFFF';
    const bow = '#EC4899';

    b.rect(38, 72 + by, 20, 6, base);
    b.rect(38, 72 + by, 20, 2, dark);
    const legH = isSit ? 3 : 5;
    b.rect(39, 78 + by, 7, legH, base);
    b.rect(50, 78 + by, 7, legH, base);
    b.rect(41, 76 + by, 1, legH + 1, hi);
    b.rect(54, 76 + by, 1, legH + 1, hi);
    // Crisp white sporty side piping
    b.rect(38, 77 + by, 1, legH, trim);
    b.rect(57, 77 + by, 1, legH, trim);
    if (!isBack) {
      // Cute white & rose-pink waist bow!
      b.rect(45, 73 + by, 6, 2, trim);
      b.rect(47, 73 + by, 2, 2, bow);
      b.px(46, 75 + by, trim);
      b.px(49, 75 + by, trim);
    }
    const hemY = (isSit ? 80 : 82) + by;
    b.rect(39, hemY, 7, 1, trim);
    b.rect(50, hemY, 7, 1, trim);
    b.rect(47, 78 + by, 2, 5, OUTLINE);
  } else if (config.bottomId === 'melody_skirt') {
    // Váy Melody hồng pastel xếp ly bồng nhẹ với viền ren trắng & nơ ngực cạp váy
    const base = '#F9A8D4';
    const dark = '#EC4899';
    const mid = '#F472B6';
    const hi = '#FCE7F3';
    const lace = '#FFFFFF';

    b.rect(39, 73 + by, 18, 5, mid);
    b.rect(47, 77 + by, 2, 2, OUTLINE);

    const maxSkirtRow = isSit ? 9 : 15;
    const walkShift = isSit ? 0 : Math.round((anim.leftLegDy + anim.rightLegDy) * 0.25);
    for (let row = 0; row <= maxSkirtRow; row++) {
      const y = 70 + by + walkShift + row;
      const spread = Math.floor(row / 2.2);
      const xL = 37 - spread;
      const xR = 58 + spread;
      b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
      if (row === maxSkirtRow) continue;
      if (row <= 1) {
        b.rect(xL + 1, y, xR - xL - 1, 1, dark);
      } else if (row >= maxSkirtRow - 2) {
        // Scalloped crisp white lace trim along bottom hem
        for (let px = xL + 1; px < xR; px++) {
          b.px(px, y, row === maxSkirtRow - 1 ? (px % 2 === 0 ? lace : hi) : lace);
        }
      } else {
        b.rect(xL + 1, y, xR - xL - 1, 1, base);
        const off = Math.floor(row / 3.8);
        b.px(41 - off, y, mid);
        b.px(45, y, mid);
        b.px(50, y, mid);
        b.px(54 + off, y, mid);
        b.px(43 - off, y, hi);
        b.px(48, y, hi);
        b.px(52 + off, y, hi);
      }
    }
    if (!isBack) {
      b.rect(45, 71 + by + walkShift, 6, 2, lace);
      b.rect(47, 71 + by + walkShift, 2, 2, dark);
    }
  }

  // PASS 3B: Standalone Shoes or Set-Bundled Shoes (auto-hidden if a standalone shoe is equipped)
  const sxL = (isSit ? 38 : 39) + lDx;
  const sxR = (isSit ? 50 : 49) + rDx;
  if (config.shoesId === 'white_sneakers') {
    b.rect(sxL, lLegBottom - 4, 7, 3, '#475569');
    b.rect(sxL + 1, lLegBottom - 4, 5, 1, '#94A3B8');
    b.rect(sxL, lLegBottom - 1, 7, 1, '#FFFFFF');
    b.rect(sxR, rLegBottom - 4, 7, 3, '#475569');
    b.rect(sxR + 1, rLegBottom - 4, 5, 1, '#94A3B8');
    b.rect(sxR, rLegBottom - 1, 7, 1, '#FFFFFF');
  } else if (config.shoesId === 'brown_loafers') {
    b.rect(sxL, lLegBottom - 4, 7, 3, '#78350F');
    b.rect(sxL + 1, lLegBottom - 4, 5, 1, '#B45309');
    b.rect(sxL + 2, lLegBottom - 3, 3, 1, '#D97706');
    b.rect(sxL, lLegBottom - 1, 7, 1, '#451A03');
    b.rect(sxR, rLegBottom - 4, 7, 3, '#78350F');
    b.rect(sxR + 1, rLegBottom - 4, 5, 1, '#B45309');
    b.rect(sxR + 2, rLegBottom - 3, 3, 1, '#D97706');
    b.rect(sxR, rLegBottom - 1, 7, 1, '#451A03');
  } else if (config.shoesId === 'bear_slippers') {
    const slipRows = isBack ? BEAR_SLIPPER_BACK_ROWS : BEAR_SLIPPER_FRONT_ROWS;
    b.bitmap(
      isSit ? sxL - 1 : sxL - 2,
      lLegBottom - 5,
      slipRows,
      BEAR_SLIPPER_PALETTE
    );
    b.bitmap(sxR - 1, rLegBottom - 5, slipRows, BEAR_SLIPPER_PALETTE);
  } else if (config.shoesId === 'red_high_tops') {
    b.rect(sxL, lLegBottom - 6, 7, 4, '#DC2626');
    b.rect(sxL + 1, lLegBottom - 6, 5, 1, '#EF4444');
    b.rect(sxL, lLegBottom - 2, 7, 2, '#FFFFFF');
    b.rect(sxR, rLegBottom - 6, 7, 4, '#DC2626');
    b.rect(sxR + 1, rLegBottom - 6, 5, 1, '#EF4444');
    b.rect(sxR, rLegBottom - 2, 7, 2, '#FFFFFF');
  } else if (config.shoesId === 'minion_clogs') {
    if (!hasLoadedUnifiedHiResShoes(config)) {
      if (isBack) {
        const rightRows = MINION_CLOG_BACK_ROWS.map((row) =>
          row.split('').reverse().join('')
        );
        b.bitmap(
          isSit ? sxL - 1 : sxL - 2,
          lLegBottom - 6,
          MINION_CLOG_BACK_ROWS,
          MINION_CLOG_PALETTE
        );
        b.bitmap(sxR - 1, rLegBottom - 6, rightRows, MINION_CLOG_PALETTE);
      } else {
        b.bitmap(
          isSit ? sxL - 1 : sxL - 2,
          lLegBottom - 6,
          MINION_CLOG_LEFT_FRONT_ROWS,
          MINION_CLOG_PALETTE
        );
        b.bitmap(
          sxR - 1,
          rLegBottom - 6,
          MINION_CLOG_RIGHT_FRONT_ROWS,
          MINION_CLOG_PALETTE
        );
      }
    }
  } else if (config.shoesId === 'none') {
    // Every outfit Set includes its matching footwear; selecting any standalone shoe hides this automatically
    if (config.bottomId === 'winter_gala_pants') {
      b.rect(sxL, lLegBottom - 6, 7, 5, '#1E293B');
      b.rect(sxL, lLegBottom - 6, 7, 2, '#E2E8F0');
      b.rect(sxL + 1, lLegBottom - 4, 5, 1, '#475569');
      b.rect(sxL, lLegBottom - 1, 7, 1, '#FFFFFF');
      b.rect(sxR, rLegBottom - 6, 7, 5, '#1E293B');
      b.rect(sxR, rLegBottom - 6, 7, 2, '#E2E8F0');
      b.rect(sxR + 1, rLegBottom - 4, 5, 1, '#475569');
      b.rect(sxR, rLegBottom - 1, 7, 1, '#FFFFFF');
    } else if (config.bottomId === 'winter_gala_skirt') {
      b.rect(sxL, lLegBottom - 6, 7, 5, '#DC2626');
      b.rect(sxL, lLegBottom - 6, 7, 2, '#FFFFFF');
      b.rect(sxL + 1, lLegBottom - 4, 5, 1, '#EF4444');
      b.px(sxL + 3, lLegBottom - 4, '#FACC15');
      b.rect(sxL + 1, lLegBottom - 2, 5, 1, '#991B1B');
      b.rect(sxL, lLegBottom - 1, 7, 1, '#1E293B');
      b.rect(sxR, rLegBottom - 6, 7, 5, '#DC2626');
      b.rect(sxR, rLegBottom - 6, 7, 2, '#FFFFFF');
      b.rect(sxR + 1, rLegBottom - 4, 5, 1, '#EF4444');
      b.px(sxR + 3, rLegBottom - 4, '#FACC15');
      b.rect(sxR + 1, rLegBottom - 2, 5, 1, '#991B1B');
      b.rect(sxR, rLegBottom - 1, 7, 1, '#1E293B');
    } else if (config.bottomId === 'snow_prince_pants') {
      b.rect(sxL, lLegBottom - 7, 7, 6, '#FFFFFF');
      b.rect(sxL, lLegBottom - 7, 7, 2, '#0284C7');
      b.rect(sxL, lLegBottom - 5, 7, 1, '#FACC15');
      b.rect(sxL + 1, lLegBottom - 4, 2, 3, '#E2E8F0');
      b.px(sxL + 3, lLegBottom - 5, '#FEF08A');
      b.rect(sxL, lLegBottom - 1, 7, 1, '#1E293B');
      b.rect(sxR, rLegBottom - 7, 7, 6, '#FFFFFF');
      b.rect(sxR, rLegBottom - 7, 7, 2, '#0284C7');
      b.rect(sxR, rLegBottom - 5, 7, 1, '#FACC15');
      b.rect(sxR + 4, rLegBottom - 4, 2, 3, '#E2E8F0');
      b.px(sxR + 3, rLegBottom - 5, '#FEF08A');
      b.rect(sxR, rLegBottom - 1, 7, 1, '#1E293B');
    } else if (
      config.bottomId === 'pleated_shorts' ||
      config.bottomId === 'academy_skirt'
    ) {
      if (config.bottomId === 'pleated_shorts') {
        b.rect(sxL + 1, lLegBottom - 6, 5, 2, '#FFFFFF');
        b.rect(sxR + 1, rLegBottom - 6, 5, 2, '#FFFFFF');
      }
      b.rect(sxL, lLegBottom - 4, 7, 3, '#5C2B10');
      b.rect(sxL + 1, lLegBottom - 4, 5, 1, '#92400E');
      b.px(sxL + 3, lLegBottom - 3, '#D97706');
      b.rect(sxL, lLegBottom - 1, 7, 1, '#291206');
      b.rect(sxR, rLegBottom - 4, 7, 3, '#5C2B10');
      b.rect(sxR + 1, rLegBottom - 4, 5, 1, '#92400E');
      b.px(sxR + 3, rLegBottom - 3, '#D97706');
      b.rect(sxR, rLegBottom - 1, 7, 1, '#291206');
    } else if (
      config.bottomId === 'ba_ba_male_bottom' ||
      config.bottomId === 'ba_ba_female_bottom'
    ) {
      // Dép lào truyền thống: đế đen, quai chữ V nâu/tím, lộ mũi bàn chân
      const isFemale = config.bottomId === 'ba_ba_female_bottom';
      const strapDark = isFemale ? '#5B345B' : '#3E221A';
      const strapLight = isFemale ? '#906490' : '#6C4848';
      for (const sx of [sxL, sxR]) {
        b.rect(sx, lLegBottom - 3, 7, 1, OUTLINE);
        b.rect(sx, lLegBottom - 2, 7, 1, '#E6CFB2');
        b.rect(sx, lLegBottom - 1, 7, 1, OUTLINE);
        b.rect(sx + 1, lLegBottom - 3, 5, 1, strapDark);
        b.px(sx + 2, lLegBottom - 3, strapLight);
        b.px(sx + 4, lLegBottom - 3, strapLight);
        b.px(sx + 3, lLegBottom - 2, strapDark);
      }
    } else if (config.bottomId === 'viet_xanh_male_bottom') {
      // Hài đen mũi cong viền lụa trắng
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 4, 5, 1, '#F8FAFC');
        b.rect(sx + 1, legB - 3, 5, 2, '#1E293B');
        b.rect(sx + 2, legB - 3, 3, 1, '#475569');
        b.rect(sx, legB - 1, 7, 1, '#0F172A');
      }
    } else if (config.bottomId === 'viet_xanh_female_bottom') {
      // Hài xanh lam viền lụa trắng
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 4, 5, 1, '#F8FAFC');
        b.rect(sx + 1, legB - 3, 5, 2, '#4B72A6');
        b.rect(sx + 2, legB - 3, 3, 1, '#8DB4E2');
        b.rect(sx, legB - 1, 7, 1, '#1E3A5F');
      }
    } else if (config.bottomId === 'viet_do_male_bottom') {
      // Hài gấm đen viền kem
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 4, 5, 1, '#F5ECE2');
        b.rect(sx + 1, legB - 3, 5, 2, '#1E1B18');
        b.rect(sx + 2, legB - 3, 3, 1, '#57534E');
        b.rect(sx, legB - 1, 7, 1, '#0F172A');
      }
    } else if (config.bottomId === 'viet_do_female_bottom') {
      // Hài thêu đỏ viền kem chỉ vàng
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 4, 5, 1, '#FFFBF7');
        b.rect(sx + 1, legB - 3, 5, 2, '#B4282E');
        b.px(sx + 3, legB - 3, '#FACC15');
        b.rect(sx, legB - 1, 7, 1, '#7F1D1D');
      }
    } else if (
      config.bottomId === 'tinh_khoi_male_bottom' ||
      config.bottomId === 'tinh_khoi_female_bottom'
    ) {
      // Cozy choco slide sandals with cream insole
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 1, OUTLINE);
        b.rect(sx + 1, legB - 3, 5, 1, '#5C4030');
        b.px(sx + 3, legB - 3, '#7C5740');
        b.rect(sx + 1, legB - 2, 5, 1, '#E8D3B8');
        b.rect(sx, legB - 1, 7, 1, '#231710');
      }
    } else if (config.bottomId === 'ngay_hanh_phuc_male_bottom') {
      // Hài cưới da nâu đen cổ điển cho chú rể
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 3, 5, 2, '#29201B');
        b.rect(sx + 2, legB - 3, 3, 1, '#57483F');
        b.rect(sx, legB - 1, 7, 1, '#140F0D');
      }
    } else if (config.bottomId === 'ngay_hanh_phuc_female_bottom') {
      // Hài lụa trắng ngọc trai cho cô dâu
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 3, 5, 2, '#F8FAFC');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 1, 7, 1, '#94A3B8');
      }
    } else if (hasUnifiedBoots(config.bottomId)) {
      drawUnifiedBoots(b, config, sxL, sxR, lLegBottom, rLegBottom, isBack);
    } else if (config.bottomId === 'cong_so_male_bottom') {
      // Giày tây da đen bóng công sở Nam
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 3, 5, 2, '#1E2228');
        b.rect(sx + 2, legB - 3, 3, 1, '#475569');
        b.rect(sx, legB - 1, 7, 1, '#090D16');
      }
    } else if (config.bottomId === 'cong_so_female_bottom') {
      // Giày búp bê da đen công sở Nữ (lộ mu bàn chân thanh lịch)
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 3, 5, 2, '#1E2228');
        if (!isBack) {
          b.rect(sx + 2, legB - 4, 3, 1, skin.base);
        }
        b.px(sx + 1, legB - 3, '#475569');
        b.px(sx + 5, legB - 3, '#475569');
        b.rect(sx, legB - 1, 7, 1, '#090D16');
      }
    } else if (
      config.bottomId === 'gau_nau_male_bottom' ||
      config.bottomId === 'gau_nau_female_bottom'
    ) {
      // Dép thú gấu nâu to nhẹ (plush bear slippers)
      const slipRows = isBack ? BEAR_SLIPPER_BACK_ROWS : BEAR_SLIPPER_FRONT_ROWS;
      b.bitmap(
        isSit ? sxL - 1 : sxL - 2,
        lLegBottom - 5,
        slipRows,
        BEAR_SLIPPER_PALETTE
      );
      b.bitmap(sxR - 1, rLegBottom - 5, slipRows, BEAR_SLIPPER_PALETTE);
    } else if (config.bottomId === 'hoodie_m_male_bottom') {
      // Sporty charcoal-black & crisp white sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#1E2026');
        b.rect(sx + 1, legB - 4, 5, 1, '#383A44');
        b.rect(sx + 2, legB - 3, 3, 1, '#F8FAFC');
        b.rect(sx, legB - 2, 7, 1, '#FFFFFF');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (config.bottomId === 'len_gau_nau_male_bottom') {
      // Crisp white minimalist sneakers with dark sole outline
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#F8FAFC');
        b.rect(sx + 1, legB - 4, 5, 1, '#CBD5E1');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 2, 7, 1, '#E2E8F0');
        b.rect(sx, legB - 1, 7, 1, '#1E293B');
      }
    } else if (config.bottomId === 'be_hoa_female_bottom') {
      // Cute pastel-pink & crisp white sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#EB9AA4');
        b.rect(sx + 1, legB - 4, 5, 1, '#F9C4CB');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 2, 7, 1, '#FFFFFF');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (config.bottomId === 'catshirt_male_bottom') {
      // Matte charcoal & white street sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#272930');
        b.rect(sx + 1, legB - 4, 5, 1, '#4A4D58');
        b.rect(sx + 2, legB - 3, 3, 1, '#F8FAFC');
        b.rect(sx, legB - 2, 7, 1, '#FFFFFF');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (config.bottomId === 'xuong_pho_male_bottom') {
      // Black & white sporty streetwear sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#1E2026');
        b.rect(sx + 1, legB - 4, 5, 1, '#3D404B');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 2, 7, 1, '#FFFFFF');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (config.bottomId === 'cardigan_tri_thuc_male_bottom') {
      // Chunky glossy black preppy leather shoes
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#181A20');
        b.rect(sx + 1, legB - 4, 5, 1, '#3A3D48');
        b.rect(sx + 2, legB - 3, 3, 1, '#4D515E');
        b.rect(sx, legB - 1, 7, 1, '#0D0E12');
      }
    } else if (config.bottomId === 'tuoi_tre_male_bottom') {
      // Crisp fresh white & dark-slate casual everyday sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#F8FAFC');
        b.rect(sx + 1, legB - 4, 5, 1, '#334155');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 2, 7, 1, '#E2E8F0');
        b.rect(sx, legB - 1, 7, 1, '#1E293B');
      }
    } else if (config.bottomId === 'tuoi_tre_female_bottom') {
      // Chic black & white everyday sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#22242B');
        b.rect(sx + 1, legB - 4, 5, 1, '#474B59');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 2, 7, 1, '#FFFFFF');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (config.bottomId === 'genz_street_male_bottom') {
      // Chunky retro cream & sage-olive streetwear sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#F8FAFC');
        b.rect(sx + 1, legB - 4, 5, 1, '#5B7360');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 2, 7, 1, '#E2E8F0');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (config.bottomId === 'genz_y2k_female_bottom') {
      // Chunky white & pastel-lilac Y2K platform sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#FFFFFF');
        b.rect(sx + 1, legB - 4, 5, 1, '#B296F2');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 2, 7, 1, '#E2E8F0');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (
      config.bottomId === 'cargo_shorts_khaki' ||
      config.bottomId === 'cargo_shorts_olive' ||
      config.bottomId === 'sweatpants_black' ||
      config.bottomId === 'sweatpants_brown' ||
      config.bottomId === 'sweatpants_grey' ||
      config.bottomId === 'shorts_black_white_cord' ||
      config.bottomId === 'shorts_white_black_cord' ||
      config.bottomId === 'melody_pink_shorts'
    ) {
      // Clean everyday crisp white & slate low-top sneakers
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, '#F8FAFC');
        b.rect(sx + 1, legB - 4, 5, 1, config.bottomId === 'melody_pink_shorts' ? '#F472B6' : '#334155');
        b.rect(sx + 2, legB - 3, 3, 1, '#FFFFFF');
        b.rect(sx, legB - 2, 7, 1, '#E2E8F0');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (
      config.bottomId === 'flare_pants_black' ||
      config.bottomId === 'flare_pants_white'
    ) {
      // Chic modern platform shoes matching flare pants
      const isWhite = config.bottomId === 'flare_pants_white';
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, isWhite ? '#F1F5F9' : '#1E2028');
        b.rect(sx + 1, legB - 4, 5, 1, isWhite ? '#FFFFFF' : '#474B59');
        b.rect(sx, legB - 2, 7, 1, isWhite ? '#CBD5E1' : '#334155');
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    } else if (
      config.bottomId === 'chiffon_skirt_cream' ||
      config.bottomId === 'chiffon_skirt_blush' ||
      config.bottomId === 'chiffon_skirt_black' ||
      config.bottomId === 'melody_skirt'
    ) {
      // Dainty ribbon Mary-Jane flats matching chiffon / Melody skirt
      const main =
        config.bottomId === 'chiffon_skirt_blush' || config.bottomId === 'melody_skirt'
          ? '#EC4899'
          : config.bottomId === 'chiffon_skirt_black'
            ? '#1E2028'
            : '#D6C7B2';
      const hi =
        config.bottomId === 'chiffon_skirt_blush' || config.bottomId === 'melody_skirt'
          ? '#F9A8D4'
          : config.bottomId === 'chiffon_skirt_black'
            ? '#474B59'
            : '#FFFDF8';
      for (const [sx, legB] of [
        [sxL, lLegBottom],
        [sxR, rLegBottom],
      ] as const) {
        b.rect(sx, legB - 4, 7, 3, OUTLINE);
        b.rect(sx + 1, legB - 3, 5, 2, main);
        if (!isBack) {
          b.rect(sx + 2, legB - 4, 3, 1, skin.base);
        }
        b.px(sx + 1, legB - 3, hi);
        b.px(sx + 5, legB - 3, hi);
        b.rect(sx, legB - 1, 7, 1, '#1B120E');
      }
    }
  }

  // PASS 3C: Tops
  if (config.topId === 'starter_tee') {
    b.fillRoundedRect(38, 52 + by, 20, 21, 3, '#F8FAFC');
    b.rect(38, 67 + by, 20, 5, '#F8FAFC');
    b.rect(38, 71 + by, 20, 2, '#CBD5E1');
    if (!isBack) {
      b.rect(43, 52 + by, 10, 2, '#38BDF8');
      b.fillRoundedRect(44, 58 + by, 8, 4, 1, '#38BDF8');
    } else {
      b.rect(43, 52 + by, 10, 2, '#CBD5E1');
    }
    const lxMid = lShoulderX + (anim.leftHandX - lShoulderX) * 0.42;
    const lyMid = shoulderY + (anim.leftHandY - shoulderY) * 0.42;
    const rxMid = rShoulderX + (anim.rightHandX - rShoulderX) * 0.42;
    const ryMid = shoulderY + (anim.rightHandY - shoulderY) * 0.42;
    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 2.8, '#F8FAFC');
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 2.8, '#F8FAFC');
  } else if (config.topId === 'turtleneck_cream') {
    const lxS = lShoulderX + (anim.leftHandX - lShoulderX) * 0.78;
    const lyS = shoulderY + (anim.leftHandY - shoulderY) * 0.78;
    const rxS = rShoulderX + (anim.rightHandX - rShoulderX) * 0.78;
    const ryS = shoulderY + (anim.rightHandY - shoulderY) * 0.78;
    b.fillCapsule(lShoulderX, shoulderY, lxS, lyS, 2.8, '#FEF3C7');
    b.fillCapsule(rShoulderX, shoulderY, rxS, ryS, 2.8, '#FEF3C7');
    b.fillRoundedRect(38, 52 + by, 20, 22, 3, '#FEF3C7');
    b.rect(38, 67 + by, 20, 5, '#FEF3C7');
    b.rect(44, 49 + by, 8, 4, '#FDE68A');
    b.rect(38, 71 + by, 20, 2, '#F59E0B');
  } else if (config.topId === 'hoodie_sky') {
    const lxS = lShoulderX + (anim.leftHandX - lShoulderX) * 0.76;
    const lyS = shoulderY + (anim.leftHandY - shoulderY) * 0.76;
    const rxS = rShoulderX + (anim.rightHandX - rShoulderX) * 0.76;
    const ryS = shoulderY + (anim.rightHandY - shoulderY) * 0.76;
    b.fillCapsule(lShoulderX, shoulderY, lxS, lyS, 2.9, '#38BDF8');
    b.fillCapsule(rShoulderX, shoulderY, rxS, ryS, 2.9, '#38BDF8');
    b.fillRoundedRect(38, 52 + by, 20, 22, 3, '#38BDF8');
    b.rect(38, 67 + by, 20, 6, '#38BDF8');
    if (!isBack) {
      b.fillRoundedRect(42, 63 + by, 12, 7, 2, '#0284C7');
      b.rect(45, 53 + by, 1, 5, '#FFFFFF');
      b.rect(50, 53 + by, 1, 5, '#FFFFFF');
    } else {
      b.fillRoundedRect(40, 52 + by, 16, 6, 2, '#0284C7');
    }
  } else if (config.topId === 'snow_prince_tunic') {
    // Crisp snow-white royal sleeves with ice-blue & gold trim cuffs
    const lxSleeve = lShoulderX + (anim.leftHandX - lShoulderX) * 0.76;
    const lySleeve = shoulderY + (anim.leftHandY - shoulderY) * 0.76;
    const rxSleeve = rShoulderX + (anim.rightHandX - rShoulderX) * 0.76;
    const rySleeve = shoulderY + (anim.rightHandY - shoulderY) * 0.76;
    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.72;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.72;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.72;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.72;

    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 3.8, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 3.8, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 2.8, '#FFFFFF');
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 2.8, '#FFFFFF');
    b.fillCircle(lxCuff, lyCuff, 3.2, OUTLINE);
    b.fillCircle(rxCuff, ryCuff, 3.2, OUTLINE);
    b.fillCircle(lxCuff, lyCuff, 2.3, '#0284C7');
    b.fillCircle(rxCuff, ryCuff, 2.3, '#0284C7');
    b.px(lxCuff, lyCuff, '#FACC15');
    b.px(rxCuff, ryCuff, '#FACC15');

    // Aristocratic snow-white prince tunic
    b.fillRoundedRect(38, 51 + by, 20, 23, 3, '#FFFFFF');
    b.rect(38, 52 + by, 2, 20, '#E2E8F0');
    b.rect(56, 52 + by, 2, 20, '#E2E8F0');
    // Royal gold shoulder epaulets
    b.fillRoundedRect(35, 51 + by, 6, 3, 1, OUTLINE);
    b.rect(36, 52 + by, 4, 2, '#FACC15');
    b.px(37, 52 + by, '#FEF08A');
    b.fillRoundedRect(55, 51 + by, 6, 3, 1, OUTLINE);
    b.rect(56, 52 + by, 4, 2, '#FACC15');
    b.px(57, 52 + by, '#FEF08A');

    if (!isBack) {
      // High noble collar & ice-sapphire cravat brooch
      b.rect(43, 49 + by, 10, 4, '#FFFFFF');
      b.rect(44, 50 + by, 8, 2, '#BAE6FD');
      b.rect(45, 52 + by, 6, 6, '#E0F2FE');
      b.rect(46, 52 + by, 4, 5, '#0284C7');
      b.rect(46, 52 + by, 4, 2, '#FACC15');
      b.px(47, 53 + by, '#38BDF8');
      b.px(48, 52 + by, '#FFFFFF');
      // Diagonal royal gold aiguillette braid + double buttons
      b.px(40, 56 + by, '#FACC15');
      b.px(41, 57 + by, '#FEF08A');
      b.px(42, 58 + by, '#FACC15');
      b.px(43, 59 + by, '#FEF08A');
      b.px(44, 60 + by, '#FACC15');
      b.rect(45, 60 + by, 1, 10, '#CBD5E1');
      b.rect(50, 60 + by, 1, 10, '#CBD5E1');
      b.px(46, 61 + by, '#FACC15');
      b.px(49, 61 + by, '#FACC15');
      b.px(46, 65 + by, '#FACC15');
      b.px(49, 65 + by, '#FACC15');
      // Royal belt & gold hem trim
      b.rect(38, 69 + by, 20, 3, '#0284C7');
      b.rect(46, 69 + by, 4, 3, '#FACC15');
      b.px(47, 70 + by, '#FEF08A');
      b.rect(39, 73 + by, 18, 1, '#FACC15');
    } else {
      b.rect(43, 50 + by, 10, 3, '#E0F2FE');
      b.rect(43, 54 + by, 1, 15, '#CBD5E1');
      b.rect(52, 54 + by, 1, 15, '#CBD5E1');
      b.rect(38, 69 + by, 20, 3, '#0284C7');
      b.rect(46, 69 + by, 4, 3, '#FACC15');
    }
  } else if (config.topId === 'vest_shirt') {
    // Crisp white shirt cuffs peeking cleanly at the wrists under tailored navy blazer sleeves
    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.77;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.77;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.77;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.77;
    const lxSleeve = lShoulderX + (anim.leftHandX - lShoulderX) * 0.66;
    const lySleeve = shoulderY + (anim.leftHandY - shoulderY) * 0.66;
    const rxSleeve = rShoulderX + (anim.rightHandX - rShoulderX) * 0.66;
    const rySleeve = shoulderY + (anim.rightHandY - shoulderY) * 0.66;
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 2.7, '#FFFFFF');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 2.7, '#FFFFFF');
    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 3.0, '#1E3A8A');
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 3.0, '#1E3A8A');

    b.fillRoundedRect(38, 52 + by, 20, 21, 3, '#1E3A8A');
    b.rect(38, 66 + by, 20, 7, '#1E3A8A');
    if (!isBack) {
      // Structured blazer lapels + crisp white shirt V + striped school tie
      b.rect(40, 54 + by, 2, 16, '#172554');
      b.rect(54, 54 + by, 2, 16, '#172554');
      b.rect(44, 52 + by, 8, 8, '#FFFFFF');
      b.rect(45, 59 + by, 6, 3, '#FFFFFF');
      b.rect(47, 53 + by, 2, 9, '#DC2626');
      b.px(47, 55 + by, '#FACC15');
      b.px(48, 58 + by, '#FACC15');
      // Gold academy crest badge & pocket trim
      b.rect(51, 59 + by, 3, 3, '#FACC15');
      b.px(52, 60 + by, '#FEF08A');
      b.rect(40, 65 + by, 4, 1, '#93C5FD');
      b.px(47, 65 + by, '#FACC15');
      b.px(47, 69 + by, '#FACC15');
      b.rect(39, 72 + by, 18, 1, '#FACC15');
    } else {
      // Clean tailored blazer back without strap-like waist bars
      b.rect(43, 52 + by, 10, 2, '#FFFFFF');
      b.rect(47, 55 + by, 2, 14, '#172554');
      b.rect(42, 56 + by, 1, 13, '#172554');
      b.rect(53, 56 + by, 1, 13, '#172554');
      b.rect(39, 71 + by, 18, 1, '#172554');
    }
  } else if (config.topId === 'academy_blouse') {
    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.77;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.77;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.77;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.77;
    const lxSleeve = lShoulderX + (anim.leftHandX - lShoulderX) * 0.67;
    const lySleeve = shoulderY + (anim.leftHandY - shoulderY) * 0.67;
    const rxSleeve = rShoulderX + (anim.rightHandX - rShoulderX) * 0.67;
    const rySleeve = shoulderY + (anim.rightHandY - shoulderY) * 0.67;
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 2.7, '#FFFFFF');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 2.7, '#FFFFFF');
    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 3.0, '#1E3A8A');
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 3.0, '#1E3A8A');

    // Fitted navy academy blazer ending squarely at skirt waist (zero corner skin bleed)
    b.fillRoundedRect(38, 52 + by, 20, 20, 3, '#1E3A8A');
    b.rect(38, 66 + by, 20, 6, '#1E3A8A');
    if (!isBack) {
      // Crisp white Peter-Pan / sailor collar
      b.rect(42, 52 + by, 12, 4, '#FFFFFF');
      b.rect(44, 55 + by, 8, 4, '#FFFFFF');
      b.rect(41, 53 + by, 2, 2, '#E2E8F0');
      b.rect(53, 53 + by, 2, 2, '#E2E8F0');
      // Crimson academy ribbon bow tie with gold pin
      b.rect(44, 56 + by, 8, 2, '#DC2626');
      b.rect(45, 58 + by, 2, 3, '#991B1B');
      b.rect(49, 58 + by, 2, 3, '#991B1B');
      b.rect(47, 56 + by, 2, 2, '#FACC15');
      // Gold crest pin + blazer buttons
      b.rect(52, 59 + by, 3, 3, '#FACC15');
      b.px(53, 60 + by, '#FEF08A');
      b.px(47, 63 + by, '#FACC15');
      b.px(47, 67 + by, '#FACC15');
      b.rect(39, 69 + by, 18, 2, '#172554');
    } else {
      // Classic white sailor collar flap on upper back
      b.fillRoundedRect(39, 52 + by, 18, 6, 1, '#FFFFFF');
      b.rect(40, 56 + by, 16, 1, '#1E3A8A');
      b.rect(47, 59 + by, 2, 11, '#172554');
      b.rect(39, 70 + by, 18, 1, '#172554');
    }
  } else if (config.topId === 'winter_gala_coat') {
    const lxSleeve = lShoulderX + (anim.leftHandX - lShoulderX) * 0.76;
    const lySleeve = shoulderY + (anim.leftHandY - shoulderY) * 0.76;
    const rxSleeve = rShoulderX + (anim.rightHandX - rShoulderX) * 0.76;
    const rySleeve = shoulderY + (anim.rightHandY - shoulderY) * 0.76;
    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.72;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.72;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.72;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.72;

    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 3.8, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 3.8, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 2.8, '#DC2626');
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 2.8, '#DC2626');
    b.fillCircle(lxCuff, lyCuff, 3.5, OUTLINE);
    b.fillCircle(rxCuff, ryCuff, 3.5, OUTLINE);
    b.fillCircle(lxCuff, lyCuff, 2.6, '#FFFFFF');
    b.fillCircle(rxCuff, ryCuff, 2.6, '#FFFFFF');
    b.px(lxCuff, lyCuff + 1, '#CBD5E1');
    b.px(rxCuff, ryCuff + 1, '#CBD5E1');

    b.fillRoundedRect(38, 52 + by, 20, 22, 3, '#DC2626');
    if (!isBack) {
      b.rect(44, 52 + by, 8, 9, '#FFFFFF');
      b.rect(46, 53 + by, 4, 8, '#DC2626');
      b.rect(47, 54 + by, 2, 2, '#FCA5A5');
      b.rect(42, 58 + by, 12, 16, '#1E293B');
      b.rect(45, 58 + by, 6, 4, '#FFFFFF');
      b.rect(46, 58 + by, 4, 5, '#DC2626');
      b.rect(42, 58 + by, 2, 16, '#FFFFFF');
      b.rect(52, 58 + by, 2, 16, '#FFFFFF');
      b.px(47, 65 + by, '#FACC15');
      b.px(47, 69 + by, '#FACC15');
      b.px(43, 68 + by, '#FACC15');
      b.px(44, 70 + by, '#FACC15');
      b.px(45, 71 + by, '#FDE047');
      b.px(46, 71 + by, '#FACC15');
    } else {
      b.rect(43, 55 + by, 2, 18, '#991B1B');
      b.rect(50, 55 + by, 2, 18, '#991B1B');
      b.rect(38, 67 + by, 20, 3, '#1E293B');
      b.rect(46, 67 + by, 4, 3, '#FACC15');
    }
  } else if (config.topId === 'winter_gala_blouse') {
    const lxSleeve = lShoulderX + (anim.leftHandX - lShoulderX) * 0.76;
    const lySleeve = shoulderY + (anim.leftHandY - shoulderY) * 0.76;
    const rxSleeve = rShoulderX + (anim.rightHandX - rShoulderX) * 0.76;
    const rySleeve = shoulderY + (anim.rightHandY - shoulderY) * 0.76;
    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.72;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.72;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.72;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.72;

    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 3.8, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 3.8, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 2.8, '#DC2626');
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 2.8, '#DC2626');
    b.fillCircle(lxCuff, lyCuff, 3.5, OUTLINE);
    b.fillCircle(rxCuff, ryCuff, 3.5, OUTLINE);
    b.fillCircle(lxCuff, lyCuff, 2.6, '#FFFFFF');
    b.fillCircle(rxCuff, ryCuff, 2.6, '#FFFFFF');
    b.px(lxCuff, lyCuff + 1, '#CBD5E1');
    b.px(rxCuff, ryCuff + 1, '#CBD5E1');

    // Fitted feminine blouse bodice ending squarely at waist (y=72)
    b.fillRoundedRect(38, 52 + by, 20, 20, 3, '#DC2626');
    b.rect(38, 66 + by, 20, 6, '#DC2626');
    if (!isBack) {
      // Cream-white inner blouse bib + navy festive corset panel
      b.rect(44, 52 + by, 8, 7, '#FFFFFF');
      b.rect(42, 58 + by, 12, 13, '#1E293B');
      b.rect(42, 58 + by, 2, 13, '#FFFFFF');
      b.rect(52, 58 + by, 2, 13, '#FFFFFF');
      b.rect(46, 58 + by, 4, 3, '#DC2626');
      // Gold corset buttons & waist ribbon trim
      b.px(47, 63 + by, '#FACC15');
      b.px(48, 63 + by, '#FACC15');
      b.px(47, 66 + by, '#FACC15');
      b.px(48, 66 + by, '#FACC15');
      b.rect(39, 70 + by, 18, 2, '#991B1B');
      b.rect(46, 70 + by, 4, 2, '#FACC15');
    } else {
      b.rect(43, 55 + by, 2, 15, '#991B1B');
      b.rect(50, 55 + by, 2, 15, '#991B1B');
      b.rect(38, 67 + by, 20, 3, '#1E293B');
      b.rect(44, 67 + by, 8, 4, '#DC2626');
      b.rect(46, 68 + by, 4, 2, '#FACC15');
    }
  } else if (
    config.topId === 'ba_ba_male_top' ||
    config.topId === 'ba_ba_female_top' ||
    config.topId === 'viet_xanh_male_top' ||
    config.topId === 'viet_xanh_female_top' ||
    config.topId === 'viet_do_male_top' ||
    config.topId === 'viet_do_female_top'
  ) {
    const outfitId = config.topId.replace(/_top$/, '') as TraditionalOutfitId;
    const isBaBa = outfitId.startsWith('ba_ba');
    const isBlue = outfitId.startsWith('viet_xanh');
    const isRed = outfitId.startsWith('viet_do');

    const sleeveSpec =
      outfitId === 'ba_ba_male'
        ? { main: '#6C4A47', shade: '#48322F', hi: '#825B57', cuff: '#3A2723', cuffHi: '#563C38' }
        : outfitId === 'ba_ba_female'
          ? { main: '#91648C', shade: '#6E486A', hi: '#A87CA3', cuff: '#4B3147', cuffHi: '#865D82' }
          : outfitId === 'viet_xanh_male'
            ? { main: '#39476D', shade: '#242D48', hi: '#54628F', cuff: '#CBD5E1', cuffHi: '#F8FAFC' }
            : outfitId === 'viet_xanh_female'
              ? { main: '#6E99CB', shade: '#4A6F9C', hi: '#8EB7E5', cuff: '#E2E8F0', cuffHi: '#FFFFFF' }
              : { main: '#B13839', shade: '#822225', hi: '#D45450', cuff: '#D97706', cuffHi: '#FACC15' };

    // Richly shaded articulated dynamic sleeves (move cleanly with wave/cheer/cry/walk/sit!)
    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.79;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.79;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.79;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.79;
    const cuffRatio = isBaBa ? 0.73 : 0.71;
    const lxSleeve = lShoulderX + (anim.leftHandX - lShoulderX) * cuffRatio;
    const lySleeve = shoulderY + (anim.leftHandY - shoulderY) * cuffRatio;
    const rxSleeve = rShoulderX + (anim.rightHandX - rShoulderX) * cuffRatio;
    const rySleeve = shoulderY + (anim.rightHandY - shoulderY) * cuffRatio;
    const sleeveRadius = isBaBa ? 3.5 : 3.9;

    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, sleeveRadius, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, sleeveRadius, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, sleeveRadius - 0.9, sleeveSpec.cuff);
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, sleeveRadius - 0.9, sleeveSpec.cuff);
    if (isBlue || isRed) {
      b.fillCircle(lxCuff, lyCuff, 2.0, sleeveSpec.cuffHi);
      b.fillCircle(rxCuff, ryCuff, 2.0, sleeveSpec.cuffHi);
    }
    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, sleeveRadius - 0.7, sleeveSpec.shade);
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, sleeveRadius - 0.7, sleeveSpec.shade);
    b.fillCapsule(lShoulderX, shoulderY - 0.3, lxSleeve + 0.3, lySleeve - 0.3, sleeveRadius - 1.2, sleeveSpec.main);
    b.fillCapsule(rShoulderX, shoulderY - 0.3, rxSleeve - 0.3, rySleeve - 0.3, sleeveRadius - 1.2, sleeveSpec.main);
    b.fillCapsule(lShoulderX - 0.4, shoulderY - 0.7, lxSleeve - 0.2, lySleeve - 0.7, 1.0, sleeveSpec.hi);
    b.fillCapsule(rShoulderX + 0.4, shoulderY - 0.7, rxSleeve + 0.2, rySleeve - 0.7, 1.0, sleeveSpec.hi);

    // Pixel-accurate traditional torso sprite from reference art (upper torso y <= 70; Bà ba full length)
    const torsoSet = TRADITIONAL_TORSO_SPRITES[outfitId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmapFiltered(
      sprite.ox,
      sprite.oy,
      sprite.rows,
      pal,
      0,
      by,
      (_absX, absY) => isBaBa || absY <= 70
    );
  } else if (
    config.topId === 'tinh_khoi_male_top' ||
    config.topId === 'tinh_khoi_female_top'
  ) {
    // HD Cream Linen Tee with dynamic articulated short sleeves + sketch print + crossbody strap
    const isFemale = config.topId === 'tinh_khoi_female_top';
    const lxMid = lShoulderX + (anim.leftHandX - lShoulderX) * 0.46;
    const lyMid = shoulderY + (anim.leftHandY - shoulderY) * 0.46;
    const rxMid = rShoulderX + (anim.rightHandX - rShoulderX) * 0.46;
    const ryMid = shoulderY + (anim.rightHandY - shoulderY) * 0.46;

    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 3.6, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 3.6, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 2.7, '#E5DEC9');
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 2.7, '#E5DEC9');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.4, lxMid - 0.2, lyMid - 0.4, 2.1, '#F7F2E7');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.4, rxMid + 0.2, ryMid - 0.4, 2.1, '#F7F2E7');
    b.fillCircle(lxMid, lyMid, 2.3, '#CFC4AC');
    b.fillCircle(rxMid, ryMid, 2.3, '#CFC4AC');
    b.fillCircle(lxMid, lyMid - 0.5, 1.8, '#FAF6EC');
    b.fillCircle(rxMid, ryMid - 0.5, 1.8, '#FAF6EC');

    // Oversized cozy cream linen tee body
    b.fillRoundedRect(38, 52 + by, 20, 22, 3, '#F7F2E7');
    b.rect(38, 67 + by, 20, 7, '#F7F2E7');
    b.rect(39, 53 + by, 18, 2, '#FFFFFF');
    b.rect(38, 55 + by, 1, 17, '#E5DEC9');
    b.rect(57, 55 + by, 1, 17, '#E5DEC9');
    b.rect(38, 72 + by, 20, 2, '#DDD4C2');
    b.rect(39, 73 + by, 18, 1, '#C4B9A5');

    // Rounded cream crew collar + subtle seam
    b.rect(43, 52 + by, 10, 2, '#DDD4C2');
    b.rect(44, 52 + by, 8, 1, '#FAF6EC');
    b.rect(44, 53 + by, 8, 1, '#CFC4AC');

    // Cute warm-choco sketch motif on tee (bear/flower sketch)
    if (!isBack) {
      b.rect(45, 58 + by, 5, 4, '#EFE6D5');
      b.px(46, 58 + by, '#B98763');
      b.px(49, 58 + by, '#B98763');
      b.rect(46, 59 + by, 4, 2, '#D9AF8B');
      b.px(47, 60 + by, '#9C6B49');
      b.px(49, 60 + by, '#E69F9E');
    } else if (isFemale) {
      b.rect(46, 59 + by, 4, 3, '#EFE6D5');
      b.px(47, 60 + by, '#C89572');
      b.px(48, 61 + by, '#B98763');
    } else {
      // Subtle lower-back motif on male tee
      b.rect(51, 64 + by, 4, 4, '#EFE6D5');
      b.px(52, 65 + by, '#B98763');
      b.px(53, 66 + by, '#9C6B49');
      b.px(52, 67 + by, '#D9AF8B');
    }

    // Crossbody strap (integrated into Tinh Khôi set!)
    // Female front: L shoulder -> R hip; Female back: R shoulder -> L hip
    // Male front: R shoulder -> L hip; Male back: L shoulder -> R hip
    const strapLeftToRight = (isFemale && !isBack) || (!isFemale && isBack);
    const sx0 = strapLeftToRight ? 40.5 : 54.5;
    const sy0 = 52 + by;
    const sx1 = strapLeftToRight ? 54.5 : 40.5;
    const sy1 = (isSit ? 67 : 70) + by;
    b.fillCapsule(sx0, sy0, sx1, sy1, 1.45, '#5A3C26');
    b.fillCapsule(sx0, sy0, sx1, sy1, 0.75, '#C89B6E');
    for (let i = 1; i <= 5; i++) {
      const t = i / 6;
      const dx = Math.round(sx0 + (sx1 - sx0) * t);
      const dy = Math.round(sy0 + (sy1 - sy0) * t);
      b.px(dx, dy, i % 2 === 0 ? '#E5C79E' : '#9C6B49');
    }
  } else if (
    config.topId === 'ngay_hanh_phuc_male_top' ||
    config.topId === 'ngay_hanh_phuc_female_top'
  ) {
    // HD Wedding Crimson Brocade Áo Dài ("Ngày hạnh phúc") with delicate embroidered gold cuffs & pixel-by-pixel torso
    const outfitId: TraditionalOutfitId =
      config.topId === 'ngay_hanh_phuc_female_top'
        ? 'ngay_hanh_phuc_female'
        : 'ngay_hanh_phuc_male';

    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.78;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.78;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.78;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.78;

    const lxBand = lShoulderX + (anim.leftHandX - lShoulderX) * 0.67;
    const lyBand = shoulderY + (anim.leftHandY - shoulderY) * 0.67;
    const rxBand = rShoulderX + (anim.rightHandX - rShoulderX) * 0.67;
    const ryBand = shoulderY + (anim.rightHandY - shoulderY) * 0.67;

    const lxSleeve = lShoulderX + (anim.leftHandX - lShoulderX) * 0.61;
    const lySleeve = shoulderY + (anim.leftHandY - shoulderY) * 0.61;
    const rxSleeve = rShoulderX + (anim.rightHandX - rShoulderX) * 0.61;
    const rySleeve = shoulderY + (anim.rightHandY - shoulderY) * 0.61;

    // Articulated sleeves + crisp crimson sleeve edge + delicate embroidered gold cuff band (no wrist blobs)
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.6, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.6, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.7, '#7B1418');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.7, '#7B1418');

    b.fillCapsule(lShoulderX, shoulderY, lxBand, lyBand, 2.75, '#D97706');
    b.fillCapsule(rShoulderX, shoulderY, rxBand, ryBand, 2.75, '#D97706');
    const lbX = Math.round(lxBand);
    const lbY = Math.round(lyBand);
    const rbX = Math.round(rxBand);
    const rbY = Math.round(ryBand);
    b.rect(lbX - 2, lbY, 5, 1, '#FACC15');
    b.px(lbX - 1, lbY - 1, '#FEF9C3');
    b.px(lbX + 1, lbY - 1, '#FEF9C3');
    b.px(lbX, lbY + 1, '#B45309');
    b.rect(rbX - 2, rbY, 5, 1, '#FACC15');
    b.px(rbX - 1, rbY - 1, '#FEF9C3');
    b.px(rbX + 1, rbY - 1, '#FEF9C3');
    b.px(rbX, rbY + 1, '#B45309');

    b.fillCapsule(lShoulderX, shoulderY, lxSleeve, lySleeve, 2.75, '#9E1C20');
    b.fillCapsule(rShoulderX, shoulderY, rxSleeve, rySleeve, 2.75, '#9E1C20');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxSleeve, lySleeve - 0.3, 2.2, '#BC2428');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxSleeve, rySleeve - 0.3, 2.2, '#BC2428');
    b.fillCapsule(lShoulderX - 0.4, shoulderY - 0.7, lxSleeve - 0.2, lySleeve - 0.7, 0.9, '#EA4C49');
    b.fillCapsule(rShoulderX + 0.4, shoulderY - 0.7, rxSleeve + 0.2, rySleeve - 0.7, 0.9, '#EA4C49');

    const torsoSet = TRADITIONAL_TORSO_SPRITES[outfitId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmapFiltered(
      sprite.ox,
      sprite.oy,
      sprite.rows,
      pal,
      0,
      by,
      (_absX, absY) => absY <= 70
    );
  } else if (hasUnifiedTop(config.topId)) {
    drawUnifiedTop(
      b,
      config,
      by,
      isBack,
      lShoulderX,
      rShoulderX,
      shoulderY,
      anim.leftHandX,
      anim.leftHandY,
      anim.rightHandX,
      anim.rightHandY
    );
  } else if (
    config.topId === 'cong_so_male_top' ||
    config.topId === 'cong_so_female_top'
  ) {
    // Crisp white tailored dress shirt / blouse with articulated cuffed sleeves + HD torso sprite
    const outfitId: HdOutfitSpriteId =
      config.topId === 'cong_so_female_top' ? 'cong_so_female' : 'cong_so_male';

    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.78;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.78;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.78;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.78;

    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.69;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.69;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.69;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.69;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.55, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.55, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.65, '#FFFFFF');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.65, '#FFFFFF');
    b.fillCapsule(lShoulderX, shoulderY, lxCuff + (lxWrist - lxCuff) * 0.25, lyCuff + (lyWrist - lyCuff) * 0.25, 2.6, '#CBD5E1');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff + (rxWrist - rxCuff) * 0.25, ryCuff + (ryWrist - ryCuff) * 0.25, 2.6, '#CBD5E1');
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 2.65, '#E2E8F0');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 2.65, '#E2E8F0');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxCuff, lyCuff - 0.3, 2.15, '#F8FAFC');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxCuff, ryCuff - 0.3, 2.15, '#F8FAFC');
    b.fillCapsule(lShoulderX - 0.4, shoulderY - 0.7, lxCuff - 0.2, lyCuff - 0.7, 0.9, '#FFFFFF');
    b.fillCapsule(rShoulderX + 0.4, shoulderY - 0.7, rxCuff + 0.2, ryCuff - 0.7, 0.9, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES[outfitId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (
    config.topId === 'gau_nau_male_top' ||
    config.topId === 'gau_nau_female_top'
  ) {
    // Cozy chocolate brown Bear Pajama top with articulated cream-cuffed sleeves + ultra-detailed bear patch
    const outfitId: HdOutfitSpriteId =
      config.topId === 'gau_nau_female_top' ? 'gau_nau_female' : 'gau_nau_male';

    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.78;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.78;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.78;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.78;

    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.66;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.66;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.66;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.66;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.7, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.7, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.8, '#E9D7BE');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.8, '#E9D7BE');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.2, lxWrist - 0.2, lyWrist - 0.2, 2.1, '#F9EFE1');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.2, rxWrist + 0.2, ryWrist - 0.2, 2.1, '#F9EFE1');
    b.fillCapsule(lShoulderX, shoulderY, lxCuff + (lxWrist - lxCuff) * 0.22, lyCuff + (lyWrist - lyCuff) * 0.22, 2.75, '#4A2B18');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff + (rxWrist - rxCuff) * 0.22, ryCuff + (ryWrist - ryCuff) * 0.22, 2.75, '#4A2B18');
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 2.75, '#6E4328');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 2.75, '#6E4328');
    b.fillCapsule(lShoulderX - 0.4, shoulderY - 0.6, lxCuff - 0.2, lyCuff - 0.6, 1.0, '#845435');
    b.fillCapsule(rShoulderX + 0.4, shoulderY - 0.6, rxCuff + 0.2, ryCuff - 0.6, 1.0, '#845435');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES[outfitId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'hoodie_m_male_top') {
    // Colorblock navy sleeves with crisp white ribbed cuffs + upper arm crest dot
    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.78;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.78;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.78;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.78;

    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.65;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.65;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.65;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.65;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.7, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.7, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.8, '#CBD5E1');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.8, '#CBD5E1');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.2, lxWrist - 0.2, lyWrist - 0.2, 2.1, '#F8FAFC');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.2, rxWrist + 0.2, ryWrist + 0.2, 2.1, '#F8FAFC');
    b.fillCapsule(lShoulderX, shoulderY, lxCuff + (lxWrist - lxCuff) * 0.18, lyCuff + (lyWrist - lyCuff) * 0.18, 2.75, '#232B42');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff + (rxWrist - rxCuff) * 0.18, ryCuff + (ryWrist - ryCuff) * 0.18, 2.75, '#232B42');
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 2.75, '#2E3956');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 2.75, '#2E3956');
    b.fillCapsule(lShoulderX - 0.4, shoulderY - 0.6, lxCuff - 0.2, lyCuff - 0.6, 1.0, '#425175');
    b.fillCapsule(rShoulderX + 0.4, shoulderY - 0.6, rxCuff + 0.2, ryCuff - 0.6, 1.0, '#425175');
    // Subtle crisp white circular crest dot on outer sleeves
    const lDotX = Math.round(lShoulderX + (lxCuff - lShoulderX) * 0.42) - 1;
    const lDotY = Math.round(shoulderY + (lyCuff - shoulderY) * 0.42);
    const rDotX = Math.round(rShoulderX + (rxCuff - rShoulderX) * 0.42) + 1;
    const rDotY = Math.round(shoulderY + (ryCuff - shoulderY) * 0.42);
    b.px(lDotX, lDotY, '#F8FAFC');
    b.px(rDotX, rDotY, '#F8FAFC');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.hoodie_m_male;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'len_gau_nau_male_top') {
    // Oatmeal-cream cozy knit hoodie sleeves with ribbed cuffs
    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.78;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.78;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.78;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.78;

    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.66;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.66;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.66;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.66;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.7, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.7, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.8, '#C8BCB0');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.8, '#C8BCB0');
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 2.75, '#E5DCD2');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 2.75, '#E5DCD2');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.5, lxCuff - 0.2, lyCuff - 0.5, 1.2, '#F4EDE4');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.5, rxCuff + 0.2, ryCuff - 0.5, 1.2, '#F4EDE4');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.len_gau_nau_male;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'be_hoa_female_top') {
    // Crisp white long sailor blouse sleeves with subtle cuff trim
    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.76;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.76;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.76;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.76;

    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.67;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.67;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.67;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.67;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.6, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.6, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.65, '#CBD5E1');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.65, '#CBD5E1');
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 2.65, '#F1F5F9');
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 2.65, '#F1F5F9');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.5, lxCuff - 0.2, lyCuff - 0.5, 1.1, '#FFFFFF');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.5, rxCuff + 0.2, ryCuff - 0.5, 1.1, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.be_hoa_female;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'catshirt_male_top') {
    // Matte charcoal-black relaxed short sleeves
    const lxMid = lShoulderX + (anim.leftHandX - lShoulderX) * 0.45;
    const lyMid = shoulderY + (anim.leftHandY - shoulderY) * 0.45;
    const rxMid = rShoulderX + (anim.rightHandX - rShoulderX) * 0.45;
    const ryMid = shoulderY + (anim.rightHandY - shoulderY) * 0.45;

    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 3.7, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 3.7, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 2.8, '#2B2D34');
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 2.8, '#2B2D34');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.4, lxMid - 0.2, lyMid - 0.4, 1.2, '#3C3F48');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.4, rxMid + 0.2, ryMid - 0.4, 1.2, '#3C3F48');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.catshirt_male;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'xuong_pho_male_top') {
    // Oversized relaxed crisp white streetwear short sleeves
    const lxMid = lShoulderX + (anim.leftHandX - lShoulderX) * 0.54;
    const lyMid = shoulderY + (anim.leftHandY - shoulderY) * 0.54;
    const rxMid = rShoulderX + (anim.rightHandX - rShoulderX) * 0.54;
    const ryMid = shoulderY + (anim.rightHandY - shoulderY) * 0.54;

    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 3.85, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 3.85, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 2.9, '#E2E8F0');
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 2.9, '#E2E8F0');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxMid - 0.1, lyMid - 0.3, 2.2, '#F8FAFC');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxMid + 0.1, ryMid - 0.3, 2.2, '#F8FAFC');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.6, lxMid - 0.2, lyMid - 0.6, 1.1, '#FFFFFF');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.6, rxMid + 0.2, ryMid - 0.6, 1.1, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.xuong_pho_male;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'cardigan_tri_thuc_male_top') {
    // Crisp white long dress-shirt sleeves under navy preppy vest
    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.74;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.74;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.74;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.74;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.7, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.7, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.75, '#E2E8F0');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.75, '#E2E8F0');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxWrist - 0.1, lyWrist - 0.3, 2.1, '#F8FAFC');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxWrist + 0.1, ryWrist - 0.3, 2.1, '#F8FAFC');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.6, lxWrist - 0.2, lyWrist - 0.6, 1.1, '#FFFFFF');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.6, rxWrist + 0.2, ryWrist - 0.6, 1.1, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.cardigan_tri_thuc_male;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'tuoi_tre_male_top') {
    // Fresh white casual tee short sleeves
    const lxMid = lShoulderX + (anim.leftHandX - lShoulderX) * 0.46;
    const lyMid = shoulderY + (anim.leftHandY - shoulderY) * 0.46;
    const rxMid = rShoulderX + (anim.rightHandX - rShoulderX) * 0.46;
    const ryMid = shoulderY + (anim.rightHandY - shoulderY) * 0.46;

    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 3.65, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 3.65, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 2.75, '#E2E8F0');
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 2.75, '#E2E8F0');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxMid - 0.1, lyMid - 0.3, 2.0, '#FFFFFF');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxMid + 0.1, ryMid - 0.3, 2.0, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.tuoi_tre_male;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'tuoi_tre_female_top') {
    // Sleek black fitted tee short sleeves
    const lxMid = lShoulderX + (anim.leftHandX - lShoulderX) * 0.44;
    const lyMid = shoulderY + (anim.leftHandY - shoulderY) * 0.44;
    const rxMid = rShoulderX + (anim.rightHandX - rShoulderX) * 0.44;
    const ryMid = shoulderY + (anim.rightHandY - shoulderY) * 0.44;

    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 3.55, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 3.55, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 2.65, '#262832');
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 2.65, '#262832');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxMid - 0.1, lyMid - 0.3, 1.2, '#393C4A');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxMid + 0.1, ryMid - 0.3, 1.2, '#393C4A');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.tuoi_tre_female;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'genz_street_male_top') {
    // Dusty sage-olive overshirt sleeves with folded crisp white inner cuffs
    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.74;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.74;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.74;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.74;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.85, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.85, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.9, '#3E5042');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.9, '#3E5042');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxWrist - 0.1, lyWrist - 0.3, 2.2, '#5B7360');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxWrist + 0.1, ryWrist - 0.3, 2.2, '#5B7360');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.6, lxWrist - 0.2, lyWrist - 0.6, 1.15, '#78947D');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.6, rxWrist + 0.2, ryWrist - 0.6, 1.15, '#78947D');
    // Subtle rolled white inner cuff highlight near wrist
    b.fillCapsule(lxWrist, lyWrist - 0.6, lxWrist, lyWrist + 0.4, 2.1, '#FFFFFF');
    b.fillCapsule(rxWrist, ryWrist - 0.6, rxWrist, ryWrist + 0.4, 2.1, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.genz_street_male;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'genz_y2k_female_top') {
    // Pastel lavender-lilac cropped knit sleeves with crisp ribbed wrist cuff
    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.74;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.74;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.74;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.74;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.7, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.7, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.75, '#7C5FC2');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.75, '#7C5FC2');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxWrist - 0.1, lyWrist - 0.3, 2.1, '#B296F2');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxWrist + 0.1, ryWrist - 0.3, 2.1, '#B296F2');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.6, lxWrist - 0.2, lyWrist - 0.6, 1.1, '#D4C3FF');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.6, rxWrist + 0.2, ryWrist - 0.6, 1.1, '#D4C3FF');
    // Y2K ribbed cuff accent near wrist
    b.fillCapsule(lxWrist, lyWrist - 0.6, lxWrist, lyWrist + 0.2, 1.9, '#FFFFFF');
    b.fillCapsule(rxWrist, ryWrist - 0.6, rxWrist, ryWrist + 0.2, 1.9, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.genz_y2k_female;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'tank_white' || config.topId === 'tank_black') {
    // Sleeveless ribbed tank top (bare skin arms & shoulders untouched!)
    const torsoSet = HD_OUTFIT_TORSO_SPRITES[config.topId as HdOutfitSpriteId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (
    config.topId === 'tee_a_black' ||
    config.topId === 'tee_a_white' ||
    config.topId === 'tee_ringer_cream' ||
    config.topId === 'tee_ringer_navy' ||
    config.topId === 'tee_striped_coral' ||
    config.topId === 'melody_tee'
  ) {
    // Modern Pixel HD short-sleeve casual tees (with color-matched sleeve & ringer cuff trim)
    const lxMid = lShoulderX + (anim.leftHandX - lShoulderX) * 0.46;
    const lyMid = shoulderY + (anim.leftHandY - shoulderY) * 0.46;
    const rxMid = rShoulderX + (anim.rightHandX - rShoulderX) * 0.46;
    const ryMid = shoulderY + (anim.rightHandY - shoulderY) * 0.46;

    const sleeveSpec =
      config.topId === 'tee_a_black'
        ? { main: '#242731', hi: '#373B48', cuff: null }
        : config.topId === 'tee_ringer_cream'
          ? { main: '#F5EBDC', hi: '#FFFDF7', cuff: '#6B4226' }
          : config.topId === 'tee_ringer_navy'
            ? { main: '#F8FAFC', hi: '#FFFFFF', cuff: '#1E3A8A' }
            : config.topId === 'tee_striped_coral'
              ? { main: '#E86C5D', hi: '#FFFFFF', cuff: '#FFFFFF' }
              : config.topId === 'melody_tee'
                ? { main: '#F9A8D4', hi: '#FCE7F3', cuff: '#FFFFFF' }
                : { main: '#F8FAFC', hi: '#FFFFFF', cuff: null };

    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 3.65, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 3.65, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxMid, lyMid, 2.75, sleeveSpec.main);
    b.fillCapsule(rShoulderX, shoulderY, rxMid, ryMid, 2.75, sleeveSpec.main);
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxMid - 0.1, lyMid - 0.3, 1.5, sleeveSpec.hi);
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxMid + 0.1, ryMid - 0.3, 1.5, sleeveSpec.hi);
    if (sleeveSpec.cuff) {
      b.fillCircle(lxMid, lyMid, 2.35, sleeveSpec.cuff);
      b.fillCircle(rxMid, ryMid, 2.35, sleeveSpec.cuff);
    }

    const torsoSet = HD_OUTFIT_TORSO_SPRITES[config.topId as HdOutfitSpriteId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (
    config.topId === 'hoodie_black_white' ||
    config.topId === 'hoodie_cream_black'
  ) {
    // Oversized relaxed boxy hoodie sleeves (wide drop-shoulder silhouette + ribbed cuff)
    const isCream = config.topId === 'hoodie_cream_black';
    const base = isCream ? '#F2EAE0' : '#242732';
    const shade = isCream ? '#C4B5A3' : '#161820';
    const hi = isCream ? '#FFFDF9' : '#363B4B';

    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.78;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.78;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.78;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.78;

    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.67;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.67;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.67;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.67;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 4.05, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 4.05, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.1, shade);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.1, shade);
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 3.15, base);
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 3.15, base);
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.5, lxCuff - 0.2, lyCuff - 0.5, 1.5, hi);
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.5, rxCuff + 0.2, ryCuff - 0.5, 1.5, hi);

    const torsoSet = HD_OUTFIT_TORSO_SPRITES[config.topId as HdOutfitSpriteId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (
    config.topId === 'shirt_white_plain' ||
    config.topId === 'shirt_white_black_btn' ||
    config.topId === 'shirt_sky_casual'
  ) {
    // Crisp tailored dress shirt long cuffed sleeves
    const isSky = config.topId === 'shirt_sky_casual';
    const cuffShade = isSky ? '#60A5FA' : '#CBD5E1';
    const sleeveShade = isSky ? '#93C5FD' : '#E2E8F0';
    const sleeveMain = isSky ? '#E0F2FE' : '#F8FAFC';

    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.78;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.78;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.78;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.78;

    const lxCuff = lShoulderX + (anim.leftHandX - lShoulderX) * 0.69;
    const lyCuff = shoulderY + (anim.leftHandY - shoulderY) * 0.69;
    const rxCuff = rShoulderX + (anim.rightHandX - rShoulderX) * 0.69;
    const ryCuff = shoulderY + (anim.rightHandY - shoulderY) * 0.69;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.55, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.55, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.65, '#FFFFFF');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.65, '#FFFFFF');
    b.fillCapsule(
      lShoulderX,
      shoulderY,
      lxCuff + (lxWrist - lxCuff) * 0.25,
      lyCuff + (lyWrist - lyCuff) * 0.25,
      2.6,
      cuffShade
    );
    b.fillCapsule(
      rShoulderX,
      shoulderY,
      rxCuff + (rxWrist - rxCuff) * 0.25,
      ryCuff + (ryWrist - ryCuff) * 0.25,
      2.6,
      cuffShade
    );
    b.fillCapsule(lShoulderX, shoulderY, lxCuff, lyCuff, 2.65, sleeveShade);
    b.fillCapsule(rShoulderX, shoulderY, rxCuff, ryCuff, 2.65, sleeveShade);
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxCuff, lyCuff - 0.3, 2.15, sleeveMain);
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxCuff, ryCuff - 0.3, 2.15, sleeveMain);
    b.fillCapsule(lShoulderX - 0.4, shoulderY - 0.7, lxCuff - 0.2, lyCuff - 0.7, 0.9, '#FFFFFF');
    b.fillCapsule(rShoulderX + 0.4, shoulderY - 0.7, rxCuff + 0.2, ryCuff - 0.7, 0.9, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES[config.topId as HdOutfitSpriteId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  } else if (config.topId === 'croptop_ribbon_pink') {
    // Fitted pastel pink knit long sleeves with dainty white cuff accent
    const lxWrist = lShoulderX + (anim.leftHandX - lShoulderX) * 0.74;
    const lyWrist = shoulderY + (anim.leftHandY - shoulderY) * 0.74;
    const rxWrist = rShoulderX + (anim.rightHandX - rShoulderX) * 0.74;
    const ryWrist = shoulderY + (anim.rightHandY - shoulderY) * 0.74;

    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 3.6, OUTLINE);
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 3.6, OUTLINE);
    b.fillCapsule(lShoulderX, shoulderY, lxWrist, lyWrist, 2.7, '#EC4899');
    b.fillCapsule(rShoulderX, shoulderY, rxWrist, ryWrist, 2.7, '#EC4899');
    b.fillCapsule(lShoulderX - 0.2, shoulderY - 0.3, lxWrist - 0.1, lyWrist - 0.3, 2.1, '#F9A8D4');
    b.fillCapsule(rShoulderX + 0.2, shoulderY - 0.3, rxWrist + 0.1, ryWrist - 0.3, 2.1, '#F9A8D4');
    b.fillCapsule(lShoulderX - 0.3, shoulderY - 0.6, lxWrist - 0.2, lyWrist - 0.6, 1.1, '#FCE7F3');
    b.fillCapsule(rShoulderX + 0.3, shoulderY - 0.6, rxWrist + 0.2, ryWrist - 0.6, 1.1, '#FCE7F3');
    b.fillCircle(lxWrist, lyWrist, 1.8, '#FFFFFF');
    b.fillCircle(rxWrist, ryWrist, 1.8, '#FFFFFF');

    const torsoSet = HD_OUTFIT_TORSO_SPRITES.croptop_ribbon_pink;
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmap(sprite.ox, sprite.oy + by, sprite.rows, pal);
  }

  // PASS 4: Clean underarm / side-torso separation (starts at armpit y=60, NOT at shoulder!)
  const armpitY = 60 + by;
  const hasSkirt =
    config.bottomId === 'winter_gala_skirt' ||
    config.bottomId === 'academy_skirt' ||
    config.bottomId === 'cong_so_female_bottom' ||
    config.bottomId === 'be_hoa_female_bottom' ||
    config.bottomId === 'tuoi_tre_female_bottom' ||
    config.bottomId === 'genz_y2k_female_bottom' ||
    config.bottomId === 'tho_dan_female_bottom' ||
    config.bottomId === 'tay_bac_female_bottom' ||
    config.bottomId === 'chiffon_skirt_cream' ||
    config.bottomId === 'chiffon_skirt_blush' ||
    config.bottomId === 'chiffon_skirt_black' ||
    config.bottomId === 'melody_skirt' ||
    config.topId === 'viet_xanh_male_top' ||
    config.topId === 'viet_xanh_female_top' ||
    config.topId === 'viet_do_male_top' ||
    config.topId === 'viet_do_female_top' ||
    config.topId === 'ngay_hanh_phuc_male_top' ||
    config.topId === 'ngay_hanh_phuc_female_top' ||
    hasUnifiedBottomSkirt(config.bottomId);
  const isBaBaTop =
    config.topId === 'ba_ba_male_top' ||
    config.topId === 'ba_ba_female_top' ||
    config.topId === 'gau_nau_male_top' ||
    config.topId === 'gau_nau_female_top' ||
    config.topId === 'hoodie_m_male_top' ||
    config.topId === 'len_gau_nau_male_top' ||
    config.topId === 'catshirt_male_top' ||
    config.topId === 'xuong_pho_male_top' ||
    config.topId === 'cardigan_tri_thuc_male_top' ||
    config.topId === 'tuoi_tre_male_top' ||
    config.topId === 'genz_street_male_top' ||
    config.topId === 'tee_a_black' ||
    config.topId === 'tee_a_white' ||
    config.topId === 'tee_ringer_cream' ||
    config.topId === 'tee_ringer_navy' ||
    config.topId === 'tee_striped_coral';
  const isHoodieLong =
    config.topId === 'hoodie_black_white' ||
    config.topId === 'hoodie_cream_black';
  const isCroptop = config.topId === 'croptop_ribbon_pink';
  const isTankOrShirt =
    config.topId === 'tank_white' ||
    config.topId === 'tank_black' ||
    config.topId === 'shirt_white_plain' ||
    config.topId === 'shirt_white_black_btn' ||
    config.topId === 'shirt_sky_casual' ||
    config.topId === 'cong_so_male_top' ||
    config.topId === 'cong_so_female_top' ||
    config.topId === 'tho_dan_male_top';
  const isWaistCroppedTop =
    config.topId === 'tho_dan_female_top' ||
    config.topId === 'tay_bac_male_top' ||
    config.topId === 'tay_bac_female_top' ||
    config.topId === 'melody_tee';
  const unifiedTopOpts = getUnifiedTopRenderOptions(config.topId);
  const torsoSideBottom =
    (unifiedTopOpts.torsoSideBottom !== undefined
      ? unifiedTopOpts.torsoSideBottom
      : isCroptop
        ? 67
        : isWaistCroppedTop
          ? 70
          : hasSkirt
            ? 71
            : isTankOrShirt
              ? 72
              : isHoodieLong
                ? 75
                : isBaBaTop
                  ? 74
                  : 76) + by;
  const isCoat = config.topId === 'winter_gala_coat';
  const isBlouse = config.topId === 'winter_gala_blouse';
  const hasTop = config.topId !== 'none';

  if (!unifiedTopOpts.skipSideOutline) {
    if (action !== 'cheer') {
      b.rect(37, armpitY, 1, torsoSideBottom - armpitY, OUTLINE);
      if (!hasTop) {
        b.px(38, armpitY - 1, skin.shade);
        b.px(38, armpitY, skin.shade);
      }
    } else {
      b.rect(37, 58 + by, 1, torsoSideBottom - (58 + by), OUTLINE);
    }

    if (action !== 'cheer' && action !== 'wave') {
      b.rect(58, armpitY, 1, torsoSideBottom - armpitY, OUTLINE);
      if (!hasTop) {
        b.px(57, armpitY - 1, skin.shade);
        b.px(57, armpitY, skin.shade);
      }
    } else {
      b.rect(58, 58 + by, 1, torsoSideBottom - (58 + by), OUTLINE);
    }
  }

  // Winter Gala coat flared tails
  if (isCoat) {
    const maxCoatRow = isSit ? 8 : 15;
    if (!isBack) {
      for (let row = 0; row <= maxCoatRow; row++) {
        const y = 71 + by + row;
        const spread = Math.floor(row / 3);
        const lxOuter = 36 - spread;
        const lxInner = 45 - Math.floor(row / 6);
        b.rect(lxOuter, y, lxInner - lxOuter + 1, 1, OUTLINE);
        b.rect(lxOuter + 1, y, lxInner - lxOuter - 2, 1, '#DC2626');
        b.rect(lxInner - 2, y, 2, 1, '#FFFFFF');
        if (row >= maxCoatRow - 2) {
          b.rect(
            lxOuter + 1,
            y,
            lxInner - lxOuter - 1,
            1,
            row === maxCoatRow ? OUTLINE : '#FFFFFF'
          );
        }

        const rxInner = 50 + Math.floor(row / 6);
        const rxOuter = 59 + spread;
        b.rect(rxInner, y, rxOuter - rxInner + 1, 1, OUTLINE);
        b.rect(rxInner + 2, y, rxOuter - rxInner - 2, 1, '#DC2626');
        b.rect(rxInner + 1, y, 2, 1, '#FFFFFF');
        if (row >= maxCoatRow - 2) {
          b.rect(
            rxInner + 1,
            y,
            rxOuter - rxInner - 1,
            1,
            row === maxCoatRow ? OUTLINE : '#FFFFFF'
          );
        }
      }
      if (!isSit) {
        b.rect(35, 76 + by, 2, 7, '#991B1B');
        b.rect(58, 76 + by, 2, 7, '#991B1B');
      }
    } else {
      for (let row = 0; row <= maxCoatRow; row++) {
        const y = 71 + by + row;
        const spread = Math.floor(row / 3);
        const xL = 36 - spread;
        const xR = 59 + spread;
        b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
        if (row === maxCoatRow) {
          b.rect(xL, y, xR - xL + 1, 1, OUTLINE);
        } else if (row >= maxCoatRow - 3) {
          b.rect(
            xL + 1,
            y,
            xR - xL - 1,
            1,
            row === maxCoatRow - 3 ? '#CBD5E1' : '#FFFFFF'
          );
        } else {
          b.rect(xL + 1, y, xR - xL - 1, 1, '#DC2626');
        }
      }
      if (!isSit) {
        b.rect(42, 73 + by, 2, 10, '#991B1B');
        b.rect(51, 73 + by, 2, 10, '#991B1B');
      }
    }
  }

  // Traditional Vietnamese robes (Đất Việt Xanh & Đất Việt Đỏ) flared lower panels from reference sprites
  if (
    config.topId === 'viet_xanh_male_top' ||
    config.topId === 'viet_xanh_female_top' ||
    config.topId === 'viet_do_male_top' ||
    config.topId === 'viet_do_female_top'
  ) {
    const outfitId = config.topId.replace(/_top$/, '') as TraditionalOutfitId;
    const torsoSet = TRADITIONAL_TORSO_SPRITES[outfitId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmapFiltered(
      sprite.ox,
      sprite.oy,
      sprite.rows,
      pal,
      0,
      by,
      (_absX, absY) => absY >= 71 && (!isSit || absY <= 78)
    );
    if (isSit) {
      if (outfitId === 'viet_do_female' && !isBack) {
        b.rect(35, 79 + by, 9, 1, OUTLINE);
        b.rect(51, 79 + by, 9, 1, OUTLINE);
      } else {
        b.rect(35, 79 + by, 26, 1, OUTLINE);
      }
    }
  }

  // Plush white fur collar shared by Winter Gala coat & blouse
  if (isCoat || isBlouse) {
    b.fillRoundedRect(35, 49 + by, 26, 7, 3, OUTLINE);
    b.fillRoundedRect(36, 50 + by, 24, 5, 2.5, '#E2E8F0');
    b.fillRoundedRect(37, 50 + by, 22, 4, 2, '#FFFFFF');
    if (!isBack) {
      b.rect(44, 52 + by, 8, 5, '#FFFFFF');
      b.rect(46, 53 + by, 4, 4, '#DC2626');
      b.rect(47, 54 + by, 2, 2, '#FACC15');
    }
  }

  // Woven rattan crossbody satchel pouch rendered cleanly over side hem (túi đeo chéo đi kèm set Tinh Khôi)
  if (
    config.topId === 'tinh_khoi_male_top' ||
    config.topId === 'tinh_khoi_female_top'
  ) {
    const isFemale = config.topId === 'tinh_khoi_female_top';
    const bagOnRight = (isFemale && !isBack) || (!isFemale && isBack);
    const bagX = bagOnRight ? 51 : 36;
    const bagY = (isSit ? 64 : 67) + by;
    const bagW = isFemale ? 9 : 10;
    const bagH = isFemale ? 9 : 10;

    b.fillRoundedRect(bagX, bagY, bagW, bagH, 3, '#4A2E1B');
    b.fillRoundedRect(bagX + 1, bagY + 1, bagW - 2, bagH - 2, 2, '#C89B6E');
    // Top flap highlight + woven rattan basketweave texture
    b.rect(bagX + 1, bagY + 1, bagW - 2, 2, '#E5C79E');
    b.rect(bagX + 1, bagY + 3, bagW - 2, 1, '#9C6B49');
    for (let row = 4; row < bagH - 1; row++) {
      for (let col = 1; col < bagW - 1; col++) {
        b.px(
          bagX + col,
          bagY + row,
          (row + col) % 2 === 0 ? '#A67B51' : '#D9B282'
        );
      }
    }
    // Cute wooden toggle button + cozy cream charm peek on flap
    const midCol = bagX + Math.floor(bagW / 2);
    b.px(midCol, bagY + 3, '#5A3C26');
    b.px(bagOnRight ? bagX + 2 : bagX + bagW - 3, bagY + 1, '#FFFFFF');
    b.rect(bagX + 2, bagY + bagH - 2, bagW - 4, 1, '#7C4D30');
  }

  // Cute white bunny-face crossbody pouch rendered cleanly over side skirt/hem (set Bé hoa)
  if (config.topId === 'be_hoa_female_top') {
    const bagOnRight = !isBack;
    const bagX = bagOnRight ? 52 : 35;
    const bagY = (isSit ? 62 : 64) + by;
    const bunnyBagRows = [
      '.OO...OO.',
      'OWO...OWO',
      'OWPO.OPWO',
      '.OOOOOOO.',
      'OWWWWWWWO',
      'OWKWWWKWO',
      'OWRWPWRWO',
      'OWWWWWWWO',
      '.OOOOOOO.',
    ];
    b.bitmap(bagX, bagY, bunnyBagRows, {
      O: OUTLINE,
      W: '#FFFFFF',
      P: '#F9C4CB',
      R: '#F48FB1',
      K: '#1B120E',
    });
  }

  // Sleek charcoal-black crossbody street sling pouch rendered over hip (set Xuống phố)
  if (config.topId === 'xuong_pho_male_top') {
    const bagOnRight = !isBack;
    const bagX = bagOnRight ? 51 : 35;
    const bagY = (isSit ? 61 : 63) + by;
    const streetBagRows = [
      '.OOOOOOO.',
      'OHHHHHHHO',
      'OBBBBBBBO',
      'OBBKKKBBO',
      'OKKKKKKKO',
      'OKBMMMBKO',
      'OKKKKKKKO',
      'ODDDDDDDO',
      '.OOOOOOO.',
    ];
    b.bitmap(bagX, bagY, streetBagRows, {
      O: OUTLINE,
      H: '#64748B',
      B: '#353844',
      M: '#4A4E5D',
      K: '#1E2028',
      D: '#131419',
    });
  }

  // Flowing lower Áo dài cưới panels + pearl white jade tassel ("Ngày hạnh phúc")
  if (
    config.topId === 'ngay_hanh_phuc_male_top' ||
    config.topId === 'ngay_hanh_phuc_female_top'
  ) {
    const outfitId: TraditionalOutfitId =
      config.topId === 'ngay_hanh_phuc_female_top'
        ? 'ngay_hanh_phuc_female'
        : 'ngay_hanh_phuc_male';
    const torsoSet = TRADITIONAL_TORSO_SPRITES[outfitId];
    const sprite = isBack ? torsoSet.back : torsoSet.front;
    const pal = isBack ? torsoSet.backPalette : torsoSet.frontPalette;
    b.bitmapFiltered(
      sprite.ox,
      sprite.oy,
      sprite.rows,
      pal,
      0,
      by,
      (_absX, absY) => absY >= 71 && (!isSit || absY <= 78)
    );
    if (isSit) {
      b.rect(36, 79 + by, outfitId === 'ngay_hanh_phuc_female' ? 25 : 24, 1, OUTLINE);
    }
  }

  // Unified skirt, lower robe panels & waist charm overlays
  drawUnifiedBottomOverlay(b, config, by, isBack, isSit);
}

// Mắt "Long lanh" – mẫu chuẩn: 7x7px, mi trên cong, tròng 5x5, 2 điểm sáng
function drawShineEye(
  b: CrispPixelBuffer,
  ex: number,
  leftSide: boolean,
  ey: number,
  iris: string,
  skin: { shade: string }
) {
  b.rect(ex + 1, ey - 1, 5, 1, OUTLINE);
  b.rect(ex, ey, 7, 1, OUTLINE);
  b.px(leftSide ? ex - 1 : ex + 7, ey + 1, OUTLINE);
  const sclX = leftSide ? ex : ex + 6;
  b.rect(sclX, ey + 1, 1, 5, '#FFFFFF');
  const ix = ex + 1;
  b.rect(ix, ey + 1, 5, 1, adjustColor(iris, -55));
  b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -20));
  b.rect(ix, ey + 3, 5, 2, iris);
  b.rect(ix, ey + 5, 5, 1, adjustColor(iris, 65));
  b.rect(ix + 1, ey + 2, 3, 2, OUTLINE);
  b.rect(ix, ey + 1, 2, 2, '#FFFFFF');
  b.px(ix + 3, ey + 4, '#FFFFFF');
  b.px(ix + 1, ey + 5, adjustColor(iris, 90));
  b.rect(ix, ey + 6, 5, 1, skin.shade);
}

// Mắt "Anima" – to hơn long lanh: 9x10px, tròng 7px nhiều lớp màu, 3 điểm sáng, mi cong có đuôi
function drawAnimaEyes(
  b: CrispPixelBuffer,
  ey0: number,
  iris: string,
  skin: { shade: string }
) {
  const ey = ey0 - 1; // nâng 1px để mắt to vẫn nằm giữa mặt
  for (const [ex, leftSide] of [
    [34, true],
    [53, false],
  ] as const) {
    // mi trên dày, cong + đuôi mắt
    b.rect(ex + 2, ey - 1, 5, 1, OUTLINE);
    b.rect(ex + 1, ey, 7, 1, OUTLINE);
    b.px(leftSide ? ex : ex + 8, ey + 1, OUTLINE);
    b.px(leftSide ? ex - 1 : ex + 9, ey, OUTLINE);
    // viền hai bên tròng
    b.rect(leftSide ? ex : ex + 8, ey + 2, 1, 5, '#FFFFFF');
    const ix = ex + 1;
    // tròng 7 x 7 chia lớp màu (tối -> sáng)
    b.rect(ix, ey + 1, 7, 1, adjustColor(iris, -60));
    b.rect(ix, ey + 2, 7, 1, adjustColor(iris, -38));
    b.rect(ix, ey + 3, 7, 1, adjustColor(iris, -16));
    b.rect(ix, ey + 4, 7, 2, iris);
    b.rect(ix, ey + 6, 7, 1, adjustColor(iris, 40));
    b.rect(ix, ey + 7, 7, 1, adjustColor(iris, 75));
    // đồng tử
    b.rect(ix + 2, ey + 3, 3, 4, OUTLINE);
    // điểm sáng lớn + nhỏ + ánh phản chiếu dưới
    b.rect(ix + 1, ey + 2, 3, 2, '#FFFFFF');
    b.px(ix + 5, ey + 5, '#FFFFFF');
    b.px(ix + 4, ey + 6, adjustColor(iris, 110));
    b.px(ix + 1, ey + 6, adjustColor(iris, 110));
    // mi dưới
    b.rect(ix, ey + 8, 7, 1, skin.shade);
  }
}

// Anima Lạnh lùng: mắt Anima to 9x9px nam tính, mi trên thẳng gọn (không đuôi mi cong), mày kiếm sắc nét
function drawAnimaCoolEyes(
  b: CrispPixelBuffer,
  ey0: number,
  iris: string,
  skin: { shade: string }
) {
  const ey = ey0 - 1;
  b.rect(34, ey - 3, 5, 1, '#3B2414');
  b.rect(38, ey - 2, 4, 1, '#2D1B10');
  b.rect(57, ey - 3, 5, 1, '#3B2414');
  b.rect(54, ey - 2, 4, 1, '#2D1B10');

  for (const [ex, leftSide] of [
    [34, true],
    [53, false],
  ] as const) {
    // Mi trên thẳng nam tính, không vẽ đuôi mi dài
    b.rect(ex + 1, ey, 7, 1, OUTLINE);
    b.rect(ex, ey + 1, 9, 1, OUTLINE);
    const sclX = leftSide ? ex : ex + 8;
    b.rect(sclX, ey + 2, 1, 5, '#FFFFFF');
    b.px(sclX, ey + 2, '#CBD5E1');
    const ix = ex + 1;
    b.rect(ix, ey + 2, 7, 1, adjustColor(iris, -65));
    b.rect(ix, ey + 3, 7, 1, adjustColor(iris, -38));
    b.rect(ix, ey + 4, 7, 1, adjustColor(iris, -14));
    b.rect(ix, ey + 5, 7, 1, iris);
    b.rect(ix, ey + 6, 7, 1, adjustColor(iris, 42));
    b.rect(ix, ey + 7, 7, 1, adjustColor(iris, 72));
    b.rect(ix + 2, ey + 3, 3, 3, OUTLINE);
    b.rect(ix + 1, ey + 2, 2, 2, '#FFFFFF');
    b.px(ix + 5, ey + 5, '#FFFFFF');
    b.px(ix + 3, ey + 6, adjustColor(iris, 102));
    b.rect(ix + 1, ey + 8, 5, 1, skin.shade);
  }
}

// Anima Mi cong (Nữ - chuẩn Ảnh 2): phấn mắt hồng nhẹ, mi trên cong dày kèm 2 sợi mi cong vút, tròng tròn long lanh
function drawAnimaSparkleLashEyes(
  b: CrispPixelBuffer,
  ey0: number,
  iris: string,
  skin: { shade: string }
) {
  const ey = ey0 - 1;
  // Mày nâu cong dịu dàng
  b.rect(35, ey - 3, 5, 1, '#7C4D30');
  b.px(34, ey - 2, '#9A6342');
  b.px(40, ey - 3, '#7C4D30');
  b.rect(56, ey - 3, 5, 1, '#7C4D30');
  b.px(61, ey - 2, '#9A6342');
  b.px(55, ey - 3, '#7C4D30');

  for (const [ex, leftSide] of [
    [34, true],
    [53, false],
  ] as const) {
    // Phấn mắt hồng phấn nhẹ trên mí (đặc trưng Ảnh 2)
    b.rect(ex + 2, ey - 2, 5, 1, '#F4A5B8');
    b.px(ex + 1, ey - 1, '#F4A5B8');
    b.px(ex + 7, ey - 1, '#F4A5B8');

    // Mi trên cong dày + 2 sợi mi cong vút đặc trưng
    b.rect(ex + 2, ey - 1, 5, 1, OUTLINE);
    b.rect(ex + 1, ey, 7, 1, OUTLINE);
    b.px(leftSide ? ex : ex + 8, ey + 1, OUTLINE);
    b.px(leftSide ? ex - 1 : ex + 9, ey + 1, OUTLINE);
    b.px(leftSide ? ex - 2 : ex + 10, ey, OUTLINE);
    b.px(leftSide ? ex - 1 : ex + 9, ey - 1, OUTLINE);
    b.px(leftSide ? ex - 2 : ex + 10, ey - 2, OUTLINE);

    // Tròng trắng góc ngoài
    b.rect(leftSide ? ex : ex + 8, ey + 2, 1, 5, '#FFFFFF');
    const ix = ex + 1;
    // Tròng 7x7 sâu long lanh
    b.rect(ix, ey + 1, 7, 1, adjustColor(iris, -68));
    b.rect(ix, ey + 2, 7, 1, adjustColor(iris, -42));
    b.rect(ix, ey + 3, 7, 1, adjustColor(iris, -18));
    b.rect(ix, ey + 4, 7, 2, iris);
    b.rect(ix, ey + 6, 7, 1, adjustColor(iris, 48));
    b.rect(ix, ey + 7, 7, 1, adjustColor(iris, 82));
    // Đồng tử tròn + 1 cụm sáng trắng sắc nét + ánh phản chiếu dưới
    b.rect(ix + 2, ey + 3, 3, 3, OUTLINE);
    b.rect(ix + 1, ey + 2, 2, 2, '#FFFFFF');
    b.rect(ix + 2, ey + 6, 3, 1, adjustColor(iris, 98));
    // Viền mi dưới + má ửng nhẹ dưới mắt
    b.rect(ix + 1, ey + 8, 5, 1, skin.shade);
    b.rect(leftSide ? ex - 1 : ex + 8, ey + 8, 2, 1, '#F9A8D4');
  }
}

// Anima Hớn hở: mắt to sáng rạng rỡ kết hợp miệng há cười chữ D nhỏ xinh cực duyên
function drawAnimaJoyfulEyes(
  b: CrispPixelBuffer,
  ey0: number,
  iris: string,
  skin: { shade: string }
) {
  const ey = ey0 - 1;
  b.rect(35, ey - 4, 4, 1, '#5C3A21');
  b.px(34, ey - 3, '#5C3A21');
  b.px(39, ey - 4, '#5C3A21');
  b.rect(57, ey - 4, 4, 1, '#5C3A21');
  b.px(61, ey - 3, '#5C3A21');
  b.px(56, ey - 4, '#5C3A21');

  for (const [ex, leftSide] of [
    [34, true],
    [53, false],
  ] as const) {
    b.rect(ex + 2, ey - 1, 5, 1, OUTLINE);
    b.rect(ex + 1, ey, 7, 1, OUTLINE);
    b.px(leftSide ? ex : ex + 8, ey + 1, OUTLINE);
    b.rect(leftSide ? ex : ex + 8, ey + 2, 1, 4, '#FFFFFF');
    const ix = ex + 1;
    b.rect(ix, ey + 1, 7, 1, adjustColor(iris, -48));
    b.rect(ix, ey + 2, 7, 1, adjustColor(iris, -18));
    b.rect(ix, ey + 3, 7, 2, iris);
    b.rect(ix, ey + 5, 7, 1, adjustColor(iris, 55));
    b.rect(ix, ey + 6, 7, 1, adjustColor(iris, 95));
    b.rect(ix + 2, ey + 3, 3, 2, OUTLINE);
    b.rect(ix + 1, ey + 2, 2, 2, '#FFFFFF');
    b.px(ix + 5, ey + 4, '#FFFFFF');
    b.px(ix + 3, ey + 5, '#FEF08A');
    b.rect(ix + 1, ey + 7, 5, 1, skin.shade);
    b.px(ix, ey + 8, skin.shade);
    b.px(ix + 6, ey + 8, skin.shade);
    b.rect(leftSide ? ex : ex + 7, ey + 8, 2, 1, '#F9A8D4');
  }
}

// Anima Mày rậm: mắt Anima to sáng ngời kết hợp cặp lông mày rậm nam tính chuẩn đẹp trai
function drawAnimaThickBrowEyes(
  b: CrispPixelBuffer,
  ey0: number,
  iris: string,
  skin: { shade: string }
) {
  const ey = ey0 - 1;
  b.rect(34, ey - 4, 6, 2, '#2D1B10');
  b.rect(35, ey - 4, 4, 1, '#4A2E1B');
  b.px(40, ey - 3, '#2D1B10');
  b.px(33, ey - 3, '#2D1B10');

  b.rect(56, ey - 4, 6, 2, '#2D1B10');
  b.rect(57, ey - 4, 4, 1, '#4A2E1B');
  b.px(55, ey - 3, '#2D1B10');
  b.px(62, ey - 3, '#2D1B10');

  for (const [ex, leftSide] of [
    [34, true],
    [53, false],
  ] as const) {
    b.rect(ex + 1, ey - 1, 7, 1, OUTLINE);
    b.rect(ex, ey, 9, 1, OUTLINE);
    b.px(leftSide ? ex : ex + 8, ey + 1, OUTLINE);
    b.rect(leftSide ? ex : ex + 8, ey + 2, 1, 5, '#FFFFFF');
    const ix = ex + 1;
    b.rect(ix, ey + 1, 7, 1, adjustColor(iris, -60));
    b.rect(ix, ey + 2, 7, 1, adjustColor(iris, -36));
    b.rect(ix, ey + 3, 7, 1, adjustColor(iris, -14));
    b.rect(ix, ey + 4, 7, 2, iris);
    b.rect(ix, ey + 6, 7, 1, adjustColor(iris, 42));
    b.rect(ix, ey + 7, 7, 1, adjustColor(iris, 78));
    b.rect(ix + 2, ey + 3, 3, 4, OUTLINE);
    b.rect(ix + 1, ey + 2, 2, 2, '#FFFFFF');
    b.px(ix + 5, ey + 5, '#FFFFFF');
    b.px(ix + 2, ey + 6, adjustColor(iris, 105));
    b.px(ix + 4, ey + 6, adjustColor(iris, 105));
    b.rect(ix, ey + 8, 7, 1, skin.shade);
  }
}

function drawHeadAndFace(
  b: CrispPixelBuffer,
  config: AvatarConfig,
  anim: ReturnType<typeof getBase2Anim>,
  action: CharacterAction
) {
  const skin = SKIN_PALETTES[config.skinTone];
  const hy = anim.headY;
  const isBack = config.view === 'back';

  // Symmetric ears
  b.fillEllipse(29, 34 + hy, 3.5, 4.8, OUTLINE);
  b.fillEllipse(66, 34 + hy, 3.5, 4.8, OUTLINE);
  b.fillEllipse(29, 34 + hy, 2.3, 3.6, skin.base);
  b.fillEllipse(66, 34 + hy, 2.3, 3.6, skin.base);
  b.px(29, 34 + hy, skin.deep);
  b.px(66, 34 + hy, skin.deep);

  // Smooth rounded chibi head
  b.fillRoundedRect(30, 15 + hy, 36, 34, 12, OUTLINE);
  b.fillRoundedRect(31, 16 + hy, 34, 32, 11, skin.base);

  if (config.hairStyle === 'bald') {
    const softHi = adjustColor(skin.base, 8);
    const spec = adjustColor(skin.base, 17);
    const softSh = adjustColor(skin.base, -11);
    const deepSh = skin.shade;
    const x0 = 31;
    const y0 = 16;
    const w = 34;
    const h = 32;
    const r = 11;

    for (let ly = y0; ly < y0 + h; ly++) {
      for (let lx = x0; lx < x0 + w; lx++) {
        const nearL = lx < x0 + r;
        const nearR = lx >= x0 + w - r;
        const nearT = ly < y0 + r;
        const nearB = ly >= y0 + h - r;
        if ((nearL || nearR) && (nearT || nearB)) {
          const cx = nearL ? x0 + r : x0 + w - r - 1;
          const cy = nearT ? y0 + r : y0 + h - r - 1;
          if ((lx - cx) * (lx - cx) + (ly - cy) * (ly - cy) > r * r) continue;
        }
        const dx = (lx - 47.5) / 17;
        const dy = (ly - 31.5) / 16;
        const z2 = Math.max(0, 1 - dx * dx - dy * dy);
        const nz = Math.sqrt(z2);
        const ndotl = -0.38 * dx - 0.52 * dy + 0.76 * nz;
        if (isBack) {
          if (ndotl > 0.96 && ly <= 23) b.px(lx, ly + hy, spec);
          else if (ndotl > 0.87 && ly <= 25) b.px(lx, ly + hy, softHi);
          else if (ndotl < 0.3) b.px(lx, ly + hy, deepSh);
          else if (ndotl < 0.45) b.px(lx, ly + hy, softSh);
        } else {
          if (ly <= 24) {
            if (ndotl > 0.965) b.px(lx, ly + hy, spec);
            else if (ndotl > 0.885) b.px(lx, ly + hy, softHi);
          }
          if (ndotl < 0.23 && (dy > 0.45 || dx > 0.5)) {
            b.px(lx, ly + hy, deepSh);
          } else if (ndotl < 0.36 && (dy > 0.35 || dx > 0.4)) {
            b.px(lx, ly + hy, softSh);
          }
        }
      }
    }
  }

  if (isBack) {
    return;
  }

  if (config.blush) {
    b.fillRoundedRect(34, 39 + hy, 5, 2, 1, '#F48FB1');
    b.fillRoundedRect(57, 39 + hy, 5, 2, 1, '#F48FB1');
  }

  const ey = 31 + hy;
  const iris = config.eyeColor || '#1E1B18';
  const isAnimaEye =
    config.eyeStyle === 'anima' ||
    config.eyeStyle === 'anima_cool' ||
    config.eyeStyle === 'anima_sparkle_lash' ||
    config.eyeStyle === 'anima_joyful' ||
    config.eyeStyle === 'anima_thick_brow';
  const eyeXs = isAnimaEye ? [34, 53] : [36, 53];

  if (action === 'cry') {
    b.rect(38, ey + 2, 3, 1, OUTLINE);
    b.rect(40, ey + 3, 2, 1, OUTLINE);
    b.rect(38, ey + 4, 3, 1, OUTLINE);
    b.rect(55, ey + 2, 3, 1, OUTLINE);
    b.rect(54, ey + 3, 2, 1, OUTLINE);
    b.rect(55, ey + 4, 3, 1, OUTLINE);

    b.rect(37, ey + 6, 4, 2, '#60A5FA');
    b.rect(55, ey + 6, 4, 2, '#60A5FA');
    b.rect(37, ey + 8 + anim.cryDrop, 2, 2, '#38BDF8');
    b.rect(57, ey + 8 + ((anim.cryDrop + 2) % 6), 2, 2, '#38BDF8');
  } else if (action === 'cheer' || action === 'wave') {
    // mắt cười ^ ^
    for (const ex of isAnimaEye ? [35, 54] : eyeXs) {
      b.rect(ex + 1, ey + 2, 5, 1, OUTLINE);
      b.px(ex, ey + 3, OUTLINE);
      b.px(ex + 6, ey + 3, OUTLINE);
    }
  } else if (anim.isBlinking) {
    for (const [ex, leftSide] of eyeXs.map((x, i) => [x, i === 0] as const)) {
      if (isAnimaEye) {
        b.rect(ex, ey + 3, 9, 1, OUTLINE);
        if (config.eyeStyle === 'anima_sparkle_lash') {
          b.px(leftSide ? ex - 1 : ex + 9, ey + 2, OUTLINE);
        }
      } else {
        b.rect(ex, ey + 3, 7, 1, OUTLINE);
      }
    }
  } else {
    switch (config.eyeStyle) {
      case 'anima':
        drawAnimaEyes(b, ey, iris, skin);
        break;
      case 'anima_cool':
        drawAnimaCoolEyes(b, ey, iris, skin);
        break;
      case 'anima_sparkle_lash':
        drawAnimaSparkleLashEyes(b, ey, iris, skin);
        break;
      case 'anima_joyful':
        drawAnimaJoyfulEyes(b, ey, iris, skin);
        break;
      case 'anima_thick_brow':
        drawAnimaThickBrowEyes(b, ey, iris, skin);
        break;
      case 'round_shine':
      case 'thick_brow_shine': {
        if (config.eyeStyle === 'thick_brow_shine') {
          b.rect(36, ey - 3, 6, 2, '#3B2414');
          b.px(42, ey - 2, '#3B2414');
          b.rect(54, ey - 3, 6, 2, '#3B2414');
          b.px(53, ey - 2, '#3B2414');
        }
        for (const ex of eyeXs) drawShineEye(b, ex, ex === eyeXs[0], ey, iris, skin);
        break;
      }
      case 'handsome_prince': {
        // Soái ca chuẩn nam tính: mi trên thẳng sắc gọn (KHÔNG lông mi dài), mày kiếm đều
        b.rect(35, ey - 3, 6, 1, '#2D1B10');
        b.px(41, ey - 2, '#2D1B10');
        b.rect(55, ey - 3, 6, 1, '#2D1B10');
        b.px(54, ey - 2, '#2D1B10');
        for (const ex of eyeXs) {
          b.rect(ex, ey, 7, 1, OUTLINE);
          b.rect(ex, ey + 1, 7, 4, '#FFFFFF');
          b.rect(ex, ey + 1, 7, 1, '#E2E8F0');
          const ix = ex + 1;
          b.rect(ix, ey + 1, 5, 1, adjustColor(iris, -58));
          b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -24));
          b.rect(ix, ey + 3, 5, 1, iris);
          b.rect(ix, ey + 4, 5, 1, adjustColor(iris, 48));
          b.rect(ix + 1, ey + 2, 3, 2, OUTLINE);
          b.rect(ix + 1, ey + 1, 2, 1, '#FFFFFF');
          b.px(ix + 3, ey + 4, '#FFFFFF');
          b.rect(ex + 1, ey + 5, 5, 1, skin.shade);
        }
        break;
      }
      case 'charming_smirk': {
        // Phong trần đẹp trai: mi trên thẳng hơi hẹp, 1 bên mày nhướng nhẹ, không mi dài
        b.rect(35, ey - 4, 5, 1, '#2D1B10');
        b.px(40, ey - 3, '#2D1B10');
        b.rect(55, ey - 3, 6, 1, '#2D1B10');
        b.px(54, ey - 2, '#2D1B10');
        for (const ex of eyeXs) {
          b.rect(ex, ey + 1, 7, 1, OUTLINE);
          b.rect(ex, ey + 2, 7, 3, '#FFFFFF');
          b.rect(ex, ey + 2, 7, 1, '#CBD5E1');
          const ix = ex + 1;
          b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -52));
          b.rect(ix, ey + 3, 5, 1, iris);
          b.rect(ix, ey + 4, 5, 1, adjustColor(iris, 48));
          b.rect(ix + 1, ey + 2, 3, 2, OUTLINE);
          b.px(ix + 1, ey + 2, '#FFFFFF');
          b.px(ix + 3, ey + 4, '#FFFFFF');
          b.rect(ex + 1, ey + 5, 5, 1, skin.shade);
        }
        break;
      }
      case 'tsundere_glare': {
        // Lạnh lùng kiêu kỳ, mí phẳng sắc + chân mày chếch
        b.rect(35, ey - 3, 4, 1, '#4A2E1B');
        b.rect(39, ey - 2, 3, 1, '#4A2E1B');
        b.rect(57, ey - 3, 4, 1, '#4A2E1B');
        b.rect(54, ey - 2, 3, 1, '#4A2E1B');
        for (const ex of eyeXs) {
          b.rect(ex, ey + 1, 7, 1, OUTLINE);
          b.rect(ex, ey + 2, 7, 4, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -55));
          b.rect(ix, ey + 3, 5, 2, iris);
          b.rect(ix, ey + 5, 5, 1, adjustColor(iris, 60));
          b.rect(ix + 1, ey + 3, 3, 2, OUTLINE);
          b.px(ix + 1, ey + 2, '#FFFFFF');
          b.px(ix + 3, ey + 5, '#FFFFFF');
          b.rect(ex, ey + 6, 7, 1, skin.shade);
        }
        break;
      }
      case 'playful_wink': {
        // Chuẩn Ảnh 3 "Nháy mắt": mắt trái mở sắc gọn + mắt phải nháy cong duyên + đốm sao vàng nhỏ
        b.rect(36, ey - 3, 5, 1, '#4A2E1B');
        b.rect(54, ey - 4, 4, 1, '#4A2E1B');
        b.px(58, ey - 3, '#4A2E1B');
        // Mắt trái gọn sắc
        b.rect(36, ey, 7, 1, OUTLINE);
        b.rect(36, ey + 1, 1, 4, '#FFFFFF');
        b.rect(37, ey + 1, 5, 1, adjustColor(iris, -50));
        b.rect(37, ey + 2, 5, 2, iris);
        b.rect(37, ey + 4, 5, 1, adjustColor(iris, 55));
        b.rect(38, ey + 2, 3, 2, OUTLINE);
        b.px(37, ey + 1, '#FFFFFF');
        b.px(40, ey + 4, '#FFFFFF');
        b.rect(37, ey + 5, 5, 1, skin.shade);
        // Mắt phải nháy cong tinh nghịch
        b.rect(54, ey + 2, 5, 1, OUTLINE);
        b.px(53, ey + 3, OUTLINE);
        b.px(59, ey + 3, OUTLINE);
        // Ngôi sao nhỏ xinh bên má phải
        b.px(65, ey + 5, '#FACC15');
        b.px(64, ey + 6, '#FACC15');
        b.px(65, ey + 6, '#FEF08A');
        b.px(66, ey + 6, '#FACC15');
        b.px(65, ey + 7, '#FACC15');
        break;
      }
      case 'starry_dreamy': {
        // Mắt sao lấp lánh rạng rỡ cho nữ
        b.rect(36, ey - 3, 5, 1, '#6B4226');
        b.rect(55, ey - 3, 5, 1, '#6B4226');
        for (const [ex, leftSide] of eyeXs.map((x, i) => [x, i === 0] as const)) {
          b.rect(ex + 1, ey - 1, 5, 1, OUTLINE);
          b.rect(ex, ey, 7, 1, OUTLINE);
          b.px(leftSide ? ex - 1 : ex + 7, ey, OUTLINE);
          b.rect(leftSide ? ex : ex + 6, ey + 1, 1, 5, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey + 1, 5, 1, adjustColor(iris, -50));
          b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -20));
          b.rect(ix, ey + 3, 5, 1, iris);
          b.rect(ix, ey + 4, 5, 1, adjustColor(iris, 50));
          b.rect(ix, ey + 5, 5, 1, adjustColor(iris, 85));
          b.rect(ix + 1, ey + 2, 3, 2, OUTLINE);
          b.rect(ix + 1, ey + 3, 3, 1, '#FFFFFF');
          b.rect(ix + 2, ey + 2, 1, 3, '#FFFFFF');
          b.px(ix, ey + 1, '#FEF08A');
          b.px(ix + 4, ey + 5, '#FFFFFF');
          b.rect(ix, ey + 6, 5, 1, skin.shade);
        }
        break;
      }
      case 'gentle_doe': {
        // Mắt cụp dịu dàng long lanh thơ ngây cho nữ
        b.rect(36, ey - 3, 4, 1, '#6B4226');
        b.px(35, ey - 2, '#6B4226');
        b.rect(56, ey - 3, 4, 1, '#6B4226');
        b.px(60, ey - 2, '#6B4226');
        for (const [ex, leftSide] of eyeXs.map((x, i) => [x, i === 0] as const)) {
          b.rect(ex + 1, ey - 1, 4, 1, OUTLINE);
          b.rect(ex, ey, 6, 1, OUTLINE);
          b.px(leftSide ? ex - 1 : ex + 6, ey + 1, OUTLINE);
          b.px(leftSide ? ex - 1 : ex + 7, ey + 2, OUTLINE);
          b.rect(leftSide ? ex : ex + 6, ey + 1, 1, 5, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey + 1, 5, 1, adjustColor(iris, -48));
          b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -16));
          b.rect(ix, ey + 3, 5, 2, iris);
          b.rect(ix, ey + 5, 5, 1, adjustColor(iris, 70));
          b.rect(ix + 1, ey + 2, 3, 2, OUTLINE);
          b.rect(ix, ey + 1, 2, 2, '#FFFFFF');
          b.px(ix + 3, ey + 4, '#FFFFFF');
          b.px(ix + 2, ey + 5, '#E0F2FE');
          b.rect(ix, ey + 6, 5, 1, skin.shade);
        }
        break;
      }
      case 'shy_blush': {
        // Chuẩn Ảnh 3 "Ngại ngùng": mắt rũ dịu + mày nghiêng nhẹ + vệt má hồng chéo //
        b.rect(36, ey - 2, 4, 1, '#5C3A21');
        b.px(35, ey - 1, '#5C3A21');
        b.rect(56, ey - 2, 4, 1, '#5C3A21');
        b.px(60, ey - 1, '#5C3A21');
        for (const ex of eyeXs) {
          b.rect(ex, ey + 1, 7, 1, OUTLINE);
          b.rect(ex, ey + 2, 7, 3, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -45));
          b.rect(ix, ey + 3, 5, 2, iris);
          b.rect(ix + 1, ey + 3, 3, 1, OUTLINE);
          b.px(ix + 1, ey + 2, '#FFFFFF');
          b.rect(ex + 1, ey + 5, 5, 1, skin.shade);
        }
        // Vệt má hồng chéo // //
        for (const bx of [34, 37, 56, 59]) {
          b.px(bx + 1, ey + 7, '#FB7185');
          b.px(bx, ey + 8, '#FB7185');
        }
        break;
      }
      case 'pout_sulk': {
        // Chuẩn Ảnh 3 "Hờn dỗi": mày nhíu vào giữa + mắt nhìn ngang dỗi hờn
        b.rect(35, ey - 3, 4, 1, '#3B2414');
        b.rect(39, ey - 2, 3, 1, '#3B2414');
        b.rect(57, ey - 3, 4, 1, '#3B2414');
        b.rect(54, ey - 2, 3, 1, '#3B2414');
        for (const ex of eyeXs) {
          b.rect(ex, ey + 1, 7, 1, OUTLINE);
          b.rect(ex, ey + 2, 7, 3, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -50));
          b.rect(ix, ey + 3, 5, 2, iris);
          b.rect(ix + 1, ey + 3, 3, 2, OUTLINE);
          b.px(ix + 1, ey + 2, '#FFFFFF');
          b.rect(ex + 1, ey + 5, 5, 1, skin.shade);
        }
        // Hơi phồng má nhỏ
        b.px(52, ey + 9, '#F9A8D4');
        break;
      }
      case 'curious_puzzled': {
        // Chuẩn Ảnh 3 "Thắc mắc": 1 mày nhướng cao + mắt tròn tò mò + dấu ? xanh
        b.rect(36, ey - 3, 5, 1, '#4A2E1B');
        b.rect(55, ey - 5, 4, 1, '#4A2E1B');
        b.px(59, ey - 4, '#4A2E1B');
        for (const ex of eyeXs) {
          b.rect(ex + 1, ey, 5, 1, OUTLINE);
          b.rect(ex, ey + 1, 7, 4, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey + 1, 5, 1, adjustColor(iris, -45));
          b.rect(ix, ey + 2, 5, 2, iris);
          b.rect(ix, ey + 4, 5, 1, adjustColor(iris, 60));
          b.rect(ix + 1, ey + 2, 3, 2, OUTLINE);
          b.rect(ix + 1, ey + 1, 2, 1, '#FFFFFF');
          b.rect(ex + 1, ey + 5, 5, 1, skin.shade);
        }
        // Dấu ? xanh nhỏ bên thái dương phải
        b.rect(65, ey - 16, 3, 1, '#2563EB');
        b.px(64, ey - 15, '#2563EB');
        b.px(67, ey - 15, '#2563EB');
        b.px(66, ey - 14, '#2563EB');
        b.px(65, ey - 13, '#2563EB');
        b.px(65, ey - 11, '#2563EB');
        break;
      }
      case 'surprised_cute': {
        // Chuẩn Ảnh 3 "Bất ngờ": mày nâng cao + mắt mở tròn xoe
        b.rect(36, ey - 4, 5, 1, '#4A2E1B');
        b.rect(55, ey - 4, 5, 1, '#4A2E1B');
        for (const ex of eyeXs) {
          b.rect(ex + 1, ey - 1, 5, 1, OUTLINE);
          b.rect(ex, ey, 7, 5, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey, 5, 1, adjustColor(iris, -45));
          b.rect(ix, ey + 1, 5, 3, iris);
          b.rect(ix, ey + 4, 5, 1, adjustColor(iris, 70));
          b.rect(ix + 1, ey + 1, 3, 2, OUTLINE);
          b.rect(ix, ey + 1, 2, 2, '#FFFFFF');
          b.px(ix + 3, ey + 4, '#FFFFFF');
          b.rect(ex + 1, ey + 5, 5, 1, skin.shade);
        }
        break;
      }
      case 'angry_fierce': {
        // Chuẩn Ảnh 3 "Tức giận": mày chữ V sắc nhọn + dấu tức giận đỏ 💢
        b.rect(35, ey - 4, 3, 1, '#2D1B10');
        b.rect(38, ey - 3, 3, 1, '#2D1B10');
        b.px(41, ey - 2, '#2D1B10');
        b.rect(58, ey - 4, 3, 1, '#2D1B10');
        b.rect(55, ey - 3, 3, 1, '#2D1B10');
        b.px(54, ey - 2, '#2D1B10');
        for (const ex of eyeXs) {
          b.rect(ex, ey, 7, 1, OUTLINE);
          b.rect(ex, ey + 1, 7, 4, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey + 1, 5, 1, adjustColor(iris, -55));
          b.rect(ix, ey + 2, 5, 2, iris);
          b.rect(ix, ey + 4, 5, 1, adjustColor(iris, 55));
          b.rect(ix + 1, ey + 2, 3, 2, OUTLINE);
          b.px(ix + 1, ey + 1, '#FFFFFF');
          b.rect(ex + 1, ey + 5, 5, 1, skin.shade);
        }
        // Ký hiệu tức giận đỏ góc trán phải
        b.px(63, ey - 13, '#EF4444');
        b.px(65, ey - 13, '#EF4444');
        b.px(62, ey - 12, '#EF4444');
        b.px(66, ey - 12, '#EF4444');
        b.px(62, ey - 10, '#EF4444');
        b.px(66, ey - 10, '#EF4444');
        b.px(63, ey - 9, '#EF4444');
        b.px(65, ey - 9, '#EF4444');
        break;
      }
      case 'dizzy_ko': {
        // Chuẩn Ảnh 3 "Choáng váng": mắt xoắn ốc @ @
        b.rect(36, ey - 3, 4, 1, '#4A2E1B');
        b.rect(56, ey - 3, 4, 1, '#4A2E1B');
        for (const ex of eyeXs) {
          b.rect(ex + 1, ey, 5, 1, OUTLINE);
          b.px(ex, ey + 1, OUTLINE);
          b.px(ex + 6, ey + 1, OUTLINE);
          b.px(ex, ey + 2, OUTLINE);
          b.rect(ex + 2, ey + 2, 2, 1, OUTLINE);
          b.px(ex + 6, ey + 2, OUTLINE);
          b.px(ex, ey + 3, OUTLINE);
          b.px(ex + 2, ey + 3, OUTLINE);
          b.px(ex + 4, ey + 3, OUTLINE);
          b.px(ex + 6, ey + 3, OUTLINE);
          b.px(ex + 1, ey + 4, OUTLINE);
          b.rect(ex + 3, ey + 4, 3, 1, OUTLINE);
          b.rect(ex + 2, ey + 5, 3, 1, OUTLINE);
        }
        break;
      }
      case 'happy_wink': {
        for (const ex of eyeXs) {
          b.rect(ex + 1, ey + 2, 5, 1, OUTLINE);
          b.px(ex, ey + 3, OUTLINE);
          b.px(ex + 6, ey + 3, OUTLINE);
        }
        break;
      }
      case 'calm': {
        // mắt 7px, mi trên rũ nhẹ
        for (const ex of eyeXs) {
          b.rect(ex, ey + 1, 7, 1, OUTLINE);
          b.rect(ex + 1, ey + 2, 5, 4, iris);
          b.rect(ex + 1, ey + 2, 5, 1, adjustColor(iris, -45));
          b.rect(ex + 2, ey + 3, 3, 2, OUTLINE);
          b.rect(ex + 1, ey + 2, 2, 2, '#FFFFFF');
          b.px(ex + 4, ey + 4, '#FFFFFF');
          b.rect(ex + 1, ey + 6, 5, 1, skin.shade);
        }
        break;
      }
      case 'sleepy': {
        // mắt 7px, mi sụp xuống một nửa
        for (const [ex, leftSide] of eyeXs.map((x, i) => [x, i === 0] as const)) {
          b.rect(ex, ey + 2, 7, 1, OUTLINE);
          b.px(leftSide ? ex - 1 : ex + 7, ey + 3, OUTLINE);
          b.rect(ex + 1, ey + 3, 5, 3, iris);
          b.rect(ex + 1, ey + 3, 5, 1, adjustColor(iris, -45));
          b.rect(ex + 2, ey + 4, 3, 1, OUTLINE);
          b.rect(ex + 1, ey + 3, 2, 1, '#FFFFFF');
          b.rect(ex + 1, ey + 6, 5, 1, skin.shade);
        }
        break;
      }
      case 'sharp_cool': {
        // mắt 7px, đuôi mắt xếch, mày mảnh
        b.rect(36, ey - 2, 6, 1, '#8C6239');
        b.rect(54, ey - 2, 6, 1, '#8C6239');
        for (const [ex, leftSide] of eyeXs.map((x, i) => [x, i === 0] as const)) {
          b.rect(ex, ey, 7, 1, OUTLINE);
          b.px(leftSide ? ex - 1 : ex + 7, ey - 1, OUTLINE);
          b.rect(ex, ey + 1, 7, 5, '#FFFFFF');
          const ix = ex + 1;
          b.rect(ix, ey + 1, 5, 1, adjustColor(iris, -55));
          b.rect(ix, ey + 2, 5, 1, adjustColor(iris, -20));
          b.rect(ix, ey + 3, 5, 2, iris);
          b.rect(ix, ey + 5, 5, 1, adjustColor(iris, 65));
          b.rect(ix + 1, ey + 2, 3, 3, OUTLINE);
          b.rect(ix + 1, ey + 2, 2, 1, '#FFFFFF');
          b.px(ix + 3, ey + 4, '#FFFFFF');
          b.rect(ex, ey + 6, 7, 1, skin.shade);
        }
        break;
      }
      case 'classic':
      default: {
        // mắt tròn 7px, một điểm sáng (đơn giản hơn long lanh)
        for (const ex of eyeXs) {
          b.rect(ex + 1, ey, 5, 1, OUTLINE);
          b.rect(ex, ey + 1, 7, 5, iris);
          b.rect(ex + 1, ey + 6, 5, 1, iris);
          b.rect(ex, ey + 1, 7, 1, adjustColor(iris, -45));
          b.rect(ex + 2, ey + 3, 3, 2, OUTLINE);
          b.rect(ex + 1, ey + 2, 2, 2, '#FFFFFF');
        }
        break;
      }
    }
  }

  const my = 42 + hy;
  if (action === 'cry') {
    b.rect(45, my + 1, 6, 2, '#7C3A2D');
    b.rect(46, my + 2, 4, 1, '#E07A70');
  } else if (action === 'cheer') {
    b.fillRoundedRect(44, my, 8, 4, 1, '#7C3A2D');
    b.rect(45, my + 1, 6, 2, '#E07A70');
    b.rect(46, my + 1, 4, 1, '#FFFFFF');
  } else {
    switch (config.mouthStyle) {
      case 'neutral':
        b.rect(46, my + 1, 4, 1, '#B46949');
        break;
      case 'cat':
        b.px(44, my, '#9A5B3C');
        b.rect(45, my + 1, 2, 1, '#9A5B3C');
        b.px(47, my, '#9A5B3C');
        b.px(48, my, '#9A5B3C');
        b.rect(49, my + 1, 2, 1, '#9A5B3C');
        b.px(51, my, '#9A5B3C');
        break;
      case 'open_happy':
        b.rect(45, my, 6, 1, '#9A5B3C');
        b.px(45, my + 1, '#9A5B3C');
        b.rect(46, my + 1, 4, 1, '#FFFDF9');
        b.px(50, my + 1, '#9A5B3C');
        b.rect(46, my + 2, 4, 1, '#9A5B3C');
        break;
      case 'anima_joy':
        // Miệng há cười chữ D nhỏ xinh (6px -> 4px -> 2px, KHÔNG giãn rộng)
        b.rect(45, my, 6, 1, '#9A5B3C');
        b.px(45, my + 1, '#9A5B3C');
        b.rect(46, my + 1, 4, 1, '#FFFDF9');
        b.px(50, my + 1, '#9A5B3C');
        b.px(46, my + 2, '#9A5B3C');
        b.rect(47, my + 2, 2, 1, '#FB7185');
        b.px(49, my + 2, '#9A5B3C');
        b.rect(47, my + 3, 2, 1, '#9A5B3C');
        break;
      case 'cool_smirk':
        // Khóe miệng nhếch gọn 4px nam tính
        b.rect(46, my + 1, 3, 1, '#9A5B3C');
        b.px(49, my, '#8C4E38');
        break;
      case 'confident_smile':
        // Nụ cười tự tin gọn 5px lịch lãm, không trăng khuyết to
        b.rect(46, my + 1, 4, 1, '#9A5B3C');
        b.px(50, my, '#B46949');
        break;
      case 'sweet_blossom':
        // Môi nhỏ chúm chím 4px chuẩn Ảnh 2
        b.rect(46, my + 1, 4, 1, '#E07A70');
        b.rect(47, my + 2, 2, 1, '#F48FB1');
        break;
      case 'happy_grin':
        // Cười tươi gọn 6px
        b.px(45, my, '#9A5B3C');
        b.rect(46, my, 4, 1, '#FFFDF9');
        b.px(50, my, '#9A5B3C');
        b.rect(46, my + 1, 4, 1, '#E07A70');
        b.rect(46, my + 2, 4, 1, '#9A5B3C');
        break;
      case 'pout_cute':
        // Môi nhỏ kiêu kỳ 4px
        b.rect(46, my + 1, 4, 1, '#A85C4E');
        b.rect(47, my + 2, 2, 1, '#E07A70');
        break;
      case 'tiny_o':
        // Miệng chữ o nhỏ 4x3px (Thắc mắc / Bất ngờ / Choáng váng)
        b.rect(47, my, 2, 1, '#9A5B3C');
        b.px(46, my + 1, '#9A5B3C');
        b.rect(47, my + 1, 2, 1, '#E07A70');
        b.px(49, my + 1, '#9A5B3C');
        b.rect(47, my + 2, 2, 1, '#9A5B3C');
        break;
      case 'pout_sulk_mouth':
        // Miệng >< nhỏ 4x3px (Hờn dỗi)
        b.px(46, my, '#9A5B3C');
        b.px(49, my, '#9A5B3C');
        b.rect(47, my + 1, 2, 1, '#9A5B3C');
        b.px(46, my + 2, '#9A5B3C');
        b.px(49, my + 2, '#9A5B3C');
        break;
      case 'angry_open':
        // Miệng tức giận nhỏ 4x3px
        b.rect(47, my, 2, 1, '#9A5B3C');
        b.px(46, my + 1, '#9A5B3C');
        b.rect(47, my + 1, 2, 1, '#E07A70');
        b.px(49, my + 1, '#9A5B3C');
        b.rect(46, my + 2, 4, 1, '#9A5B3C');
        break;
      case 'gentle_smile':
      default:
        b.px(45, my, '#B46949');
        b.rect(46, my + 1, 4, 1, '#B46949');
        b.px(50, my, '#B46949');
        break;
    }
  }
}

function mirrorRow(half: string): string {
  return half + half.split('').reverse().join('');
}

function flipRow(full: string): string {
  return full.split('').reverse().join('');
}

function drawGoldSparkle(
  b: CrispPixelBuffer,
  x: number,
  y: number,
  tick: number,
  offset: number
) {
  const step = Math.floor((tick + offset) / 220) % 6;
  if (step === 0) return;
  if (step === 1 || step === 5) {
    b.px(x, y, step === 1 ? '#FEF08A' : '#FACC15');
    return;
  }
  b.px(x, y, '#FFFFFF');
  b.px(x - 1, y, '#FEF08A');
  b.px(x + 1, y, '#FEF08A');
  b.px(x, y - 1, '#FEF08A');
  b.px(x, y + 1, '#FEF08A');
  if (step === 3) {
    b.px(x - 2, y, '#FACC15');
    b.px(x + 2, y, '#FACC15');
    b.px(x, y - 2, '#FACC15');
    b.px(x, y + 2, '#FACC15');
  }
}

function drawHeadwear(
  b: CrispPixelBuffer,
  config: AvatarConfig,
  anim: ReturnType<typeof getBase2Anim>,
  pass: 'behindHair' | 'overHair',
  tick: number
) {
  if (config.headwearId === 'none') return;
  const hy = anim.headY;
  const isBack = config.view === 'back';

  if (drawUnifiedHeadwear(b, config, hy, isBack, pass)) {
    return;
  }

  if (
    config.headwearId === 'reindeer_antlers' ||
    config.headwearId === 'reindeer_antlers_bow'
  ) {
    if (pass === 'behindHair') {
      const pal = {
        O: OUTLINE,
        R: '#991B1B',
        A: '#DC2626',
        D: '#5C1018',
        G: '#FDE68A',
        T: '#C97E3B',
        U: '#6B2D18',
        P: '#F4A29E',
        Q: '#D97275',
      };
      const antlerEarHalfRows = [
        '.......OO.....................',
        '......ORAO....................',
        '......ORRO....OO..............',
        '.....OARRO...ORAO.............',
        '.....OARDO...ORRO.............',
        '..OO..ODRO...OARO.............',
        '.ORAO.ODRO...OARDO............',
        '.OARAOODROO..OARDO............',
        '..ODRAODRAO..OADRO............',
        '..OODROODRO..ODDRO............',
        '...OODROODROOODRO.............',
        '....OODROODRGDRRO.............',
        '.....OODRODRRDRRO.............',
        '......OODRRDRROO..............',
        '......OOODRRRO................',
        '.....OOUOODDRROO..............',
        '...OOUUTUO.ODRRROO............',
        '..OOUTTTTUO.ODRRRO............',
        '.OOUTTTTTTUO.ODDRRO...........',
        'OOUTTTPPPTTO..OODRO...........',
        'OOTPPPPPQTOOO.................',
        '.OOTPPQQTOOO..................',
        '..OOTTTTOOO...................',
        '....OOOOO.....................',
      ];
      b.bitmap(18, -5 + hy, antlerEarHalfRows.map(mirrorRow), pal);
    } else if (
      pass === 'overHair' &&
      config.headwearId === 'reindeer_antlers_bow'
    ) {
      const bowRows = [
        '..OOO...OOO..',
        '.OAAHO.OHAAO.',
        'OARRAOGOAARRO',
        'OARRDGGGDARRO',
        '.OOROGYGOROO.',
        '..ORRO.ORRO..',
        '.ORAO...OARO.',
        '.ORRO...ORRO.',
        '.OO.O...O.OO.',
      ];
      b.bitmap(59, 7 + hy, bowRows, {
        O: '#3B0A0A',
        H: '#FCA5A5',
        A: '#EF4444',
        R: '#DC2626',
        D: '#991B1B',
        G: '#FACC15',
        Y: '#FEF08A',
      });
    }
    return;
  }

  if (pass !== 'overHair') return;

  if (config.headwearId === 'santa_hat') {
    const santaPal = {
      O: OUTLINE,
      K: '#7F1D1D', // deep velvet fold crease
      D: '#991B1B', // rich shaded crimson
      R: '#DC2626', // plush Santa velvet
      H: '#EF4444', // sunlit velvet highlight
      L: '#F87171', // soft top velvet sheen
      W: '#FFFFFF', // pure snowy faux-fur
      S: '#E2E8F0', // fluffy fur contour shade
      C: '#CBD5E1', // fur underside depth
    };
    const santaRows = [
      '...................OOOOOOOOO..........................',
      '.................OOHHLLLLLLHOO........................',
      '...............OOHHLLRRRRRRHHROO......................',
      '.............OOHHLRRRRRRRRRRRRRROO....................',
      '............OOHLRRRRRRRRRRRRKKRRRRO...................',
      '...........OOHRRRRRRRRRRRRRKDRRRRRRO..................',
      '..........OOHRRRRRRRRRRRRRKDDRRRRRRRO.................',
      '.........OOHRRRRRRRRRRRRRKDDRRRRRRRRRO................',
      '........OOHRRRRRRRRRRRRRKDDRRRRDDRRRRRO...............',
      '.......OOHRRRRRRRRRRRRRKDDRRRRDDDDDRRRRO..............',
      '.......OHHRRRRRRRRRRRRKDDRRRRDDDDDRRRRRRO.............',
      '......OOHRRRRRRRRRRRRKDDRRRRDDDDDDRRRRRRRO............',
      '......OHRRRRRRRRRRRRRRDDDDDDDDDDRRRRRRRRRO............',
      '.....OOHRRRRRRRRRRRRRRRRDDDDDDDRRRRRRRRRRRO...........',
      '.....OHRRRRRRRRRRRRRRRRRRDDDDDRRRRRRRRRRRRO...........',
      '....OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOKRRRRRRKO..........',
      '..OOWWWWWWWWWWWWWWWWWWWWWWWWWWWWWOOOKRRRRKO...........',
      '.OWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWOOKRRRKO...........',
      'OWWWWWSSWWWWWWWWWWWWWWWWWWWWWWSSWWWWOKKKOO............',
      'OWWWWSSSWWWWWWWWWWWWWWWWWWWWWWSSWWWOOWWWWOO...........',
      'OCSSSSSSSWWWWWWWWWWWWWWWWWWWWSSSSSSWWWWWWWWO..........',
      '.OCCCCCCCSSSSSSSSSSSSSSSSSSSSCCCCCOOWWWWWWWWO.........',
      '..OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO.OWWWWWWWWSO........',
      '...................................OSSWWWWSSCO........',
      '....................................OSSSSSSSSO........',
      '.....................................OCCCCCCO.........',
      '......................................OOOOOO..........',
    ];
    b.bitmap(
      isBack ? 15 : 26,
      -9 + hy,
      isBack ? santaRows.map(flipRow) : santaRows,
      santaPal
    );
  } else if (config.headwearId === 'gold_crown') {
    const crownHalf = [
      '...............O',
      '..............OW',
      '..............OY',
      '.......O.....OGR',
      '......OWO...OOGD',
      '..O...OGWO..ORRG',
      '.OWO..ORGYO.ORRR',
      '.OGYO.ORGGYOOGGG',
      '.OGGYOGGRGGOOGWG',
      '.OGGGOGGDGGOOGYG',
      '.OGGGDGGGGDGGGGG',
      '.OGDGGSGGBGGGEGG',
      '.OGDBGDGBBGDDGED',
      '.OYYYYYYYYYYYYYY',
      '.ODDDDDDDDDDDDDD',
      '..OOOOOOOOOOOOOO',
    ];
    b.bitmap(32, -2 + hy, crownHalf.map(mirrorRow), {
      O: '#3B1D0A',
      G: '#FACC15',
      Y: '#FEF08A',
      D: '#B45309',
      W: '#FFFFFF',
      R: '#DC2626',
      B: '#38BDF8',
      S: '#F43F5E',
      E: '#10B981',
    });
    // Animated golden bling-bling star sparkles around the royal crown
    drawGoldSparkle(b, 30, 3 + hy, tick, 440);
    drawGoldSparkle(b, 47, -2 + hy, tick, 660);
    drawGoldSparkle(b, 64, 3 + hy, tick, 220);
    drawGoldSparkle(b, 40, 7 + hy, tick, 880);
    drawGoldSparkle(b, 55, 7 + hy, tick, 0);
  } else if (config.headwearId === 'academy_cap') {
    // Chic Pixel Full HD Navy Academy French Beret tilted gracefully to one side
    const capPal = {
      O: OUTLINE,
      N: '#0F172A', // tucked dark band rim
      D: '#172554', // deep draped navy fold
      B: '#1E3A8A', // rich royal navy wool
      H: '#2563EB', // curved wool highlight
      L: '#60A5FA', // soft crown sheen
      G: '#FACC15', // gold academy crest pin
      Y: '#FEF08A', // crest highlight
      R: '#DC2626', // crimson crest center
    };
    const sideBeretFront = [
      '........OOOOOOOOOOOOOO............',
      '.....OOOHHHHHHHHHHHHHHOO..........',
      '...OOHHHHLLLLLLLLLLLHHHHOO........',
      '..OHHHLLLLLLBBBBLLLLLLHHHHO.......',
      '.OHHHLLLBBBBBBBBBBBBBBLLHHHO......',
      'OBHHLLBBBBBBBBBBBBBBBBBBLLHHHO....',
      'OBBBBBBBBBBBBBBBBBBBBBBBBBHHHBO...',
      '.OBBBGYYGBBBBBBBBBBBBBBBBBBBHBBBO.',
      '..OBGYRGYBBBBBBBDDDDDDDDDBBBBBBBBO',
      '...ONGYYGDDDDDDDDDDDDDDDDDBBBBBBBO',
      '....OONNNNNNNNNDDDDDDDDDDDDBBBBBBO',
      '......OOOOOOOOONNNNNNNNNDDDDDDDDO.',
      '...............OOOOOOOOONNNNDDDDO.',
      '........................OOOOOOOO..',
    ];
    const sideBeretBack = [
      '............OOOOOOOOOOOOOO........',
      '..........OOHHHHHHHHHHHHHHOOO.....',
      '........OOHHHHLLLLLLLLLLLHHHHOO...',
      '.......OHHHHLLLLLLBBBBLLLLLLHHHO..',
      '......OHHHLLBBBBBBBBBBBBBBLLLHHHO.',
      '....OHHHLLBBBBBBBBBBBBBBBBBBLLHHBO',
      '...OBHHHBBBBBBBBBBBBBBBBBBBBBBBBBO',
      '.OBBBHBBBBBBBBBBBBBBBBBBBBBBBBBO..',
      'OBBBBBBBBBDDDDDDDDDBBBBBBBBBBO....',
      'OBBBBBBBBDDDDDDDDDDDDDDDDDNOO.....',
      'OBBBBBBBDDDDDDDDDDDNNNNNNNNNOO....',
      '.ODDDDDDDNNNNNNNNNOOOOOOOOO.......',
      '.ODDDDNNNNOOOOOOOOO...............',
      '..OOOOOOOO........................',
    ];
    b.bitmap(
      isBack ? 25 : 37,
      -1 + hy,
      isBack ? sideBeretBack : sideBeretFront,
      capPal
    );
  } else if (config.headwearId === 'academy_brim_hat') {
    // Chic Pixel Full HD Crimson-Red French Beret worn tilted to one side (matching reference)
    const hatPal = {
      O: OUTLINE,
      N: '#450A0A', // deep tucked band rim
      D: '#991B1B', // draped burgundy fold
      B: '#DC2626', // vibrant Parisian crimson wool
      H: '#EF4444', // curved wool highlight
      L: '#FCA5A5', // soft satin sheen
      G: '#FACC15', // gold brooch pin
      Y: '#FEF08A', // pearl-gold glint
      R: '#FFFBEB', // ivory pearl accent
    };
    const redBeretFront = [
      '........OOOOOOOOOOOOOO............',
      '.....OOOHHHHHHHHHHHHHHOO..........',
      '...OOHHHHLLLLLLLLLLLHHHHOO........',
      '..OHHHLLLLLLBBBBLLLLLLHHHHO.......',
      '.OHHHLLLBBBBBBBBBBBBBBLLHHHO......',
      'OBHHLLBBBBBBBBBBBBBBBBBBLLHHHO....',
      'OBBBBBBBBBBBBBBBBBBBBBBBBBHHHBO...',
      '.OBBBBBBBBBBBBBBBBBBBBBBBBBBHBBBO.',
      '..OBBGGYGBBBBBBBDDDDDDDDDBBBBBBBBO',
      '...ONGYRGGDDDDDDDDDDDDDDDDBBBBBBBO',
      '....OONNNNNNNNNDDDDDDDDDDDDBBBBBBO',
      '......OOOOOOOOONNNNNNNNNDDDDDDDDO.',
      '...............OOOOOOOOONNNNDDDDO.',
      '........................OOOOOOOO..',
    ];
    const redBeretBack = [
      '............OOOOOOOOOOOOOO........',
      '..........OOHHHHHHHHHHHHHHOOO.....',
      '........OOHHHHLLLLLLLLLLLHHHHOO...',
      '.......OHHHHLLLLLLBBBBLLLLLLHHHO..',
      '......OHHHLLBBBBBBBBBBBBBBLLLHHHO.',
      '....OHHHLLBBBBBBBBBBBBBBBBBBLLHHBO',
      '...OBHHHBBBBBBBBBBBBBBBBBBBBBBBBBO',
      '.OBBBHBBBBBBBBBBBBBBBBBBBBBBBBBO..',
      'OBBBBBBBBBDDDDDDDDDBBBBBBBBBBO....',
      'OBBBBBBBBDDDDDDDDDDDDDDDDDNOO.....',
      'OBBBBBBBDDDDDDDDDDDNNNNNNNNNOO....',
      '.ODDDDDDDNNNNNNNNNOOOOOOOOO.......',
      '.ODDDDNNNNOOOOOOOOO...............',
      '..OOOOOOOO........................',
    ];
    b.bitmap(
      isBack ? 25 : 37,
      -1 + hy,
      isBack ? redBeretBack : redBeretFront,
      hatPal
    );
  } else if (config.headwearId === 'cat_headband') {
    // Bold Pixel Full HD standalone black cat ears on left & right crown (NO connecting headband bar)
    const catEarsHalf = [
      '....OOO..............',
      '...OKKKO.............',
      '..OKBBHKO............',
      '..OKBPPBKO...........',
      '.OKBPPPPBKO..........',
      '.OKBPPDPBKO..........',
      'OKBBPPDPBBKO.........',
      'OKBPPPDPPBKO.........',
      'OKBPPDDPPBKO.........',
      '.OKBBPPPBBKO.........',
      '..OKKBBBBKKO.........',
      '...OOOOOOOOO.........',
    ];
    b.bitmap(27, -1 + hy, catEarsHalf.map(mirrorRow), {
      O: OUTLINE,
      K: '#18181B',
      B: '#27272A',
      H: '#3F3F46',
      P: isBack ? '#27272A' : '#F9A8D4',
      D: isBack ? '#18181B' : '#F472B6',
    });
  } else if (config.headwearId === 'hellokitty_ears') {
    // Strictly ONLY 2 crisp white Hello Kitty cat ears on top of head (NO headband bar, NO face mask)
    const hkEarsHalf = [
      '....OOO..............',
      '...OWWWO.............',
      '..OWWFFWO............',
      '..OWWPPWWO...........',
      '.OWWPPPPWWO..........',
      '.OWWPPDPWWO..........',
      'OWWWPPDPWWWO.........',
      'OWWPPPDPPWWWO........',
      'OWWPPDDPPWWWO........',
      '.OWWWPPPWWWO.........',
      '..OWWWWWWWO..........',
      '...OOOOOOOOO.........',
    ];
    b.bitmap(27, -1 + hy, hkEarsHalf.map(mirrorRow), {
      O: OUTLINE,
      W: '#FFFFFF',
      F: '#F8FAFC',
      P: isBack ? '#E2E8F0' : '#FBCFE8',
      D: isBack ? '#CBD5E1' : '#F472B6',
    });
  }
}

// Phần tóc nằm SAU đầu và thân (vẽ trước thân) để tóc không che mặt/ngực/áo.
function drawHairBehind(
  b: PixelWriter,
  config: AvatarConfig,
  anim: ReturnType<typeof getBase2Anim>
) {
  if (config.view === 'back') return;
  if (drawUnifiedHairBehind(b, config, anim.headY, false)) {
    return;
  }
  if (config.hairStyle in CROPPED_HAIR_SPRITES) {
    const cropped =
      CROPPED_HAIR_SPRITES[config.hairStyle as CroppedHairStyleId];
    if (cropped.frontBehind && cropped.frontBehind.rows.length > 0) {
      b.bitmap(
        cropped.frontBehind.ox,
        cropped.frontBehind.oy + anim.headY,
        cropped.frontBehind.rows,
        cropped.frontBehind.palette
      );
    }
    return;
  }
  const sprite =
    config.hairStyle in SHEET_HAIR_SPRITES
      ? SHEET_HAIR_SPRITES[config.hairStyle as SheetHairStyleId].frontBehind
      : config.hairStyle in TRADITIONAL_HAIR_SPRITES
      ? TRADITIONAL_HAIR_SPRITES[config.hairStyle as TraditionalHairId].frontBehind
      : undefined;
  if (!sprite || sprite.rows.length === 0) return;
  const base = config.hairColor;
  if (config.hairStyle in TRADITIONAL_HAIR_SPRITES) {
    b.bitmap(sprite.ox, sprite.oy + anim.headY, sprite.rows, {
      K: hairOutlineColor(base),
      S: adjustColor(base, -44),
      M: adjustColor(base, -18),
      B: base,
      H: adjustColor(base, 24),
      O: OUTLINE,
      '1': '#B98D54',
      '2': '#DCBA7E',
      '3': '#F3D396',
      '4': '#FCE8BC',
      X: '#23304C',
      Y: '#384D76',
      Z: '#526A9E',
      R: '#8A1E21',
      E: '#B73436',
      F: '#D8494A',
      G: '#F3D47A',
      Q: '#D9A74A',
      W: '#FEF3C7',
      N: '#FFFFFF',
      L: '#E2E8F0',
      P: '#FADADD',
      A: '#F497A9',
      C: '#7C4D30',
      D: '#52301B',
      T: '#C99E72',
    });
    return;
  }
  b.bitmap(sprite.ox, sprite.oy + anim.headY, sprite.rows, {
    K: hairOutlineColor(base),
    S: adjustColor(base, -44),
    M: adjustColor(base, -18),
    B: base,
    H: adjustColor(base, 24),
    W: '#F8FAFC',
    P: '#F48FB1',
    T: '#38BDF8',
  });
}

function drawHair(
  b: PixelWriter,
  config: AvatarConfig,
  anim: ReturnType<typeof getBase2Anim>
) {
  if (config.hairStyle === 'bald') return;

  const hy = anim.headY;
  const isBack = config.view === 'back';

  if (drawUnifiedHair(b, config, hy, isBack)) {
    return;
  }

  const base = config.hairColor;
  const hi = adjustColor(base, 36);
  const mid = adjustColor(base, -16);
  const sh = adjustColor(base, -38);
  const hairOutline = '#4A2E1B';

  if (config.hairStyle in CROPPED_HAIR_SPRITES) {
    const spritePair = CROPPED_HAIR_SPRITES[config.hairStyle as CroppedHairStyleId];
    const sprite = isBack ? spritePair.back : spritePair.front;
    b.bitmap(sprite.ox, sprite.oy + hy, sprite.rows, sprite.palette);
    return;
  }

  if (config.hairStyle in SHEET_HAIR_SPRITES) {
    const spritePair = SHEET_HAIR_SPRITES[config.hairStyle as SheetHairStyleId];
    const sprite = isBack ? spritePair.back : spritePair.front;
    const sheetPal = {
      K: hairOutlineColor(base),
      S: adjustColor(base, -44),
      M: adjustColor(base, -18),
      B: base,
      H: adjustColor(base, 24),
      W: '#F8FAFC',
      P: '#F48FB1',
      T: '#38BDF8',
    };
    b.bitmap(sprite.ox, sprite.oy + hy, sprite.rows, sheetPal);
    return;
  }

  // Vietnamese traditional hairstyles & Nón lá (extracted pixel-accurate bitmaps)
  if (config.hairStyle in TRADITIONAL_HAIR_SPRITES) {
    const spritePair = TRADITIONAL_HAIR_SPRITES[config.hairStyle as TraditionalHairId];
    const sprite = isBack ? spritePair.back : spritePair.front;
    const vnPal = {
      O: OUTLINE,
      K: hairOutlineColor(base),
      S: adjustColor(base, -44),
      M: adjustColor(base, -18),
      B: base,
      H: adjustColor(base, 24),
      '1': '#B98D54',
      '2': '#DCBA7E',
      '3': '#F3D396',
      '4': '#FCE8BC',
      X: '#23304C',
      Y: '#384D76',
      Z: '#526A9E',
      R: '#8A1E21',
      E: '#B73436',
      F: '#D8494A',
      G: '#F3D47A',
      Q: '#D9A74A',
      W: '#FEF3C7',
      N: '#FFFFFF',
      L: '#E2E8F0',
      P: '#FADADD',
      A: '#F497A9',
      C: '#7C4D30',
      D: '#52301B',
      T: '#C99E72',
    };
    b.bitmap(sprite.ox, sprite.oy + hy, sprite.rows, vnPal);
    return;
  }

  if (config.hairStyle === 'snow_prince_hair') {
    const pal = {
      O: OUTLINE,
      K: hairOutlineColor(base),
      H: adjustColor(base, 28),
      B: base,
      M: adjustColor(base, -16),
      S: adjustColor(base, -38),
    };
    if (isBack) {
      const princeBackHalf = [
        '.............KKKKKKKKKKK',
        '..........KKKBBBBHHHBBBB',
        '........KKBBBBHHHHHHHHBB',
        '.......KBBBBHHHHHHHHHHHH',
        '......KBBBBHHHBBBBBBBBBB',
        '.....KBBBBBBBBBBBBMBBBBB',
        '.....KBBBBHBBBBBBBMBBBBB',
        '....KBBBBHHBBBBBBBMBBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '....KBBBBBBBBBBBBBBMBBBB',
        '.....KBBBBBBBBBBBBBBBBBB',
        '.....KBBBSSBBBBSSBBBBSSB',
        '......KBSSK.KBSSK.KBSSK.',
        '.......KSK...KSK...KSK..',
        '........K.....K.....K...',
      ];
      b.bitmap(24, 11 + hy, princeBackHalf.map(mirrorRow), pal);
      return;
    }

    const princeFrontRows = [
      '...................KKKKKK.......................',
      '..............KKKKBBHHHHHBBKKKK.................',
      '..........KKKKBBBBBBHHHHHHBBBBBBKKKK............',
      '........KKBBBBBBBBHHHHHHHHHHBBBBBBBBKK..........',
      '.......KBBBBHHHHHHHHBBBBBBHHHHHHHHBBBBK.........',
      '......KBBBHHHHHHHHHHBBBBBBHHHHHHHHHHBBBK........',
      '.....KBBBHHHBBBBBBBBBBBBBBBBBBBBBBHHHBBBK.......',
      '....KBBBHHBBBBBBBBBBBBBBBBBBBBBBBBBBHHBBBK......',
      '....KBBBBBBMBBBBBBBMMBBBBBBBBMMBBBBBBMBBBK......',
      '....KBBBBBMBBBBBBBMBBBBBBBBBBBMBBBBBBMBBBK......',
      '....KBBBBMBBBBBBBMBBBBBBBBBBBBBMBBBBBMBBBK......',
      '....KBBBBMBBBBBBSBBBBBBBBBBBBBBBSBBBBMBBBK......',
      '...KBBBBBBMBBBBSKBBBBBBK.KBBBBBBKSBBBMBBBBK.....',
      '...KBBBBBBBSBBSK.KBBBBK...KBBBBK.KSBBSBBBBK.....',
      '..KKBBBBBBBBKSK...KBBK.....KBBK...KSKBBBBBBKK...',
      '.KKBBBBBBBSK.K.....KK.......KK.....K.KSBBBBBBKK.',
      '.KBBBBBBBSK...........................KSBBBBBBK.',
      '..KKBBBBBK.............................KBBBBKK..',
      '...KBBBBK...............................KBBBK...',
      '...KBBBSK...............................KSBBK...',
      '....KSSK.................................KSSK...',
      '.....KK...................................KK....',
    ];
    b.bitmap(24, 10 + hy, princeFrontRows, pal);
    return;
  }

  if (config.hairStyle === 'winter_gala') {
    const pal = {
      O: OUTLINE,
      K: hairOutline,
      H: hi,
      B: base,
      M: mid,
      S: sh,
    };

    if (isBack) {
      const backHalfRows = [
        '.............KKKKKKKKKKK',
        '..........KKKBBBBHHHBBBB',
        '........KKBBBBHHHHHHHHBB',
        '.......KBBBBHHHHHHHHHHHH',
        '......KBBBBHHHBBBBBBBBBB',
        '.....KBBBBBBBBBBBBBBBBBB',
        '.....KBBBBBBBBBBBBBBBBBB',
        '.....KBBBBBBBBBBBBBBBBBB',
        '.....KBBBBBBBBBBBBBBBBBB',
        '.....KBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBBBBBBBBBBBBBBBBB',
        '....KBBBSSBBBBSSBBBBSSBB',
        '....KBSSK.KBSSSK.KBSSK.K',
        '.....KSK...KBSK...KSK...',
        '......K.....KK.....K....',
      ];
      b.bitmap(24, 11 + hy, backHalfRows.map(mirrorRow), pal);
      return;
    }

    const frontRows = [
      '.....................KKKK.......................',
      '...............KKKKBBHHHHHBBKKKK................',
      '...........KKKKBBBBBBHHHHHHBBBBBBKKKK...........',
      '.........KKBBBBBBBBHHHHHHHHHHBBBBBBBBKK.........',
      '........KBBBBHHHHHHHHBBBBBBHHHHHHHHBBBBK........',
      '.......KBBBHHHHHHHHHHBBBBBBHHHHHHHHHHBBBK.......',
      '......KBBBHHHBBBBBBBBBBBBBBBBBBBBBBHHHBBBK......',
      '.....KBBBHHBBBBBBBBBBBBBBBBBBBBBBBBBBHHBBBK.....',
      '....KBBBBBBBBMMBBBBBBBBMMBBBBBBBBMMBBBBBBBBK....',
      '....KBBBBBBBMBBBBBBBBBMBBBBBBBBBMBBBBBBBBBBK....',
      '....KBBBBBBMBBBBBBBBBMBBBBBBBBBMBBBBBBBBBBBK....',
      '....KBBBBBBMBBBBBBBBBMBBBBBBBBBMBBBBBBBBBBBK....',
      '...KBBBBBBBSBBBBBBBBBSBBBBBBBBBSBBBBBBBBBBBBK...',
      '...KBBBBBBBBMBBBBBBBBMBBBBBBBBMBBBBBBBBBBBBBK...',
      '..KKBBBBBKSKBBBBBBKSKBBBBBBKSKBBBBBBKSKBBBBBKK..',
      '.KKBBBBBBK.KBBBBBBK.KBBBBBBK.KBBBBBBK.KBBBBBBKK.',
      '.KBBBBBBK...KBBBBK...KBBBBK...KBBBBK...KBBBBBBK.',
      'KKBBBBBSK....KBBK....KBBBSK....KBBK....KSBBBBBKK',
      'KBBBBBBK......K.......KBBK......K.......KBBBBBBK',
      '.KKBBBKSK.............KSK..............KSKBBBKK.',
      '..KBBBK.K..............K...............K.KBBBK..',
      '..KBBBK..................................KBBBK..',
      '...KBSK..................................KSBK...',
      '..KKBSK..................................KSBKK..',
      '...KSSK..................................KSSK...',
      '....KK....................................KK....',
    ];
    b.bitmap(24, 10 + hy, frontRows, pal);
    return;
  }

  const stdPal = {
    O: OUTLINE,
    H: hi,
    B: base,
    M: mid,
    S: sh,
  };

  if (isBack) {
    const backCommonHalf = [
      '............OOOOOOOOOO',
      '.........OOOBBBBHHHHBB',
      '.......OOBBBBHHHHHHHHB',
      '......OBBBBHHHHHHHHHHH',
      '.....OBBBBHHHBBBBBBBBB',
      '.....OBBHHBBBBBBBBMBBB',
      '.....OBBHBBBBBBBBBBMBB',
      '.....OBBBBBBBBBBBBBMBB',
      '.....OBBBHHHHBBBBHHMBB',
      '.....OBBBBMMBBBBBBMBBB',
      '.....OBBBBBBBBBBBBMBBB',
      '.....OBBBBBMBBBBBBBMBB',
      '.....OBBBBBMBBBBBBBMBB',
      '.....OBBBBBMBBBBBBBMBB',
      '.....OBBBBBMBBBBBBBMBB',
      '.....OBBBBBMBBBBBBBMBB',
      '.....OBBBBSMBBBBBBSMBB',
      '.....OBBBBSMBBBBBBSMBB',
      '.....OBBBBSSMBBBBSSMBB',
      '......OBBBSSMBBBBSSMSS',
      '......OBBSSSMBBBBSSMSS',
      '.......OSSSSMBBBBSSSMS',
      '........OSSSSSSOSSSSSS',
      '.........OOOOOO.OOOOOO',
    ];
    if (config.hairStyle === 'long_straight') {
      const longTailHalf = [
        '.....OBBBBBBBBBMBBBBBB',
        '.....OBBBBBBBBBMBBBBBB',
        '.....OBBBBBBBBBMBBBBBB',
        '.....OBBBBBBBBBMBBBBBB',
        '.....OBBBBBBBBBMBBBBBB',
        '.....OBBBBBBBBBMBBBBBB',
        '.....OBBBBBBBBBMBBBBBB',
        '.....OBBBBSSBBBSSBBBBB',
        '......OSSSOSSSSSOSSSSS',
        '.......OOO.OOOOO.OOOOO',
      ];
      const longBackTop = [
        ...backCommonHalf.slice(0, 19),
        '.....OBBBBBMBBBBBBBMBB',
        '.....OBBBBBMBBBBBBBMBB',
        '.....OBBBBBMBBBBBBBMBB',
      ];
      b.bitmap(
        26,
        11 + hy,
        [...longBackTop, ...longTailHalf].map(mirrorRow),
        stdPal
      );
    } else if (config.hairStyle === 'spiky_short') {
      const spikyBackTop = [
        '................OO....',
        '...............OHHO...',
        '........OO....OOHBHO..',
        '.......OHHO..OOBBBBHO.',
        '.......OBBHOOBBBBBBBBO',
        '......OOBBBBBHHHHHHHBB',
        '.....OOBBBBHHHHHHHHHHH',
      ];
      b.bitmap(
        26,
        7 + hy,
        [...spikyBackTop, ...backCommonHalf.slice(4)].map(mirrorRow),
        stdPal
      );
    } else {
      b.bitmap(26, 11 + hy, backCommonHalf.map(mirrorRow), stdPal);
    }
    return;
  }

  if (config.hairStyle === 'parted_bangs') {
    const partedHalf = [
      '............OOOOOOOOOO',
      '.........OOOBBBBHHHHBB',
      '.......OOBBBBHHHHHHHHB',
      '......OBBBBHHHHHHHHHHH',
      '.....OBBBBHHHBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBSB',
      '.....OBBBBBBBBBBBBBBSO',
      '.....OBBBBBBBBBBBBBBS.',
      '.....OBBBBBBBBBBBBSOO.',
      '.....OBBBBBBBBBBSOO...',
      '.....OBBBBBBBBSOO.....',
      '.....OBBBBSOOOO.......',
      '.....OBBSO............',
      '......OO..............',
    ];
    b.bitmap(26, 11 + hy, partedHalf.map(mirrorRow), stdPal);
  } else if (config.hairStyle === 'spiky_short') {
    const spikyHalf = [
      '................OO....',
      '...............OHHO...',
      '........OO....OOHBHO..',
      '.......OHHO..OOBBBBHO.',
      '.......OBBHOOBBBBBBBBO',
      '......OOBBBBBHHHHHHHBB',
      '.....OOBBBBHHHHHHHHHHH',
      '.....OBBBBHHHBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '.....OBBBBBBOBBSBBBBBB',
      '.....OBBBBBOBBSO.OBBSO',
      '.....OBBBOOSSO....OSSO',
      '.....OBBSO.OO......OO.',
      '.....OBSO.............',
      '......OO..............',
    ];
    b.bitmap(26, 7 + hy, spikyHalf.map(mirrorRow), stdPal);
  } else if (config.hairStyle === 'long_straight') {
    const longHalf = [
      '............OOOOOOOOOO',
      '.........OOOBBBBHHHHBB',
      '.......OOBBBBHHHHHHHHB',
      '......OBBBBHHHHHHHHHHH',
      '.....OBBBBHHHBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '.....OBBBBBBBBBBBBBBBB',
      '....OBBBBBBBBBBBBBBBBB',
      '....OBBBBBBBBBBBBBBSBB',
      '....OBBBBBBBBBBBBBSO.O',
      '....OBBBBBBBBBBSOOO...',
      '....OBBBBBOBSOOO......',
      '....OBBBBOBSO.........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBBBBOBO..........',
      '....OBSSSOBO..........',
      '....OBSSSOBO..........',
      '.....OOOOOO...........',
    ];
    b.bitmap(26, 11 + hy, longHalf.map(mirrorRow), stdPal);
  }
}

let sharedOffscreenCanvas: HTMLCanvasElement | null = null;
let sharedPixelBuf: CrispPixelBuffer | null = null;

function acquireSharedPixelBuffer(): {
  canvas: HTMLCanvasElement;
  buf: CrispPixelBuffer;
} {
  if (!sharedOffscreenCanvas || !sharedPixelBuf) {
    sharedOffscreenCanvas = document.createElement('canvas');
    sharedPixelBuf = new CrispPixelBuffer(sharedOffscreenCanvas);
  } else {
    sharedPixelBuf.reset();
  }
  return { canvas: sharedOffscreenCanvas, buf: sharedPixelBuf };
}

export function renderBase2ToCanvas(
  targetCanvas: HTMLCanvasElement,
  config: AvatarConfig,
  scale = 1,
  options: {
    action?: CharacterAction;
    tick?: number;
    hideHandItem?: boolean;
    skipEffects?: boolean;
    hideShadow?: boolean;
    bailiffPose?: BailiffPoseSpec;
  } = {}
) {
  ensureOutfitPackForConfig(config);
  const action = options.action ?? 'idle';
  const tick = options.tick ?? 0;
  const effectiveHideHand = Boolean(
    options.hideHandItem || isActionSuspendingHandItem(action, config.mountId)
  );
  const effectiveMountId = isActionSuspendingMount(action)
    ? 'none'
    : config.mountId;
  const effectiveConfig: AvatarConfig =
    (effectiveHideHand && config.handId !== 'none') ||
    effectiveMountId !== config.mountId
      ? {
          ...config,
          handId: effectiveHideHand ? 'none' : config.handId,
          mountId: effectiveMountId,
        }
      : config;

  const { canvas: offscreen, buf } = acquireSharedPixelBuffer();
  const anim = getBase2Anim(
    action,
    tick,
    effectiveConfig,
    effectiveHideHand,
    options.bailiffPose
  );

  const imageHairEntry = getImageHairEntry(effectiveConfig.hairStyle);
  const hasHiResOutfit = hasLoadedUnifiedHiResOutfit(effectiveConfig);
  const hasHiResShoes = hasLoadedUnifiedHiResShoes(effectiveConfig);
  const hasHiResHeadwear = hasLoadedUnifiedHiResHeadwear(effectiveConfig);
  if (imageHairEntry || hasHiResOutfit || hasHiResShoes || hasHiResHeadwear) {
    targetCanvas.width = BASE2_WIDTH * scale;
    targetCanvas.height = BASE2_HEIGHT * scale;
    const ctx = targetCanvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);

    const sheetImg = imageHairEntry
      ? getLoadedHairSheetImage(imageHairEntry.sheetUrl)
      : null;
    const blitPixelBuf = () => {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        offscreen,
        0,
        0,
        BASE2_WIDTH,
        BASE2_HEIGHT,
        0,
        0,
        targetCanvas.width,
        targetCanvas.height
      );
    };
    const drawImageHairPart = (spec: ImageHairRectSpec | undefined) => {
      if (!spec || !sheetImg) return;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(
        sheetImg,
        spec.sx,
        spec.sy,
        spec.sw,
        spec.sh,
        (BASE2_SIDE_PAD + spec.dx) * scale,
        (BASE2_TOP_PAD + spec.dy + anim.headY) * scale,
        spec.dw * scale,
        spec.dh * scale
      );
      ctx.restore();
    };

    const hairWriter = createHairMaskedPixelWriter(
      buf,
      effectiveConfig.headwearId,
      anim.headY
    );

    // Phase 1: shadow -> HiRes mount pavilion under-layer -> behind-back accessory + behind-body hair
    if (!options.hideShadow) {
      drawShadow(buf, action, anim.bodyY, anim.mount);
      blitPixelBuf();
      buf.reset();
    }
    if (anim.mount.active) {
      drawMountHiResUnderRider(
        ctx,
        scale,
        BASE2_SIDE_PAD,
        BASE2_TOP_PAD,
        anim.mount,
        tick,
        effectiveConfig.view === 'back'
      );
    }
    drawBackAccessory(buf, effectiveConfig, anim, 'behind', tick, action);
    if (!imageHairEntry) {
      drawHairBehind(hairWriter, effectiveConfig, anim);
    }
    blitPixelBuf();
    if (imageHairEntry && effectiveConfig.view !== 'back') {
      drawImageHairPart(imageHairEntry.frontBehind);
    }

    // Phase 2: mount + body + arms + behind-hair headwear + head/face + hi-res outfit + main hair
    const isSitPose = action === 'sit' || anim.mount.useSeatedMountPose;
    const hasHiResBoots =
      (hasHiResOutfit && hasLoadedUnifiedHiResBoots(effectiveConfig)) ||
      hasHiResShoes;
    buf.reset();
    if (anim.mount.active) {
      const lLegX = (isSitPose ? 41.5 : 42.5) + (isSitPose ? 0 : anim.mount.leftLegDx);
      const rLegX = (isSitPose ? 53.5 : 52.5) + (isSitPose ? 0 : anim.mount.rightLegDx);
      const lLegBottom = 97 + anim.bodyY + anim.leftLegDy;
      const rLegBottom = 97 + anim.bodyY + anim.rightLegDy;
      drawMountUnderRider(
        buf.ctx,
        BASE2_SIDE_PAD,
        BASE2_TOP_PAD,
        anim.mount,
        lLegX,
        rLegX,
        lLegBottom,
        rLegBottom,
        tick,
        effectiveConfig.view === 'back'
      );
    }
    drawBodyAndArms(buf, effectiveConfig, anim, action);
    if (anim.mount.active && !hasHiResBoots) {
      const lLegX = (isSitPose ? 41.5 : 42.5) + (isSitPose ? 0 : anim.mount.leftLegDx);
      const rLegX = (isSitPose ? 53.5 : 52.5) + (isSitPose ? 0 : anim.mount.rightLegDx);
      const lLegBottom = 97 + anim.bodyY + anim.leftLegDy;
      const rLegBottom = 97 + anim.bodyY + anim.rightLegDy;
      drawMountOverRider(
        buf.ctx,
        BASE2_SIDE_PAD,
        BASE2_TOP_PAD,
        anim.mount,
        lLegX,
        rLegX,
        lLegBottom,
        rLegBottom,
        effectiveConfig.view === 'back'
      );
    }
    if (
      !effectiveHideHand &&
      effectiveConfig.handId === 'retro_camera' &&
      effectiveConfig.view === 'back' &&
      action !== 'cry'
    ) {
      const neckY = 51 + anim.bodyY;
      buf.rect(42, neckY, 12, 2, '#451A03');
      buf.rect(43, neckY, 10, 1, '#B45309');
    }
    if (!hasHiResOutfit) {
      drawBackAccessory(buf, effectiveConfig, anim, 'frontOfBack', tick, action);
    }
    drawHeadwear(buf, effectiveConfig, anim, 'behindHair', tick);
    drawHeadAndFace(buf, effectiveConfig, anim, action);
    drawUnifiedFaceMask(buf, effectiveConfig, anim.headY, effectiveConfig.view === 'back');
    blitPixelBuf();

    if (hasHiResOutfit || hasHiResShoes) {
      const lDx = isSitPose ? 0 : anim.mount.leftLegDx;
      const rDx = isSitPose ? 0 : anim.mount.rightLegDx;
      const sxL = (isSitPose ? 38 : 39) + lDx;
      const sxR = (isSitPose ? 50 : 49) + rDx;
      const lLegBottom = 97 + anim.bodyY + anim.leftLegDy;
      const rLegBottom = 97 + anim.bodyY + anim.rightLegDy;
      drawUnifiedHiResOutfit(
        ctx,
        effectiveConfig,
        scale,
        BASE2_SIDE_PAD,
        BASE2_TOP_PAD,
        anim.bodyY,
        effectiveConfig.view === 'back',
        isSitPose,
        sxL,
        sxR,
        lLegBottom,
        rLegBottom,
        38.5,
        56.5,
        55.5 + anim.bodyY,
        anim.leftHandX,
        anim.leftHandY,
        anim.rightHandX,
        anim.rightHandY
      );
      if (anim.mount.active && hasHiResBoots) {
        const lLegX = (isSitPose ? 41.5 : 42.5) + lDx;
        const rLegX = (isSitPose ? 53.5 : 52.5) + rDx;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.scale(scale, scale);
        drawMountOverRider(
          ctx,
          BASE2_SIDE_PAD,
          BASE2_TOP_PAD,
          anim.mount,
          lLegX,
          rLegX,
          lLegBottom,
          rLegBottom,
          effectiveConfig.view === 'back'
        );
        ctx.restore();
      }
      if (hasHiResOutfit && effectiveConfig.backId !== 'none') {
        buf.reset();
        drawBackAccessory(buf, effectiveConfig, anim, 'frontOfBack', tick, action);
        blitPixelBuf();
      }
    }

    if (imageHairEntry) {
      drawImageHairPart(
        effectiveConfig.view === 'back' ? imageHairEntry.back : imageHairEntry.front
      );
    } else {
      buf.reset();
      drawHair(hairWriter, effectiveConfig, anim);
      blitPixelBuf();
    }

    // Phase 3: overHair headwear + mascot + handheld + premium effects
    if (hasHiResHeadwear) {
      drawUnifiedHiResHeadwear(
        ctx,
        effectiveConfig,
        scale,
        BASE2_SIDE_PAD,
        BASE2_TOP_PAD,
        anim.headY,
        effectiveConfig.view === 'back',
        tick
      );
    }
    buf.reset();
    drawHeadwear(buf, effectiveConfig, anim, 'overHair', tick);
    drawMascot(buf, effectiveConfig, tick);
    if (action === 'feed') {
      const bx = Math.round(anim.leftHandX);
      const by = Math.round(anim.leftHandY);
      buf.fillRoundedRect(bx - 5, by - 2, 11, 13, 3, OUTLINE);
      buf.fillRoundedRect(bx - 4, by - 1, 9, 11, 2, '#FDE68A');
      buf.rect(bx - 3, by + 2, 7, 6, '#F59E0B');
      buf.rect(bx - 2, by + 4, 5, 2, '#FEF9C3');
      buf.rect(bx - 3, by - 4, 7, 3, '#D97706');
      buf.fillCircle(bx, by, 2.3, SKIN_PALETTES[config.skinTone].base);
    } else if (action === 'serve_cloche') {
      const cx = Math.round(anim.rightHandX) + 1;
      const baseY = Math.round(anim.rightHandY) - 1;
      const CL_PAL: Record<string, string> = {
        o: '#1E293B',
        d: '#475569',
        m: '#94A3B8',
        s: '#CBD5E1',
        l: '#F1F5F9',
        '*': '#FFFFFF',
        t: '#64748B',
      };
      const clocheRows = [
        '.......ooo.......',
        '......ol*mo......',
        '.......ooo.......',
        '.....ool*soo.....',
        '...ool**sssmdoo..',
        '..ol**ssssmmmddo.',
        '.ol*ssssssmmmmddo',
        '.osssssssmmmmdddo',
        '.ommmmmmmddddtddo',
        'ooooooooooooooooo',
        'ollllllllllssssdo',
        'ooooooooooooooooo',
      ];
      buf.bitmap(cx - 8, baseY - 11, clocheRows, CL_PAL);
      buf.fillCircle(anim.rightHandX, anim.rightHandY + 1, 2.3, SKIN_PALETTES[config.skinTone].base);
    } else if (
      !effectiveHideHand &&
      effectiveConfig.handId === 'retro_camera' &&
      effectiveConfig.view !== 'back' &&
      action !== 'cry'
    ) {
      const camBy = anim.bodyY;
      const skin = SKIN_PALETTES[effectiveConfig.skinTone];
      buf.fillCapsule(43, 51 + camBy, 40.5, 65 + camBy, 1.3, '#451A03');
      buf.fillCapsule(43, 51 + camBy, 40.5, 65 + camBy, 0.55, '#D97706');
      buf.fillCapsule(52, 51 + camBy, 54.5, 65 + camBy, 1.3, '#451A03');
      buf.fillCapsule(52, 51 + camBy, 54.5, 65 + camBy, 0.55, '#D97706');
      buf.px(40, 64 + camBy, '#FACC15');
      buf.px(55, 64 + camBy, '#FACC15');
      const CAM_PAL: Record<string, string> = {
        o: '#18181B',
        s: '#F8FAFC',
        m: '#CBD5E1',
        d: '#64748B',
        y: '#FACC15',
        r: '#EF4444',
        c: '#D97706',
        b: '#92400E',
        k: '#451A03',
        l: '#1E293B',
        u: '#0284C7',
        a: '#38BDF8',
        w: '#FFFFFF',
      };
      const camRows = [
        '...ooo....ooo.....',
        '..oyyyo..ossso....',
        '.oooooooooooooooo.',
        'ossswmmddmmmsssmmo',
        'omswwdommommsssmro',
        'oooooooooooooooooo',
        'okbccoollllooccbko',
        'okbcbbolwuuulobbko',
        'okbbbblwaauaulbbko',
        'okbbbbluauuualbbko',
        'okbbbklbuuuulobbko',
        'okkkkkoollllookkko',
        '.oooooooooooooooo.',
      ];
      buf.bitmap(39, 63 + camBy, camRows, CAM_PAL);
      if (Math.abs(anim.leftHandX - 34) <= 2 && Math.abs(anim.leftHandY - (71 + camBy)) <= 2) {
        buf.rect(38, 69 + camBy, 2, 3, OUTLINE);
        buf.rect(38, 70 + camBy, 2, 2, skin.base);
        buf.px(39, 70 + camBy, skin.light);
      }
      if (Math.abs(anim.rightHandX - 61) <= 2 && Math.abs(anim.rightHandY - (71 + camBy)) <= 2) {
        buf.rect(55, 69 + camBy, 2, 3, OUTLINE);
        buf.rect(55, 70 + camBy, 2, 2, skin.base);
        buf.px(55, 70 + camBy, skin.light);
      }
    } else if (!effectiveHideHand && effectiveConfig.handId !== 'none' && action !== 'cry') {
      if (anim.leftExtended) {
        drawHandItem(buf, effectiveConfig, anim.leftHandX, anim.leftHandY, true, action, tick);
      }
      if (anim.rightExtended && !anim.mount.useDandelionGripPose && !(action === 'wave' && !anim.leftExtended)) {
        drawHandItem(buf, effectiveConfig, anim.rightHandX, anim.rightHandY, false, action, tick);
      }
    }
    if (anim.mount.active) {
      drawMountTopLayer(
        buf.ctx,
        BASE2_SIDE_PAD,
        BASE2_TOP_PAD,
        anim.mount,
        anim.rightHandX,
        anim.rightHandY,
        tick,
        effectiveConfig.view === 'back',
        SKIN_PALETTES[effectiveConfig.skinTone],
        anim.leftHandX,
        anim.leftHandY
      );
    }
    if (!options.skipEffects) {
      drawPremiumAvatarEffects(
        buf.ctx,
        effectiveConfig,
        0,
        0,
        tick,
        1,
        action,
        action === 'hoa_than_cast' ||
        action === 'thuong_quan_cast' ||
        action === 'phuc_than_cast' ||
        action === 'akatsuki_cast' ||
        action === 'rita_escanor_cast'
          ? tick
          : undefined
      );
    }
    blitPixelBuf();
    if (anim.mount.active) {
      drawMountHiResTopLayer(
        ctx,
        scale,
        BASE2_SIDE_PAD,
        BASE2_TOP_PAD,
        anim.mount,
        anim.leftHandX,
        anim.leftHandY,
        tick,
        effectiveConfig.view === 'back'
      );
      if (!options.skipEffects && anim.mount.mountId === 'crystal_flower') {
        drawCrystalFlowerRoofBloom(
          ctx,
          (79 + BASE2_SIDE_PAD) * scale,
          (anim.mount.bodyYOffset - 29 + BASE2_TOP_PAD) * scale,
          tick,
          scale
        );
      }
    }
    return;
  }

  const hairWriter = createHairMaskedPixelWriter(
    buf,
    effectiveConfig.headwearId,
    anim.headY
  );
  if (!options.hideShadow) {
    drawShadow(buf, action, anim.bodyY, anim.mount);
  }
  drawBackAccessory(buf, effectiveConfig, anim, 'behind', tick, action);
  drawHairBehind(hairWriter, effectiveConfig, anim);
  if (anim.mount.active) {
    const isSitPose = action === 'sit' || anim.mount.useSeatedMountPose;
    const lLegX = (isSitPose ? 41.5 : 42.5) + (isSitPose ? 0 : anim.mount.leftLegDx);
    const rLegX = (isSitPose ? 53.5 : 52.5) + (isSitPose ? 0 : anim.mount.rightLegDx);
    const lLegBottom = 97 + anim.bodyY + anim.leftLegDy;
    const rLegBottom = 97 + anim.bodyY + anim.rightLegDy;
    drawMountUnderRider(
      buf.ctx,
      BASE2_SIDE_PAD,
      BASE2_TOP_PAD,
      anim.mount,
      lLegX,
      rLegX,
      lLegBottom,
      rLegBottom,
      tick,
      effectiveConfig.view === 'back'
    );
  }
  drawBodyAndArms(buf, effectiveConfig, anim, action);
  if (anim.mount.active) {
    const isSitPose = action === 'sit' || anim.mount.useSeatedMountPose;
    const lLegX = (isSitPose ? 41.5 : 42.5) + (isSitPose ? 0 : anim.mount.leftLegDx);
    const rLegX = (isSitPose ? 53.5 : 52.5) + (isSitPose ? 0 : anim.mount.rightLegDx);
    const lLegBottom = 97 + anim.bodyY + anim.leftLegDy;
    const rLegBottom = 97 + anim.bodyY + anim.rightLegDy;
    drawMountOverRider(
      buf.ctx,
      BASE2_SIDE_PAD,
      BASE2_TOP_PAD,
      anim.mount,
      lLegX,
      rLegX,
      lLegBottom,
      rLegBottom,
      effectiveConfig.view === 'back'
    );
  }
  if (
    !effectiveHideHand &&
    effectiveConfig.handId === 'retro_camera' &&
    effectiveConfig.view === 'back' &&
    action !== 'cry'
  ) {
    // Back-of-neck brown leather strap when camera hangs on front chest
    const neckY = 51 + anim.bodyY;
    buf.rect(42, neckY, 12, 2, '#451A03');
    buf.rect(43, neckY, 10, 1, '#B45309');
  }
  drawBackAccessory(buf, effectiveConfig, anim, 'frontOfBack', tick, action);
  drawHeadwear(buf, effectiveConfig, anim, 'behindHair', tick);
  drawHeadAndFace(buf, effectiveConfig, anim, action);
  drawUnifiedFaceMask(buf, effectiveConfig, anim.headY, effectiveConfig.view === 'back');
  drawHair(hairWriter, effectiveConfig, anim);
  drawHeadwear(buf, effectiveConfig, anim, 'overHair', tick);
  drawMascot(buf, effectiveConfig, tick);

  if (action === 'feed') {
    // Draw cute feed bag held in the character's other (left) hand
    const bx = Math.round(anim.leftHandX);
    const by = Math.round(anim.leftHandY);
    buf.fillRoundedRect(bx - 5, by - 2, 11, 13, 3, OUTLINE);
    buf.fillRoundedRect(bx - 4, by - 1, 9, 11, 2, '#FDE68A');
    buf.rect(bx - 3, by + 2, 7, 6, '#F59E0B');
    buf.rect(bx - 2, by + 4, 5, 2, '#FEF9C3');
    buf.rect(bx - 3, by - 4, 7, 3, '#D97706');
    buf.fillCircle(bx, by, 2.3, SKIN_PALETTES[config.skinTone].base);
  } else if (action === 'serve_cloche') {
    // Gleaming Pixel HD stainless-steel serving tray & dome cloche ("Lồng đậy đồ ăn inox")
    const cx = Math.round(anim.rightHandX) + 1;
    const baseY = Math.round(anim.rightHandY) - 1;
    const CL_PAL: Record<string, string> = {
      o: '#1E293B', // crisp dark steel outline
      d: '#475569', // brushed steel deep shade
      m: '#94A3B8', // mid stainless steel
      s: '#CBD5E1', // bright satin silver
      l: '#F1F5F9', // polished highlight
      '*': '#FFFFFF', // crisp specular gleam
      t: '#64748B', // tray underside shadow
    };
    const clocheRows = [
      '.......ooo.......',
      '......ol*mo......',
      '.......ooo.......',
      '.....ool*soo.....',
      '...ool**sssmdoo..',
      '..ol**ssssmmmddo.',
      '.ol*ssssssmmmmddo',
      '.osssssssmmmmdddo',
      '.ommmmmmmddddtddo',
      'ooooooooooooooooo',
      'ollllllllllssssdo',
      'ooooooooooooooooo',
    ];
    buf.bitmap(cx - 8, baseY - 11, clocheRows, CL_PAL);
    buf.fillCircle(anim.rightHandX, anim.rightHandY + 1, 2.3, SKIN_PALETTES[config.skinTone].base);
  } else if (
    !effectiveHideHand &&
    effectiveConfig.handId === 'retro_camera' &&
    effectiveConfig.view !== 'back' &&
    action !== 'cry'
  ) {
    // Pixel Full HD Neck-Hung Vintage Rangefinder Camera worn lower so both arms, sleeves & hands are clearly visible
    const camBy = anim.bodyY;
    const skin = SKIN_PALETTES[effectiveConfig.skinTone];
    // Woven leather neck strap hanging from collar down to left/right camera eyelets
    buf.fillCapsule(43, 51 + camBy, 40.5, 65 + camBy, 1.3, '#451A03');
    buf.fillCapsule(43, 51 + camBy, 40.5, 65 + camBy, 0.55, '#D97706');
    buf.fillCapsule(52, 51 + camBy, 54.5, 65 + camBy, 1.3, '#451A03');
    buf.fillCapsule(52, 51 + camBy, 54.5, 65 + camBy, 0.55, '#D97706');
    // Brass eyelet rings
    buf.px(40, 64 + camBy, '#FACC15');
    buf.px(55, 64 + camBy, '#FACC15');

    const CAM_PAL: Record<string, string> = {
      o: '#18181B',
      s: '#F8FAFC',
      m: '#CBD5E1',
      d: '#64748B',
      y: '#FACC15',
      r: '#EF4444',
      c: '#D97706',
      b: '#92400E',
      k: '#451A03',
      l: '#1E293B',
      u: '#0284C7',
      a: '#38BDF8',
      w: '#FFFFFF',
    };
    const camRows = [
      '...ooo....ooo.....',
      '..oyyyo..ossso....',
      '.oooooooooooooooo.',
      'ossswmmddmmmsssmmo',
      'omswwdommommsssmro',
      'oooooooooooooooooo',
      'okbccoollllooccbko',
      'okbcbbolwuuulobbko',
      'okbbbblwaauaulbbko',
      'okbbbbluauuualbbko',
      'okbbbklbuuuulobbko',
      'okkkkkoollllookkko',
      '.oooooooooooooooo.',
    ];
    buf.bitmap(39, 63 + camBy, camRows, CAM_PAL);

    // Thumbs & fingertips resting cleanly against left & right camera edges while outer hands/arms stay visible
    if (Math.abs(anim.leftHandX - 34) <= 2 && Math.abs(anim.leftHandY - (71 + camBy)) <= 2) {
      buf.rect(38, 69 + camBy, 2, 3, OUTLINE);
      buf.rect(38, 70 + camBy, 2, 2, skin.base);
      buf.px(39, 70 + camBy, skin.light);
    }
    if (Math.abs(anim.rightHandX - 61) <= 2 && Math.abs(anim.rightHandY - (71 + camBy)) <= 2) {
      buf.rect(55, 69 + camBy, 2, 3, OUTLINE);
      buf.rect(55, 70 + camBy, 2, 2, skin.base);
      buf.px(55, 70 + camBy, skin.light);
    }
  } else if (!effectiveHideHand && effectiveConfig.handId !== 'none' && action !== 'cry') {
    if (anim.leftExtended) {
      drawHandItem(buf, effectiveConfig, anim.leftHandX, anim.leftHandY, true, action, tick);
    }
    if (anim.rightExtended && !anim.mount.useDandelionGripPose && !(action === 'wave' && !anim.leftExtended)) {
      drawHandItem(buf, effectiveConfig, anim.rightHandX, anim.rightHandY, false, action, tick);
    }
  }

  if (anim.mount.active) {
    drawMountTopLayer(
      buf.ctx,
      BASE2_SIDE_PAD,
      BASE2_TOP_PAD,
      anim.mount,
      anim.rightHandX,
      anim.rightHandY,
      tick,
      effectiveConfig.view === 'back',
      SKIN_PALETTES[effectiveConfig.skinTone],
      anim.leftHandX,
      anim.leftHandY
    );
  }

  if (!options.skipEffects) {
    drawPremiumAvatarEffects(
      buf.ctx,
      effectiveConfig,
      0,
      0,
      tick,
      1,
      action,
      action === 'hoa_than_cast' ||
      action === 'thuong_quan_cast' ||
      action === 'phuc_than_cast' ||
      action === 'akatsuki_cast' ||
      action === 'rita_escanor_cast'
        ? tick
        : undefined
    );
  }

  targetCanvas.width = BASE2_WIDTH * scale;
  targetCanvas.height = BASE2_HEIGHT * scale;

  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  if (anim.mount.active) {
    drawMountHiResUnderRider(
      ctx,
      scale,
      BASE2_SIDE_PAD,
      BASE2_TOP_PAD,
      anim.mount,
      tick,
      effectiveConfig.view === 'back'
    );
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    offscreen,
    0,
    0,
    BASE2_WIDTH,
    BASE2_HEIGHT,
    0,
    0,
    targetCanvas.width,
    targetCanvas.height
  );
  if (anim.mount.active) {
    drawMountHiResTopLayer(
      ctx,
      scale,
      BASE2_SIDE_PAD,
      BASE2_TOP_PAD,
      anim.mount,
      anim.leftHandX,
      anim.leftHandY,
      tick,
      effectiveConfig.view === 'back'
    );
    if (!options.skipEffects && anim.mount.mountId === 'crystal_flower') {
      drawCrystalFlowerRoofBloom(
        ctx,
        (79 + BASE2_SIDE_PAD) * scale,
        (anim.mount.bodyYOffset - 29 + BASE2_TOP_PAD) * scale,
        tick,
        scale
      );
    }
  }
}

const mannequinCache = new Map<string, string>();
subscribePackLoaded(() => {
  mannequinCache.clear();
});

export function renderMannequinPreview(
  patch: Partial<AvatarConfig>
): string {
  const key = JSON.stringify(patch);
  const cached = mannequinCache.get(key);
  if (cached) return cached;

  const fullCanvas = document.createElement('canvas');
  const previewConfig: AvatarConfig = {
    ...MANNEQUIN_BASE_CONFIG,
    ...patch,
  };
  renderBase2ToCanvas(fullCanvas, previewConfig, 2, {
    action: 'idle',
    tick: 0,
    skipEffects: true,
  });

  // Expand crop automatically for extended handheld items or wide spider legs so nothing clips in thumbnails
  const isHandPreview = Boolean(
    patch.handId && patch.handId !== 'none' && patch.handId !== 'retro_camera'
  );
  const isParasolPreview = patch.handId === 'sakura_parasol';
  const isSpiderLegsPreview =
    (patch.backId === 'spider_legs' || patch.backId === 'spider_legs_white') && !isHandPreview;
  const cropLeftPx =
    (isHandPreview ? BASE2_SIDE_PAD - 36 : isSpiderLegsPreview ? BASE2_SIDE_PAD - 8 : BASE2_SIDE_PAD) * 2;
  const cropTopPx =
    (isParasolPreview
      ? BASE2_TOP_PAD - 32
      : isSpiderLegsPreview
        ? BASE2_TOP_PAD - 26
        : isHandPreview
          ? BASE2_TOP_PAD - 22
          : BASE2_TOP_PAD - 18) * 2;
  const outW = (isHandPreview ? 136 : isSpiderLegsPreview ? 112 : 96) * 2;
  const outH = (isParasolPreview ? 142 : isSpiderLegsPreview ? 136 : isHandPreview ? 132 : 128) * 2;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (outCtx) {
    outCtx.imageSmoothingEnabled = false;
    outCtx.drawImage(
      fullCanvas,
      cropLeftPx,
      cropTopPx,
      outW,
      outH,
      0,
      0,
      outW,
      outH
    );
    if (
      previewConfig.setId === 'phuc_than' ||
      previewConfig.topId === 'phuc_than_top'
    ) {
      outCtx.save();
      outCtx.scale(2, 2);
      drawPhucThanIdleGoldIngot(outCtx, 13, 63, 0);
      outCtx.restore();
    }
    if (previewConfig.hairStyle === 'thien_menh_hair') {
      drawPremiumAvatarEffects(
        outCtx,
        previewConfig,
        -cropLeftPx,
        -cropTopPx,
        220,
        2,
        'idle'
      );
    }
  }
  const dataUrl = outCanvas.toDataURL('image/png');
  fullCanvas.width = 0;
  fullCanvas.height = 0;
  outCanvas.width = 0;
  outCanvas.height = 0;
  const maxCache = isConstrainedPerfMode() ? 120 : 240;
  if (mannequinCache.size >= maxCache) {
    mannequinCache.clear();
  }
  mannequinCache.set(key, dataUrl);
  return dataUrl;
}
