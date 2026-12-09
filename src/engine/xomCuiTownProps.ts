import { FORGE_STALL, POT_SHOP_STALL, VillageShopSpec, XOM_CUI_SHOPS } from './xomCuiWorld';

type RGB = readonly [number, number, number];

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hash2d(x: number, y: number): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

class PixelGrid {
  w: number;
  h: number;
  imgData: ImageData;
  data: Uint8ClampedArray;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.imgData = new ImageData(w, h);
    this.data = this.imgData.data;
  }

  px(x: number, y: number, rgb: RGB, alpha = 255) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const i = (iy * this.w + ix) * 4;
    if (alpha === 255) {
      this.data[i] = rgb[0];
      this.data[i + 1] = rgb[1];
      this.data[i + 2] = rgb[2];
      this.data[i + 3] = 255;
    } else if (alpha > 0) {
      const a = alpha / 255;
      const inv = 1 - a;
      this.data[i] = Math.round(this.data[i] * inv + rgb[0] * a);
      this.data[i + 1] = Math.round(this.data[i + 1] * inv + rgb[1] * a);
      this.data[i + 2] = Math.round(this.data[i + 2] * inv + rgb[2] * a);
      this.data[i + 3] = Math.min(255, this.data[i + 3] + alpha);
    }
  }

  rect(x: number, y: number, w: number, h: number, rgb: RGB, alpha = 255) {
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.px(px, py, rgb, alpha);
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, rgb: RGB, alpha = 255) {
    if (rx <= 0 || ry <= 0) return;
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    for (let py = y0; py <= y1; py++) {
      const dy = (py - cy) / ry;
      for (let px = x0; px <= x1; px++) {
        const dx = (px - cx) / rx;
        if (dx * dx + dy * dy <= 1) {
          this.px(px, py, rgb, alpha);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, rgb: RGB, thickness = 1) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const r = Math.max(0, (thickness - 1) * 0.5);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (r <= 0.4) {
        this.px(px, py, rgb);
      } else {
        this.ellipse(px, py, r, r, rgb);
      }
    }
  }

  toCanvas(): HTMLCanvasElement {
    const c = createCanvas(this.w, this.h);
    const ctx = c.getContext('2d')!;
    ctx.putImageData(this.imgData, 0, 0);
    return c;
  }

  toScaledCanvas(scale = 2): HTMLCanvasElement {
    const native = this.toCanvas();
    const out = createCanvas(this.w * scale, this.h * scale);
    const ctx = out.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(native, 0, 0, out.width, out.height);
    return out;
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shadeRgb(rgb: RGB, d: number): [number, number, number] {
  return [
    Math.max(0, Math.min(255, rgb[0] + d)),
    Math.max(0, Math.min(255, rgb[1] + d)),
    Math.max(0, Math.min(255, rgb[2] + d)),
  ];
}

function toCss(c: RGB): string {
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawOutlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#472B1C'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

function drawPillCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  outline = '#3F281A'
) {
  ctx.fillStyle = outline;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Clean rustic Vietnamese signboard placed ONLY on its dedicated fascia beam
 * (never overlapping roof tiles or window panes).
 */
function drawWoodenFasciaSign(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  w: number,
  h: number,
  text: string,
  bgHex: string,
  borderHex: string,
  textHex: string,
  fontPx = 11
) {
  const x = Math.round(cx - w / 2);
  drawOutlineRect(ctx, x, y, w, h, bgHex, borderHex);
  ctx.fillStyle = 'rgba(255,250,235,0.22)';
  ctx.fillRect(x + 2, y + 2, w - 4, 1);
  // Subtle brass corner rivets
  ctx.fillStyle = '#D9B166';
  ctx.fillRect(x + 3, y + 3, 2, 2);
  ctx.fillRect(x + w - 5, y + 3, 2, 2);
  ctx.fillRect(x + 3, y + h - 5, 2, 2);
  ctx.fillRect(x + w - 5, y + h - 5, 2, 2);

  ctx.save();
  ctx.font = `bold ${fontPx}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(30,15,8,0.52)';
  ctx.fillText(text, cx + 1, y + h / 2 + 1);
  ctx.fillStyle = textHex;
  ctx.fillText(text, cx, y + h / 2);
  ctx.restore();
}

/**
 * Cohesive Vietnamese countryside pitched tile roof matching the 5 village houses,
 * with smooth stepped silhouette, warm clay ribs, lime ridge, and upturned corner finials.
 */
function drawCountrysideTileRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  roofHex: string,
  outlineHex = '#4A241A',
  withFinials = true
) {
  const base = hexToRgb(roofHex);
  const dark = shadeRgb(base, -32);
  const midDark = shadeRgb(base, -15);
  const hi = shadeRgb(base, 22);

  const rowH = 7;
  const rows = Math.max(2, Math.ceil(h / rowH));
  // Subtle dark soffit/rafter backing right behind eaves so roof NEVER separates from wall/fascia
  ctx.fillStyle = outlineHex;
  ctx.fillRect(x + 4, y + 6, w - 8, rows * rowH - 2);

  for (let r = 0; r < rows; r++) {
    const ry = y + r * rowH;
    const inset = Math.max(0, Math.round(((rows - 1 - r) / rows) * 18));
    const rw = w - inset * 2;
    const rx = x + inset;

    ctx.fillStyle = outlineHex;
    ctx.fillRect(rx - 1, ry, rw + 2, rowH + 1);
    ctx.fillStyle = toCss(base);
    ctx.fillRect(rx, ry, rw, rowH);
    ctx.fillStyle = toCss(hi);
    ctx.fillRect(rx, ry + 1, rw, 1);
    ctx.fillStyle = toCss(dark);
    ctx.fillRect(rx, ry + rowH - 1, rw, 1);

    for (let tx = rx + 6; tx < rx + rw - 4; tx += 8) {
      ctx.fillStyle = toCss(midDark);
      ctx.fillRect(tx, ry, 2, rowH);
      ctx.fillStyle = toCss(hi);
      ctx.fillRect(tx + 2, ry + 1, 2, rowH - 2);
    }
  }

  // Lime ridge bar & corner finials
  const topInset = Math.max(0, Math.round(((rows - 1) / rows) * 18));
  const ridgeW = w - topInset * 2 + 6;
  const ridgeX = x + topInset - 3;
  ctx.fillStyle = outlineHex;
  ctx.fillRect(ridgeX, y - 5, ridgeW, 7);
  ctx.fillStyle = '#F4EDE0';
  ctx.fillRect(ridgeX + 1, y - 4, ridgeW - 2, 5);
  ctx.fillStyle = '#D8CEBC';
  ctx.fillRect(ridgeX + 1, y - 1, ridgeW - 2, 2);

  if (withFinials) {
    ctx.fillStyle = outlineHex;
    ctx.fillRect(ridgeX - 3, y - 8, 6, 7);
    ctx.fillRect(ridgeX + ridgeW - 3, y - 8, 6, 7);
    ctx.fillStyle = '#F4EDE0';
    ctx.fillRect(ridgeX - 2, y - 7, 4, 4);
    ctx.fillRect(ridgeX + ridgeW - 2, y - 7, 4, 4);

    // Subtle upturned eave tips
    const botY = y + rows * rowH - 5;
    ctx.fillStyle = outlineHex;
    ctx.fillRect(x - 4, botY - 2, 7, 6);
    ctx.fillRect(x + w - 3, botY - 2, 7, 6);
    ctx.fillStyle = '#EFE6D2';
    ctx.fillRect(x - 3, botY - 1, 5, 4);
    ctx.fillRect(x + w - 2, botY - 1, 5, 4);
  }
}

/**
 * Rustic golden nipa palm thatch roof ("Mái lá dừa nước") with organic layered fronds.
 */
function drawThatchRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const rowH = 7;
  const rows = Math.max(2, Math.floor(h / rowH));
  for (let r = 0; r < rows; r++) {
    const ry = y + r * rowH;
    const inset = Math.max(0, Math.round(((rows - 1 - r) / rows) * 16));
    const rw = w - inset * 2;
    const rx = x + inset;

    ctx.fillStyle = '#5B3E1C';
    ctx.fillRect(rx - 1, ry, rw + 2, rowH + 1);
    ctx.fillStyle = r % 2 === 0 ? '#C79F56' : '#BC934B';
    ctx.fillRect(rx, ry, rw, rowH);
    ctx.fillStyle = '#DFBA72';
    ctx.fillRect(rx, ry + 1, rw, 2);
    // Straw ribs
    for (let sx = rx + 3; sx < rx + rw - 3; sx += 5) {
      ctx.fillStyle = sx % 10 === 0 ? '#8E682B' : '#A97E3B';
      ctx.fillRect(sx, ry + 2, 2, rowH - 2);
    }
    // Ragged thatch tips on lowest eave row
    if (r === rows - 1) {
      for (let sx = rx + 2; sx < rx + rw - 4; sx += 6) {
        ctx.fillStyle = '#8E682B';
        ctx.fillRect(sx, ry + rowH, 3, 3);
      }
    }
  }
  // Bamboo ridge beam
  const topInset = Math.max(0, Math.round(((rows - 1) / rows) * 16));
  const ridgeW = w - topInset * 2 + 8;
  const ridgeX = x + topInset - 4;
  drawOutlineRect(ctx, ridgeX, y - 4, ridgeW, 6, '#D9B670', '#5B3E1C');
}

function drawClothAwning(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colA: string,
  colB: string,
  outline = '#472B1C'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  const stripeW = 11;
  const count = Math.max(2, Math.floor((w - 4) / stripeW));
  const innerX = Math.round(x + (w - count * stripeW) / 2);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 === 0 ? colA : colB;
    ctx.fillRect(innerX + i * stripeW, y + 1, stripeW, h - 4);
    ctx.fillRect(innerX + i * stripeW + 1, y + h - 3, stripeW - 2, 2);
  }
  ctx.fillStyle = 'rgba(40, 20, 10, 0.16)';
  ctx.fillRect(x + 2, y + h - 4, w - 4, 2);
}

function drawWoodenPorchColumns(
  ctx: CanvasRenderingContext2D,
  xs: number[],
  topY: number,
  botY: number,
  trimHex = '#7A482B'
) {
  const h = botY - topY;
  for (const cx of xs) {
    drawOutlineRect(ctx, cx, topY, 7, h, trimHex, '#3A2112');
    ctx.fillStyle = '#A86B43';
    ctx.fillRect(cx + 1, topY + 1, 2, h - 2);
    // Stone plinth foot ("chân tảng")
    drawOutlineRect(ctx, cx - 1, botY - 4, 9, 5, '#C4BEB0', '#5A5245');
  }
}

function drawTerracottaPlanterBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  flowerCols: [string, string]
) {
  // Planter box
  drawOutlineRect(ctx, x, y + 7, w, 10, '#C56B45', '#4D2818');
  ctx.fillStyle = '#DF8B65';
  ctx.fillRect(x + 2, y + 8, w - 4, 2);
  // Soft foliage
  ctx.fillStyle = '#3C7A36';
  ctx.fillRect(x + 2, y + 2, w - 4, 6);
  ctx.fillStyle = '#68AE54';
  ctx.fillRect(x + 4, y + 2, w - 8, 4);
  for (let fx = x + 5; fx < x + w - 6; fx += 9) {
    ctx.fillStyle = fx % 2 === 0 ? flowerCols[0] : flowerCols[1];
    ctx.fillRect(fx, y, 4, 3);
    ctx.fillStyle = '#F7E28B';
    ctx.fillRect(fx + 1, y + 1, 2, 1);
  }
}

function drawSoftPaperLantern(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  bodyCol = '#D96A3B',
  glowCol = '#FCE8A6'
) {
  ctx.fillStyle = '#472B1C';
  ctx.fillRect(cx - 1, y, 2, 4);
  drawOutlineRect(ctx, cx - 4, y + 4, 9, 11, bodyCol, '#4E2012');
  ctx.fillStyle = glowCol;
  ctx.fillRect(cx - 2, y + 6, 5, 7);
  ctx.fillStyle = '#B47932';
  ctx.fillRect(cx - 3, y + 3, 7, 2);
  ctx.fillRect(cx - 3, y + 14, 7, 2);
  ctx.fillRect(cx, y + 16, 1, 3);
}

/**
 * Helper to draw a delicate rounded ceramic/clay pot sprite at (cx, bottomY)
 */
function drawMiniCraftedPot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  botY: number,
  w: number,
  h: number,
  bodyHex: string,
  rimHex: string,
  outlineHex: string,
  accent?: 'cat' | 'lotus' | 'dragon' | 'sprout'
) {
  const x = Math.round(cx - w / 2);
  const y = botY - h;
  // Tapered curved body (narrower bottom)
  ctx.fillStyle = outlineHex;
  ctx.fillRect(x, y + 2, w, h - 5);
  ctx.fillRect(x + 2, y + h - 4, w - 4, 4);
  ctx.fillStyle = bodyHex;
  ctx.fillRect(x + 1, y + 3, w - 2, h - 6);
  ctx.fillRect(x + 3, y + h - 4, w - 6, 3);
  // Rim
  drawOutlineRect(ctx, x - 1, y, w + 2, 4, rimHex, outlineHex);
  // Subtle highlight
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(x + 2, y + 4, 2, h - 8);

  if (accent === 'sprout') {
    ctx.fillStyle = '#3B7D34';
    ctx.fillRect(cx - 1, y - 5, 2, 5);
    ctx.fillStyle = '#73C25E';
    ctx.fillRect(cx - 4, y - 6, 3, 3);
    ctx.fillRect(cx + 1, y - 7, 3, 3);
  } else if (accent === 'cat') {
    // Little cat ears & whiskers
    drawOutlineRect(ctx, x + 1, y - 4, 4, 4, '#F4ECE2', '#7E3535');
    drawOutlineRect(ctx, x + w - 5, y - 4, 4, 4, '#F4ECE2', '#7E3535');
    ctx.fillStyle = '#D96B6B';
    ctx.fillRect(x + 2, y - 3, 2, 2);
    ctx.fillRect(x + w - 4, y - 3, 2, 2);
    ctx.fillStyle = '#D9A648';
    ctx.fillRect(cx - 2, y + 6, 4, 3);
  } else if (accent === 'lotus') {
    ctx.fillStyle = '#E88BA8';
    ctx.fillRect(cx - 4, y + 5, 8, 5);
    ctx.fillStyle = '#F7C6D6';
    ctx.fillRect(cx - 2, y + 4, 4, 4);
  } else if (accent === 'dragon') {
    ctx.fillStyle = '#EAB854';
    ctx.fillRect(x + 2, y + 6, w - 4, 2);
    ctx.fillRect(x + 4, y + 9, w - 8, 2);
  }
}

// =========================================================================
// 1. TIỆM CHẬU QUÊ — Rustic Ceramic & Bonsai Pot Pavilion (248 x 176)
// =========================================================================

export function buildGorgeousPotShopPavilion(): HTMLCanvasElement {
  const w = POT_SHOP_STALL.w; // 248
  const h = POT_SHOP_STALL.h; // 176
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft ground shadow & sandstone threshold
  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(10, h - 9, w - 20, 9);
  drawOutlineRect(ctx, 14, h - 18, w - 28, 12, '#DFD5C2', '#5A4A38');
  ctx.fillStyle = '#EFE7D6';
  ctx.fillRect(16, h - 16, w - 32, 3);

  // Back plaster wall & warm woven bamboo lattice upper panel (y = 85..160)
  drawOutlineRect(ctx, 26, 84, w - 52, h - 102, '#F4E8CD', '#4A2B1D');
  ctx.fillStyle = '#E5D3AE';
  ctx.fillRect(32, 86, w - 64, 34);
  for (let lx = 36; lx < w - 36; lx += 8) {
    ctx.fillStyle = '#C9AF7A';
    ctx.fillRect(lx, 86, 1, 34);
  }

  // Upper wooden display shelf cleanly BELOW awning (shelf at y=106, pots y=93..106)
  drawOutlineRect(ctx, 38, 106, w - 76, 5, '#8F5732', '#3B2010');
  const shelfSpecs: Array<[number, string, string]> = [
    [54, '#C9693E', '#DF855C'],
    [88, '#6699A6', '#98C4CF'],
    [124, '#C89B4D', '#E4BE72'],
    [160, '#789E68', '#9FC48E'],
    [194, '#B55B4A', '#D67C6B'],
  ];
  for (const [sx, bCol, rCol] of shelfSpecs) {
    drawMiniCraftedPot(ctx, sx, 106, 12, 11, bCol, rCol, '#3B2010', 'sprout');
  }

  // Porch pillars (y = 84..160)
  drawWoodenPorchColumns(ctx, [22, w - 29], 84, h - 16, '#7A482B');

  // Front wooden counter & lower shelf (y = 124..160)
  drawOutlineRect(ctx, 36, 124, w - 72, 36, '#A96F42', '#3B2010');
  ctx.fillStyle = '#CE9562';
  ctx.fillRect(38, 125, w - 76, 4);
  ctx.fillStyle = '#7E4D28';
  ctx.fillRect(38, 141, w - 76, 2);

  // 5 Showcase Hero Pots neatly spaced on counter (sitting at y=124)
  drawMiniCraftedPot(ctx, 56, 124, 18, 15, '#C9653B', '#E2845A', '#472112'); // Đất nung
  drawMiniCraftedPot(ctx, 90, 124, 18, 16, '#E8EEF2', '#648CA8', '#2A4359', 'sprout'); // Lam ngọc
  drawMiniCraftedPot(ctx, 124, 124, 20, 16, '#F5ECE2', '#E2C5AE', '#6E3636', 'cat'); // Mèo may mắn
  drawMiniCraftedPot(ctx, 158, 124, 20, 16, '#6DA9B5', '#D9AE59', '#254C56', 'lotus'); // Liên hoa
  drawMiniCraftedPot(ctx, 192, 124, 20, 17, '#B54035', '#D9A748', '#4A1812', 'dragon'); // Xích long

  // Foreground countryside side accents (spaced cleanly outside counter!)
  // Left potted palm on stone corner
  drawMiniCraftedPot(ctx, 18, h - 16, 16, 14, '#B9643C', '#D8835B', '#472112');
  ctx.fillStyle = '#3C7D34';
  ctx.fillRect(12, h - 42, 12, 12);
  ctx.fillStyle = '#68B458';
  ctx.fillRect(10, h - 46, 16, 8);
  // Right soil sack + vintage copper watering can
  drawOutlineRect(ctx, w - 30, h - 29, 14, 13, '#C7A977', '#5A4326');
  ctx.fillStyle = '#8F5732';
  ctx.fillRect(w - 26, h - 25, 6, 2);
  drawOutlineRect(ctx, w - 42, h - 25, 10, 8, '#B87644', '#4A2B16');
  ctx.fillStyle = '#B87644';
  ctx.fillRect(w - 46, h - 24, 4, 2);

  // Two-tier rustic terracotta tiled roof (y = 14..58) — NO sign overlapping roof!
  drawCountrysideTileRoof(ctx, 12, 28, w - 24, 34, '#C65A42');
  drawCountrysideTileRoof(ctx, 44, 10, w - 88, 22, '#CF654C');

  // Dedicated Fascia Beam (y = 58..76) with clean signboard
  drawOutlineRect(ctx, 16, 58, w - 32, 18, '#6B3D24', '#381B0E');
  drawWoodenFasciaSign(ctx, w / 2, 57, 114, 19, 'TIỆM CHẬU', '#6E3824', '#38180C', '#FFF0C2', 11);

  // Striped linen-terracotta valance awning cleanly below fascia (y = 76..86)
  drawClothAwning(ctx, 14, 75, w - 28, 11, '#C95E42', '#F8EED6', '#4A2418');

  // Hanging corner paper lanterns & trailing soft jasmine vines
  drawSoftPaperLantern(ctx, 29, 85);
  drawSoftPaperLantern(ctx, w - 29, 85);
  ctx.fillStyle = '#4B823E';
  ctx.fillRect(14, 78, 7, 18);
  ctx.fillRect(w - 21, 78, 7, 18);
  ctx.fillStyle = '#F7E9B4';
  ctx.fillRect(16, 84, 3, 3);
  ctx.fillRect(w - 19, 88, 3, 3);

  return c;
}

// =========================================================================
// 1B. LÒ RÈN XÓM CỦI — Expanded Pixel HD Village Blacksmith Forge (296 x 176)
// =========================================================================

export function buildForgeStallProp(): HTMLCanvasElement {
  const w = FORGE_STALL.w; // 296
  const h = FORGE_STALL.h; // 176
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ground shadow & wide flagstone smithy floor apron
  ctx.fillStyle = 'rgba(26, 48, 20, 0.25)';
  ctx.fillRect(8, h - 10, w - 16, 10);
  drawOutlineRect(ctx, 12, h - 20, w - 24, 14, '#A8A29E', '#44403C');
  ctx.fillStyle = '#D6D3D1';
  ctx.fillRect(14, h - 18, w - 28, 3);
  for (let sx = 28; sx < w - 30; sx += 26) {
    ctx.fillStyle = '#78716C';
    ctx.fillRect(sx, h - 17, 2, 9);
  }

  // Workshop timber back wall & open smithy bay (x = 74..274, y = 72..158)
  drawOutlineRect(ctx, 74, 72, 200, 86, '#DBC7A6', '#3B2010');
  // Timber plank wainscot & vertical framing
  ctx.fillStyle = '#8C5835';
  ctx.fillRect(76, 124, 196, 32);
  ctx.fillStyle = '#6B3D24';
  ctx.fillRect(76, 122, 196, 3);
  for (let px = 96; px < 268; px += 22) {
    ctx.fillStyle = '#754629';
    ctx.fillRect(px, 125, 1, 30);
  }

  // Tall mossy stone-brick chimney on left side (x = 22..76, y = 4..158)
  drawOutlineRect(ctx, 24, 4, 48, 154, '#78716C', '#292524');
  for (let by = 12; by < 154; by += 10) {
    ctx.fillStyle = '#57534E';
    ctx.fillRect(25, by, 46, 2);
    const shift = ((by / 10) % 2) * 12;
    ctx.fillRect(34 + shift, by - 8, 2, 8);
    ctx.fillRect(54 - shift, by - 8, 2, 8);
  }
  ctx.fillStyle = '#6FA258';
  ctx.fillRect(26, 28, 8, 4);
  ctx.fillRect(58, 56, 7, 3);
  drawOutlineRect(ctx, 20, 2, 56, 9, '#A8A29E', '#292524');

  // Dedicated Fascia Beam & "LÒ RÈN" Signboard (y = 58..78) seated seamlessly beneath overhanging slate roof
  drawOutlineRect(ctx, 18, 56, w - 36, 21, '#442616', '#29150A');

  // Two-tier dark charcoal-slate smithy tile roof (y = 20..62) overlapping fascia top cleanly
  drawCountrysideTileRoof(ctx, 14, 21, w - 28, 38, '#4B505B', '#1F232B', false);
  drawCountrysideTileRoof(ctx, 84, 10, w - 110, 15, '#5B6270', '#1F232B', false);

  // Re-draw upper chimney shaft cleanly in front of roof eaves
  drawOutlineRect(ctx, 24, 4, 48, 54, '#78716C', '#292524');
  for (let by = 12; by < 54; by += 10) {
    ctx.fillStyle = '#57534E';
    ctx.fillRect(25, by, 46, 2);
    const shift = ((by / 10) % 2) * 12;
    ctx.fillRect(34 + shift, by - 8, 2, 8);
  }
  drawOutlineRect(ctx, 20, 2, 56, 9, '#A8A29E', '#292524');
  // Lucky iron horseshoe plaque mounted on chimney front
  drawOutlineRect(ctx, 41, 34, 14, 13, '#3F3F46', '#18181B');
  ctx.fillStyle = '#D4D4D8';
  ctx.fillRect(43, 36, 3, 9);
  ctx.fillRect(50, 36, 3, 9);
  ctx.fillRect(45, 43, 6, 3);

  drawWoodenFasciaSign(
    ctx,
    w / 2 + 16,
    57,
    126,
    20,
    'LÒ RÈN',
    '#7C2D12',
    '#29150A',
    '#FEF08A',
    12
  );

  // Heavy Timber Porch Pillars with stone plinths
  drawWoodenPorchColumns(ctx, [76, 182, w - 28], 76, h - 18, '#6B3D24');

  // Stone Brick Hearth Arch + Glowing Coal Bed (x = 22..82, y = 94..158)
  drawOutlineRect(ctx, 22, 94, 58, 64, '#57534E', '#292524');
  // Arched stone mantle
  drawOutlineRect(ctx, 19, 90, 64, 7, '#A8A29E', '#292524');
  drawOutlineRect(ctx, 30, 105, 42, 36, '#1C1917', '#0C0A09');
  // Glowing charcoal embers
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(33, 130, 36, 9);
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(36, 128, 30, 8);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(40, 131, 22, 4);

  // Blacksmith Leather & Wood Bellows ("Bễ thổi gió") piped into hearth (x = 80..108, y = 118..148)
  ctx.fillStyle = '#334155';
  ctx.fillRect(72, 134, 14, 4);
  drawOutlineRect(ctx, 84, 120, 22, 18, '#92400E', '#3B2010');
  ctx.fillStyle = '#B45309';
  ctx.fillRect(86, 123, 18, 4);
  ctx.fillRect(86, 131, 18, 4);
  ctx.fillStyle = '#6B3D24';
  ctx.fillRect(102, 126, 8, 3);

  // Back Wall Weapon & Mining Tool Display Rack (x = 114..216, y = 82..112)
  drawOutlineRect(ctx, 114, 84, 102, 24, '#6B3D24', '#2E180B');
  ctx.fillStyle = '#8F5732';
  ctx.fillRect(116, 86, 98, 20);
  // 1) Steel Pickaxe
  ctx.fillStyle = '#B45309';
  ctx.fillRect(128, 89, 2, 15);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(122, 88, 14, 3);
  // 2) Copper/Gold Pickaxe
  ctx.fillStyle = '#B45309';
  ctx.fillRect(150, 89, 2, 15);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(144, 88, 14, 3);
  // 3) Forging Hammer
  ctx.fillStyle = '#B45309';
  ctx.fillRect(172, 91, 2, 13);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(168, 89, 10, 5);
  // 4) Broadblade / Sword & Tongs
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(190, 88, 3, 14);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(188, 100, 7, 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(203, 88, 2, 15);
  ctx.fillRect(206, 88, 2, 15);

  // Heavy Oak Stump + Gleaming Iron Anvil ("Đe thợ rèn") (x = 118..168, y = 120..158)
  drawOutlineRect(ctx, 128, 136, 34, 22, '#854D27', '#3B2010');
  ctx.fillStyle = '#A1622F';
  ctx.fillRect(132, 138, 8, 18);
  ctx.fillStyle = '#475569';
  ctx.fillRect(128, 144, 34, 2);
  // Anvil body & horn
  drawOutlineRect(ctx, 124, 128, 42, 9, '#334155', '#0F172A');
  drawOutlineRect(ctx, 131, 119, 26, 10, '#475569', '#0F172A');
  drawOutlineRect(ctx, 118, 118, 15, 6, '#64748B', '#0F172A');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(132, 120, 24, 2);
  // Glowing hot iron blade resting on anvil
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(135, 117, 14, 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(138, 117, 7, 2);

  // Steaming Oak Quenching Barrel (x = 186..214, y = 128..158)
  drawOutlineRect(ctx, 186, 130, 28, 28, '#92400E', '#3B2010');
  ctx.fillStyle = '#475569';
  ctx.fillRect(186, 136, 28, 2);
  ctx.fillRect(186, 149, 28, 2);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(189, 131, 22, 4);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(193, 132, 10, 2);

  // Right Bay: Coal Bin, Ore Basket & Stacked Gold/Copper/Iron Ingots (x = 222..268)
  // Wooden Coal & Ore Crate
  drawOutlineRect(ctx, 224, 134, 26, 24, '#78350F', '#3B2010');
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(226, 128, 22, 7);
  ctx.fillStyle = '#334155';
  ctx.fillRect(229, 126, 7, 4);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(239, 129, 3, 3); // sparkling quartz chunk
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(231, 131, 3, 2); // gold fleck
  // Ingot stack on stone bench
  drawOutlineRect(ctx, 252, 146, 18, 10, '#EAB308', '#451A03');
  drawOutlineRect(ctx, 254, 138, 15, 9, '#EA580C', '#451A03');
  drawOutlineRect(ctx, 256, 131, 12, 8, '#CBD5E1', '#1E293B');

  // Warm hanging smithy lanterns flanking bay
  drawSoftPaperLantern(ctx, 88, 76, '#EA580C', '#FEF08A');
  drawSoftPaperLantern(ctx, 260, 76, '#EA580C', '#FEF08A');

  return c;
}

// =========================================================================
// 2. TRẠM THÚ CƯNG + BIỂN HIỆU HÌNH MÈO + SÂN CHƠI THÚ CƯNG (424 x 192)
// =========================================================================

function buildPetStationProp(): HTMLCanvasElement {
  const w = 424;
  const h = 192;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ground shadows
  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(10, h - 9, 276, 9);
  ctx.fillRect(298, h - 9, 118, 9);

  // Main cottage base (x = 14..282)
  drawOutlineRect(ctx, 14, h - 16, 268, 11, '#D6CEBA', '#544B3C');
  drawOutlineRect(ctx, 18, 96, 260, h - 112, '#F7EED8', '#4A3121');
  // Soft sage countryside wainscot with carved trim
  ctx.fillStyle = '#BDD4B9';
  ctx.fillRect(20, h - 38, 256, 20);
  ctx.fillStyle = '#82A681';
  ctx.fillRect(20, h - 39, 256, 2);
  ctx.fillStyle = '#9DC09B';
  for (let bx = 28; bx < 268; bx += 22) {
    ctx.fillRect(bx, h - 34, 14, 12);
  }

  drawWoodenPorchColumns(ctx, [22, 98, 268], 96, h - 16, '#784A2C');

  // Cozy arched-window cottage door (left)
  drawOutlineRect(ctx, 44, 118, 44, 58, '#875332', '#3B2010');
  drawOutlineRect(ctx, 51, 125, 30, 22, '#E0EEF0', '#3B2010');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(54, 128, 6, 12);
  ctx.fillStyle = '#D9B166';
  ctx.fillRect(80, 148, 4, 4);

  // Mullioned display window showing sleeping ginger cat, calico kitten & scratching tower (x = 114..254)
  drawOutlineRect(ctx, 114, 114, 138, 40, '#6E4226', '#3B2010');
  ctx.fillStyle = '#ECF5F2';
  ctx.fillRect(118, 118, 130, 32);
  // Warm interior shelf & window mullions
  ctx.fillStyle = '#8C5835';
  ctx.fillRect(182, 118, 3, 32);
  ctx.fillRect(118, 133, 130, 2);
  // Woven cat basket + curled ginger cat inside left pane
  drawOutlineRect(ctx, 128, 137, 36, 11, '#C58D52', '#5A381A');
  drawOutlineRect(ctx, 136, 131, 20, 9, '#DF8B4E', '#6B3418');
  ctx.fillStyle = '#DF8B4E';
  ctx.fillRect(137, 128, 4, 4);
  ctx.fillRect(144, 128, 4, 4);
  // Pink yarn ball beside basket
  drawPillCircle(ctx, 171, 144, 4, '#F472B6', '#831843');
  // Wooden scratching perch + calico cat inside right pane
  drawOutlineRect(ctx, 204, 138, 28, 10, '#C7A266', '#5A3E1D');
  drawOutlineRect(ctx, 214, 124, 8, 15, '#D9B97E', '#5A3E1D');
  drawOutlineRect(ctx, 208, 121, 20, 5, '#C46A56', '#5A241A');
  drawOutlineRect(ctx, 212, 115, 11, 7, '#F5EFE6', '#5A3E1D');

  // Flower planter neatly beneath window sill (y=155..170)
  drawTerracottaPlanterBox(ctx, 122, 155, 122, ['#F28B9E', '#F7E28B']);

  // Cream puppy sitting patiently beside the porch step
  drawOutlineRect(ctx, 27, h - 30, 12, 12, '#DFAC68', '#4A2B16');
  drawOutlineRect(ctx, 28, h - 38, 11, 9, '#EBC07E', '#4A2B16');
  ctx.fillStyle = '#9C5E28';
  ctx.fillRect(28, h - 37, 3, 4);
  ctx.fillStyle = '#C95A4E';
  ctx.fillRect(29, h - 29, 9, 2);

  // Dedicated Fascia Board (drawn first) + Pitched Mossy-Sage Tile Roof seated seamlessly OVER top edge
  drawOutlineRect(ctx, 14, 72, 268, 21, '#3B6657', '#1E3A30');
  drawCountrysideTileRoof(ctx, 6, 22, 284, 54, '#558472', '#26453A');
  drawOutlineRect(ctx, 134, 5, 28, 17, '#F4EAD0', '#385C4F');
  ctx.fillStyle = '#C45B4D';
  ctx.fillRect(144, 12, 8, 6);
  ctx.fillRect(141, 8, 3, 3);
  ctx.fillRect(147, 7, 3, 3);
  ctx.fillRect(152, 8, 3, 3);

  drawWoodenFasciaSign(
    ctx,
    148,
    73,
    144,
    19,
    'TRẠM THÚ CƯNG',
    '#2E6150',
    '#17362C',
    '#FFF5D6',
    11
  );
  drawClothAwning(ctx, 16, 92, 264, 10, '#5B8F7B', '#F7EFE0', '#24463A');

  // Warm fairy bulbs under awning edge
  for (let lx = 26; lx < 270; lx += 22) {
    ctx.fillStyle = lx % 44 === 26 ? '#FEF08A' : '#FDE68A';
    ctx.fillRect(lx, 102, 3, 3);
  }

  // ADORABLE HANGING CAT-SHAPED SIGNBOARD ("Biển hiệu hình mèo treo bên hông") on right wall (x=276..312, y=88..134)
  // Wrought-iron scroll bracket arm
  ctx.fillStyle = '#27272A';
  ctx.fillRect(276, 94, 30, 3);
  ctx.fillRect(276, 94, 4, 18);
  ctx.fillRect(278, 103, 9, 3);
  ctx.fillRect(284, 97, 3, 6);
  // Hanging chain links
  ctx.fillStyle = '#52525B';
  ctx.fillRect(293, 97, 2, 5);
  // Pointed wooden cat ears
  ctx.fillStyle = '#3B2010';
  ctx.fillRect(283, 100, 7, 7);
  ctx.fillRect(298, 100, 7, 7);
  ctx.fillStyle = '#F6D399';
  ctx.fillRect(284, 101, 5, 6);
  ctx.fillRect(299, 101, 5, 6);
  ctx.fillStyle = '#F48FB1';
  ctx.fillRect(285, 103, 3, 3);
  ctx.fillRect(300, 103, 3, 3);
  // Rounded wooden cat face badge
  drawPillCircle(ctx, 294, 114, 12, '#F6D399', '#3B2010');
  drawPillCircle(ctx, 294, 114, 10, '#FCE4B8', '#C6924E');
  // Cute happy cat eyes, pink nose, whiskers & red bell collar
  ctx.fillStyle = '#29170B';
  ctx.fillRect(288, 112, 3, 2);
  ctx.fillRect(297, 112, 3, 2);
  ctx.fillStyle = '#F06292';
  ctx.fillRect(293, 115, 2, 2);
  ctx.fillStyle = '#784A2C';
  ctx.fillRect(283, 114, 4, 1);
  ctx.fillRect(283, 117, 4, 1);
  ctx.fillRect(301, 114, 4, 1);
  ctx.fillRect(301, 117, 4, 1);
  // Red ribbon & golden cat bell
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(289, 123, 10, 3);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(293, 125, 3, 3);

  // Outdoor Fenced Grass Courtyard Playpen (x = 294..416)
  drawOutlineRect(ctx, 294, h - 18, 122, 12, '#7AB062', '#476E38');
  // Tiny blooming flowers along outer edge of pen
  for (const [fx, fcol] of [
    [304, '#F472B6'],
    [362, '#FACC15'],
    [406, '#FB7185'],
  ] as const) {
    ctx.fillStyle = fcol;
    ctx.fillRect(fx, h - 16, 4, 4);
  }
  // Pitched-roof rustic wooden doghouse inside pen with tiny bone plaque
  drawOutlineRect(ctx, 314, h - 52, 42, 34, '#EFE0BE', '#4A2B1D');
  drawCountrysideTileRoof(ctx, 308, h - 68, 54, 19, '#C65A42', '#4A241A', false);
  drawOutlineRect(ctx, 327, h - 42, 16, 22, '#3D2212', '#28160C');
  ctx.fillStyle = '#54331C';
  ctx.fillRect(329, h - 40, 12, 20);
  ctx.fillStyle = '#FAF5E8';
  ctx.fillRect(331, h - 49, 8, 3);
  // Spotted puppy playing outside doghouse + ceramic water bowl & red play ball
  drawOutlineRect(ctx, 370, h - 30, 12, 10, '#F5F0E4', '#4A3624');
  ctx.fillStyle = '#7A5438';
  ctx.fillRect(373, h - 28, 4, 4);
  drawOutlineRect(ctx, 376, h - 37, 9, 8, '#F5F0E4', '#4A3624');
  drawOutlineRect(ctx, 389, h - 24, 12, 7, '#649BB0', '#2A4D5C');
  drawPillCircle(ctx, 405, h - 22, 4, '#D96B4B', '#4A2418');
  // Natural timber picket fence along front
  ctx.fillStyle = '#8C623D';
  ctx.fillRect(294, h - 31, 122, 2);
  for (let fx = 296; fx <= 410; fx += 14) {
    drawOutlineRect(ctx, fx, h - 40, 6, 24, '#EFE7D2', '#6E5B46');
  }

  return c;
}

// =========================================================================
// 3. TIỆM ĐỒ CHƠI TUỔI THƠ (288 x 196)
// =========================================================================

function buildToyShopProp(): HTMLCanvasElement {
  const w = 288;
  const h = 196;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(10, h - 9, w - 20, 9);

  // Sandstone plinth & warm butter-cream plaster walls
  drawOutlineRect(ctx, 14, h - 16, w - 28, 11, '#E0D1B6', '#5C462D');
  drawOutlineRect(ctx, 18, 98, w - 36, h - 114, '#FAF0D4', '#4A2B1D');
  ctx.fillStyle = '#E8D4A6';
  ctx.fillRect(20, h - 38, w - 40, 20);

  drawWoodenPorchColumns(ctx, [22, w - 29], 98, h - 16, '#7A482B');

  // Painted slate-blue wooden shop door with playful toy-heart glass (left)
  drawOutlineRect(ctx, 36, 120, 44, 60, '#587E99', '#2B4254');
  drawOutlineRect(ctx, 43, 127, 30, 21, '#E6F1F5', '#2B4254');
  ctx.fillStyle = '#DFBA62';
  ctx.fillRect(72, 152, 4, 5);

  // Framed glass display window (x = 94..220)
  drawOutlineRect(ctx, 94, 116, 126, 46, '#784A2C', '#3B2010');
  ctx.fillStyle = '#EAF3F5';
  ctx.fillRect(98, 120, 118, 38);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(102, 123, 18, 3);

  // Traditional childhood toys inside window:
  // 1) Đèn ông sao (five-point red/gold star lantern)
  ctx.fillStyle = '#B84A39';
  ctx.fillRect(114, 126, 6, 16);
  ctx.fillRect(109, 131, 16, 6);
  ctx.fillStyle = '#E8C15A';
  ctx.fillRect(115, 132, 4, 4);
  // 2) Chú gấu bông nâu
  drawPillCircle(ctx, 144, 144, 7, '#A66939', '#4A2810');
  drawPillCircle(ctx, 144, 134, 6, '#B87846', '#4A2810');
  drawPillCircle(ctx, 139, 129, 2, '#B87846', '#4A2810');
  drawPillCircle(ctx, 149, 129, 2, '#B87846', '#4A2810');
  // 3) Trống lân / trống cơm đỏ vàng
  drawOutlineRect(ctx, 164, 138, 18, 14, '#C24D3B', '#4A1812');
  ctx.fillStyle = '#EFE3C2';
  ctx.fillRect(167, 136, 12, 3);
  ctx.fillStyle = '#E8C15A';
  ctx.fillRect(166, 144, 14, 2);
  // 4) Vịt gỗ vàng & tàu hỏa gỗ mini
  drawPillCircle(ctx, 199, 145, 6, '#E2B84A', '#6B4A14');
  drawPillCircle(ctx, 198, 137, 4, '#E8C55A', '#6B4A14');
  ctx.fillStyle = '#D9753B';
  ctx.fillRect(202, 137, 4, 2);

  // Terracotta sill planter under display window
  drawTerracottaPlanterBox(ctx, 102, 162, 110, ['#E2A856', '#7CB5D2']);

  // Woven bamboo pinwheel basket cleanly on right porch step (x = 232..258)
  drawOutlineRect(ctx, 232, 148, 24, 30, '#BA8E4E', '#4A3114');
  ctx.fillStyle = '#8F642E';
  ctx.fillRect(234, 156, 20, 2);
  ctx.fillRect(234, 166, 20, 2);
  ctx.fillStyle = '#6E4A1E';
  ctx.fillRect(238, 122, 2, 26);
  ctx.fillRect(249, 120, 2, 28);

  // Dedicated Fascia Board + Soft dusty-indigo tile roof seated seamlessly on top edge
  drawOutlineRect(ctx, 16, 73, w - 32, 21, '#3B566E', '#1E2F3D');
  drawCountrysideTileRoof(ctx, 8, 22, w - 16, 54, '#537A96', '#263D4E');
  drawOutlineRect(ctx, w / 2 - 11, 6, 22, 15, '#E2B856', '#614216');
  ctx.fillStyle = '#C24D3B';
  ctx.fillRect(w / 2 - 2, 7, 4, 13);
  ctx.fillRect(w / 2 - 10, 12, 20, 3);

  drawWoodenFasciaSign(
    ctx,
    w / 2,
    74,
    138,
    19,
    'TIỆM ĐỒ CHƠI',
    '#2F4D66',
    '#182A38',
    '#FCEB9F',
    11
  );

  // Cream-and-terracotta awning + colorful bunting flags
  drawClothAwning(ctx, 16, 93, w - 32, 11, '#C45A42', '#FAF2DC', '#4A2418');
  const buntCols = ['#E2B856', '#6AA86E', '#75A3C4', '#DF858C'];
  for (let bx = 28, idx = 0; bx < w - 34; bx += 20, idx++) {
    ctx.fillStyle = buntCols[idx % buntCols.length];
    ctx.fillRect(bx, 104, 8, 3);
    ctx.fillRect(bx + 2, 107, 4, 2);
  }

  return c;
}

// =========================================================================
// 4. TIỆM TÓC CHỊ HAI — Larger Vintage Countryside Salon (324 x 204)
// =========================================================================

function buildHairSalonProp(): HTMLCanvasElement {
  const w = 324;
  const h = 204;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(10, h - 9, w - 20, 9);

  // Sandstone plinth & warm peach-ivory lime walls (top connects cleanly under fascia at y=94)
  drawOutlineRect(ctx, 14, h - 16, w - 28, 11, '#DCD2BE', '#524436');
  drawOutlineRect(ctx, 18, 94, w - 36, h - 110, '#FAF0E2', '#4A2B1D');
  ctx.fillStyle = '#E5B49D';
  ctx.fillRect(20, h - 38, w - 40, 20);
  ctx.fillStyle = '#C98E76';
  ctx.fillRect(20, h - 40, w - 40, 2);

  // Porch pillars (left pillar carries the classic rotating barber pole!)
  drawWoodenPorchColumns(ctx, [23, 104, w - 29], 96, h - 16, '#784A2C');

  // Dedicated vintage barber pole bracket mounted on left pillar (x=19..33, y=124..160)
  drawOutlineRect(ctx, 20, 124, 13, 36, '#F4F2EC', '#3A434D');
  drawOutlineRect(ctx, 19, 120, 15, 5, '#8A96A3', '#2B333B');
  drawOutlineRect(ctx, 19, 159, 15, 5, '#8A96A3', '#2B333B');

  // Salon double glass-paneled teak door (x=45..95)
  drawOutlineRect(ctx, 45, 122, 50, 66, '#7C4B2C', '#381D0E');
  drawOutlineRect(ctx, 51, 128, 18, 40, '#E8F2F5', '#381D0E');
  drawOutlineRect(ctx, 71, 128, 18, 40, '#E8F2F5', '#381D0E');
  ctx.fillStyle = '#D9B166';
  ctx.fillRect(66, 151, 3, 5);
  ctx.fillRect(71, 151, 3, 5);
  drawOutlineRect(ctx, 42, h - 8, 56, 6, '#EAE2D2', '#524436');

  // LARGE 3-BAY GLASS SHOWCASE DISPLAYING HAIR SALON WIG HEADS ("Trưng bày các mẫu tóc") (x=114..290, y=114..170)
  drawOutlineRect(ctx, 114, 114, 176, 56, '#6E4226', '#3B2010');
  ctx.fillStyle = '#F3F8F7';
  ctx.fillRect(118, 118, 168, 48);
  // Warm rose-cream interior backdrop & wooden display counter inside window
  ctx.fillStyle = '#F7ECE6';
  ctx.fillRect(118, 118, 168, 36);
  ctx.fillStyle = '#B87A50';
  ctx.fillRect(118, 154, 168, 12);
  ctx.fillStyle = '#D49E72';
  ctx.fillRect(118, 154, 168, 3);
  // Mullion glass dividers & glass reflection glint
  ctx.fillStyle = '#8C5835';
  ctx.fillRect(174, 118, 3, 48);
  ctx.fillRect(231, 118, 3, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillRect(122, 120, 14, 3);
  ctx.fillRect(180, 120, 14, 3);
  ctx.fillRect(237, 120, 14, 3);

  // --- Showcase Bay 1: Salon Mirror + Tóc Bob Uốn Cúp Nâu Hạt Dẻ (Mannequin 1) ---
  drawOutlineRect(ctx, 127, 121, 38, 22, '#DCEAF0', '#7D6E65'); // arched wall mirror
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(131, 124, 5, 12);
  // Mannequin pedestal & bust
  drawOutlineRect(ctx, 141, 151, 12, 4, '#D9A748', '#5C3A16');
  drawOutlineRect(ctx, 144, 146, 6, 5, '#FCE2CC', '#5A3825');
  drawOutlineRect(ctx, 140, 134, 14, 13, '#FDE7D4', '#5A3825');
  // Detailed Chestnut Bob Hairstyle with bangs & side curves
  ctx.fillStyle = '#5C341E';
  ctx.fillRect(138, 131, 18, 14);
  ctx.fillRect(137, 136, 4, 12);
  ctx.fillRect(153, 136, 4, 12);
  ctx.fillStyle = '#8B5434';
  ctx.fillRect(140, 132, 14, 5);
  ctx.fillStyle = '#B87A52';
  ctx.fillRect(142, 133, 6, 2);
  // Pink hairclip accent
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(151, 137, 3, 2);

  // --- Showcase Bay 2: Tóc Dài Xoăn Sóng Vàng Mật Ong + Chai Dưỡng Tóc (Mannequin 2) ---
  drawOutlineRect(ctx, 184, 121, 38, 22, '#DCEAF0', '#7D6E65');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(188, 124, 5, 12);
  drawOutlineRect(ctx, 197, 151, 12, 4, '#D9A748', '#5C3A16');
  drawOutlineRect(ctx, 200, 146, 6, 5, '#FCE2CC', '#5A3825');
  drawOutlineRect(ctx, 196, 134, 14, 13, '#FDE7D4', '#5A3825');
  // Flowing Honey-Blonde Wavy Long Hair + Red Bow
  ctx.fillStyle = '#C98A28';
  ctx.fillRect(193, 130, 20, 7);
  ctx.fillRect(191, 135, 6, 17);
  ctx.fillRect(209, 135, 6, 17);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(195, 131, 16, 4);
  ctx.fillRect(192, 138, 4, 11);
  ctx.fillRect(210, 138, 4, 11);
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(200, 129, 6, 3);
  // Tiny pastel shampoo bottles on side
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(220, 146, 4, 8);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(225, 148, 4, 6);

  // --- Showcase Bay 3: Tóc Búi Cao Thanh Lịch Đen Tuyền Cài Trâm Ngọc (Mannequin 3) ---
  drawOutlineRect(ctx, 241, 121, 38, 22, '#DCEAF0', '#7D6E65');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(245, 124, 5, 12);
  drawOutlineRect(ctx, 254, 151, 12, 4, '#D9A748', '#5C3A16');
  drawOutlineRect(ctx, 257, 146, 6, 5, '#FCE2CC', '#5A3825');
  drawOutlineRect(ctx, 253, 134, 14, 13, '#FDE7D4', '#5A3825');
  // Sleek High Bun Updo with Jade Hairpin
  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(253, 125, 14, 6); // high bun
  ctx.fillRect(251, 130, 18, 7); // crown & fringe
  ctx.fillRect(251, 136, 3, 6);
  ctx.fillRect(266, 136, 3, 6);
  ctx.fillStyle = '#4B5563';
  ctx.fillRect(256, 126, 6, 2);
  // Jade hairpin stick + flower
  ctx.fillStyle = '#10B981';
  ctx.fillRect(249, 127, 20, 2);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(266, 126, 3, 3);

  // Terracotta flower planters beneath salon windows
  drawTerracottaPlanterBox(ctx, 122, 170, 156, ['#EC8FA4', '#FCE588']);

  // Dedicated Fascia Board (drawn first) + Soft dusty rose-terracotta roof seated seamlessly ON TOP (y = 26..82)
  drawOutlineRect(ctx, 16, 77, w - 32, 22, '#7A3530', '#3E1714');
  drawCountrysideTileRoof(ctx, 8, 25, w - 16, 56, '#BC6256', '#4A1F1A');
  drawOutlineRect(ctx, w / 2 - 18, 6, 36, 19, '#FAF0E2', '#5C2220');
  // Golden scissors emblem inside gable plaque
  ctx.fillStyle = '#D9A748';
  ctx.fillRect(w / 2 - 7, 11, 14, 2);
  ctx.fillRect(w / 2 - 6, 16, 12, 2);
  drawPillCircle(ctx, w / 2 - 8, 12, 2, '#D9A748', '#7A482B');
  drawPillCircle(ctx, w / 2 - 8, 17, 2, '#D9A748', '#7A482B');

  drawWoodenFasciaSign(
    ctx,
    w / 2,
    78,
    172,
    20,
    'TIỆM TÓC CHỊ HAI',
    '#8A3B36',
    '#471815',
    '#FCEFD0',
    11
  );
  drawClothAwning(ctx, 16, 98, w - 32, 11, '#C86E68', '#FAF2EC', '#5C2220');
  drawSoftPaperLantern(ctx, 36, 108, '#E07A74', '#FFF5E1');
  drawSoftPaperLantern(ctx, w - 36, 108, '#E07A74', '#FFF5E1');

  return c;
}

// =========================================================================
// 5. SÀI GÒN TÂN THỜI — Intricate 1960s Indochine Boutique (336 x 216)
// =========================================================================

function buildSaigonBoutiqueProp(): HTMLCanvasElement {
  const w = 336;
  const h = 216;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(10, h - 9, w - 20, 9);

  // Indochine patterned encaustic tile plinth ("gạch bông") & wide granite step
  drawOutlineRect(ctx, 14, h - 17, w - 28, 12, '#4F7A6D', '#244038');
  for (let tx = 18; tx < w - 22; tx += 10) {
    ctx.fillStyle = (tx / 10) % 2 === 0 ? '#F4E8C6' : '#8EB5A8';
    ctx.fillRect(tx, h - 15, 7, 8);
  }
  drawOutlineRect(ctx, w / 2 - 30, h - 8, 60, 6, '#E6DEC8', '#524B3D');

  // Tall 2-story Indochine butter-cream facade with architectural pilasters (y = 58..200)
  drawOutlineRect(ctx, 18, 58, w - 36, h - 75, '#F5E7C0', '#4A3623');
  // Carved plaster vertical pilasters & crown molding
  for (const px of [20, 108, 222, w - 26]) {
    ctx.fillStyle = '#E5D39E';
    ctx.fillRect(px, 60, 6, h - 80);
    ctx.fillStyle = '#FDF6E2';
    ctx.fillRect(px + 1, 60, 2, h - 80);
  }

  // --- UPPER STORY (y = 63..114) WITH ARCHED TRANSOMS & WROUGHT-IRON FLOWER BALCONY ---
  for (const wx of [44, 148, 252]) {
    // Stained-glass fanlight transom above each French shuttered window
    drawOutlineRect(ctx, wx + 4, 62, 32, 8, '#D9A748', '#2A4D42');
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(wx + 8, 64, 7, 4);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(wx + 16, 64, 8, 4);
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(wx + 25, 64, 7, 4);

    drawOutlineRect(ctx, wx, 69, 40, 30, '#467868', '#1D3D33');
    ctx.fillStyle = '#75A897';
    ctx.fillRect(wx + 3, 72, 15, 24);
    ctx.fillRect(wx + 22, 72, 15, 24);
    ctx.fillStyle = '#335E50';
    for (let sy = 75; sy <= 92; sy += 4) {
      ctx.fillRect(wx + 5, sy, 11, 1);
      ctx.fillRect(wx + 24, sy, 11, 1);
    }
  }
  // Wrought-iron scroll balcony railing + balcony flower boxes
  ctx.fillStyle = '#243038';
  ctx.fillRect(26, 98, w - 52, 2);
  ctx.fillRect(26, 108, w - 52, 2);
  for (let rx = 30; rx < w - 30; rx += 8) {
    ctx.fillRect(rx, 98, 2, 11);
  }
  drawTerracottaPlanterBox(ctx, 42, 92, 44, ['#F472B6', '#FACC15']);
  drawTerracottaPlanterBox(ctx, 250, 92, 44, ['#FACC15', '#F472B6']);

  // --- GRAND VERANDA MARQUEE & AWNING (y = 112..142) ---
  drawOutlineRect(ctx, 14, 112, w - 28, 21, '#5E3220', '#33170D');
  drawWoodenFasciaSign(
    ctx,
    w / 2,
    112,
    210,
    21,
    'SÀI GÒN TÂN THỜI',
    '#6E3824',
    '#38180C',
    '#FCE5A6',
    11
  );
  drawSoftPaperLantern(ctx, 38, 110, '#D9A748', '#FFF7D6');
  drawSoftPaperLantern(ctx, w - 38, 110, '#D9A748', '#FFF7D6');
  drawClothAwning(ctx, 16, 133, w - 32, 11, '#4C7E6E', '#F8EED2', '#234238');

  // --- GROUND FLOOR BOUTIQUE (y = 143..200) ---
  drawWoodenPorchColumns(ctx, [22, w - 29], 143, h - 17, '#4C301E');

  // Double carved mahogany & beveled glass boutique doors (center x = 143..193)
  const doorX = Math.round(w / 2 - 25);
  drawOutlineRect(ctx, doorX, 146, 50, 54, '#5A3621', '#2B160B');
  drawOutlineRect(ctx, doorX + 5, 151, 18, 38, '#E8F2EE', '#2B160B');
  drawOutlineRect(ctx, doorX + 27, 151, 18, 38, '#E8F2EE', '#2B160B');
  ctx.fillStyle = '#DFBA62';
  ctx.fillRect(doorX + 22, 171, 2, 6);
  ctx.fillRect(doorX + 26, 171, 2, 6);

  // Twin Boutique Showcase Windows with velvet curtains & Áo Dài mannequins (x=34..106 & x=230..302)
  for (const [winX, dressCol, trimCol] of [
    [34, '#D46B7A', '#FCE4E8'] as const, // Áo dài hồng sen dịu
    [230, '#629EB0', '#E8F3F7'] as const, // Áo dài xanh ngọc dịu
  ]) {
    drawOutlineRect(ctx, winX, 146, 72, 46, '#4A6E62', '#243B34');
    ctx.fillStyle = '#FAF5E4';
    ctx.fillRect(winX + 4, 150, 64, 38);
    // Velvet drapery framing upper corners
    ctx.fillStyle = '#7A2E3A';
    ctx.fillRect(winX + 4, 150, 10, 16);
    ctx.fillRect(winX + 58, 150, 10, 16);
    // Mannequin 1 (graceful tapered Áo Dài silhouette)
    ctx.fillStyle = '#4A3A2C';
    ctx.fillRect(winX + 23, 180, 2, 7);
    ctx.fillStyle = '#DFC39D';
    ctx.fillRect(winX + 22, 155, 4, 4);
    ctx.fillStyle = dressCol;
    ctx.fillRect(winX + 20, 159, 8, 8);
    ctx.fillRect(winX + 18, 167, 12, 13);
    ctx.fillStyle = trimCol;
    ctx.fillRect(winX + 21, 169, 6, 11);
    // Mannequin 2 (vintage flared dress)
    ctx.fillStyle = '#4A3A2C';
    ctx.fillRect(winX + 48, 180, 2, 7);
    ctx.fillStyle = '#DFC39D';
    ctx.fillRect(winX + 47, 156, 4, 4);
    ctx.fillStyle = '#D99E4E';
    ctx.fillRect(winX + 45, 160, 8, 7);
    ctx.fillRect(winX + 42, 167, 14, 12);
  }

  // Outdoor fashion rack & ceramic blue-and-white flower urns flanking doors
  drawOutlineRect(ctx, 114, 160, 22, 34, '#7A482B', '#3B2010');
  ctx.fillStyle = '#F7EFE0';
  ctx.fillRect(116, 162, 18, 28);
  ctx.fillStyle = '#D46B7A';
  ctx.fillRect(118, 164, 5, 16);
  ctx.fillStyle = '#629EB0';
  ctx.fillRect(126, 164, 5, 16);
  // Blue-and-white ceramic floral urn on right gap
  drawMiniCraftedPot(ctx, 211, h - 17, 16, 15, '#F0F5F9', '#4A7C9E', '#1E3A5F', 'sprout');

  // Mossy emerald tile roof perched seamlessly ON TOP of 2nd story (y = 14..60) with ornamental finial
  drawCountrysideTileRoof(ctx, 8, 14, w - 16, 46, '#4A7A68', '#1F3B31');
  drawOutlineRect(ctx, w / 2 - 8, 4, 16, 11, '#F4E8C6', '#1F3B31');
  ctx.fillStyle = '#D9A748';
  ctx.fillRect(w / 2 - 4, 6, 8, 7);

  return c;
}

// =========================================================================
// 6. TRẠM Y TẾ & VƯỜN THẢO DƯỢC XÓM CỦI (360 x 206, KHÔNG CÒN XE CỨU THƯƠNG)
// =========================================================================

function buildMedicalClinicProp(): HTMLCanvasElement {
  const w = 360;
  const h = 206;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(10, h - 9, 232, 9);
  ctx.fillRect(248, h - 9, 102, 9);

  // Main Clinic Wing (x = 12..242) — wall top meets fascia cleanly at y=94
  drawOutlineRect(ctx, 12, h - 16, 228, 11, '#D2DED8', '#4A5C56');
  drawOutlineRect(ctx, 16, 92, 220, h - 108, '#FAF9F4', '#3B4A54');
  // Gentle soothing mint-jade clinic wainscot
  ctx.fillStyle = '#C9E4DB';
  ctx.fillRect(18, h - 40, 216, 22);
  ctx.fillStyle = '#7FB4A2';
  ctx.fillRect(18, h - 41, 216, 2);

  // Double welcoming clinic glass doors + smooth ramp step
  drawOutlineRect(ctx, 102, 124, 48, 66, '#4E8278', '#25423E');
  drawOutlineRect(ctx, 106, 129, 18, 46, '#E8F6F4', '#25423E');
  drawOutlineRect(ctx, 128, 129, 18, 46, '#E8F6F4', '#25423E');
  // Emerald wellness cross on door
  ctx.fillStyle = '#10B981';
  ctx.fillRect(113, 144, 4, 10);
  ctx.fillRect(110, 147, 10, 4);
  drawOutlineRect(ctx, 98, h - 8, 56, 7, '#E4ECE8', '#4A5C56');

  // Bright clinic apothecary windows showing herb jars & wooden chest ("Tủ thuốc nam")
  for (const wx of [28, 164]) {
    drawOutlineRect(ctx, wx, 118, 58, 40, '#4E8278', '#25423E');
    ctx.fillStyle = '#EEF8F6';
    ctx.fillRect(wx + 4, 122, 50, 32);
    ctx.fillStyle = '#8F5B38';
    ctx.fillRect(wx + 8, 138, 42, 2);
    // Herbal tonic & flower essence jars
    ctx.fillStyle = '#34D399';
    ctx.fillRect(wx + 12, 129, 6, 9);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(wx + 22, 130, 6, 8);
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(wx + 32, 128, 6, 10);
    ctx.fillStyle = '#60A5FA';
    ctx.fillRect(wx + 41, 130, 6, 8);
  }
  drawTerracottaPlanterBox(ctx, 32, 161, 50, ['#FFFFFF', '#6EE7B7']);
  drawTerracottaPlanterBox(ctx, 168, 161, 50, ['#FDE047', '#FFFFFF']);

  // Dedicated Fascia Beam (drawn first) + Teal-Jade Roof seated seamlessly OVER top edge (y = 24..80)
  drawOutlineRect(ctx, 14, 76, 224, 21, '#34665C', '#1A3832');
  drawCountrysideTileRoof(ctx, 6, 24, 240, 55, '#4C857A', '#21423B');
  drawOutlineRect(ctx, 112, 5, 28, 19, '#FFFFFF', '#21423B');
  ctx.fillStyle = '#10B981';
  ctx.fillRect(124, 8, 4, 13);
  ctx.fillRect(120, 13, 12, 4);

  drawWoodenFasciaSign(
    ctx,
    126,
    77,
    124,
    20,
    'TRẠM Y TẾ',
    '#275A50',
    '#14302A',
    '#FFFFFF',
    11
  );
  drawClothAwning(ctx, 14, 96, 224, 10, '#589C8E', '#F8F7F2', '#21423B');

  // PIXEL HD HEALING HERBAL PERGOLA & GARDEN ON RIGHT SIDE ("Vườn Thảo Dược Nghỉ Dưỡng")
  // Crafted via 56x62 half-res PixelGrid -> 2x scaled (112x124) for crisp Desert-grade Pixel HD detail!
  const pg = new PixelGrid(56, 62);
  const stoneOut: RGB = [64, 76, 66];
  const stoneDark: RGB = [138, 152, 138];
  const stoneMid: RGB = [178, 192, 178];
  const stoneHi: RGB = [214, 226, 212];
  const woodOut: RGB = [52, 28, 14];
  const woodDark: RGB = [104, 60, 32];
  const woodMid: RGB = [148, 90, 48];
  const woodHi: RGB = [186, 124, 72];
  const leafOut: RGB = [28, 66, 30];
  const leafDark: RGB = [48, 114, 46];
  const leafMid: RGB = [78, 156, 62];
  const leafHi: RGB = [122, 196, 86];

  // 1. Flagstone garden patio floor with beveled slabs
  pg.rect(2, 52, 52, 8, stoneOut);
  pg.rect(3, 53, 50, 6, stoneDark);
  pg.rect(3, 53, 50, 3, stoneMid);
  pg.rect(4, 53, 48, 1, stoneHi);
  for (let sx = 12; sx < 50; sx += 11) {
    pg.rect(sx, 53, 1, 5, stoneOut);
  }

  // 2. Sturdy timber pergola columns with stone footings & arched corner braces
  for (const px of [5, 47]) {
    pg.rect(px - 1, 50, 6, 4, stoneOut);
    pg.rect(px, 51, 4, 2, stoneHi);
    pg.rect(px, 14, 4, 37, woodOut);
    pg.rect(px + 1, 15, 2, 35, woodMid);
    pg.rect(px + 1, 15, 1, 35, woodHi);
  }
  // Curved corner knee braces & rustic back lattice railing
  pg.line(8, 24, 15, 16, woodOut, 3);
  pg.line(8, 24, 15, 16, woodMid, 1);
  pg.line(48, 24, 41, 16, woodOut, 3);
  pg.line(48, 24, 41, 16, woodMid, 1);
  pg.rect(9, 44, 38, 2, woodDark);
  for (let lx = 13; lx < 45; lx += 8) {
    pg.rect(lx, 36, 1, 15, woodDark);
  }

  // 3. Contoured wooden healing bench (left half) with sage cushion
  pg.rect(10, 38, 21, 13, woodOut);
  pg.rect(11, 39, 19, 5, woodMid); // backrest
  pg.rect(12, 40, 17, 2, woodHi);
  pg.rect(11, 45, 19, 3, [104, 174, 146]); // comfy sage cushion
  pg.rect(12, 45, 17, 1, [156, 216, 188]);
  pg.rect(11, 49, 3, 4, woodDark);
  pg.rect(27, 49, 3, 4, woodDark);

  // 4. Low cedar tea table (right half) + celadon herbal teapot & ceramic cups
  pg.rect(33, 44, 12, 9, woodOut);
  pg.rect(34, 45, 10, 2, woodHi);
  pg.rect(35, 47, 8, 5, woodDark);
  pg.rect(35, 39, 5, 5, [16, 122, 88]); // teapot
  pg.rect(36, 40, 3, 3, [52, 211, 153]);
  pg.px(37, 38, [236, 253, 245]); // teapot lid knob
  pg.rect(42, 41, 3, 3, [226, 232, 240]); // teacup

  // 5. Lush spiky Aloe Vera & Blooming Golden Chrysanthemum in terracotta pots
  // Left Aloe Vera pot
  pg.rect(3, 45, 7, 7, [74, 36, 22]);
  pg.rect(4, 46, 5, 5, [196, 100, 62]);
  pg.line(6, 45, 3, 38, leafOut, 2);
  pg.line(6, 45, 3, 38, leafMid, 1);
  pg.line(6, 45, 6, 36, leafHi, 1);
  pg.line(6, 45, 9, 39, leafMid, 1);
  // Right Chrysanthemum pot
  pg.rect(46, 45, 7, 7, [74, 36, 22]);
  pg.rect(47, 46, 5, 5, [196, 100, 62]);
  pg.ellipse(49, 41, 4, 3, leafDark);
  pg.rect(47, 38, 2, 2, [250, 204, 21]);
  pg.rect(50, 39, 2, 2, [254, 240, 138]);

  // 6. Overhead timber pergola rafters + organic hash2d dithered chamomile/jasmine vine canopy
  pg.rect(2, 12, 52, 5, woodOut);
  pg.rect(3, 13, 50, 3, woodMid);
  for (let rx = 4; rx <= 50; rx += 6) {
    pg.rect(rx, 10, 3, 3, woodHi);
  }
  const vMask = new Uint8Array(56 * 62);
  const vTufts: Array<[number, number, number, number]> = [
    [10, 9, 8, 5],
    [22, 8, 9, 6],
    [35, 8, 9, 6],
    [46, 9, 8, 5],
    [6, 16, 4, 7],
    [50, 16, 4, 7],
  ];
  for (const [vx, vy, rx, ry] of vTufts) {
    for (let y = Math.max(1, vy - ry - 1); y <= Math.min(58, vy + ry + 1); y++) {
      for (let x = Math.max(1, vx - rx - 1); x <= Math.min(54, vx + rx + 1); x++) {
        const d = Math.hypot((x - vx) / rx, (y - vy) / ry);
        if (d <= 0.92 || (d <= 1.1 && hash2d(x, y) > 0.42)) vMask[y * 56 + x] = 1;
      }
    }
  }
  for (let y = 1; y < 59; y++) {
    for (let x = 1; x < 55; x++) {
      if (vMask[y * 56 + x]) {
        const n = hash2d(x, y);
        pg.px(x, y, y < 9 && n > 0.35 ? leafHi : n > 0.45 ? leafMid : leafDark);
      } else if (
        vMask[y * 56 + x - 1] ||
        vMask[y * 56 + x + 1] ||
        vMask[(y - 1) * 56 + x] ||
        vMask[(y + 1) * 56 + x]
      ) {
        pg.px(x, y, leafOut);
      }
    }
  }
  // White chamomile blossoms & hanging bundled medicinal herbs
  for (const [fx, fy] of [[9, 8], [18, 6], [28, 9], [38, 7], [46, 9], [6, 19], [50, 18]]) {
    pg.rect(fx - 1, fy - 1, 3, 3, [255, 255, 255]);
    pg.px(fx, fy, [250, 204, 21]);
  }
  for (const [hx, col] of [[15, [132, 204, 22]] as const, [23, [192, 132, 252]] as const, [39, [101, 163, 13]] as const]) {
    pg.rect(hx, 15, 1, 3, woodOut);
    pg.rect(hx - 1, 18, 3, 6, leafOut);
    pg.rect(hx, 19, 1, 4, col);
    pg.px(hx, 18, [217, 119, 6]);
  }

  const pergolaCanvas = pg.toScaledCanvas(2); // 112 x 124 crisp Pixel HD
  ctx.drawImage(pergolaCanvas, 244, h - 124);

  return c;
}

// =========================================================================
// 7. QUẦY BÁN CẦN CÂU RIVERSIDE (264 x 176)
// =========================================================================

function buildFishingTackleShopProp(): HTMLCanvasElement {
  const w = 264;
  const h = 176;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft sunlit ground shadow
  ctx.fillStyle = 'rgba(22, 54, 48, 0.2)';
  ctx.fillRect(10, h - 8, w - 20, 8);

  // Sunlit Honey-Cedar Deck Platform with beveled planks & stepping stair
  drawOutlineRect(ctx, 12, h - 18, w - 24, 13, '#DC9E62', '#6B3E1C');
  ctx.fillStyle = '#F6CA8E';
  ctx.fillRect(14, h - 16, w - 28, 4);
  for (let px = 24; px < w - 24; px += 18) {
    ctx.fillStyle = '#B87740';
    ctx.fillRect(px, h - 15, 2, 8);
    ctx.fillStyle = '#FCE1B6';
    ctx.fillRect(px + 2, h - 16, 12, 2);
  }
  // Cute front wooden step slab centered beneath counter
  drawOutlineRect(ctx, 74, h - 8, 66, 7, '#E8B173', '#6B3E1C');
  ctx.fillStyle = '#FDE5BF';
  ctx.fillRect(76, h - 7, 62, 2);

  // Bright Sunlit Cream-Bamboo Wall Backboard (x = 24..180)
  drawOutlineRect(ctx, 26, 86, 152, h - 104, '#FFF7DF', '#6B4423');
  // Subtle warm woven bamboo vertical texture
  for (let bx = 32; bx < 174; bx += 6) {
    ctx.fillStyle = bx % 12 === 0 ? '#F7E7BE' : '#FFFBF0';
    ctx.fillRect(bx, 88, 3, h - 108);
  }
  // Turquoise coastal wainscot dado rail
  ctx.fillStyle = '#4BB4BA';
  ctx.fillRect(28, 132, 148, 24);
  ctx.fillStyle = '#89DCE0';
  ctx.fillRect(28, 132, 148, 3);

  // Carved Light-Golden Bamboo Porch Pillars with brass joint bands
  for (const px of [20, 174, w - 29]) {
    drawOutlineRect(ctx, px, 84, 9, h - 101, '#E6B667', '#5E3817');
    ctx.fillStyle = '#FDE4A6';
    ctx.fillRect(px + 2, 85, 3, h - 103);
    for (let gy = 98; gy < h - 22; gy += 16) {
      ctx.fillStyle = '#9C6226';
      ctx.fillRect(px + 1, gy, 7, 2);
    }
  }

  // Hanging Fish-Emblem Tackle Shelf & Lures inside shop window (y = 89..114)
  drawOutlineRect(ctx, 36, 94, 132, 4, '#C88547', '#5C3414');
  // Detailed hand-woven golden bamboo fish creels & bright lures hanging
  for (const [bx, tint] of [
    [42, '#F0B654'],
    [136, '#E8A448'],
  ] as const) {
    // Rope hanger
    ctx.fillStyle = '#784820';
    ctx.fillRect(bx + 7, 88, 2, 7);
    // Rounded woven basket
    drawOutlineRect(ctx, bx, 95, 16, 18, tint, '#5C3414');
    ctx.fillStyle = '#FCE19B';
    ctx.fillRect(bx + 2, 97, 12, 3);
    ctx.fillStyle = '#9C5C22';
    ctx.fillRect(bx + 1, 102, 14, 2);
    ctx.fillRect(bx + 1, 107, 14, 2);
    ctx.fillStyle = '#784820';
    ctx.fillRect(bx + 5, 95, 2, 16);
    ctx.fillRect(bx + 10, 95, 2, 16);
  }
  // Display shelf center items: glass jar of fireflies/bait, tiny boat model & colorful lures
  drawOutlineRect(ctx, 70, 88, 14, 9, '#BAE6FD', '#2563EB');
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(73, 91, 3, 3);
  ctx.fillRect(78, 90, 3, 3);
  // Colorful hanging bobber garland in window
  const garlandCols = ['#F43F5E', '#FACC15', '#22C55E', '#38BDF8'];
  for (let i = 0; i < 4; i++) {
    const gx = 92 + i * 10;
    ctx.fillStyle = '#475569';
    ctx.fillRect(gx + 1, 88, 1, 5);
    drawPillCircle(ctx, gx + 1, 95, 3, garlandCols[i], '#1E293B');
  }

  // Bright Honey-Wood Sales Counter (x = 32..172, y = 122..158)
  drawOutlineRect(ctx, 32, 122, 140, 36, '#CA884A', '#593012');
  ctx.fillStyle = '#F6C682';
  ctx.fillRect(34, 124, 136, 5);
  // Decorative front counter trim panels
  drawOutlineRect(ctx, 38, 132, 38, 22, '#E4A662', '#6B3B18');
  drawOutlineRect(ctx, 82, 132, 38, 22, '#E4A662', '#6B3B18');
  drawOutlineRect(ctx, 126, 132, 40, 22, '#E4A662', '#6B3B18');
  // Red-white bobber & golden coin emblem painted on center panel
  drawPillCircle(ctx, 101, 143, 6, '#38BDF8', '#1E3A8A');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(98, 141, 6, 4);

  // Items neatly displayed ON counter top (y = 109..123)
  // 1. Bright Red & Ivory Tackle Box with brass latch
  drawOutlineRect(ctx, 42, 110, 28, 13, '#EF4444', '#7F1D1D');
  ctx.fillStyle = '#FCA5A5';
  ctx.fillRect(44, 111, 24, 3);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(54, 115, 4, 3);
  // 2. Aqua Bait Jar
  drawOutlineRect(ctx, 80, 111, 18, 12, '#38BDF8', '#0C4A6E');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(82, 113, 6, 7);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(82, 109, 14, 3);
  // 3. Pile of bright cork bobbers & coiled rope
  drawPillCircle(ctx, 114, 118, 4, '#FB7185', '#4C0519');
  drawPillCircle(ctx, 124, 118, 4, '#FACC15', '#713F12');
  drawPillCircle(ctx, 134, 118, 4, '#FFFFFF', '#334155');
  drawOutlineRect(ctx, 146, 113, 18, 10, '#FDE68A', '#78350F');
  ctx.fillStyle = '#D97706';
  ctx.fillRect(148, 116, 14, 2);

  // Right-side Sunny Bamboo Fishing Rod Showcase Rack (x = 186..244)
  drawOutlineRect(ctx, 186, 128, 56, 30, '#C88648', '#593012');
  ctx.fillStyle = '#F5C47E';
  ctx.fillRect(188, 130, 52, 4);
  // 5 Finely Crafted Bamboo & Enamel Fishing Rods with gold ferrules & dangling lines
  const rodStyles = [
    ['#EAB308', '#EF4444'],
    ['#14B8A6', '#FACC15'],
    ['#F97316', '#38BDF8'],
    ['#22C55E', '#FB7185'],
    ['#38BDF8', '#FDE047'],
  ] as const;
  for (let i = 0; i < 5; i++) {
    const rx = 192 + i * 10;
    // Rod shaft
    ctx.fillStyle = '#3B2310';
    ctx.fillRect(rx - 1, 74, 4, 62);
    ctx.fillStyle = rodStyles[i][0];
    ctx.fillRect(rx, 75, 2, 59);
    // Gold reel ring & highlight
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(rx, 76, 1, 45);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(rx - 1, 118, 4, 3);
    // Dangling bobber lure at tip
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(rx + 2, 75, 1, 5 + (i % 3) * 2);
    ctx.fillStyle = rodStyles[i][1];
    ctx.fillRect(rx + 1, 80 + (i % 3) * 2, 3, 3);
  }

  // Vivid Sky-Blue Water Tub with live silver fish splashing on right deck
  drawOutlineRect(ctx, 204, h - 34, 24, 17, '#0EA5E9', '#075985');
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(206, h - 32, 20, 6);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(204, h - 24, 24, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(212, h - 30, 5, 2);

  // Draped white landing net on far right pillar
  drawOutlineRect(ctx, 241, 82, 16, 14, '#E0F2FE', '#0284C7');
  ctx.fillStyle = '#94A3B8';
  for (let ny = 86; ny < 118; ny += 5) {
    ctx.fillRect(242, ny, 14, 1);
  }
  for (let nx = 243; nx <= 255; nx += 4) {
    ctx.fillRect(nx, 85, 1, 33);
  }

  // Golden Sunlit Palm-Thatch Roof with Bright Bamboo Ridge & Aqua-Cream Striped Canopy
  drawOutlineRect(ctx, 8, 18, w - 16, 48, '#D9A44E', '#6B421A');
  // Sunlit straw shingle layers
  const thatchLayers = [
    { y: 20, col: '#F6CC6B', hi: '#FEF08A' },
    { y: 31, col: '#E8B654', hi: '#FDE084' },
    { y: 42, col: '#DAA242', hi: '#F6CA6A' },
    { y: 53, col: '#C98E34', hi: '#E8B454' },
  ];
  for (const layer of thatchLayers) {
    ctx.fillStyle = layer.col;
    ctx.fillRect(10, layer.y, w - 20, 11);
    ctx.fillStyle = layer.hi;
    ctx.fillRect(10, layer.y, w - 20, 2);
    for (let sx = 12; sx < w - 14; sx += 10) {
      ctx.fillStyle = '#8C5820';
      ctx.fillRect(sx, layer.y + 8, 2, 3);
    }
  }
  // Ornate top bamboo ridge pole + golden finials
  drawOutlineRect(ctx, 6, 14, w - 12, 8, '#FACC15', '#713F12');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(8, 15, w - 16, 2);
  drawPillCircle(ctx, 10, 18, 4, '#FDE047', '#713F12');
  drawPillCircle(ctx, w - 10, 18, 4, '#FDE047', '#713F12');

  // Hanging Golden Fish Mascot Emblem above Signboard
  drawPillCircle(ctx, 198, 43, 14, '#0284C7', '#0C4A6E');
  drawPillCircle(ctx, 198, 43, 11, '#38BDF8', '#0284C7');
  // Crisp Pixel Golden Koi inside rooftop badge
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(193, 41, 9, 4);
  ctx.fillStyle = '#F97316';
  ctx.fillRect(195, 40, 6, 5);
  ctx.fillRect(202, 41, 3, 3);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(194, 41, 1, 1);

  // Scalloped Turquoise-and-Ivory Awning Skirt (y = 66..76)
  drawClothAwning(ctx, 12, 65, w - 24, 11, '#22B8CF', '#FFFDF5', '#0E7490');

  // Bright Carved Ocean-Teal Signboard with Golden Letters ("QUẦY CẦN CÂU")
  drawWoodenFasciaSign(
    ctx,
    132,
    74,
    162,
    20,
    'QUẦY CẦN CÂU',
    '#0E7490',
    '#083344',
    '#FEF08A',
    11
  );

  // Warm Glowing Hanging Paper Lantern on Left Eave
  ctx.fillStyle = '#472B1C';
  ctx.fillRect(30, 88, 2, 5);
  drawOutlineRect(ctx, 24, 93, 14, 15, '#FB923C', '#7C2D12');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(27, 96, 8, 9);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(25, 93, 12, 2);
  ctx.fillRect(25, 106, 12, 2);

  return c;
}

// =========================================================================
// 8. ORGANIC LOTUS PONDS, GIẾNG LÀNG, GAZEBOS, TEA HUT, TREES & GARDENS
// =========================================================================

export function buildLotusPondCanvas(w: number, h: number): HTMLCanvasElement {
  const g = new PixelGrid(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const rx = w * 0.46;
  const ry = h * 0.42;

  const bankDark: RGB = [98, 114, 92];
  const bankLight: RGB = [166, 174, 154];
  const waterDeep: RGB = [72, 142, 162];
  const waterMid: RGB = [88, 160, 180];
  const waterLight: RGB = [110, 180, 198];

  // Organic curved pond shoreline using gentle harmonic distortion
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const dx = (px - cx) / rx;
      const dy = (py - cy) / ry;
      const ang = Math.atan2(dy, dx);
      const wobble = 1 + 0.06 * Math.sin(ang * 3 + 0.6) + 0.04 * Math.cos(ang * 5);
      const d = Math.hypot(dx, dy) / wobble;

      if (d <= 1.07 && d > 0.99) {
        g.px(px, py, bankDark);
      } else if (d <= 0.99 && d > 0.93) {
        g.px(px, py, (px + py) % 7 < 3 ? bankLight : bankDark);
      } else if (d <= 0.93) {
        g.px(px, py, d > 0.78 ? waterDeep : d > 0.45 ? waterMid : waterLight);
      }
    }
  }

  // Mossy river stones dotted naturally along rim
  for (let a = 0; a < 22; a++) {
    const ang = (a / 22) * Math.PI * 2;
    const wobble = 1 + 0.06 * Math.sin(ang * 3 + 0.6) + 0.04 * Math.cos(ang * 5);
    const sx = Math.round(cx + Math.cos(ang) * rx * wobble * 0.96);
    const sy = Math.round(cy + Math.sin(ang) * ry * wobble * 0.96);
    g.ellipse(sx, sy, 6 + (a % 3), 4, bankDark);
    g.ellipse(sx - 1, sy - 1, 4 + (a % 2), 3, bankLight);
  }

  // Round notched lotus pads & delicate pink lotus flowers
  const pads: Array<[number, number, boolean]> = [
    [0.22, 0.34, true],
    [0.36, 0.62, false],
    [0.49, 0.36, true],
    [0.64, 0.65, true],
    [0.77, 0.4, false],
    [0.3, 0.72, false],
    [0.71, 0.72, false],
  ];
  for (const [fx, fy, bloom] of pads) {
    const lx = Math.round(w * fx);
    const ly = Math.round(h * fy);
    g.ellipse(lx, ly, 12, 7, [42, 108, 52]);
    g.ellipse(lx, ly - 1, 10, 5, [76, 158, 78]);
    // Notch in lily pad
    g.px(lx + 6, ly, waterMid);
    g.px(lx + 7, ly, waterMid);
    if (bloom) {
      g.ellipse(lx, ly - 5, 5, 3, [224, 122, 158]);
      g.ellipse(lx, ly - 7, 3, 2, [246, 194, 212]);
      g.px(lx, ly - 6, [240, 210, 100]);
    }
  }

  // Clumps of lakeside sedges/cattails at left & right edges
  for (const [rx0, ry0] of [
    [Math.round(w * 0.11), Math.round(h * 0.56)],
    [Math.round(w * 0.87), Math.round(h * 0.52)],
  ]) {
    for (let b = -3; b <= 3; b += 2) {
      g.rect(rx0 + b * 2, ry0 - 16 + Math.abs(b), 2, 16, [58, 120, 56]);
    }
    g.rect(rx0 - 2, ry0 - 18, 3, 5, [120, 74, 38]);
    g.rect(rx0 + 4, ry0 - 16, 3, 5, [120, 74, 38]);
  }

  return g.toCanvas();
}

export function buildVillageWellProp(): HTMLCanvasElement {
  const w = 136;
  const h = 118;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Stone circular apron base
  ctx.fillStyle = '#9BA494';
  ctx.fillRect(10, h - 24, w - 20, 20);
  ctx.fillStyle = '#BDC5B5';
  ctx.fillRect(14, h - 22, w - 28, 16);

  // Wooden canopy posts & tiled well roof
  drawWoodenPorchColumns(ctx, [28, w - 35], 30, h - 20, '#7A482B');
  drawCountrysideTileRoof(ctx, 16, 6, w - 32, 24, '#C45A42');

  // Pulley crossbar & wooden bucket
  ctx.fillStyle = '#4A2B16';
  ctx.fillRect(35, 38, w - 70, 4);
  ctx.fillStyle = '#8F5828';
  ctx.fillRect(w / 2 - 1, 42, 2, 16);
  drawOutlineRect(ctx, w / 2 - 6, 56, 13, 11, '#B67B48', '#3B2010');

  // Laterite stone ("Đá ong") well cylinder
  drawOutlineRect(ctx, 34, h - 42, w - 68, 28, '#9C6240', '#4A2816');
  ctx.fillStyle = '#3B6F85';
  ctx.fillRect(42, h - 38, w - 84, 7);
  // Subtle moss patches
  ctx.fillStyle = '#6FA258';
  ctx.fillRect(36, h - 22, 12, 4);
  ctx.fillRect(w - 50, h - 26, 10, 4);
  return c;
}

export function buildGazeboProp(roofHex = '#C65A42'): HTMLCanvasElement {
  const w = 180;
  const h = 160;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(10, h - 10, w - 20, 10);

  // Raised stone dais
  drawOutlineRect(ctx, 14, h - 22, w - 28, 15, '#CFC8B8', '#544B3E');
  ctx.fillStyle = '#E5DFD2';
  ctx.fillRect(18, h - 20, w - 36, 3);

  drawWoodenPorchColumns(ctx, [24, 62, w - 69, w - 31], 68, h - 20, '#8C322A');
  drawOutlineRect(ctx, 36, h - 36, w - 72, 12, '#B67B48', '#3B2010');
  drawSoftPaperLantern(ctx, w / 2, 68);

  // Double-tier curved pavilion roof
  drawCountrysideTileRoof(ctx, 8, 28, w - 16, 40, roofHex);
  drawCountrysideTileRoof(ctx, 42, 8, w - 84, 22, roofHex);
  return c;
}

export function buildOrchardTeaHutProp(): HTMLCanvasElement {
  const w = 236;
  const h = 156;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(12, h - 10, w - 24, 10);
  drawOutlineRect(ctx, 16, h - 18, w - 32, 12, '#D4C29F', '#5C462A');

  drawWoodenPorchColumns(ctx, [28, w - 35], 74, h - 16, '#96703B');

  // Bamboo tea table + terracotta teapot + two stools
  drawOutlineRect(ctx, w / 2 - 26, h - 36, 52, 16, '#A47E44', '#4A3315');
  drawOutlineRect(ctx, w / 2 - 6, h - 44, 12, 8, '#A64D20', '#451A03');
  drawOutlineRect(ctx, w / 2 - 48, h - 28, 16, 10, '#C2985A', '#4A3315');
  drawOutlineRect(ctx, w / 2 + 32, h - 28, 16, 10, '#C2985A', '#4A3315');

  // Thatch roof (y=12..54) + Clean fascia signboard (y=54..73) — zero roof overlap!
  drawThatchRoof(ctx, 10, 14, w - 20, 40);
  drawOutlineRect(ctx, 20, 54, w - 40, 18, '#6B4223', '#38200E');
  drawWoodenFasciaSign(
    ctx,
    w / 2,
    53,
    116,
    19,
    'CHÒI TRÀ VƯỜN',
    '#6E3824',
    '#38180C',
    '#FCEB9F',
    11
  );
  drawSoftPaperLantern(ctx, 44, 72);
  drawSoftPaperLantern(ctx, w - 44, 72);

  return c;
}

export function buildXomCuiOrderBoardProp(): HTMLCanvasElement {
  const w = 216;
  const h = 166;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft ground shadow
  ctx.fillStyle = 'rgba(22, 44, 18, 0.22)';
  ctx.fillRect(16, h - 11, w - 32, 10);

  // Carved stone plinths & heavy timber columns
  drawOutlineRect(ctx, 22, h - 22, 20, 18, '#A1AA9A', '#3D4439');
  drawOutlineRect(ctx, w - 42, h - 22, 20, 18, '#A1AA9A', '#3D4439');
  drawWoodenPorchColumns(ctx, [28, w - 35], 38, h - 18, '#6B3D20');

  // Decorative wooden lower lattice rail
  drawOutlineRect(ctx, 34, h - 34, w - 68, 8, '#7E4A28', '#3B2010');

  // Grand outer carved wooden Cáo Thị board frame
  drawOutlineRect(ctx, 14, 42, w - 28, 92, '#8D562C', '#3B2010');
  drawOutlineRect(ctx, 22, 62, w - 44, 64, '#CFA268', '#593319');
  // Cedar plank seams inside cork/board backing
  ctx.fillStyle = 'rgba(90, 52, 26, 0.22)';
  ctx.fillRect(23, 82, w - 46, 1);
  ctx.fillRect(23, 104, w - 46, 1);

  // Bold crimson & gold fascia plaque: ĐƠN HÀNG XÓM CỦI
  drawWoodenFasciaSign(
    ctx,
    w / 2,
    37,
    158,
    22,
    'ĐƠN HÀNG XÓM CỦI',
    '#8E261F',
    '#3E130E',
    '#FCEB9F',
    11
  );

  // Four crisp parchment Cáo Thị notices pinned across the wide board
  const slips = [
    { x: 29, y: 68, w: 36, h: 50, bg: '#FAF0D0', accent: '#2E7D6F' },
    { x: 71, y: 66, w: 36, h: 52, bg: '#FFF8E3', accent: '#C45A42' },
    { x: 113, y: 68, w: 36, h: 49, bg: '#F7EFE0', accent: '#D97706' },
    { x: 154, y: 67, w: 34, h: 50, bg: '#FFF6DB', accent: '#0369A1' },
  ];
  for (const s of slips) {
    drawOutlineRect(ctx, s.x, s.y, s.w, s.h, s.bg, '#7D4E24');
    // Red tack pin at top
    ctx.fillStyle = '#C83E37';
    ctx.fillRect(s.x + Math.floor(s.w / 2) - 2, s.y + 2, 4, 4);
    // Colored item title header bar & ink lines
    ctx.fillStyle = s.accent;
    ctx.fillRect(s.x + 5, s.y + 10, s.w - 10, 4);
    ctx.fillStyle = '#6E4726';
    ctx.fillRect(s.x + 5, s.y + 18, s.w - 12, 2);
    ctx.fillRect(s.x + 5, s.y + 24, s.w - 10, 2);
    ctx.fillRect(s.x + 5, s.y + 30, s.w - 14, 2);
    ctx.fillRect(s.x + 5, s.y + 36, s.w - 11, 2);
    // Red official wax seal stamp
    drawPillCircle(ctx, s.x + s.w - 9, s.y + s.h - 9, 3, '#D14338', '#7A1C15');
  }

  // Grand double-eave terracotta tiled roof & upturned ridge finials
  drawCountrysideTileRoof(ctx, 4, 8, w - 8, 32, '#C45A42', '#4A241A', true);
  drawSoftPaperLantern(ctx, 18, 48);
  drawSoftPaperLantern(ctx, w - 18, 48);

  return c;
}

export function buildOxCartProp(): HTMLCanvasElement {
  // Built at 142x78 half-res PixelGrid and upscaled 2x (284x156) for crisp, cohesive village pixel-art!
  const gw = 142;
  const gh = 78;
  const g = new PixelGrid(gw, gh);

  const outline: RGB = [52, 29, 16];
  const oxDark: RGB = [156, 88, 42];
  const oxMid: RGB = [204, 128, 66];
  const oxHi: RGB = [228, 160, 96];
  const oxBelly: RGB = [240, 206, 164];
  const muzzle: RGB = [235, 182, 162];
  const hornCol: RGB = [244, 232, 202];
  const hoofCol: RGB = [60, 40, 28];

  const woodDark: RGB = [110, 64, 32];
  const woodMid: RGB = [158, 98, 52];
  const woodHi: RGB = [194, 130, 74];
  const ironCol: RGB = [66, 62, 58];
  const brassCol: RGB = [232, 190, 74];

  const sackDark: RGB = [174, 138, 86];
  const sackMid: RGB = [212, 180, 126];
  const sackHi: RGB = [234, 210, 162];

  // Ground shadow under cart (ox shadow is drawn dynamically with breathing)
  g.ellipse(98, 70, 34, 5, [24, 52, 20], 60);

  // 1. Far-side cart wheel hint behind cart bed
  g.ellipse(76, 60, 10, 10, [48, 28, 14]);
  g.ellipse(76, 60, 7, 7, [0, 0, 0], 0);

  // 2. Cart wooden cargo & overflowing produce (drawn behind cart side rails)
  // Large tied rice/grain burlap sacks on right half
  g.ellipse(115, 34, 10, 12, outline);
  g.ellipse(115, 34, 9, 11, sackDark);
  g.ellipse(114, 32, 8, 9, sackMid);
  g.ellipse(113, 29, 5, 5, sackHi);
  g.rect(111, 20, 8, 4, outline); // tied sack neck
  g.rect(112, 21, 6, 2, sackMid);
  g.rect(112, 24, 6, 1, woodDark); // tie rope

  g.ellipse(99, 36, 9, 11, outline);
  g.ellipse(99, 36, 8, 10, sackDark);
  g.ellipse(98, 34, 7, 8, sackMid);
  g.ellipse(97, 31, 4, 4, sackHi);
  g.rect(95, 23, 7, 4, outline);
  g.rect(96, 24, 5, 2, sackHi);
  g.rect(96, 27, 5, 1, woodDark);

  // Woven bamboo produce basket on left cargo bed overflowing with tomatoes, carrots & corn
  g.rect(68, 35, 22, 13, outline);
  g.rect(69, 36, 20, 11, [196, 150, 84]);
  for (let bx = 71; bx < 88; bx += 4) {
    g.rect(bx, 37, 2, 9, [152, 110, 56]);
  }
  // Red tomatoes & golden corn & leafy greens
  g.ellipse(73, 34, 4, 3, [140, 26, 22]);
  g.ellipse(73, 34, 3, 2, [226, 56, 48]);
  g.px(72, 33, [252, 152, 142]);
  g.ellipse(79, 33, 4, 3, [140, 26, 22]);
  g.ellipse(79, 33, 3, 2, [238, 72, 56]);
  g.ellipse(85, 34, 4, 3, [156, 104, 18]);
  g.ellipse(85, 34, 3, 2, [242, 198, 56]);
  g.ellipse(82, 29, 5, 3, [44, 128, 52]);
  g.ellipse(82, 28, 3, 2, [86, 182, 74]);

  // Ripe orange pumpkin resting by the back rail
  g.ellipse(126, 39, 6, 5, [120, 44, 12]);
  g.ellipse(126, 39, 5, 4, [236, 102, 28]);
  g.ellipse(125, 38, 3, 3, [250, 146, 52]);
  g.rect(125, 33, 2, 2, [34, 120, 44]);

  // Animated living village cow/ox & cart shafts are rendered dynamically in drawShopAnimatedAccent!
  void oxDark;
  void oxMid;
  void oxHi;
  void oxBelly;
  void muzzle;
  void hornCol;
  void hoofCol;

  // 4. Rustic Wooden Slatted Cart Body (x = 62..136)
  // Main frame box
  g.rect(62, 43, 74, 19, outline);
  g.rect(63, 44, 72, 17, woodDark);
  // Top & mid horizontal wooden side planks
  g.rect(63, 44, 72, 4, woodMid);
  g.rect(63, 45, 72, 1, woodHi);
  g.rect(63, 51, 72, 4, woodMid);
  g.rect(63, 52, 72, 1, woodHi);
  // Vertical wooden ribs & chamfered corner posts
  for (const sx of [62, 80, 98, 116, 132]) {
    g.rect(sx, 40, 4, 22, outline);
    g.rect(sx + 1, 41, 2, 20, woodMid);
    g.rect(sx + 1, 41, 1, 18, woodHi);
  }
  // Small painted cart plaque in center
  g.rect(86, 48, 24, 8, outline);
  g.rect(87, 49, 22, 6, [246, 234, 204]);
  g.rect(91, 51, 14, 2, [142, 38, 31]);

  // 5. Crisp Pixel-Art Circular Spoked Wheels (transparent open spokes!)
  for (const wx of [79, 118]) {
    const wy = 60;
    // Draw wheel spokes cleanly inside radius 10
    for (let d = -9; d <= 9; d++) {
      g.px(wx, wy + d, woodMid);
      g.px(wx - 1, wy + d, woodDark);
      g.px(wx + d, wy, woodMid);
      g.px(wx + d, wy - 1, woodDark);
      const dd = Math.round(d * 0.72);
      g.px(wx + dd, wy + dd, woodDark);
      g.px(wx + dd, wy - dd, woodDark);
    }
    // Outer circular iron tire & wooden felloe ring
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        const r2 = dx * dx + dy * dy;
        if (r2 <= 144 && r2 >= 110) {
          g.px(wx + dx, wy + dy, outline);
        } else if (r2 < 110 && r2 >= 82) {
          g.px(wx + dx, wy + dy, ironCol);
        } else if (r2 < 82 && r2 >= 56) {
          g.px(wx + dx, wy + dy, dx + dy < 0 ? woodHi : woodMid);
        } else if (r2 < 56 && r2 >= 44) {
          g.px(wx + dx, wy + dy, outline);
        }
      }
    }
    // Center axle hub
    g.ellipse(wx, wy, 3, 3, outline);
    g.ellipse(wx, wy, 2, 2, brassCol);
  }

  // Upscale 2x nearest-neighbor to 284x156
  const small = g.toCanvas();
  const out = createCanvas(gw * 2, gh * 2);
  const oCtx = out.getContext('2d')!;
  oCtx.imageSmoothingEnabled = false;
  oCtx.drawImage(small, 0, 0, out.width, out.height);
  return out;
}

export function buildCountrysideLanternPostProp(): HTMLCanvasElement {
  const w = 44;
  const h = 96;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft ground shadow
  ctx.fillStyle = 'rgba(22, 44, 18, 0.2)';
  ctx.fillRect(12, h - 7, 20, 6);

  // Mossy countryside stone plinth
  drawOutlineRect(ctx, 14, h - 18, 16, 14, '#92998E', '#3A4038');
  ctx.fillStyle = '#6FA258';
  ctx.fillRect(15, h - 9, 6, 3);

  // Sturdy bamboo/timber vertical post with horizontal hanging arm
  drawOutlineRect(ctx, 19, 14, 6, h - 30, '#784A29', '#38200E');
  ctx.fillStyle = '#99643C';
  ctx.fillRect(20, 16, 2, h - 34);
  // Diagonal brace & hanging arm
  drawOutlineRect(ctx, 18, 12, 22, 5, '#6B4022', '#38200E');
  ctx.fillStyle = '#523018';
  ctx.fillRect(25, 17, 5, 3);
  ctx.fillRect(25, 20, 3, 3);

  // Hanging cord
  ctx.fillStyle = '#38200E';
  ctx.fillRect(34, 17, 2, 5);

  // Warm Vietnamese countryside tiled-cap bamboo paper lantern
  drawOutlineRect(ctx, 27, 21, 16, 4, '#C45A42', '#4A241A');
  drawOutlineRect(ctx, 29, 25, 12, 14, '#FDE68A', '#78350F');
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(32, 27, 6, 9);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(31, 39, 8, 2);
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(34, 41, 2, 4); // Tiny red tassel

  return c;
}

export function buildWoodenUtilityPoleProp(): HTMLCanvasElement {
  const w = 38;
  const h = 114;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft ground shadow
  ctx.fillStyle = 'rgba(22, 44, 18, 0.2)';
  ctx.fillRect(10, h - 7, 18, 6);

  // Collar base stone
  drawOutlineRect(ctx, 13, h - 16, 12, 12, '#8B9287', '#394037');

  // Tall weathered wooden pole (NO power wires anywhere!)
  drawOutlineRect(ctx, 15, 10, 8, h - 24, '#6E472B', '#331E10');
  ctx.fillStyle = '#8C5D3B';
  ctx.fillRect(16, 12, 3, h - 28);
  // Subtle wood grain & iron band near top
  ctx.fillStyle = '#4B301C';
  ctx.fillRect(16, 26, 6, 2);
  ctx.fillRect(16, 56, 6, 2);
  ctx.fillRect(16, 82, 6, 2);

  // Wooden crossarm ("Xà gỗ") & two tiny porcelain insulators (no wires!)
  drawOutlineRect(ctx, 6, 16, 26, 5, '#7D5132', '#331E10');
  drawOutlineRect(ctx, 8, 12, 4, 4, '#E8EEF2', '#475569');
  drawOutlineRect(ctx, 26, 12, 4, 4, '#E8EEF2', '#475569');

  // Compact enamel countryside cone lamp mounted directly on the pole
  ctx.fillStyle = '#331E10';
  ctx.fillRect(18, 24, 9, 2);
  drawOutlineRect(ctx, 22, 26, 11, 4, '#3F6212', '#1A2E05');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(25, 30, 5, 4);

  return c;
}

/**
 * Rebuilt using PixelGrid (just like Cây Đa!) for cohesive organic foliage & blossoms.
 */
export function buildBloomingTreeProp(
  variant: 'phuong' | 'hoa_su' | 'mango' | 'willow'
): HTMLCanvasElement {
  // True Desert-grade Pixel HD (86x90 native -> 2x 172x180) with organic dithered multi-tuft foliage & knotted bark!
  const gw = 86;
  const gh = 90;
  const g = new PixelGrid(gw, gh);
  const cx = 43;
  const baseY = 82;

  g.ellipse(cx, baseY + 2, 22, 5, [24, 54, 20], 75);

  const barkOut: RGB = [52, 30, 18];
  const barkDark: RGB = [94, 58, 34];
  const barkMid: RGB = [132, 84, 48];
  const barkHi: RGB = [168, 114, 68];

  // Buttress roots & gnarled trunk
  for (const [dx, col] of [[-7, barkHi], [-2, barkMid], [4, barkDark], [8, barkDark]] as const) {
    g.line(cx + Math.round(dx * 0.4), baseY - 6, cx + dx, baseY + 2, barkOut, 3);
    g.line(cx + Math.round(dx * 0.4), baseY - 6, cx + dx, baseY + 1, col, 2);
  }
  for (let y = 38; y <= baseY; y++) {
    const t = (y - 38) / (baseY - 38);
    const hw = Math.round(3 + t * t * 3.5);
    const curve = Math.round(Math.sin(t * Math.PI) * (variant === 'hoa_su' ? -2 : 1));
    g.rect(cx + curve - hw - 1, y, hw * 2 + 3, 1, barkOut);
    for (let x = cx + curve - hw; x <= cx + curve + hw; x++) {
      const rel = (x - (cx + curve)) / Math.max(1, hw);
      g.px(x, y, rel < -0.35 ? barkHi : rel < 0.35 ? barkMid : barkDark);
    }
  }
  // Primary fork branches
  g.line(cx, 44, cx - 15, 30, barkOut, 4);
  g.line(cx, 44, cx - 15, 30, barkDark, 2);
  g.line(cx, 43, cx + 16, 29, barkOut, 4);
  g.line(cx, 43, cx + 16, 29, barkDark, 2);

  if (variant === 'willow') {
    const wMask = new Uint8Array(gw * gh);
    const lobes: Array<[number, number, number, number]> = [
      [cx - 18, 28, 14, 10],
      [cx + 18, 28, 14, 10],
      [cx, 20, 22, 13],
      [cx, 30, 24, 12],
    ];
    for (const [tx, ty, rx, ry] of lobes) {
      for (let y = Math.max(2, ty - ry - 2); y <= Math.min(gh - 12, ty + ry + 2); y++) {
        for (let x = Math.max(2, tx - rx - 2); x <= Math.min(gw - 3, tx + rx + 2); x++) {
          const d = Math.hypot((x - tx) / rx, (y - ty) / ry);
          if (d <= 0.94 || (d <= 1.06 && hash2d(x, y) > 0.44)) wMask[y * gw + x] = 1;
        }
      }
    }
    for (let y = 2; y < gh - 10; y++) {
      for (let x = 2; x < gw - 2; x++) {
        if (wMask[y * gw + x]) {
          const n = hash2d(x, y);
          g.px(x, y, y < 22 && n > 0.35 ? [124, 194, 108] : n > 0.45 ? [82, 152, 76] : [52, 108, 52]);
        } else if (
          wMask[y * gw + x - 1] || wMask[y * gw + x + 1] || wMask[(y - 1) * gw + x] || wMask[(y + 1) * gw + x]
        ) {
          g.px(x, y, [32, 70, 34]);
        }
      }
    }
    // Cascading Pixel HD weeping willow strands
    for (let lx = 15; lx <= 71; lx += 4) {
      const len = 18 + ((lx * 11) % 20);
      const col: RGB = lx % 8 === 0 ? [116, 186, 98] : [76, 144, 72];
      for (let fy = 31; fy < 31 + len; fy++) {
        const sway = Math.round(Math.sin((fy - 31) * 0.22 + lx) * 1.4);
        g.px(lx + sway, fy, [38, 84, 38]);
        g.px(lx + sway + 1, fy, col);
      }
    }
    return g.toScaledCanvas(2);
  }

  const leafOut: RGB = [28, 66, 26];
  const leafDark: RGB = [52, 112, 44];
  const leafMid: RGB = [84, 152, 62];
  const leafBright: RGB = [122, 188, 80];
  const leafSun: RGB = [156, 212, 102];

  const tufts: Array<[number, number, number, number]> =
    variant === 'phuong'
      ? [
          [cx - 24, 31, 13, 9],
          [cx + 24, 31, 13, 9],
          [cx - 12, 22, 16, 11],
          [cx + 12, 22, 16, 11],
          [cx, 16, 18, 11],
          [cx, 32, 23, 11],
        ]
      : [
          [cx - 19, 32, 13, 10],
          [cx + 19, 32, 13, 10],
          [cx - 10, 21, 15, 11],
          [cx + 10, 21, 15, 11],
          [cx, 15, 16, 11],
          [cx, 30, 19, 12],
        ];

  const cMask = new Uint8Array(gw * gh);
  for (const [tx, ty, rx, ry] of tufts) {
    for (let y = Math.max(2, ty - ry - 3); y <= Math.min(gh - 12, ty + ry + 3); y++) {
      for (let x = Math.max(2, tx - rx - 3); x <= Math.min(gw - 3, tx + rx + 3); x++) {
        const dx = (x - tx) / rx;
        const dy = (y - ty) / ry;
        const ang = Math.atan2(dy, dx);
        const bumps = 1 + 0.13 * Math.sin(ang * 7 + tx) + 0.08 * Math.cos(ang * 11);
        const d = Math.hypot(dx, dy) / bumps;
        if (d <= 0.95 || (d <= 1.07 && hash2d(x, y) > 0.45)) cMask[y * gw + x] = 1;
      }
    }
  }
  for (let y = 1; y < gh - 10; y++) {
    for (let x = 1; x < gw - 1; x++) {
      if (cMask[y * gw + x]) {
        const n = hash2d(x, y);
        let bestTop = 9;
        for (const [tx, ty, rx, ry] of tufts) {
          const d = Math.hypot((x - tx) / rx, (y - ty) / ry);
          if (d < 1.08) {
            const score = ((y - ty) / ry) * 0.72 + ((x - tx) / rx) * 0.35 + d * 0.25;
            if (score < bestTop) bestTop = score;
          }
        }
        g.px(
          x,
          y,
          bestTop < -0.16 && n > 0.24
            ? n > 0.72 ? leafSun : leafBright
            : bestTop < 0.24
              ? n > 0.76 ? leafBright : leafMid
              : bestTop < 0.56
                ? n > 0.65 ? leafMid : leafDark
                : leafDark
        );
      } else if (
        cMask[y * gw + x - 1] || cMask[y * gw + x + 1] || cMask[(y - 1) * gw + x] || cMask[(y + 1) * gw + x]
      ) {
        g.px(x, y, leafOut);
      }
    }
  }

  if (variant === 'phuong') {
    for (const [fx, fy] of [[21, 27], [32, 16], [44, 12], [55, 20], [64, 28], [30, 32], [49, 30], [38, 24]]) {
      g.ellipse(fx, fy, 4, 3, [185, 32, 28]);
      g.ellipse(fx - 1, fy - 1, 3, 2, [239, 68, 68]);
      g.px(fx - 1, fy - 1, [252, 165, 165]);
      g.px(fx + 1, fy, [250, 204, 21]);
    }
  } else if (variant === 'hoa_su') {
    for (const [fx, fy] of [[26, 29], [34, 19], [46, 16], [56, 25], [39, 31], [50, 32], [29, 23]]) {
      g.rect(fx - 1, fy - 1, 3, 3, [244, 114, 182]);
      g.px(fx, fy, [255, 251, 242]);
      g.px(fx - 1, fy, [255, 251, 242]);
      g.px(fx, fy - 1, [254, 240, 138]);
    }
  } else if (variant === 'mango') {
    for (const [fx, fy] of [[27, 32], [35, 24], [49, 26], [42, 34], [57, 32], [44, 18]]) {
      g.rect(fx - 1, fy - 1, 3, 4, [120, 68, 16]);
      g.rect(fx - 1, fy, 2, 3, [234, 179, 8]);
      g.px(fx - 1, fy, [254, 240, 138]);
    }
  }

  return g.toScaledCanvas(2);
}

export function buildFlowerGardenBedProp(variant: 'sunflower' | 'mixed'): HTMLCanvasElement {
  const w = variant === 'sunflower' ? 228 : 124;
  const h = variant === 'sunflower' ? 116 : 114;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Low bamboo-and-timber countryside garden border
  drawOutlineRect(ctx, 4, 14, w - 8, h - 20, '#8C5B35', '#472B1C');
  drawOutlineRect(ctx, 10, 20, w - 20, h - 32, '#629E4D', '#3D6E2E');

  if (variant === 'sunflower') {
    for (let fy = 36; fy < h - 20; fy += 30) {
      for (let fx = 24; fx < w - 24; fx += 28) {
        ctx.fillStyle = '#336E2C';
        ctx.fillRect(fx - 1, fy - 7, 3, 13);
        ctx.fillStyle = '#5CA84E';
        ctx.fillRect(fx - 5, fy - 2, 4, 3);
        ctx.fillRect(fx + 2, fy - 3, 4, 3);
        drawPillCircle(ctx, fx, fy - 12, 6, '#E8C048', '#6B4816');
        drawPillCircle(ctx, fx, fy - 12, 3, '#78421A', '#4A260C');
      }
    }
  } else {
    const cols = ['#E594A6', '#EAD078', '#E09668', '#B8A0D4'];
    for (let fy = 32; fy < h - 20; fy += 24) {
      for (let fx = 24; fx < w - 22; fx += 24) {
        ctx.fillStyle = '#448E3A';
        ctx.fillRect(fx - 5, fy - 3, 11, 7);
        drawPillCircle(ctx, fx, fy - 5, 3, cols[((fx + fy) >> 3) % cols.length], '#3B5E2E');
      }
    }
  }
  return c;
}

export function buildShopSpriteBySpec(spec: VillageShopSpec): HTMLCanvasElement {
  switch (spec.id) {
    case 'tram_thu_cung':
      return buildPetStationProp();
    case 'tiem_do_choi':
      return buildToyShopProp();
    case 'tiem_toc_chi_hai':
      return buildHairSalonProp();
    case 'sai_gon_tan_thoi':
      return buildSaigonBoutiqueProp();
    case 'tram_y_te':
      return buildMedicalClinicProp();
    case 'quay_can_cau':
      return buildFishingTackleShopProp();
  }
}

export function drawLotusPondRipples(
  ctx: CanvasRenderingContext2D,
  tick: number,
  camX: number,
  viewW: number
) {
  const minX = camX - 180;
  const maxX = camX + viewW + 180;
  const phase = tick * 0.0024;
  for (const [px0, pw] of [
    [496, 430],
    [2770, 374],
  ]) {
    if (px0 + pw < minX || px0 > maxX) continue;
    for (let i = 0; i < 6; i++) {
      const rx =
        px0 + 68 + ((i * 54) % (pw - 140)) + Math.round(Math.sin(phase + i) * 5);
      const ry = 908 + ((i * 21) % 88);
      ctx.fillStyle = 'rgba(232, 248, 252, 0.5)';
      ctx.fillRect(rx, ry, 14, 2);
    }
  }
}

const oxSpriteCache = new Map<string, HTMLCanvasElement>();

function getPixelOxFrame(
  breath: number,
  chew: number,
  blink: boolean,
  tailShift: number,
  earDrop: number,
  stepLift: number
): HTMLCanvasElement {
  const key = `${breath}_${chew}_${blink ? 1 : 0}_${tailShift}_${earDrop}_${stepLift}`;
  const cached = oxSpriteCache.get(key);
  if (cached) return cached;

  // 72x78 half-res PixelGrid -> upscaled 2x (144x156) to match buildOxCartProp's exact 2px pixel scale!
  const gw = 72;
  const gh = 78;
  const g = new PixelGrid(gw, gh);

  const outline: RGB = [52, 29, 16];
  const oxDark: RGB = [156, 88, 42];
  const oxMid: RGB = [208, 130, 66];
  const oxHi: RGB = [232, 166, 104];
  const cream: RGB = [250, 240, 214];
  const muzzleFill: RGB = [244, 186, 174];
  const muzzleHi: RGB = [252, 210, 200];
  const nostril: RGB = [148, 72, 60];
  const hornFill: RGB = [246, 236, 208];
  const hoofFill: RGB = [74, 50, 36];
  const woodDark: RGB = [110, 64, 32];
  const woodMid: RGB = [158, 98, 52];
  const woodHi: RGB = [194, 130, 74];
  const brass: RGB = [236, 196, 78];

  const by = breath; // 0 or 1 subtle breathing bob

  // 1. Soft pixel ground shadow beneath cow
  g.ellipse(34, 70, 20, 3, [24, 52, 20], 60);

  // 2. Straight wooden cart shaft connecting yoke to cart body (cart starts at x = 62)
  g.rect(25, 45, 41, 3, outline);
  g.rect(26, 46, 40, 1, woodMid);

  // 3. Far-side legs (straight, solid, darkened for clear depth!)
  // Front-far leg (x=25..28)
  g.rect(25, 53, 4, 15, outline);
  g.rect(26, 53, 2, 13, oxDark);
  g.rect(26, 66, 2, 1, hoofFill);
  // Back-far leg (x=46..49)
  g.rect(46, 53, 4, 15, outline);
  g.rect(47, 53, 2, 13, oxDark);
  g.rect(47, 66, 2, 1, hoofFill);

  // 4. Tail hanging from rump with gentle pixel sway
  const tx = 52 + tailShift;
  g.rect(50, 39 + by, 2, 3, outline);
  g.rect(tx - 1, 41 + by, 3, 14, outline);
  g.rect(tx, 41 + by, 1, 13, oxDark);
  // Fluffy tail tuft
  g.rect(tx - 1, 54 + by, 3, 4, outline);
  g.rect(tx, 55 + by, 1, 2, [96, 52, 28]);

  // 5. Plump Pixel Cow Torso (x=20..51, y=37..55)
  g.rect(20, 37 + by, 31, 18, outline);
  g.rect(22, 36 + by, 9, 2, outline); // gentle shoulder crest
  g.rect(21, 38 + by, 29, 16, oxMid);
  g.rect(23, 37 + by, 7, 2, oxMid);
  // Top highlight & creamy dairy belly
  g.rect(23, 38 + by, 23, 2, oxHi);
  g.rect(22, 51 + by, 26, 3, cream);
  // Cute cream patches on flank & shoulder
  g.rect(36, 42 + by, 7, 5, cream);
  g.rect(37, 41 + by, 5, 7, cream);
  g.rect(28, 40 + by, 4, 4, cream);

  // 6. Near-side sturdy straight legs (NO weird bent knees, seamless fill inside outline!)
  const fl = stepLift;
  // Front-near leg outline then continuous fill
  g.rect(20, 51 + Math.floor(by * 0.5), 6, 9 - fl, outline);
  g.rect(21, 58 - fl, 4, 12, outline);
  g.rect(21, 51 + Math.floor(by * 0.5), 4, 8 - fl, oxMid);
  g.rect(22, 57 - fl, 2, 10, oxMid);
  g.rect(22, 67 - fl, 2, 2, hoofFill);

  // Back-near leg outline then continuous fill
  g.rect(41, 49 + Math.floor(by * 0.5), 7, 10, outline);
  g.rect(42, 57, 5, 13, outline);
  g.rect(42, 49 + Math.floor(by * 0.5), 5, 9, oxMid);
  g.rect(43, 56, 3, 11, oxMid);
  g.rect(43, 67, 3, 2, hoofFill);

  // 7. Wooden shoulder yoke + cute brass cowbell
  g.rect(22, 34 + by, 4, 16, outline);
  g.rect(23, 35 + by, 2, 14, woodDark);
  g.rect(23, 36 + by, 1, 11, woodHi);
  g.px(24, 46 + by, woodMid);
  // Dewlap & hanging cowbell under throat
  g.rect(18, 47 + by, 4, 5, outline);
  g.rect(19, 48 + by, 2, 3, cream);
  g.rect(17, 51 + by, 4, 4, outline);
  g.rect(18, 52 + by, 2, 2, brass);

  // 8. Friendly Cute Pixel Cow Head (x=5..22, y=28..48)
  const hy = by;
  // Far ear & horn
  g.rect(7, 34 + hy, 3, 3, outline);
  g.rect(8, 35 + hy, 1, 1, oxDark);
  // Curved little ivory horns (cute & rounded)
  g.rect(9, 28 + hy, 3, 5, outline);
  g.rect(10, 29 + hy, 1, 4, hornFill);
  g.rect(17, 28 + hy, 3, 5, outline);
  g.rect(18, 29 + hy, 1, 4, hornFill);

  // Main head block (warm rounded square)
  g.rect(8, 32 + hy, 13, 12, outline);
  g.rect(9, 33 + hy, 11, 10, oxMid);
  g.rect(10, 33 + hy, 8, 2, oxHi);
  // Cream forehead blaze cleanly separated from eye
  g.rect(13, 34 + hy, 3, 4, cream);

  // Floppy near ear (twitches 1px)
  g.rect(19, 34 + hy + earDrop, 5, 4, outline);
  g.rect(20, 35 + hy + earDrop, 3, 2, oxMid);

  // Gentle cute 2x2 pixel eye (warm dark eye + tiny 1px sparkle, NEVER scary white!)
  if (blink) {
    g.rect(10, 37 + hy, 3, 1, outline);
  } else {
    g.rect(10, 36 + hy, 2, 2, [34, 18, 10]);
    g.px(10, 36 + hy, [255, 255, 255]);
  }

  // Broad rosy cow muzzle (shifts 1px down when chewing)
  const my = 40 + hy + chew;
  g.rect(5, my, 11, 7, outline);
  g.rect(6, my + 1, 9, 5, muzzleFill);
  g.rect(7, my + 1, 6, 1, muzzleHi);
  // Two tiny nostrils + subtle smiling lip
  g.px(7, my + 3, nostril);
  g.px(11, my + 3, nostril);
  g.rect(8, my + 5, 3, 1, nostril);

  // Upscale 2x nearest-neighbor so every pixel aligns crisply with the cart!
  const small = g.toCanvas();
  const out = createCanvas(gw * 2, gh * 2);
  const oCtx = out.getContext('2d')!;
  oCtx.imageSmoothingEnabled = false;
  oCtx.drawImage(small, 0, 0, out.width, out.height);
  oxSpriteCache.set(key, out);
  return out;
}

function drawAnimatedVillageOx(ctx: CanvasRenderingContext2D, tick: number) {
  const ox = 1796;
  const oy = 548;

  const breath = Math.sin(tick * 0.0024) > 0.35 ? 1 : 0;
  const chew = tick % 2600 < 950 && Math.floor(tick / 190) % 2 === 0 ? 1 : 0;
  const blink = tick % 3900 < 150;
  const tailWave = Math.sin(tick * 0.0042);
  const tailShift = tailWave > 0.45 ? 1 : tailWave < -0.45 ? -1 : 0;
  const earDrop = tick % 5100 < 220 ? 1 : 0;
  const stepLift = tick % 4800 < 260 ? 1 : 0;

  const sprite = getPixelOxFrame(breath, chew, blink, tailShift, earDrop, stepLift);
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, ox, oy);
  ctx.imageSmoothingEnabled = prevSmooth;
}

const HAIR_SALON = XOM_CUI_SHOPS.find((s) => s.id === 'tiem_toc_chi_hai')!;
const TOY_SHOP = XOM_CUI_SHOPS.find((s) => s.id === 'tiem_do_choi')!;
const CLINIC_SHOP = XOM_CUI_SHOPS.find((s) => s.id === 'tram_y_te')!;
const TACKLE_SHOP = XOM_CUI_SHOPS.find((s) => s.id === 'quay_can_cau')!;

export function drawShopAnimatedAccent(
  ctx: CanvasRenderingContext2D,
  propId: string,
  tick: number
) {
  if (propId === 'ox_cart') {
    drawAnimatedVillageOx(ctx, tick);
  } else if (propId === 'tiem_toc_chi_hai') {
    const bx = HAIR_SALON.x + 21;
    const by = HAIR_SALON.y + 125;
    const offset = Math.floor(tick / 120) % 12;
    for (let row = 0; row < 34; row += 3) {
      const band = Math.floor((row + offset) / 4) % 3;
      ctx.fillStyle =
        band === 0 ? '#C84E48' : band === 1 ? '#F7F3EA' : '#4E7D96';
      ctx.fillRect(bx, by + row, 11, 3);
    }
  } else if (propId === 'tiem_do_choi') {
    const spin = Math.floor(tick / 150) % 2;
    for (const [px, py] of [
      [TOY_SHOP.x + 239, TOY_SHOP.y + 120],
      [TOY_SHOP.x + 250, TOY_SHOP.y + 118],
    ]) {
      ctx.fillStyle = spin === 0 ? '#C84E48' : '#537A96';
      ctx.fillRect(px - 3, py - 2, 4, 3);
      ctx.fillRect(px + 1, py + 1, 4, 3);
      ctx.fillStyle = spin === 0 ? '#E8C048' : '#6AA86E';
      ctx.fillRect(px + 1, py - 2, 4, 3);
      ctx.fillRect(px - 3, py + 1, 4, 3);
    }
  } else if (propId === 'toy_pinwheels_right') {
    const spin = Math.floor(tick / 140) % 2;
    for (const [px, py, cA, cB] of [
      [1396 + 20, 696 - 68, '#EF4444', '#FACC15'] as const,
      [1396 + 38, 696 - 80, '#38BDF8', '#F472B6'] as const,
      [1396 + 56, 696 - 64, '#22C55E', '#FB923C'] as const,
    ]) {
      ctx.fillStyle = spin === 0 ? cA : cB;
      ctx.fillRect(px - 5, py - 4, 5, 4);
      ctx.fillRect(px + 1, py + 1, 5, 4);
      ctx.fillStyle = spin === 0 ? cB : cA;
      ctx.fillRect(px + 1, py - 4, 5, 4);
      ctx.fillRect(px - 5, py + 1, 5, 4);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(px - 1, py - 1, 3, 3);
    }
  } else if (propId === 'tram_y_te') {
    // Gentle rising herbal tea steam wisps above healing pergola tea table
    const tx = CLINIC_SHOP.x + 318;
    const ty = CLINIC_SHOP.y + CLINIC_SHOP.h - 46;
    for (let i = 0; i < 2; i++) {
      const p = ((tick * 0.0007 + i * 0.5) % 1);
      const sy = Math.round(ty - p * 16);
      const sx = Math.round(tx + Math.sin(p * Math.PI * 2 + i) * 3);
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.55);
      ctx.fillStyle = '#ECFDF5';
      ctx.fillRect(sx, sy, 3, 3);
      ctx.restore();
    }
  } else if (propId === 'quay_can_cau') {
    // Warm sunlit shimmer on lantern & lively splash glint in bait tub
    const pulse = 0.55 + 0.45 * Math.sin(tick * 0.005);
    ctx.save();
    ctx.globalAlpha = pulse * 0.45;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(TACKLE_SHOP.x + 25, TACKLE_SHOP.y + 94, 12, 13);
    ctx.restore();
    // Subtle fish splash shimmer in the right-side aqua tub
    const splashX = TACKLE_SHOP.x + 208 + Math.floor(tick / 260) % 10;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(splashX, TACKLE_SHOP.y + TACKLE_SHOP.h - 31, 4, 2);
  } else if (propId === 'forge_stall') {
    // Flickering forge fire inside hearth arch + rising cozy chimney smoke + warm sparks
    const fx = FORGE_STALL.x + 36;
    const fy = FORGE_STALL.y + 114;
    const flicker = Math.sin(tick * 0.012);
    const flameH = flicker > 0.2 ? 15 : flicker < -0.2 ? 10 : 13;
    ctx.fillStyle = '#F97316';
    ctx.fillRect(fx, fy + (16 - flameH), 30, flameH);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(fx + 5, fy + (16 - flameH + 3), 20, Math.max(4, flameH - 4));
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(fx + 9, fy + 10, 12, 5);

    // Subtle rising chimney smoke puffs
    const cx = FORGE_STALL.x + 48;
    const cy = FORGE_STALL.y + 2;
    for (let i = 0; i < 3; i++) {
      const p = ((tick * 0.00055 + i * 0.33) % 1);
      const puffY = Math.round(cy - p * 30);
      const puffX = Math.round(cx + Math.sin(p * Math.PI * 2 + i) * 5 + p * 8);
      const sz = Math.round(6 + p * 6);
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.45);
      ctx.fillStyle = '#E7E5E4';
      ctx.fillRect(puffX - Math.floor(sz / 2), puffY - Math.floor(sz / 2), sz, sz);
      ctx.restore();
    }
  }
}
