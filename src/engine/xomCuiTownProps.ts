import {
  FORGE_STALL,
  MIEU_POS,
  SHOWROOM_STALL,
  UPGRADE_STALL,
  VillageShopSpec,
  XOM_CUI_SHOPS,
} from './xomCuiWorld';
import {
  drawFurnitureStoreAnimatedAccent,
  drawSanrioStreetAnimatedEffects,
} from './xomCuiLotProps';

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
    // 48x22 -> 96x44 Pixel HD European Accessory Crest: sweeping white angel wings, royal jeweled crown & rose satin bow
    const g = new PixelGrid(48, 22);
    const out: RGB = [34, 42, 62];
    const wingMid: RGB = [244, 249, 255];
    const wingShade: RGB = [194, 218, 240];
    const wingHi: RGB = [255, 255, 255];
    const goldOut: RGB = [96, 56, 12];
    const goldDark: RGB = [192, 132, 26];
    const goldMid: RGB = [242, 188, 56];
    const goldHi: RGB = [254, 242, 152];
    const ribOut: RGB = [110, 26, 54];
    const ribDark: RGB = [184, 58, 98];
    const ribMid: RGB = [226, 102, 138];
    const ribHi: RGB = [252, 206, 220];
    const ruby: RGB = [244, 63, 94];
    const sapphire: RGB = [56, 189, 248];
    const emerald: RGB = [16, 185, 129];

    // Sweeping Left & Right Angel Wings (mirrored around cx = 24)
    const drawWingHalf = (dir: -1 | 1) => {
      const mx = (dx: number) => (dir === -1 ? 23 - dx : 24 + dx);
      // Outer wing silhouette feathers (3 layered curved tiers)
      const feathers: Array<[number, number, number, number]> = [
        [7, 4, 15, 5],
        [7, 7, 13, 4],
        [8, 10, 10, 3],
        [9, 12, 7, 2],
      ];
      for (const [startDx, fy, len, fh] of feathers) {
        for (let i = 0; i < len; i++) {
          const x = mx(startDx + i);
          const lift = Math.floor(i / 4);
          g.rect(x, fy - lift - 1, 1, fh + 2, out);
        }
      }
      for (const [startDx, fy, len, fh] of feathers) {
        for (let i = 0; i < len; i++) {
          const x = mx(startDx + i);
          const lift = Math.floor(i / 4);
          g.rect(x, fy - lift, 1, fh, wingMid);
          g.px(x, fy - lift, wingHi);
          g.px(x, fy - lift + fh - 1, wingShade);
        }
      }
      // Feather vane separations
      g.line(mx(10), 8, mx(18), 5, wingShade, 1);
      g.line(mx(10), 11, mx(16), 9, wingShade, 1);
      // Gold clasp joining wing root to crown base
      g.rect(mx(7), 9, 2, 4, goldOut);
      g.px(mx(7), 10, goldHi);
    };
    drawWingHalf(-1);
    drawWingHalf(1);

    // Grand Royal Golden Crown (x = 15..32, y = 1..13)
    // Crown base band outline & fill
    g.rect(15, 8, 18, 6, goldOut);
    g.rect(16, 9, 16, 4, goldMid);
    g.rect(16, 12, 16, 1, goldDark);
    g.rect(16, 9, 16, 1, goldHi);

    // 5 Sculpted Crown Peaks & Arches with clear separation & pearl finials
    const peaks: Array<[number, number, number]> = [
      [16, 4, 2],
      [19, 2, 2],
      [23, 0, 2],
      [27, 2, 2],
      [30, 4, 2],
    ];
    // Crimson velvet crown cushion recessed cleanly behind peaks
    g.rect(17, 6, 14, 3, ribOut);
    g.rect(18, 7, 12, 2, ribDark);
    g.rect(20, 7, 8, 1, ribMid);

    for (const [px, py, pw] of peaks) {
      g.rect(px - 1, py + 1, pw + 2, 9 - py, goldOut);
      g.rect(px, py + 2, pw, 7 - py, goldMid);
      g.px(px, py + 2, goldHi);
    }
    // Gleaming pearl beads crowning each spike tip
    for (const [bx, by] of [
      [16, 4],
      [20, 2],
      [23, 0],
      [24, 0],
      [27, 2],
      [31, 4],
    ]) {
      g.px(bx, by, [255, 255, 255]);
    }
    // Central Royal Cabochon Jewels on Crown Band
    g.rect(23, 10, 2, 2, ruby);
    g.px(23, 10, [255, 200, 212]);
    g.rect(19, 10, 2, 2, sapphire);
    g.px(19, 10, [224, 242, 254]);
    g.rect(27, 10, 2, 2, emerald);
    g.px(27, 10, [209, 250, 229]);

    // Sculpted Plush Blush-Pink Satin Bow anchored below crown (y = 13..21)
    // Angled swallowtail ribbon tails (left & right flaring slightly outward)
    g.rect(15, 16, 5, 4, ribOut);
    g.rect(14, 18, 4, 3, ribOut);
    g.rect(16, 17, 3, 2, ribDark);
    g.rect(15, 19, 2, 1, ribMid);
    g.px(17, 20, ribOut);

    g.rect(28, 16, 5, 4, ribOut);
    g.rect(30, 18, 4, 3, ribOut);
    g.rect(29, 17, 3, 2, ribDark);
    g.rect(31, 19, 2, 1, ribMid);
    g.px(30, 20, ribOut);

    // Puffed curved side bow loops
    g.ellipse(18, 15, 4.6, 2.7, ribOut);
    g.ellipse(18, 15, 3.6, 1.8, ribMid);
    g.rect(16, 14, 2, 1, ribHi);
    g.ellipse(29, 15, 4.6, 2.7, ribOut);
    g.ellipse(29, 15, 3.6, 1.8, ribMid);
    g.rect(28, 14, 2, 1, ribHi);
    // Center bow knot with gold buckle gem
    g.rect(21, 13, 6, 5, ribOut);
    g.rect(22, 14, 4, 3, ribMid);
    g.rect(22, 14, 4, 1, ribHi);
    g.rect(23, 15, 2, 1, goldHi);

    return g.toScaledCanvas(2); // 96 x 44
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
  flowerCols: readonly string[]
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
  let idx = 0;
  for (let fx = x + 5; fx < x + w - 6; fx += 9) {
    ctx.fillStyle = flowerCols[idx % flowerCols.length];
    ctx.fillRect(fx, y, 4, 3);
    ctx.fillStyle = '#F7E28B';
    ctx.fillRect(fx + 1, y + 1, 2, 1);
    idx++;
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
// 1B. LÒ RÈN THỊ TRẤN — Modern European Metalcraft Atelier (296 x 176)
// =========================================================================

export function buildForgeStallProp(): HTMLCanvasElement {
  const w = FORGE_STALL.w; // 296
  const h = FORGE_STALL.h; // 176
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Soft ground shadow & clean architectural poured-concrete apron
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.fillRect(8, h - 9, w - 16, 9);
  drawOutlineRect(ctx, 10, h - 20, w - 20, 14, '#CBD5E1', '#1E293B');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(12, h - 18, w - 24, 3);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(12, h - 9, w - 24, 2);
  // Crisp expansion joints in concrete slab
  for (let sx = 46; sx < w - 34; sx += 44) {
    ctx.fillStyle = '#64748B';
    ctx.fillRect(sx, h - 18, 2, 11);
  }
  // Subtle warm linear step accent strips
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(16, h - 18, 12, 2);
  ctx.fillRect(w - 28, h - 18, 12, 2);

  // 2. Modern concrete & fluted-steel studio back wall (x = 82..276, y = 72..158)
  drawOutlineRect(ctx, 82, 72, 194, 86, '#DCE3EC', '#1E293B');
  // Architectural panel seams on upper light-concrete wall
  for (let px = 114; px < 270; px += 34) {
    ctx.fillStyle = '#C4CDD8';
    ctx.fillRect(px, 74, 1, 52);
  }
  ctx.fillStyle = '#EBF0F5';
  ctx.fillRect(84, 74, 190, 3);
  // Lower charcoal fluted-steel dado wainscot
  ctx.fillStyle = '#2B3646';
  ctx.fillRect(84, 126, 190, 30);
  ctx.fillStyle = '#C47B46'; // brushed copper trim bar
  ctx.fillRect(84, 124, 190, 3);
  for (let fx = 90; fx < 270; fx += 8) {
    ctx.fillStyle = '#38465A';
    ctx.fillRect(fx, 128, 3, 27);
    ctx.fillStyle = '#1E2734';
    ctx.fillRect(fx + 3, 128, 1, 27);
  }

  // 3. Raised Modern Glass Clerestory Skylight Monitor (x = 84..274, y = 13..34)
  drawOutlineRect(ctx, 84, 13, 190, 21, '#263242', '#0F172A');
  // Glowing amber industrial glass bays across clerestory
  for (let gx = 90; gx < 266; gx += 26) {
    drawOutlineRect(ctx, gx, 17, 22, 13, '#FDE68A', '#1E293B');
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(gx + 1, 26, 20, 3);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(gx + 2, 18, 8, 3);
    ctx.fillRect(gx + 12, 20, 4, 2);
  }
  // Crisp thin steel skylight coping bar
  drawOutlineRect(ctx, 80, 11, 198, 4, '#475569', '#0F172A');
  ctx.fillStyle = '#DC8E58';
  ctx.fillRect(82, 12, 194, 1);

  // 4. Cantilevered Standing-Seam Anthracite Zinc Roof Canopy (x = 12..284, y = 30..56)
  drawOutlineRect(ctx, 12, 30, w - 24, 25, '#253244', '#0F172A');
  ctx.fillStyle = '#3B4C63';
  ctx.fillRect(14, 32, w - 28, 5);
  for (let rx = 20; rx < w - 18; rx += 12) {
    ctx.fillStyle = '#182230';
    ctx.fillRect(rx, 31, 2, 18);
    ctx.fillStyle = '#4E627C';
    ctx.fillRect(rx + 2, 32, 1, 16);
  }
  // Signature brushed-copper overhanging fascia edge trim
  drawOutlineRect(ctx, 10, 48, w - 20, 7, '#B86B3A', '#1E140E');
  ctx.fillStyle = '#E8A574';
  ctx.fillRect(12, 49, w - 24, 2);
  ctx.fillStyle = '#7C4321';
  ctx.fillRect(12, 53, w - 24, 1);

  // 5. Sleek Insulated Cylindrical Stainless Exhaust Flue (x = 28..68, y = 2..56)
  drawOutlineRect(ctx, 30, 8, 36, 48, '#334155', '#0F172A');
  // Smooth cylindrical vertical specular sheen
  ctx.fillStyle = '#475569';
  ctx.fillRect(34, 9, 14, 46);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(38, 9, 6, 46);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(40, 9, 2, 46);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(58, 9, 7, 46);
  // 3 Brushed-copper structural flange collars
  for (const cy of [17, 32, 46]) {
    drawOutlineRect(ctx, 27, cy, 42, 4, '#C47B46', '#1E140E');
    ctx.fillStyle = '#F2BE94';
    ctx.fillRect(29, cy + 1, 38, 1);
  }
  // Modern floating rain-cap aligned at (x = 48, y = 2) for exhaust wisps
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(34, 5, 2, 4);
  ctx.fillRect(60, 5, 2, 4);
  drawOutlineRect(ctx, 22, 1, 52, 6, '#475569', '#0F172A');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(24, 2, 48, 2);

  // 6. Matte-Charcoal Architectural Fascia & Backlit Copper Signboard ("LÒ RÈN")
  drawOutlineRect(ctx, 16, 55, w - 32, 20, '#16202E', '#0A0F18');
  ctx.fillStyle = '#2B3A4E';
  ctx.fillRect(18, 56, w - 36, 2);
  // Sleek recessed signboard frame centered tightly over workshop bay
  drawOutlineRect(ctx, 118, 54, 116, 22, '#0F172A', '#B86B3A');
  ctx.fillStyle = '#E8A574';
  ctx.fillRect(120, 55, 112, 1);
  ctx.fillRect(120, 74, 112, 1);
  // Geometric copper anvil + hammer emblem snugly left of text
  ctx.fillStyle = '#DC8E58';
  ctx.fillRect(130, 62, 13, 3);
  ctx.fillRect(133, 65, 8, 4);
  ctx.fillRect(131, 69, 12, 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(138, 58, 3, 2);
  ctx.fillRect(140, 60, 2, 2);
  // Crisp warm-white architectural lettering balanced beside icon
  ctx.save();
  ctx.font = 'bold 12px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.fillText('LÒ RÈN', 186, 66);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('LÒ RÈN', 186, 65);
  ctx.restore();

  // 7. Structural Black Steel I-Beam Columns & Minimalist Brass Sconces
  for (const cx of [14, 79, 179, w - 24]) {
    drawOutlineRect(ctx, cx, 73, 10, h - 91, '#1E293B', '#0A0F18');
    ctx.fillStyle = '#3B4C63';
    ctx.fillRect(cx + 2, 74, 3, h - 93);
    // Bolted steel baseplate
    drawOutlineRect(ctx, cx - 2, h - 22, 14, 5, '#475569', '#0F172A');
    ctx.fillStyle = '#DC8E58';
    ctx.fillRect(cx, h - 20, 2, 2);
    ctx.fillRect(cx + 8, h - 20, 2, 2);
  }
  // Minimalist brass downward cylinder wall sconces flanking bay
  for (const sx of [91, 265]) {
    drawOutlineRect(ctx, sx, 76, 6, 10, '#B86B3A', '#1E140E');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx + 1, 84, 4, 3);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.2)';
    ctx.fillRect(sx - 2, 87, 10, 10);
  }

  // 8. Left Modern Steel & Copper Gas/Induction Forge Hearth (x = 22..80, y = 76..158)
  // Tapered matte-black extraction hood canopy
  drawOutlineRect(ctx, 20, 74, 60, 18, '#1E293B', '#0A0F18');
  ctx.fillStyle = '#334155';
  ctx.fillRect(22, 76, 56, 4);
  ctx.fillStyle = '#C47B46';
  ctx.fillRect(22, 88, 56, 2);
  // Dark refractory ceramic hearth housing
  drawOutlineRect(ctx, 22, 92, 58, 66, '#334155', '#0F172A');
  ctx.fillStyle = '#475569';
  ctx.fillRect(24, 94, 54, 3);
  // Brushed-copper chamfered furnace opening arch bezel
  drawOutlineRect(ctx, 28, 102, 46, 40, '#B86B3A', '#0F172A');
  drawOutlineRect(ctx, 31, 105, 40, 34, '#111827', '#090D14');
  // Sleek high-temp glowing ember bed (aligned with animated flame at x = 36, y = 114)
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(33, 129, 36, 8);
  ctx.fillStyle = '#F97316';
  ctx.fillRect(36, 126, 30, 8);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(40, 128, 22, 4);
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(44, 129, 14, 2);
  // Brushed brass & slate temperature gauge dial on side cheek
  drawOutlineRect(ctx, 73, 102, 6, 10, '#0F172A', '#B86B3A');
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(74, 104, 4, 3);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(74, 108, 4, 2);
  // Lower fuel cabinet louvers
  ctx.fillStyle = '#1E293B';
  for (let ly = 146; ly <= 152; ly += 3) {
    ctx.fillRect(30, ly, 42, 2);
  }

  // 9. Back Wall Illuminated Steel Pegboard Tool Display (x = 98..218, y = 80..112)
  drawOutlineRect(ctx, 98, 80, 118, 30, '#1B2533', '#0A0F18');
  // Warm linear under-cabinet LED strips top & bottom
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(100, 81, 114, 2);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(100, 108, 114, 1);
  // Crisp Pixel HD pegboard holes subtle texture
  ctx.fillStyle = '#283548';
  for (let py = 87; py < 107; py += 6) {
    for (let px = 104; px < 212; px += 8) {
      ctx.fillRect(px, py, 1, 1);
    }
  }
  // 1) Titanium Steel Pickaxe (curved crescent head)
  ctx.fillStyle = '#64748B';
  ctx.fillRect(112, 87, 2, 18);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(108, 86, 10, 3);
  ctx.fillRect(106, 88, 3, 2);
  ctx.fillRect(117, 88, 3, 2);
  ctx.fillRect(105, 89, 2, 2);
  ctx.fillRect(119, 89, 2, 2);
  // 2) Forged Gold Pickaxe (curved crescent head)
  ctx.fillStyle = '#92400E';
  ctx.fillRect(132, 87, 2, 18);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(128, 86, 10, 3);
  ctx.fillRect(126, 88, 3, 2);
  ctx.fillRect(137, 88, 3, 2);
  ctx.fillRect(125, 89, 2, 2);
  ctx.fillRect(139, 89, 2, 2);
  // 3) Mythic Crystal Pickaxe (curved crescent head)
  ctx.fillStyle = '#475569';
  ctx.fillRect(152, 87, 2, 18);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(148, 86, 10, 3);
  ctx.fillRect(146, 88, 3, 2);
  ctx.fillRect(157, 88, 3, 2);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(150, 85, 6, 2);
  ctx.fillRect(145, 89, 2, 2);
  ctx.fillRect(159, 89, 2, 2);
  // 4) Precision Crossed Smithing Hammer
  ctx.fillStyle = '#B86B3A';
  ctx.fillRect(172, 89, 2, 16);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(167, 87, 12, 5);
  ctx.fillStyle = '#64748B';
  ctx.fillRect(167, 91, 12, 1);
  // 5) Gleaming Forged Broadblade
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(190, 86, 3, 15);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(191, 87, 1, 12);
  ctx.fillStyle = '#DC8E58';
  ctx.fillRect(187, 99, 9, 2);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(190, 101, 3, 4);
  // 6) Modern Steel Tongs
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(204, 86, 2, 18);
  ctx.fillRect(207, 86, 2, 18);
  ctx.fillStyle = '#DC8E58';
  ctx.fillRect(204, 92, 5, 2);

  // 10. Center Heavy Bolted Steel Workbench & Precision Machined Anvil (x = 114..170, y = 118..158)
  drawOutlineRect(ctx, 118, 134, 48, 24, '#1E293B', '#0A0F18');
  ctx.fillStyle = '#334155';
  ctx.fillRect(120, 136, 44, 3);
  // 2 sleek tool cabinet drawers with brushed-copper handles
  drawOutlineRect(ctx, 123, 141, 17, 13, '#2B3A4E', '#0F172A');
  drawOutlineRect(ctx, 144, 141, 17, 13, '#2B3A4E', '#0F172A');
  ctx.fillStyle = '#E8A574';
  ctx.fillRect(128, 145, 7, 2);
  ctx.fillRect(149, 145, 7, 2);
  // Precision-machined gleaming steel anvil
  drawOutlineRect(ctx, 122, 127, 42, 8, '#475569', '#0F172A');
  drawOutlineRect(ctx, 129, 118, 26, 10, '#64748B', '#0F172A');
  drawOutlineRect(ctx, 115, 117, 16, 6, '#94A3B8', '#0F172A');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(130, 119, 24, 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(117, 118, 12, 1);
  // Glowing hot refined bar resting on anvil face
  ctx.fillStyle = '#F97316';
  ctx.fillRect(135, 116, 14, 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(138, 116, 8, 2);

  // 11. Right Brushed-Stainless Steel Quenching Tank (x = 186..218, y = 128..158)
  drawOutlineRect(ctx, 186, 130, 30, 28, '#64748B', '#0F172A');
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(188, 134, 8, 22);
  ctx.fillStyle = '#475569';
  ctx.fillRect(208, 134, 6, 22);
  // Crisp corner bracket rivets
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(186, 137, 30, 2);
  ctx.fillRect(186, 150, 30, 2);
  // Copper cooling feed pipe
  ctx.fillStyle = '#DC8E58';
  ctx.fillRect(216, 135, 3, 20);
  // Clear glowing sky-cyan coolant water surface
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(188, 131, 26, 5);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(189, 131, 24, 3);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(192, 132, 10, 1);

  // 12. Right Glass-Topped Mineral & Ingot Showcase Pedestal (x = 224..272, y = 116..158)
  // Dark slate architectural counter pedestal
  drawOutlineRect(ctx, 224, 135, 46, 23, '#1E293B', '#0A0F18');
  ctx.fillStyle = '#C47B46';
  ctx.fillRect(225, 135, 44, 2);
  // Clear glass display hood vitrine with dark velvet tray liner inside
  drawOutlineRect(ctx, 224, 117, 46, 19, 'rgba(224, 242, 254, 0.24)', '#334155');
  ctx.fillStyle = '#182230';
  ctx.fillRect(225, 131, 44, 4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.fillRect(226, 119, 12, 2);
  ctx.fillRect(226, 121, 5, 2);
  // Inside showcase: stacked gold, copper & platinum ingots + glowing crystals
  drawOutlineRect(ctx, 228, 127, 13, 7, '#EAB308', '#451A03');
  drawOutlineRect(ctx, 231, 122, 10, 6, '#F4BE94', '#6E381B');
  // Sparkling cyan quartz cluster
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(247, 125, 6, 9);
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(248, 123, 4, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(249, 124, 2, 3);
  // Amethyst crystal cluster
  ctx.fillStyle = '#7C3AED';
  ctx.fillRect(256, 126, 6, 8);
  ctx.fillStyle = '#C4B5FD';
  ctx.fillRect(257, 124, 4, 7);
  ctx.fillStyle = '#F5F3FF';
  ctx.fillRect(258, 125, 2, 2);

  return c;
}

// =========================================================================
// 1C. QUẦY NÂNG CẤP (LÔ SỐ 5) — Modern 2-Story Upgrade Atelier (364 x 248)
// =========================================================================

export function buildUpgradeStallProp(): HTMLCanvasElement {
  const w = UPGRADE_STALL.w; // 364
  const h = UPGRADE_STALL.h; // 248
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const bx1 = 18;
  const bx2 = w - 18; // 346
  const bw = bx2 - bx1; // 328
  const cx = Math.round(w / 2); // 182

  // 1. Soft grounded architectural shadow
  ctx.fillStyle = 'rgba(20, 38, 28, 0.24)';
  ctx.fillRect(10, h - 10, w - 20, 10);

  // 2. Modern Rooftop Upgrade Crest (Sleek Upward Chevron + Anvil-Diamond Emblem, NO temple flame)
  // Glass skylight atrium box atop flat roof (x = 114..250, y = 16..34)
  drawOutlineRect(ctx, 114, 18, 136, 16, '#334155', '#0F172A');
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(118, 20, 128, 12);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(120, 21, 56, 5);
  ctx.fillRect(184, 21, 40, 5);
  // Diagonal skylight mullions
  ctx.fillStyle = '#1E293B';
  for (let sx = 144; sx <= 220; sx += 26) {
    ctx.fillRect(sx, 19, 2, 14);
  }
  // Minimalist geometric crest emblem centered above atrium (x = 160..204, y = 2..22)
  drawOutlineRect(ctx, cx - 22, 4, 44, 20, '#1E293B', '#0F172A');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(cx - 20, 6, 40, 2);
  // Crisp cyan upward double-chevron "upgrade" mark
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(cx - 2, 9, 4, 2);
  ctx.fillRect(cx - 5, 11, 10, 2);
  ctx.fillRect(cx - 8, 13, 4, 2);
  ctx.fillRect(cx + 4, 13, 4, 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(cx - 2, 15, 4, 2);
  ctx.fillRect(cx - 5, 17, 10, 2);
  ctx.fillRect(cx - 8, 19, 4, 2);
  ctx.fillRect(cx + 4, 19, 4, 2);

  // Rooftop stainless steel guardrail along both flanks of the skylight
  ctx.fillStyle = '#64748B';
  for (let rx = bx1 + 10; rx <= 106; rx += 20) ctx.fillRect(rx, 24, 2, 8);
  for (let rx = 258; rx <= bx2 - 10; rx += 20) ctx.fillRect(rx, 24, 2, 8);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(bx1 + 6, 23, 104, 2);
  ctx.fillRect(254, 23, 104, 2);

  // Clean architectural flat parapet slab & matte graphite fascia band (y = 32..48)
  drawOutlineRect(ctx, bx1 - 6, 32, bw + 12, 8, '#F8F5EE', '#1E293B');
  ctx.fillStyle = '#DDD6C8';
  ctx.fillRect(bx1 - 4, 37, bw + 8, 2);
  drawOutlineRect(ctx, bx1 - 4, 39, bw + 8, 9, '#2E3642', '#0F172A');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(bx1, 43, bw, 2);

  // 3. Second Floor: Warm Alabaster + Oak Louver + Panoramic Glass Atelier (y = 48..112)
  drawOutlineRect(ctx, bx1, 48, bw, 64, '#F5F1E8', '#1E293B');

  // Vertical honey-oak architectural louver piers on left & right sides
  for (const px of [bx1 + 2, bx2 - 34]) {
    drawOutlineRect(ctx, px, 49, 32, 62, '#A46B38', '#3F2410');
    for (let lx = px + 4; lx < px + 30; lx += 5) {
      ctx.fillStyle = '#C99056';
      ctx.fillRect(lx, 51, 3, 58);
      ctx.fillStyle = '#7C4B21';
      ctx.fillRect(lx + 3, 51, 1, 58);
    }
    // Sleek matte-black architectural wall sconce
    drawOutlineRect(ctx, px + 13, 72, 6, 14, '#1E293B', '#0F172A');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(px + 14, 70, 4, 3);
    ctx.fillRect(px + 14, 85, 4, 3);
  }

  // Wide 3-Bay Panoramic Tinted Curtain Windows (x = 58..306, y = 54..104)
  drawOutlineRect(ctx, 56, 54, 252, 50, '#334155', '#0F172A');
  const bayStarts = [60, 144, 228];
  const bayW = 76;
  for (let b = 0; b < 3; b++) {
    const wx = bayStarts[b];
    // Modern dark slate-blue studio interior & crisp sky glass sheen
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(wx, 57, bayW, 44);
    ctx.fillStyle = '#2A4A63';
    ctx.fillRect(wx + 2, 59, bayW - 4, 40);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(wx + 2, 59, bayW - 4, 18);
    ctx.fillStyle = 'rgba(224, 242, 254, 0.32)';
    ctx.fillRect(wx + 4, 60, 18, 36);
    ctx.fillRect(wx + 26, 60, 6, 36);

    // Warm recessed track spotlights inside upper studio ceiling
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(wx + 12, 59, 10, 3);
    ctx.fillRect(wx + 54, 59, 10, 3);

    if (b === 0) {
      // Left bay: Minimalist blueprint grid & precision tool board
      drawOutlineRect(ctx, wx + 12, 68, 52, 24, '#0EA5E9', '#0C4A6E');
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(wx + 18, 74, 24, 2);
      ctx.fillRect(wx + 18, 80, 36, 2);
      ctx.fillRect(wx + 18, 86, 18, 2);
      ctx.fillRect(wx + 48, 72, 10, 10);
    } else if (b === 1) {
      // Center bay: Illuminated cyan holographic upgrade plinth silhouette
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.fillRect(wx + 18, 66, 40, 28);
      drawOutlineRect(ctx, wx + 26, 86, 24, 8, '#64748B', '#0F172A');
      ctx.fillStyle = '#7DD3FC';
      ctx.fillRect(wx + 34, 70, 8, 12);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(wx + 36, 66, 4, 4);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(wx + 28, 75, 4, 2);
      ctx.fillRect(wx + 44, 75, 4, 2);
    } else {
      // Right bay: Curated gem/ore showcase shelf with warm puck glow
      ctx.fillStyle = '#A46B38';
      ctx.fillRect(wx + 10, 77, 56, 3);
      ctx.fillRect(wx + 10, 90, 56, 3);
      ctx.fillStyle = '#F59E0B'; ctx.fillRect(wx + 16, 70, 7, 7);
      ctx.fillStyle = '#10B981'; ctx.fillRect(wx + 34, 69, 8, 8);
      ctx.fillStyle = '#F43F5E'; ctx.fillRect(wx + 52, 71, 7, 6);
      ctx.fillStyle = '#38BDF8'; ctx.fillRect(wx + 22, 83, 8, 7);
      ctx.fillStyle = '#A855F7'; ctx.fillRect(wx + 42, 83, 8, 7);
    }

    // Crisp aluminum window divider
    ctx.fillStyle = '#475569';
    ctx.fillRect(wx, 81, bayW, 2);
  }

  // 4. Cantilevered Modern Slate & Warm-Oak Canopy Fascia (y = 108..126)
  drawOutlineRect(ctx, bx1 - 10, 108, bw + 20, 12, '#1E293B', '#0F172A');
  ctx.fillStyle = '#475569';
  ctx.fillRect(bx1 - 8, 109, bw + 16, 2);
  // Warm oak soffit underside with recessed warm LED puck lights
  drawOutlineRect(ctx, bx1 - 6, 118, bw + 12, 8, '#A46B38', '#3F2410');
  ctx.fillStyle = '#C99056';
  ctx.fillRect(bx1 - 4, 119, bw + 8, 3);
  for (let lx = bx1 + 16; lx <= bx2 - 16; lx += 38) {
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(lx, 123, 8, 2);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
    ctx.fillRect(lx - 4, 125, 16, 12);
  }

  // 5. First Floor: Sleek Open Boutique Upgrade Gallery (y = 126..230)
  // Clean warm limestone wall & interior studio depth
  drawOutlineRect(ctx, bx1, 126, bw, 104, '#F5F1E8', '#1E293B');
  ctx.fillStyle = '#E5DFD3';
  ctx.fillRect(bx1 + 2, 126, bw - 4, 8);

  // Dark matte-slate architectural rear accent wall behind central vitrine
  drawOutlineRect(ctx, 112, 134, 140, 62, '#1E293B', '#0F172A');
  // Subtle illuminated geometric cyan/amber LED halo strip lining rear wall
  ctx.fillStyle = '#334155';
  ctx.fillRect(118, 140, 128, 50);
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(120, 140, 124, 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(120, 188, 124, 2);

  // Structural brushed-graphite steel columns framing 3 crisp bays
  for (const colX of [bx1, 104, 252, bx2 - 8]) {
    drawOutlineRect(ctx, colX, 126, 8, 104, '#334155', '#0F172A');
    ctx.fillStyle = '#64748B';
    ctx.fillRect(colX + 2, 127, 2, 102);
  }

  // LEFT BAY (x = 26..104): Modern Illuminated Mineral & Crystal Display Wall
  drawOutlineRect(ctx, 32, 134, 66, 62, '#F8FAFC', '#334155');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(35, 137, 60, 56);
  // Three floating oak shelves with sparkling faceted crystals
  for (const sy of [154, 174, 190]) {
    ctx.fillStyle = '#9A6330';
    ctx.fillRect(38, sy, 54, 4);
    ctx.fillStyle = '#D49A5A';
    ctx.fillRect(38, sy, 54, 1);
  }
  // Top shelf crystals (Copper, Gold, Emerald)
  drawOutlineRect(ctx, 42, 142, 10, 12, '#EA580C', '#7C2D12');
  drawOutlineRect(ctx, 60, 140, 10, 14, '#FACC15', '#854D0E');
  drawOutlineRect(ctx, 78, 142, 10, 12, '#10B981', '#064E3B');
  // Mid shelf crystals (Amethyst, Sapphire, Ruby)
  drawOutlineRect(ctx, 42, 162, 10, 12, '#A855F7', '#581C87');
  drawOutlineRect(ctx, 60, 160, 10, 14, '#38BDF8', '#0C4A6E');
  drawOutlineRect(ctx, 78, 162, 10, 12, '#F43F5E', '#881337');
  // Lower oak cabinet base
  drawOutlineRect(ctx, 30, 196, 70, 34, '#B57B42', '#3F2410');
  ctx.fillStyle = '#D49A5A';
  ctx.fillRect(32, 198, 66, 3);
  for (let kx = 36; kx <= 88; kx += 10) {
    ctx.fillStyle = '#8F5928';
    ctx.fillRect(kx, 204, 4, 22);
  }

  // RIGHT BAY (x = 260..338): Precision Enhancement Console & Blueprint Rack
  drawOutlineRect(ctx, 266, 134, 66, 62, '#F8FAFC', '#334155');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(269, 137, 60, 56);
  // Modern enhancement scrolls / vials on sleek dark pegs
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(274, 152, 50, 3);
  ctx.fillRect(274, 174, 50, 3);
  drawOutlineRect(ctx, 276, 140, 10, 12, '#38BDF8', '#0C4A6E');
  drawOutlineRect(ctx, 294, 141, 10, 11, '#F59E0B', '#78350F');
  drawOutlineRect(ctx, 312, 139, 10, 13, '#A855F7', '#581C87');
  // Compact matte-slate digital upgrade press / anvil bench
  drawOutlineRect(ctx, 264, 196, 70, 34, '#334155', '#0F172A');
  ctx.fillStyle = '#475569';
  ctx.fillRect(266, 198, 66, 4);
  // Glowing cyan digital gauge screen on front console
  drawOutlineRect(ctx, 276, 206, 26, 14, '#0F172A', '#1E293B');
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(279, 210, 12, 6);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(293, 212, 6, 4);
  // Precision brushed-steel mini anvil resting on benchtop
  drawOutlineRect(ctx, 286, 184, 30, 12, '#64748B', '#0F172A');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(288, 185, 26, 3);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(306, 188, 6, 2);

  // CENTER BAY (x = 112..252): Signature Fluted Oak Counter & Crystal Staff of Homa Vitrine
  // Glass Display Case perched on counter (x = 132..232, y = 148..184)
  drawOutlineRect(ctx, 130, 148, 104, 36, '#E0F2FE', '#334155');
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(133, 174, 98, 8);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(133, 174, 98, 1);
  // Soft cyan museum reflection across glass
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fillRect(136, 151, 22, 20);
  ctx.fillRect(162, 151, 8, 20);
  // Crisp Pixel HD Staff of Homa inside modern glass vitrine
  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(142, 162, 54, 4);
  ctx.fillStyle = '#E7D6A8';
  ctx.fillRect(144, 163, 8, 2);
  ctx.fillRect(184, 156, 4, 16);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(188, 156, 18, 16);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(198, 159, 12, 10);
  ctx.fillStyle = '#FCA5A5';
  ctx.fillRect(208, 162, 8, 4);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(192, 162, 6, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(194, 163, 2, 2);

  // Fluted Honey-Oak & Matte-Quartz Main Reception Counter (x = 112..252, y = 184..230)
  drawOutlineRect(ctx, 112, 184, 140, 46, '#B57B42', '#3F2410');
  // Thick brushed dark-quartz countertop slab with brass edge
  drawOutlineRect(ctx, 110, 182, 144, 9, '#334155', '#0F172A');
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(112, 183, 140, 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(112, 189, 140, 2);
  // Crisp vertical fluted oak slats across counter front
  for (let fx = 118; fx <= 242; fx += 8) {
    ctx.fillStyle = '#D49A5A';
    ctx.fillRect(fx, 194, 4, 32);
    ctx.fillStyle = '#8F5928';
    ctx.fillRect(fx + 4, 194, 2, 32);
  }
  // Minimalist center diamond-chevron brass plaque on counter front
  drawOutlineRect(ctx, cx - 14, 200, 28, 20, '#1E293B', '#0F172A');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(cx - 12, 202, 24, 16);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(cx - 10, 204, 20, 12);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(cx - 2, 207, 4, 2);
  ctx.fillRect(cx - 5, 209, 10, 2);
  ctx.fillRect(cx - 2, 211, 4, 3);

  // 6. Sleek Concrete-Limestone Plaza Base & Wide Modern Steps (y = 228..244)
  drawOutlineRect(ctx, 8, 228, w - 16, 14, '#CBD5E1', '#334155');
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(10, 229, w - 20, 5);
  for (let sx = 44; sx < w - 40; sx += 46) {
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(sx, 229, 2, 12);
  }
  // Centered wide illuminated welcome step
  drawOutlineRect(ctx, cx - 54, 232, 108, 12, '#E2E8F0', '#1E293B');
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(cx - 52, 233, 104, 4);
  // Subtle warm LED strip tucked beneath front step lip
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(cx - 46, 239, 92, 2);

  // Flanking minimalist concrete planter boxes with lush sage shrubs
  for (const px of [12, w - 42]) {
    drawOutlineRect(ctx, px, 214, 30, 14, '#E2E8F0', '#334155');
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(px + 2, 216, 26, 2);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(px + 3, 202, 24, 12);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(px + 6, 204, 18, 8);
    ctx.fillStyle = '#86EFAC';
    ctx.fillRect(px + 9, 205, 8, 3);
  }

  // 7. Crisp Modern Matte-Slate Signboard mounted cleanly onto canopy fascia
  drawWoodenFasciaSign(
    ctx,
    cx,
    111,
    196,
    24,
    'QUẦY NÂNG CẤP',
    '#1E293B',
    '#F59E0B',
    '#FEF9C3',
    13
  );

  return c;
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

  // Sleek steel posts & modern matte-slate/oak canopy matching Quầy Nâng Cấp
  g.rect(6, 6, 3, 12, [15, 23, 42]);
  g.rect(7, 7, 1, 10, [100, 116, 139]);
  g.rect(33, 6, 3, 12, [15, 23, 42]);
  g.rect(34, 7, 1, 10, [100, 116, 139]);
  g.rect(3, 2, 36, 6, [15, 23, 42]);
  g.rect(4, 3, 34, 3, [51, 65, 85]);
  g.rect(4, 3, 34, 1, [148, 163, 184]);
  g.rect(4, 6, 34, 1, [245, 158, 11]);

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
// 2. TRẠM THÚ CƯNG — Grand 2-Story Scandinavian-French Pet Villa (424 x 248)
// =========================================================================

function buildPetStationProp(): HTMLCanvasElement {
  const w = 424;
  const h = 248;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ground shadows anchored seamlessly under villa & garden playpen
  ctx.fillStyle = 'rgba(24, 44, 28, 0.22)';
  ctx.fillRect(10, h - 10, 276, 10);
  ctx.fillRect(292, h - 10, 124, 10);

  // --- GROUND FLOOR (x = 14..282, y = 128..238) ---
  drawOutlineRect(ctx, 14, h - 16, 268, 11, '#DCD4C2', '#473D32');
  ctx.fillStyle = '#F6F1E6';
  ctx.fillRect(16, h - 14, 264, 3);

  // Warm cream stucco walls + sage-emerald ceramic lower wainscot
  drawOutlineRect(ctx, 18, 128, 260, h - 144, '#FAF5E8', '#3B2C20');
  ctx.fillStyle = '#CBE0D4';
  ctx.fillRect(20, h - 42, 256, 24);
  ctx.fillStyle = '#5F9E84';
  ctx.fillRect(20, h - 44, 256, 3);
  for (let bx = 28; bx < 268; bx += 22) {
    ctx.fillStyle = '#A8CAB7';
    ctx.fillRect(bx, h - 38, 14, 14);
  }

  // Carved honey-oak architectural pilasters
  for (const px of [20, 96, 264]) {
    drawOutlineRect(ctx, px, 130, 12, h - 146, '#C48A52', '#3B2C20');
    ctx.fillStyle = '#E6B982';
    ctx.fillRect(px + 2, 132, 3, h - 150);
  }

  // Arched welcoming entrance glass door (x = 42..90, matches doorHitRect!)
  drawOutlineRect(ctx, 42, 152, 48, 80, '#2B5B4A', '#17362C');
  ctx.fillStyle = '#E6FAF5';
  ctx.fillRect(46, 156, 40, 56);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(50, 158, 7, 50);
  ctx.fillStyle = '#2B5B4A';
  ctx.fillRect(65, 156, 2, 56);
  ctx.fillStyle = '#E5BE67';
  ctx.fillRect(60, 186, 3, 10);
  ctx.fillRect(69, 186, 3, 10);
  drawOutlineRect(ctx, 40, h - 9, 52, 6, '#3A7D65', '#17362C');

  // Expansive panoramic 2-bay Pet Boutique Showcase Window (x = 114..258, y = 148..208)
  drawOutlineRect(ctx, 112, 146, 146, 62, '#2B5B4A', '#17362C');
  ctx.fillStyle = '#F2FBF8';
  ctx.fillRect(116, 150, 138, 44);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(116, 150, 138, 12);
  ctx.fillStyle = '#C99056';
  ctx.fillRect(116, 194, 138, 10);
  ctx.fillStyle = '#EBC28D';
  ctx.fillRect(116, 194, 138, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillRect(126, 150, 12, 42);
  ctx.fillRect(198, 150, 10, 42);
  ctx.fillStyle = '#2B5B4A';
  ctx.fillRect(184, 148, 3, 58);

  // Left Bay: Velvet rose cushion + sleeping ginger cat + yarn ball
  drawOutlineRect(ctx, 128, 182, 38, 12, '#F497A9', '#7C293D');
  ctx.fillStyle = '#FDE2E7';
  ctx.fillRect(130, 183, 34, 4);
  drawOutlineRect(ctx, 137, 174, 20, 10, '#E8833A', '#6B3418');
  ctx.fillStyle = '#F4A261';
  ctx.fillRect(138, 171, 4, 4);
  ctx.fillRect(150, 171, 4, 4);
  drawPillCircle(ctx, 173, 188, 4, '#38BDF8', '#0369A1');

  // Right Bay: Multi-tier honey-oak cat condo + calico kitten
  drawOutlineRect(ctx, 204, 182, 36, 12, '#EFE9DC', '#473D32');
  drawOutlineRect(ctx, 217, 162, 10, 20, '#D49A5A', '#5C3A16');
  drawOutlineRect(ctx, 207, 159, 30, 5, '#FAF5E8', '#473D32');
  drawOutlineRect(ctx, 215, 152, 13, 8, '#FFF7ED', '#5C3A16');
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(216, 153, 5, 3);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(224, 154, 3, 3);

  // Flower planter box neatly beneath boutique window
  drawTerracottaPlanterBox(ctx, 118, 209, 134, ['#F497A9', '#FDE047', '#FFFFFF']);

  // Adorable Shiba puppy sitting beside the entrance step
  drawOutlineRect(ctx, 24, h - 29, 13, 12, '#E59F49', '#4A2B16');
  drawOutlineRect(ctx, 25, h - 38, 12, 10, '#F5C47A', '#4A2B16');
  ctx.fillStyle = '#9C5E28';
  ctx.fillRect(25, h - 37, 3, 4);
  ctx.fillStyle = '#2B5B4A';
  ctx.fillRect(26, h - 28, 10, 2);

  // --- SECOND STORY (x = 26..270, y = 46..108) ---
  drawOutlineRect(ctx, 28, 52, 240, 56, '#FAF5E8', '#3B2C20');
  // Soft sage vertical timber siding stripes
  ctx.fillStyle = '#E8EFEA';
  ctx.fillRect(32, 56, 232, 48);
  // Two charming arched upper dormer windows with flower boxes & warm amber light
  for (const wx of [54, 198]) {
    drawOutlineRect(ctx, wx, 62, 44, 34, '#2B5B4A', '#17362C');
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(wx + 4, 66, 36, 26);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(wx + 8, 68, 8, 20);
    ctx.fillStyle = '#2B5B4A';
    ctx.fillRect(wx + 21, 66, 2, 26);
    ctx.fillRect(wx + 4, 78, 36, 2);
    // Tiny cute curled cat silhouette in right upstairs window!
    if (wx > 150) {
      ctx.fillStyle = '#6B4226';
      ctx.fillRect(wx + 26, 82, 10, 8);
      ctx.fillRect(wx + 27, 79, 3, 3);
      ctx.fillRect(wx + 32, 79, 3, 3);
    }
    drawTerracottaPlanterBox(ctx, wx - 2, 95, 48, ['#F472B6', '#FDE047']);
  }

  // Grand sculpted arched sage-teal tiled roof covering 2nd story (y = 14..60)
  drawCountrysideTileRoof(ctx, 14, 18, 268, 42, '#4A8972', '#1E3F33');
  // Creamy gable cornice framing central Cat-Paw Emblem Crest rising majestically!
  drawOutlineRect(ctx, 104, 10, 88, 52, '#FAF5E8', '#2B5B4A');
  drawCountrysideTileRoof(ctx, 96, 6, 104, 22, '#3C7A64', '#17362C', false);
  // Large adorable sculpted golden-ivory cat & paw crest medallion (y = 16..56)
  drawPillCircle(ctx, 148, 38, 17, '#E5BE67', '#5C4012');
  drawPillCircle(ctx, 148, 38, 14, '#2F6F58', '#17362C');
  ctx.fillStyle = '#FFF9DC';
  ctx.fillRect(142, 37, 12, 8);
  ctx.fillRect(139, 31, 4, 5);
  ctx.fillRect(146, 29, 4, 5);
  ctx.fillRect(153, 31, 4, 5);

  // Mid-level overhanging awning & grand fascia signboard joining both floors seamlessly!
  drawOutlineRect(ctx, 10, 102, 276, 24, '#2B5B4A', '#17362C');
  drawWoodenFasciaSign(
    ctx,
    148,
    104,
    182,
    20,
    'TRẠM THÚ CƯNG',
    '#1F4D3D',
    '#0E2A20',
    '#FFF7D6',
    12
  );
  drawClothAwning(ctx, 12, 124, 272, 12, '#4E8F78', '#FAF5E8', '#1E3F33');
  for (let lx = 26; lx < 270; lx += 22) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx, 136, 4, 3);
  }

  // Hanging adorable smiling cat blade sign on right wall (x=276..314, y=132..172)
  ctx.fillStyle = '#2B5B4A';
  ctx.fillRect(276, 138, 26, 3);
  ctx.fillRect(276, 135, 3, 14);
  drawPillCircle(ctx, 299, 152, 13, '#FDE68A', '#3B2C20');
  drawPillCircle(ctx, 299, 152, 11, '#FEF3C7', '#C6924E');
  ctx.fillStyle = '#3B2C20';
  ctx.fillRect(294, 149, 3, 2);
  ctx.fillRect(302, 149, 3, 2);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(298, 153, 3, 2);

  // --- RIGHT OUTDOOR GARDEN PLAYPEN (x = 292..416, y = 166..242) ---
  drawOutlineRect(ctx, 292, h - 18, 124, 12, '#78B85C', '#3F6A2E');
  // Soft stepping stone & lush blooms
  ctx.fillStyle = '#F472B6'; ctx.fillRect(302, h - 16, 4, 4);
  ctx.fillStyle = '#FDE047'; ctx.fillRect(362, h - 16, 4, 4);
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(404, h - 16, 4, 4);

  // Charming 2-tone Scandinavian Dog & Cat Villa inside courtyard
  drawOutlineRect(ctx, 310, h - 62, 48, 44, '#FAF5E8', '#3B2C20');
  drawCountrysideTileRoof(ctx, 304, h - 78, 60, 20, '#4E8F78', '#1E3F33', false);
  drawOutlineRect(ctx, 326, h - 46, 16, 26, '#3B2C20', '#1E150F');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(328, h - 55, 12, 4);

  // Spotted puppy playing + pastel ceramic water bowl + red ball
  drawOutlineRect(ctx, 370, h - 31, 13, 11, '#F5F0E4', '#4A3624');
  ctx.fillStyle = '#7A5438';
  ctx.fillRect(373, h - 29, 4, 4);
  drawOutlineRect(ctx, 376, h - 38, 10, 9, '#F5F0E4', '#4A3624');
  drawOutlineRect(ctx, 389, h - 24, 12, 7, '#60A5FA', '#1E3A8A');
  drawPillCircle(ctx, 405, h - 23, 4, '#FB7185', '#881337');

  // Glass-and-oak garden railing enclosure
  ctx.fillStyle = 'rgba(209, 250, 229, 0.5)';
  ctx.fillRect(294, h - 42, 120, 24);
  ctx.fillStyle = '#7C5131';
  ctx.fillRect(292, h - 43, 124, 3);
  for (const fx of [292, 322, 352, 382, 412]) {
    drawOutlineRect(ctx, fx, h - 44, 5, 28, '#C99056', '#4A2E1A');
  }

  return c;
}

// =========================================================================
// 3. PHỤ KIỆN & ĐỒ CHƠI — Parisian Haussmann Boutique (304 x 212)
// =========================================================================

function buildToyShopProp(): HTMLCanvasElement {
  const w = 304;
  const h = 212;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Soft sidewalk shadow & dressed pale limestone plinth
  ctx.fillStyle = 'rgba(20, 32, 48, 0.22)';
  ctx.fillRect(8, h - 9, w - 16, 9);
  drawOutlineRect(ctx, 12, h - 16, w - 24, 11, '#E6DAC6', '#4E4136');
  ctx.fillStyle = '#F6EFE2';
  ctx.fillRect(14, h - 15, w - 28, 3);
  for (let sx = 40; sx < w - 34; sx += 34) {
    ctx.fillStyle = '#C7B8A0';
    ctx.fillRect(sx, h - 14, 1, 8);
  }

  // 2. Haussmann Cream Ashlar Limestone Main Facade (x = 14..290, y = 84..198)
  drawOutlineRect(ctx, 14, 84, w - 28, h - 98, '#FBF6EC', '#253142');
  // Subtle horizontal French ashlar masonry lines
  for (let ay = 98; ay < 176; ay += 13) {
    ctx.fillStyle = '#ECE1CE';
    ctx.fillRect(16, ay, w - 32, 1);
  }
  // Rusticated corner stone quoins along left & right facade edges
  for (let qy = 92; qy < 172; qy += 16) {
    ctx.fillStyle = '#E8DCC6';
    ctx.fillRect(15, qy, 9, 8);
    ctx.fillRect(w - 24, qy, 9, 8);
    ctx.fillStyle = '#D4C4A8';
    ctx.fillRect(15, qy + 7, 9, 1);
    ctx.fillRect(w - 24, qy + 7, 9, 1);
  }

  // Deep French Powder-Navy & Gold Wainscoting Dado Base (y = 176..198)
  drawOutlineRect(ctx, 15, 176, w - 30, 22, '#1E3550', '#102033');
  ctx.fillStyle = '#D4A44A';
  ctx.fillRect(16, 175, w - 32, 2);
  for (const px of [104, 132, 162, 190, 224, 250]) {
    drawOutlineRect(ctx, px, 181, 20, 13, '#2B486B', '#102033');
    ctx.fillStyle = '#3B608B';
    ctx.fillRect(px + 2, 183, 16, 1);
  }

  // 3. Fluted Corinthian Pilasters with Gilded Capitals & Plinths
  for (const [px, pw] of [
    [14, 14],
    [84, 11],
    [w - 28, 14],
  ] as const) {
    drawOutlineRect(ctx, px, 84, pw, h - 98, '#F2E8D5', '#253142');
    ctx.fillStyle = '#DACAB0';
    ctx.fillRect(px + 3, 94, 2, h - 118);
    if (pw >= 14) {
      ctx.fillRect(px + 8, 94, 2, h - 118);
    }
    // Gilded capital below awning
    drawOutlineRect(ctx, px - 1, 98, pw + 2, 6, '#EAB84A', '#4A310B');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(px, 99, pw, 1);
    // Stepped stone base plinth
    drawOutlineRect(ctx, px - 1, h - 26, pw + 2, 12, '#D8C8AE', '#253142');
  }

  // 4. Grand Arched Parisian Boutique Door (x = 33..81, aligns EXACTLY with doorHitRect 1139..1187!)
  // Carved limestone arched surround
  drawOutlineRect(ctx, 31, 122, 52, 76, '#EAE0CC', '#253142');
  ctx.fillStyle = '#253142';
  ctx.fillRect(35, 115, 44, 9);
  ctx.fillRect(40, 112, 34, 4);
  ctx.fillStyle = '#EAE0CC';
  ctx.fillRect(36, 116, 42, 8);
  ctx.fillRect(41, 113, 32, 4);
  // Brass keystone centered at arch apex
  drawOutlineRect(ctx, 54, 110, 6, 8, '#EAB84A', '#4A310B');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(55, 111, 4, 2);

  // French Powder-Navy double-bevel door leaf
  drawOutlineRect(ctx, 36, 124, 42, 72, '#1E3A5F', '#0F1F33');
  // Curved arched transom window with gleaming golden crown silhouette
  drawOutlineRect(ctx, 41, 122, 32, 26, '#E8F4FC', '#0F1F33');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(43, 124, 10, 3);
  ctx.fillRect(43, 127, 4, 6);
  // Gold ribbon-crown emblem painted inside door glass
  ctx.fillStyle = '#EAB84A';
  ctx.fillRect(51, 134, 12, 4);
  ctx.fillRect(51, 131, 2, 3);
  ctx.fillRect(56, 129, 2, 5);
  ctx.fillRect(61, 131, 2, 3);
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(56, 135, 2, 2);
  // Lower beveled door panel with gold satin bow motif
  drawOutlineRect(ctx, 41, 155, 32, 30, '#284C7A', '#0F1F33');
  ctx.fillStyle = '#D4A44A';
  ctx.fillRect(44, 158, 26, 1);
  ctx.fillRect(44, 181, 26, 1);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(52, 166, 4, 3);
  ctx.fillRect(58, 166, 4, 3);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(56, 166, 2, 3);
  // Brass door handle & kick-plate
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(71, 154, 4, 6);
  ctx.fillStyle = '#C8922E';
  ctx.fillRect(38, 190, 38, 4);
  // Two stepped pale limestone entry stairs
  drawOutlineRect(ctx, 29, h - 10, 56, 5, '#EFE7D8', '#4E4136');
  drawOutlineRect(ctx, 32, h - 15, 50, 5, '#F8F2E6', '#4E4136');

  // 5. Three Tall Arched Parisian Glass Showcase Vitrines (x = 98..272, y = 112..180)
  const drawArchedVitrine = (
    vx: number,
    vw: number,
    backTop: string,
    backBot: string
  ) => {
    const vy = 112;
    const vh = 68;
    // Outer molded dark-navy wooden frame & stepped arch crown
    drawOutlineRect(ctx, vx, vy + 7, vw, vh - 7, '#1B3552', '#0F1F33');
    ctx.fillStyle = '#0F1F33';
    ctx.fillRect(vx + 3, vy + 2, vw - 6, 7);
    ctx.fillRect(vx + 7, vy, vw - 14, 4);
    ctx.fillStyle = '#1B3552';
    ctx.fillRect(vx + 4, vy + 3, vw - 8, 6);
    ctx.fillRect(vx + 8, vy + 1, vw - 16, 4);
    // Subtle gold inner fillet arch line
    ctx.fillStyle = '#EAB84A';
    ctx.fillRect(vx + 8, vy + 2, vw - 16, 1);

    // Interior velvet/plaster gallery backdrop
    ctx.fillStyle = backTop;
    ctx.fillRect(vx + 3, vy + 8, vw - 6, vh - 20);
    ctx.fillRect(vx + 6, vy + 4, vw - 12, 6);
    ctx.fillStyle = backBot;
    ctx.fillRect(vx + 3, vy + vh - 16, vw - 6, 13);
    // Recessed brass display spotlight at top of arch
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(vx + Math.floor(vw / 2) - 3, vy + 5, 6, 2);
    // Soft diagonal glass specular reflection glint
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.fillRect(vx + 6, vy + 11, 4, 22);
    ctx.fillRect(vx + 11, vy + 11, 2, 13);
    // Carved limestone sill ledge
    drawOutlineRect(ctx, vx - 2, vy + vh - 3, vw + 4, 4, '#EFE6D5', '#253142');
  };

  // --- VITRINE 1: Headwear & Jewelry (x = 99..152) ---
  drawArchedVitrine(99, 53, '#FFF8F0', '#E8D3CA');
  // Upper glass shelf & brass brackets
  ctx.fillStyle = '#D4A44A';
  ctx.fillRect(102, 143, 47, 2);
  // 1) Royal Gold Crown on crimson velvet cushion
  ctx.fillStyle = '#9F1239';
  ctx.fillRect(108, 137, 16, 6);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(109, 132, 14, 5);
  ctx.fillRect(109, 128, 2, 4);
  ctx.fillRect(115, 127, 2, 5);
  ctx.fillRect(121, 128, 2, 4);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(110, 133, 12, 1);
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(115, 133, 2, 2);
  // 2) Sparkling Silver Tiara on right stand
  ctx.fillStyle = '#475569';
  ctx.fillRect(132, 138, 12, 5);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(131, 133, 14, 4);
  ctx.fillRect(136, 130, 4, 3);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(137, 133, 2, 2);

  // Lower shelf: Display Bust with Pink Bunny-Ear Bow Headband + Pearl Necklace
  // Headband stand
  ctx.fillStyle = '#D9B9A0';
  ctx.fillRect(111, 154, 10, 10);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(110, 151, 12, 3);
  ctx.fillRect(111, 146, 3, 5);
  ctx.fillRect(118, 146, 3, 5);
  ctx.fillStyle = '#FCE7F3';
  ctx.fillRect(112, 147, 1, 3);
  ctx.fillRect(119, 147, 1, 3);
  // Pearl necklace on dark navy velvet neck bust
  ctx.fillStyle = '#1E3A5F';
  ctx.fillRect(130, 154, 14, 11);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(132, 155, 2, 2);
  ctx.fillRect(134, 157, 2, 2);
  ctx.fillRect(136, 158, 2, 2);
  ctx.fillRect(138, 157, 2, 2);
  ctx.fillRect(140, 155, 2, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(136, 160, 2, 2);

  // --- VITRINE 2 (HERO CENTER): Angel Wings, Royal Cape & Magic Wand (x = 158..213) ---
  drawArchedVitrine(158, 55, '#1D334E', '#122236');
  // Subtle warm cone spotlight illuminating white wings
  ctx.fillStyle = 'rgba(254, 243, 199, 0.14)';
  ctx.fillRect(172, 120, 27, 46);
  // Sculpted Curved Feathered White Angel Wings on mannequin (positive widths for universal canvas rendering)!
  const drawVitrineWing = (side: -1 | 1) => {
    const drawSeg = (dx: number, w: number, y: number, h: number) => {
      const rx = side === -1 ? 182 - dx - w : 189 + dx;
      ctx.fillRect(rx, y, w, h);
    };
    // Crisp dark feather outline stepped upward toward outer tip
    ctx.fillStyle = '#0F172A';
    drawSeg(0, 6, 132, 11);
    drawSeg(5, 6, 129, 13);
    drawSeg(10, 7, 126, 13);
    drawSeg(15, 5, 124, 8);
    // Pearl white inner feather fill
    ctx.fillStyle = '#FFFFFF';
    drawSeg(0, 6, 133, 7);
    drawSeg(5, 6, 130, 9);
    drawSeg(10, 6, 127, 9);
    drawSeg(15, 4, 125, 5);
    // Sky-ice lower feather shadow band
    ctx.fillStyle = '#CFE7F8';
    drawSeg(0, 5, 140, 2);
    drawSeg(5, 5, 139, 2);
    drawSeg(10, 5, 136, 2);
  };
  drawVitrineWing(-1);
  drawVitrineWing(1);

  // Brass mannequin neck post, royal white fur collar & flared crimson cape
  ctx.fillStyle = '#EAB84A';
  ctx.fillRect(184, 128, 3, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(178, 135, 15, 4);
  ctx.fillStyle = '#9F1239';
  ctx.fillRect(179, 139, 13, 12);
  ctx.fillRect(177, 149, 17, 11);
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(181, 139, 9, 12);
  ctx.fillRect(179, 149, 13, 10);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(184, 136, 3, 3); // golden brooch clasp
  ctx.fillRect(177, 158, 17, 2); // gilded hem
  // Diagonal Golden Star Magic Wand resting beside cape
  ctx.fillStyle = '#78350F';
  ctx.fillRect(202, 148, 2, 14);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(200, 143, 6, 5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(202, 145, 2, 2);
  // White marble display riser pedestal
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(170, 160, 31, 6);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(170, 164, 31, 2);

  // --- VITRINE 3: Bags, Hats & Plush Toys (x = 219..272) ---
  drawArchedVitrine(219, 53, '#FDF4F6', '#E5CED6');
  ctx.fillStyle = '#D4A44A';
  ctx.fillRect(222, 143, 47, 2);
  // 1) Mini Pastel Backpack with Gold Clasp
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(227, 131, 12, 12);
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(228, 132, 10, 4);
  ctx.fillStyle = '#EAB84A';
  ctx.fillRect(231, 137, 4, 2);
  // 2) Cute Dusty-Rose Ribbon Beret Hat
  ctx.fillStyle = '#881337';
  ctx.fillRect(247, 135, 16, 4);
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(249, 131, 12, 5);
  ctx.fillStyle = '#FDA4AF';
  ctx.fillRect(251, 132, 6, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(258, 136, 3, 2);
  // Lower shelf: Snow Flower Bouquet + Cute Teddy Bear + Gold Ribbon Gift Box
  // Snow bouquet
  ctx.fillStyle = '#0284C7';
  ctx.fillRect(225, 158, 6, 7);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(223, 151, 10, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(225, 152, 6, 4);
  // Cute Plush Teddy Bear with round ears, muzzle, eyes & red satin bow
  drawPillCircle(ctx, 240, 149, 2, '#9A5B2C', '#4A2810');
  drawPillCircle(ctx, 248, 149, 2, '#9A5B2C', '#4A2810');
  drawPillCircle(ctx, 244, 160, 5, '#A66939', '#4A2810');
  drawPillCircle(ctx, 244, 153, 4, '#BA7D4B', '#4A2810');
  ctx.fillStyle = '#F5DCC0';
  ctx.fillRect(242, 153, 4, 3);
  ctx.fillStyle = '#29150A';
  ctx.fillRect(241, 151, 1, 1);
  ctx.fillRect(246, 151, 1, 1);
  ctx.fillRect(243, 154, 2, 1);
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(241, 157, 6, 2);
  // Rose & Gold Gift Box
  drawOutlineRect(ctx, 254, 154, 13, 11, '#F472B6', '#831843');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(259, 154, 3, 11);
  ctx.fillRect(254, 159, 13, 2);

  // 6. Wrought-Iron French Balconette Window Flower Boxes beneath the 3 Vitrines
  const drawFlowerBalconette = (fx: number, fw: number) => {
    drawOutlineRect(ctx, fx, 179, fw, 9, '#1E293B', '#0F172A');
    ctx.fillStyle = '#334155';
    for (let bx = fx + 4; bx < fx + fw - 3; bx += 6) {
      ctx.fillRect(bx, 180, 2, 7);
    }
    // Lush emerald ivy leaves & dusty-pink roses + lavender buds
    for (let lx = fx + 2; lx < fx + fw - 4; lx += 7) {
      ctx.fillStyle = '#2F6F4E';
      ctx.fillRect(lx, 175, 6, 5);
      ctx.fillStyle = '#48A170';
      ctx.fillRect(lx + 1, 174, 4, 3);
    }
    for (let i = 0, rx = fx + 4; rx < fx + fw - 6; i++, rx += 10) {
      ctx.fillStyle = i % 3 === 0 ? '#F472B6' : i % 3 === 1 ? '#C4B5FD' : '#FB7185';
      ctx.fillRect(rx, 172, 5, 4);
      ctx.fillStyle = '#FFF1F2';
      ctx.fillRect(rx + 1, 173, 2, 1);
    }
  };
  drawFlowerBalconette(100, 51);
  drawFlowerBalconette(159, 53);
  drawFlowerBalconette(220, 51);

  // 7. Parisian Slate-Blue Zinc Mansard Roof & Glowing Dormer Windows (y = 26..66)
  drawOutlineRect(ctx, 10, 30, w - 20, 36, '#3C5875', '#1C2A39');
  ctx.fillStyle = '#53769A';
  ctx.fillRect(12, 32, w - 24, 5);
  // Classic vertical zinc standing seams
  for (let rx = 20; rx < w - 18; rx += 10) {
    ctx.fillStyle = '#263B50';
    ctx.fillRect(rx, 31, 2, 32);
    ctx.fillStyle = '#6A8FB5';
    ctx.fillRect(rx + 2, 32, 1, 30);
  }
  // Ornate wrought-iron roof cresting rail with tiny gold finials
  ctx.fillStyle = '#182433';
  ctx.fillRect(14, 26, w - 28, 3);
  for (let rx = 18; rx < w - 16; rx += 9) {
    ctx.fillStyle = '#182433';
    ctx.fillRect(rx, 22, 2, 5);
    ctx.fillStyle = '#EAB84A';
    ctx.fillRect(rx, 20, 2, 2);
  }
  // Flanking gilded corner roof finial urns
  for (const fx of [12, w - 20]) {
    drawOutlineRect(ctx, fx, 18, 8, 13, '#253142', '#0F172A');
    ctx.fillStyle = '#EAB84A';
    ctx.fillRect(fx + 2, 15, 4, 3);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(fx + 2, 21, 4, 5);
  }
  // 2 Arched Glowing European Dormer Windows on mansard wings
  for (const dx of [34, 240]) {
    drawOutlineRect(ctx, dx, 36, 30, 24, '#F2E8D5', '#1C2A39');
    ctx.fillStyle = '#1C2A39';
    ctx.fillRect(dx + 3, 33, 24, 4);
    ctx.fillStyle = '#F2E8D5';
    ctx.fillRect(dx + 4, 34, 22, 3);
    // Warm backlit window panes
    drawOutlineRect(ctx, dx + 6, 40, 18, 16, '#FEF3C7', '#253142');
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(dx + 8, 50, 14, 4);
    ctx.fillStyle = '#253142';
    ctx.fillRect(dx + 14, 41, 2, 14);
    ctx.fillRect(dx + 7, 47, 16, 2);
  }
  // Sculpted cream limestone cornice & gold molding rail above signboard
  drawOutlineRect(ctx, 8, 60, w - 16, 9, '#EFE6D5', '#253142');
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(10, 61, w - 20, 2);
  ctx.fillStyle = '#D4A44A';
  ctx.fillRect(10, 66, w - 20, 2);

  // 8. Giant Sculpted Rooftop Winged Royal Crown & Rose Bow Crest (96 x 44 HD!)
  ctx.drawImage(buildHdRooftopEmblem('toy'), Math.round(w / 2) - 48, 0);

  // 9. Royal Navy Enamel & Brushed-Gold Boutique Signboard ("PHỤ KIỆN & ĐỒ CHƠI")
  drawOutlineRect(ctx, 14, 68, w - 28, 22, '#243C5A', '#102033');
  drawOutlineRect(ctx, 62, 68, 180, 22, '#14263E', '#EAB84A');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(64, 70, 176, 1);
  ctx.fillRect(64, 87, 176, 1);
  // Subtle golden corner rosettes on enamel plaque
  for (const [rx, ry] of [
    [66, 72],
    [236, 72],
    [66, 84],
    [236, 84],
  ]) {
    ctx.fillStyle = '#EAB84A';
    ctx.fillRect(rx, ry, 2, 2);
  }
  ctx.save();
  ctx.font = 'bold 11px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(10, 18, 30, 0.72)';
  ctx.fillText('PHỤ KIỆN & ĐỒ CHƠI', w / 2 + 1, 80);
  ctx.fillStyle = '#FFF6CF';
  ctx.fillText('PHỤ KIỆN & ĐỒ CHƠI', w / 2, 79);
  ctx.restore();

  // Flanking Parisian wrought-iron wall sconces
  for (const sx of [34, w - 44]) {
    drawOutlineRect(ctx, sx, 72, 10, 14, '#182433', '#0A0F18');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx + 2, 75, 6, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx + 3, 76, 2, 3);
  }

  // 10. Scalloped Striped Dusty-Rose & Champagne-Cream Parisian Awning (y = 89..104)
  const stripeW = 12;
  const awStart = 14;
  const awWidth = w - 28;
  for (let i = 0; i * stripeW < awWidth; i++) {
    const sx = awStart + i * stripeW;
    const sw = Math.min(stripeW, awStart + awWidth - sx);
    const isRose = i % 2 === 0;
    drawOutlineRect(ctx, sx, 89, sw, 12, isRose ? '#C75878' : '#FFF9EE', '#253142');
    ctx.fillStyle = isRose ? '#DF7896' : '#FFFFFF';
    ctx.fillRect(sx + 1, 90, Math.max(1, sw - 2), 2);
    // Scalloped hanging lip + gold trim fringe
    ctx.fillStyle = isRose ? '#A83F5E' : '#EFE3C8';
    ctx.fillRect(sx + 1, 98, Math.max(1, sw - 2), 3);
    ctx.fillStyle = '#EAB84A';
    ctx.fillRect(sx + 2, 101, Math.max(1, sw - 4), 2);
  }
  // Tiny warm glowing fairy café bulbs tucked under awning lip
  for (let lx = 26; lx < w - 24; lx += 24) {
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx, 103, 3, 3);
  }

  return c;
}

// =========================================================================
// 4. TIỆM TÓC CHỊ HAI — Grand 2-Story Parisian Ivory & Rose Hair Maison (324 x 252)
// =========================================================================

function buildHairSalonProp(): HTMLCanvasElement {
  const w = 324;
  const h = 252;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft ambient ground shadow
  ctx.fillStyle = 'rgba(26, 36, 26, 0.22)';
  ctx.fillRect(10, h - 10, w - 20, 10);

  // --- GROUND FLOOR (x = 14..310, y = 132..242) ---
  drawOutlineRect(ctx, 14, h - 16, w - 28, 11, '#E2DBD0', '#4A3832');
  drawOutlineRect(ctx, 18, 130, w - 36, h - 146, '#FCF6EE', '#472B24');
  // Soft blush-rose dado wainscot & brass trim
  ctx.fillStyle = '#ECC5C2';
  ctx.fillRect(20, h - 40, w - 40, 22);
  ctx.fillStyle = '#C97B76';
  ctx.fillRect(20, h - 42, w - 40, 3);

  // Fluted ivory classical pilasters framing doorway & showcase
  for (const px of [18, 100, w - 30]) {
    drawOutlineRect(ctx, px, 132, 12, h - 148, '#EFE6DA', '#472B24');
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(px + 2, 134, 3, h - 152);
  }

  // Animated modern LED barber pole mounted on left column (x=20..33, y=172..208 -> animated at +173!)
  drawOutlineRect(ctx, 20, 172, 13, 36, '#FFFFFF', '#3A2E34');
  drawOutlineRect(ctx, 19, 168, 15, 5, '#E5BE67', '#3A2E34');
  drawOutlineRect(ctx, 19, 207, 15, 5, '#E5BE67', '#3A2E34');

  // Double French glass boutique entrance doors (x=45..95)
  drawOutlineRect(ctx, 45, 158, 50, 78, '#7A3E3A', '#3D1D1B');
  ctx.fillStyle = '#F2F9FC';
  ctx.fillRect(49, 162, 19, 64);
  ctx.fillRect(72, 162, 19, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(52, 164, 4, 56);
  ctx.fillRect(75, 164, 4, 56);
  ctx.fillStyle = '#E5BE67';
  ctx.fillRect(65, 192, 2, 14);
  ctx.fillRect(73, 192, 2, 14);
  drawOutlineRect(ctx, 42, h - 9, 56, 6, '#9B4B46', '#3D1D1B');

  // Grand 3-Bay Boutique Glass Showcase displaying wig mannequins & vanity mirrors (x=114..290, y=150..212)
  drawOutlineRect(ctx, 114, 150, 176, 62, '#6E3B35', '#3D1D1B');
  ctx.fillStyle = '#FFF5F5';
  ctx.fillRect(118, 154, 168, 42);
  ctx.fillStyle = '#FADADD';
  ctx.fillRect(118, 154, 168, 10);
  // Fluted oak counter
  ctx.fillStyle = '#C99068';
  ctx.fillRect(118, 196, 168, 12);
  ctx.fillStyle = '#ECC6AA';
  ctx.fillRect(118, 196, 168, 2);
  ctx.fillStyle = '#6E3B35';
  ctx.fillRect(174, 154, 3, 54);
  ctx.fillRect(231, 154, 3, 54);

  // Showcase Bay 1: Bob Nâu Hạt Dẻ
  drawOutlineRect(ctx, 127, 158, 38, 24, '#FFFFFF', '#D47B78');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(130, 161, 32, 18);
  drawOutlineRect(ctx, 141, 192, 12, 4, '#E5BE67', '#78350F');
  drawOutlineRect(ctx, 144, 187, 6, 5, '#FCE2CC', '#5A3825');
  drawOutlineRect(ctx, 140, 174, 14, 13, '#FDE7D4', '#5A3825');
  ctx.fillStyle = '#5C341E';
  ctx.fillRect(138, 171, 18, 14);
  ctx.fillRect(137, 176, 4, 12);
  ctx.fillRect(153, 176, 4, 12);
  ctx.fillStyle = '#9A603E';
  ctx.fillRect(140, 172, 14, 5);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(151, 177, 3, 2);

  // Showcase Bay 2: Tóc Dài Xoăn Vàng Mật Ong
  drawOutlineRect(ctx, 184, 158, 38, 24, '#FFFFFF', '#D47B78');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(187, 161, 32, 18);
  drawOutlineRect(ctx, 197, 192, 12, 4, '#E5BE67', '#78350F');
  drawOutlineRect(ctx, 200, 187, 6, 5, '#FCE2CC', '#5A3825');
  drawOutlineRect(ctx, 196, 174, 14, 13, '#FDE7D4', '#5A3825');
  ctx.fillStyle = '#C98A28';
  ctx.fillRect(193, 170, 20, 7);
  ctx.fillRect(191, 175, 6, 17);
  ctx.fillRect(209, 175, 6, 17);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(195, 171, 16, 4);
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(200, 169, 6, 3);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(220, 187, 4, 8);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(225, 189, 4, 6);

  // Showcase Bay 3: Tóc Búi Cao Thanh Lịch
  drawOutlineRect(ctx, 241, 158, 38, 24, '#FFFFFF', '#D47B78');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(244, 161, 32, 18);
  drawOutlineRect(ctx, 254, 192, 12, 4, '#E5BE67', '#78350F');
  drawOutlineRect(ctx, 257, 187, 6, 5, '#FCE2CC', '#5A3825');
  drawOutlineRect(ctx, 253, 174, 14, 13, '#FDE7D4', '#5A3825');
  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(253, 165, 14, 6);
  ctx.fillRect(251, 170, 18, 7);
  ctx.fillRect(251, 176, 3, 6);
  ctx.fillRect(266, 176, 3, 6);
  ctx.fillStyle = '#10B981';
  ctx.fillRect(249, 167, 20, 2);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(266, 166, 3, 3);

  // Blooming rose planter box beneath boutique window
  drawTerracottaPlanterBox(ctx, 124, 213, 156, ['#F472B6', '#FFE4E6', '#FDE047']);

  // --- SECOND STORY (x = 24..300, y = 52..106) ---
  drawOutlineRect(ctx, 26, 52, 272, 54, '#FCF6EE', '#472B24');
  // Twin tall French windows with Juliet iron balconies & glowing salon pendant lights
  for (const wx of [52, 128, 204]) {
    drawOutlineRect(ctx, wx, 60, 52, 38, '#7A3E3A', '#3D1D1B');
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(wx + 4, 64, 44, 30);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(wx + 8, 66, 12, 24);
    ctx.fillStyle = '#7A3E3A';
    ctx.fillRect(wx + 25, 64, 2, 30);
    // Tiny hanging pendant glow inside upstairs studio
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(wx + 24, 65, 4, 5);
    // Delicate wrought-iron balcony railing across sill
    ctx.fillStyle = '#3D1D1B';
    ctx.fillRect(wx - 4, 86, 60, 2);
    ctx.fillRect(wx - 4, 96, 60, 2);
    for (let bx = wx; bx < wx + 54; bx += 8) {
      ctx.fillRect(bx, 88, 2, 8);
    }
    // Cute rose blooms along balcony box
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(wx + 8, 91, 4, 4);
    ctx.fillRect(wx + 38, 91, 4, 4);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(wx + 22, 92, 4, 3);
  }

  // Sculpted Parisian dusty-rose mansard roof (y = 14..56)
  drawCountrysideTileRoof(ctx, 10, 18, w - 20, 38, '#B85C56', '#4A1F1A');
  // Ornate ivory-gold roof ridge & large golden Scissors-Crown emblem crest
  drawOutlineRect(ctx, 30, 14, w - 60, 6, '#EFE6DA', '#472B24');
  ctx.fillStyle = '#E5BE67';
  ctx.fillRect(36, 16, w - 72, 2);
  drawPillCircle(ctx, w / 2, 26, 18, '#E5BE67', '#5C4012');
  drawPillCircle(ctx, w / 2, 26, 15, '#8A3B36', '#471815');
  // Minimalist crisp golden scissors icon
  ctx.fillStyle = '#FFF9DC';
  ctx.fillRect(w / 2 - 7, 20, 4, 5);
  ctx.fillRect(w / 2 + 3, 20, 4, 5);
  ctx.fillRect(w / 2 - 4, 24, 8, 2);
  ctx.fillRect(w / 2 - 6, 27, 4, 6);
  ctx.fillRect(w / 2 + 2, 27, 4, 6);

  // Seamless wide boutique fascia signboard & scalloped rose-ivory awning joining both floors!
  drawOutlineRect(ctx, 12, 102, w - 24, 24, '#7A3530', '#3E1714');
  drawWoodenFasciaSign(
    ctx,
    w / 2,
    104,
    196,
    20,
    'TIỆM TÓC CHỊ HAI',
    '#8A3B36',
    '#471815',
    '#FFF5D6',
    12
  );
  drawClothAwning(ctx, 12, 126, w - 24, 12, '#C86E68', '#FAF2EC', '#5C2220');
  drawSoftPaperLantern(ctx, 34, 138, '#E07A74', '#FFF5E1');
  drawSoftPaperLantern(ctx, w - 34, 138, '#E07A74', '#FFF5E1');

  return c;
}

// =========================================================================
// 5. SÀI GÒN TÂN THỜI — True 1px-Native Pixel HD Fashion Maison (168x108 -> 336x216)
//    Matches Trạm Trứng's exact crisp pastel-storybook Pixel HD craft!
// =========================================================================

interface BoutiquePxBuf {
  w: number;
  h: number;
  set: (x: number, y: number, c: string | null) => void;
  get: (x: number, y: number) => string | null;
  rect: (x: number, y: number, rw: number, rh: number, c: string) => void;
  outlineRect: (x: number, y: number, rw: number, rh: number, fill: string, edge: string) => void;
  ellipse: (cx: number, cy: number, rx: number, ry: number, c: string) => void;
  line: (x0: number, y0: number, x1: number, y1: number, c: string) => void;
  outline: (edge: string) => void;
  star: (cx: number, cy: number, r: number, col: string, core?: string) => void;
  toCanvas2x: () => HTMLCanvasElement;
}

function makeBoutiquePxBuf(w: number, h: number): BoutiquePxBuf {
  const buf: Array<string | null> = new Array(w * h).fill(null);
  const set = (x: number, y: number, c: string | null) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= w || iy >= h) return;
    buf[iy * w + ix] = c;
  };
  const get = (x: number, y: number) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= w || iy >= h) return null;
    return buf[iy * w + ix];
  };
  const rect = (x: number, y: number, rw: number, rh: number, c: string) => {
    for (let py = Math.round(y); py < Math.round(y + rh); py++) {
      for (let px = Math.round(x); px < Math.round(x + rw); px++) {
        set(px, py, c);
      }
    }
  };
  const outlineRect = (x: number, y: number, rw: number, rh: number, fill: string, edge: string) => {
    rect(x, y, rw, rh, edge);
    if (rw > 2 && rh > 2) rect(x + 1, y + 1, rw - 2, rh - 2, fill);
  };
  const ellipse = (cx: number, cy: number, rx: number, ry: number, c: string) => {
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const dx = (px - cx) / Math.max(0.5, rx);
        const dy = (py - cy) / Math.max(0.5, ry);
        if (dx * dx + dy * dy <= 1.0) set(px, py, c);
      }
    }
  };
  const line = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    for (let i = 0; i < 400; i++) {
      set(ix0, iy0, c);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = err * 2;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  };
  const outline = (edge: string) => {
    const toAdd: Array<[number, number]> = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (buf[y * w + x] !== null) continue;
        if (
          (x > 0 && buf[y * w + (x - 1)] !== null) ||
          (x < w - 1 && buf[y * w + (x + 1)] !== null) ||
          (y > 0 && buf[(y - 1) * w + x] !== null) ||
          (y < h - 1 && buf[(y + 1) * w + x] !== null)
        ) {
          toAdd.push([x, y]);
        }
      }
    }
    for (const [x, y] of toAdd) set(x, y, edge);
  };
  const star = (cx: number, cy: number, r: number, col: string, core = '#FFFFFF') => {
    for (let d = -r; d <= r; d++) {
      set(cx + d, cy, col);
      set(cx, cy + d, col);
    }
    set(cx, cy, core);
  };
  const toCanvas2x = () => {
    const out = createCanvas(w * 2, h * 2);
    const ctx = out.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const col = buf[y * w + x];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x * 2, y * 2, 2, 2);
      }
    }
    return out;
  };
  return { w, h, set, get, rect, outlineRect, ellipse, line, outline, star, toCanvas2x };
}

function drawPxRoseBush(p: BoutiquePxBuf, cx: number, cy: number, wide = 10) {
  for (let x = cx - wide; x <= cx + wide; x++) {
    const ny = Math.round(Math.sin((x - cx) * 0.55) * 1.2);
    p.set(x, cy + ny, '#15803D');
    p.set(x, cy - 1 + ny, (x + cy) % 2 === 0 ? '#22C55E' : '#4ADE80');
    p.set(x, cy + 1 + ny, '#14532D');
  }
  const spots: Array<[number, number, string]> = [
    [-wide + 3, -1, '#FB7185'],
    [-2, -2, '#F9A8D4'],
    [3, -1, '#FDA4AF'],
    [wide - 3, -1, '#FEF08A'],
    [0, 0, '#FFFFFF'],
  ];
  for (const [dx, dy, c] of spots) {
    if (Math.abs(dx) > wide - 1) continue;
    p.rect(cx + dx, cy + dy - 1, 2, 2, c);
    p.set(cx + dx, cy + dy - 1, '#FFFFFF');
  }
}

function drawPxMannequinGown(
  p: BoutiquePxBuf,
  mx: number,
  topY: number,
  bodiceCol: string,
  skirtHi: string,
  skirtMid: string,
  skirtSh: string,
  trimCol: string
) {
  // Pedestal marble cube + thin brass stand
  p.outlineRect(mx - 4, topY + 14, 9, 4, '#FFFDF9', '#B4761A');
  p.set(mx, topY + 13, '#C9A47A');
  // Sculpted mannequin head + slender neck
  p.rect(mx - 1, topY - 1, 3, 3, '#F5DFC9');
  p.set(mx - 1, topY - 1, '#FFF6EE');
  p.set(mx, topY + 2, '#E6C2A3');
  // Fitted satin bodice
  p.rect(mx - 2, topY + 3, 5, 3, bodiceCol);
  p.set(mx - 1, topY + 3, '#FFFFFF');
  p.rect(mx - 2, topY + 6, 5, 1, trimCol); // golden waist ribbon
  // Flared princess ruffled ballgown skirt!
  for (let row = 0; row < 7; row++) {
    const hw = 2 + Math.floor((row * 4.5) / 6);
    for (let dx = -hw; dx <= hw; dx++) {
      const col = dx <= -1 ? skirtHi : dx <= 2 ? skirtMid : skirtSh;
      p.set(mx + dx, topY + 7 + row, col);
    }
    if (row === 6) {
      for (let dx = -hw; dx <= hw; dx += 2) {
        p.set(mx + dx, topY + 13, '#FFFDF9'); // scalloped lace hem pixels!
      }
    }
  }
  p.set(mx - 2, topY + 10, '#FEF08A');
  p.set(mx + 2, topY + 11, '#FFFFFF');
}

function buildSaigonBoutiqueProp(): HTMLCanvasElement {
  const nw = 168;
  const nh = 108;
  const p = makeBoutiquePxBuf(nw, nh);
  const cx = 84; // exact world center (168px on 336px canvas!)
  const out = '#4E2A3C'; // warm rose-plum pixel outline (matches Trạm Trứng!)

  // 1. Soft pixel ground shadow & elevated ivory-rose checkerboard marble plinth
  p.rect(6, nh - 4, nw - 12, 3, 'rgba(74, 36, 56, 0.22)');
  p.outlineRect(7, nh - 9, nw - 14, 6, '#F8E3EB', out);
  for (let tx = 9; tx < nw - 10; tx += 6) {
    p.rect(tx, nh - 8, 4, 4, Math.floor(tx / 6) % 2 === 0 ? '#FFFFFF' : '#F4BCD2');
  }
  // Entry white marble step + plush rose-red carpet runner (door center = x=84)
  p.outlineRect(cx - 17, nh - 5, 34, 4, '#FFFDF9', out);
  p.rect(cx - 10, nh - 6, 20, 5, '#E14D7B');
  p.rect(cx - 10, nh - 6, 1, 5, '#FEF08A');
  p.rect(cx + 9, nh - 6, 1, 5, '#FEF08A');

  // 2. Main 2-story Porcelain Ivory-Cream Maison Body (y = 28..99)
  for (let y = 28; y <= 99; y++) {
    for (let x = 9; x <= nw - 10; x++) {
      const nx = (x - cx) / 74;
      const shade = nx > 0.52 ? '#EED5C1' : nx > 0.1 ? '#F9EAD9' : '#FFFDF8';
      // Subtle horizontal ashlar stone bands matching Trạm Trứng craft
      const isBand = (y === 54 || y === 75 || y === 97) && x > 10 && x < nw - 11;
      p.set(x, y, isBand ? '#E5C8B0' : shade);
    }
  }
  // Crisp outer wall frame
  p.rect(8, 28, 1, 72, out);
  p.rect(nw - 9, 28, 1, 72, out);
  p.rect(8, 99, nw - 16, 1, out);

  // Soft blush-pink fluted vertical pilasters with golden caps
  for (const px of [10, 55, 108, nw - 15]) {
    p.rect(px, 29, 5, 70, '#F5D4E1');
    p.rect(px, 29, 1, 70, '#FFF6FA');
    p.rect(px + 4, 29, 1, 70, '#D49EB4');
    // Gold capitals
    p.rect(px - 1, 29, 7, 2, '#E5A93A');
    p.rect(px - 1, 29, 7, 1, '#FEF08A');
    p.rect(px - 1, 53, 7, 2, '#E5A93A');
    p.rect(px - 1, 96, 7, 2, '#E5A93A');
  }

  // 3. Cute Curved Scalloped Strawberry-Rose Mansard Dome Roof (y = 8..28)
  for (let y = 8; y <= 28; y++) {
    const t = (y - 8) / 20; // 0 top .. 1 eaves
    const hw = Math.round(68 + t * 11 - (1 - t) * (1 - t) * 8);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / Math.max(1, hw);
      const light = -nx * 0.35 + (0.45 - t) * 0.55;
      // Scalloped shingle wave rows
      const rowWave = Math.floor(t * 9 + Math.sin(nx * Math.PI * 8) * 0.35) % 2 === 0;
      const ribDist = Math.min(
        Math.abs(Math.abs(nx) - 0.34),
        Math.abs(Math.abs(nx) - 0.68)
      );
      const isGoldRib = ribDist < 0.025 && t > 0.12 && t < 0.94;
      let rc: string;
      if (isGoldRib) rc = light > -0.05 ? '#FEF08A' : '#D97706';
      else if (light > 0.25) rc = rowWave ? '#FBCFE8' : '#F9A8D4';
      else if (light > 0.02) rc = rowWave ? '#F48FB1' : '#E9729E';
      else if (light > -0.22) rc = rowWave ? '#D85A89' : '#C64877';
      else rc = '#A6345F';
      p.set(x, y, rc);
    }
    p.set(cx - hw - 1, y, out);
    p.set(cx + hw + 1, y, out);
  }
  // Top roof ridge highlight
  for (let x = cx - 60; x <= cx + 60; x++) {
    p.set(x, 7, out);
    p.set(x, 8, '#FFF1F6');
  }

  // Two cute arched sunlit dormer windows perched on the rose mansard roof!
  for (const dx of [34, 118]) {
    // White arched dormer frame
    p.ellipse(dx + 8, 17, 7, 6, '#FFFDF9');
    p.rect(dx + 1, 17, 15, 7, '#FFFDF9');
    // Glowing golden interior glass
    p.ellipse(dx + 8, 18, 4.5, 4, '#FBBF24');
    p.rect(dx + 4, 18, 9, 5, '#FEF08A');
    p.rect(dx + 8, 14, 1, 9, '#B4761A');
    p.rect(dx + 4, 19, 9, 1, '#B4761A');
    // Tiny cornice outline
    p.rect(dx, 23, 17, 1, out);
    p.set(dx + 5, 16, '#FFFFFF');
  }

  // Pearl-beaded gilded cornice ledge separating roof & 2nd floor (y = 26..29)
  p.outlineRect(5, 26, nw - 10, 4, '#E5A93A', out);
  p.rect(6, 27, nw - 12, 1, '#FEF08A');
  for (let px = 10; px < nw - 10; px += 6) {
    p.set(px, 28, '#FFFDF8'); // tiny ivory pearl bead!
  }

  // Grand Center Rooftop Crest: Puffy Golden Ribbon Bow + Pink Crystal Heart!
  p.ellipse(cx, 10, 14, 8, '#FFFDF9');
  p.ellipse(cx, 10, 12, 6, '#FDE68A');
  // Left & right plump bow loops
  p.ellipse(cx - 8, 8, 6.5, 4.2, '#FACC15');
  p.ellipse(cx - 9, 7, 4.5, 2.5, '#FEF9C3');
  p.ellipse(cx + 8, 8, 6.5, 4.2, '#EAB308');
  p.ellipse(cx + 9, 7, 4.5, 2.5, '#FEF08A');
  // Sparkly ruby-pink center jewel knot + tiny crown star
  p.ellipse(cx, 8, 3.2, 3.2, '#FB7185');
  p.set(cx - 1, 7, '#FFFFFF');
  p.star(cx, 2, 2, '#FEF08A');

  // 4. 2nd Floor Arched Couture French Windows + Gold Juliet Flower Balconies!
  for (const wx of [22, 73, 124]) {
    const wcx = wx + 11;
    // Soft blush outer arch bezel
    p.ellipse(wcx, 40, 11.5, 9.5, '#F9C8DC');
    p.rect(wx, 40, 23, 12, '#F9C8DC');
    p.ellipse(wcx, 40, 10, 8, '#B4761A');
    p.rect(wx + 2, 40, 19, 10, '#B4761A');

    // Bright sky-mint reflective glass interior
    for (let gy = 33; gy <= 49; gy++) {
      for (let gx = wx + 3; gx <= wx + 19; gx++) {
        const ddx = (gx - wcx) / 8.5;
        const ddy = gy < 40 ? (gy - 40) / 7 : 0;
        if (ddx * ddx + ddy * ddy > 1.0) continue;
        const gc = gy < 38 ? '#E0F2FE' : gy < 44 ? '#93D5FB' : '#FEF08A';
        p.set(gx, gy, gc);
      }
    }
    // Soft cream draped curtains flanking panes
    p.rect(wx + 3, 39, 3, 11, '#FFFDF9');
    p.rect(wx + 17, 39, 3, 11, '#FFFDF9');
    p.set(wx + 6, 40, '#F5EFE6');
    p.set(wx + 16, 40, '#F5EFE6');
    // Crisp white & gold muntin crossbars
    p.rect(wcx, 33, 1, 17, '#FFFDF9');
    p.rect(wx + 3, 41, 17, 1, '#FFFDF9');
    // Diagonal pixel glass gleam
    p.set(wx + 6, 35, '#FFFFFF');
    p.set(wx + 7, 36, '#FFFFFF');
    p.set(wx + 6, 37, '#E0F2FE');

    // Gilded Juliet balcony rail + overflowing pixel rose cluster!
    p.rect(wx - 2, 48, 27, 1, '#FEF08A');
    p.rect(wx - 2, 52, 27, 1, '#B4761A');
    for (let rx = wx - 1; rx <= wx + 23; rx += 4) {
      p.rect(rx, 49, 1, 3, '#E5A93A');
    }
    drawPxRoseBush(p, wcx, 50, 9);
  }

  // 5. Luxury Signboard Marquee Backing (text painted crisp at 2x below!) & Scalloped Awning
  p.outlineRect(26, 54, 116, 12, '#6B2742', '#E5A93A');
  p.rect(28, 56, 112, 8, '#531C33');
  p.star(33, 60, 2, '#FEF08A');
  p.star(135, 60, 2, '#FEF08A');
  // Warm pearl globe wall sconces flanking plaque
  for (const sx of [17, nw - 17]) {
    p.rect(sx, 57, 1, 6, '#B4761A');
    p.ellipse(sx, 56, 3.2, 3.2, '#FEF9C3');
    p.set(sx - 1, 55, '#FFFFFF');
    p.set(sx - 3, 56, out);
    p.set(sx + 3, 56, out);
  }

  // Cute curved strawberry-rose & cream scalloped Parisian awning (y = 66..74)
  for (let ax = 9; ax < nw - 9; ax++) {
    const stripe = Math.floor((ax - 9) / 7) % 2 === 0;
    const localX = (ax - 9) % 7;
    const droop = localX === 0 || localX === 6 ? 6 : 8;
    for (let ay = 66; ay < 66 + droop; ay++) {
      const col = stripe
        ? ay < 69 ? '#F9A8D4' : ay < 72 ? '#F472A5' : '#D94B83'
        : ay < 71 ? '#FFFDF9' : '#F3E5EC';
      p.set(ax, ay, col);
    }
    p.set(ax, 66 + droop, out);
    if (localX === 0 && ax > 9) p.set(ax, 72, '#FEF08A'); // tiny gold pearl bead
  }
  p.rect(9, 65, nw - 18, 1, out);

  // 6. Ground Floor Grand Couture Display Windows (Left & Right) + Arched Center Door!
  const drawShowcaseWin = (
    wx: number,
    d1: [string, string, string, string, string],
    d2: [string, string, string, string, string]
  ) => {
    const wy = 75;
    const ww = 38;
    const wh = 23;
    p.outlineRect(wx - 1, wy - 1, ww + 2, wh + 2, '#E5A93A', out);
    // Warm sunlit boutique interior backdrop
    for (let y = wy; y < wy + wh; y++) {
      const bgCol = y < wy + 8 ? '#FFF9EE' : y < wy + 17 ? '#FDEAF1' : '#EBC5D2';
      p.rect(wx, y, ww, 1, bgCol);
    }
    // Deep rose velvet corner curtain swags
    for (let cy = 0; cy < 9; cy++) {
      const cw = 8 - cy;
      if (cw > 0) {
        p.rect(wx, wy + cy, cw, 1, '#BE3E6A');
        p.rect(wx + ww - cw, wy + cy, cw, 1, '#BE3E6A');
      }
    }
    // Overhead golden display spotlight beam pixels
    p.rect(wx + 10, wy, 4, 2, '#FEF9C3');
    p.rect(wx + 24, wy, 4, 2, '#FEF9C3');
    // Sculpted haute-couture evening gown mannequins!
    drawPxMannequinGown(p, wx + 11, wy + 5, d1[0], d1[1], d1[2], d1[3], d1[4]);
    drawPxMannequinGown(p, wx + 26, wy + 5, d2[0], d2[1], d2[2], d2[3], d2[4]);
    // Crisp glossy diagonal glass gleam
    p.line(wx + 3, wy + 2, wx + 1, wy + 14, '#FFFFFF');
    p.line(wx + 5, wy + 2, wx + 3, wy + 10, '#E0F2FE');
  };

  drawShowcaseWin(
    16,
    ['#F472A5', '#FCE7F3', '#F9A8D4', '#EC4899', '#FEF08A'],
    ['#FFFDF9', '#FEF9C3', '#FDE68A', '#EAB308', '#F472A5']
  );
  drawShowcaseWin(
    114,
    ['#38BDF8', '#E0F2FE', '#7DD3FC', '#0284C7', '#FFFFFF'],
    ['#A78BFA', '#F5F3FF', '#DDD6FE', '#7C3AED', '#FEF08A']
  );

  // Center Arched Double Glass Boutique Doors (exact door alignment: x = 70..98 native -> 140..196 px!)
  p.ellipse(cx, 83, 14.5, 10, '#FFF6FA');
  p.rect(cx - 14, 83, 29, 17, '#FFF6FA');
  p.ellipse(cx, 83, 12.5, 8.5, '#B4761A');
  p.rect(cx - 12, 83, 25, 17, '#B4761A');
  // Warm sky-gold glowing glass door panes
  for (let y = 76; y <= 98; y++) {
    for (let x = cx - 11; x <= cx + 11; x++) {
      const dx = (x - cx) / 11;
      const dy = y < 83 ? (y - 83) / 7 : 0;
      if (dx * dx + dy * dy > 1.0) continue;
      const gc = y < 82 ? '#E0F2FE' : y < 91 ? '#FEF3C7' : '#FBCFE8';
      p.set(x, y, gc);
    }
  }
  // Center split & gilded door handles
  p.rect(cx, 75, 1, 24, out);
  p.rect(cx - 3, 87, 1, 5, '#EAB308');
  p.rect(cx + 2, 87, 1, 5, '#EAB308');
  p.set(cx - 3, 87, '#FEF9C3');
  p.set(cx + 2, 87, '#FEF9C3');
  // Glossy door glass shine
  p.line(cx - 8, 79, cx - 9, 92, '#FFFFFF');
  p.line(cx + 4, 79, cx + 3, 89, '#FFFFFF');

  // Flanking sculpted rose-topiary trees in gilded porcelain urns!
  for (const tx of [61, 107]) {
    // Urn
    p.outlineRect(tx - 4, 93, 9, 6, '#FFFDF9', out);
    p.rect(tx - 4, 93, 9, 1, '#E5A93A');
    // Stem
    p.rect(tx, 87, 1, 6, '#78350F');
    // Lush round pixel canopy dotted with blush roses
    p.ellipse(tx, 84, 5.5, 5.5, '#15803D');
    p.ellipse(tx, 83, 4.5, 4.5, '#22C55E');
    p.ellipse(tx - 1, 82, 2.5, 2.2, '#4ADE80');
    p.set(tx - 2, 82, '#FB7185');
    p.set(tx + 2, 81, '#FEF08A');
    p.set(tx + 1, 85, '#F9A8D4');
    p.set(tx - 2, 85, '#FFFFFF');
  }
  // Tiny pastel shopping bags tucked beside door steps
  p.outlineRect(55, 95, 5, 5, '#F9A8D4', out);
  p.set(57, 94, out);
  p.outlineRect(109, 95, 5, 5, '#BAE6FD', out);
  p.set(111, 94, out);

  // Convert crisp 1px native buffer -> 336x216 world prop (ZERO smoothing!)
  const result = p.toCanvas2x();
  const rCtx = result.getContext('2d')!;
  rCtx.imageSmoothingEnabled = false;
  rCtx.fillStyle = '#FEF3C7';
  rCtx.font = '800 11px monospace, system-ui, sans-serif';
  rCtx.textAlign = 'center';
  rCtx.textBaseline = 'middle';
  rCtx.fillText('SÀI GÒN TÂN THỜI', 168, 121);
  return result;
}

