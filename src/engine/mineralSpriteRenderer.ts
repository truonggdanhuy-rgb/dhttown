import { JewelryId, OreId } from '../data/miningCatalog';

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
    this.ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(w),
      Math.round(h)
    );
  }
  px(x: number, y: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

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

  const c = createCanvas(24, 24);
  const g = new PixelBuilder(c);

  const palettes: Record<
    OreId,
    { dark: string; mid: string; light: string; hi: string }
  > = {
    manh_dong: {
      dark: '#9A3412',
      mid: '#EA580C',
      light: '#FB923C',
      hi: '#FED7AA',
    },
    manh_vang: {
      dark: '#A16207',
      mid: '#EAB308',
      light: '#FDE047',
      hi: '#FEF9C3',
    },
    manh_thach_anh: {
      dark: '#6B21A8',
      mid: '#A855F7',
      light: '#D8B4FE',
      hi: '#FAF5FF',
    },
    manh_kim_cuong: {
      dark: '#0369A1',
      mid: '#38BDF8',
      light: '#BAE6FD',
      hi: '#FFFFFF',
    },
  };
  const p = palettes[oreId];

  // Crisp faceted crystal/ore shard silhouette
  g.rect(9, 3, 6, 18, OUTLINE);
  g.rect(7, 6, 10, 13, OUTLINE);
  g.rect(5, 10, 14, 7, OUTLINE);

  g.rect(10, 4, 4, 16, p.mid);
  g.rect(8, 7, 8, 11, p.mid);
  g.rect(6, 11, 12, 5, p.mid);

  // Shading & bright crystal facets
  g.rect(12, 5, 2, 14, p.dark);
  g.rect(14, 9, 2, 8, p.dark);
  g.rect(9, 5, 3, 12, p.light);
  g.rect(7, 11, 3, 4, p.light);
  g.rect(10, 5, 1, 5, p.hi);
  g.px(8, 11, p.hi);
  // Floating glint
  g.px(17, 5, p.hi);
  g.px(5, 7, p.hi);

  const url = upscale3x(c);
  oreThumbCache.set(oreId, url);
  return url;
}

