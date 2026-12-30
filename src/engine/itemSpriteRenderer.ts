import { FISH_BY_ID, FishId, FossilId, JewelryId, OreId, type UpgradeItemId } from '../data/activityCatalogs';
import { sampleRitaEscanorPixel } from './specialVfx';

// ===== MERGED FROM: src/engine/fishSpriteRenderer.ts =====
const OUTLINE = '#1E1B18';

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

class PixelBuilder {
  ctx: CanvasRenderingContext2D;
  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  px(x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    this.ctx.fillStyle = color;
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) {
          this.ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
}

const fishSpriteCache = new Map<FishId, HTMLCanvasElement>();
const fishThumbCache = new Map<FishId, string>();
let bambooRodThumbUrl: string | null = null;

function buildFishSpriteCanvas(fishId: FishId): HTMLCanvasElement {
  const meta = FISH_BY_ID[fishId];
  // Rare creatures are physically larger & richer on a 44x36 canvas vs 32x28 for common/medium
  const w = meta.rarity === 'rare' ? 44 : meta.rarity === 'medium' ? 36 : 32;
  const h = meta.rarity === 'rare' ? 36 : meta.rarity === 'medium' ? 30 : 28;
  const c = createCanvas(w, h);
  const g = new PixelBuilder(c);
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2) + 1;

  switch (fishId) {
    case 'ca_ro_dong': {
      // Olive-gold perch
      g.ellipse(cx + 9, cy, 4, 5, OUTLINE);
      g.ellipse(cx + 9, cy, 3, 4, '#65A30D');
      g.ellipse(cx - 2, cy - 5, 5, 3, OUTLINE);
      g.ellipse(cx - 2, cy - 5, 4, 2, '#CA8A04');
      g.ellipse(cx - 1, cy, 9, 6, OUTLINE);
      g.ellipse(cx - 1, cy, 8, 5, '#84CC16');
      g.ellipse(cx - 1, cy + 2, 7, 2.5, '#FEF08A');
      g.rect(cx - 2, cy - 4, 2, 6, '#365314');
      g.rect(cx + 2, cy - 4, 2, 6, '#365314');
      g.px(cx - 6, cy - 1, '#FFFFFF');
      g.px(cx - 5, cy - 1, OUTLINE);
      g.px(cx - 4, cy - 3, '#ECFCCB');
      break;
    }

    case 'ca_chep_con': {
      // Warm orange-amber carp
      g.ellipse(cx + 9, cy, 4.5, 5, OUTLINE);
      g.ellipse(cx + 9, cy, 3.5, 4, '#FB923C');
      g.ellipse(cx, cy - 5, 5, 3, OUTLINE);
      g.ellipse(cx, cy - 5, 4, 2, '#FDBA74');
      g.ellipse(cx - 1, cy, 9.5, 6, OUTLINE);
      g.ellipse(cx - 1, cy, 8.5, 5, '#F97316');
      g.ellipse(cx - 1, cy + 2, 7, 2.5, '#FED7AA');
      g.ellipse(cx - 2, cy - 2, 3, 1.5, '#FDBA74');
      g.px(cx - 6, cy - 1, '#FFFFFF');
      g.px(cx - 5, cy - 1, OUTLINE);
      break;
    }

    case 'tom_dat': {
      // Curved coral-pink freshwater shrimp
      g.ellipse(cx - 1, cy - 1, 8, 5, OUTLINE);
      g.ellipse(cx + 5, cy + 3, 5, 3.5, OUTLINE);
      g.ellipse(cx + 9, cy + 4, 3, 2, OUTLINE);
      g.ellipse(cx - 1, cy - 1, 7, 4, '#FB7185');
      g.ellipse(cx + 5, cy + 3, 4, 2.5, '#FDA4AF');
      g.ellipse(cx + 9, cy + 4, 2, 1.2, '#F43F5E');
      // Shell segments
      g.rect(cx - 2, cy - 4, 1, 6, '#E11D48');
      g.rect(cx + 2, cy - 3, 1, 6, '#E11D48');
      // Antennae whiskers
      g.rect(cx - 12, cy - 4, 5, 1, '#FDA4AF');
      g.rect(cx - 11, cy - 1, 4, 1, '#FDA4AF');
      g.px(cx - 5, cy - 2, OUTLINE);
      g.px(cx - 6, cy - 2, '#FFFFFF');
      break;
    }

    case 'cua_dong': {
      // Cute mud crab with raised pincers
      // Pincers
      g.ellipse(cx - 8, cy - 6, 3.5, 3, OUTLINE);
      g.ellipse(cx + 8, cy - 6, 3.5, 3, OUTLINE);
      g.ellipse(cx - 8, cy - 6, 2.5, 2, '#EA580C');
      g.ellipse(cx + 8, cy - 6, 2.5, 2, '#EA580C');
      // Legs
      g.rect(cx - 10, cy + 1, 4, 2, OUTLINE);
      g.rect(cx + 6, cy + 1, 4, 2, OUTLINE);
      g.rect(cx - 9, cy + 4, 4, 2, OUTLINE);
      g.rect(cx + 5, cy + 4, 4, 2, OUTLINE);
      // Shell
      g.ellipse(cx, cy, 8, 6, OUTLINE);
      g.ellipse(cx, cy, 7, 5, '#D97706');
      g.ellipse(cx, cy - 2, 5, 2.5, '#F59E0B');
      g.rect(cx - 3, cy - 5, 2, 2, OUTLINE);
      g.rect(cx + 1, cy - 5, 2, 2, OUTLINE);
      g.px(cx - 2, cy - 5, '#FFFFFF');
      g.px(cx + 2, cy - 5, '#FFFFFF');
      break;
    }

    case 'oc_buou': {
      // Spiral river snail
      g.ellipse(cx - 2, cy + 5, 9, 3.5, OUTLINE);
      g.ellipse(cx - 2, cy + 5, 8, 2.5, '#FDE68A');
      g.ellipse(cx + 2, cy - 1, 8, 7, OUTLINE);
      g.ellipse(cx + 2, cy - 1, 7, 6, '#65A30D');
      g.ellipse(cx + 3, cy - 1, 4.5, 4, '#A3E635');
      g.ellipse(cx + 3, cy - 1, 2, 2, '#3F6212');
      // Feelers
      g.rect(cx - 9, cy + 1, 2, 3, '#D97706');
      g.rect(cx - 7, cy + 2, 2, 2, '#D97706');
      g.px(cx - 8, cy + 3, OUTLINE);
      break;
    }

    case 'ca_loc_bong': {
      // Sleek dark-olive patterned snakehead
      g.ellipse(cx + 12, cy, 4.5, 5.5, OUTLINE);
      g.ellipse(cx + 12, cy, 3.5, 4.5, '#475569');
      g.ellipse(cx, cy - 5, 8, 3, OUTLINE);
      g.ellipse(cx, cy - 5, 7, 2, '#64748B');
      g.ellipse(cx - 1, cy, 12, 5.5, OUTLINE);
      g.ellipse(cx - 1, cy, 11, 4.5, '#334155');
      g.ellipse(cx - 1, cy + 2, 9, 2, '#CBD5E1');
      // Snakehead markings
      g.rect(cx - 5, cy - 3, 3, 4, '#94A3B8');
      g.rect(cx + 1, cy - 3, 3, 4, '#94A3B8');
      g.rect(cx + 6, cy - 2, 2, 3, '#94A3B8');
      g.px(cx - 8, cy - 1, '#FACC15');
      g.px(cx - 7, cy - 1, OUTLINE);
      break;
    }

    case 'ca_dieu_hong': {
      // Bright coral-pink red tilapia
      g.ellipse(cx + 11, cy, 4.5, 6, OUTLINE);
      g.ellipse(cx + 11, cy, 3.5, 5, '#FB7185');
      g.ellipse(cx, cy - 6, 7, 3.5, OUTLINE);
      g.ellipse(cx, cy - 6, 6, 2.5, '#FDA4AF');
      g.ellipse(cx - 1, cy, 11, 7, OUTLINE);
      g.ellipse(cx - 1, cy, 10, 6, '#F43F5E');
      g.ellipse(cx - 2, cy + 2, 7.5, 3, '#FECDD3');
      g.ellipse(cx - 2, cy - 3, 5, 1.5, '#FFE4E6');
      g.px(cx - 7, cy - 1, '#FFFFFF');
      g.px(cx - 6, cy - 1, OUTLINE);
      break;
    }

    case 'luon_vang': {
      // Sleek golden paddy eel
      g.ellipse(cx - 8, cy - 1, 6, 4.5, OUTLINE);
      g.ellipse(cx, cy + 1, 7, 4, OUTLINE);
      g.ellipse(cx + 8, cy - 1, 6.5, 3.5, OUTLINE);
      g.ellipse(cx - 8, cy - 1, 5, 3.5, '#EAB308');
      g.ellipse(cx, cy + 1, 6, 3, '#CA8A04');
      g.ellipse(cx + 8, cy - 1, 5.5, 2.5, '#EAB308');
      g.ellipse(cx - 8, cy, 4, 1.8, '#FEF08A');
      g.px(cx - 11, cy - 2, '#FFFFFF');
      g.px(cx - 10, cy - 2, OUTLINE);
      break;
    }

    case 'rua_ho': {
      // Cute jade freshwater turtle
      g.ellipse(cx - 9, cy + 1, 4.5, 3.5, OUTLINE);
      g.ellipse(cx - 9, cy + 1, 3.5, 2.5, '#86EFAC');
      g.rect(cx - 6, cy + 5, 4, 4, OUTLINE);
      g.rect(cx - 5, cy + 5, 2, 3, '#4ADE80');
      g.rect(cx + 3, cy + 5, 4, 4, OUTLINE);
      g.rect(cx + 4, cy + 5, 2, 3, '#4ADE80');
      // Ornate jade shell
      g.ellipse(cx + 1, cy, 9, 7, OUTLINE);
      g.ellipse(cx + 1, cy, 8, 6, '#059669');
      g.ellipse(cx + 1, cy - 1, 6, 4, '#10B981');
      g.rect(cx - 2, cy - 3, 6, 4, '#34D399');
      g.rect(cx - 7, cy + 3, 16, 2, '#FDE68A');
      g.px(cx - 11, cy, '#FFFFFF');
      g.px(cx - 10, cy, OUTLINE);
      break;
    }

    case 'muc_nuoc_ngot': {
      // Cute pastel-coral miniature squid
      g.ellipse(cx, cy - 3, 7, 7, OUTLINE);
      g.ellipse(cx - 4, cy - 8, 3.5, 3, OUTLINE);
      g.ellipse(cx + 4, cy - 8, 3.5, 3, OUTLINE);
      g.ellipse(cx, cy - 3, 6, 6, '#F472B6');
      g.ellipse(cx - 4, cy - 8, 2.5, 2, '#F9A8D4');
      g.ellipse(cx + 4, cy - 8, 2.5, 2, '#F9A8D4');
      g.ellipse(cx - 2, cy - 5, 2.5, 2, '#FCE7F3');
      // Tentacles
      for (const tx of [-5, -1, 3, 6]) {
        g.rect(cx + tx - 1, cy + 3, 3, 6, OUTLINE);
        g.rect(cx + tx, cy + 3, 1, 5, '#F9A8D4');
      }
      g.px(cx - 2, cy, OUTLINE);
      g.px(cx + 2, cy, OUTLINE);
      break;
    }

    // RARE LARGE CREATURES (44x36, ornate, vibrant & majestic!)
    case 'ca_koi_hoang_kim': {
      // Flowing tail & ribbon fins
      g.ellipse(cx + 14, cy, 6.5, 8.5, OUTLINE);
      g.ellipse(cx + 14, cy, 5.5, 7.5, '#FFFFFF');
      g.ellipse(cx + 15, cy - 3, 3.5, 3, '#F97316');
      g.ellipse(cx + 15, cy + 3, 3.5, 3, '#EF4444');
      // Dorsal sail fin
      g.ellipse(cx + 1, cy - 9, 8, 4.5, OUTLINE);
      g.ellipse(cx + 1, cy - 9, 7, 3.5, '#FEF08A');
      // Pectoral fins
      g.ellipse(cx - 4, cy + 8, 5, 3, OUTLINE);
      g.ellipse(cx - 4, cy + 8, 4, 2, '#FFFFFF');
      // Plump pearlescent Koi body
      g.ellipse(cx - 2, cy, 13.5, 8.5, OUTLINE);
      g.ellipse(cx - 2, cy, 12.5, 7.5, '#FFFBEB');
      // Calico red & gold patches
      g.ellipse(cx - 8, cy - 2, 4.5, 4, '#EF4444');
      g.ellipse(cx + 1, cy - 3, 5, 3.5, '#F97316');
      g.ellipse(cx + 7, cy + 1, 4, 3.5, '#EF4444');
      g.ellipse(cx - 2, cy + 3, 4, 2, '#FACC15');
      // Crown sparkle & cute barbels
      g.px(cx - 10, cy - 2, '#FFFFFF');
      g.px(cx - 9, cy - 2, OUTLINE);
      g.rect(cx - 15, cy + 2, 3, 1, '#F59E0B');
      g.px(cx - 5, cy - 6, '#FFFFFF');
      break;
    }

    case 'ca_rong_ngoc_bich': {
      // Sleek emerald-jade dragon arowana
      g.ellipse(cx + 15, cy, 6, 7.5, OUTLINE);
      g.ellipse(cx + 15, cy, 5, 6.5, '#FACC15');
      g.ellipse(cx + 2, cy - 7, 10, 3.5, OUTLINE);
      g.ellipse(cx + 2, cy - 7, 9, 2.5, '#34D399');
      g.ellipse(cx + 1, cy + 7, 9, 3, OUTLINE);
      g.ellipse(cx + 1, cy + 7, 8, 2, '#FBBF24');
      g.ellipse(cx - 1, cy, 15, 7, OUTLINE);
      g.ellipse(cx - 1, cy, 14, 6, '#10B981');
      g.ellipse(cx - 1, cy + 2, 11, 3, '#A7F3D0');
      // Shimmering jade scales
      for (let sx = -9; sx <= 9; sx += 4) {
        g.px(cx + sx, cy - 2, '#6EE7B7');
        g.px(cx + sx + 2, cy, '#FEF08A');
      }
      // Golden dragon barbels & jewel eye
      g.rect(cx - 17, cy + 1, 4, 1, '#FACC15');
      g.rect(cx - 16, cy + 3, 3, 1, '#FDE047');
      g.px(cx - 11, cy - 2, '#FEF08A');
      g.px(cx - 10, cy - 2, OUTLINE);
      break;
    }

    case 'ky_nhong_nuoc': {
      // Cute pastel axolotl with feathery magenta gills
      g.ellipse(cx + 12, cy, 7, 5.5, OUTLINE);
      g.ellipse(cx + 12, cy, 6, 4.5, '#F9A8D4');
      // Gills
      for (const gy of [-6, -2, 2]) {
        g.rect(cx - 13, cy + gy, 5, 2, OUTLINE);
        g.rect(cx - 12, cy + gy, 4, 2, '#F43F5E');
        g.rect(cx - 2, cy + gy - 3, 4, 2, '#FB7185');
      }
      // Head & rounded body
      g.ellipse(cx + 2, cy + 1, 10, 6.5, OUTLINE);
      g.ellipse(cx + 2, cy + 1, 9, 5.5, '#FBCFE8');
      g.ellipse(cx - 7, cy - 1, 7.5, 7, OUTLINE);
      g.ellipse(cx - 7, cy - 1, 6.5, 6, '#FCE7F3');
      // Cute legs
      g.rect(cx - 3, cy + 6, 4, 4, OUTLINE);
      g.rect(cx - 2, cy + 6, 2, 3, '#F9A8D4');
      g.rect(cx + 6, cy + 6, 4, 4, OUTLINE);
      g.rect(cx + 7, cy + 6, 2, 3, '#F9A8D4');
      // Rosy smile & starry eyes
      g.px(cx - 10, cy - 2, OUTLINE);
      g.px(cx - 5, cy - 2, OUTLINE);
      g.px(cx - 10, cy - 3, '#FFFFFF');
      g.px(cx - 5, cy - 3, '#FFFFFF');
      g.rect(cx - 9, cy + 1, 4, 1, '#EC4899');
      break;
    }

    case 'tom_hum_xanh': {
      // Large sapphire-blue river lobster with ornate golden highlights
      // Big claws
      g.ellipse(cx - 13, cy - 6, 5, 4, OUTLINE);
      g.ellipse(cx - 13, cy - 6, 4, 3, '#0284C7');
      g.ellipse(cx - 13, cy + 6, 5, 4, OUTLINE);
      g.ellipse(cx - 13, cy + 6, 4, 3, '#0284C7');
      // Tail fan
      g.ellipse(cx + 14, cy, 5, 7, OUTLINE);
      g.ellipse(cx + 14, cy, 4, 6, '#38BDF8');
      // Armored sapphire body
      g.ellipse(cx + 2, cy, 12, 7.5, OUTLINE);
      g.ellipse(cx + 2, cy, 11, 6.5, '#0369A1');
      g.ellipse(cx, cy - 2, 8, 3.5, '#38BDF8');
      g.rect(cx + 2, cy - 6, 1, 12, '#7DD3FC');
      g.rect(cx + 6, cy - 5, 1, 10, '#7DD3FC');
      // Golden whiskers
      g.rect(cx - 18, cy - 2, 7, 1, '#FACC15');
      g.rect(cx - 18, cy + 2, 7, 1, '#FACC15');
      g.px(cx - 8, cy - 2, '#FEF08A');
      g.px(cx - 7, cy - 2, OUTLINE);
      break;
    }

    case 'bach_tuoc_ngoc': {
      // Large crowned lavender-pearl octopus holding a gleaming pearl
      // Tentacles
      for (const tx of [-12, -6, 0, 6, 12]) {
        g.ellipse(cx + tx, cy + 8, 3.2, 5, OUTLINE);
        g.ellipse(cx + tx, cy + 8, 2.2, 4, '#A855F7');
      }
      // Crown & dome head
      g.ellipse(cx, cy - 2, 11, 9.5, OUTLINE);
      g.ellipse(cx, cy - 2, 10, 8.5, '#C084FC');
      g.ellipse(cx - 3, cy - 5, 5.5, 4, '#E9D5FF');
      // Tiny golden crown
      g.rect(cx - 5, cy - 13, 10, 3, OUTLINE);
      g.rect(cx - 4, cy - 12, 8, 2, '#FACC15');
      g.px(cx - 4, cy - 14, '#FACC15');
      g.px(cx, cy - 14, '#FACC15');
      g.px(cx + 3, cy - 14, '#FACC15');
      // Eyes & pearl
      g.rect(cx - 5, cy - 2, 2, 3, OUTLINE);
      g.rect(cx + 3, cy - 2, 2, 3, OUTLINE);
      g.px(cx - 5, cy - 2, '#FFFFFF');
      g.px(cx + 3, cy - 2, '#FFFFFF');
      g.ellipse(cx + 10, cy + 4, 4, 4, OUTLINE);
      g.ellipse(cx + 10, cy + 4, 3, 3, '#F8FAFC');
      g.px(cx + 9, cy + 3, '#BAE6FD');
      break;
    }
  }

