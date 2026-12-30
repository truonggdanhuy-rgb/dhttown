import { SHEET_HAIR_SPRITES, SheetHairStyleId } from '../data/hairSprites';
import { AvatarConfig } from '../types/avatar';

export const UNIFIED_OUTLINE = '#1B120E';

export interface PixelWriter {
  px: (x: number, y: number, color: string) => void;
  rect: (x: number, y: number, w: number, h: number, color: string) => void;
  fillCircle: (cx: number, cy: number, r: number, color: string) => void;
  fillRoundedRect: (x: number, y: number, w: number, h: number, r: number, color: string) => void;
  fillCapsule: (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    r: number,
    color: string
  ) => void;
  bitmap: (
    ox: number,
    oy: number,
    rows: string[],
    palette: Record<string, string>
  ) => void;
}

export function mirrorRow(half: string): string {
  return half + half.split('').reverse().join('');
}

export interface BitmapLayerSpec {
  ox: number;
  oy: number;
  rows: string[];
  palette: Record<string, string>;
  /** When true, each row in `rows` is only the left half and will be mirrored horizontally at runtime. */
  mirrored?: boolean;
  /** Optional: borrow rows from SHEET_HAIR_SPRITES[baseSheetHairId][baseVariant].rows.slice(sliceStart) */
  baseSheetHairId?: SheetHairStyleId;
  baseSheetVariant?: 'front' | 'back' | 'frontBehind';
  sliceStart?: number;
  /** Optional palette keys [darkKey, baseKey, highlightKey] that follow config.hairColor when dyed. */
  hairTintKeys?: string[];
}

export interface SleeveSegmentSpec {
  /** Interpolation along shoulder -> hand (0 = shoulder, 1 = hand). */
  ratio: number;
  radius: number;
  color: string;
  /** Optional different color when female/male variants aren't split into separate defs. */
  offsetX?: number;
  endOffsetX?: number;
  offsetY?: number;
  /** Flip offsetX sign on right arm (default true). */
  mirrorOffsetX?: boolean;
  /** Optional circle cap at end of segment (e.g. wide sleeve mouth). */
  endCapRadius?: number;
  endCapColor?: string;
  /** Optional horizontal cuff highlight strip centered at segment end. */
  cuffRect?: {
    dx: number;
    dy: number;
    w: number;
    h: number;
    color: string;
    glintDy?: number;
    glintColor?: string;
  };
  /** Optional tiny ribbon bow + dangling tie tails on the outer sleeve cuff. */
  cuffBow?: {
    color: string;
    shadeColor?: string;
    outlineColor?: string;
  };
}

export interface SleeveConfigSpec {
  /** Base outline capsule drawn first from shoulder to wristRatio. */
  outlineRadius: number;
  outlineRatio: number;
  outlineColor?: string;
  segments: SleeveSegmentSpec[];
  /** Optional tiny brocade pixel dot on left upper arm (e.g. Tây Bắc male). */
  leftArmBadge?: {
    ratio: number;
    pixels: Array<{ dx: number; dy: number; color: string }>;
  };
  /** Optional custom pixel-art bitmap attached along both sleeves (e.g. sleeve patches or dangling wrist ribbons). */
  armBitmaps?: Array<{
    ratio: number;
    dx: number;
    dy: number;
    rows: string[];
    palette: Record<string, string>;
    mirrorOnRight?: boolean;
  }>;
}

export type BootDrawOp =
  | {
      kind: 'bitmap';
      dx: number;
      dy: number;
      rows: string[];
      palette: Record<string, string>;
      mirrored?: boolean;
      mirrorForRightLeg?: boolean;
      onlyFront?: boolean;
      onlyBack?: boolean;
      onlySide?: 'left' | 'right';
    }
  | {
      kind: 'rect';
      dx: number;
      dy: number;
      w: number;
      h: number;
      color: string;
      backColor?: string;
      onlyFront?: boolean;
      onlySide?: 'left' | 'right';
    };

export interface SparklePointSpec {
  x: number;
  y: number;
  period: number;
  phase: number;
  kind?: 'gold' | 'bling' | 'jewel';
  size?: 'large' | 'medium' | 'small';
  tone?: 'gold' | 'jade' | 'cyan' | 'pearl' | 'pink';
  maxAlpha?: number;
}

export interface RisingMoteSpec {
  x: number;
  y: number;
  period: number;
  phase: number;
  rise: number;
  color: string;
  maxAlpha?: number;
}

export interface UnifiedOutfitVfxSpec {
  hairFrontSparkles?: SparklePointSpec[];
  hairBackSparkles?: SparklePointSpec[];
  chestFrontSparkles?: SparklePointSpec[];
  chestBackSparkles?: SparklePointSpec[];
  motes?: RisingMoteSpec[];
}

export interface WristRingSpec {
  /** Interpolation ratio along shoulder -> hand where each bangle sits (e.g. 0.69, 0.76). */
  ratios: number[];
  /** Ring capsule thickness (fill radius, outline adds ~0.75px). */
  radius: number;
  color: string;
  outlineColor?: string;
  highlightColor?: string;
}

export interface ArmBandSpec {
  /** Interpolation ratio along shoulder -> hand (e.g. 0.28 for upper bicep, 0.74 for wrist cuff). */
  ratio: number;
  color: string;
  /** Optional thin upper/middle accent trim stripe inside the band. */
  trimColor?: string;
  outlineColor?: string;
  /** Render only on one side ('left' = viewer left, 'right' = viewer right) or both when omitted. */
  onlySide?: 'left' | 'right';
  /** Optional rendering style ('cuff' default block cuff, or 'doubleStripe' slim twin bicep bands). */
  variant?: 'cuff' | 'doubleStripe';
}