export function getJewelryThumbUrl(jewelryId: JewelryId): string {
  const existing = jewelryThumbCache.get(jewelryId);
  if (existing) return existing;

  const c = createCanvas(26, 26);
  const g = new PixelBuilder(c);

  switch (jewelryId) {
    case 'nhan_dong_co': {
      // Rustic engraved copper ring
      g.rect(7, 8, 12, 12, OUTLINE);
      g.rect(9, 10, 8, 8, '#FAF1E2');
      g.rect(8, 9, 10, 10, '#D97736');
      g.rect(10, 11, 6, 6, OUTLINE);
      g.rect(11, 12, 4, 4, '#FAF1E2');
      g.rect(9, 7, 8, 4, OUTLINE);
      g.rect(10, 8, 6, 2, '#FB923C');
      g.rect(11, 8, 4, 1, '#FED7AA');
      break;
    }
    case 'vong_tay_dong': {
      // Engraved copper bangle
      g.rect(5, 7, 16, 12, OUTLINE);
      g.rect(6, 8, 14, 10, '#C2410C');
      g.rect(8, 10, 10, 6, OUTLINE);
      g.rect(9, 11, 8, 4, '#FAF1E2');
      g.rect(7, 8, 12, 2, '#FB923C');
      g.px(9, 9, '#FED7AA');
      g.px(13, 9, '#FED7AA');
      g.px(17, 9, '#FED7AA');
      break;
    }
    case 'day_chuyen_vang_la': {
      // Gold chain + golden leaf pendant
      g.rect(7, 4, 12, 2, OUTLINE);
      g.rect(6, 6, 2, 5, OUTLINE);
      g.rect(18, 6, 2, 5, OUTLINE);
      g.rect(8, 11, 10, 2, OUTLINE);
      g.rect(8, 5, 10, 1, '#FACC15');
      g.rect(7, 6, 1, 5, '#EAB308');
      g.rect(18, 6, 1, 5, '#EAB308');
      g.rect(9, 11, 8, 1, '#FDE047');
      // Leaf pendant
      g.rect(10, 13, 6, 9, OUTLINE);
      g.rect(11, 14, 4, 7, '#FACC15');
      g.rect(12, 15, 2, 5, '#FEF08A');
      g.px(12, 21, '#CA8A04');
      break;
    }
    case 'vang_phi_long': {
      // Golden Flying Dragon Medallion ("Vàng Phi Long")
      g.rect(5, 5, 16, 16, OUTLINE);
      g.rect(6, 6, 14, 14, '#CA8A04');
      g.rect(7, 7, 12, 12, '#FACC15');
      g.rect(8, 8, 10, 10, '#FEF08A');
      // S-curve stylized golden dragon inside medallion
      g.rect(10, 9, 6, 2, '#B45309');
      g.rect(9, 11, 3, 2, '#B45309');
      g.rect(10, 13, 6, 2, '#B45309');
      g.rect(14, 15, 3, 2, '#B45309');
      g.rect(9, 16, 6, 2, '#92400E');
      // Ruby dragon pearl + sparkle
      g.rect(15, 10, 2, 2, '#EF4444');
      g.px(6, 6, '#FFFFFF');
      g.px(19, 6, '#FFFFFF');
      break;
    }
    case 'hoa_tai_thach_anh': {
      // Pair of purple amethyst drop earrings
      for (const ox of [7, 15]) {
        g.rect(ox, 5, 4, 3, OUTLINE);
        g.rect(ox + 1, 6, 2, 1, '#FACC15');
        g.rect(ox - 1, 8, 6, 11, OUTLINE);
        g.rect(ox, 9, 4, 9, '#A855F7');
        g.rect(ox + 1, 10, 2, 6, '#E9D5FF');
        g.px(ox + 1, 10, '#FFFFFF');
      }
      break;
    }
    case 'tram_thach_anh': {
      // Royal quartz hairpin ("Trâm Cài Thạch Anh")
      for (let i = 0; i < 14; i++) {
        g.rect(5 + i, 19 - i, 3, 3, OUTLINE);
      }
      for (let i = 0; i < 14; i++) {
        g.rect(6 + i, 20 - i, 1, 1, '#FACC15');
      }
      // Ornate purple crystal head
      g.rect(14, 4, 8, 8, OUTLINE);
      g.rect(15, 5, 6, 6, '#9333EA');
      g.rect(16, 6, 4, 4, '#D8B4FE');
      g.px(17, 6, '#FFFFFF');
      // Dangling gold tassel
      g.rect(20, 12, 2, 5, '#EAB308');
      g.px(20, 17, '#FDE047');
      break;
    }
    case 'nhan_kim_cuong_victoria': {
      // Victoria Diamond Ring (crown-cut icy cyan diamond on platinum-gold band)
      // Band
      g.rect(6, 12, 14, 10, OUTLINE);
      g.rect(7, 13, 12, 8, '#EAB308');
      g.rect(8, 14, 10, 6, '#FEF08A');
      g.rect(9, 15, 8, 5, OUTLINE);
      g.rect(10, 16, 6, 4, '#FAF1E2');
      // Crown-cut giant Diamond
      g.rect(8, 4, 10, 9, OUTLINE);
      g.rect(7, 6, 12, 5, OUTLINE);
      g.rect(9, 5, 8, 7, '#38BDF8');
      g.rect(8, 7, 10, 3, '#7DD3FC');
      g.rect(10, 6, 6, 4, '#E0F2FE');
      g.rect(11, 6, 3, 2, '#FFFFFF');
      // Sparkle glints
      g.px(5, 4, '#FFFFFF');
      g.px(20, 4, '#BAE6FD');
      g.px(21, 9, '#FFFFFF');
      break;
    }
  }

  const url = upscale3x(c);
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