  return c;
}

export function getFishSpriteCanvas(fishId: FishId): HTMLCanvasElement {
  const existing = fishSpriteCache.get(fishId);
  if (existing) return existing;
  const built = buildFishSpriteCanvas(fishId);
  fishSpriteCache.set(fishId, built);
  return built;
}

export function getFishThumbUrl(fishId: FishId): string {
  const existing = fishThumbCache.get(fishId);
  if (existing) return existing;
  const sprite = getFishSpriteCanvas(fishId);
  // Upscale 3x nearest-neighbor for crisp UI cards
  const out = createCanvas(sprite.width * 3, sprite.height * 3);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, 0, 0, out.width, out.height);
  const url = out.toDataURL('image/png');
  fishThumbCache.set(fishId, url);
  return url;
}

export function getBambooRodThumbUrl(): string {
  if (bambooRodThumbUrl) return bambooRodThumbUrl;
  const c = createCanvas(48, 48);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Crisp angled golden bamboo fishing rod with green wraps, cork grip & red-white bobber
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(7 + t * 32);
    const y = Math.round(40 - t * 32 - Math.sin(t * Math.PI) * 3);
    ctx.fillStyle = '#2A1A0B';
    ctx.fillRect(x - 1, y - 1, 4, 4);
    ctx.fillStyle = t < 0.24 ? '#92400E' : i % 6 === 0 ? '#059669' : '#EAB308';
    ctx.fillRect(x, y, 2, 2);
    ctx.fillStyle = '#FEF08A';
    if (t >= 0.24 && i % 6 !== 0) ctx.fillRect(x, y, 1, 1);
  }
  // Fishing line + dangling bobber
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(39, 9);
  ctx.lineTo(39, 25);
  ctx.stroke();

  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(36, 25, 7, 9);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(37, 26, 5, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(37, 30, 5, 3);

  bambooRodThumbUrl = c.toDataURL('image/png');
  return bambooRodThumbUrl;
}

// ===== MERGED FROM: src/engine/mineralSpriteRenderer.ts =====
const oreThumbCache = new Map<OreId, string>();
const jewelryThumbCache = new Map<JewelryId, string>();
let pickaxeThumbUrl: string | null = null;

function upscale3x(src: HTMLCanvasElement): string {
  const out = createCanvas(src.width * 3, src.height * 3);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

export function getPickaxeThumbUrl(): string {
  if (pickaxeThumbUrl) return pickaxeThumbUrl;
  const c = createCanvas(48, 48);
  const g = new PixelBuilder(c);

  // Diagonal sturdy wooden handle (bottom-left to top-right)
  for (let i = 0; i <= 26; i++) {
    const x = 10 + i;
    const y = 38 - i;
    g.rect(x - 1, y - 1, 4, 4, OUTLINE);
  }
  for (let i = 0; i <= 26; i++) {
    const x = 10 + i;
    const y = 38 - i;
    g.rect(x, y, 2, 2, i % 5 === 0 ? '#78350F' : '#B45309');
    g.px(x, y, '#D97706');
  }

  // Curved iron/oak pickaxe head across top-right
  const headPts: Array<[number, number, string]> = [
    [22, 6, '#94A3B8'],
    [24, 6, '#CBD5E1'],
    [26, 7, '#E2E8F0'],
    [28, 8, '#CBD5E1'],
    [30, 9, '#94A3B8'],
    [32, 10, '#64748B'],
    [34, 12, '#94A3B8'],
    [36, 14, '#CBD5E1'],
    [38, 17, '#E2E8F0'],
    [40, 20, '#F8FAFC'],
    [41, 22, '#CBD5E1'],
    [19, 8, '#F8FAFC'],
  ];
  for (const [px, py] of headPts) {
    g.rect(px - 2, py - 2, 6, 6, OUTLINE);
  }
  for (const [px, py, col] of headPts) {
    g.rect(px - 1, py - 1, 4, 4, col);
  }
  // Collar wood block at joint
  g.rect(31, 10, 6, 6, OUTLINE);
  g.rect(32, 11, 4, 4, '#92400E');
  g.px(33, 12, '#F59E0B');

  pickaxeThumbUrl = c.toDataURL('image/png');
  return pickaxeThumbUrl;
}

export function getOreThumbUrl(oreId: OreId): string {
  const existing = oreThumbCache.get(oreId);
  if (existing) return existing;

  const c = createCanvas(26, 26);
  const g = new PixelBuilder(c);

  const palettes: Record<
    OreId,
    { out: string; deep: string; dark: string; mid: string; light: string; hi: string }
  > = {
    manh_dong: {
      out: '#2A1208',
      deep: '#7C2D12',
      dark: '#9A3412',
      mid: '#EA580C',
      light: '#FB923C',
      hi: '#FED7AA',
    },
    manh_vang: {
      out: '#2B1B04',
      deep: '#854D0E',
      dark: '#CA8A04',
      mid: '#EAB308',
      light: '#FDE047',
      hi: '#FEF9C3',
    },
    manh_thach_anh: {
      out: '#240B3B',
      deep: '#581C87',
      dark: '#7E22CE',
      mid: '#A855F7',
      light: '#D8B4FE',
      hi: '#FAF5FF',
    },
    manh_kim_cuong: {
      out: '#082F49',
      deep: '#0369A1',
      dark: '#0284C7',
      mid: '#38BDF8',
      light: '#BAE6FD',
      hi: '#FFFFFF',
    },
  };
  const p = palettes[oreId];

  const SHARD_ROWS = [
    '............kk............',
    '...........khhk...........',
    '..........khlldk..........',
    '.........khllmdDk.........',
    '........khlmmmdDDk........',
    '.......khlmmmmddDk...k....',
    '......kklmmmmmddDkk.k*k...',
    '....kkhlmmmmmdddDlkk.k....',
    '...khllmmmmmmddDllmk......',
    '..khlmmmmmmmdddDmmmk......',
    '..khlmmhhmmmddDlmmmdk.....',
    '..klmmh**mmddDllmmmDk.....',
    '...klmmhhmmmddllmmDDk.....',
    '...kklmmmmmdDDlmmDDDk.....',
    '....kdlmmmmDDDlmmDDk......',
    '....kddmmmmDDDlmmDk.......',
    '...k.kddmmDDDDlDDk........',
    '..k*k.kddDDDDDDDkk........',
    '...k...kDDDDDDDkk.........',
    '........kDDDDDkk..........',
    '.........kDDDkk...........',
    '..........kdkk............',
    '...........kk.............',
  ];

  const pal: Record<string, string> = {
    k: p.out,
    D: p.deep,
    d: p.dark,
    m: p.mid,
    l: p.light,
    h: p.hi,
    '*': '#FFFFFF',
  };

  for (let r = 0; r < SHARD_ROWS.length; r++) {
    const row = SHARD_ROWS[r];
    for (let col = 0; col < row.length; col++) {
      const ch = row[col];
      if (ch === '.') continue;
      const colHex = pal[ch];
      if (colHex) g.px(col, r + 1, colHex);
    }
  }

  const url = upscale3x(c);
  oreThumbCache.set(oreId, url);
  return url;
}

// Crisp 56x56 Pixel HD procedural jeweler renderer (upscaled 2x -> 112x112 PNG)
type HdPxCanvas = {
  w: number;
  h: number;
  put: (x: number, y: number, color: string) => void;
  get: (x: number, y: number) => string | null;
  ellipse: (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: string
  ) => void;
  ring: (
    cx: number,
    cy: number,
    rxOut: number,
    ryOut: number,
    rxIn: number,
    ryIn: number,
    color: string
  ) => void;
  line: (x0: number, y0: number, x1: number, y1: number, color: string) => void;
  poly: (pts: Array<[number, number]>, color: string) => void;
  autoOutline: (color: string) => void;
  sparkle: (cx: number, cy: number, size: number, core?: string, glow?: string) => void;
  toCanvas: () => HTMLCanvasElement;
};

function makeHdPxCanvas(w = 56, h = 56): HdPxCanvas {
  const buf: Array<string | null> = new Array(w * h).fill(null);
  const put = (x: number, y: number, color: string) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= w || iy >= h) return;
    buf[iy * w + ix] = color;
  };
  const get = (x: number, y: number): string | null => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= w || iy >= h) return null;
    return buf[iy * w + ix];
  };
  const ellipse = (cx: number, cy: number, rx: number, ry: number, color: string) => {
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(x, y, color);
      }
    }
  };
  const ring = (
    cx: number,
    cy: number,
    rxOut: number,
    ryOut: number,
    rxIn: number,
    ryIn: number,
    color: string
  ) => {
    const x0 = Math.floor(cx - rxOut - 1);
    const x1 = Math.ceil(cx + rxOut + 1);
    const y0 = Math.floor(cy - ryOut - 1);
    const y1 = Math.ceil(cy + ryOut + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dOut = ((x - cx) / rxOut) ** 2 + ((y - cy) / ryOut) ** 2;
        const dIn = ((x - cx) / rxIn) ** 2 + ((y - cy) / ryIn) ** 2;
        if (dOut <= 1 && dIn >= 1) put(x, y, color);
      }
    }
  };
  const line = (x0: number, y0: number, x1: number, y1: number, color: string) => {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, color);
    }
  };
  const poly = (pts: Array<[number, number]>, color: string) => {
    if (pts.length < 3) return;
    let minY = h;
    let maxY = 0;
    let minX = w;
    let maxX = 0;
    for (const [px, py] of pts) {
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i];
          const [xj, yj] = pts[j];
          const intersect =
            yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
          if (intersect) inside = !inside;
        }
        if (inside) put(x, y, color);
      }
    }
  };
  const autoOutline = (color: string) => {
    const toMark: Array<[number, number]> = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (buf[y * w + x] !== null) continue;
        if (
          get(x - 1, y) !== null ||
          get(x + 1, y) !== null ||
          get(x, y - 1) !== null ||
          get(x, y + 1) !== null
        ) {
          toMark.push([x, y]);
        }
      }
    }
    for (const [x, y] of toMark) put(x, y, color);
  };
  const sparkle = (cx: number, cy: number, size: number, core = '#FFFFFF', glow = '#FEF08A') => {
    for (let i = -size; i <= size; i++) {
      put(cx + i, cy, Math.abs(i) <= 1 ? core : glow);
      put(cx, cy + i, Math.abs(i) <= 1 ? core : glow);
    }
    put(cx, cy, core);
  };
  const toCanvas = () => {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const col = buf[y * w + x];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return c;
  };
  return { w, h, put, get, ellipse, ring, line, poly, autoOutline, sparkle, toCanvas };
}