export interface HiResRectSpec {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

export interface UnifiedOutfitHiResSpec {
  sheetUrl: string;
  top?: {
    front?: HiResRectSpec;
    back?: HiResRectSpec;
    armBandsHiRes?: boolean;
  };
  bottomSkirt?: {
    front?: HiResRectSpec;
    back?: HiResRectSpec;
    frontSit?: HiResRectSpec;
    backSit?: HiResRectSpec;
  };
  boots?: {
    front?: HiResRectSpec;
    back?: HiResRectSpec;
    frontSit?: HiResRectSpec;
    backSit?: HiResRectSpec;
  };
}

export interface UnifiedOutfitDefinition {
  id: string;
  setId?: string;
  topId?: string;
  bottomId?: string;
  hairStyle?: string;
  /** Optional high-definition PNG sprite sheet overrides (e.g. 4x pixel art for sườn xám). */
  hiRes?: UnifiedOutfitHiResSpec;
  /** Hair & headpiece layers */
  hair?: {
    frontBehind?: BitmapLayerSpec[];
    front: BitmapLayerSpec[];
    back: BitmapLayerSpec[];
  };
  /** Optional upper-face mask drawn over the face/eyes underneath hair (e.g. half-mask). */
  faceMask?: {
    front: BitmapLayerSpec[];
  };
  /** Optional layers drawn behind the character body (e.g. celestial silk ribbons or sabai tail) */
  behindBody?:
    | BitmapLayerSpec[]
    | {
        front?: BitmapLayerSpec[];
        back?: BitmapLayerSpec[];
      };
  /** Articulated sleeves / wrist bangles + torso layers */
  top?: {
    sleeves?: SleeveConfigSpec;
    wristRings?: WristRingSpec;
    armBands?: ArmBandSpec[];
    /** Optional bottom Y (relative to bodyY) where PASS 4 side-torso outline ends (e.g. crop tops). */
    torsoSideBottom?: number;
    /** When true, PASS 4 skips stamping narrow x=37/58 side outlines so oversized boxy tops render cleanly. */
    skipSideOutline?: boolean;
    /** Optional articulated gloves/mittens covering both hands in PASS 4. */
    handGloves?: {
      color: string;
      shadeColor?: string;
      cuffColor?: string;
      outlineColor?: string;
      radius?: number;
    };
    front: BitmapLayerSpec[];
    back: BitmapLayerSpec[];
  };
  /** Optional inner shorts/thighs fill drawn in PASS 3A underneath bottomSkirt */
  bottomUnder?: {
    color: string;
    shadeColor?: string;
    /** When true, fills inner thighs down near calf top so puffed/split pants never expose skin during walk/jump */
    extendToCalf?: boolean;
    /** When true, also fills dangling shins down to ankle when sitting */
    extendWhenSitting?: boolean;
  };
  /** Skirt / lower robe drawn when bottomId matches */
  bottomSkirt?: {
    front: BitmapLayerSpec[];
    back: BitmapLayerSpec[];
    frontSit?: BitmapLayerSpec[];
    backSit?: BitmapLayerSpec[];
  };
  /** Coat flaps or waist charms drawn in PASS 5 when topId matches */
  topSkirtOverlay?: {
    front?: BitmapLayerSpec[];
    back?: BitmapLayerSpec[];
    frontSit?: BitmapLayerSpec[];
    backSit?: BitmapLayerSpec[];
  };
  /** Boots / leg cuffs drawn per leg [sx, legBottom] */
  boots?: {
    ops: BootDrawOp[];
  };
  /** Optional data-driven sparkles/motes so new packs need zero edits in premiumEffects.ts */
  vfx?: UnifiedOutfitVfxSpec;
  /** Condition for full-set special action unlock */
  fullSetCheck?: {
    setId: string;
    hairStyle?: string;
  };
}

export interface HairMaskBand {
  yFrom: number;
  yTo: number;
  minX: number;
  maxX: number;
}

export interface HeadwearHairMaskSpec {
  clipAboveY?: number;
  boundsByY?: HairMaskBand[];
}

export interface UnifiedHeadwearHiResSpec {
  sheetUrl: string;
  horns?: {
    front: HiResRectSpec;
    back: HiResRectSpec;
  };
  halo?: {
    front: HiResRectSpec;
    back: HiResRectSpec;
    floatAmp?: number;
    floatPeriod?: number;
  };
}

export interface UnifiedHeadwearDefinition {
  id: string;
  pass: 'behindHair' | 'overHair';
  front: BitmapLayerSpec[];
  back: BitmapLayerSpec[];
  /** Optional 4x Pixel Full HD sprite sheet layers (e.g. Sừng Oni). */
  hiRes?: UnifiedHeadwearHiResSpec;
  /** Optional mask that clips protruding hair tufts, buns, or horns underneath hats/beanies. */
  hairMask?: HeadwearHairMaskSpec;
}

// ============================================================================
// REGISTRY + RESOLVED SPRITE ROW CACHE
// ============================================================================

const defsById = new Map<string, UnifiedOutfitDefinition>();
const defsBySetId = new Map<string, UnifiedOutfitDefinition>();
const defsByTopId = new Map<string, UnifiedOutfitDefinition>();
const defsByBottomId = new Map<string, UnifiedOutfitDefinition>();
const defsByHairId = new Map<string, UnifiedOutfitDefinition>();
const headwearDefsById = new Map<string, UnifiedHeadwearDefinition>();

const outfitSheetCache = new Map<string, HTMLImageElement>();
let outfitImageRefreshHook: (() => void) | null = null;

export function registerOutfitImageRefreshHook(hook: () => void): void {
  outfitImageRefreshHook = hook;
}

export function getLoadedOutfitSheetImage(url: string): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  let img = outfitSheetCache.get(url);
  if (!img) {
    img = new Image();
    img.onload = () => {
      outfitImageRefreshHook?.();
    };
    img.src = url;
    outfitSheetCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

const MINION_SHEET_URL = './packs/minion_sheet.png';
const MINION_CLOG_HIRES: Record<
  'frontLeft' | 'frontRight' | 'backLeft' | 'backRight',
  { sx: number; sy: number; sw: number; sh: number; dw: number; dh: number }
> = {
  frontLeft: { sx: 8, sy: 452, sw: 40, sh: 30, dw: 10, dh: 7.5 },
  frontRight: { sx: 56, sy: 452, sw: 40, sh: 30, dw: 10, dh: 7.5 },
  backLeft: { sx: 104, sy: 452, sw: 40, sh: 30, dw: 10, dh: 7.5 },
  backRight: { sx: 152, sy: 452, sw: 40, sh: 30, dw: 10, dh: 7.5 },
};

if (typeof window !== 'undefined') {
  getLoadedOutfitSheetImage(MINION_SHEET_URL);
}

const expandedRowsCache = new WeakMap<object, string[]>();

function resolveRows(spec: BitmapLayerSpec): string[] {
  const cached = expandedRowsCache.get(spec);
  if (cached) return cached;

  let rows: string[];
  if (spec.baseSheetHairId) {
    const entry = SHEET_HAIR_SPRITES[spec.baseSheetHairId];
    const variant = spec.baseSheetVariant ?? 'front';
    const baseSprite =
      variant === 'back'
        ? entry.back
        : variant === 'frontBehind'
          ? entry.frontBehind
          : entry.front;
    rows = baseSprite ? baseSprite.rows.slice(spec.sliceStart ?? 0) : [];
  } else {
    rows = spec.mirrored ? spec.rows.map(mirrorRow) : spec.rows;
  }

  expandedRowsCache.set(spec, rows);
  return rows;
}

function resolveBootRows(op: Extract<BootDrawOp, { kind: 'bitmap' }>): string[] {
  const cached = expandedRowsCache.get(op);
  if (cached) return cached;
  const rows = op.mirrored ? op.rows.map(mirrorRow) : op.rows;
  expandedRowsCache.set(op, rows);
  return rows;
}

const hairPaletteTintCache = new WeakMap<
  BitmapLayerSpec,
  Map<string, Record<string, string>>
>();

function adjustHexBrightness(hex: string, factor: number, lift = 0): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  if (!Number.isFinite(num)) return hex;
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * factor + lift)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * factor + lift)));
  const bl = Math.max(0, Math.min(255, Math.round((num & 255) * factor + lift)));
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