// =========================================================================
// 5B. TƯỢNG CÔ NÀNG THỎ DẠ HỘI — True 1px-Native Pixel HD Statue (68x108 -> 136x216)
//     Stands proudly beside Sài Gòn Tân Thời in exact Trạm Trứng Pixel HD craft!
// =========================================================================

export function buildBunnyFashionistaStatueProp(): HTMLCanvasElement {
  const nw = 68;
  const nh = 108;
  const p = makeBoutiquePxBuf(nw, nh);
  const cx = 34;
  const out = '#4E2A3C'; // crisp warm rose-plum pixel outline!

  // 1. Ornate Tiered Pearl-Marble & Gold Circular Pedestal (y = 83..105)
  p.ellipse(cx, 103, 25, 4.5, 'rgba(74, 36, 56, 0.24)');
  // Wide marble octagon bottom plinth
  p.outlineRect(cx - 22, 95, 45, 8, '#F4E5EC', out);
  p.rect(cx - 21, 96, 43, 2, '#FFFFFF');
  p.rect(cx + 12, 96, 10, 6, '#DFC4D0');
  // Cylindrical fluted pedestal column
  p.outlineRect(cx - 17, 85, 35, 11, '#F8EBF0', out);
  p.rect(cx - 16, 86, 12, 9, '#FFFFFF');
  p.rect(cx + 9, 86, 8, 9, '#DEC2CD');
  // Gold garland swags & front plaque ("FASHION" accent bar)
  for (const gx of [-10, 0, 10]) {
    p.set(cx + gx - 2, 87, '#E5A93A');
    p.set(cx + gx - 1, 88, '#FACC15');
    p.set(cx + gx, 88, '#FEF08A');
    p.set(cx + gx + 1, 88, '#FACC15');
    p.set(cx + gx + 2, 87, '#E5A93A');
  }
  p.outlineRect(cx - 8, 90, 17, 4, '#FDE68A', '#A16207');
  p.rect(cx - 6, 91, 13, 1, '#FEF9C3');
  // Top gilded cushion rim pedestal cap
  p.ellipse(cx, 85, 19, 3.2, '#E5A93A');
  p.ellipse(cx, 84, 17, 2.4, '#FFF5F8');

  // 2. Sculpted Princess Ballgown Skirt (`váy dạ hội`, y = 51..84)
  // Flowing sheer back rose-pink bow tails
  for (const dir of [-1, 1]) {
    p.line(cx + dir * 6, 54, cx + dir * 18, 70, '#EC4899');
    p.line(cx + dir * 6, 55, cx + dir * 17, 72, '#F472A5');
    p.line(cx + dir * 8, 56, cx + dir * 19, 73, '#DB2777');
    p.set(cx + dir * 17, 73, '#F9A8D4');
  }
  // Grand multi-layered flared ruffled tulle ballgown
  for (let row = 0; row <= 32; row++) {
    const t = row / 32;
    const hw = Math.round(5 + Math.pow(t, 0.78) * 16.5);
    const y = 52 + row;
    for (let dx = -hw; dx <= hw; dx++) {
      const nx = dx / Math.max(1, hw);
      // Graceful billowing pleats shading
      const pleat = Math.sin(nx * Math.PI * 5) > 0.25;
      // Upper ivory-pearl satin scalloped overskirt swag!
      const overskirtEnd = 0.56 + Math.cos(nx * Math.PI * 2.5) * 0.08;
      let col: string;
      if (t < overskirtEnd) {
        if (Math.abs(t - overskirtEnd) < 0.05) col = '#FACC15'; // gold lace trim!
        else col = nx < -0.2 ? '#FFFFFF' : nx < 0.35 ? '#FFF1F6' : '#F6C2D4';
      } else {
        if (t > 0.94 && Math.abs(dx) % 3 === 0) col = '#FFFDF9'; // scalloped bottom hem!
        else if (nx < -0.3) col = pleat ? '#FCE7F3' : '#F9A8D4';
        else if (nx < 0.28) col = pleat ? '#F9A8D4' : '#F472A5';
        else col = pleat ? '#EC4899' : '#BE185D';
      }
      p.set(cx + dx, y, col);
    }
  }
  // Sparkling gold diamond accents scattered on skirt
  p.star(cx - 9, 74, 1, '#FEF08A');
  p.star(cx + 8, 71, 1, '#FEF08A');
  p.set(cx, 79, '#FFFFFF');
  p.set(cx + 12, 78, '#FEF08A');

  // 3. Fitted Off-Shoulder Satin Bodice & Poised Opera-Gloved Arms (y = 42..52)
  // Left arm delicately curved on hip
  p.line(cx - 6, 44, cx - 11, 49, '#FFE8D8');
  p.line(cx - 11, 49, cx - 9, 53, '#FFFDF9'); // white silk opera glove
  // Right poised arm gracefully raising a tiny golden folding fan!
  p.line(cx + 6, 44, cx + 13, 43, '#FFE8D8');
  p.line(cx + 13, 43, cx + 16, 39, '#FFFDF9'); // white gloved hand
  // Chic golden scalloped folding fan!
  for (let fx = -6; fx <= 6; fx++) {
    for (let fy = -6; fy <= 0; fy++) {
      const dist = Math.hypot(fx, fy);
      if (dist >= 1.5 && dist <= 6.2 && Math.abs(fx) <= Math.abs(fy) * 1.45) {
        p.set(cx + 16 + fx, 38 + fy, dist > 5 ? '#E5A93A' : Math.abs(fx) % 2 === 0 ? '#FEF08A' : '#FBCFE8');
      }
    }
  }
  // Satin corset bodice + pearl puff sleeves + golden heart brooch
  p.rect(cx - 5, 43, 11, 9, '#F472A5');
  p.rect(cx - 5, 43, 3, 9, '#FBCFE8');
  p.rect(cx + 3, 43, 3, 9, '#BE185D');
  p.ellipse(cx - 6, 44, 2.5, 2, '#FFFDF9');
  p.ellipse(cx + 6, 44, 2.5, 2, '#FFFDF9');
  p.rect(cx - 5, 51, 11, 1, '#FACC15'); // golden waist sash
  p.set(cx, 46, '#FEF08A'); // tiny gold brooch!

  // 4. Silky Champagne-Blonde Flowing Hair Behind Shoulders (y = 22..48)
  p.ellipse(cx, 36, 12.5, 11.5, '#E6B08A');
  p.ellipse(cx - 1, 35, 11.5, 10.5, '#FDE0B2');
  p.ellipse(cx - 2, 31, 9.5, 7, '#FEF9C3');

  // 5. Iconic Tall Graceful Bunny Ears (y = 4..24)!
  for (const [earCx, tilt] of [
    [cx - 6, -0.22],
    [cx + 6, 0.22],
  ] as const) {
    for (let dy = 0; dy <= 18; dy++) {
      const t = dy / 18;
      const ox = Math.round((t - 1) * tilt * 14);
      const ex = earCx + ox;
      const ey = 6 + dy;
      const hw = t < 0.2 ? 2 : t < 0.78 ? 3 : 2;
      for (let dx = -hw; dx <= hw; dx++) {
        const inner = Math.abs(dx) <= hw - 1.5 && dy >= 3 && dy <= 16;
        p.set(ex + dx, ey, inner ? '#F9A8D4' : dx < 0 ? '#FFFFFF' : '#F2D8E2');
      }
    }
  }

  // 6. Super Cute Fashionista Bunny Face (exact Trạm Trứng / Tiểu Lễ Vật pixel eyes!)
  p.ellipse(cx, 33, 8.5, 7.5, '#F5C4AC');
  p.ellipse(cx - 0.5, 32.5, 8, 7, '#FFE4D1');
  p.ellipse(cx - 2, 30.5, 5, 4, '#FFF6F0');
  // Sparkling ruby-rose anime eyes + curled lashes + pure-white catchlights!
  for (const ex of [cx - 4, cx + 4]) {
    p.rect(ex - 1, 31, 3, 4, '#FFFFFF');
    p.rect(ex - 1, 31, 3, 2, '#9F1239');
    p.rect(ex - 1, 33, 3, 2, '#FB7185');
    p.set(ex - 1, 31, '#FFFFFF'); // bright anime catchlight!
    p.set(ex + 1, 34, '#FCE7F3');
    // Curled dark eyelash crest
    p.rect(ex - 1, 30, 3, 1, '#3B1020');
  }
  // Rosy blush cheeks + sweet poised smile + pearl drop earrings
  p.rect(cx - 7, 35, 2, 1, '#FDA4AF');
  p.rect(cx + 5, 35, 2, 1, '#FDA4AF');
  p.set(cx, 36, '#BE123C');
  p.set(cx - 8, 37, '#FFFFFF');
  p.set(cx + 8, 37, '#FFFFFF');

  // 7. Layered Silky Front Bangs + Anime Gloss Crescent + Golden Princess Tiara!
  for (let fx = -9; fx <= 9; fx++) {
    const bangBot = 28 + ((Math.abs(fx) % 4 === 0) ? 2 : 0) + (Math.abs(fx) > 6 ? 3 : 0);
    for (let fy = 22; fy <= bangBot; fy++) {
      const dist = (fx * fx) / 100 + ((fy - 28) * (fy - 28)) / 42;
      if (dist > 1.0 && fy < 27) continue;
      p.set(cx + fx, fy, fy <= 24 ? '#FEF9C3' : '#FDE0B2');
    }
  }
  // Crisp silky gloss band pixels across hair crown
  p.rect(cx - 5, 24, 9, 1, '#FFFFFF');

  // Golden 3-prong Jewel Tiara perched neatly between bunny ears!
  p.rect(cx - 5, 22, 11, 2, '#FACC15');
  p.set(cx - 4, 21, '#FEF08A');
  p.set(cx, 19, '#FEF08A');
  p.set(cx, 20, '#FACC15');
  p.set(cx + 4, 21, '#FEF08A');
  p.set(cx, 22, '#FB7185'); // sparkling pink jewel center!

  // 8. Crisp dark rose-plum Pixel HD outline around ENTIRE sculpture silhouette!
  p.outline(out);

  // 9. Lush blooming pastel rose clusters framing the marble pedestal base!
  drawPxRoseBush(p, cx - 18, 99, 7);
  drawPxRoseBush(p, cx + 18, 99, 7);

  // 10. Crisp floating 4-point pixel star sparkles framing the Fashionista Goddess!
  p.star(cx - 21, 22, 2, '#FEF08A');
  p.star(cx + 21, 18, 2, '#F9A8D4');
  p.star(cx + 24, 58, 2, '#FEF08A');
  p.star(cx - 22, 66, 1, '#FFFFFF');

  return p.toCanvas2x();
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

  // 4. 1ST FLOOR WALL SHELL (y = 119..206) — drawn flush up under canopy so left & right sides never gap
  drawOutlineRect(ctx, bx1 + 2, 119, bw - 4, 87, '#FFFFFF', '#1E3A8A');
  // Subtle left & right corner pilasters matching 2nd-floor vertical framing
  for (const px of [bx1 + 3, bx2 - 9]) {
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(px, 120, 6, 84);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(px === bx1 + 3 ? px : px + 4, 120, 2, 84);
  }
  // Soothing sky-blue clinic lower tile dado/wainscot
  ctx.fillStyle = '#DBEAFE';
  ctx.fillRect(bx1 + 4, 178, bw - 8, 26);
  ctx.fillStyle = '#60A5FA';
  ctx.fillRect(bx1 + 4, 177, bw - 8, 2);
  ctx.fillStyle = '#BFDBFE';
  for (let tx = bx1 + 14; tx < bx2 - 14; tx += 14) {
    ctx.fillRect(tx, 179, 1, 25);
  }
  // Crisp overhang shadow cast by the projecting canopy onto the 1st-floor upper wall
  ctx.fillStyle = '#BFDBFE';
  ctx.fillRect(bx1 + 3, 120, bw - 6, 6);
  ctx.fillStyle = '#93C5FD';
  ctx.fillRect(bx1 + 3, 120, bw - 6, 3);
  // Subtle crisp soffit ceiling trim strip beneath canopy lip (holds recessed downlights)
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(bx1 + 2, 119, bw - 4, 3);

  // 5. PROJECTING MEDICAL CANOPY FASCIA & HERO SIGNBOARD ("+ TRẠM Y TẾ +") (y = 103..128)
  drawOutlineRect(ctx, bx1 - 3, 106, bw + 6, 14, '#2563EB', '#0F295C');
  ctx.fillStyle = '#93C5FD';
  ctx.fillRect(bx1 - 2, 107, bw + 4, 3);
  ctx.fillStyle = '#1E40AF';
  ctx.fillRect(bx1 - 2, 117, bw + 4, 2);
  // Corner overhang support brackets tucking canopy eaves smoothly into the side walls
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(bx1 - 1, 120, 3, 2);
  ctx.fillRect(bx2 - 2, 120, 3, 2);
  // Recessed warm soffit downlights mounted inside the solid soffit lip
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
  } else if (propId === 'cai_mieu') {
    // Blinking red aviation beacon at the tip of the TV Broadcast Tower
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.006);
    const bx = MIEU_POS.cx;
    const by = MIEU_POS.topY + 10;
    ctx.save();
    ctx.globalAlpha = 0.25 + pulse * 0.65;
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(bx, by, 7 + pulse * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.6 + pulse * 0.4;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx - 2, by - 2, 4, 4);
    ctx.restore();
  } else if (propId === 'tiem_toc_chi_hai') {
    const bx = HAIR_SALON.x + 21;
    const by = HAIR_SALON.y + 173;
    const offset = Math.floor(tick / 120) % 12;
    for (let row = 0; row < 34; row += 3) {
      const band = Math.floor((row + offset) / 4) % 3;
      ctx.fillStyle =
        band === 0 ? '#E11D48' : band === 1 ? '#FFFDF9' : '#38BDF8';
      ctx.fillRect(bx, by + row, 11, 3);
    }
  } else if (propId === 'tiem_do_choi') {
    // Twinkling boutique sparkles on rooftop crown gems & arched angel-wing showcase glass
    const p1 = 0.5 + 0.5 * Math.sin(tick * 0.0045);
    const p2 = 0.5 + 0.5 * Math.sin(tick * 0.0052 + 2.1);
    const drawSparkle = (sx: number, sy: number, alpha: number, color: string) => {
      if (alpha < 0.28) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = color;
      ctx.fillRect(sx - 1, sy - 4, 2, 8);
      ctx.fillRect(sx - 4, sy - 1, 8, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
      ctx.restore();
    };
    drawSparkle(TOY_SHOP.x + 152, TOY_SHOP.y + 18, p1 * 0.9, '#FEF08A');
    drawSparkle(TOY_SHOP.x + 185, TOY_SHOP.y + 132, p2 * 0.72, '#E0F2FE');
    drawSparkle(TOY_SHOP.x + 116, TOY_SHOP.y + 132, (1 - p1) * 0.75, '#FEF08A');
    // Subtle warm shimmer on Parisian fairy bulbs under awning
    ctx.save();
    ctx.globalAlpha = 0.28 + p1 * 0.35;
    ctx.fillStyle = '#FEF9C3';
    for (let lx = 26; lx < TOY_SHOP.w - 24; lx += 24) {
      ctx.fillRect(TOY_SHOP.x + lx - 1, TOY_SHOP.y + 102, 5, 5);
    }
    ctx.restore();
  } else if (propId === 'sai_gon_tan_thoi') {
    const p1 = 0.5 + 0.5 * Math.sin(tick * 0.0042);
    const p2 = 0.5 + 0.5 * Math.sin(tick * 0.0051 + 1.8);
    const drawSparkle = (sx: number, sy: number, alpha: number, color: string) => {
      if (alpha < 0.24) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = color;
      ctx.fillRect(sx - 1, sy - 4, 2, 8);
      ctx.fillRect(sx - 4, sy - 1, 8, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
      ctx.restore();
    };
    // Twinkling crown bow & showcase glass + bunny fashionista tiara sparkles!
    drawSparkle(2790 + 168, 468 + 16, p1 * 0.95, '#FEF08A');
    drawSparkle(2790 + 66, 468 + 158, p2 * 0.72, '#F9A8D4');
    drawSparkle(2790 + 270, 468 + 158, (1 - p1) * 0.72, '#BAE6FD');
    drawSparkle(3114 + 68, 468 + 38, p2 * 0.95, '#FEF08A');
    drawSparkle(3114 + 34, 468 + 64, (1 - p2) * 0.8, '#F9A8D4');
    drawSparkle(3114 + 102, 468 + 124, p1 * 0.85, '#FFFFFF');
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
    // Crisp high-temp modern forge glow + dancing sparks + clean exhaust wisps + dial pulse
    const fx = FORGE_STALL.x + 36;
    const fy = FORGE_STALL.y + 113;
    const flicker = Math.sin(tick * 0.013);
    const flameH = flicker > 0.2 ? 15 : flicker < -0.2 ? 11 : 13;
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.08 * flicker;
    ctx.fillStyle = '#FB923C';
    ctx.fillRect(FORGE_STALL.x + 29, FORGE_STALL.y + 104, 44, 36);
    ctx.restore();

    ctx.fillStyle = '#F97316';
    ctx.fillRect(fx, fy + (16 - flameH), 30, flameH);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(fx + 5, fy + (16 - flameH + 3), 20, Math.max(4, flameH - 4));
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(fx + 10, fy + 10, 10, 5);

    // Tiny golden forge sparks drifting gently upward inside furnace arch
    for (let i = 0; i < 3; i++) {
      const sp = ((tick * 0.0014 + i * 0.37) % 1);
      const sx = Math.round(fx + 6 + i * 9 + Math.sin(sp * 8 + i) * 3);
      const sy = Math.round(fy + 10 - sp * 14);
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - sp) * 0.9);
      ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FB923C';
      ctx.fillRect(sx, sy, 2, 2);
      ctx.restore();
    }

    // Subtle status pulse on temperature dial + glass gleam on mineral showcase
    const dialPulse = 0.5 + 0.5 * Math.sin(tick * 0.006);
    ctx.save();
    ctx.globalAlpha = 0.35 + dialPulse * 0.5;
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(FORGE_STALL.x + 74, FORGE_STALL.y + 104, 4, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.25 + dialPulse * 0.3;
    ctx.fillRect(FORGE_STALL.x + 249, FORGE_STALL.y + 123, 3, 2);
    ctx.restore();

    // Clean wispy exhaust puffs rising from the stainless steel flue cap (x = 48, y = 2)
    const cx = FORGE_STALL.x + 48;
    const cy = FORGE_STALL.y + 1;
    for (let i = 0; i < 3; i++) {
      const p = ((tick * 0.0005 + i * 0.33) % 1);
      const puffY = Math.round(cy - p * 26);
      const puffX = Math.round(cx + Math.sin(p * Math.PI * 2 + i) * 4 + p * 7);
      const sz = Math.round(5 + p * 5);
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - p) * 0.28);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(puffX - Math.floor(sz / 2), puffY - Math.floor(sz / 2), sz, sz);
      ctx.restore();
    }
  } else if (propId === 'upgrade_stall') {
    // Sleek modern cyan/gold shimmer pulsing on the rooftop upgrade chevron & glass vitrine
    const pulse = 0.45 + 0.55 * Math.sin(tick * 0.005);
    const rx = UPGRADE_STALL.x + Math.round(UPGRADE_STALL.w / 2);
    ctx.save();
    // Subtle pulsing upgrade chevron highlight on rooftop crest
    ctx.globalAlpha = 0.25 + pulse * 0.55;
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(rx - 2, UPGRADE_STALL.y + 9, 4, 2);
    ctx.fillRect(rx - 5, UPGRADE_STALL.y + 11, 10, 2);
    // Clean traveling glass sheen across center display vitrine
    const sweep = Math.round(((tick * 0.04) % 90));
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(UPGRADE_STALL.x + 136 + sweep, UPGRADE_STALL.y + 150, 6, 22);
    // Tiny subtle golden sparkle on the vitrine brass edge
    ctx.globalAlpha = pulse * 0.8;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(UPGRADE_STALL.x + 198, UPGRADE_STALL.y + 156, 4, 4);
    ctx.restore();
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
  } else if (
    propId === 'furniture_store' ||
    propId === 'furniture_store_lounge_l' ||
    propId === 'furniture_store_display_r'
  ) {
    drawFurnitureStoreAnimatedAccent(ctx, propId, tick);
  }
}