function shadeSphere(
  p: HdPxCanvas,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  colors: [string, string, string, string, string] // deep, dark, mid, light, hi
) {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / rx;
      const ny = (y - cy) / ry;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1) continue;
      const nz = Math.sqrt(Math.max(0, 1 - r2));
      // Key light from upper-left (-0.45, -0.55, 0.7)
      const light = Math.max(0, Math.min(1, -0.46 * nx - 0.52 * ny + 0.72 * nz));
      // Soft rim bounce bottom-right
      const rim = nx > 0.35 && ny > 0.25 && r2 > 0.72 ? 0.14 : 0;
      const v = Math.min(1, light + rim);
      const col =
        v > 0.9
          ? colors[4]
          : v > 0.7
            ? colors[3]
            : v > 0.48
              ? colors[2]
              : v > 0.28
                ? colors[1]
                : colors[0];
      p.put(x, y, col);
    }
  }
}

function drawHdJewelry(id: JewelryId): HTMLCanvasElement {
  const p = makeHdPxCanvas(56, 56);
  const COPPER: [string, string, string, string, string] = [
    '#5C220D',
    '#8E3B16',
    '#C9682A',
    '#EE9A55',
    '#FFE0B5',
  ];
  const GOLD: [string, string, string, string, string] = [
    '#7A4809',
    '#B87412',
    '#E8AD26',
    '#FCDA5A',
    '#FFF8C6',
  ];
  const SILVER: [string, string, string, string, string] = [
    '#475569',
    '#64748B',
    '#94A3B8',
    '#CBD5E1',
    '#F8FAFC',
  ];
  const RUBY: [string, string, string, string, string] = [
    '#6B0E1D',
    '#A8152E',
    '#DC2646',
    '#F87171',
    '#FFE4E6',
  ];
  const AMETHYST: [string, string, string, string, string] = [
    '#3B0764',
    '#6B21A8',
    '#9333EA',
    '#C084FC',
    '#F5EBFF',
  ];
  const DIAMOND: [string, string, string, string, string] = [
    '#0369A1',
    '#0284C7',
    '#38BDF8',
    '#BAE6FD',
    '#FFFFFF',
  ];

  const cx = 28;

  if (id === 'nhan_dong_co') {
    // 1. NHẪN ĐỒNG CỔ — 3D beveled rose-copper signet ring + faceted ruby-amber oval gem
    // Rear dark inner band arc
    for (let x = 10; x <= 46; x++) {
      for (let y = 22; y <= 46; y++) {
        const dOut = ((x - cx) / 18) ** 2 + ((y - 34) / 14) ** 2;
        const dIn = ((x - cx) / 12.2) ** 2 + ((y - 33) / 9.4) ** 2;
        if (dOut <= 1 && dIn >= 1) {
          const inner = dIn < 1.24;
          const tone = inner
            ? COPPER[0]
            : y < 31
              ? COPPER[3]
              : y < 39
                ? COPPER[2]
                : COPPER[1];
          p.put(x, y, tone);
        }
      }
    }
    // Lower front thickness lip & specular band sweep
    for (let x = 13; x <= 43; x++) {
      for (let y = 37; y <= 48; y++) {
        const dOut = ((x - cx) / 17.5) ** 2 + ((y - 35) / 13.5) ** 2;
        const dIn = ((x - cx) / 11.8) ** 2 + ((y - 32.5) / 9.5) ** 2;
        if (dOut <= 1 && dIn >= 1) {
          const dist = Math.abs(x - cx) / 17;
          p.put(x, y, dist < 0.35 && y < 44 ? COPPER[4] : dist < 0.65 && y < 45 ? COPPER[3] : COPPER[2]);
        }
      }
    }
    // Golden filigree shoulder ribs
    for (const sx of [17, 39]) {
      p.ellipse(sx, 24, 3.2, 2.5, GOLD[2]);
      p.ellipse(sx - 0.5, 23.5, 1.8, 1.2, GOLD[4]);
    }
    // Golden bezel crown setting
    p.ellipse(cx, 18, 10.5, 8.2, GOLD[1]);
    p.ellipse(cx, 17, 9.5, 7.2, GOLD[3]);
    // Faceted ruby-amber oval cabochon gem
    shadeSphere(p, cx, 17, 7.6, 5.6, RUBY);
    p.poly([[cx - 3, 14], [cx + 3, 14], [cx + 4, 17], [cx - 4, 17]], RUBY[3]);
    p.ellipse(cx - 2.2, 14.5, 2.1, 1.2, RUBY[4]);
    p.put(cx - 2, 14, '#FFFFFF');
    // 4 gleaming gold corner prongs
    for (const [px, py] of [
      [cx - 6.8, 13.2],
      [cx + 6.8, 13.2],
      [cx - 6.2, 20.6],
      [cx + 6.2, 20.6],
    ]) {
      p.ellipse(px, py, 1.6, 1.6, GOLD[4]);
    }
    p.autoOutline('#3A180A');
    p.sparkle(cx - 7, 11, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'ho_lo_dong') {
    // 2. HỒ LÔ ĐỒNG MAY MẮN — PERFECTLY SYMMETRICAL lustrous auspicious bronze gourd!
    // Pedestal brass base ring
    p.ellipse(cx, 48.5, 8.5, 2.6, GOLD[0]);
    p.ellipse(cx, 47.6, 8.0, 2.1, GOLD[2]);
    // Lower plump spherical bulb (exact cx = 28!)
    shadeSphere(p, cx, 36.8, 13.2, 11.4, COPPER);
    // Decorative engraved gold auspicious belly band wrapping lower bulb
    for (let x = cx - 12; x <= cx + 12; x++) {
      const curveY = 39.2 + Math.cos(((x - cx) / 13) * Math.PI * 0.5) * 2.1;
      const tone = Math.abs(x - cx) < 6 ? GOLD[4] : Math.abs(x - cx) < 9 ? GOLD[3] : GOLD[1];
      p.put(x, curveY, tone);
      p.put(x, curveY + 1, Math.abs(x - cx) < 5 ? GOLD[3] : GOLD[0]);
    }
    // Pinched symmetrical neck-waist transition
    for (let y = 24; y <= 28; y++) {
      const hw = 4.6 + Math.abs(y - 25.5) * 1.1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const nx = (x - cx) / (hw + 0.5);
        p.put(x, y, nx < -0.35 ? COPPER[4] : nx < 0.15 ? COPPER[3] : nx < 0.55 ? COPPER[2] : COPPER[1]);
      }
    }
    // Upper crisp spherical bulb (exact cx = 28!)
    shadeSphere(p, cx, 18.2, 8.4, 7.6, COPPER);
    // Smooth glossy left-side porcelain specular arcs on both bulbs
    p.ellipse(cx - 3.6, 15.6, 1.8, 2.4, '#FFF1DF');
    p.ellipse(cx - 5.4, 33.4, 2.3, 3.6, '#FFF1DF');
    p.put(cx - 4.8, 30.8, '#FFFFFF');
    p.put(cx - 3.2, 13.9, '#FFFFFF');
    // Ornate flared golden rim & rounded jade/gold stopper knob
    p.ellipse(cx, 10.6, 5.0, 2.0, GOLD[1]);
    p.ellipse(cx, 9.8, 4.6, 1.7, GOLD[3]);
    p.ellipse(cx, 8.2, 2.8, 1.8, GOLD[2]);
    shadeSphere(p, cx, 6.2, 2.6, 2.2, GOLD);
    // Symmetrical crimson silk waist cord, center knot bead & dual flowing tassels!
    for (let x = cx - 6; x <= cx + 6; x++) {
      const sy = 25.6 + Math.cos(((x - cx) / 7) * Math.PI * 0.5) * 1.1;
      p.put(x, sy - 1, '#B91C1C');
      p.put(x, sy, '#EF4444');
      p.put(x, sy + 1, '#991B1B');
    }
    // Flowing right & left ribbon bow tails
    p.line(cx + 3, 26, cx + 10, 31, '#DC2626');
    p.line(cx + 3, 27, cx + 9, 32, '#991B1B');
    p.line(cx + 10, 31, cx + 11, 35, '#EF4444');
    p.line(cx - 3, 26, cx - 9, 30, '#DC2626');
    p.line(cx - 3, 27, cx - 8, 31, '#991B1B');
    // Center lucky gold knot charm
    p.ellipse(cx, 26, 2.0, 2.0, GOLD[2]);
    p.put(cx - 0.5, 25.5, GOLD[4]);
    p.autoOutline('#3A180A');
    p.sparkle(cx - 9, 12, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'vong_tay_dong') {
    // 3. VÒNG TAY ĐỒNG KHẮC — Sleek 3D copper cuff bangle with beaded gold rim & center ruby medallion
    for (let y = 16; y <= 40; y++) {
      for (let x = 7; x <= 49; x++) {
        const dOut = ((x - cx) / 21) ** 2 + ((y - 26) / 13.5) ** 2;
        const dIn = ((x - cx) / 15.8) ** 2 + ((y - 24) / 8.8) ** 2;
        if (dOut <= 1 && dIn >= 1) {
          const inner = dIn < 1.32 && y < 27;
          const col = inner ? COPPER[0] : y < 24 ? COPPER[2] : y < 31 ? COPPER[3] : COPPER[1];
          p.put(x, y, col);
        }
      }
    }
    // Thick curved lower front face for luxury 3D cuff depth
    for (let y = 26; y <= 44; y++) {
      for (let x = 8; x <= 48; x++) {
        const dOut = ((x - cx) / 20.5) ** 2 + ((y - 28.5) / 14.5) ** 2;
        const dIn = ((x - cx) / 16.2) ** 2 + ((y - 25.2) / 10.6) ** 2;
        if (dOut <= 1 && dIn >= 1 && y >= 27) {
          const norm = Math.abs(x - cx) / 20;
          const col =
            norm < 0.25 && y < 39
              ? COPPER[4]
              : norm < 0.55 && y < 40
                ? COPPER[3]
                : norm < 0.8
                  ? COPPER[2]
                  : COPPER[1];
          p.put(x, y, col);
        }
      }
    }
    // Gold beaded trim edge along lower front band
    for (const bx of [13, 18, 23, 33, 38, 43]) {
      const t = (bx - cx) / 20;
      const by = 29 + Math.sqrt(Math.max(0, 1 - t * t)) * 11.4;
      p.ellipse(bx, by, 1.5, 1.5, GOLD[3]);
      p.put(bx - 0.4, by - 0.4, GOLD[4]);
    }
    // Center oval gold filigree & emerald/ruby clasp medallion
    p.ellipse(cx, 38.5, 5.2, 4.0, GOLD[1]);
    p.ellipse(cx, 38.0, 4.4, 3.3, GOLD[3]);
    shadeSphere(p, cx, 38.0, 3.0, 2.2, RUBY);
    p.put(cx - 1, 37, '#FFFFFF');
    p.autoOutline('#3A180A');
    p.sparkle(14, 18, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'ghim_hoa_cuc_dong') {
    // 4. GHIM HOA CÚC ĐỒNG — Symmetrical 12-petal sculpted daisy brooch + gold dome stamen + diagonal pin
    // Sleek slanted clasp pin emerging behind petals
    p.line(37, 36, 48, 47, SILVER[2]);
    p.line(37, 35, 48, 46, SILVER[4]);
    p.ellipse(47, 46, 1.4, 1.4, SILVER[3]);
    // 12 evenly spaced rounded sculpted copper-rose petals
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      for (let d = 7; d <= 19; d += 0.5) {
        const px = cx + cos * d;
        const py = 27 + sin * d;
        const width = d < 15 ? 3.5 : 3.5 * (1 - (d - 15) / 5.2);
        const col =
          sin < -0.25
            ? d > 15
              ? COPPER[3]
              : COPPER[2]
            : sin < 0.25
              ? d > 16
                ? COPPER[2]
                : COPPER[2]
              : d > 15
                ? COPPER[1]
                : COPPER[0];
        if (width >= 0.9) p.ellipse(px, py, width, width, col);
      }
      // Subtle sculpted petal sheen vein (kept warm copper so top petals never wash out)
      p.line(
        cx + cos * 9.5,
        27 + sin * 9.5,
        cx + cos * 15.5,
        27 + sin * 15.5,
        sin < 0.1 ? COPPER[4] : COPPER[3]
      );
      // Soft dark copper crease along petal underside for crisp separation
      p.put(cx + cos * 17.8, 27 + sin * 17.8, COPPER[0]);
    }
    // Beaded golden pearl halo ring surrounding stamen
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const bx = cx + Math.cos(a) * 8.2;
      const by = 27 + Math.sin(a) * 8.2;
      p.ellipse(bx, by, 1.8, 1.8, GOLD[2]);
      p.put(bx - 0.5, by - 0.5, GOLD[4]);
    }
    // Lush sculpted golden dome stamen center
    shadeSphere(p, cx, 27, 7.2, 7.2, GOLD);
    p.ellipse(cx - 2, 24.5, 2.0, 1.5, '#FFFFFF');
    p.autoOutline('#3A180A');
    p.sparkle(cx - 10, 10, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'day_chuyen_vang_la') {
    // 5. DÂY CHUYỀN VÀNG LÁ — Delicate draped golden chain, emerald bail & sculpted 24K golden leaf
    // Delicate alternating chain links draping in a smooth parabolic curve
    for (let t = -1; t <= 1; t += 0.03) {
      const lx = cx + t * 18;
      const ly = 7 + (1 - Math.abs(t)) * 16;
      const isHi = Math.floor((t + 1) * 20) % 2 === 0;
      p.ellipse(lx, ly, 1.15, 1.15, isHi ? GOLD[4] : GOLD[2]);
    }
    // Sparkling emerald-cut teardrop jewel bail
    p.ellipse(cx, 23, 3.6, 3.6, GOLD[1]);
    p.ellipse(cx, 23, 2.8, 2.8, '#059669');
    p.ellipse(cx - 0.6, 22.3, 1.6, 1.4, '#34D399');
    p.put(cx - 1, 22, '#FFFFFF');
    // Sculpted 24K Golden Leaf Pendant (curved symmetrical botanical silhouette)
    for (let y = 26; y <= 49; y++) {
      const v = (y - 26) / 23; // 0..1
      const hw = Math.sin(v * Math.PI) ** 0.72 * 10.6;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(0.5, hw);
        const col =
          u < -0.55
            ? GOLD[4]
            : u < -0.08
              ? GOLD[3]
              : u < 0.45
                ? GOLD[2]
                : GOLD[1];
        p.put(x, y, col);
      }
    }
    // Crisp central leaf midrib & angled veins
    p.line(cx, 26, cx, 47, GOLD[0]);
    p.line(cx + 1, 27, cx + 1, 46, GOLD[4]);
    for (const [vy, vw] of [
      [31, 4.5],
      [35, 7.2],
      [39, 6.2],
      [43, 3.5],
    ]) {
      p.line(cx, vy, cx - vw, vy - 2.6, GOLD[1]);
      p.line(cx, vy, cx + vw, vy - 2.6, GOLD[1]);
    }
    p.put(cx - 4, 34, '#FFFFFF');
    p.autoOutline('#452705');
    p.sparkle(cx + 10, 31, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'meo_than_tai_vang') {
    // 6. TƯỢNG MÈO VÀNG THẦN TÀI — Adorable symmetrical sculpted Maneki-Neko + Koban coin!
    // Base pedestal cushion
    p.ellipse(cx, 48.5, 14.5, 3.2, '#991B1B');
    p.ellipse(cx, 47.2, 13.8, 2.6, '#DC2626');
    // Plump sitting golden body
    shadeSphere(p, cx, 36.5, 12.8, 11.4, GOLD);
    // Pointed lucky cat ears (pink inner!)
    p.poly([[cx - 12, 22], [cx - 12, 9], [cx - 3, 16]], GOLD[2]);
    p.poly([[cx - 10, 19], [cx - 10, 12], [cx - 5, 16]], '#FB7185');
    p.poly([[cx + 12, 22], [cx + 12, 9], [cx + 3, 16]], GOLD[2]);
    p.poly([[cx + 10, 19], [cx + 10, 12], [cx + 5, 16]], '#FB7185');
    // Round adorable golden head
    shadeSphere(p, cx, 22, 12.2, 9.8, GOLD);
    // Raised beckoning right paw (left viewer side!)
    shadeSphere(p, cx - 12.5, 29, 4.4, 5.8, GOLD);
    p.ellipse(cx - 13, 25.5, 2.2, 1.8, '#FDA4AF');
    // Cute resting left paw holding Koban coin
    shadeSphere(p, cx + 10.5, 37, 4.0, 4.2, GOLD);
    // Crimson silk collar & gleaming golden jingle bell
    for (let x = cx - 10; x <= cx + 10; x++) {
      const cyCol = 30.8 + Math.cos(((x - cx) / 11) * Math.PI * 0.5) * 1.4;
      p.put(x, cyCol, '#EF4444');
      p.put(x, cyCol + 1, '#DC2626');
      p.put(x, cyCol + 2, '#991B1B');
    }
    shadeSphere(p, cx, 33.4, 3.3, 3.2, GOLD);
    p.line(cx - 2, 34, cx + 2, 34, GOLD[0]);
    p.put(cx - 1, 32, '#FFFFFF');
    // Vertical engraved oval Koban coin on belly
    p.ellipse(cx, 41.8, 4.5, 5.6, GOLD[1]);
    p.ellipse(cx, 41.5, 3.7, 4.7, GOLD[3]);
    p.line(cx - 2, 39.8, cx + 2, 39.8, GOLD[0]);
    p.line(cx - 2, 43.2, cx + 2, 43.2, GOLD[0]);
    // Happy curved smiling cat eyes, rosy cheeks, pink nose & smile
    for (const dir of [-1, 1]) {
      const ex = cx + dir * 5.2;
      p.put(ex - 1, 22, '#3B1E08');
      p.put(ex, 21, '#3B1E08');
      p.put(ex + 1, 22, '#3B1E08');
      p.ellipse(cx + dir * 8.2, 24.5, 1.8, 1.1, '#FDA4AF');
    }
    p.put(cx, 23.5, '#E11D48');
    p.put(cx - 1, 25, '#451A03');
    p.put(cx, 24.5, '#451A03');
    p.put(cx + 1, 25, '#451A03');
    // Cute forehead gold coin crest
    p.ellipse(cx, 15.6, 2.2, 1.5, GOLD[4]);
    p.autoOutline('#452705');
    p.sparkle(cx + 14, 12, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'dong_ho_vang') {
    // 7. ĐỒNG HỒ QUẢ QUÝT VÀNG — Victorian gilded pocket watch + porcelain dial & blued-steel hands
    // Graceful top circular bail ring
    p.ring(cx, 8.2, 5.4, 4.8, 3.4, 2.8, GOLD[2]);
    p.put(cx - 3, 5, GOLD[4]);
    // Fluted winding crown stem
    p.ellipse(cx, 12.6, 3.8, 2.8, GOLD[1]);
    p.ellipse(cx, 12.2, 3.2, 2.2, GOLD[3]);
    p.line(cx - 2, 11, cx - 2, 14, GOLD[0]);
    p.line(cx, 11, cx, 14, GOLD[0]);
    p.line(cx + 2, 11, cx + 2, 14, GOLD[0]);
    // Multi-tiered golden pocket watch body
    shadeSphere(p, cx, 32, 17.5, 17.2, GOLD);
    p.ring(cx, 32, 15.6, 15.4, 13.8, 13.6, GOLD[1]);
    p.ring(cx, 32, 14.5, 14.3, 13.2, 13.0, GOLD[4]);
    // Porcelain enamel dial face
    p.ellipse(cx, 32, 13.2, 13.0, '#FFFDF7');
    p.ring(cx, 32, 12.6, 12.4, 11.7, 11.5, '#E2E8F0');
    // 12 crisp golden hour markers (bold at 12, 3, 6, 9)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const major = i % 3 === 0;
      const rIn = major ? 9.1 : 10.2;
      p.line(
        cx + Math.cos(a) * rIn,
        32 + Math.sin(a) * rIn,
        cx + Math.cos(a) * 11.4,
        32 + Math.sin(a) * 11.4,
        major ? '#7A4809' : '#94A3B8'
      );
    }
    // Classic 10:10 blued-steel ornate hands
    p.line(cx, 32, cx - 6.2, 26.8, '#1E3A8A');
    p.line(cx, 32, cx + 7.2, 25.0, '#1E3A8A');
    p.line(cx, 32, cx + 4, 38.5, '#DC2626'); // delicate red second hand
    // Ruby pivot center jewel & glass highlight sweep
    p.ellipse(cx, 32, 1.8, 1.8, GOLD[2]);
    p.put(cx, 32, '#EF4444');
    p.line(cx - 8, 25, cx - 2, 21, '#FFFFFF');
    p.line(cx - 9, 27, cx - 5, 24, '#E0F2FE');
    p.autoOutline('#452705');
    p.sparkle(cx + 15, 19, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'vang_phi_long') {
    // 8. KIM BÀI PHI LONG — Imperial crimson-lacquer & gold scalloped dragon medallion!
    // Red silk hanging cord loop at top
    p.line(cx, 11, cx - 3, 5, '#DC2626');
    p.line(cx, 11, cx + 3, 5, '#DC2626');
    p.ellipse(cx, 5, 2.2, 1.6, '#EF4444');
    p.ellipse(cx, 10.5, 2.6, 2.0, GOLD[3]);
    // Ornate scalloped imperial golden medallion rim
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      p.ellipse(cx + Math.cos(a) * 18.2, 30 + Math.sin(a) * 18.2, 2.4, 2.4, GOLD[2]);
    }
    shadeSphere(p, cx, 30, 18.5, 18.5, GOLD);
    // Deep crimson royal lacquer center disc
    p.ellipse(cx, 30, 14.2, 14.2, '#6B1218');
    p.ellipse(cx, 30, 13.0, 13.0, '#881720');
    p.ring(cx, 30, 13.8, 13.8, 12.6, 12.6, GOLD[3]);
    // Sleek coiled golden dragon silhouette wrapping around the flaming pearl
    const spine: Array<[number, number, number]> = [
      [cx - 8.5, 34, 1.5],
      [cx - 9.5, 29.5, 1.9],
      [cx - 8.0, 24.5, 2.2],
      [cx - 4.0, 21.0, 2.3],
      [cx + 1.0, 20.5, 2.2],
      [cx + 6.5, 22.0, 2.0],
      [cx + 9.2, 26.2, 2.1],
      [cx + 8.5, 31.8, 2.1],
      [cx + 4.8, 36.2, 2.0],
      [cx - 0.5, 38.2, 1.8],
      [cx - 5.2, 37.8, 1.4],
    ];
    // Dark outline shadow bed behind dragon body so coil reads cleanly over lacquer
    for (let i = 0; i < spine.length - 1; i++) {
      const [x0, y0, r0] = spine[i];
      const [x1, y1, r1] = spine[i + 1];
      for (let t = 0; t <= 1; t += 0.25) {
        const bx = x0 + (x1 - x0) * t;
        const by = y0 + (y1 - y0) * t;
        const br = r0 + (r1 - r0) * t;
        p.ellipse(bx, by, br + 0.9, br + 0.9, '#451A03');
      }
    }
    // Smooth shaded golden ribbon body (continuous, no bumpy bead look!)
    for (let i = 0; i < spine.length - 1; i++) {
      const [x0, y0, r0] = spine[i];
      const [x1, y1, r1] = spine[i + 1];
      for (let t = 0; t <= 1; t += 0.2) {
        const bx = x0 + (x1 - x0) * t;
        const by = y0 + (y1 - y0) * t;
        const br = r0 + (r1 - r0) * t;
        p.ellipse(bx, by, br, br, GOLD[2]);
        p.ellipse(bx - 0.4, by - 0.4, Math.max(0.7, br * 0.55), Math.max(0.7, br * 0.55), GOLD[3]);
      }
    }
    // Dorsal crest spikes along upper arch
    for (const [dx, dy] of [
      [cx - 9, 24],
      [cx - 5, 19.5],
      [cx + 0.5, 18.8],
      [cx + 10.5, 29],
      [cx + 7.5, 36.5],
    ]) {
      p.put(dx, dy, GOLD[4]);
    }
    // Distinct Imperial dragon head facing right-down toward the glowing pearl
    p.poly([[cx + 3.5, 21.5], [cx + 8.5, 20.5], [cx + 10.5, 24.5], [cx + 6.5, 26.0], [cx + 3.0, 24.5]], GOLD[3]);
    p.poly([[cx + 4.0, 21.0], [cx + 7.8, 20.2], [cx + 6.8, 22.8]], GOLD[4]);
    // Swept antler horn & open jaw whisker
    p.line(cx + 4.5, 20.2, cx + 1.5, 17.6, GOLD[4]);
    p.line(cx + 9.5, 25.0, cx + 11.2, 26.8, GOLD[3]);
    p.put(cx + 7.2, 22.6, '#451A03'); // crisp dark eye socket
    p.put(cx + 7.6, 22.4, '#EF4444'); // glowing ruby eye
    // Pointed sweeping dragon tail flame tuft
    p.poly([[cx - 8.5, 34.5], [cx - 11.5, 37.5], [cx - 7.5, 36.5]], GOLD[3]);
    // Radiant flaming pearl gem nestled at center of the coil!
    shadeSphere(p, cx - 0.5, 29.8, 3.3, 3.3, RUBY);
    p.ring(cx - 0.5, 29.8, 4.1, 4.1, 3.3, 3.3, GOLD[3]);
    p.put(cx - 1.5, 28.6, '#FFFFFF');
    // Delicate bottom crimson tassel bead
    p.ellipse(cx, 49.5, 2.2, 2.2, '#DC2626');
    p.ellipse(cx, 52.5, 1.5, 2.2, '#EF4444');
    p.autoOutline('#452705');
    p.sparkle(cx - 14, 15, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'ho_ly_thach_anh') {
    // 9. HỒ LY THẠCH ANH TÍM — Graceful crystalline amethyst fox pendant with fanning twin tails & gold collar
    // Top gold pendant bail ring
    p.ring(cx, 8.2, 3.8, 3.6, 2.0, 1.8, GOLD[3]);
    p.ellipse(cx, 12.0, 2.5, 2.0, GOLD[2]);
    // Symmetrical fanning lush crystalline fox tails (curving gracefully up left & right!)
    for (const dir of [-1, 1]) {
      const pts: Array<[number, number, number]> = [
        [cx + dir * 5, 43, 4.2],
        [cx + dir * 10, 39, 4.6],
        [cx + dir * 14, 33, 4.4],
        [cx + dir * 15, 26, 3.6],
        [cx + dir * 14, 21, 2.1],
      ];
      for (const [tx, ty, tr] of pts) {
        shadeSphere(p, tx, ty, tr, tr * 1.05, AMETHYST);
      }
      // Snow-lilac crystal tail tips
      p.ellipse(cx + dir * 14.5, 23, 2.2, 3.2, '#F5EBFF');
    }
    // Sculpted sitting amethyst body
    shadeSphere(p, cx, 36.8, 8.6, 10.6, AMETHYST);
    // Pointed graceful fox ears
    p.poly([[cx - 9, 22], [cx - 10, 11], [cx - 3, 17]], AMETHYST[2]);
    p.poly([[cx - 8, 19], [cx - 8.5, 13.5], [cx - 4.5, 17]], '#F5EBFF');
    p.poly([[cx + 9, 22], [cx + 10, 11], [cx + 3, 17]], AMETHYST[2]);
    p.poly([[cx + 8, 19], [cx + 8.5, 13.5], [cx + 4.5, 17]], '#F5EBFF');
    // Delicate sculpted fox face
    p.poly([[cx, 28], [cx - 10, 20], [cx - 6, 15], [cx + 6, 15], [cx + 10, 20]], AMETHYST[3]);
    shadeSphere(p, cx, 21, 7.6, 5.8, AMETHYST);
    p.poly([[cx, 27.6], [cx - 3.6, 24.0], [cx + 3.6, 24.0]], '#F5EBFF');
    // Crisp dark amethyst jewel eyes with tiny sparkle catchlights & dainty nose
    for (const dir of [-1, 1]) {
      const ex = cx + dir * 3.8;
      p.ellipse(ex, 21.4, 1.3, 1.4, '#2E0752');
      p.put(ex - 0.4, 20.8, '#FFFFFF');
    }
    p.ellipse(cx, 25.0, 1.1, 0.8, '#3B0764');
    // Ornate golden collar wrap + tiny diamond drop
    for (let x = cx - 7; x <= cx + 7; x++) {
      p.put(x, 28.5, GOLD[3]);
      p.put(x, 29.5, GOLD[1]);
    }
    p.ellipse(cx, 31.2, 2.0, 2.4, GOLD[4]);
    p.put(cx, 31, '#FFFFFF');
    p.autoOutline('#260742');
    p.sparkle(cx - 16, 13, 2, '#FFFFFF', '#E9D5FF');
    p.sparkle(cx + 16, 42, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'hoa_tai_thach_anh') {
    // 10. HOA TAI THẠCH ANH — Matching luxury pair of chandelier faceted teardrop amethyst earrings!
    for (const ex of [17, 39]) {
      // Graceful golden French ear hook curving above rosette
      p.ring(ex, 10.5, 4.2, 4.6, 2.7, 3.1, GOLD[3]);
      for (let y = 11; y <= 16; y++) p.put(ex - 4, y, null as unknown as string);
      // Small golden flower rosette stud
      p.ellipse(ex, 15.6, 3.4, 3.0, GOLD[1]);
      p.ellipse(ex, 15.2, 2.6, 2.3, GOLD[3]);
      p.put(ex - 0.5, 14.5, '#FFFFFF');
      // Delicate golden connector ring
      p.ellipse(ex, 19.8, 1.8, 2.2, GOLD[4]);
      // Golden teardrop bezel cradle halo wrapping crystal
      p.poly([
        [ex, 21],
        [ex + 7.5, 34],
        [ex + 5.8, 41.5],
        [ex, 44.5],
        [ex - 5.8, 41.5],
        [ex - 7.5, 34],
      ], GOLD[2]);
      // Brilliant-cut faceted teardrop amethyst crystal
      p.poly([
        [ex, 22.8],
        [ex + 6.1, 33.8],
        [ex + 4.4, 40.0],
        [ex, 42.4],
        [ex - 4.4, 40.0],
        [ex - 6.1, 33.8],
      ], AMETHYST[1]);
      // Crisp geometric crystal facets!
      p.poly([[ex, 23.2], [ex - 5.4, 33.6], [ex - 1.2, 34.0]], AMETHYST[4]);
      p.poly([[ex, 23.2], [ex + 5.4, 33.6], [ex + 1.2, 34.0]], AMETHYST[3]);
      p.poly([[ex - 5.4, 33.6], [ex, 41.8], [ex - 1.2, 34.0]], AMETHYST[2]);
      p.poly([[ex + 5.4, 33.6], [ex, 41.8], [ex + 1.2, 34.0]], AMETHYST[0]);
      p.poly([[ex - 1.2, 34.0], [ex + 1.2, 34.0], [ex, 41.8]], AMETHYST[2]);
      p.line(ex - 2.6, 28, ex - 4, 33, '#FFFFFF');
      p.put(ex - 1, 25, '#FFFFFF');
      // Dangling bottom golden pearl drop!
      p.line(ex, 44, ex, 46, GOLD[2]);
      p.ellipse(ex, 47.6, 2.0, 2.2, GOLD[3]);
      p.put(ex - 0.5, 47, '#FFFFFF');
    }
    p.autoOutline('#260742');
    p.sparkle(11, 26, 2, '#FFFFFF', '#E9D5FF');
    p.sparkle(46, 29, 2, '#FFFFFF', '#E9D5FF');
  } else if (id === 'tram_thach_anh') {
    // 11. TRÂM CÀI THẠCH ANH — Imperial diagonal golden hairpin + 5-petal amethyst lotus + vertical pearl tassel
    // Sleek tapered 24K golden diagonal shaft (bottom-left -> upper-right)
    for (let t = 0; t <= 1; t += 0.015) {
      const sx = 9 + t * 30;
      const sy = 47 - t * 30;
      const rad = 0.8 + t * 1.1;
      p.ellipse(sx, sy, rad, rad, GOLD[2]);
      p.put(sx - 0.4, sy - 0.4, GOLD[4]);
    }
    // Engraved gold collar rings midway up hairpin
    for (const d of [0.58, 0.65]) {
      p.ellipse(9 + d * 30, 47 - d * 30, 2.2, 2.2, GOLD[4]);
    }
    // Sculpted 5-petal glowing Amethyst Lotus Blossom crowning upper-right!
    const fx = 38;
    const fy = 17;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const px = fx + Math.cos(a) * 6.8;
      const py = fy + Math.sin(a) * 6.8;
      shadeSphere(p, px, py, 5.2, 4.6, AMETHYST);
      p.ellipse(px - 1, py - 1, 2.1, 1.5, '#F5EBFF');
    }
    // Golden filigree calyx & pearl lotus center
    p.ellipse(fx, fy, 4.2, 4.2, GOLD[2]);
    shadeSphere(p, fx, fy, 3.0, 3.0, GOLD);
    p.ellipse(fx - 0.6, fy - 0.6, 1.4, 1.4, '#FFFFFF');
    // Graceful gravity-hung vertical golden chain & 3-bead pearl/amethyst tassel!
    p.line(39, 24, 39, 43, GOLD[3]);
    p.ellipse(39, 29, 1.8, 1.8, GOLD[4]);
    p.ellipse(39, 34, 2.0, 2.0, '#FFF8E7');
    shadeSphere(p, 39, 40.5, 3.0, 4.0, AMETHYST);
    p.put(38, 38.5, '#FFFFFF');
    p.ellipse(39, 45.8, 1.6, 2.0, GOLD[3]);
    p.autoOutline('#260742');
    p.sparkle(47, 8, 2, '#FFFFFF', '#E9D5FF');
    p.sparkle(29, 13, 2, '#FFFFFF', '#FEF08A');
  } else if (id === 'nhan_kim_cuong_victoria') {
    // 12. NHẪN KIM CƯƠNG VICTORIA — Museum-tier royal solitaire diamond ring with pavé gold band & ice facets!
    // 3D beveled 24K golden cathedral band
    for (let x = 10; x <= 46; x++) {
      for (let y = 24; y <= 49; y++) {
        const dOut = ((x - cx) / 18) ** 2 + ((y - 36.5) / 13.5) ** 2;
        const dIn = ((x - cx) / 12.6) ** 2 + ((y - 35) / 9.2) ** 2;
        if (dOut <= 1 && dIn >= 1) {
          const inner = dIn < 1.24;
          const col = inner ? GOLD[0] : y < 34 ? GOLD[3] : y < 41 ? GOLD[2] : GOLD[1];
          p.put(x, y, col);
        }
      }
    }
    // Bright lower band highlight sweep
    for (let x = 13; x <= 43; x++) {
      for (let y = 39; y <= 49; y++) {
        const dOut = ((x - cx) / 17.5) ** 2 + ((y - 37.5) / 12.5) ** 2;
        const dIn = ((x - cx) / 12.2) ** 2 + ((y - 34.5) / 9.2) ** 2;
        if (dOut <= 1 && dIn >= 1) {
          const dist = Math.abs(x - cx) / 17;
          p.put(x, y, dist < 0.35 && y < 46 ? GOLD[4] : dist < 0.68 && y < 47 ? GOLD[3] : GOLD[2]);
        }
      }
    }
    // Delicate shimmering pavé side diamonds along both shoulders!
    for (const [sx, sy] of [
      [15, 29],
      [18, 27],
      [41, 29],
      [38, 27],
    ]) {
      p.ellipse(sx, sy, 1.4, 1.4, SILVER[4]);
      p.put(sx, sy, '#FFFFFF');
    }
    // Sculpted platinum 4-prong basket supporting diamond
    p.poly([[cx - 9, 21], [cx + 9, 21], [cx + 6, 28], [cx - 6, 28]], SILVER[2]);
    p.line(cx - 8, 21, cx - 4, 27, SILVER[4]);
    p.line(cx + 8, 21, cx + 4, 27, SILVER[4]);
    // GIANT Brilliant-Cut Victoria Ice-Blue Diamond!
    p.poly([
      [cx - 9, 9],
      [cx + 9, 9],
      [cx + 15, 16],
      [cx, 28.5],
      [cx - 15, 16],
    ], DIAMOND[1]);
    // Upper flat crown table facet (brightest ice white!)
    p.poly([[cx - 8, 9.5], [cx + 8, 9.5], [cx + 10, 15.2], [cx - 10, 15.2]], DIAMOND[3]);
    p.poly([[cx - 6, 10], [cx + 2, 10], [cx + 3, 14.5], [cx - 8, 14.5]], DIAMOND[4]);
    // Side bezel star facets
    p.poly([[cx - 9, 9.5], [cx - 14.5, 16], [cx - 9.5, 15.5]], DIAMOND[4]);
    p.poly([[cx + 9, 9.5], [cx + 14.5, 16], [cx + 9.5, 15.5]], DIAMOND[2]);
    // Lower pavilion precision triangles!
    p.poly([[cx - 14.5, 16], [cx - 5.2, 16], [cx, 28]], DIAMOND[2]);
    p.poly([[cx - 5.2, 16], [cx + 5.2, 16], [cx, 28]], DIAMOND[3]);
    p.poly([[cx + 5.2, 16], [cx + 14.5, 16], [cx, 28]], DIAMOND[0]);
    p.poly([[cx - 3.5, 16], [cx + 1.5, 16], [cx, 25]], '#FFFFFF');
    // Razor-sharp inner facet specular glint lines
    p.line(cx - 14, 16, cx + 14, 16, '#E0F2FE');
    p.line(cx - 6, 10, cx - 10, 15.5, '#FFFFFF');
    p.line(cx + 6, 10, cx + 10, 15.5, '#BAE6FD');
    // Platinum prong tips locking diamond corners
    for (const [px, py] of [
      [cx - 13.5, 16.8],
      [cx + 13.5, 16.8],
      [cx - 6.5, 22],
      [cx + 6.5, 22],
    ]) {
      p.ellipse(px, py, 1.4, 1.4, '#FFFFFF');
    }
    p.autoOutline('#0A2A4A');
    // Twin dazzling starlight sparkles
    p.sparkle(9, 10, 3, '#FFFFFF', '#BAE6FD');
    p.sparkle(47, 13, 3, '#FFFFFF', '#FEF08A');
  }

  return p.toCanvas();
}

function upscale2x(src: HTMLCanvasElement): string {
  const out = createCanvas(src.width * 2, src.height * 2);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}

export function getJewelryThumbUrl(jewelryId: JewelryId): string {
  const existing = jewelryThumbCache.get(jewelryId);
  if (existing) return existing;

  const url = upscale2x(drawHdJewelry(jewelryId));
  jewelryThumbCache.set(jewelryId, url);
  return url;
}

const scepterThumbCache = new Map<string, string>();

export function getScepterThumbUrl(level: 1 | 2 | 3): string {
  const key = `hoa_than_homa_${level}`;
  const cached = scepterThumbCache.get(key);
  if (cached) return cached;

  const size = level === 3 ? 44 : 38;
  const c = createCanvas(size, size);
  const g = new PixelBuilder(c);

  const cx = Math.floor(size / 2);
  const HOMA_PAL: Record<string, string> = {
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

  // Subtle decorative pixel stars for Lv2/Lv3 (clean, zero shaft blobs!)
  if (level >= 2) {
    const starColor = '#FECDD3';
    for (const [sx, sy] of [
      [7, 7],
      [size - 7, 9],
      [6, Math.round(size * 0.56)],
      [size - 6, Math.round(size * 0.66)],
    ] as const) {
      g.px(sx - 1, sy, starColor);
      g.px(sx + 1, sy, starColor);
      g.px(sx, sy - 1, starColor);
      g.px(sx, sy + 1, starColor);
      g.px(sx, sy, '#FFFFFF');
    }
  }

  const headRows =
    level === 3
      ? [
          '........o........',
          '........w........',
          '.......obo.......',
          '.......opo.......',
          '......odrdo......',
          '......opwpo......',
          '.....odpbpdo.....',
          '.....orpbpro.....',
          '....odpbobpdo....',
          '...oborpbprobo...',
          '....odpbebpdo....',
          '...odrpbeeprdo...',
          '..odprbeeebrpdo..',
          '..odrpbewebrpdo..',
          '..odpbew*webpdo..',
          '..odrpbewebrpdo..',
          '..odprbeeebrpdo..',
          '...odrpbeeprdo...',
          '...odrpbcbprdo...',
          '....odpblbpdo....',
          '....odmGmGmdo....',
          '..GmlGddmddGlmG..',
          '.GclmGmclcGmGlcG.',
          'GcmG.GmlclmG.GmcG',
          'GgG..GmlclmG..GgG',
          'GG....GmlmG....GG',
          '......GkckG......',
          '......GlklG......',
          '......GkckG......',
          '......GlklG......',
          '.....GmlclmG.....',
          '......GmcmG......',
        ]
      : [
          '........o........',
          '........w........',
          '.......obo.......',
          '......odrdo......',
          '......opwpo......',
          '.....odpbpdo.....',
          '....odpbobpdo....',
          '...oborpbprobo...',
          '....odpbebpdo....',
          '...odrpbeeprdo...',
          '...odpbewebpdo...',
          '..odpbew*webpdo..',
          '...odpbewebpdo...',
          '...odrpbeeprdo...',
          '....odpbcbpdo....',
          '....odmGmGmdo....',
          '..GmlGddmddGlmG..',
          '.GclmGmclcGmGlcG.',
          '.GcmGGmlclmGGmcG.',
          '.GgG..GmlmG..GgG.',
          '......GkckG......',
          '......GlklG......',
          '......GkckG......',
          '.....GmlclmG.....',
          '......GmcmG......',
        ];

  const pommelRows = [
    '......GmlmG......',
    '.....GclmlcG.....',
    '......GmcmG......',
    '.......GlG.......',
    '.......GmG.......',
    '........G........',
  ];

  const startY = 2;
  const shaftRows = level === 3 ? 6 : 6;
  const drawGrid = (rows: string[], y0: number) => {
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let col = 0; col < row.length; col++) {
        const ch = row[col];
        if (ch === '.') continue;
        const colHex = HOMA_PAL[ch];
        if (colHex) g.px(cx + (col - 8), y0 + r, colHex);
      }
    }
  };

  drawGrid(headRows, startY);
  const shaftY = startY + headRows.length;
  for (let sy = 0; sy < shaftRows; sy++) {
    g.px(cx - 1, shaftY + sy, HOMA_PAL.k);
    g.px(cx, shaftY + sy, sy % 2 === 0 ? HOMA_PAL.h : HOMA_PAL.s);
    g.px(cx + 1, shaftY + sy, HOMA_PAL.k);
  }
  if (level === 3) {
    g.px(cx - 1, shaftY + 3, HOMA_PAL.m);
    g.px(cx, shaftY + 3, HOMA_PAL.b);
    g.px(cx + 1, shaftY + 3, HOMA_PAL.m);
  }
  drawGrid(pommelRows, shaftY + shaftRows);

  const url = upscale3x(c);
  scepterThumbCache.set(key, url);
  return url;
}

export function getRitaEscanorThumbUrl(level: 1 | 2 | 3): string {
  const key = `rita_escanor_lv${level}`;
  const cached = scepterThumbCache.get(key);
  if (cached) return cached;

  const size = 64;
  const c = createCanvas(size, size);
  const g = new PixelBuilder(c);

  // Diagonal heroic pose matching the reference illustration (41° clockwise, crescent up-left)
  const angle = 0.72;
  const shaftDx = Math.sin(angle);
  const shaftDy = -Math.cos(angle);
  const perpX = Math.cos(angle);
  const perpY = Math.sin(angle);
  const cx = 33;
  const cy = 33;
  const centerU = 3.5;
  const centerV = 19.5;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const dx = px - cx;
      const dy = py - cy;
      // Mirror u with -1 so crescent faces upper-left & rear spear points lower-right
      const u = -(dx * perpX + dy * perpY) + centerU;
      const v = dx * shaftDx + dy * shaftDy + centerV;
      const col = sampleRitaEscanorPixel(u, v, false, level);
      if (col) {
        g.px(px, py, col);
      }
    }
  }

  // Tier-distinct pixel accents around Rhitta thumbnail
  if (level === 1) {
    for (const [sx, sy] of [
      [11, 13],
      [52, 52],
    ] as const) {
      g.px(sx, sy, '#FFFFFF');
      g.px(sx - 1, sy, '#FEF08A');
      g.px(sx + 1, sy, '#FEF08A');
      g.px(sx, sy - 1, '#FEF08A');
      g.px(sx, sy + 1, '#FEF08A');
    }
  } else if (level === 2) {
    for (const [sx, sy] of [
      [10, 12],
      [52, 13],
      [12, 48],
      [52, 51],
    ] as const) {
      g.px(sx, sy, '#FFFFFF');
      g.px(sx - 1, sy, '#FACC15');
      g.px(sx + 1, sy, '#FACC15');
      g.px(sx, sy - 1, '#FB923C');
      g.px(sx, sy + 1, '#FB923C');
    }
  } else {
    // Lv3 Divine Solar burst accents
    for (const [sx, sy] of [
      [10, 11],
      [53, 12],
      [11, 49],
      [53, 52],
    ] as const) {
      g.px(sx - 2, sy, '#F97316');
      g.px(sx + 2, sy, '#F97316');
      g.px(sx, sy - 2, '#F97316');
      g.px(sx, sy + 2, '#F97316');
      g.px(sx - 1, sy, '#FEF08A');
      g.px(sx + 1, sy, '#FEF08A');
      g.px(sx, sy - 1, '#FEF08A');
      g.px(sx, sy + 1, '#FEF08A');
      g.px(sx, sy, '#FFFFFF');
    }
  }

  const url = upscale3x(c);
  scepterThumbCache.set(key, url);
  return url;
}