function resolveLayerPalette(
  layer: BitmapLayerSpec,
  hairColor?: string
): Record<string, string> {
  const keys = layer.hairTintKeys;
  if (!keys || keys.length === 0 || !hairColor) return layer.palette;
  const norm = hairColor.trim().toUpperCase();
  // Default charcoal #1E293B preserves the exact authentic PNG slate-black palette
  if (!norm || norm === '#1E293B') return layer.palette;

  let byColor = hairPaletteTintCache.get(layer);
  if (!byColor) {
    byColor = new Map<string, Record<string, string>>();
    hairPaletteTintCache.set(layer, byColor);
  }
  const hit = byColor.get(norm);
  if (hit) return hit;

  const dark = adjustHexBrightness(norm, 0.72, 0);
  const base = norm;
  const light = adjustHexBrightness(norm, 0.85, 38);
  const shades = [dark, base, light];
  const next: Record<string, string> = { ...layer.palette };
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    next[k] = shades[Math.min(i, shades.length - 1)];
  }
  byColor.set(norm, next);
  return next;
}

function drawBitmapLayers(
  b: PixelWriter,
  layers: BitmapLayerSpec[] | undefined,
  dy: number,
  hairColor?: string
): void {
  if (!layers || layers.length === 0) return;
  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    const rows = resolveRows(layer);
    if (rows.length > 0) {
      b.bitmap(
        layer.ox,
        layer.oy + dy,
        rows,
        resolveLayerPalette(layer, hairColor)
      );
    }
  }
}

export function registerUnifiedOutfit(def: UnifiedOutfitDefinition): void {
  defsById.set(def.id, def);
  if (def.setId) defsBySetId.set(def.setId, def);
  if (def.topId) defsByTopId.set(def.topId, def);
  if (def.bottomId) defsByBottomId.set(def.bottomId, def);
  if (def.hairStyle) defsByHairId.set(def.hairStyle, def);
  if (def.hiRes?.sheetUrl && typeof window !== 'undefined') {
    getLoadedOutfitSheetImage(def.hiRes.sheetUrl);
  }
}

export function registerUnifiedHeadwear(def: UnifiedHeadwearDefinition): void {
  headwearDefsById.set(def.id, def);
  if (def.hiRes?.sheetUrl && typeof window !== 'undefined') {
    getLoadedOutfitSheetImage(def.hiRes.sheetUrl);
  }
}

export function registerUnifiedHeadwearPack(defs: UnifiedHeadwearDefinition[]): void {
  for (let i = 0; i < defs.length; i++) {
    registerUnifiedHeadwear(defs[i]);
  }
}

export function registerUnifiedOutfitPack(defs: UnifiedOutfitDefinition[]): void {
  for (let i = 0; i < defs.length; i++) {
    registerUnifiedOutfit(defs[i]);
  }
}

export function getUnifiedOutfitById(id: string): UnifiedOutfitDefinition | undefined {
  return defsById.get(id);
}

export function getUnifiedOutfitBySetId(setId: string): UnifiedOutfitDefinition | undefined {
  return defsBySetId.get(setId);
}

export function getUnifiedOutfitByTopId(topId: string): UnifiedOutfitDefinition | undefined {
  return defsByTopId.get(topId);
}

export function getUnifiedOutfitByBottomId(bottomId: string): UnifiedOutfitDefinition | undefined {
  return defsByBottomId.get(bottomId);
}

export function getUnifiedOutfitByHairId(hairStyle: string): UnifiedOutfitDefinition | undefined {
  return defsByHairId.get(hairStyle);
}

export function getUnifiedHeadwearHairMask(
  headwearId: string
): HeadwearHairMaskSpec | undefined {
  return headwearDefsById.get(headwearId)?.hairMask;
}

function isHairPixelAllowed(
  x: number,
  y: number,
  headY: number,
  mask: HeadwearHairMaskSpec
): boolean {
  const localY = Math.round(y - headY);
  const localX = Math.round(x);
  if (mask.clipAboveY !== undefined && localY < mask.clipAboveY) {
    return false;
  }
  if (mask.boundsByY) {
    for (let i = 0; i < mask.boundsByY.length; i++) {
      const band = mask.boundsByY[i];
      if (localY >= band.yFrom && localY <= band.yTo) {
        return localX >= band.minX && localX <= band.maxX;
      }
    }
  }
  return true;
}

