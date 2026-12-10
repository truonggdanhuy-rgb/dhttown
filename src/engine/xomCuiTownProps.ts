import {
  FORGE_STALL,
  POT_SHOP_STALL,
  SHOWROOM_STALL,
  UPGRADE_STALL,
  VillageShopSpec,
  XOM_CUI_SHOPS,
} from './xomCuiWorld';
import { drawSanrioStreetAnimatedEffects } from './sanrioStoreProps';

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
  // Crisp eave soffit shadow strictly flush under the widest bottom tile row (zero side protrusion!)
  ctx.fillStyle = outlineHex;
  ctx.fillRect(x + 2, y + rows * rowH, Math.max(0, w - 4), 2);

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
 * Crisp Pixel HD Rooftop Emblems (rendered via PixelGrid -> 2x nearest-neighbor)
 */
function buildHdRooftopEmblem(
  kind: 'pet' | 'toy' | 'salon' | 'boutique' | 'clinic' | 'tackle'
): HTMLCanvasElement {
  if (kind === 'toy') {
    // 22x13 -> 44x26 Pixel HD Toy & Accessory Crest: golden gift box topped with royal mini crown & star gem
    const g = new PixelGrid(22, 13);
    const out: RGB = [68, 34, 14];
    const goldDark: RGB = [194, 134, 34];
    const goldMid: RGB = [245, 184, 52];
    const goldHi: RGB = [254, 240, 138];
    const ribOut: RGB = [122, 20, 42];
    const ribDark: RGB = [190, 34, 72];
    const ribMid: RGB = [236, 72, 128];
    const ribHi: RGB = [252, 207, 232];

    // Tiny royal golden crown & ruby gem crest above bow
    g.rect(7, 1, 8, 3, out);
    g.px(7, 0, goldHi);
    g.px(11, 0, goldHi);
    g.px(14, 0, goldHi);
    g.rect(8, 2, 6, 1, goldMid);
    g.px(11, 2, ribMid);

    // Sculpted bow loops & pastel-pink satin ribbon
    g.ellipse(7, 4, 2.5, 1.5, ribOut);
    g.ellipse(14, 4, 2.5, 1.5, ribOut);
    g.rect(6, 4, 2, 1, ribMid);
    g.rect(13, 4, 2, 1, ribMid);
    g.px(6, 3, ribHi);
    g.px(14, 3, ribHi);
    g.rect(9, 4, 4, 2, ribOut);
    g.rect(10, 4, 2, 1, ribHi);

    // Gift box lid & body
    g.rect(4, 5, 14, 3, out);
    g.rect(5, 6, 12, 1, goldHi);
    g.rect(5, 8, 12, 5, out);
    g.rect(6, 8, 10, 4, goldMid);
    g.rect(6, 8, 10, 1, goldDark);
    g.rect(6, 9, 2, 3, goldHi);
    g.rect(14, 9, 2, 3, goldDark);

    // Vertical & horizontal satin ribbon
    g.rect(9, 5, 4, 8, ribOut);
    g.rect(10, 6, 2, 6, ribMid);
    g.px(10, 6, ribHi);
    g.rect(6, 9, 10, 2, ribDark);
    g.rect(6, 9, 10, 1, ribMid);
    g.px(10, 9, goldHi);
    return g.toScaledCanvas(2); // 44 x 26
  }

  if (kind === 'pet') {
    // 20x11 -> 40x22 Pixel HD sculpted plaque with cat ears & shaded paw crest
    const g = new PixelGrid(20, 11);
    const frameOut: RGB = [42, 78, 66];
    const cream: RGB = [248, 238, 212];
    const creamShade: RGB = [222, 206, 174];
    const earPink: RGB = [238, 134, 148];
    const pawOut: RGB = [110, 42, 38];
    const pawMid: RGB = [212, 94, 82];
    const pawHi: RGB = [244, 162, 148];

    // Cute plaque cat ears
    g.rect(4, 0, 4, 3, frameOut);
    g.rect(12, 0, 4, 3, frameOut);
    g.rect(5, 1, 2, 2, earPink);
    g.rect(13, 1, 2, 2, earPink);

    // Beveled crest body
    g.rect(2, 2, 16, 9, frameOut);
    g.rect(3, 3, 14, 7, cream);
    g.rect(3, 9, 14, 1, creamShade);
    g.px(3, 3, [255, 255, 255]);

    // Shaded coral paw pad + 3 toes
    g.ellipse(10, 7, 3.2, 2.1, pawOut);
    g.ellipse(10, 7, 2.2, 1.3, pawMid);
    g.px(9, 6, pawHi);
    for (const [tx, ty] of [[6, 5], [10, 4], [14, 5]]) {
      g.rect(tx - 1, ty, 2, 2, pawOut);
      g.px(tx, ty, pawMid);
      g.px(tx - 1, ty, pawHi);
    }
    return g.toScaledCanvas(2); // 40 x 22
  }

  if (kind === 'salon') {
    // 22x12 -> 44x24 Pixel HD rose-gold oval plaque with crossed steel shears & golden comb
    const g = new PixelGrid(22, 12);
    const out: RGB = [78, 28, 26];
    const gold: RGB = [224, 172, 68];
    const cream: RGB = [252, 242, 228];
    const steelOut: RGB = [42, 54, 68];
    const steelHi: RGB = [226, 238, 248];
    const steelMid: RGB = [156, 176, 196];

    // Ornate plaque
    g.ellipse(11, 6, 10.5, 5.5, out);
    g.ellipse(11, 6, 9.5, 4.5, gold);
    g.ellipse(11, 6, 8.2, 3.5, cream);

    // Gleaming barber shears on left-center
    g.rect(5, 4, 2, 2, out);
    g.rect(5, 7, 2, 2, out);
    g.px(5, 4, gold);
    g.px(5, 7, gold);
    g.line(7, 5, 13, 8, steelOut, 1);
    g.line(7, 8, 13, 5, steelMid, 1);
    g.px(11, 5, steelHi);
    g.px(10, 6, [250, 204, 21]); // brass pivot screw

    // Mini golden styling comb on right
    g.rect(14, 4, 2, 5, out);
    g.rect(15, 4, 2, 5, gold);
    g.px(14, 4, [254, 240, 138]);
    g.px(14, 6, [254, 240, 138]);
    g.px(14, 8, [254, 240, 138]);
    return g.toScaledCanvas(2); // 44 x 24
  }

  if (kind === 'boutique') {
    // 18x9 -> 36x18 Pixel HD Indochine jade & gold lotus pediment finial
    const g = new PixelGrid(18, 9);
    const out: RGB = [28, 56, 46];
    const jade: RGB = [66, 126, 104];
    const goldDark: RGB = [178, 124, 34];
    const goldHi: RGB = [248, 212, 102];
    const cream: RGB = [248, 236, 202];

    g.ellipse(9, 5, 8, 4, out);
    g.ellipse(9, 5, 7, 3, goldDark);
    g.ellipse(9, 5, 5.5, 2.2, jade);
    // Crown lotus spire & filigree dots
    g.rect(8, 0, 2, 3, out);
    g.px(8, 1, goldHi);
    g.px(9, 1, goldHi);
    g.rect(6, 4, 6, 2, cream);
    g.rect(7, 4, 4, 2, goldHi);
    g.px(4, 5, goldHi);
    g.px(13, 5, goldHi);
    return g.toScaledCanvas(2); // 36 x 18
  }

  if (kind === 'clinic') {
    // 32x16 -> 64x32 Pixel HD arched cobalt-blue & white rooftop pediment with bold emerald medical cross
    const g = new PixelGrid(32, 16);
    const out: RGB = [24, 52, 112];
    const blueDark: RGB = [29, 78, 216];
    const blueMid: RGB = [59, 130, 246];
    const blueHi: RGB = [147, 197, 253];
    const white: RGB = [248, 252, 255];
    const ice: RGB = [219, 234, 254];
    const emOut: RGB = [6, 95, 70];
    const emMid: RGB = [16, 185, 129];
    const emHi: RGB = [110, 231, 183];

    // Base plinth shoulders + curved arched roof crest
    g.rect(1, 12, 30, 4, out);
    g.rect(2, 13, 28, 2, blueMid);
    g.rect(2, 12, 28, 1, blueHi);

    g.ellipse(16, 11, 11, 10, out);
    g.ellipse(16, 11, 10, 9, blueDark);
    g.ellipse(16, 10.5, 9.2, 8.2, blueMid);
    g.ellipse(16, 10, 8.2, 7.2, blueHi);
    g.ellipse(16, 10.5, 6.8, 6.2, white);
    g.ellipse(16, 11.2, 6.2, 5.2, ice);
    g.ellipse(16, 10, 5.6, 4.8, white);

    // Bold centered emerald medical "+" cross
    g.rect(14, 6, 4, 8, emOut);
    g.rect(12, 8, 8, 4, emOut);
    g.rect(15, 6, 2, 8, emMid);
    g.rect(13, 9, 6, 2, emMid);
    g.px(15, 7, emHi);
    g.px(14, 9, emHi);
    return g.toScaledCanvas(2); // 64 x 32
  }

  // 'tackle' — 18x18 -> 36x36 Pixel HD carved ocean medallion with leaping golden koi
  const g = new PixelGrid(18, 18);
  const out: RGB = [12, 62, 92];
  const brass: RGB = [234, 186, 62];
  const seaDark: RGB = [14, 116, 164];
  const seaLight: RGB = [56, 189, 248];
  const koiDark: RGB = [217, 78, 24];
  const koiMid: RGB = [249, 115, 22];
  const koiHi: RGB = [254, 240, 138];

  g.ellipse(9, 9, 8.2, 8.2, out);
  g.ellipse(9, 9, 7.2, 7.2, brass);
  g.ellipse(9, 9, 5.8, 5.8, seaDark);
  g.ellipse(8.5, 8.5, 4.8, 4.8, seaLight);
  // Subtle water ripple arc
  g.rect(6, 12, 6, 1, [224, 242, 254]);
  // Leaping golden koi silhouette
  g.ellipse(8.5, 8.5, 3.2, 2, koiDark);
  g.ellipse(8, 8, 2.5, 1.5, koiMid);
  g.rect(11, 7, 2, 3, koiDark); // tail fin
  g.px(12, 7, koiHi);
  g.px(12, 9, koiHi);
  g.px(8, 6, koiHi); // dorsal crest
  g.px(6, 8, [15, 23, 42]); // eye
  return g.toScaledCanvas(2); // 36 x 36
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
// 1B. LÒ RÈN THỊ TRẤN — Expanded Pixel HD Village Blacksmith Forge (296 x 176)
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
// 1C. QUẦY NÂNG CẤP (LÔ SỐ 5) — Pixel HD Open-Air Seasonal Upgrade Pavilion
// =========================================================================

export function buildUpgradeStallProp(): HTMLCanvasElement {
  // Crafted at 140x90 half-res PixelGrid -> 2x upscaled (280x180) for ultra-crisp Pixel HD detail!
  const gw = 140;
  const gh = 90;
  const g = new PixelGrid(gw, gh);

  const out: RGB = [42, 20, 14];
  const stoneOut: RGB = [62, 56, 48];
  const stoneDark: RGB = [152, 142, 128];
  const stoneMid: RGB = [196, 186, 170];
  const stoneHi: RGB = [232, 224, 210];

  const woodDark: RGB = [88, 44, 22];
  const woodMid: RGB = [132, 68, 34];
  const woodHi: RGB = [174, 102, 52];

  const goldOut: RGB = [98, 56, 10];
  const goldDark: RGB = [192, 134, 22];
  const goldMid: RGB = [244, 186, 38];
  const goldHi: RGB = [254, 236, 138];

  const roofOut: RGB = [66, 14, 14];
  const roofDeep: RGB = [132, 26, 28];
  const roofMid: RGB = [178, 42, 40];
  const roofHi: RGB = [218, 72, 62];

  const clothCream: RGB = [252, 244, 224];
  const glassCol: RGB = [186, 230, 253];
  const glassHi: RGB = [240, 249, 255];

  // 1. Soft ground shadow & grand carved stone-and-gold stepped dais
  g.ellipse(70, 86, 65, 4, [24, 48, 18], 75);
  g.rect(4, 79, 132, 8, stoneOut);
  g.rect(5, 80, 130, 6, stoneDark);
  g.rect(5, 80, 130, 3, stoneMid);
  g.rect(6, 80, 128, 1, stoneHi);
  for (let sx = 18; sx < 126; sx += 16) {
    g.rect(sx, 80, 1, 6, stoneOut);
  }
  // Welcoming central golden-trimmed entrance stair
  g.rect(52, 83, 36, 5, stoneOut);
  g.rect(53, 84, 34, 3, stoneHi);
  g.rect(54, 84, 32, 1, goldMid);

  // 2. Open-air back lattice screen & royal crimson-gold seasonal tapestry
  g.rect(14, 36, 112, 44, out);
  g.rect(15, 37, 110, 42, [238, 224, 194]);
  // Woven wooden lattice along back eaves
  for (let lx = 18; lx < 122; lx += 8) {
    g.rect(lx, 38, 2, 40, [212, 190, 152]);
  }
  // Dark-wood lower wainscot panel
  g.rect(15, 62, 110, 17, woodDark);
  g.rect(15, 61, 110, 2, out);
  // Central Season 1 Crimson Guild Tapestry Banner behind counter
  g.rect(56, 37, 28, 26, roofOut);
  g.rect(57, 38, 26, 24, roofDeep);
  g.rect(59, 39, 22, 20, roofMid);
  g.rect(69, 43, 2, 11, goldHi);
  g.rect(66, 46, 8, 2, goldMid);

  // 3. Left Alcove: Glowing Arcane Mineral Shelf & Mini Brazier (x = 18..48)
  g.rect(20, 45, 24, 3, out);
  g.rect(21, 46, 22, 1, woodHi);
  // Copper, Gold, and Amethyst Quartz display shards on shelf
  g.rect(23, 41, 4, 4, out);
  g.rect(24, 42, 2, 2, [234, 88, 12]); // Copper
  g.rect(30, 40, 4, 5, out);
  g.rect(31, 41, 2, 3, goldHi); // Gold
  g.rect(37, 40, 4, 5, out);
  g.rect(38, 41, 2, 3, [192, 132, 252]); // Quartz
  // Left miniature stone brazier stand
  g.rect(22, 60, 18, 19, out);
  g.rect(23, 61, 16, 17, woodMid);
  g.rect(24, 62, 14, 2, woodHi);
  g.rect(26, 54, 10, 6, stoneOut);
  g.rect(27, 55, 8, 4, stoneMid);
  g.rect(28, 52, 6, 3, [249, 115, 22]);
  g.rect(29, 51, 4, 2, goldHi);

  // 4. Right Alcove: Enhancement Scroll Rack & Relic Anvil (x = 92..120)
  g.rect(94, 45, 24, 3, out);
  g.rect(95, 46, 22, 1, woodHi);
  // Rolled glowing enhancement scrolls & potion flasks
  g.rect(97, 40, 6, 5, out);
  g.rect(98, 41, 4, 3, clothCream);
  g.rect(100, 41, 1, 3, roofMid);
  g.rect(107, 40, 4, 5, out);
  g.rect(108, 41, 2, 3, [56, 189, 248]);
  g.rect(113, 41, 4, 4, out);
  g.rect(114, 42, 2, 2, [251, 146, 60]);
  // Right guild anvil block
  g.rect(98, 60, 18, 19, out);
  g.rect(99, 61, 16, 17, woodMid);
  g.rect(100, 62, 14, 2, woodHi);
  g.rect(101, 55, 12, 5, [30, 41, 59]);
  g.rect(102, 56, 10, 2, [148, 163, 184]);
  g.px(106, 54, goldHi);

  // 5. Grand Center Showcase Counter & Glass Vitrine Displaying Quyền trượng Hỏa Thần (x = 46..94)
  g.rect(46, 59, 48, 21, out);
  g.rect(47, 60, 46, 19, woodMid);
  g.rect(47, 60, 46, 3, goldMid); // Gold inlaid counter top edge
  g.rect(48, 60, 44, 1, goldHi);
  // Carved front panels with gold emblem
  g.rect(50, 65, 16, 11, woodDark);
  g.rect(74, 65, 16, 11, woodDark);
  g.rect(67, 65, 6, 11, goldDark);
  g.rect(68, 67, 4, 7, roofMid);
  g.px(69, 69, goldHi);

  // Glass Showcase Vitrine perched on center counter (x = 53..87, y = 45..60)
  g.rect(53, 45, 34, 15, goldOut);
  g.rect(54, 46, 32, 13, glassCol);
  g.rect(55, 47, 10, 10, glassHi);
  g.rect(54, 56, 32, 3, roofDeep); // Crimson velvet cushion base
  // Miniature Pixel HD Staff of Homa (Quyền trượng Hỏa Thần) displayed horizontally inside vitrine
  // Pointed champagne-gold pommel on left
  g.rect(56, 52, 4, 3, out);
  g.rect(57, 53, 3, 1, [231, 214, 168]);
  // Obsidian black shaft + lattice grip
  g.rect(60, 52, 13, 3, out);
  g.rect(60, 53, 13, 1, [24, 20, 26]);
  g.px(70, 53, [231, 214, 168]);
  g.px(72, 53, [200, 176, 124]);
  // Winged champagne-gold crossguard
  g.rect(72, 49, 3, 8, out);
  g.rect(73, 50, 1, 6, [231, 214, 168]);
  // Crimson flame-spear head pointing right + dark teardrop eye with white core
  g.rect(75, 49, 6, 8, [69, 10, 10]);
  g.rect(75, 50, 5, 6, [220, 38, 38]);
  g.rect(79, 51, 4, 4, [239, 68, 68]);
  g.rect(82, 52, 3, 2, [252, 165, 165]);
  g.rect(76, 52, 3, 2, [15, 13, 16]);
  g.px(77, 53, [255, 255, 255]);

  // 6. Sculpted Timber Pillars with Golden Collar Caps & Stone Plinths
  for (const px of [12, 43, 93, 124]) {
    g.rect(px, 34, 5, 46, out);
    g.rect(px + 1, 35, 3, 44, woodMid);
    g.rect(px + 1, 35, 1, 44, woodHi);
    // Gold ring cap & stone plinth
    g.rect(px, 36, 5, 2, goldMid);
    g.rect(px - 1, 76, 7, 4, stoneOut);
    g.rect(px, 77, 5, 2, stoneHi);
  }

  // 7. Grand Two-Tier Imperial Crimson-Gold Covered Roof Canopy (y = 8..34)
  // Lower main canopy
  for (let row = 0; row < 14; row++) {
    const ry = 18 + row;
    const inset = Math.max(0, Math.floor((13 - row) * 0.75));
    const rx = 3 + inset;
    const rw = gw - 6 - inset * 2;
    g.rect(rx, ry, rw, 1, roofOut);
    if (row > 0 && row < 13) {
      const col = row % 3 === 1 ? roofHi : row % 3 === 2 ? roofMid : roofDeep;
      g.rect(rx + 2, ry, rw - 4, 1, col);
      // Curved golden rib seams across canopy tiles
      for (let tx = rx + 6; tx < rx + rw - 6; tx += 8) {
        g.px(tx, ry, row % 2 === 0 ? roofOut : goldDark);
      }
    }
  }
  // Upturned gilded corner eaves ("Đầu đao vàng cong")
  for (const [ex, dir] of [[3, -1], [gw - 8, 1]] as const) {
    g.rect(ex, 29, 5, 4, goldOut);
    g.rect(ex + 1, 30, 3, 2, goldMid);
    g.px(ex + (dir < 0 ? 1 : 3), 29, goldHi);
  }

  // Upper royal pavilion tier (y = 9..19)
  for (let row = 0; row < 10; row++) {
    const ry = 9 + row;
    const inset = Math.max(0, Math.floor((9 - row) * 0.9));
    const rx = 30 + inset;
    const rw = gw - 60 - inset * 2;
    g.rect(rx, ry, rw, 1, roofOut);
    if (row > 0 && row < 9) {
      g.rect(rx + 2, ry, rw - 4, 1, row < 4 ? roofHi : roofMid);
    }
  }
  // Golden ridge beam & Phoenix Flame Relic Finial at apex (y = 1..10)
  g.rect(36, 9, gw - 72, 3, goldOut);
  g.rect(37, 10, gw - 74, 1, goldHi);
  // Central Golden Flame Emblem Crest
  g.ellipse(70, 6, 7, 5, goldOut);
  g.ellipse(70, 6, 5.5, 3.8, goldMid);
  g.ellipse(70, 5, 3, 3, [239, 68, 68]);
  g.rect(69, 2, 2, 4, goldHi);
  g.px(70, 1, [255, 255, 255]);

  // 8. Scalloped Crimson & Ivory-Gold Striped Awning Valance (y = 32..37)
  g.rect(7, 32, gw - 14, 5, roofOut);
  for (let ax = 8; ax < gw - 12; ax += 6) {
    const isRed = Math.floor((ax - 8) / 6) % 2 === 0;
    g.rect(ax, 33, 5, 3, isRed ? roofMid : clothCream);
    g.px(ax + 2, 36, isRed ? goldMid : roofDeep);
  }

  // Upscale 2x nearest-neighbor to 280 x 180
  const outCanvas = g.toScaledCanvas(2);
  const oCtx = outCanvas.getContext('2d')!;
  oCtx.imageSmoothingEnabled = false;

  // Stamp crisp high-contrast fascia signboard cleanly beneath awning (y = 54..74)
  drawWoodenFasciaSign(
    oCtx,
    140,
    54,
    158,
    20,
    'QUẦY NÂNG CẤP',
    '#7F1D1D',
    '#3B0D0C',
    '#FEF08A',
    11
  );

  // Warm glowing corner paper lanterns hanging under eaves
  drawSoftPaperLantern(oCtx, 32, 72, '#DC2626', '#FEF08A');
  drawSoftPaperLantern(oCtx, 248, 72, '#DC2626', '#FEF08A');

  return outCanvas;
}

export function buildUpgradeOreDisplayProp(side: 'left' | 'right'): HTMLCanvasElement {
  // 42x39 native PixelGrid -> 2x upscaled (84x78) for crisp Pixel HD Lot 5 wing showcase
  const gw = 42;
  const gh = 39;
  const g = new PixelGrid(gw, gh);
  const out: RGB = [44, 24, 14];
  const woodDark: RGB = [98, 54, 26];
  const woodMid: RGB = [148, 86, 44];
  const woodHi: RGB = [188, 122, 68];
  const goldCol: RGB = [250, 204, 21];

  g.ellipse(21, 36, 18, 3, [22, 48, 18], 68);

  // Two-tier carved timber merchant display stand with small canvas canopy
  g.rect(5, 16, 32, 20, out);
  g.rect(6, 17, 30, 18, woodDark);
  g.rect(6, 17, 30, 3, woodHi);
  g.rect(6, 26, 30, 3, woodMid);
  // Slatted front skirt
  for (let px = 9; px <= 31; px += 5) {
    g.rect(px, 29, 3, 6, woodMid);
  }

  // Timber posts & mini crimson awning roof
  g.rect(6, 6, 3, 12, out);
  g.rect(7, 7, 1, 10, woodHi);
  g.rect(33, 6, 3, 12, out);
  g.rect(34, 7, 1, 10, woodHi);
  g.rect(3, 2, 36, 6, [66, 14, 14]);
  for (let ax = 4; ax < 36; ax += 4) {
    g.rect(ax, 3, 3, 4, (ax / 4) % 2 === 0 ? [185, 42, 40] : [252, 242, 218]);
  }

  if (side === 'left') {
    // Rich mineral crates: Copper, Gold & Quartz shards
    g.rect(9, 12, 8, 5, out);
    g.rect(10, 13, 6, 3, [234, 88, 12]); // Copper
    g.px(11, 13, [253, 186, 116]);

    g.rect(18, 11, 7, 6, out);
    g.rect(19, 12, 5, 4, goldCol); // Gold
    g.px(20, 12, [254, 249, 195]);

    g.rect(26, 11, 7, 6, out);
    g.rect(27, 12, 5, 4, [168, 85, 247]); // Amethyst Quartz
    g.px(28, 12, [243, 232, 255]);

    // Lower crate with diamond & scroll
    g.rect(10, 22, 10, 4, out);
    g.rect(11, 23, 8, 2, [56, 189, 248]);
    g.rect(23, 22, 9, 4, out);
    g.rect(24, 23, 7, 2, [254, 243, 199]);
  } else {
    // Enhancement Blueprint Stand, Golden Hammer & Relic Chest
    g.rect(9, 12, 11, 5, out);
    g.rect(10, 13, 9, 3, [254, 243, 199]); // Open blueprint scroll
    g.rect(12, 14, 5, 1, [185, 28, 28]);

    g.rect(23, 11, 10, 6, out);
    g.rect(24, 12, 8, 4, [180, 83, 9]); // Treasure chest
    g.rect(27, 12, 2, 4, goldCol);

    // Lower glowing fire crystals & ingot pile
    g.rect(10, 22, 9, 4, out);
    g.rect(11, 23, 7, 2, [249, 115, 22]);
    g.rect(22, 22, 9, 4, out);
    g.rect(23, 23, 7, 2, goldCol);
  }

  return g.toScaledCanvas(2);
}

export function buildUpgradeBrazierPillarProp(): HTMLCanvasElement {
  // 27x45 native PixelGrid -> 2x upscaled (54x90) carved stone & bronze fire brazier pillar
  const gw = 27;
  const gh = 45;
  const g = new PixelGrid(gw, gh);

  const out: RGB = [42, 34, 30];
  const stoneDark: RGB = [118, 114, 106];
  const stoneMid: RGB = [164, 158, 148];
  const stoneHi: RGB = [208, 202, 192];
  const bronzeDark: RGB = [120, 64, 20];
  const bronzeMid: RGB = [180, 112, 36];
  const goldHi: RGB = [250, 204, 21];

  g.ellipse(13, 42, 11, 3, [22, 48, 18], 70);

  // Carved stone base plinth
  g.rect(4, 35, 19, 7, out);
  g.rect(5, 36, 17, 5, stoneDark);
  g.rect(6, 36, 15, 3, stoneMid);
  g.rect(6, 36, 15, 1, stoneHi);

  // Fluted stone column with golden ring collar
  g.rect(8, 20, 11, 16, out);
  g.rect(9, 21, 9, 14, stoneMid);
  g.rect(10, 21, 3, 14, stoneHi);
  g.rect(15, 21, 3, 14, stoneDark);
  g.rect(7, 20, 13, 3, out);
  g.rect(8, 21, 11, 1, goldHi);

  // Wide bronze brazier bowl
  g.rect(4, 13, 19, 7, out);
  g.rect(5, 14, 17, 5, bronzeDark);
  g.rect(6, 14, 15, 3, bronzeMid);
  g.rect(3, 12, 21, 3, out);
  g.rect(4, 13, 19, 1, goldHi);

  // Glowing ember bed at bowl rim (live flames animated in drawShopAnimatedAccent)
  g.rect(7, 10, 13, 3, [185, 28, 28]);
  g.rect(9, 9, 9, 3, [249, 115, 22]);
  g.rect(11, 9, 5, 2, [254, 240, 138]);

  return g.toScaledCanvas(2);
}

// =========================================================================
// 1D. SHOWROOM THỊ TRẤN (LÔ SỐ 2) — 2000s Saigon 2-Story Modern Showroom (356 x 236)
// =========================================================================

const SHOWROOM_PIXEL_FONT: Record<string, string[]> = {
  S: [
    '011110',
    '110011',
    '110000',
    '011110',
    '000011',
    '110011',
    '011110',
  ],
  H: [
    '110011',
    '110011',
    '110011',
    '111111',
    '110011',
    '110011',
    '110011',
  ],
  O: [
    '011110',
    '110011',
    '110011',
    '110011',
    '110011',
    '110011',
    '011110',
  ],
  W: [
    '11000011',
    '11000011',
    '11011011',
    '11011011',
    '11111111',
    '01100110',
    '01100110',
  ],
  R: [
    '111110',
    '110011',
    '110011',
    '111110',
    '110110',
    '110011',
    '110011',
  ],
  M: [
    '11000011',
    '11100111',
    '11111111',
    '11011011',
    '11000011',
    '11000011',
    '11000011',
  ],
};

function drawShowroomRooftopFreestandingLetters(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  topY: number,
  roofBaseY: number
) {
  const letters = ['S', 'H', 'O', 'W', 'R', 'O', 'O', 'M'] as const;
  const pxScale = 2;
  const gap = 5;
  const totalW = letters.reduce((sum, ch, idx) => {
    const cols = SHOWROOM_PIXEL_FONT[ch][0].length * pxScale;
    return sum + cols + (idx > 0 ? gap : 0);
  }, 0);

  let curX = Math.round(centerX - totalW / 2);
  for (const ch of letters) {
    const glyph = SHOWROOM_PIXEL_FONT[ch];
    const rows = glyph.length;
    const cols = glyph[0].length;
    const gw = cols * pxScale;
    const gh = rows * pxScale;

    // Slim dark-steel mounting struts straight down onto flat roof slab (NO backing board!)
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(curX + 2, topY + gh - 1, 2, Math.max(2, roofBaseY - (topY + gh) + 2));
    ctx.fillRect(curX + gw - 4, topY + gh - 1, 2, Math.max(2, roofBaseY - (topY + gh) + 2));
    ctx.fillStyle = '#64748B';
    ctx.fillRect(curX + 2, topY + gh, 1, Math.max(1, roofBaseY - (topY + gh) + 1));
    ctx.fillRect(curX + gw - 4, topY + gh, 1, Math.max(1, roofBaseY - (topY + gh) + 1));

    // Crisp 1px-scaled outline & 3D deep charcoal extrusion shadow
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (glyph[r][c] !== '1') continue;
        const px = curX + c * pxScale;
        const py = topY + r * pxScale;
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(px - 1, py - 1, pxScale + 4, pxScale + 4);
      }
    }
    // 3D depth extrusion (+2, +2)
    ctx.fillStyle = '#334155';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (glyph[r][c] !== '1') continue;
        ctx.fillRect(curX + c * pxScale + 2, topY + r * pxScale + 2, pxScale, pxScale);
      }
    }
    // Vibrant 2000s Saigon gold-amber & neon coral-orange 3D letter face
    for (let r = 0; r < rows; r++) {
      const faceCol =
        r <= 1
          ? '#FEF08A'
          : r <= 3
            ? '#FBBF24'
            : r <= 5
              ? '#F97316'
              : '#EA580C';
      for (let c = 0; c < cols; c++) {
        if (glyph[r][c] !== '1') continue;
        ctx.fillStyle = faceCol;
        ctx.fillRect(curX + c * pxScale, topY + r * pxScale, pxScale, pxScale);
        if (r === 0) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(curX + c * pxScale, topY + r * pxScale, pxScale, 1);
        }
      }
    }

    curX += gw + gap;
  }
}