export function getUpgradeItemThumbUrl(
  itemId: UpgradeItemId,
  level: 1 | 2 | 3
): string {
  if (itemId === 'rita_escanor_axe') {
    return getRitaEscanorThumbUrl(level);
  }
  return getScepterThumbUrl(level);
}

let cachedMetalDetectorUrl: string | null = null;

/**
 * Crisp 56x56 Pixel HD realistic Metal Detector thumbnail (upscaled 2x -> 112x112).
 * Features ergonomic arm cuff, digital control box with backlit emerald LCD,
 * pistol grip, telescoping graphite/titanium shaft, brass lock collar, and open DD search coil.
 */
export function getMetalDetectorThumbUrl(): string {
  if (cachedMetalDetectorUrl) return cachedMetalDetectorUrl;

  const p = makeHdPxCanvas(56, 56);

  // 1. Angled elliptical open DD Search Coil (carbon matte black + inner cutaway + copper trim)
  const coilCx = 40.5;
  const coilCy = 44.5;
  p.ring(coilCx, coilCy + 1.0, 10.6, 4.8, 4.2, 1.8, '#0F172A'); // underside lip
  p.ring(coilCx, coilCy, 10.6, 4.6, 4.0, 1.7, '#1E293B'); // top body
  p.ring(coilCx, coilCy, 9.2, 3.8, 7.8, 3.0, '#D97706'); // brushed copper coil rim
  p.ring(coilCx, coilCy, 6.2, 2.5, 5.2, 2.0, '#475569'); // inner rib bevel
  // Cross brace spokes inside open DD coil
  p.line(coilCx - 3.6, coilCy - 0.5, coilCx + 3.6, coilCy + 0.5, '#1E293B');
  p.line(coilCx, coilCy - 2.0, coilCx, coilCy + 2.0, '#334155');
  // Top coil specular sheen
  p.line(coilCx - 7.5, coilCy - 2.2, coilCx - 1.0, coilCy - 3.5, '#94A3B8');
  p.put(coilCx - 5, coilCy - 2.6, '#E2E8F0');
  // Mounting yoke bracket + wing-nut bolt
  p.ellipse(coilCx - 1.5, coilCy - 2.8, 2.8, 2.0, '#0F172A');
  p.ellipse(coilCx - 1.5, coilCy - 3.0, 2.0, 1.4, '#64748B');
  p.put(coilCx - 1.5, coilCy - 3.0, '#E2E8F0');

  // 2. Coiled signal cable spiraling neatly along shaft from coil to control box
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const kx = 36.5 - t * 14.5;
    const ky = 39.2 - t * 15.0;
    p.put(kx + 1.5, ky - 1.0, '#0F172A');
    p.put(kx + 2.0, ky - 0.2, '#334155');
    p.put(kx + 1.0, ky + 1.2, '#0F172A');
  }

  // 3. Lower telescoping brushed-titanium tube
  p.line(30.5, 31.5, coilCx - 1.5, coilCy - 3.0, '#64748B');
  p.line(31.2, 31.0, coilCx - 0.8, coilCy - 3.5, '#CBD5E1');
  p.line(29.9, 32.0, coilCx - 2.1, coilCy - 2.5, '#1E293B');

  // 4. Anodized brass cam-lock collar joining upper & lower shaft
  p.ellipse(29.8, 30.8, 2.6, 2.2, '#78350F');
  p.ellipse(29.5, 30.5, 2.1, 1.7, '#F59E0B');
  p.put(29.0, 29.8, '#FEF08A');

  // 5. Upper matte carbon-graphite shaft from arm cuff to cam lock
  p.line(11.5, 13.5, 29.5, 30.5, '#1E293B');
  p.line(12.2, 12.8, 30.2, 29.8, '#475569');
  p.line(12.7, 12.4, 30.7, 29.4, '#94A3B8');
  p.line(10.8, 14.2, 28.8, 31.2, '#0F172A');

  // 6. Ergonomic Padded Forearm U-Cuff (upper-left)
  p.poly(
    [
      [7, 12],
      [14, 6],
      [19, 10],
      [14, 17],
      [8, 16],
    ],
    '#1E293B'
  );
  p.poly(
    [
      [8, 12],
      [14, 7.5],
      [17.5, 10],
      [13.5, 14.5],
    ],
    '#334155'
  );
  p.line(9, 11.5, 14, 8, '#94A3B8');
  // Tan nylon velcro arm strap accent
  p.line(10, 14, 16, 9, '#B45309');
  p.line(10.6, 14.6, 16.6, 9.6, '#F59E0B');

  // 7. Textured Rubberized Pistol Grip Handle
  p.poly(
    [
      [18.5, 21.5],
      [23.0, 20.0],
      [20.2, 29.2],
      [16.0, 28.6],
    ],
    '#0F172A'
  );
  p.line(18.8, 22.0, 16.8, 28.2, '#334155');
  // Grip texture ridges
  for (const gy of [23.2, 24.8, 26.4]) {
    p.line(17.8, gy, 20.6, gy - 0.5, '#475569');
  }
  // Red quick-pinpoint trigger button on front of grip
  p.put(21.4, 23.0, '#EF4444');
  p.put(21.8, 23.4, '#FCA5A5');

  // 8. Tactical Digital Control Box (beveled anodized casing + backlit LCD!)
  p.poly(
    [
      [18, 15.5],
      [29.5, 11.2],
      [34.5, 18.8],
      [23.0, 23.0],
    ],
    '#0F172A'
  );
  p.poly(
    [
      [19.2, 15.6],
      [29.0, 12.0],
      [33.2, 18.4],
      [23.4, 22.0],
    ],
    '#334155'
  );
  p.line(19.5, 15.4, 28.8, 12.0, '#94A3B8');
  // Backlit emerald-green LCD readout screen
  p.poly(
    [
      [22.0, 15.8],
      [28.6, 13.4],
      [31.0, 17.2],
      [24.4, 19.6],
    ],
    '#064E3B'
  );
  p.poly(
    [
      [22.8, 16.0],
      [28.2, 14.0],
      [30.2, 17.0],
      [24.8, 19.0],
    ],
    '#10B981'
  );
  // Crisp signal strength bars inside LCD
  p.put(24.6, 17.6, '#D1FAE5');
  p.line(25.8, 17.3, 25.8, 16.4, '#FFFFFF');
  p.line(27.0, 16.9, 27.0, 15.2, '#FFFFFF');
  p.line(28.2, 16.5, 28.2, 14.6, '#FEF08A');
  // Brass sensitivity knob + amber power LED
  p.ellipse(21.6, 18.5, 1.3, 1.3, '#F59E0B');
  p.put(21.3, 18.2, '#FEF08A');
  p.put(31.6, 17.6, '#EF4444'); // live red power indicator LED
  p.put(31.5, 17.4, '#FCA5A5');

  // Auto-outline crisp dark charcoal for authentic HD pixel sticker readability
  p.autoOutline('#0F172A');

  // Subtle floating emerald sonar arcs beneath/around coil (drawn AFTER outline so never chunky!)
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const ox = Math.round(coilCx + Math.cos(ang) * 12.6);
    const oy = Math.round(coilCy + 1.0 + Math.sin(ang) * 5.6);
    if (p.get(ox, oy) === null) p.put(ox, oy, '#34D399');
  }
  for (let a = 0; a < 56; a++) {
    if (a % 2 === 1) continue; // delicate dashed sonar pulse ring
    const ang = (a / 56) * Math.PI * 2;
    const ox = Math.round(coilCx + Math.cos(ang) * 15.0);
    const oy = Math.round(coilCy + 1.4 + Math.sin(ang) * 6.8);
    if (p.get(ox, oy) === null && Math.sin(ang) > -0.35) p.put(ox, oy, '#6EE7B7');
  }

  p.sparkle(31, 10, 2, '#FFFFFF', '#6EE7B7');

  const url = upscale2x(p.toCanvas());
  cachedMetalDetectorUrl = url;
  return url;
}