export function createHairMaskedPixelWriter(
  b: PixelWriter,
  headwearId: string,
  headY: number
): PixelWriter {
  const mask = getUnifiedHeadwearHairMask(headwearId);
  if (!mask) return b;
  return {
    px: (x, y, color) => {
      if (isHairPixelAllowed(x, y, headY, mask)) {
        b.px(x, y, color);
      }
    },
    rect: (x, y, w, h, color) => {
      const x0 = Math.round(x);
      const y0 = Math.round(y);
      const rw = Math.round(w);
      const rh = Math.round(h);
      for (let py = y0; py < y0 + rh; py++) {
        for (let px = x0; px < x0 + rw; px++) {
          if (isHairPixelAllowed(px, py, headY, mask)) {
            b.px(px, py, color);
          }
        }
      }
    },
    fillCircle: (cx, cy, r, color) => {
      const r2 = r * r;
      const minY = Math.floor(cy - r);
      const maxY = Math.ceil(cy + r);
      const minX = Math.floor(cx - r);
      const maxX = Math.ceil(cx + r);
      for (let py = minY; py <= maxY; py++) {
        for (let px = minX; px <= maxX; px++) {
          const dx = px - cx;
          const dy = py - cy;
          if (dx * dx + dy * dy <= r2 && isHairPixelAllowed(px, py, headY, mask)) {
            b.px(px, py, color);
          }
        }
      }
    },
    fillRoundedRect: (x, y, w, h, r, color) => {
      const x0 = Math.round(x);
      const y0 = Math.round(y);
      const rw = Math.round(w);
      const rh = Math.round(h);
      for (let py = y0; py < y0 + rh; py++) {
        for (let px = x0; px < x0 + rw; px++) {
          const nearL = px < x0 + r;
          const nearR = px >= x0 + rw - r;
          const nearT = py < y0 + r;
          const nearB = py >= y0 + rh - r;
          if ((nearL || nearR) && (nearT || nearB)) {
            const cx = nearL ? x0 + r : x0 + rw - r - 1;
            const cy = nearT ? y0 + r : y0 + rh - r - 1;
            const dx = px - cx;
            const dy = py - cy;
            if (dx * dx + dy * dy > r * r) continue;
          }
          if (isHairPixelAllowed(px, py, headY, mask)) {
            b.px(px, py, color);
          }
        }
      }
    },
    fillCapsule: (x1, y1, x2, y2, radius, color) => {
      const minX = Math.floor(Math.min(x1, x2) - radius - 1);
      const maxX = Math.ceil(Math.max(x1, x2) + radius + 1);
      const minY = Math.floor(Math.min(y1, y2) - radius - 1);
      const maxY = Math.ceil(Math.max(y1, y2) + radius + 1);
      const vx = x2 - x1;
      const vy = y2 - y1;
      const lenSq = vx * vx + vy * vy;
      const rSq = radius * radius;
      for (let py = minY; py <= maxY; py++) {
        for (let px = minX; px <= maxX; px++) {
          const wx = px - x1;
          const wy = py - y1;
          let t = lenSq > 0 ? (wx * vx + wy * vy) / lenSq : 0;
          if (t < 0) t = 0;
          else if (t > 1) t = 1;
          const dx = px - (x1 + vx * t);
          const dy = py - (y1 + vy * t);
          if (dx * dx + dy * dy <= rSq && isHairPixelAllowed(px, py, headY, mask)) {
            b.px(px, py, color);
          }
        }
      }
    },
    bitmap: (ox, oy, rows, palette) => {
      for (let r = 0; r < rows.length; r++) {
        const absY = oy + r;
        const row = rows[r];
        for (let c = 0; c < row.length; c++) {
          const ch = row[c];
          if (ch === '.' || ch === ' ') continue;
          const col = palette[ch];
          if (!col) continue;
          const absX = ox + c;
          if (isHairPixelAllowed(absX, absY, headY, mask)) {
            b.px(absX, absY, col);
          }
        }
      }
    },
  };
}

export function hasUnifiedHair(hairStyle: string): boolean {
  return Boolean(defsByHairId.get(hairStyle)?.hair);
}

export function hasUnifiedTop(topId: string): boolean {
  return Boolean(defsByTopId.get(topId)?.top);
}

export function hasUnifiedBoots(bottomId: string): boolean {
  return Boolean(defsByBottomId.get(bottomId)?.boots);
}

export function hasUnifiedBottomSkirt(bottomId: string): boolean {
  return Boolean(defsByBottomId.get(bottomId)?.bottomSkirt);
}

export function hasLoadedUnifiedHiResTop(config: AvatarConfig): boolean {
  const def = defsByTopId.get(config.topId);
  if (!def?.hiRes?.top) return false;
  return Boolean(getLoadedOutfitSheetImage(def.hiRes.sheetUrl));
}

export function hasLoadedUnifiedHiResBottomSkirt(config: AvatarConfig): boolean {
  const def = defsByBottomId.get(config.bottomId);
  if (!def?.hiRes?.bottomSkirt) return false;
  return Boolean(getLoadedOutfitSheetImage(def.hiRes.sheetUrl));
}

export function hasLoadedUnifiedHiResBoots(config: AvatarConfig): boolean {
  if (config.shoesId !== 'none') return false;
  const def = defsByBottomId.get(config.bottomId);
  if (!def?.hiRes?.boots) return false;
  return Boolean(getLoadedOutfitSheetImage(def.hiRes.sheetUrl));
}

export function hasLoadedUnifiedHiResShoes(config: AvatarConfig): boolean {
  if (config.shoesId !== 'minion_clogs') return false;
  return Boolean(getLoadedOutfitSheetImage(MINION_SHEET_URL));
}

export function hasLoadedUnifiedHiResHeadwear(config: AvatarConfig): boolean {
  const def = headwearDefsById.get(config.headwearId);
  if (!def?.hiRes) return false;
  return Boolean(getLoadedOutfitSheetImage(def.hiRes.sheetUrl));
}

export function hasLoadedUnifiedHiResOutfit(config: AvatarConfig): boolean {
  return (
    hasLoadedUnifiedHiResTop(config) ||
    hasLoadedUnifiedHiResBottomSkirt(config) ||
    hasLoadedUnifiedHiResBoots(config)
  );
}

export function getUnifiedTopRenderOptions(topId: string): {
  torsoSideBottom?: number;
  skipSideOutline?: boolean;
} {
  const top = defsByTopId.get(topId)?.top;
  if (!top) return {};
  return {
    torsoSideBottom: top.torsoSideBottom,
    skipSideOutline: top.skipSideOutline,
  };
}

// ============================================================================
// FULL-SET CHECKS (Used by App.tsx & all world canvases)
// ============================================================================

export function isUnifiedFullSetEquipped(config: AvatarConfig, setId: string): boolean {
  const def = defsBySetId.get(setId);
  if (!def?.fullSetCheck) return false;
  if (config.setId !== def.fullSetCheck.setId) return false;
  if (def.fullSetCheck.hairStyle && config.hairStyle !== def.fullSetCheck.hairStyle) {
    return false;
  }
  return true;
}

export function isThuongQuanFullSetEquipped(config: AvatarConfig): boolean {
  return (
    config.setId === 'thuong_quan' &&
    config.hairStyle === 'thuong_quan_hair'
  );
}

export function isPhucThanFullSetEquipped(config: AvatarConfig): boolean {
  return (
    config.setId === 'phuc_than' &&
    config.hairStyle === 'phuc_than_hair'
  );
}

export function isAkatsukiFullSetEquipped(config: AvatarConfig): boolean {
  return (
    (config.setId === 'akatsuki_male' &&
      config.hairStyle === 'akatsuki_hair_male') ||
    (config.setId === 'akatsuki_female' &&
      config.hairStyle === 'akatsuki_hair_female')
  );
}

// ============================================================================
// UNIFIED RENDER HOOKS (Called by base2Renderer.ts)
// ============================================================================

