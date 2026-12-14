import { FISH_BY_ID, FishId } from '../data/fishingCatalog';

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