const fossilThumbCache = new Map<FossilId, string>();
let cachedArchaeologyBadgeUrl: string | null = null;
let cachedGiantShovelCanvas: HTMLCanvasElement | null = null;

/**
 * Crisp 56x56 Pixel HD fossil icons (upscaled 2x -> 112x112).
 */
export function getFossilThumbUrl(fossilId: FossilId): string {
  const existing = fossilThumbCache.get(fossilId);
  if (existing) return existing;

  const p = makeHdPxCanvas(56, 56);
  const cx = 28;
  const cy = 28;

  if (fossilId === 'hoa_thach_oc_xoan') {
    // 1. HÓA THẠCH ỐC XOẮN (Ammonite spiral embedded in warm sandstone slab)
    p.poly(
      [
        [10, 20],
        [19, 10],
        [36, 9],
        [46, 19],
        [47, 36],
        [37, 46],
        [19, 46],
        [9, 36],
      ],
      '#9B7D55'
    );
    p.poly(
      [
        [12, 20],
        [20, 12],
        [35, 11],
        [44, 20],
        [45, 34],
        [36, 44],
        [20, 44],
        [11, 35],
      ],
      '#CBB088'
    );
    p.poly(
      [
        [15, 20],
        [22, 14],
        [34, 13],
        [41, 20],
        [38, 30],
        [26, 33],
        [16, 28],
      ],
      '#DFC9A4'
    );
    // Subtle sandstone pitting
    for (const [sx, sy] of [
      [15, 39],
      [40, 38],
      [41, 16],
      [17, 16],
      [34, 41],
    ]) {
      p.put(sx, sy, '#A68960');
    }
    // Deep recess ring for spiral shell
    p.ellipse(cx, cy + 0.5, 12.6, 12.2, '#6B4E2E');
    // Draw golden-cream ammonite logarithmic spiral + radial rib chambers
    const turns = 2.65;
    const steps = 190;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = t * turns * Math.PI * 2 - Math.PI * 0.4;
      const r = 1.6 + Math.pow(t, 1.15) * 10.6;
      const sx = cx + Math.cos(ang) * r;
      const sy = cy + 0.5 + Math.sin(ang) * r;
      const thick = 1.0 + t * 2.5;
      p.ellipse(sx, sy, thick, thick, '#8E5B2D');
      p.ellipse(sx - 0.3, sy - 0.3, thick * 0.72, thick * 0.72, '#D8A25E');
      p.ellipse(sx - 0.5, sy - 0.5, thick * 0.36, thick * 0.36, '#FDE6B8');
      // Radial ribbed sutures
      if (i % 10 === 0 && i > 18) {
        const nx = Math.cos(ang);
        const ny = Math.sin(ang);
        p.line(
          sx - nx * thick * 0.85,
          sy - ny * thick * 0.85,
          sx + nx * thick * 0.8,
          sy + ny * thick * 0.8,
          '#5E3C1D'
        );
      }
    }
    // Center umbilicus spiral eye
    p.ellipse(cx, cy + 0.5, 1.8, 1.8, '#5E3C1D');
    p.put(cx - 0.4, cy, '#FDE6B8');
    p.autoOutline('#2E2216');
  } else if (fossilId === 'hoa_thach_la_duong_xi') {
    // 2. HÓA THẠCH LÁ DƯƠNG XỈ (Olive shale slab with crisp fern frond imprint)
    p.poly(
      [
        [14, 9],
        [33, 8],
        [45, 17],
        [46, 39],
        [35, 47],
        [16, 46],
        [9, 34],
        [10, 18],
      ],
      '#8F8B78'
    );
    p.poly(
      [
        [16, 11],
        [32, 10],
        [43, 18],
        [44, 38],
        [34, 45],
        [17, 44],
        [11, 33],
        [12, 19],
      ],
      '#BAB49E'
    );
    p.poly(
      [
        [18, 13],
        [32, 12],
        [40, 19],
        [37, 34],
        [24, 38],
        [14, 29],
      ],
      '#CFC9B5'
    );
    // Faint crack lines on shale
    p.line(13, 38, 19, 35, '#8F8B78');
    p.line(37, 15, 41, 20, '#8F8B78');
    // Curved fern central stem (rachis)
    const stemPts: Array<[number, number]> = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const sx = 18 + t * 19 + Math.sin(t * 2.2) * 2.1;
      const sy = 40 - t * 25;
      stemPts.push([sx, sy]);
      p.ellipse(sx, sy, 0.9, 0.9, '#3B4F2B');
    }
    // Paired tapering fern leaflets with lighter engraved edges
    for (let k = 1; k <= 7; k++) {
      const t = k / 8;
      const idx = Math.floor(t * (stemPts.length - 1));
      const [bx, by] = stemPts[idx];
      const len = (1 - Math.abs(t - 0.38) * 1.15) * 11.2 + 2.8;
      const drawPinna = (dir: number) => {
        const ang = dir < 0 ? -Math.PI * 0.78 + t * 0.25 : -Math.PI * 0.16 + t * 0.18;
        const ex = bx + Math.cos(ang) * len;
        const ey = by + Math.sin(ang) * len;
        // Shadow impression
        p.line(bx, by + 0.8, ex, ey + 0.8, '#8E8A73');
        // Leaf body
        for (let s = 0; s <= 10; s++) {
          const u = s / 10;
          const lx = bx + (ex - bx) * u;
          const ly = by + (ey - by) * u;
          const w = Math.sin(u * Math.PI) * (1.7 - t * 0.45) + 0.4;
          p.ellipse(lx, ly, w, w * 0.85, '#4A6338');
          p.put(lx - 0.2, ly - 0.4, '#6E8F56');
        }
        p.line(bx, by, ex, ey, '#354726');
      };
      drawPinna(-1);
      drawPinna(1);
    }
    // Tip leaflet
    const [tx, ty] = stemPts[stemPts.length - 1];
    p.ellipse(tx + 1.5, ty - 2.0, 2.2, 1.3, '#4A6338');
    p.put(tx + 1.5, ty - 2.3, '#6E8F56');
    p.autoOutline('#282C21');
  } else if (fossilId === 'hoa_thach_bo_ba_thuy') {
    // 3. HÓA THẠCH BỌ BA THÙY (Trilobite on cool slate matrix)
    p.poly(
      [
        [15, 9],
        [37, 8],
        [46, 20],
        [45, 38],
        [35, 47],
        [17, 46],
        [10, 35],
        [10, 19],
      ],
      '#4B5563'
    );
    p.poly(
      [
        [17, 11],
        [36, 10],
        [44, 21],
        [43, 37],
        [34, 45],
        [18, 44],
        [12, 34],
        [12, 20],
      ],
      '#788496'
    );
    p.poly(
      [
        [19, 13],
        [35, 12],
        [41, 21],
        [38, 35],
        [24, 39],
        [15, 29],
      ],
      '#94A3B8'
    );
    // Dark recessed outline bed
    p.ellipse(cx, cy + 0.5, 11.4, 15.2, '#334155');
    // Outer pleural lateral lobes
    p.ellipse(cx, cy + 1.2, 9.8, 13.4, '#5A554E');
    p.ellipse(cx, cy + 0.8, 8.8, 12.6, '#A8A29E');
    // Cephalon (curved horseshoe head shield at top)
    p.ellipse(cx, 19.2, 9.4, 6.2, '#44403C');
    p.ellipse(cx, 18.8, 8.6, 5.4, '#D6D3D1');
    p.ellipse(cx, 17.6, 5.8, 3.2, '#E7E5E4');
    // Head cheek spines sweeping back
    p.line(cx - 8.5, 20.5, cx - 10.6, 26.2, '#78716C');
    p.line(cx + 8.5, 20.5, cx + 10.6, 26.2, '#78716C');
    // Tiny compound eye ridges
    p.ellipse(cx - 4.4, 18.4, 1.3, 1.9, '#292524');
    p.ellipse(cx + 4.4, 18.4, 1.3, 1.9, '#292524');
    p.put(cx - 4.6, 17.8, '#F5F5F4');
    p.put(cx + 4.2, 17.8, '#F5F5F4');
    // Thoracic segments (6 ribbed bands across 3 lobes)
    for (let seg = 0; seg < 6; seg++) {
      const sy = 24.4 + seg * 2.5;
      const w = 8.4 - seg * 0.62;
      p.line(cx - w, sy + 0.5, cx + w, sy + 0.5, '#3F3A36');
      p.line(cx - w + 0.6, sy - 0.5, cx + w - 0.6, sy - 0.5, '#D6D3D1');
      // Axial central lobe bulge
      p.ellipse(cx, sy - 0.3, 3.2 - seg * 0.2, 1.2, '#E7E5E4');
      p.ellipse(cx - 0.4, sy - 0.6, 1.8 - seg * 0.1, 0.6, '#FAF8F5');
      // Side lobe grooves
      p.put(cx - 3.6 + seg * 0.2, sy, '#44403C');
      p.put(cx + 3.6 - seg * 0.2, sy, '#44403C');
    }
    // Tail fan (pygidium)
    p.ellipse(cx, 39.2, 4.6, 2.8, '#A8A29E');
    p.ellipse(cx, 38.8, 3.0, 1.9, '#E7E5E4');
    p.line(cx - 2.6, 38.8, cx - 2.2, 41.2, '#44403C');
    p.line(cx + 2.6, 38.8, cx + 2.2, 41.2, '#44403C');
    p.autoOutline('#1E293B');
  } else if (fossilId === 'hoa_thach_khung_long') {
    // 4. HÓA THẠCH XƯƠNG KHỦNG LONG (Rare! Terracotta stone + gleaming ivory T-Rex skull & jaw)
    p.poly(
      [
        [9, 17],
        [20, 9],
        [38, 10],
        [47, 20],
        [46, 39],
        [34, 47],
        [15, 45],
        [8, 33],
      ],
      '#7C4726'
    );
    p.poly(
      [
        [11, 18],
        [21, 11],
        [37, 12],
        [45, 21],
        [44, 37],
        [33, 45],
        [16, 43],
        [10, 32],
      ],
      '#B06F42'
    );
    p.poly(
      [
        [14, 19],
        [22, 13],
        [36, 14],
        [42, 22],
        [38, 33],
        [22, 37],
        [13, 28],
      ],
      '#C88759'
    );
    // Dark recessed shadow beneath skull
    p.ellipse(27, 28.5, 13.5, 10.5, '#593018');
    // Cranium & snout ivory skull silhouette
    p.poly(
      [
        [14, 21],
        [22, 14],
        [34, 14],
        [42, 19],
        [42, 26],
        [31, 29],
        [22, 28],
        [14, 28],
      ],
      '#EDE1CB'
    );
    // Top skull highlight ridge
    p.poly(
      [
        [16, 20],
        [23, 15.5],
        [33, 15.5],
        [40, 19.5],
        [33, 20],
        [22, 20.5],
      ],
      '#FFFDF7'
    );
    // Lower hinged jawbone
    p.poly(
      [
        [16, 30.5],
        [27, 32],
        [40, 31],
        [41, 35.5],
        [27, 38],
        [17, 35.5],
      ],
      '#DFCFB4'
    );
    p.line(18, 35.2, 39, 34.4, '#FFF8EB');
    // Dark fenestra eye socket, nasal opening & temporal cavity
    p.ellipse(24.5, 21.5, 3.6, 3.0, '#4A2510');
    p.ellipse(24.8, 21.1, 2.2, 1.8, '#2E1608');
    p.ellipse(17.8, 21.8, 1.9, 2.8, '#4A2510');
    p.ellipse(32.5, 21.8, 2.6, 1.8, '#4A2510');
    p.ellipse(38.2, 22.0, 1.4, 1.1, '#4A2510');
    // Crisp jagged upper & lower teeth
    for (const tx of [29, 32.5, 36, 39.2]) {
      p.poly(
        [
          [tx - 1, 26.8],
          [tx + 1, 26.5],
          [tx + 0.2, 30.4],
        ],
        '#FFFDF7'
      );
      if (tx < 39) {
        p.poly(
          [
            [tx + 0.2, 31.8],
            [tx + 2.0, 31.6],
            [tx + 1.0, 29.0],
          ],
          '#F5EFE2'
        );
      }
    }
    // Subtle bone shading lines
    p.line(16, 26.5, 24, 26.5, '#C4B193');
    p.line(21, 34, 30, 34.5, '#B5A082');
    // Small fossilized vertebra bone peeking below-left
    p.ellipse(15, 39.5, 2.8, 2.0, '#E9DEC8');
    p.autoOutline('#2E1A0E');
    // Rare golden sparkles!
    p.sparkle(44, 12, 2, '#FFFFFF', '#FDE047');
    p.sparkle(11, 13, 1, '#FFFFFF', '#FEF08A');
  } else {
    // 5. HÓA THẠCH HỔ PHÁCH CỔ (Rare! Glowing faceted prehistoric honey amber + trapped insect)
    // Outer translucent amber resin teardrop
    p.poly(
      [
        [28, 7],
        [40, 14],
        [45, 29],
        [40, 42],
        [28, 48],
        [15, 42],
        [11, 28],
        [16, 14],
      ],
      '#9A3412'
    );
    p.poly(
      [
        [28, 9],
        [38, 16],
        [43, 29],
        [38, 40],
        [28, 46],
        [17, 40],
        [13, 28],
        [18, 16],
      ],
      '#EA580C'
    );
    // Warm honey-amber faceted interior glow
    p.poly(
      [
        [27.5, 11.5],
        [36, 17.5],
        [40, 29],
        [35, 38.5],
        [27.5, 43],
        [19.5, 38],
        [15.5, 28],
        [20, 17.5],
      ],
      '#F59E0B'
    );
    // Bright golden luminous core
    p.ellipse(27, 27, 9.8, 11.6, '#FBBF24');
    p.ellipse(26.5, 25.5, 7.2, 8.8, '#FDE047');
    p.ellipse(26, 24.5, 4.6, 5.8, '#FEF9C3');
    // Subtle dark amber internal fracture veins
    p.line(18, 35, 24, 39, '#B45309');
    p.line(35, 21, 39, 31, '#C2410C');
    // Crisp trapped prehistoric mosquito/beetle silhouette frozen inside!
    p.ellipse(27.5, 27.5, 1.8, 4.2, '#451A03'); // abdomen + thorax
    p.ellipse(27.5, 22.8, 1.5, 1.5, '#291003'); // head
    // Delicate spread translucent amber wings
    p.line(26, 25.5, 20.5, 22.5, '#78350F');
    p.line(26, 26.5, 20.2, 26.0, '#78350F');
    p.line(29, 25.5, 34.5, 22.5, '#78350F');
    p.line(29, 26.5, 34.8, 26.0, '#78350F');
    // Tiny legs & antennae
    p.line(26.2, 28, 22.8, 32, '#451A03');
    p.line(28.8, 28, 32.2, 32, '#451A03');
    p.line(26.8, 21.8, 24.8, 19.6, '#451A03');
    p.line(28.2, 21.8, 30.2, 19.6, '#451A03');
    // Crisp glass specular streaks on upper-left facet
    p.line(20, 17, 25, 13, '#FFFFFF');
    p.line(17, 24, 19, 19, '#FEF9C3');
    p.put(21, 15.5, '#FFFFFF');
    p.put(18, 22, '#FFFFFF');
    p.autoOutline('#3B1406');
    // Rare warm golden sparkles!
    p.sparkle(42, 11, 2, '#FFFFFF', '#FDE047');
    p.sparkle(13, 39, 1, '#FFFFFF', '#FBBF24');
  }

  const url = upscale2x(p.toCanvas());
  fossilThumbCache.set(fossilId, url);
  return url;
}