export function drawUnifiedBehindBody(
  b: PixelWriter,
  config: AvatarConfig,
  by: number,
  isBack = false
): boolean {
  const def =
    defsByBottomId.get(config.bottomId) ??
    defsBySetId.get(config.setId) ??
    defsByTopId.get(config.topId);
  if (!def?.behindBody) return false;
  const layers = Array.isArray(def.behindBody)
    ? def.behindBody
    : isBack
      ? def.behindBody.back
      : def.behindBody.front;
  if (!layers || layers.length === 0) return false;
  drawBitmapLayers(b, layers, by);
  return true;
}

export function drawUnifiedBottomUnder(
  b: PixelWriter,
  config: AvatarConfig,
  by: number,
  isSit: boolean,
  lHipX: number,
  rHipX: number,
  lLegX: number,
  rLegX: number,
  lLegBottom: number,
  rLegBottom: number
): boolean {
  const def = defsByBottomId.get(config.bottomId);
  const under = def?.bottomUnder;
  if (!under) return false;

  b.rect(39, 73 + by, 18, 4, under.color);
  b.rect(47, 77 + by, 2, 2, UNIFIED_OUTLINE);
  if (under.extendToCalf && (!isSit || under.extendWhenSitting)) {
    const startY = isSit ? 79 + by : 76 + by;
    const endOffset = under.extendWhenSitting ? 5 : 9;
    b.fillCapsule(
      lHipX,
      startY,
      lLegX,
      lLegBottom - endOffset,
      isSit ? 3.15 : 3.45,
      under.color
    );
    b.fillCapsule(
      rHipX,
      startY,
      rLegX,
      rLegBottom - endOffset,
      isSit ? 3.15 : 3.45,
      under.color
    );
    if (under.shadeColor) {
      b.rect(47, 77 + by, 2, 4, UNIFIED_OUTLINE);
      b.rect(39, 73 + by, 18, 1, under.shadeColor);
    }
  }
  return true;
}

export function drawUnifiedBoots(
  b: PixelWriter,
  config: AvatarConfig,
  sxL: number,
  sxR: number,
  lLegBottom: number,
  rLegBottom: number,
  isBack: boolean
): boolean {
  const def = defsByBottomId.get(config.bottomId);
  if (!def?.boots) return false;
  if (hasLoadedUnifiedHiResBoots(config)) return true;

  const ops = def.boots.ops;
  for (const [sx, legB, isRightLeg] of [
    [sxL, lLegBottom, false],
    [sxR, rLegBottom, true],
  ] as const) {
    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      if (op.onlySide) {
        const matchesSide =
          (op.onlySide === 'right' && (isBack ? !isRightLeg : isRightLeg)) ||
          (op.onlySide === 'left' && (isBack ? isRightLeg : !isRightLeg));
        if (!matchesSide) continue;
      }
      if (op.kind === 'bitmap') {
        if (op.onlyFront && isBack) continue;
        if (op.onlyBack && !isBack) continue;
        let rows = resolveBootRows(op);
        let dx = op.dx;
        if (op.mirrorForRightLeg && isRightLeg && rows.length > 0) {
          const w = rows[0].length;
          dx = 7 - w - op.dx;
          rows = rows.map((r) => r.split('').reverse().join(''));
        }
        b.bitmap(sx + dx, legB + op.dy, rows, op.palette);
      } else {
        if (op.onlyFront && isBack) continue;
        const color = isBack && op.backColor ? op.backColor : op.color;
        b.rect(sx + op.dx, legB + op.dy, op.w, op.h, color);
      }
    }
  }
  return true;
}