export function buildShowroomProp(): HTMLCanvasElement {
  const w = SHOWROOM_STALL.w; // 356
  const h = SHOWROOM_STALL.h; // 236
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const bx1 = 16;
  const bx2 = 314;
  const bw = bx2 - bx1; // 298 main architectural shell
  const buildingCenterX = Math.round((bx1 + bx2) / 2); // 165

  // 1. Soft architectural ground shadow
  ctx.fillStyle = 'rgba(20, 42, 22, 0.24)';
  ctx.fillRect(10, h - 10, bw + 12, 10);

  // 2. Freestanding raised 3D letters "SHOWROOM" standing atop the flat roof (NO background board!)
  drawShowroomRooftopFreestandingLetters(ctx, buildingCenterX, 6, 30);

  // 3. Modern 2000s Saigon Flat Roof Terrace & Stainless Safety Railing (NO clay tiles!)
  // Stainless steel roof guardrail posts & top rail (y = 26..33)
  ctx.fillStyle = '#64748B';
  for (let rx = bx1 + 8; rx <= bx2 - 10; rx += 22) {
    ctx.fillRect(rx, 26, 2, 7);
  }
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(bx1 + 6, 25, bw - 12, 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(bx1 + 6, 27, bw - 12, 1);

  // Clean architectural flat reinforced-concrete parapet slab & teal-alu fascia band (y = 32..47)
  drawOutlineRect(ctx, bx1 - 4, 32, bw + 8, 8, '#F8FAFC', '#334155');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(bx1 - 3, 37, bw + 6, 2);
  drawOutlineRect(ctx, bx1 - 2, 39, bw + 4, 8, '#0F766E', '#134E4A');
  ctx.fillStyle = '#2DD4BF';
  ctx.fillRect(bx1, 41, bw, 2);

  // 4. 2nd Floor: 2000s Saigon Modern Commercial Facade (y = 47..118)
  drawOutlineRect(ctx, bx1, 47, bw, 71, '#F5F2EB', '#334155');
  // Sleek 2000s Saigon silver-teal Aluminum Composite ("tấm Alu") flanking architectural piers
  drawOutlineRect(ctx, bx1 + 2, 48, 22, 68, '#94A3B8', '#334155');
  drawOutlineRect(ctx, bx2 - 24, 48, 22, 68, '#94A3B8', '#334155');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(bx1 + 4, 49, 6, 66);
  ctx.fillRect(bx2 - 22, 49, 6, 66);
  // Crisp horizontal Alu panel seams
  ctx.fillStyle = '#475569';
  for (let py = 58; py <= 108; py += 12) {
    ctx.fillRect(bx1 + 3, py, 20, 1);
    ctx.fillRect(bx2 - 23, py, 20, 1);
  }
  // Vertical decorative architectural sun-louver fins ("lam chắn nắng 2000s") on left pier
  for (let lx = bx1 + 7; lx <= bx1 + 19; lx += 4) {
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(lx, 54, 2, 54);
  }
  // Authentic 2000s Saigon split-AC outdoor condenser mounted cleanly on right 2nd-floor wall
  drawOutlineRect(ctx, bx2 - 21, 56, 16, 12, '#F1F5F9', '#334155');
  ctx.fillStyle = '#475569';
  ctx.fillRect(bx2 - 19, 58, 8, 8);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(bx2 - 17, 60, 4, 4);
  ctx.fillStyle = '#14B8A6';
  ctx.fillRect(bx2 - 9, 59, 2, 2);

  // Wide 3-Bay 2nd Floor Reflective Aluminum-Framed Curtain Windows (x = 44..286, y = 51..102)
  drawOutlineRect(ctx, 44, 51, 242, 53, '#475569', '#1E293B');
  for (const wx of [47, 127, 207]) {
    const ww = 76;
    // Deep upper showroom interior + soft sky-cyan glass tint
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(wx, 54, ww, 47);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(wx + 1, 55, ww - 2, 45);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(wx + 1, 55, ww - 2, 24);
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(wx + 2, 56, ww - 4, 12);
    // Warm ceiling track lights & interior showroom posters/helmets visible behind 2nd floor glass
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(wx + 14, 56, 8, 3);
    ctx.fillRect(wx + 48, 56, 8, 3);
    ctx.fillStyle = 'rgba(254, 249, 195, 0.22)';
    ctx.fillRect(wx + 8, 59, 20, 32);
    ctx.fillRect(wx + 42, 59, 20, 32);
    // Upper floor miniature framed bicycle silhouette & helmet shelf
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(wx + 11, 78, 54, 3);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(wx + 16, 70, 8, 8);
    ctx.fillStyle = '#E11D48';
    ctx.fillRect(wx + 34, 71, 7, 7);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(wx + 50, 70, 8, 8);
    // Aluminum cross-mullion & glossy glass diagonal sheen
    ctx.fillStyle = '#64748B';
    ctx.fillRect(wx, 80, ww, 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(wx + 5, 58, 12, 2);
    ctx.fillRect(wx + 8, 61, 6, 2);
  }

  // Sleek 2nd Floor Stainless-Steel & Frosted Tempered Glass Balcony Railing (y = 94..115)
  ctx.fillStyle = 'rgba(224, 242, 254, 0.62)';
  ctx.fillRect(42, 97, 246, 15);
  ctx.fillStyle = '#334155';
  ctx.fillRect(40, 95, 250, 4);
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(40, 96, 250, 2);
  ctx.fillStyle = '#64748B';
  for (let px = 42; px <= 286; px += 24) {
    ctx.fillRect(px, 95, 3, 19);
  }
  ctx.fillStyle = '#334155';
  ctx.fillRect(40, 112, 250, 3);

  // Twin Lush 2nd-Floor Balcony Flower Planters with vibrant pink-crimson blooms
  for (const px of [52, 232]) {
    drawOutlineRect(ctx, px, 102, 42, 10, '#E2E8F0', '#475569');
    ctx.fillStyle = '#2E7D32';
    ctx.fillRect(px + 2, 96, 38, 7);
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(px + 4, 94, 34, 4);
    for (const [fx, fcol] of [
      [px + 6, '#F43F5E'],
      [px + 15, '#FACC15'],
      [px + 24, '#EC4899'],
      [px + 33, '#FB7185'],
    ] as const) {
      ctx.fillStyle = fcol;
      ctx.fillRect(fx, 95, 4, 4);
    }
  }

  // 5. Modern Cantilevered Flat Aluminum-Concrete Marquee / Canopy ("Sê-nô phẳng 2000s") (y = 116..132)
  drawOutlineRect(ctx, bx1 - 6, 116, bw + 12, 16, '#1E3A5F', '#0F172A');
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(bx1 - 5, 117, bw + 10, 4);
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(bx1 - 5, 121, bw + 10, 8);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(bx1 - 5, 129, bw + 10, 2);
  // Recessed ceiling halogen downlight bulbs under marquee soffit
  for (let lx = bx1 + 14; lx <= bx2 - 18; lx += 24) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx, 131, 6, 2);
  }

  // 6. Ground Floor: Giant Tempered Glass Storefront Displaying Bicycles & Motorbikes (y = 132..220)
  // Smooth cream-pearl & dark-granite facade pillars
  drawOutlineRect(ctx, bx1, 132, bw, 88, '#EFECE4', '#334155');
  drawOutlineRect(ctx, bx1 + 1, 132, 11, 86, '#CBD5E1', '#334155');
  drawOutlineRect(ctx, bx2 - 12, 132, 11, 86, '#CBD5E1', '#334155');
  drawOutlineRect(ctx, 131, 132, 8, 86, '#94A3B8', '#334155');
  drawOutlineRect(ctx, 191, 132, 8, 86, '#94A3B8', '#334155');

  // --- LEFT GIANT SHOWCASE GLASS BAY (x = 28..131, y = 136..214): BICYCLES ON DISPLAY! ---
  drawOutlineRect(ctx, 28, 136, 103, 78, '#1E293B', '#0F172A');
  // Bright showroom interior backdrop & ceramic floor
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(31, 139, 97, 54);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(31, 193, 97, 18);
  // Subtle teal interior accent panel & warm halogen spotlight beams
  ctx.fillStyle = '#CCFBF1';
  ctx.fillRect(34, 142, 91, 30);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
  ctx.fillRect(46, 139, 28, 52);
  ctx.fillRect(88, 139, 28, 52);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(56, 139, 8, 3);
  ctx.fillRect(98, 139, 8, 3);

  // Elevated Showroom Display Podium 1 (Left-front: Racing/Sport Bicycle)
  drawOutlineRect(ctx, 36, 199, 50, 9, '#F1F5F9', '#475569');
  ctx.fillStyle = '#14B8A6';
  ctx.fillRect(37, 201, 48, 3);

  // Crisp Pixel HD Red & Chrome Sport Road Bicycle on Podium 1
  const drawShowroomWheel = (cx: number, cy: number, r: number, tireCol = '#1E293B') => {
    ctx.strokeStyle = tireCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, r - 2), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(cx - 1, cy - r + 2, 2, (r - 2) * 2);
    ctx.fillRect(cx - r + 2, cy - 1, (r - 2) * 2, 2);
  };
  drawShowroomWheel(46, 189, 8);
  drawShowroomWheel(76, 189, 8);
  // Red tubular bike frame, saddle, drop handlebars
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(46, 187, 15, 3);
  ctx.fillRect(59, 174, 3, 15);
  ctx.fillRect(54, 175, 17, 3);
  ctx.fillRect(61, 177, 14, 12);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(69, 170, 3, 19);
  ctx.fillRect(69, 169, 7, 2); // stem
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(74, 169, 3, 5); // drop bar
  ctx.fillRect(53, 171, 8, 3); // black saddle

  // Elevated Showroom Display Podium 2 (Rear-right inside left glass: Mint-Teal City Cruiser Bike)
  drawOutlineRect(ctx, 84, 194, 41, 8, '#E2E8F0', '#475569');
  ctx.fillStyle = '#0D9488';
  ctx.fillRect(85, 196, 39, 2);
  drawShowroomWheel(92, 184, 6);
  drawShowroomWheel(116, 184, 6);
  ctx.fillStyle = '#0D9488';
  ctx.fillRect(92, 182, 14, 2);
  ctx.fillRect(102, 172, 2, 12);
  ctx.fillRect(98, 174, 15, 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(114, 170, 6, 5); // front wicker basket
  ctx.fillStyle = '#78350F';
  ctx.fillRect(96, 169, 6, 3); // leather saddle

  // Crisp Diagonal Glass Glare across Left Showcase Glass
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(34, 142, 16, 62);
  ctx.fillRect(54, 142, 6, 62);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fillRect(34, 142, 24, 2);

  // --- CENTER DOUBLE FRAMELESS TEMPERED GLASS ENTRANCE DOORS (x = 139..191, y = 138..218) ---
  drawOutlineRect(ctx, 139, 138, 52, 80, '#1E293B', '#0F172A');
  // Warm bright showroom reception seen through entrance glass
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(142, 141, 46, 52);
  ctx.fillStyle = '#D1FAE5';
  ctx.fillRect(142, 193, 46, 22);
  // Reception counter & illuminated wall crest inside
  drawOutlineRect(ctx, 148, 182, 34, 12, '#0F766E', '#134E4A');
  drawOutlineRect(ctx, 156, 152, 18, 12, '#F59E0B', '#78350F');
  // Double glass door tinted overlay + center mullion + stainless steel H-handles
  ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
  ctx.fillRect(142, 141, 46, 74);
  ctx.fillStyle = '#334155';
  ctx.fillRect(164, 140, 2, 76);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(159, 168, 2, 20); // left stainless handle
  ctx.fillRect(169, 168, 2, 20); // right stainless handle
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(141, 140, 48, 3); // top aluminum door rail

  // --- RIGHT GIANT SHOWCASE GLASS BAY (x = 199..302, y = 136..214): MOTORBIKES / SCOOTERS ON DISPLAY! ---
  drawOutlineRect(ctx, 199, 136, 103, 78, '#1E293B', '#0F172A');
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(202, 139, 97, 54);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(202, 193, 97, 18);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(205, 142, 91, 30);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
  ctx.fillRect(214, 139, 32, 52);
  ctx.fillRect(260, 139, 30, 52);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(226, 139, 8, 3);
  ctx.fillRect(271, 139, 8, 3);

  // Turntable Podium 1 (Left inside right glass: Classic 2000s Saigon Teal-Ivory Retro Scooter)
  drawOutlineRect(ctx, 206, 199, 50, 9, '#F1F5F9', '#475569');
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(207, 201, 48, 3);
  // Scooter chunky wheels
  drawShowroomWheel(216, 191, 7, '#0F172A');
  drawShowroomWheel(245, 191, 7, '#0F172A');
  // Chrome engine & exhaust muffler
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(218, 186, 18, 4);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(213, 188, 14, 3);
  // Curved scooter body + step-through + front leg shield
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(212, 177, 21, 9);
  ctx.fillRect(237, 169, 9, 18);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(214, 179, 15, 5);
  ctx.fillRect(241, 171, 5, 13);
  // Tan retro scooter seat & handlebar + round chrome headlamp
  ctx.fillStyle = '#92400E';
  ctx.fillRect(214, 173, 17, 4);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(238, 163, 6, 6);
  ctx.fillRect(235, 161, 4, 3); // mirror
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(245, 164, 4, 4); // scooter headlight beam

  // Turntable Podium 2 (Right inside right glass: Crimson-Red 2000s Saigon Underbone Motorbike)
  drawOutlineRect(ctx, 258, 194, 40, 8, '#E2E8F0', '#475569');
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(259, 196, 38, 2);
  drawShowroomWheel(266, 185, 6, '#0F172A');
  drawShowroomWheel(290, 185, 6, '#0F172A');
  // Red underbone fairing & tank + black seat + chrome exhaust
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(263, 174, 18, 6);
  ctx.fillRect(281, 168, 8, 14);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(265, 171, 13, 3);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(272, 179, 11, 5);
  ctx.fillRect(262, 183, 12, 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(288, 167, 3, 3);

  // Crisp Diagonal Glass Glare across Right Showcase Glass
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(206, 142, 16, 62);
  ctx.fillRect(226, 142, 6, 62);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fillRect(206, 142, 24, 2);

  // 7. Granite Storefront Plinth, Entrance Steps & Modern Concrete Flower Planters (y = 216..232)
  drawOutlineRect(ctx, bx1 - 2, 217, bw + 4, 10, '#E2E8F0', '#334155');
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(bx1, 218, bw, 3);
  drawOutlineRect(ctx, 130, 222, 70, 9, '#CBD5E1', '#334155');
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(132, 223, 66, 3);
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(145, 218, 40, 3); // teal welcome mat

  // Flanking Modern White Square Planters right beside columns (x = 22..40 & 290..308)
  for (const px of [21, 291]) {
    drawOutlineRect(ctx, px, 204, 18, 15, '#F8FAFC', '#334155');
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(px + 2, 206, 14, 3);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(px + 3, 195, 12, 9);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(px + 5, 192, 8, 6);
    ctx.fillStyle = '#F43F5E';
    ctx.fillRect(px + 4, 196, 3, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(px + 11, 194, 3, 3);
  }

  // 8. HANGING WHEEL SIGN ("Biển hiệu hình bánh xe treo bên cạnh giống tiệm thú cưng") (x = 314..352, y = 118..164)
  // Wrought-iron bracket anchored cleanly to right wall at x = 314, y = 122
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(313, 120, 32, 3);
  ctx.fillRect(313, 120, 4, 18);
  ctx.fillRect(315, 129, 10, 3);
  ctx.fillRect(322, 123, 3, 6);
  // Hanging chain link
  ctx.fillStyle = '#64748B';
  ctx.fillRect(331, 123, 2, 6);
  // Crisp Pixel HD Wheel Sign (cx = 332, cy = 144)
  drawPillCircle(ctx, 332, 144, 14, '#1E293B', '#0F172A');
  // Subtle rubber tire tread notches around outer perimeter
  ctx.fillStyle = '#475569';
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    const tx = Math.round(332 + Math.cos(ang) * 13);
    const ty = Math.round(144 + Math.sin(ang) * 13);
    ctx.fillRect(tx - 1, ty - 1, 2, 2);
  }
  // Brushed silver alloy wheel rim
  drawPillCircle(ctx, 332, 144, 10, '#334155', '#CBD5E1');
  drawPillCircle(ctx, 332, 144, 8, '#1E293B', '#E2E8F0');
  // 8 crisp silver wheel spokes
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(331, 136, 2, 16);
  ctx.fillRect(324, 143, 16, 2);
  for (let d = -5; d <= 5; d++) {
    if (d === 0) continue;
    ctx.fillRect(332 + d, 144 + d, 1, 1);
    ctx.fillRect(332 + d, 144 - d, 1, 1);
  }
  // Golden brass center wheel hub
  drawPillCircle(ctx, 332, 144, 3, '#FACC15', '#78350F');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(331, 143, 1, 1);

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
  ctx.drawImage(buildHdRooftopEmblem('pet'), 148 - 20, 1);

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

function drawShopBalloonCluster(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  balloons: Array<{ dx: number; dy: number; body: string; shade: string; hi: string }>
) {
  for (const b of balloons) {
    const bx = anchorX + b.dx;
    const by = anchorY + b.dy;
    // Curly balloon string anchored cleanly
    ctx.fillStyle = '#4A2B1D';
    const steps = Math.max(4, Math.abs(b.dy));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const sx = Math.round(bx + (anchorX - bx) * t + Math.sin(s * 0.9) * 0.8);
      const sy = Math.round(by + 5 + (anchorY - (by + 5)) * t);
      ctx.fillRect(sx, sy, 1, 1);
    }
    // Glossy Pixel HD balloon silhouette
    ctx.fillStyle = '#3B1E12';
    ctx.fillRect(bx - 5, by - 5, 10, 10);
    ctx.fillRect(bx - 4, by - 6, 8, 12);
    ctx.fillStyle = b.shade;
    ctx.fillRect(bx - 4, by - 4, 8, 8);
    ctx.fillStyle = b.body;
    ctx.fillRect(bx - 4, by - 5, 7, 8);
    ctx.fillStyle = b.hi;
    ctx.fillRect(bx - 3, by - 4, 2, 3);
    ctx.fillStyle = b.body;
    ctx.fillRect(bx - 1, by + 5, 2, 2);
  }
}

function buildToyShopProp(): HTMLCanvasElement {
  const w = 304;
  const h = 212;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft sidewalk shadow
  ctx.fillStyle = 'rgba(26, 48, 20, 0.22)';
  ctx.fillRect(10, h - 9, w - 20, 9);

  // Sandstone plinth & warm butter-ivory timber shop walls
  drawOutlineRect(ctx, 14, h - 16, w - 28, 11, '#E6D6BC', '#5C462D');
  ctx.fillStyle = '#F5EBD6';
  ctx.fillRect(16, h - 15, w - 32, 2);
  drawOutlineRect(ctx, 18, 104, w - 36, h - 120, '#FFF7E2', '#4A2B1D');
  ctx.fillStyle = '#E8D2A4';
  ctx.fillRect(20, h - 38, w - 40, 20);
  ctx.fillStyle = '#CCA970';
  ctx.fillRect(20, h - 40, w - 40, 2);

  // Turned timber porch columns
  drawWoodenPorchColumns(ctx, [22, w - 29], 104, h - 16, '#7A482B');

  // Painted cerulean-blue boutique shop door with star window glass (left: x = 35..79)
  drawOutlineRect(ctx, 35, 124, 44, 70, '#3D6E8F', '#233F52');
  ctx.fillStyle = '#538AB0';
  ctx.fillRect(37, 126, 40, 5);
  drawOutlineRect(ctx, 42, 132, 30, 24, '#E8F6FA', '#233F52');
  // Cute mini bunting stars painted inside door transom
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(55, 140, 4, 6);
  ctx.fillRect(53, 142, 8, 2);
  drawOutlineRect(ctx, 42, 162, 30, 26, '#2F5975', '#233F52');
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(71, 158, 4, 5); // brass knob
  drawOutlineRect(ctx, 32, h - 8, 50, 6, '#EDE4D1', '#524436');

  // GRAND DUAL GLASS SHOWCASE DISPLAYING TOYS + HAND/BACK/HEAD ACCESSORIES (x = 90..236)
  drawOutlineRect(ctx, 90, 120, 146, 54, '#784A2C', '#3B2010');
  ctx.fillStyle = '#ECF7FA';
  ctx.fillRect(94, 124, 138, 46);
  // Warm cream gallery interior + pastel wooden shelves
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(94, 124, 138, 34);
  ctx.fillStyle = '#C98E56';
  ctx.fillRect(94, 158, 138, 12);
  // Center wooden mullion + upper glass shelf
  ctx.fillStyle = '#8C5835';
  ctx.fillRect(162, 124, 3, 46);
  ctx.fillStyle = '#B87B49';
  ctx.fillRect(96, 142, 134, 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillRect(98, 126, 16, 3);
  ctx.fillRect(170, 126, 16, 3);

  // LEFT SHOWCASE BAY: Hand Accessories (Gậy sao, Kiếm gỗ, Đèn lồng, Bó hoa tuyết) & Gấu bông
  // 1) Gậy sao (Star wand) propped on stand
  ctx.fillStyle = '#78350F';
  ctx.fillRect(104, 132, 2, 10);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(102, 127, 6, 5);
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(104, 129, 2, 2);
  // 2) Kiếm gỗ (Wooden sword)
  ctx.fillStyle = '#D97706';
  ctx.fillRect(118, 126, 3, 12);
  ctx.fillStyle = '#92400E';
  ctx.fillRect(116, 136, 7, 2);
  ctx.fillRect(119, 138, 2, 4);
  // 3) Đèn lồng đỏ vàng (Hanging lantern on rod)
  ctx.fillStyle = '#78350F';
  ctx.fillRect(131, 126, 2, 16);
  ctx.fillRect(131, 126, 7, 1);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(135, 128, 6, 8);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(137, 130, 2, 4);
  // 4) Bó hoa tuyết (Ice snow bouquet)
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(149, 135, 5, 6);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(147, 128, 9, 7);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(149, 129, 5, 4);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(151, 131, 2, 1);

  // Lower left counter: Gấu bông & Trống lân
  drawPillCircle(ctx, 113, 154, 5, '#A66939', '#4A2810');
  drawPillCircle(ctx, 113, 147, 4, '#B87846', '#4A2810');
  drawOutlineRect(ctx, 133, 148, 18, 11, '#DC2626', '#4A1812');
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(135, 147, 14, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(135, 153, 14, 2);

  // RIGHT SHOWCASE BAY: Headwear & Back Accessories (Vương miện, Bờm tai thỏ, Cánh thiên thần, Áo choàng)
  // 1) Golden Crown & Pink Bow Headband on top shelf
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(172, 135, 10, 6);
  ctx.fillRect(172, 132, 2, 3);
  ctx.fillRect(176, 131, 2, 4);
  ctx.fillRect(180, 132, 2, 3);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(190, 132, 10, 4);
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(192, 135, 6, 6);
  // 2) Cute Mini Yellow Duck & Toy Boat
  drawPillCircle(ctx, 215, 137, 4, '#FACC15', '#713F12');
  ctx.fillStyle = '#F97316';
  ctx.fillRect(219, 136, 3, 2);

  // Lower right shelf: Angel Wings & Star Cape mannequin bust + Balloon Ribbon Box
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(171, 146, 6, 11);
  ctx.fillRect(183, 146, 6, 11);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(177, 148, 6, 10);
  // Pink accessory ribbon box
  drawOutlineRect(ctx, 198, 148, 16, 11, '#F472B6', '#831843');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(205, 148, 2, 11);

  // Terracotta sill planter box under showcase windows
  drawTerracottaPlanterBox(ctx, 98, 174, 130, ['#F472B6', '#38BDF8']);

  // Woven bamboo pinwheel & balloon accessory basket on right porch (x = 244..274)
  drawOutlineRect(ctx, 245, 160, 26, 32, '#BA8E4E', '#4A3114');
  ctx.fillStyle = '#8F642E';
  ctx.fillRect(247, 169, 22, 2);
  ctx.fillRect(247, 179, 22, 2);
  ctx.fillStyle = '#6E4A1E';
  ctx.fillRect(251, 128, 2, 32);
  ctx.fillRect(263, 126, 2, 34);
  // Mini pastel wand & headband sticking playfully out of basket
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(256, 146, 5, 5);
  ctx.fillStyle = '#78350F';
  ctx.fillRect(258, 151, 1, 9);

  // Floating decorative balloon clusters anchored symmetrically to left & right porch corners!
  drawShopBalloonCluster(ctx, 25, 105, [
    { dx: -12, dy: -26, body: '#F472B6', shade: '#DB2777', hi: '#FCE7F3' },
    { dx: -4, dy: -36, body: '#38BDF8', shade: '#0284C7', hi: '#E0F2FE' },
    { dx: 4, dy: -22, body: '#FACC15', shade: '#CA8A04', hi: '#FEF9C3' },
  ]);
  drawShopBalloonCluster(ctx, w - 25, 105, [
    { dx: -4, dy: -24, body: '#4ADE80', shade: '#16A34A', hi: '#DCFCE7' },
    { dx: 4, dy: -37, body: '#FB7185', shade: '#E11D48', hi: '#FFE4E6' },
    { dx: 12, dy: -25, body: '#A78BFA', shade: '#7C3AED', hi: '#EDE9FE' },
  ]);

  // Dedicated Wide Fascia Signboard + Indigo-Cerulean Tile Roof seated cleanly above
  drawOutlineRect(ctx, 16, 75, w - 32, 23, '#2B4C69', '#162838');
  drawCountrysideTileRoof(ctx, 8, 24, w - 16, 54, '#4F7FA3', '#233C50');
  ctx.drawImage(buildHdRooftopEmblem('toy'), Math.round(w / 2) - 22, 0);

  // New Shop Name Signboard: "ĐỒ CHƠI & PHỤ KIỆN"
  drawWoodenFasciaSign(
    ctx,
    Math.round(w / 2),
    76,
    224,
    21,
    'ĐỒ CHƠI & PHỤ KIỆN',
    '#23425E',
    '#152738',
    '#FEF08A',
    10
  );

  // Striped coral-red & warm ivory awning with colorful toy-garland triangles
  drawClothAwning(ctx, 16, 97, w - 32, 11, '#D9534F', '#FFF8E6', '#4A2418');
  const garlandCols = ['#FACC15', '#38BDF8', '#F472B6', '#4ADE80'];
  for (let bx = 28, gIdx = 0; bx < w - 32; bx += 18, gIdx++) {
    ctx.fillStyle = '#4A2418';
    ctx.fillRect(bx - 1, 108, 8, 3);
    ctx.fillStyle = garlandCols[gIdx % garlandCols.length];
    ctx.fillRect(bx, 108, 6, 2);
    ctx.fillRect(bx + 2, 110, 2, 2);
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

  // Dedicated Fascia Board (drawn first) + Soft dusty rose-terracotta roof seated seamlessly ON TOP (y = 25..81)
  drawOutlineRect(ctx, 16, 77, w - 32, 22, '#7A3530', '#3E1714');
  drawCountrysideTileRoof(ctx, 8, 25, w - 16, 56, '#BC6256', '#4A1F1A');
  ctx.drawImage(buildHdRooftopEmblem('salon'), w / 2 - 22, 1);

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

  // Mossy emerald tile roof perched seamlessly ON TOP of 2nd story (y = 14..60) with Pixel HD Indochine finial
  drawCountrysideTileRoof(ctx, 8, 14, w - 16, 46, '#4A7A68', '#1F3B31');
  ctx.drawImage(buildHdRooftopEmblem('boutique'), w / 2 - 18, 0);

  return c;
}

// =========================================================================
// 6. TRẠM Y TẾ THỊ TRẤN — HIỆN ĐẠI 2 TẦNG TRẮNG XANH PIXEL HD (352 x 216)
// =========================================================================

function buildMedicalClinicProp(): HTMLCanvasElement {
  const w = 352;
  const h = 216;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const bx1 = 14;
  const bx2 = w - 14; // 338
  const bw = bx2 - bx1; // 324
  const centerX = Math.round(w / 2); // 176

  // 1. Soft ground contact shadow
  ctx.fillStyle = 'rgba(20, 48, 28, 0.24)';
  ctx.fillRect(bx1 - 6, h - 10, bw + 12, 10);

  // 2. Rooftop mechanical/skylight accents + Central Arched Emerald-Cross Pediment
  drawOutlineRect(ctx, 40, 20, 24, 8, '#CBD5E1', '#334155');
  drawOutlineRect(ctx, w - 64, 20, 24, 8, '#CBD5E1', '#334155');

  // Modern flat roof coping slab & rich royal/sky-blue cornice fascia (y = 26..47)
  drawOutlineRect(ctx, bx1 - 4, 26, bw + 8, 8, '#F8FAFC', '#1E3A8A');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(bx1 - 3, 31, bw + 6, 2);

  drawOutlineRect(ctx, bx1 - 2, 33, bw + 4, 12, '#2563EB', '#1E3A8A');
  ctx.fillStyle = '#60A5FA';
  ctx.fillRect(bx1 - 1, 34, bw + 2, 3);
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(bx1 - 1, 41, bw + 2, 3);
  // Subtle white fascia ribs along upper roof band
  ctx.fillStyle = '#93C5FD';
  for (let rx = bx1 + 12; rx < bx2 - 12; rx += 32) {
    ctx.fillRect(rx, 35, 2, 8);
  }

  // Arched rooftop medical crest centered cleanly atop cornice (y = 2..34)
  ctx.drawImage(buildHdRooftopEmblem('clinic'), centerX - 32, 2);

  // Clean white under-eave soffit molding
  drawOutlineRect(ctx, bx1, 45, bw, 4, '#E2E8F0', '#334155');

  // 3. 2ND FLOOR: CRISP SNOW-WHITE & SKY-BLUE CLINICAL FACADE (y = 48..106)
  drawOutlineRect(ctx, bx1 + 2, 48, bw - 4, 58, '#F8FAFC', '#1E3A8A');
  // Subtle crisp white wall highlight & pale sky-blue architectural pilasters
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx1 + 4, 50, bw - 8, 52);
  for (const px of [bx1 + 3, 118, 173, 228, bx2 - 9]) {
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(px, 49, 6, 56);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(px + 4, 49, 2, 56);
  }

  const drawClinicGlassWindow = (
    wx: number,
    wy: number,
    ww: number,
    wh: number,
    cols: number,
    interiorKind: 'ward' | 'pharmacy_l' | 'pharmacy_r'
  ) => {
    drawOutlineRect(ctx, wx, wy, ww, wh, '#1D4ED8', '#0F295C');
    // Light inner aluminum bezel
    ctx.fillStyle = '#60A5FA';
    ctx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
    // Bright clinic glass interior fill
    const gx = wx + 4;
    const gy = wy + 4;
    const gw = ww - 8;
    const gh = wh - 8;
    ctx.fillStyle = '#1E40AF';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(gx + 1, gy + 1, gw - 2, gh - 2);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(gx + 1, gy + 1, gw - 2, Math.floor(gh * 0.58));
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(gx + 2, gy + 2, gw - 4, Math.floor(gh * 0.25));

    // Warm indoor clinic lights & shelves/furniture silhouettes visible behind glass
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(gx + 5, gy + 2, Math.max(8, Math.floor(gw * 0.26)), 3);
    if (gw > 46) {
      ctx.fillRect(gx + gw - 17, gy + 2, 12, 3);
    }

    if (interiorKind === 'ward') {
      // Soft curtains & medical chart/cabinet silhouette inside 2nd-floor rooms
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.fillRect(gx + 2, gy + 2, 5, gh - 4);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(gx + 8, gy + gh - 12, gw - 14, 10);
      ctx.fillStyle = '#34D399';
      ctx.fillRect(gx + 11, gy + gh - 15, 4, 4);
    } else {
      // Ground-floor Apothecary / Pharmacy glass showcases with colorful medicine bottles!
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(gx + 4, gy + 12, gw - 8, 2);
      ctx.fillRect(gx + 4, gy + 23, gw - 8, 2);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(gx + 3, gy + gh - 8, gw - 6, 7);
      const bottleColors =
        interiorKind === 'pharmacy_l'
          ? ['#10B981', '#EF4444', '#3B82F6', '#F59E0B', '#EC4899', '#22C55E']
          : ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#A855F7'];
      for (let bi = 0; bi < bottleColors.length; bi++) {
        const bx = gx + 7 + bi * Math.max(9, Math.floor((gw - 16) / bottleColors.length));
        if (bx + 5 < gx + gw - 4) {
          ctx.fillStyle = bottleColors[bi];
          ctx.fillRect(bx, gy + 7, 4, 5);
          ctx.fillStyle = bottleColors[(bi + 2) % bottleColors.length];
          ctx.fillRect(bx + 1, gy + 17, 4, 6);
        }
      }
    }

    // Crisp horizontal transom & vertical pane muntins
    ctx.fillStyle = '#1E40AF';
    ctx.fillRect(gx, gy + Math.floor(gh * 0.52), gw, 2);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(gx, gy + Math.floor(gh * 0.52) - 1, gw, 1);
    for (let ci = 1; ci < cols; ci++) {
      const mx = gx + Math.round((gw * ci) / cols);
      ctx.fillStyle = '#1E40AF';
      ctx.fillRect(mx - 1, gy, 2, gh);
      ctx.fillStyle = '#93C5FD';
      ctx.fillRect(mx - 1, gy, 1, gh);
    }

    // Diagonal glossy glass gleam
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(gx + 3, gy + 3, 9, 2);
    ctx.fillRect(gx + 5, gy + 6, 5, 2);
  };

  // Left Wing 2nd-floor windows (x = 28..112)
  drawClinicGlassWindow(28, 53, 39, 38, 2, 'ward');
  drawClinicGlassWindow(73, 53, 39, 38, 2, 'ward');
  // Center Bay 2nd-floor twin windows (x = 129..223)
  drawClinicGlassWindow(130, 53, 39, 37, 2, 'ward');
  drawClinicGlassWindow(183, 53, 39, 37, 2, 'ward');
  // Right Wing 2nd-floor windows (x = 240..324)
  drawClinicGlassWindow(240, 53, 39, 38, 2, 'ward');
  drawClinicGlassWindow(285, 53, 39, 38, 2, 'ward');

  // Crisp 2nd-floor balcony rail & wing window planter boxes (y = 92..105)
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(24, 94, bw - 48, 2);
  ctx.fillStyle = '#1E3A8A';
  for (let rx = 28; rx <= w - 30; rx += 9) {
    ctx.fillRect(rx, 94, 2, 7);
  }
  drawOutlineRect(ctx, bx1 - 1, 100, bw + 2, 6, '#DBEAFE', '#1E3A8A');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx1, 101, bw, 2);
  // Subtle trimmed greenery along 2nd-floor left & right ledges
  drawTerracottaPlanterBox(ctx, 42, 92, 54, ['#FFFFFF', '#60A5FA']);
  drawTerracottaPlanterBox(ctx, w - 96, 92, 54, ['#FFFFFF', '#34D399']);

  // 4. PROJECTING MEDICAL CANOPY FASCIA & HERO SIGNBOARD ("+ TRẠM Y TẾ +") (y = 104..131)
  drawOutlineRect(ctx, bx1 - 3, 106, bw + 6, 14, '#2563EB', '#0F295C');
  ctx.fillStyle = '#93C5FD';
  ctx.fillRect(bx1 - 2, 107, bw + 4, 3);
  ctx.fillStyle = '#1E40AF';
  ctx.fillRect(bx1 - 2, 117, bw + 4, 2);
  // Recessed warm soffit downlights under canopy lip
  for (let lx = bx1 + 16; lx <= bx2 - 20; lx += 28) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx, 120, 6, 2);
  }

  // Hero Center Signboard: [ + TRẠM Y TẾ + ] (166 x 25 centered at centerX = 176)
  const signW = 166;
  const signH = 25;
  const signX = Math.round(centerX - signW / 2);
  const signY = 103;
  drawOutlineRect(ctx, signX, signY, signW, signH, '#60A5FA', '#0F295C');
  drawOutlineRect(ctx, signX + 2, signY + 2, signW - 4, signH - 4, '#1D5FD6', '#1E3A8A');
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(signX + 3, signY + 3, signW - 6, 2);

  // Left & Right White Square Badges with Vivid RED "+" Medical Crosses
  for (const badgeX of [signX + 7, signX + signW - 23]) {
    drawOutlineRect(ctx, badgeX, signY + 4, 16, 17, '#FFFFFF', '#1E3A8A');
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(badgeX + 6, signY + 7, 4, 11);
    ctx.fillRect(badgeX + 3, signY + 10, 10, 5);
    ctx.fillStyle = '#F87171';
    ctx.fillRect(badgeX + 7, signY + 8, 2, 3);
  }

  // Bold Pure-White "TRẠM Y TẾ" centered cleanly between the two red crosses
  ctx.save();
  ctx.font = 'bold 12px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0F295C';
  ctx.fillText('TRẠM Y TẾ', centerX + 1, signY + signH / 2 + 1);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('TRẠM Y TẾ', centerX, signY + signH / 2);
  ctx.restore();

  // 5. 1ST FLOOR: BRIGHT WHITE PHARMACY WINGS & COLUMNED ENTRANCE PORTICO (y = 128..208)
  drawOutlineRect(ctx, bx1 + 2, 128, bw - 4, 78, '#FFFFFF', '#1E3A8A');
  // Soothing sky-blue clinic lower tile dado/wainscot
  ctx.fillStyle = '#DBEAFE';
  ctx.fillRect(bx1 + 4, 178, bw - 8, 26);
  ctx.fillStyle = '#60A5FA';
  ctx.fillRect(bx1 + 4, 177, bw - 8, 2);
  ctx.fillStyle = '#BFDBFE';
  for (let tx = bx1 + 14; tx < bx2 - 14; tx += 14) {
    ctx.fillRect(tx, 179, 1, 25);
  }

  // Left & Right Ground Panoramic Pharmacy/Clinic Windows
  drawClinicGlassWindow(26, 132, 84, 46, 3, 'pharmacy_l');
  drawClinicGlassWindow(w - 110, 132, 84, 46, 3, 'pharmacy_r');

  // Front Rectangular Wood-Slat Shrub Planter Boxes (matching reference photo!)
  for (const plX of [24, w - 112]) {
    // Neat trimmed evergreen hedge cushion + tiny cheerful blooms
    drawOutlineRect(ctx, plX + 2, 178, 84, 14, '#16A34A', '#14532D');
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(plX + 4, 179, 80, 7);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(plX + 8, 179, 26, 3);
    ctx.fillRect(plX + 50, 179, 26, 3);
    for (const [fx, fcol] of [
      [plX + 12, '#FFFFFF'],
      [plX + 28, '#F472B6'],
      [plX + 44, '#FDE047'],
      [plX + 60, '#FFFFFF'],
      [plX + 74, '#F472B6'],
    ] as const) {
      ctx.fillStyle = fcol;
      ctx.fillRect(fx, 181, 4, 4);
    }
    // Warm cedar timber planter box below shrubs
    drawOutlineRect(ctx, plX, 188, 88, 18, '#B45309', '#451A03');
    ctx.fillStyle = '#D97706';
    ctx.fillRect(plX + 2, 190, 84, 3);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(plX + 2, 196, 84, 2);
    ctx.fillRect(plX + 2, 202, 84, 2);
    for (let sx = plX + 14; sx < plX + 80; sx += 18) {
      ctx.fillRect(sx, 190, 2, 14);
    }
  }

  // Central Entrance Portico: Twin White Architectural Columns + Double Glass Clinic Doors
  for (const colX of [120, 220]) {
    drawOutlineRect(ctx, colX, 128, 12, 78, '#F8FAFC', '#1E3A8A');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(colX + 2, 130, 4, 72);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(colX + 8, 130, 2, 72);
    // Blue capital & plinth trim
    drawOutlineRect(ctx, colX - 2, 128, 16, 6, '#60A5FA', '#1E3A8A');
    drawOutlineRect(ctx, colX - 2, 198, 16, 8, '#93C5FD', '#1E3A8A');
  }

  // Glowing clinic porch wall sconces flanking the pillars
  for (const sconceX of [112, 234]) {
    drawOutlineRect(ctx, sconceX, 142, 6, 10, '#FEF08A', '#1E3A8A');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sconceX + 2, 144, 2, 4);
  }

  // Double Sliding Clinic Glass Doors (x = 138..214, y = 134..204)
  const doorX = centerX - 38;
  const doorW = 76;
  drawOutlineRect(ctx, doorX, 134, doorW, 70, '#1D4ED8', '#0F295C');
  // Warm bright clinic lobby interior seen through glass doors
  ctx.fillStyle = '#EFF6FF';
  ctx.fillRect(doorX + 4, 138, doorW - 8, 44);
  ctx.fillStyle = '#DBEAFE';
  ctx.fillRect(doorX + 4, 182, doorW - 8, 18);
  // Subtle lobby desk & warm light inside
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(doorX + 14, 139, doorW - 28, 4);
  drawOutlineRect(ctx, doorX + 18, 174, doorW - 36, 12, '#3B82F6', '#1E3A8A');

  // Tinted glass door overlay + crisp center divider + stainless push-handles
  ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
  ctx.fillRect(doorX + 4, 138, doorW - 8, 62);
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(centerX - 1, 136, 2, 66);
  ctx.fillStyle = '#93C5FD';
  ctx.fillRect(doorX + 5, 139, 6, 48);
  // Silver vertical push handles
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(centerX - 6, 162, 2, 16);
  ctx.fillRect(centerX + 4, 162, 2, 16);

  // Twin Crisp RED "+" Medical Crosses centered on BOTH Left & Right Glass Door Panes!
  for (const crossCx of [doorX + 18, doorX + doorW - 18]) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(crossCx - 6, 155, 12, 12);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(crossCx - 2, 157, 4, 8);
    ctx.fillRect(crossCx - 4, 159, 8, 4);
  }

  // Stepped White Marble Clinic Porch Stairs (y = 202..214)
  drawOutlineRect(ctx, 118, 202, 116, 6, '#F8FAFC', '#334155');
  drawOutlineRect(ctx, 112, 207, 128, 7, '#E2E8F0', '#334155');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(114, 208, 124, 2);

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

  // Hanging Pixel HD Golden Koi Medallion above Signboard
  ctx.drawImage(buildHdRooftopEmblem('tackle'), 198 - 18, 43 - 18);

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
  drawOutlineRect(ctx, 34, h - 32, w - 68, 8, '#7E4A28', '#3B2010');

  // Grand outer carved wooden Cáo Thị board frame (seated cleanly below roof at y=42..136)
  drawOutlineRect(ctx, 14, 42, w - 28, 94, '#8D562C', '#3B2010');
  drawOutlineRect(ctx, 22, 64, w - 44, 66, '#CFA268', '#593319');
  // Cedar plank seams inside cork/board backing
  ctx.fillStyle = 'rgba(90, 52, 26, 0.22)';
  ctx.fillRect(23, 85, w - 46, 1);
  ctx.fillRect(23, 107, w - 46, 1);

  // Four crisp parchment Cáo Thị notices pinned across the wide board
  const slips = [
    { x: 29, y: 70, w: 36, h: 52, bg: '#FAF0D0', accent: '#2E7D6F' },
    { x: 71, y: 69, w: 36, h: 53, bg: '#FFF8E3', accent: '#C45A42' },
    { x: 113, y: 70, w: 36, h: 51, bg: '#F7EFE0', accent: '#D97706' },
    { x: 154, y: 69, w: 34, h: 52, bg: '#FFF6DB', accent: '#0369A1' },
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

  // Grand terracotta tiled roof drawn FIRST (rows=4 -> bottom at y=34), then title plaque cleanly below at y=36..58!
  drawCountrysideTileRoof(ctx, 4, 7, w - 8, 28, '#C45A42', '#4A241A', true);
  drawWoodenFasciaSign(
    ctx,
    w / 2,
    36,
    174,
    22,
    'ĐƠN HÀNG THỊ TRẤN',
    '#8E261F',
    '#3E130E',
    '#FCEB9F',
    11
  );
  drawSoftPaperLantern(ctx, 18, 46);
  drawSoftPaperLantern(ctx, w - 18, 46);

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
  variant: 'phuong' | 'hoa_su' | 'mango' | 'willow' | 'shade',
  compact = false
): HTMLCanvasElement {
  // True Desert-grade Pixel HD (86x90 native -> 2x 172x180, or compact 60x80 -> 120x160)
  const gw = compact ? 60 : 86;
  const gh = compact ? 80 : 90;
  const g = new PixelGrid(gw, gh);
  const cx = Math.floor(gw / 2);
  const baseY = gh - 8;

  g.ellipse(cx, baseY + 2, compact ? 16 : 22, 5, [24, 54, 20], 75);

  const barkOut: RGB = [52, 30, 18];
  const barkDark: RGB = [94, 58, 34];
  const barkMid: RGB = [132, 84, 48];
  const barkHi: RGB = [168, 114, 68];

  // Buttress roots & gnarled trunk
  for (const [dx, col] of [[-7, barkHi], [-2, barkMid], [4, barkDark], [8, barkDark]] as const) {
    g.line(cx + Math.round(dx * 0.4), baseY - 6, cx + dx, baseY + 2, barkOut, 3);
    g.line(cx + Math.round(dx * 0.4), baseY - 6, cx + dx, baseY + 1, col, 2);
  }
  const trunkTopY = compact ? 34 : 38;
  for (let y = trunkTopY; y <= baseY; y++) {
    const t = (y - trunkTopY) / (baseY - trunkTopY);
    const hw = Math.round(3 + t * t * 3.5);
    const curve = Math.round(Math.sin(t * Math.PI) * (variant === 'hoa_su' ? -2 : 1));
    g.rect(cx + curve - hw - 1, y, hw * 2 + 3, 1, barkOut);
    for (let x = cx + curve - hw; x <= cx + curve + hw; x++) {
      const rel = (x - (cx + curve)) / Math.max(1, hw);
      g.px(x, y, rel < -0.35 ? barkHi : rel < 0.35 ? barkMid : barkDark);
    }
  }
  // Primary fork branches
  const branchSpread = compact ? 11 : 15;
  g.line(cx, trunkTopY + 6, cx - branchSpread, trunkTopY - 8, barkOut, 4);
  g.line(cx, trunkTopY + 6, cx - branchSpread, trunkTopY - 8, barkDark, 2);
  g.line(cx, trunkTopY + 5, cx + branchSpread + 1, trunkTopY - 9, barkOut, 4);
  g.line(cx, trunkTopY + 5, cx + branchSpread + 1, trunkTopY - 9, barkDark, 2);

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
      : compact
        ? [
            [cx - 13, 28, 11, 9],
            [cx + 13, 28, 11, 9],
            [cx - 8, 18, 12, 9],
            [cx + 8, 18, 12, 9],
            [cx, 12, 13, 9],
            [cx, 27, 15, 10],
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
  const key = `v2_${breath}_${chew}_${blink ? 1 : 0}_${tailShift}_${earDrop}_${stepLift}`;
  const cached = oxSpriteCache.get(key);
  if (cached) return cached;

  // 72x78 half-res PixelGrid -> upscaled 2x (144x156) to match buildOxCartProp's exact 2px pixel scale
  const gw = 72;
  const gh = 78;
  const g = new PixelGrid(gw, gh);

  const outline: RGB = [58, 31, 18];
  const oxDark: RGB = [154, 86, 42];
  const oxMid: RGB = [208, 132, 68];
  const oxHi: RGB = [235, 174, 112];
  const cream: RGB = [252, 242, 218];
  const muzzleFill: RGB = [246, 192, 180];
  const muzzleHi: RGB = [254, 218, 208];
  const nostril: RGB = [152, 74, 62];
  const hornFill: RGB = [248, 238, 212];
  const hoofFill: RGB = [72, 48, 34];
  const woodMid: RGB = [158, 98, 52];

  const by = breath; // 0 or 1 subtle breathing bob

  // 1. Soft pixel ground shadow beneath cow
  g.ellipse(35, 69, 20, 3.2, [24, 52, 20], 62);

  // 2. Subtle wooden cart draw-bar tucked cleanly behind the flank (NO neck yoke/collar!)
  g.rect(44, 47, 22, 3, outline);
  g.rect(45, 48, 21, 1, woodMid);

  // 3. Far-side legs (tapered, shaded with oxDark for gentle depth)
  g.rect(25, 51, 4, 16, outline);
  g.rect(26, 51, 2, 14, oxDark);
  g.rect(26, 65, 2, 2, hoofFill);

  g.rect(45, 51, 4, 16, outline);
  g.rect(46, 51, 2, 14, oxDark);
  g.rect(46, 65, 2, 2, hoofFill);

  // 4. Gently curved swaying tail with fluffy dark tuft
  const tx = 53 + tailShift;
  g.line(49, 41 + by, tx, 54 + by, outline, 3);
  g.line(49, 41 + by, tx, 53 + by, oxDark, 1);
  g.ellipse(tx, 56 + by, 2.2, 2.8, outline);
  g.ellipse(tx, 56 + by, 1.3, 1.8, [96, 52, 28]);

  // 5. Rounded organic Pixel HD Cow Torso & Shoulder (overlapping ellipses, zero boxy corners!)
  g.ellipse(36, 46 + by, 15.5, 9, outline);
  g.ellipse(27, 42 + by, 8.2, 7, outline);
  g.ellipse(36, 46 + by, 14.5, 8, oxMid);
  g.ellipse(27, 42 + by, 7.2, 6, oxMid);
  // Warm sunlit dorsal highlight & soft cream belly contour
  g.ellipse(35, 39.5 + by, 11, 2.6, oxHi);
  g.ellipse(27, 37.5 + by, 4.5, 2, oxHi);
  g.ellipse(37, 51.5 + by, 10.5, 2.4, cream);
  // Natural organic dairy spots on flank
  g.ellipse(39, 43.5 + by, 4.4, 3, cream);
  g.ellipse(30, 41.5 + by, 2.4, 2, cream);

  // 6. Near-side sturdy tapered legs with rounded thigh muscles & hooves
  const fl = stepLift;
  // Front-near leg
  g.ellipse(23.5, 52 + Math.floor(by * 0.5), 3.4, 5, outline);
  g.rect(21, 53 - fl, 4, 15, outline);
  g.ellipse(23.5, 52 + Math.floor(by * 0.5), 2.4, 4, oxMid);
  g.rect(22, 53 - fl, 2, 12, oxMid);
  g.rect(22, 65 - fl, 2, 2, hoofFill);

  // Back-near leg
  g.ellipse(43.5, 51 + Math.floor(by * 0.5), 3.8, 5.5, outline);
  g.rect(41, 53, 5, 15, outline);
  g.ellipse(43.5, 51 + Math.floor(by * 0.5), 2.8, 4.5, oxMid);
  g.rect(42, 53, 3, 12, oxMid);
  g.rect(42, 65, 3, 2, hoofFill);

  // 7. Adorable Rounded Cow Head, Crescent Ivory Horns & Soft Oval Muzzle
  const hy = by;
  // Far little ear hint
  g.ellipse(9.5, 34 + hy, 2.5, 1.8, outline);
  g.ellipse(9.5, 34 + hy, 1.5, 1, oxDark);

  // Curved ivory crescent horns (rounded tips, NOT blocky towers!)
  g.line(11, 31 + hy, 9, 27 + hy, outline, 3);
  g.line(11, 31 + hy, 9.5, 27.5 + hy, hornFill, 1.4);
  g.line(19, 31 + hy, 21, 27 + hy, outline, 3);
  g.line(19, 31 + hy, 20.5, 27.5 + hy, hornFill, 1.4);

  // Main rounded face oval
  g.ellipse(15.5, 36 + hy, 7.6, 6.4, outline);
  g.ellipse(15.5, 36 + hy, 6.6, 5.4, oxMid);
  g.ellipse(15.5, 32 + hy, 4.2, 1.8, oxHi);
  // Soft cream forehead star
  g.ellipse(15, 34.5 + hy, 1.8, 2.2, cream);

  // Floppy near ear (twitches gently)
  g.ellipse(22.5, 34.5 + hy + earDrop, 3.2, 2.1, outline);
  g.ellipse(22.5, 34.5 + hy + earDrop, 2.2, 1.2, oxMid);
  g.px(22, 34.5 + hy + earDrop, muzzleFill);

  // Warm friendly eye (blinks cleanly)
  if (blink) {
    g.rect(11, 36 + hy, 3, 1, outline);
  } else {
    g.rect(11, 35 + hy, 2, 2, [34, 18, 10]);
    g.px(11, 35 + hy, [255, 255, 255]);
  }

  // Soft rounded pastel-peach muzzle (moves 1px smoothly when chewing)
  const my = 40.5 + hy + chew;
  g.ellipse(12, my, 5.8, 3.8, outline);
  g.ellipse(12, my, 4.8, 2.8, muzzleFill);
  g.ellipse(11.5, my - 1.2, 3.2, 1.1, muzzleHi);
  // Cute tiny nostrils & gentle smile
  g.px(10, my, nostril);
  g.px(14, my, nostril);
  g.rect(11, my + 1.5, 3, 1, nostril);

  // Upscale 2x nearest-neighbor so every pixel aligns crisply with the cart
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
      [TOY_SHOP.x + 252, TOY_SHOP.y + 126],
      [TOY_SHOP.x + 264, TOY_SHOP.y + 124],
    ]) {
      ctx.fillStyle = spin === 0 ? '#E11D48' : '#38BDF8';
      ctx.fillRect(px - 3, py - 2, 4, 3);
      ctx.fillRect(px + 1, py + 1, 4, 3);
      ctx.fillStyle = spin === 0 ? '#FACC15' : '#4ADE80';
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
    // Gentle emerald beacon gleam on the rooftop clinic crest & subtle porch light warmth
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.0045);
    ctx.save();
    ctx.globalAlpha = 0.28 + pulse * 0.34;
    ctx.fillStyle = '#6EE7B7';
    ctx.fillRect(CLINIC_SHOP.x + Math.round(CLINIC_SHOP.w / 2) - 2, CLINIC_SHOP.y + 14, 4, 16);
    ctx.fillRect(CLINIC_SHOP.x + Math.round(CLINIC_SHOP.w / 2) - 6, CLINIC_SHOP.y + 20, 12, 4);
    ctx.globalAlpha = 0.22 + pulse * 0.22;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(CLINIC_SHOP.x + 112, CLINIC_SHOP.y + 142, 6, 10);
    ctx.fillRect(CLINIC_SHOP.x + 234, CLINIC_SHOP.y + 142, 6, 10);
    ctx.restore();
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
  } else if (propId === 'upgrade_stall') {
    // Glowing animated flame crest above glass showcase & golden rooftop embers
    const pulse = 0.55 + 0.45 * Math.sin(tick * 0.007);
    const sx = UPGRADE_STALL.x + 152;
    const sy = UPGRADE_STALL.y + 98;
    ctx.save();
    ctx.globalAlpha = 0.72 + pulse * 0.25;
    ctx.fillStyle = '#F97316';
    ctx.fillRect(sx - 3, sy - (pulse > 0.7 ? 3 : 1), 7, 6);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx - 1, sy - 1, 3, 4);
    ctx.restore();

    // Gentle rising arcane golden sparks around the Quầy Nâng Cấp canopy
    for (let i = 0; i < 3; i++) {
      const p = ((tick * 0.0008 + i * 0.34) % 1);
      const px = Math.round(UPGRADE_STALL.x + 140 + Math.sin(p * 7 + i * 2.1) * 46);
      const py = Math.round(UPGRADE_STALL.y + 44 - p * 34);
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.85);
      ctx.fillStyle = i % 2 === 0 ? '#FACC15' : '#FB923C';
      ctx.fillRect(px, py, 3, 3);
      ctx.restore();
    }
  } else if (propId === 'upgrade_brazier_l' || propId === 'upgrade_brazier_r') {
    const bx = propId === 'upgrade_brazier_l' ? 2206 : 2622;
    const by = 990;
    const flicker = Math.sin(tick * 0.013 + (propId === 'upgrade_brazier_l' ? 0 : 1.7));
    const fh = flicker > 0.2 ? 12 : flicker < -0.2 ? 7 : 10;
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(bx + 18, by + 22 - fh, 18, fh);
    ctx.fillStyle = '#F97316';
    ctx.fillRect(bx + 20, by + 23 - fh, 14, Math.max(4, fh - 2));
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(bx + 23, by + 16, 8, 5);
  } else if (propId === 'showroom_stall') {
    // Subtle showroom spotlight gleam on glass showcases & rooftop letter sparkle
    const pulse = 0.55 + 0.45 * Math.sin(tick * 0.004);
    ctx.save();
    ctx.globalAlpha = pulse * 0.35;
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(SHOWROOM_STALL.x + 56, SHOWROOM_STALL.y + 139, 8, 3);
    ctx.fillRect(SHOWROOM_STALL.x + 98, SHOWROOM_STALL.y + 139, 8, 3);
    ctx.fillRect(SHOWROOM_STALL.x + 226, SHOWROOM_STALL.y + 139, 8, 3);
    ctx.fillRect(SHOWROOM_STALL.x + 271, SHOWROOM_STALL.y + 139, 8, 3);
    ctx.restore();
  } else if (
    propId === 'sanrio_store' ||
    propId === 'sanrio_toro_l' ||
    propId === 'sanrio_toro_r' ||
    propId === 'sanrio_vending_r'
  ) {
    drawSanrioStreetAnimatedEffects(ctx, propId, tick);
  }
}