/**
 * Gorgeous antique-gold & emerald Pixel HD Archaeology Badge ("Huy hiệu khảo cổ"), 56x56 -> 112x112.
 */
export function getArchaeologyBadgeThumbUrl(): string {
  if (cachedArchaeologyBadgeUrl) return cachedArchaeologyBadgeUrl;

  const p = makeHdPxCanvas(56, 56);
  const cx = 28;
  const cy = 26;

  // Dual royal teal/crimson ribbon tails tucked behind bottom of medallion
  p.poly(
    [
      [18, 36],
      [25, 36],
      [22, 50],
      [17, 46],
      [13, 49],
    ],
    '#0F766E'
  );
  p.line(17.5, 39, 15, 47, '#2DD4BF');
  p.poly(
    [
      [31, 36],
      [38, 36],
      [43, 49],
      [39, 46],
      [34, 50],
    ],
    '#0F766E'
  );
  p.line(38.5, 39, 41, 47, '#2DD4BF');

  // Ornate scalloped antique-gold medal rim (12 rounded lobes)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    p.ellipse(
      cx + Math.cos(a) * 14.5,
      cy + Math.sin(a) * 14.5,
      4.4,
      4.4,
      i % 2 === 0 ? '#D97706' : '#F59E0B'
    );
  }
  p.ellipse(cx, cy, 16.2, 16.2, '#92400E');
  p.ellipse(cx, cy, 15.0, 15.0, '#F59E0B');
  p.ellipse(cx - 0.5, cy - 0.6, 13.8, 13.8, '#FDE047');
  p.ellipse(cx, cy, 12.6, 12.6, '#B45309');

  // Deep emerald-teal enamel center disc
  p.ellipse(cx, cy, 11.4, 11.4, '#064E3B');
  p.ellipse(cx - 0.4, cy - 0.5, 10.6, 10.6, '#0D9488');
  p.ellipse(cx - 1.2, cy - 1.5, 8.6, 8.2, '#14B8A6');

  // Inner embossed crisp gold ring
  p.ring(cx, cy, 10.2, 10.2, 9.2, 9.2, '#FCD34D');

  // Central golden 4-point explorer compass star
  p.poly(
    [
      [cx, cy - 8.4],
      [cx + 2.3, cy - 2.3],
      [cx + 8.4, cy],
      [cx + 2.3, cy + 2.3],
      [cx, cy + 8.4],
      [cx - 2.3, cy + 2.3],
      [cx - 8.4, cy],
      [cx - 2.3, cy - 2.3],
    ],
    '#FEF08A'
  );
  // Subtle bronze facet shading on compass arms
  p.poly(
    [
      [cx, cy],
      [cx + 8.4, cy],
      [cx + 2.3, cy + 2.3],
    ],
    '#D97706'
  );
  p.poly(
    [
      [cx, cy],
      [cx, cy + 8.4],
      [cx - 2.3, cy + 2.3],
    ],
    '#D97706'
  );
  p.poly(
    [
      [cx, cy],
      [cx - 8.4, cy],
      [cx - 2.3, cy - 2.3],
    ],
    '#F59E0B'
  );
  // Diagonal secondary compass needle ticks
  p.line(cx - 4.4, cy - 4.4, cx + 4.4, cy + 4.4, '#FDE68A');
  p.line(cx + 4.4, cy - 4.4, cx - 4.4, cy + 4.4, '#FDE68A');
  // Bright center jewel
  p.ellipse(cx, cy, 2.5, 2.5, '#FFFFFF');
  p.ellipse(cx, cy, 1.5, 1.5, '#F59E0B');
  p.put(cx - 0.5, cy - 0.5, '#FFFFFF');

  // Upper-left specular gold crown dot
  p.ellipse(cx, cy - 15.2, 2.4, 2.0, '#FEF08A');
  p.put(cx - 0.5, cy - 15.6, '#FFFFFF');

  p.autoOutline('#291807');
  p.sparkle(cx + 15, cy - 13, 2, '#FFFFFF', '#FEF08A');
  p.sparkle(cx - 14, cy - 11, 1, '#FFFFFF', '#6EE7B7');

  const url = upscale2x(p.toCanvas());
  cachedArchaeologyBadgeUrl = url;
  return url;
}