export function drawUnifiedTop(
  b: PixelWriter,
  config: AvatarConfig,
  by: number,
  isBack: boolean,
  lShoulderX: number,
  rShoulderX: number,
  shoulderY: number,
  leftHandX: number,
  leftHandY: number,
  rightHandX: number,
  rightHandY: number
): boolean {
  const def = defsByTopId.get(config.topId);
  if (!def?.top) return false;

  const sleeves = def.top.sleeves;
  if (sleeves) {
    const outlineColor = sleeves.outlineColor ?? UNIFIED_OUTLINE;
    const lxOut = lShoulderX + (leftHandX - lShoulderX) * sleeves.outlineRatio;
    const lyOut = shoulderY + (leftHandY - shoulderY) * sleeves.outlineRatio;
    const rxOut = rShoulderX + (rightHandX - rShoulderX) * sleeves.outlineRatio;
    const ryOut = shoulderY + (rightHandY - shoulderY) * sleeves.outlineRatio;

    b.fillCapsule(lShoulderX, shoulderY, lxOut, lyOut, sleeves.outlineRadius, outlineColor);
    b.fillCapsule(rShoulderX, shoulderY, rxOut, ryOut, sleeves.outlineRadius, outlineColor);

    for (let i = 0; i < sleeves.segments.length; i++) {
      const seg = sleeves.segments[i];
      const ox = seg.offsetX ?? 0;
      const ex = seg.endOffsetX ?? ox;
      const oy = seg.offsetY ?? 0;
      const rxOff = seg.mirrorOffsetX === false ? ox : -ox;
      const rxEndOff = seg.mirrorOffsetX === false ? ex : -ex;

      const lx = lShoulderX + (leftHandX - lShoulderX) * seg.ratio;
      const ly = shoulderY + (leftHandY - shoulderY) * seg.ratio;
      const rx = rShoulderX + (rightHandX - rShoulderX) * seg.ratio;
      const ry = shoulderY + (rightHandY - shoulderY) * seg.ratio;

      b.fillCapsule(
        lShoulderX + ox,
        shoulderY + oy,
        lx + ex,
        ly + oy,
        seg.radius,
        seg.color
      );
      b.fillCapsule(
        rShoulderX + rxOff,
        shoulderY + oy,
        rx + rxEndOff,
        ry + oy,
        seg.radius,
        seg.color
      );

      if (seg.endCapRadius && seg.endCapColor) {
        b.fillCircle(lx, ly, seg.endCapRadius, seg.endCapColor);
        b.fillCircle(rx, ry, seg.endCapRadius, seg.endCapColor);
      }

      if (seg.cuffRect) {
        const cr = seg.cuffRect;
        const lgx = Math.round(lx);
        const lgy = Math.round(ly);
        const rgx = Math.round(rx);
        const rgy = Math.round(ry);
        b.rect(lgx + cr.dx, lgy + cr.dy, cr.w, cr.h, cr.color);
        b.rect(rgx + cr.dx, rgy + cr.dy, cr.w, cr.h, cr.color);
        if (cr.glintColor !== undefined && cr.glintDy !== undefined) {
          b.px(lgx, lgy + cr.glintDy, cr.glintColor);
          b.px(rgx, rgy + cr.glintDy, cr.glintColor);
        }
      }

      if (seg.cuffBow) {
        const bow = seg.cuffBow;
        const bowOut = bow.outlineColor ?? UNIFIED_OUTLINE;
        const bowShade = bow.shadeColor ?? bow.color;
        const lgx = Math.round(lx);
        const lgy = Math.round(ly);
        const rgx = Math.round(rx);
        const rgy = Math.round(ry);
        const pal = { O: bowOut, C: bow.color, S: bowShade };
        // Left sleeve outer bow (sticks out to the left at x - 5..x - 1)
        b.bitmap(lgx - 5, lgy - 1, ['.OO.O.', 'OCCSCO', '.OOCSO', '..OCSO', '..O.O.'], pal);
        // Right sleeve outer bow (mirrored, sticks out to the right at x + 0..x + 5)
        b.bitmap(rgx, rgy - 1, ['.O.OO.', 'OSCCCO', 'OSCOO.', 'OSCO..', '.O.O..'], pal);
      }
    }

    if (sleeves.leftArmBadge) {
      const badge = sleeves.leftArmBadge;
      const bx = Math.round(lShoulderX + (leftHandX - lShoulderX) * badge.ratio);
      const byArm = Math.round(shoulderY + (leftHandY - shoulderY) * badge.ratio);
      for (let i = 0; i < badge.pixels.length; i++) {
        const p = badge.pixels[i];
        b.px(bx + p.dx, byArm + p.dy, p.color);
      }
    }

    if (sleeves.armBitmaps) {
      for (let i = 0; i < sleeves.armBitmaps.length; i++) {
        const bm = sleeves.armBitmaps[i];
        const lbx = Math.round(lShoulderX + (leftHandX - lShoulderX) * bm.ratio);
        const lby = Math.round(shoulderY + (leftHandY - shoulderY) * bm.ratio);
        const rbx = Math.round(rShoulderX + (rightHandX - rShoulderX) * bm.ratio);
        const rby = Math.round(shoulderY + (rightHandY - shoulderY) * bm.ratio);
        b.bitmap(lbx + bm.dx, lby + bm.dy, bm.rows, bm.palette);
        if (bm.mirrorOnRight !== false && bm.rows.length > 0) {
          const w = bm.rows[0].length;
          const rRows = bm.rows.map((r) => r.split('').reverse().join(''));
          b.bitmap(rbx - bm.dx - w + 1, rby + bm.dy, rRows, bm.palette);
        } else {
          b.bitmap(rbx + bm.dx, rby + bm.dy, bm.rows, bm.palette);
        }
      }
    }
  }

  const rings = def.top.wristRings;
  if (rings) {
    const outCol = rings.outlineColor ?? UNIFIED_OUTLINE;
    for (let i = 0; i < rings.ratios.length; i++) {
      const r = rings.ratios[i];
      const lcx = Math.round(lShoulderX + (leftHandX - lShoulderX) * r);
      const lcy = Math.round(shoulderY + (leftHandY - shoulderY) * r);
      const rcx = Math.round(rShoulderX + (rightHandX - rShoulderX) * r);
      const rcy = Math.round(shoulderY + (rightHandY - shoulderY) * r);

      for (const [cx, cy, isRight] of [
        [lcx, lcy, false],
        [rcx, rcy, true],
      ] as const) {
        b.rect(cx - 2, cy - 1, 5, 1, outCol);
        b.px(cx - 3, cy, outCol);
        b.rect(cx - 2, cy, 5, 1, rings.color);
        b.px(cx + 3, cy, outCol);
        b.rect(cx - 2, cy + 1, 5, 1, outCol);
        if (rings.highlightColor) {
          b.px(isRight ? cx : cx - 1, cy, rings.highlightColor);
          b.px(isRight ? cx + 1 : cx, cy, rings.highlightColor);
        }
      }
    }
  }

  const hasHiResTop = hasLoadedUnifiedHiResTop(config);
  const topHiResSpec = isBack ? def.hiRes?.top?.back : def.hiRes?.top?.front;
  const skipHiResArmBands = Boolean(hasHiResTop && def.hiRes?.top?.armBandsHiRes);

  const armBands = def.top.armBands;
  if (armBands && !skipHiResArmBands) {
    for (let i = 0; i < armBands.length; i++) {
      const band = armBands[i];
      const outCol = band.outlineColor ?? UNIFIED_OUTLINE;
      const sides: Array<readonly [number, number, boolean]> = [
        [
          Math.round(lShoulderX + (leftHandX - lShoulderX) * band.ratio),
          Math.round(shoulderY + (leftHandY - shoulderY) * band.ratio),
          false,
        ],
        [
          Math.round(rShoulderX + (rightHandX - rShoulderX) * band.ratio),
          Math.round(shoulderY + (rightHandY - shoulderY) * band.ratio),
          true,
        ],
      ];
      for (const [cx, cy, isRight] of sides) {
        // Note: when viewing from back, viewer left/right flips cleanly if symmetrical or keep anatomical side consistent:
        // In front view viewer right = character's left arm (isRight === true), in back view character's left arm = viewer left (isRight === false).
        const matchesSide =
          !band.onlySide ||
          (band.onlySide === 'right' && (isBack ? !isRight : isRight)) ||
          (band.onlySide === 'left' && (isBack ? isRight : !isRight));
        if (!matchesSide) continue;
        if (band.variant === 'doubleStripe') {
          const trim = band.trimColor ?? '#FFFFFF';
          const clampedLeft =
            isRight && cx >= 56 && cx <= 60 ? Math.max(cx - 1, 58) : cx - 2;
          const clampedRight =
            !isRight && cx <= 39 && cx >= 35 ? Math.min(cx + 1, 37) : cx + 2;
          const bandW = Math.max(2, clampedRight - clampedLeft + 1);
          b.rect(clampedLeft, cy - 2, bandW, 1, outCol);
          b.px(clampedLeft - 1 >= (isRight ? 58 : 0) ? clampedLeft - 1 : clampedLeft, cy - 1, outCol);
          b.px(clampedRight + 1 <= (!isRight ? 37 : 999) ? clampedRight + 1 : clampedRight, cy - 1, outCol);
          b.px(clampedLeft - 1 >= (isRight ? 58 : 0) ? clampedLeft - 1 : clampedLeft, cy, outCol);
          b.px(clampedRight + 1 <= (!isRight ? 37 : 999) ? clampedRight + 1 : clampedRight, cy, outCol);
          b.px(clampedLeft - 1 >= (isRight ? 58 : 0) ? clampedLeft - 1 : clampedLeft, cy + 1, outCol);
          b.px(clampedRight + 1 <= (!isRight ? 37 : 999) ? clampedRight + 1 : clampedRight, cy + 1, outCol);
          b.rect(clampedLeft, cy - 1, bandW, 1, band.color);
          b.rect(clampedLeft, cy, bandW, 1, trim);
          b.rect(clampedLeft, cy + 1, bandW, 1, band.color);
          b.rect(clampedLeft, cy + 2, bandW, 1, outCol);
        } else {
          b.rect(cx - 3, cy - 2, 7, 1, outCol);
          b.rect(cx - 3, cy - 1, 1, 3, outCol);
          b.rect(cx + 3, cy - 1, 1, 3, outCol);
          b.rect(cx - 2, cy - 1, 5, 3, band.color);
          if (band.trimColor) {
            b.rect(cx - 2, cy - 1, 5, 1, band.trimColor);
          }
          b.rect(cx - 3, cy + 2, 7, 1, outCol);
        }
      }
    }
  }

  const gloves = def.top.handGloves;
  if (gloves) {
    const outCol = gloves.outlineColor ?? UNIFIED_OUTLINE;
    const rFill = gloves.radius ?? 3.1;
    const rOut = rFill + 1.0;
    const lxWrist = Math.round(lShoulderX + (leftHandX - lShoulderX) * 0.8);
    const lyWrist = Math.round(shoulderY + (leftHandY - shoulderY) * 0.8);
    const rxWrist = Math.round(rShoulderX + (rightHandX - rShoulderX) * 0.8);
    const ryWrist = Math.round(shoulderY + (rightHandY - shoulderY) * 0.8);

    b.fillCircle(leftHandX, leftHandY, rOut, outCol);
    b.fillCircle(rightHandX, rightHandY, rOut, outCol);
    b.fillCircle(leftHandX, leftHandY, rFill, gloves.color);
    b.fillCircle(rightHandX, rightHandY, rFill, gloves.color);
    if (gloves.shadeColor) {
      b.px(leftHandX + 1, leftHandY + 1, gloves.shadeColor);
      b.px(rightHandX - 1, rightHandY + 1, gloves.shadeColor);
    }
    if (gloves.cuffColor) {
      b.rect(lxWrist - 2, lyWrist, 5, 1, gloves.cuffColor);
      b.rect(rxWrist - 2, ryWrist, 5, 1, gloves.cuffColor);
    }
  }

  if (!(hasHiResTop && topHiResSpec)) {
    drawBitmapLayers(b, isBack ? def.top.back : def.top.front, by);
  }
  return true;
}

export function drawUnifiedBottomOverlay(
  b: PixelWriter,
  config: AvatarConfig,
  by: number,
  isBack: boolean,
  isSit: boolean
): void {
  const bottomDef = defsByBottomId.get(config.bottomId);
  if (bottomDef?.bottomSkirt && !hasLoadedUnifiedHiResBottomSkirt(config)) {
    const sk = bottomDef.bottomSkirt;
    const layers = isBack
      ? isSit
        ? sk.backSit ?? sk.back
        : sk.back
      : isSit
        ? sk.frontSit ?? sk.front
        : sk.front;
    drawBitmapLayers(b, layers, by);
  }

  const topDef = defsByTopId.get(config.topId);
  if (topDef?.topSkirtOverlay) {
    const ov = topDef.topSkirtOverlay;
    const layers = isBack
      ? isSit
        ? ov.backSit ?? ov.back
        : ov.back
      : isSit
        ? ov.frontSit ?? ov.front
        : ov.front;
    drawBitmapLayers(b, layers, by);
  }
}

export function drawUnifiedHairBehind(
  b: PixelWriter,
  config: AvatarConfig,
  hy: number,
  isBack: boolean
): boolean {
  if (isBack) return false;
  const def = defsByHairId.get(config.hairStyle);
  if (!def?.hair?.frontBehind || def.hair.frontBehind.length === 0) return false;
  drawBitmapLayers(b, def.hair.frontBehind, hy, config.hairColor);
  return true;
}

export function drawUnifiedHair(
  b: PixelWriter,
  config: AvatarConfig,
  hy: number,
  isBack: boolean
): boolean {
  const def = defsByHairId.get(config.hairStyle);
  if (!def?.hair) return false;
  drawBitmapLayers(
    b,
    isBack ? def.hair.back : def.hair.front,
    hy,
    config.hairColor
  );
  return true;
}

export function drawUnifiedFaceMask(
  b: PixelWriter,
  config: AvatarConfig,
  hy: number,
  isBack: boolean
): boolean {
  if (isBack) return false;
  const def = defsBySetId.get(config.setId) ?? defsByTopId.get(config.topId);
  if (!def?.faceMask?.front || def.faceMask.front.length === 0) return false;
  drawBitmapLayers(b, def.faceMask.front, hy);
  return true;
}

export function drawUnifiedHeadwear(
  b: PixelWriter,
  config: AvatarConfig,
  hy: number,
  isBack: boolean,
  pass: 'behindHair' | 'overHair'
): boolean {
  const def = headwearDefsById.get(config.headwearId);
  if (!def) return false;
  if (def.hiRes && hasLoadedUnifiedHiResHeadwear(config)) {
    return true;
  }
  if (def.pass === pass) {
    drawBitmapLayers(b, isBack ? def.back : def.front, hy);
  }
  return true;
}

export function drawUnifiedHiResHeadwear(
  ctx: CanvasRenderingContext2D,
  config: AvatarConfig,
  scale: number,
  sidePad: number,
  topPad: number,
  hy: number,
  isBack: boolean,
  tick: number
): void {
  const def = headwearDefsById.get(config.headwearId);
  const hi = def?.hiRes;
  if (!hi) return;
  const img = getLoadedOutfitSheetImage(hi.sheetUrl);
  if (!img) return;

  const drawLayer = (spec: HiResRectSpec, offsetY: number, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      spec.sx,
      spec.sy,
      spec.sw,
      spec.sh,
      (sidePad + spec.dx) * scale,
      (topPad + hy + offsetY + spec.dy) * scale,
      spec.dw * scale,
      spec.dh * scale
    );
    ctx.restore();
  };

  if (hi.horns) {
    drawLayer(isBack ? hi.horns.back : hi.horns.front, 0, 1);
  }
  if (hi.halo) {
    const floatAmp = hi.halo.floatAmp ?? 0.85;
    const floatPeriod = hi.halo.floatPeriod ?? 2200;
    const haloOffsetY = Math.sin((tick / floatPeriod) * Math.PI * 2) * floatAmp;
    const pulseAlpha = 0.9 + 0.1 * Math.sin((tick / (floatPeriod * 0.7)) * Math.PI * 2);
    drawLayer(isBack ? hi.halo.back : hi.halo.front, haloOffsetY, pulseAlpha);
  }
}