/**
 * Giant tall summoned relic shovel (44 x 88 native Pixel HD canvas) for the epic desert dig animation.
 * Oriented vertically: golden D-grip at top (y=4), gleaming cyan-gold wide steel blade pointing down (y=84).
 */
export function getGiantShovelCanvas(): HTMLCanvasElement {
  if (cachedGiantShovelCanvas) return cachedGiantShovelCanvas;

  const p = makeHdPxCanvas(44, 88);
  const cx = 22;

  // 1. Ornate Golden D-Grip Handle (top)
  p.ring(cx, 9.5, 7.2, 5.8, 4.4, 3.2, '#D97706');
  p.ring(cx, 9.0, 6.8, 5.2, 4.8, 3.2, '#FDE047');
  // Top wrapped leather cross-grip bar
  p.poly(
    [
      [cx - 6.8, 4.5],
      [cx + 6.8, 4.5],
      [cx + 6.8, 8.2],
      [cx - 6.8, 8.2],
    ],
    '#78350F'
  );
  p.line(cx - 6, 5.4, cx + 6, 5.4, '#B45309');
  p.line(cx - 5, 4.9, cx + 5, 4.9, '#FDE68A');

  // 2. Sturdy Reinforced Mahogany & Bronze Shaft
  for (let y = 14; y <= 51; y++) {
    p.put(cx - 2.2, y, '#451A03');
    p.put(cx - 1.2, y, '#92400E');
    p.put(cx - 0.2, y, '#B45309');
    p.put(cx + 0.8, y, '#D97706');
    p.put(cx + 1.8, y, '#78350F');
  }
  // Golden decorative binding bands along shaft
  for (const bandY of [20, 34, 46]) {
    p.poly(
      [
        [cx - 3, bandY],
        [cx + 3, bandY],
        [cx + 3, bandY + 2.4],
        [cx - 3, bandY + 2.4],
      ],
      '#F59E0B'
    );
    p.line(cx - 2.5, bandY + 0.5, cx + 2.5, bandY + 0.5, '#FEF08A');
  }

  // 3. Riveted Brass Collar Socket + Shoulder Step
  p.poly(
    [
      [cx - 5.2, 49],
      [cx + 5.2, 49],
      [cx + 6.2, 54],
      [cx - 6.2, 54],
    ],
    '#B45309'
  );
  p.line(cx - 4.5, 50.2, cx + 4.5, 50.2, '#FEF08A');
  // Wide foot-rest shoulder bar
  p.poly(
    [
      [cx - 12.2, 53],
      [cx + 12.2, 53],
      [cx + 13.0, 56.2],
      [cx - 13.0, 56.2],
    ],
    '#D97706'
  );
  p.line(cx - 11.2, 53.6, cx + 11.2, 53.6, '#FEF08A');

  // 4. Giant Gleaming Curved Steel & Golden-Edged Blade (pointing straight down!)
  p.poly(
    [
      [cx - 12.6, 56],
      [cx + 12.6, 56],
      [cx + 11.6, 70],
      [cx + 6.0, 79],
      [cx, 84.5],
      [cx - 6.0, 79],
      [cx - 11.6, 70],
    ],
    '#64748B'
  );
  // Bright brushed-steel left face
  p.poly(
    [
      [cx - 10.8, 56.8],
      [cx + 0.5, 56.8],
      [cx + 0.5, 81.8],
      [cx - 4.8, 77.5],
      [cx - 9.8, 69.5],
    ],
    '#CBD5E1'
  );
  // Crisp sky-white specular edge highlight
  p.poly(
    [
      [cx - 9.8, 58],
      [cx - 4.2, 58],
      [cx - 4.8, 74.5],
      [cx - 8.6, 68.5],
    ],
    '#F1F5F9'
  );
  // Right shaded metallic bevel
  p.poly(
    [
      [cx + 0.5, 56.8],
      [cx + 10.8, 56.8],
      [cx + 9.8, 69.5],
      [cx + 4.8, 77.5],
      [cx + 0.5, 81.8],
    ],
    '#94A3B8'
  );
  // Sharp gleaming golden beveled cutting rim
  p.line(cx - 11.4, 70, cx, 84, '#FEF08A');
  p.line(cx + 11.4, 70, cx, 84, '#F59E0B');
  p.line(cx - 11.2, 70.6, cx - 5.2, 78.8, '#FFFFFF');
  // Central reinforced golden spine ridge + glowing rune diamond
  p.line(cx, 56, cx, 82, '#F59E0B');
  p.line(cx - 0.6, 56, cx - 0.6, 76, '#FEF08A');
  p.poly(
    [
      [cx, 62],
      [cx + 3.2, 66.5],
      [cx, 71],
      [cx - 3.2, 66.5],
    ],
    '#0EA5E9'
  );
  p.poly(
    [
      [cx, 63.5],
      [cx + 1.8, 66.5],
      [cx, 69.5],
      [cx - 1.8, 66.5],
    ],
    '#E0F2FE'
  );
  p.put(cx, 66.5, '#FFFFFF');

  // Auto-outline crisp dark charcoal for ultra-readable pixel impact
  p.autoOutline('#0F172A');

  // Magic aura sparkles along blade
  p.sparkle(cx - 12, 74, 1, '#FFFFFF', '#FEF08A');
  p.sparkle(cx + 12, 64, 1, '#FFFFFF', '#67E8F9');

  cachedGiantShovelCanvas = p.toCanvas();
  return cachedGiantShovelCanvas;
}