export function getUnifiedActiveVfxSpecs(config: AvatarConfig): UnifiedOutfitVfxSpec[] {
  const seen = new Set<UnifiedOutfitDefinition>();
  const specs: UnifiedOutfitVfxSpec[] = [];
  const candidates = [
    defsBySetId.get(config.setId),
    defsByTopId.get(config.topId),
    defsByBottomId.get(config.bottomId),
    defsByHairId.get(config.hairStyle),
  ];
  for (let i = 0; i < candidates.length; i++) {
    const def = candidates[i];
    if (def && !seen.has(def)) {
      seen.add(def);
      if (def.vfx) specs.push(def.vfx);
    }
  }
  return specs;
}

export function drawUnifiedHiResOutfit(
  ctx: CanvasRenderingContext2D,
  config: AvatarConfig,
  scale: number,
  sidePad: number,
  topPad: number,
  by: number,
  isBack: boolean,
  isSit: boolean,
  sxL: number,
  sxR: number,
  lLegBottom: number,
  rLegBottom: number,
  lShoulderX: number,
  rShoulderX: number,
  shoulderY: number,
  leftHandX: number,
  leftHandY: number,
  rightHandX: number,
  rightHandY: number
): void {
  const drawRectSpec = (
    img: HTMLImageElement,
    spec: HiResRectSpec,
    offsetX: number,
    offsetY: number
  ) => {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      spec.sx,
      spec.sy,
      spec.sw,
      spec.sh,
      (sidePad + offsetX + spec.dx) * scale,
      (topPad + offsetY + spec.dy) * scale,
      spec.dw * scale,
      spec.dh * scale
    );
    ctx.restore();
  };

  // 1. Boots / Sandals / Standalone Hi-Res Shoes (per-leg)
  if (config.shoesId === 'minion_clogs') {
    const img = getLoadedOutfitSheetImage(MINION_SHEET_URL);
    if (img) {
      const specL = isBack ? MINION_CLOG_HIRES.backLeft : MINION_CLOG_HIRES.frontLeft;
      const specR = isBack ? MINION_CLOG_HIRES.backRight : MINION_CLOG_HIRES.frontRight;
      drawRectSpec(img, { ...specL, dx: isSit ? -1.5 : -2.0, dy: -6.5 }, sxL, lLegBottom);
      drawRectSpec(img, { ...specR, dx: -1.0, dy: -6.5 }, sxR, rLegBottom);
    }
  } else if (config.shoesId === 'none') {
    const bottomDef = defsByBottomId.get(config.bottomId);
    const bootHi = bottomDef?.hiRes?.boots;
    if (bootHi && bottomDef?.hiRes?.sheetUrl) {
      const img = getLoadedOutfitSheetImage(bottomDef.hiRes.sheetUrl);
      const spec = isBack
        ? isSit
          ? bootHi.backSit ?? bootHi.back
          : bootHi.back
        : isSit
          ? bootHi.frontSit ?? bootHi.front
          : bootHi.front;
      if (img && spec) {
        drawRectSpec(img, spec, sxL, lLegBottom);
        drawRectSpec(img, spec, sxR, rLegBottom);
      }
    }
  }

  // 2. Bottom skirt
  {
    const bottomDef = defsByBottomId.get(config.bottomId);
    const skHi = bottomDef?.hiRes?.bottomSkirt;
    if (skHi && bottomDef?.hiRes?.sheetUrl) {
      const img = getLoadedOutfitSheetImage(bottomDef.hiRes.sheetUrl);
      const spec = isBack
        ? isSit
          ? skHi.backSit ?? skHi.back
          : skHi.back
        : isSit
          ? skHi.frontSit ?? skHi.front
          : skHi.front;
      if (img && spec) {
        drawRectSpec(img, spec, 0, by);
      }
    }
  }

  // 3. Top bodice + HD bicep arm bands
  {
    const topDef = defsByTopId.get(config.topId);
    const topHi = topDef?.hiRes?.top;
    if (topHi && topDef?.hiRes?.sheetUrl) {
      const img = getLoadedOutfitSheetImage(topDef.hiRes.sheetUrl);
      const spec = isBack ? topHi.back : topHi.front;
      if (img && spec) {
        drawRectSpec(img, spec, 0, by);
      }
      if (topHi.armBandsHiRes && topDef.top?.armBands) {
        for (let i = 0; i < topDef.top.armBands.length; i++) {
          const band = topDef.top.armBands[i];
          const outCol = band.outlineColor ?? UNIFIED_OUTLINE;
          const trim = band.trimColor ?? '#FFFFFF';
          const arms: Array<readonly [number, number, number, number, boolean]> = [
            [lShoulderX, shoulderY, leftHandX, leftHandY, false],
            [rShoulderX, shoulderY, rightHandX, rightHandY, true],
          ];
          for (const [shX, shY, haX, haY, isRight] of arms) {
            const matchesSide =
              !band.onlySide ||
              (band.onlySide === 'right' && (isBack ? !isRight : isRight)) ||
              (band.onlySide === 'left' && (isBack ? isRight : !isRight));
            if (!matchesSide) continue;
            const cx = shX + (haX - shX) * band.ratio;
            const cy = shY + (haY - shY) * band.ratio;
            const boneAngle = Math.atan2(haY - shY, haX - shX);

            ctx.save();
            ctx.translate((sidePad + cx) * scale, (topPad + cy) * scale);
            ctx.rotate(boneAngle - Math.PI / 2);
            const bw = 5.0 * scale;
            const bh = 3.1 * scale;
            const x0 = -bw * 0.5;
            const y0 = -bh * 0.5;
            ctx.fillStyle = outCol;
            ctx.fillRect(x0 - 0.5 * scale, y0 - 0.5 * scale, bw + 1.0 * scale, bh + 1.0 * scale);
            // Top crimson stripe
            ctx.fillStyle = band.color;
            ctx.fillRect(x0, y0, bw, bh * 0.36);
            // Crisp white center stripe
            ctx.fillStyle = trim;
            ctx.fillRect(x0, y0 + bh * 0.36, bw, bh * 0.28);
            // Bottom crimson stripe
            ctx.fillStyle = band.color;
            ctx.fillRect(x0, y0 + bh * 0.64, bw, bh * 0.36);
            // Subtle silk highlight
            ctx.fillStyle = 'rgba(255,255,255,0.28)';
            ctx.fillRect(x0 + bw * 0.2, y0 + 0.15 * scale, bw * 0.3, bh * 0.22);
            ctx.restore();
          }
        }
      }
    }
  }
}
