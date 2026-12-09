import {
  FARM_BUILDINGS,
  FARM_DUCK_POND,
  FARM_POND_PIER,
  GARDEN_H,
  GARDEN_SLOTS,
  GARDEN_W,
} from './gardenWorld';

type RGB = readonly [number, number, number];

const FARM_BUILDINGS_URL = './assets/aistudio/nh__kho_nh__b_p_08ecd137.webp';
const FARM_BACK_URL = './assets/aistudio/back_e2a47d90.webp';

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hash2D(x: number, y: number): number {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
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
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const i = (iy * this.w + ix) * 4;
    if (alpha === 255) {
      this.data[i] = rgb[0];
      this.data[i + 1] = rgb[1];
      this.data[i + 2] = rgb[2];
      this.data[i + 3] = 255;
      return;
    }
    const a = alpha / 255;
    const inv = 1 - a;
    this.data[i] = Math.round(rgb[0] * a + this.data[i] * inv);
    this.data[i + 1] = Math.round(rgb[1] * a + this.data[i + 1] * inv);
    this.data[i + 2] = Math.round(rgb[2] * a + this.data[i + 2] * inv);
    this.data[i + 3] = Math.min(255, Math.round(alpha + this.data[i + 3] * inv));
  }

  rect(x: number, y: number, w: number, h: number, rgb: RGB, alpha = 255) {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.w, (x + w) | 0);
    const y1 = Math.min(this.h, (y + h) | 0);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.px(px, py, rgb, alpha);
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, rgb: RGB, alpha = 255) {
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

  toCanvas(): HTMLCanvasElement {
    const c = createCanvas(this.w, this.h);
    const ctx = c.getContext('2d')!;
    ctx.putImageData(this.imgData, 0, 0);
    return c;
  }
}

function drawOutlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#3A1E0F'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.fillStyle = fill;
  ctx.fillRect(
    Math.round(x) + 2,
    Math.round(y) + 2,
    Math.max(0, Math.round(w) - 4),
    Math.max(0, Math.round(h) - 4)
  );
}

function fillPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
  step = 2
) {
  ctx.fillStyle = color;
  for (let y = -ry; y <= ry; y += step) {
    for (let x = -rx; x <= rx; x += step) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) {
        ctx.fillRect(Math.round(cx + x), Math.round(cy + y), step, step);
      }
    }
  }
}

// =========================================================================
// 1. TALL LUSH PIXEL HD ORCHARD TREES ("HÀNG CÂY TO")
// =========================================================================

export function buildFarmBigTree(variant: 0 | 1 | 2): HTMLCanvasElement {
  const g = new PixelGrid(210, 224);

  // Soft canopy ground shadow
  g.ellipse(105, 208, 64, 12, [34, 68, 28], 76);

  // Gnarled oak trunk with bark texture & flared mossy roots
  const trunkOut: RGB = [52, 30, 16];
  const trunkDark: RGB = [88, 54, 30];
  const trunkMid: RGB = [126, 82, 48];
  const trunkHi: RGB = [162, 112, 70];

  for (let y = 104; y <= 208; y++) {
    const t = (y - 104) / 104;
    const hw = Math.round(13 + t * t * 14);
    g.rect(105 - hw - 2, y, hw * 2 + 4, 1, trunkOut);
    g.rect(105 - hw, y, hw * 2, 1, trunkMid);
    g.rect(105 - hw + 2, y, Math.max(4, Math.round(hw * 0.48)), 1, trunkHi);
    g.rect(105 + hw - Math.max(4, Math.round(hw * 0.42)), y, Math.max(4, Math.round(hw * 0.42)), 1, trunkDark);
    if (y % 7 === 0 && y > 120 && y < 196) {
      g.rect(105 - Math.round(hw * 0.35), y, 4, 3, trunkDark);
      g.rect(105 + Math.round(hw * 0.15), y + 2, 3, 4, trunkOut);
    }
  }
  // Tiny moss cushions at root base
  g.ellipse(86, 206, 9, 4, [66, 126, 54]);
  g.ellipse(124, 207, 8, 4, [76, 138, 62]);

  // Lush countryside foliage clusters (Pixel HD stepped shading)
  const outlineCol: RGB = variant === 1 ? [32, 68, 38] : [36, 76, 32];
  const deepCol: RGB = variant === 1 ? [54, 102, 58] : [60, 114, 50];
  const darkCol: RGB = variant === 1 ? [74, 130, 74] : [80, 142, 66];
  const midCol: RGB = variant === 1 ? [106, 162, 96] : [114, 174, 88];
  const hiCol: RGB = variant === 1 ? [146, 196, 124] : [152, 206, 116];

  const lobes: Array<[number, number, number, number]> = [
    [52, 104, 42, 30],
    [158, 104, 42, 30],
    [76, 70, 52, 36],
    [134, 70, 52, 36],
    [105, 50, 58, 38],
    [105, 96, 62, 34],
  ];

  for (const [cx, cy, rx, ry] of lobes) g.ellipse(cx, cy + 3, rx + 3, ry + 3, outlineCol);
  for (const [cx, cy, rx, ry] of lobes) g.ellipse(cx, cy + 2, rx, ry, deepCol);
  for (const [cx, cy, rx, ry] of lobes) g.ellipse(cx, cy, rx - 1, ry - 2, darkCol);
  for (const [cx, cy, rx, ry] of lobes)
    g.ellipse(cx - 3, cy - 5, Math.round(rx * 0.78), Math.round(ry * 0.74), midCol);
  for (const [cx, cy, rx, ry] of lobes)
    g.ellipse(cx - 6, cy - 11, Math.round(rx * 0.48), Math.round(ry * 0.42), hiCol);

  // Leaf cluster pixel dither sparkles + blossoms
  for (let i = 0; i < 28; i++) {
    const lx = Math.round(44 + hash2D(i + variant * 13, 9) * 122);
    const ly = Math.round(28 + hash2D(i + variant * 19, 23) * 84);
    g.rect(lx, ly, 4, 2, hiCol);
  }

  if (variant === 2) {
    for (const [fx, fy] of [
      [58, 86],
      [94, 44],
      [136, 66],
      [152, 98],
      [82, 104],
      [118, 82],
      [108, 36],
    ]) {
      g.ellipse(fx, fy, 4, 3, [252, 246, 224]);
      g.px(fx, fy, [242, 192, 68]);
      g.px(fx + 1, fy, [242, 192, 68]);
    }
  } else if (variant === 0) {
    // Ripe orchard apples tucked softly in canopy
    for (const [ax, ay] of [
      [66, 94],
      [124, 58],
      [146, 96],
    ]) {
      g.ellipse(ax, ay, 4, 4, [96, 24, 22]);
      g.ellipse(ax, ay, 3, 3, [212, 64, 52]);
      g.px(ax - 1, ay - 1, [250, 176, 152]);
    }
  }

  return g.toCanvas();
}

// =========================================================================
// 2. PIXEL HD VINTAGE CAMPER BUS QUẦY HÀNG ("XE BUS QUẦY HÀNG", 386 x 224)
// =========================================================================

export function buildMobileBusShop(): HTMLCanvasElement {
  const w = FARM_BUILDINGS.bus_shop.w; // 386
  const h = FARM_BUILDINGS.bus_shop.h; // 224
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const px = (
    _ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    pw: number,
    ph: number,
    col: string
  ) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(pw), Math.round(ph));
  };

  // 1. Cobble & shadow pad under bus
  fillPixelEllipse(ctx, 196, h - 10, 174, 10, 'rgba(30, 52, 22, 0.28)', 2);
  fillPixelEllipse(ctx, 196, h - 11, 156, 7, 'rgba(22, 36, 16, 0.22)', 2);

  // 2. Safari Roof Rack + Canvas Tarp + Picnic Basket + Crates + Sunflower Pot (y = 14..52)
  drawOutlineRect(ctx, 88, 38, 206, 8, '#7A6856', '#2A1B12');
  px(ctx, 90, 40, 202, 2, '#A4927D');
  for (const rx of [96, 146, 196, 246, 284]) {
    px(ctx, rx, 44, 4, 8, '#3B281B');
  }
  // Wooden farm crate with diagonal cross slat
  drawOutlineRect(ctx, 102, 16, 40, 24, '#BD7F44', '#2A1B12');
  px(ctx, 106, 22, 32, 2, '#8D5524');
  px(ctx, 106, 30, 32, 2, '#8D5524');
  px(ctx, 106, 18, 32, 3, '#E0A468');
  // Rolled striped canvas tarp
  drawOutlineRect(ctx, 150, 22, 48, 18, '#E6BA62', '#2A1B12');
  px(ctx, 154, 24, 40, 4, '#F7D78C');
  px(ctx, 158, 22, 4, 18, '#7A4920');
  px(ctx, 184, 22, 4, 18, '#7A4920');
  // Bundled herb sack
  drawOutlineRect(ctx, 206, 19, 34, 21, '#689C84', '#223D32');
  px(ctx, 210, 21, 26, 4, '#8BBFA6');
  px(ctx, 219, 17, 8, 4, '#D9C398');
  // Potted cheerful sunflower on roof rack
  drawOutlineRect(ctx, 252, 26, 20, 14, '#C66640', '#3D1A0E');
  px(ctx, 250, 24, 24, 4, '#DF7F58');
  px(ctx, 260, 14, 4, 12, '#4E9446');
  px(ctx, 254, 18, 6, 4, '#5CAB52');
  px(ctx, 264, 18, 6, 4, '#5CAB52');
  px(ctx, 256, 8, 12, 10, '#FACC15');
  px(ctx, 259, 11, 6, 4, '#78350F');

  // 3. Rounded Vintage Camper Bus Shell (true Pixel HD sloped front & curved crown!)
  const O = '#24160F';
  const rows: Array<[number, number, number]> = [
    // [y, xStart, xEnd]
    [46, 56, 336],
    [48, 48, 344],
    [52, 42, 350],
    [58, 36, 354],
    [68, 30, 358],
    [82, 26, 360],
    [98, 22, 362],
    [116, 20, 362],
    [176, 22, 360],
    [186, 28, 354],
  ];

  // Draw crisp 2px rounded bus outline + interior body fill
  const fillBusShape = (inset: number, topY: number, botY: number, col: string) => {
    px(ctx, 0, 0, 0, 0, col);
    ctx.fillStyle = col;
    for (let y = topY; y < botY; y += 2) {
      let xs = 20;
      let xe = 362;
      for (const [ry, rxs, rxe] of rows) {
        if (y >= ry) {
          xs = rxs;
          xe = rxe;
        }
      }
      if (y >= 176) {
        xs = y >= 186 ? 28 : 22;
        xe = y >= 186 ? 354 : 360;
      }
      const ax = xs + inset;
      const aw = xe - xs - inset * 2;
      if (aw > 0) ctx.fillRect(ax, y, aw, 2);
    }
  };

  fillBusShape(0, 46, 192, O);
  // Upper warm vanilla-cream cabin
  fillBusShape(3, 49, 114, '#F8EED4');
  // Sunlit roof bevel highlight
  fillBusShape(4, 49, 57, '#FFF9E8');
  // Rain gutter trim along roofline
  px(ctx, 36, 62, 316, 3, '#D5C5A3');

  // Lower botanical sage-mint body + deep lower shadow skirt
  fillBusShape(3, 114, 190, '#6FA58E');
  fillBusShape(3, 166, 190, '#558772');
  fillBusShape(3, 180, 189, '#416B5A');

  // Honey-mustard vintage belt stripe + cream highlight pinstripe
  px(ctx, 25, 108, 334, 8, '#E6B34E');
  px(ctx, 25, 108, 334, 2, '#FCE28B');
  px(ctx, 25, 115, 334, 2, '#9A6920');

  // Subtle vertical body panel seams & chrome rivets
  px(ctx, 88, 117, 2, 58, '#4E7D6A');
  px(ctx, 134, 117, 2, 58, '#4E7D6A');
  px(ctx, 342, 117, 2, 58, '#4E7D6A');

  // 4. Angled Multi-Pane Front Windshield & Driver Cab Window
  // Front windshield on sloped nose (x = 32..84, y = 68..106)
  ctx.fillStyle = '#243942';
  ctx.fillRect(36, 68, 48, 38);
  ctx.fillRect(32, 78, 52, 28);
  ctx.fillStyle = '#89BFD0';
  ctx.fillRect(38, 70, 44, 34);
  ctx.fillRect(34, 80, 48, 24);
  // Crisp glass reflections & wiper
  px(ctx, 38, 73, 16, 18, '#C8EBF4');
  px(ctx, 42, 77, 8, 20, '#E9F8FC');
  px(ctx, 46, 94, 18, 2, '#2B3A42'); // wiper blade
  // Tiny steering wheel inside cab
  px(ctx, 64, 92, 10, 8, '#4A2E1B');
  px(ctx, 66, 94, 6, 4, '#89BFD0');

  // Side rearview mirror on chrome stalk
  px(ctx, 26, 94, 8, 3, '#94A3B8');
  drawOutlineRect(ctx, 16, 86, 12, 18, '#CBD5E1', '#243942');
  px(ctx, 18, 88, 4, 12, '#F1F5F9');

  // Driver door window (x = 92..130, y = 70..104)
  drawOutlineRect(ctx, 92, 70, 38, 34, '#89BFD0', '#243942');
  px(ctx, 95, 73, 10, 18, '#C8EBF4');
  px(ctx, 108, 70, 3, 34, '#243942'); // vent wing divider
  // Chrome door handle
  drawOutlineRect(ctx, 118, 122, 10, 5, '#E2E8F0', '#2B3538');

  // Nose V-emblem + warm glowing amber headlight + chrome front & rear bumpers
  px(ctx, 26, 122, 12, 10, '#E2E8F0');
  px(ctx, 28, 124, 8, 6, '#FACC15');
  // Headlight
  fillPixelEllipse(ctx, 34, 152, 9, 9, '#3A2816', 2);
  fillPixelEllipse(ctx, 34, 152, 7, 7, '#FDE68A', 2);
  px(ctx, 30, 148, 4, 4, '#FFFFFF');
  // Chrome front & rear bumpers with wraparound rubber caps
  drawOutlineRect(ctx, 16, 172, 26, 13, '#DDE6EA', '#2B3538');
  px(ctx, 18, 174, 22, 3, '#FFFFFF');
  drawOutlineRect(ctx, 348, 172, 20, 13, '#DDE6EA', '#2B3538');
  px(ctx, 350, 174, 16, 3, '#FFFFFF');
  // Ruby tail light on right
  drawOutlineRect(ctx, 354, 146, 9, 16, '#DC2626', '#450A0A');
  px(ctx, 356, 148, 4, 5, '#FCA5A5');

  // 5. WIDE CUT-OUT SERVING WINDOW & COZY LIT COUNTER ("XE ĐỤC LỖ LÀM QUẦY")
  drawOutlineRect(ctx, 140, 68, 194, 68, '#462616', '#24130A');
  px(ctx, 144, 72, 186, 60, '#6B3D24');
  px(ctx, 144, 72, 186, 12, '#3D2012');

  // Hanging warm amber string lights inside serving bay!
  px(ctx, 148, 76, 178, 2, '#24130A');
  for (const bx of [164, 200, 236, 272, 308]) {
    px(ctx, bx - 1, 78, 5, 5, '#F59E0B');
    px(ctx, bx, 79, 3, 3, '#FEF08A');
  }

  // Interior timber shelf stocked with Pixel HD jars, herb pots & seed pouches
  drawOutlineRect(ctx, 150, 100, 174, 6, '#9B6034', '#2A1409');
  px(ctx, 152, 101, 170, 2, '#C88B54');
  const jarPalette: Array<[string, string]> = [
    ['#EA8C38', '#FCD34D'],
    ['#6BAE66', '#BBF7D0'],
    ['#DF5B5B', '#FECACA'],
    ['#5BA0C8', '#BAE6FD'],
    ['#E8C547', '#FEF9C3'],
    ['#A779C4', '#E9D5FF'],
  ];
  for (let i = 0; i < 6; i++) {
    const jx = 160 + i * 26;
    drawOutlineRect(ctx, jx, 84, 14, 16, jarPalette[i][0], '#2A1409');
    px(ctx, jx + 3, 81, 8, 4, '#F5EFE2');
    px(ctx, jx + 3, 87, 3, 8, jarPalette[i][1]);
  }

  // Propped-open upper hatch flap + scalloped terracotta & cream awning (y = 50..76)
  drawOutlineRect(ctx, 136, 50, 202, 13, '#BA4E34', '#3D170E');
  px(ctx, 138, 52, 198, 4, '#DF6C4E');
  const stripeW = 14;
  for (let sx = 138, i = 0; sx < 336; sx += stripeW, i++) {
    const wStrip = Math.min(stripeW, 336 - sx);
    const isRed = i % 2 === 0;
    px(ctx, sx, 62, wStrip, 12, isRed ? '#C9543B' : '#FAF0D6');
    px(ctx, sx, 72, wStrip, 3, isRed ? '#923422' : '#DFCFAF');
    // Scalloped rounded bottom valance tooth
    if (wStrip >= 6) {
      px(ctx, sx + 2, 75, wStrip - 4, 3, isRed ? '#C9543B' : '#FAF0D6');
      px(ctx, sx + 2, 78, wStrip - 4, 2, '#3D170E');
    }
  }
  // Support metal struts on sides
  px(ctx, 144, 70, 3, 28, '#334155');
  px(ctx, 327, 70, 3, 28, '#334155');

  // Thick Beveled Oak Serving Counter Ledge (y = 131..144)
  drawOutlineRect(ctx, 134, 131, 206, 13, '#AD6F3B', '#2E170A');
  px(ctx, 136, 133, 202, 4, '#DBA066');
  px(ctx, 136, 140, 202, 2, '#75441E');

  // Cozy Market Counter Props:
  // 1) Wicker basket of red berries
  drawOutlineRect(ctx, 152, 117, 24, 15, '#B6773E', '#3A1E0F');
  px(ctx, 156, 115, 6, 4, '#DC2626');
  px(ctx, 164, 114, 6, 5, '#EF4444');
  // 2) Golden honey pot
  drawOutlineRect(ctx, 188, 116, 16, 16, '#EAB308', '#4A2C0A');
  px(ctx, 190, 114, 12, 3, '#FFFBEB');
  px(ctx, 191, 119, 4, 6, '#FEF08A');
  // 3) Green seed pouch
  drawOutlineRect(ctx, 218, 116, 18, 16, '#5FA366', '#1E3F22');
  px(ctx, 222, 120, 10, 6, '#DCFCE7');
  // 4) Wooden produce crate + brass bell
  drawOutlineRect(ctx, 250, 119, 30, 13, '#A66936', '#3A1E0F');
  px(ctx, 254, 121, 8, 5, '#F97316');
  px(ctx, 265, 121, 9, 5, '#FACC15');
  drawOutlineRect(ctx, 298, 121, 10, 11, '#FACC15', '#4A2C0A');

  // 6. Carved Wooden Signboard: "QUẦY XE BUS"
  drawOutlineRect(ctx, 174, 150, 126, 26, '#6B3820', '#2B1309');
  px(ctx, 177, 153, 120, 2, '#9A5B3A');
  px(ctx, 179, 155, 3, 3, '#FACC15');
  px(ctx, 292, 155, 3, 3, '#FACC15');
  px(ctx, 179, 170, 3, 3, '#FACC15');
  px(ctx, 292, 170, 3, 3, '#FACC15');
  ctx.save();
  ctx.font = 'bold 12px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#240E05';
  ctx.fillText('QUẦY XE BUS', 238, 164);
  ctx.fillStyle = '#FEF0B8';
  ctx.fillText('QUẦY XE BUS', 237, 163);
  ctx.restore();

  // 7. Side Timber Crate & Flour Sack on right fender
  drawOutlineRect(ctx, 326, 166, 24, 24, '#B6773E', '#3A1E0F');
  px(ctx, 330, 173, 16, 2, '#7C4920');
  px(ctx, 330, 181, 16, 2, '#7C4920');
  drawOutlineRect(ctx, 344, 172, 18, 20, '#E8DEC3', '#423625');
  px(ctx, 348, 169, 10, 4, '#CFC2A2');

  // 8. Recessed Dark Wheel Wells & Pixel HD Vintage Tires
  for (const wx of [76, 294]) {
    fillPixelEllipse(ctx, wx, 182, 27, 22, '#1A2420', 2);
    fillPixelEllipse(ctx, wx, 188, 23, 23, '#14181B', 2);
    fillPixelEllipse(ctx, wx, 188, 20, 20, '#2C333A', 2);
    fillPixelEllipse(ctx, wx, 188, 13, 13, '#525E68', 2);
    fillPixelEllipse(ctx, wx, 188, 11, 11, '#E2E8F0', 2);
    fillPixelEllipse(ctx, wx, 188, 5, 5, '#94A3B8', 2);
    px(ctx, wx - 6, 181, 5, 3, '#FFFFFF');
  }

  return c;
}

// =========================================================================
// 3. PIXEL HD SCENIC DUCK POND + LỤC BÌNH & BÔNG LỤC BÌNH (680 x 330)
// =========================================================================

function stampHyacinthCluster(
  g: PixelGrid,
  cx: number,
  cy: number,
  scale: number,
  hasFlower: boolean,
  flowerCount = 1
) {
  const leafDark: RGB = [28, 92, 42];
  const leafMid: RGB = [62, 146, 68];
  const leafHi: RGB = [118, 196, 104];
  const leafRim: RGB = [176, 226, 148];
  const waterShade: RGB = [26, 84, 104];

  // Subtle dark water ripple under floating rosette
  g.ellipse(cx + 1, cy + Math.round(4 * scale), Math.round(13 * scale), Math.round(6 * scale), waterShade, 140);

  // Bulbous floating rosette of 5–6 glossy lục bình leaves
  const leaves: Array<[number, number, number, number]> = [
    [-8, 1, 6, 4],
    [8, 1, 6, 4],
    [-4, -3, 6, 5],
    [5, -3, 6, 5],
    [0, 3, 7, 4],
    [0, -1, 5, 4],
  ];
  for (const [ox, oy, rx, ry] of leaves) {
    const lx = Math.round(cx + ox * scale);
    const ly = Math.round(cy + oy * scale);
    const lrx = Math.max(3, Math.round(rx * scale));
    const lry = Math.max(2, Math.round(ry * scale));
    g.ellipse(lx, ly, lrx + 1, lry + 1, leafDark);
    g.ellipse(lx, ly, lrx, lry, leafMid);
    g.ellipse(lx - 1, ly - 1, Math.max(2, lrx - 2), Math.max(1, lry - 1), leafHi);
    g.px(lx - 1, ly - 1, leafRim);
  }

  if (!hasFlower) return;

  // Upright hyacinth violet flower spikes ("Bông lục bình tím") with golden eye
  const spikeOffsets = flowerCount > 1 ? [-4, 4] : [0];
  const stemCol: RGB = [54, 128, 56];
  const petalDeep: RGB = [96, 56, 152];
  const petalMid: RGB = [164, 114, 226];
  const petalLight: RGB = [226, 200, 250];
  const royalSpot: RGB = [76, 28, 128];
  const goldEye: RGB = [253, 224, 71];

  for (const sox of spikeOffsets) {
    const sx = Math.round(cx + sox * scale);
    const sy = Math.round(cy - 3 * scale);
    const sh = Math.round(11 * scale);
    g.rect(sx, sy - sh, 2, sh, stemCol);

    // Tiered flower spike florets
    const florets: Array<[number, number, number]> = [
      [0, -sh - 1, 3],
      [-2, -sh + 2, 3],
      [3, -sh + 2, 3],
      [-2, -sh + 5, 2],
      [2, -sh + 6, 2],
    ];
    for (const [fx, fy, fr] of florets) {
      g.ellipse(sx + fx, sy + fy, fr + 1, fr, petalDeep);
      g.ellipse(sx + fx, sy + fy, fr, Math.max(1, fr - 1), petalMid);
      g.px(sx + fx - 1, sy + fy - 1, petalLight);
    }
    // Signature yellow diamond eye on top purple banner petal!
    g.px(sx, sy - sh - 1, royalSpot);
    g.px(sx, sy - sh, goldEye);
    g.px(sx + 1, sy - sh, goldEye);
  }
}

export function buildFarmDuckPond(): HTMLCanvasElement {
  const pw = FARM_DUCK_POND.x2 - FARM_DUCK_POND.x1; // 680
  const ph = FARM_DUCK_POND.y2 - FARM_DUCK_POND.y1; // 330
  const g = new PixelGrid(pw, ph);

  const cx = pw / 2;
  const cy = ph / 2;
  const rx = pw * 0.46;
  const ry = ph * 0.43;

  const mossEdge: RGB = [86, 134, 68];
  const bankEarth: RGB = [148, 126, 92];
  const sandRim: RGB = [204, 188, 148];
  const sandLight: RGB = [220, 206, 168];
  const shallowFoam: RGB = [138, 212, 222];
  const waterShallow: RGB = [82, 168, 186];
  const waterMid: RGB = [62, 146, 170];
  const waterDeep: RGB = [46, 122, 152];
  const waterCore: RGB = [38, 106, 138];

  // 1. Pixel HD shoreline contour + multi-stepped water depth & submerged pebbles
  for (let py = 0; py < ph; py++) {
    for (let px = 0; px < pw; px++) {
      const dx = (px - cx) / rx;
      const dy = (py - cy) / ry;
      const ang = Math.atan2(dy, dx);
      const wobble = 1 + 0.05 * Math.sin(ang * 3 + 0.5) + 0.03 * Math.cos(ang * 5);
      const d = Math.hypot(dx, dy) / wobble;
      const n = hash2D(px >> 1, py >> 1);

      if (d <= 1.1 && d > 1.04) {
        if (n > 0.35) g.px(px, py, mossEdge, Math.round((1.1 - d) * 3200));
      } else if (d <= 1.04 && d > 1.01) {
        g.px(px, py, n > 0.5 ? bankEarth : mossEdge);
      } else if (d <= 1.01 && d > 0.94) {
        g.px(px, py, n > 0.65 ? sandLight : sandRim);
      } else if (d <= 0.94) {
        // Subtle 2px quantized depth dither
        const qx = px >> 1;
        const qy = py >> 1;
        const qn = hash2D(qx, qy);
        if (d > 0.915 && dy < 0.2) {
          g.px(px, py, qn > 0.45 ? shallowFoam : waterShallow);
        } else if (d > 0.78) {
          g.px(px, py, d > 0.87 && qn > 0.72 ? sandRim : waterShallow);
        } else if (d > 0.56) {
          g.px(px, py, qn > 0.86 ? waterShallow : waterMid);
        } else if (d > 0.34) {
          g.px(px, py, qn > 0.88 ? waterMid : waterDeep);
        } else {
          g.px(px, py, qn > 0.85 ? waterDeep : waterCore);
        }
      }
    }
  }

  // Pixel HD caustic water shimmer flecks across calm pool
  for (let py = Math.round(ph * 0.24); py < Math.round(ph * 0.78); py += 14) {
    for (let px = Math.round(pw * 0.2); px < Math.round(pw * 0.82); px += 22) {
      const n = hash2D(px, py);
      if (n > 0.62) {
        g.rect(px + Math.round(n * 8), py, 6, 2, [126, 206, 222], 130);
      }
    }
  }

  // 2. Faceted Pixel HD Mossy River Boulders & Clustered Pebbles around bank
  const rockOutline: RGB = [56, 62, 56];
  const rockShade: RGB = [102, 112, 102];
  const rockMid: RGB = [146, 156, 146];
  const rockHi: RGB = [192, 200, 188];
  const rockMoss: RGB = [84, 146, 72];

  for (let a = 0; a < 54; a++) {
    const ang = (a / 54) * Math.PI * 2;
    // Keep left pier entrance cleanly clear of giant boulders
    if (Math.abs(Math.abs(ang) - Math.PI) < 0.26) continue;
    const wobble = 1 + 0.05 * Math.sin(ang * 3 + 0.5) + 0.03 * Math.cos(ang * 5);
    const sx = Math.round(cx + Math.cos(ang) * rx * wobble * 0.99);
    const sy = Math.round(cy + Math.sin(ang) * ry * wobble * 0.99);
    const rw = 7 + ((a * 5) % 6);
    const rh = 5 + ((a * 3) % 4);
    g.ellipse(sx, sy + 1, rw + 1, rh + 1, rockOutline);
    g.ellipse(sx, sy, rw, rh, rockShade);
    g.ellipse(sx - 1, sy - 1, Math.max(4, rw - 2), Math.max(3, rh - 2), rockMid);
    g.ellipse(sx - 2, sy - 2, Math.max(2, rw - 5), Math.max(2, rh - 3), rockHi);
    if (a % 3 === 0) {
      g.ellipse(sx - 2, sy - rh + 1, Math.max(3, Math.floor(rw * 0.5)), 2, rockMoss);
    }
  }

  // 3. Outer Shoreline Lotus Pads + Blooming LỤC BÌNH (Water Hyacinths)
  // Carefully placed ONLY in outer pond coves so central duck lanes & FARM_DUCK_SLOT_ANCHORS stay 100% open!
  const hyacinthClusters: Array<[number, number, number, boolean, number]> = [
    // [fx, fy, scale, hasFlower, flowerCount]
    [0.16, 0.22, 1.05, true, 2],
    [0.23, 0.16, 0.92, true, 1],
    [0.32, 0.14, 0.85, false, 0],

    [0.65, 0.13, 0.95, true, 1],
    [0.75, 0.16, 1.1, true, 2],
    [0.84, 0.23, 0.95, true, 1],

    [0.89, 0.37, 1.0, true, 2],
    [0.91, 0.52, 0.9, false, 0],
    [0.89, 0.66, 1.05, true, 2],

    [0.83, 0.78, 1.0, true, 1],
    [0.73, 0.85, 1.1, true, 2],
    [0.62, 0.87, 0.88, false, 0],

    [0.32, 0.86, 0.95, true, 1],
    [0.21, 0.81, 1.08, true, 2],
    [0.15, 0.72, 0.88, true, 1],
  ];

  for (const [fx, fy, sc, hasFl, flCount] of hyacinthClusters) {
    stampHyacinthCluster(g, Math.round(pw * fx), Math.round(ph * fy), sc, hasFl, flCount);
  }

  // Scattered small round lily pads nestled beside the lục bình bays
  const lilyPads: Array<[number, number, boolean]> = [
    [0.14, 0.32, true],
    [0.44, 0.12, false],
    [0.56, 0.88, true],
    [0.79, 0.29, false],
    [0.18, 0.64, false],
  ];
  for (const [fx, fy, bloom] of lilyPads) {
    const lx = Math.round(pw * fx);
    const ly = Math.round(ph * fy);
    g.ellipse(lx, ly + 1, 12, 7, [30, 88, 42]);
    g.ellipse(lx, ly, 10, 6, [74, 158, 76]);
    g.rect(lx + 4, ly, 6, 2, waterShallow);
    if (bloom) {
      g.ellipse(lx, ly - 4, 6, 4, [242, 138, 174]);
      g.ellipse(lx, ly - 5, 3, 2, [252, 224, 236]);
      g.px(lx, ly - 5, [250, 214, 78]);
    }
  }

  // 4. Swaying Pixel HD Cattail Reeds & Shoreline Iris Tufts around corners
  const reedSpots: Array<[number, number]> = [
    [Math.round(pw * 0.11), Math.round(ph * 0.29)],
    [Math.round(pw * 0.12), Math.round(ph * 0.72)],
    [Math.round(pw * 0.87), Math.round(ph * 0.25)],
    [Math.round(pw * 0.88), Math.round(ph * 0.76)],
    [Math.round(pw * 0.49), Math.round(ph * 0.91)],
  ];
  for (const [rx0, ry0] of reedSpots) {
    for (let b = -6; b <= 6; b += 3) {
      const lean = Math.round(b * 0.25);
      const bladeH = 22 - Math.abs(b);
      for (let k = 0; k < bladeH; k++) {
        const bx = rx0 + b + Math.round((k / bladeH) * lean);
        g.rect(bx, ry0 - k, 2, 1, k > bladeH * 0.65 ? [98, 168, 74] : [50, 114, 52]);
      }
    }
    // Cattail plush heads
    g.rect(rx0 - 4, ry0 - 25, 3, 8, [104, 58, 28]);
    g.rect(rx0 - 3, ry0 - 25, 1, 7, [146, 88, 46]);
    g.rect(rx0 + 4, ry0 - 22, 3, 7, [104, 58, 28]);
    g.rect(rx0 + 5, ry0 - 22, 1, 6, [146, 88, 46]);
  }

  const canvas = g.toCanvas();
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 5. Pixel HD Weathered Oak Pier ("Cầu gỗ cho vịt") jutting onto pond
  const pierX = 0;
  const pierY = FARM_POND_PIER.y1 - FARM_DUCK_POND.y1;
  const pierW = FARM_POND_PIER.x2 - FARM_DUCK_POND.x1;
  const pierH = FARM_POND_PIER.y2 - FARM_POND_PIER.y1;

  // Water shadow & submerged post ripples
  ctx.fillStyle = 'rgba(20, 62, 82, 0.34)';
  ctx.fillRect(pierX + 10, pierY + 10, pierW, pierH);
  // Pier underside water posts
  for (const postX of [pierX + 26, pierX + pierW - 14]) {
    drawOutlineRect(ctx, postX, pierY + pierH - 4, 10, 16, '#5E381E', '#2B150A');
    ctx.fillStyle = 'rgba(220, 248, 255, 0.72)';
    ctx.fillRect(postX - 3, pierY + pierH + 8, 16, 2);
  }

  // Planked timber deck
  drawOutlineRect(ctx, pierX, pierY, pierW, pierH, '#7A4924', '#331A0B');
  for (let px = pierX + 2; px < pierX + pierW - 4; px += 12) {
    ctx.fillStyle = '#B87C48';
    ctx.fillRect(px, pierY + 3, 10, pierH - 6);
    ctx.fillStyle = '#D69B62';
    ctx.fillRect(px, pierY + 3, 10, 4);
    ctx.fillStyle = '#925B2E';
    ctx.fillRect(px, pierY + pierH - 8, 10, 5);
    // Copper nail heads
    ctx.fillStyle = '#4A2610';
    ctx.fillRect(px + 2, pierY + 7, 2, 2);
    ctx.fillRect(px + 2, pierY + pierH - 10, 2, 2);
  }
  // Top mooring post + warm tiny pier lantern + coiled hemp rope
  drawOutlineRect(ctx, pierX + pierW - 14, pierY - 6, 12, 16, '#A66936', '#331A0B');
  ctx.fillStyle = '#D99E64';
  ctx.fillRect(pierX + pierW - 12, pierY - 4, 8, 4);
  // Tiny warm pier lantern on upper post
  drawOutlineRect(ctx, pierX + pierW - 12, pierY - 16, 8, 10, '#FEF08A', '#331A0B');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(pierX + pierW - 10, pierY - 14, 4, 6);
  // Lower mooring post + rope coil
  drawOutlineRect(ctx, pierX + pierW - 14, pierY + pierH - 12, 12, 15, '#A66936', '#331A0B');
  drawOutlineRect(ctx, pierX + pierW - 24, pierY + pierH - 14, 10, 8, '#D6BE8A', '#5C4626');

  return canvas;
}

// =========================================================================
// 4. REAL-TIME LIGHTWEIGHT ANIMATIONS (CHIMNEY SMOKE & PIXEL POND RIPPLES)
// =========================================================================

export const FARM_KITCHEN_CHIMNEY_POS = {
  x: FARM_BUILDINGS.kitchen.x + 228,
  y: FARM_BUILDINGS.kitchen.y + 5,
};

export function drawLightweightKitchenSmoke(
  ctx: CanvasRenderingContext2D,
  tick: number
) {
  const ox = FARM_KITCHEN_CHIMNEY_POS.x;
  const oy = FARM_KITCHEN_CHIMNEY_POS.y;
  const puffCount = 5;

  for (let i = 0; i < puffCount; i++) {
    const progress = (tick * 0.00042 + i / puffCount) % 1;
    const px = Math.round(
      ox + progress * 22 + Math.sin(progress * Math.PI * 2 + i) * 3
    );
    const py = Math.round(oy - progress * 54);
    const r = Math.round(4 + progress * 7);
    const alpha = Math.max(0, Math.sin(progress * Math.PI) * 0.72);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#E8DFD2';
    ctx.beginPath();
    ctx.arc(px + 1, py + 1, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.arc(px, py, Math.max(2, r - 1), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawDuckPondRipples(
  ctx: CanvasRenderingContext2D,
  tick: number,
  camX: number,
  viewW: number
) {
  if (FARM_DUCK_POND.x2 < camX - 120 || FARM_DUCK_POND.x1 > camX + viewW + 120) {
    return;
  }
  const pw = FARM_DUCK_POND.x2 - FARM_DUCK_POND.x1;
  const ph = FARM_DUCK_POND.y2 - FARM_DUCK_POND.y1;
  const phase = tick * 0.0024;
  for (let i = 0; i < 12; i++) {
    const rx =
      FARM_DUCK_POND.x1 +
      Math.round(pw * 0.22) +
      ((i * 67) % Math.max(80, Math.round(pw * 0.56))) +
      Math.round(Math.sin(phase + i * 0.9) * 8);
    const ry =
      FARM_DUCK_POND.y1 +
      Math.round(ph * 0.24) +
      ((i * 29) % Math.max(40, Math.round(ph * 0.52)));
    const pulse = (Math.sin(phase * 1.4 + i) + 1) * 0.5;
    ctx.fillStyle = `rgba(232, 252, 255, ${(0.28 + pulse * 0.36).toFixed(2)})`;
    ctx.fillRect(rx & ~1, ry & ~1, 14, 2);
    ctx.fillRect((rx + 4) & ~1, (ry + 4) & ~1, 6, 2);
  }
}

// =========================================================================
// 5. PIXEL HD COHESIVE GARDEN PATHS, COURTYARDS & FARM SCENERY
// =========================================================================

function sampleQuadBezier(
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  steps: number
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    pts.push([
      inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
      inv * inv * y0 + 2 * inv * t * cy + t * t * y1,
    ]);
  }
  return pts;
}

function drawPixelGardenBench(ctx: CanvasRenderingContext2D, bx: number, by: number) {
  // Exact match to collision { x1: 1500, y1: 966, x2: 1616, y2: 1012 }
  // Ground shadow
  fillPixelEllipse(ctx, bx + 57, by + 39, 58, 7, 'rgba(26, 48, 20, 0.28)', 2);

  // Wrought-iron legs
  drawOutlineRect(ctx, bx + 10, by + 26, 8, 14, '#334155', '#1E293B');
  drawOutlineRect(ctx, bx + 96, by + 26, 8, 14, '#334155', '#1E293B');

  // Curved timber backrest rails
  drawOutlineRect(ctx, bx + 8, by + 2, 98, 9, '#C68642', '#3A1E0F');
  ctx.fillStyle = '#E5AD70';
  ctx.fillRect(bx + 10, by + 4, 94, 3);
  drawOutlineRect(ctx, bx + 8, by + 13, 98, 8, '#B27234', '#3A1E0F');
  ctx.fillStyle = '#D49456';
  ctx.fillRect(bx + 10, by + 15, 94, 2);

  // Vertical backrest iron stiles
  for (const sx of [bx + 14, bx + 56, bx + 98]) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx, by, 4, 24);
  }

  // Bench seat slats & curved oak armrests
  drawOutlineRect(ctx, bx + 4, by + 22, 106, 12, '#BA7B40', '#3A1E0F');
  ctx.fillStyle = '#E0A468';
  ctx.fillRect(bx + 6, by + 24, 102, 3);
  ctx.fillStyle = '#7C4920';
  ctx.fillRect(bx + 6, by + 29, 102, 2);

  drawOutlineRect(ctx, bx, by + 14, 10, 14, '#9E612D', '#3A1E0F');
  drawOutlineRect(ctx, bx + 104, by + 14, 10, 14, '#9E612D', '#3A1E0F');

  // Tiny cheerful potted flower next to bench right arm (inside collision width)
  drawOutlineRect(ctx, bx + 102, by + 31, 12, 10, '#C66640', '#3D1A0E');
  ctx.fillStyle = '#4E9446';
  ctx.fillRect(bx + 104, by + 26, 8, 5);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(bx + 106, by + 24, 4, 3);
}

function drawPixelFenceSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number
) {
  // Rustic oak post-and-rail pasture fence
  ctx.fillStyle = '#3A1E0F';
  ctx.fillRect(x1, y + 6, x2 - x1, 6);
  ctx.fillRect(x1, y + 16, x2 - x1, 6);
  ctx.fillStyle = '#BA7E44';
  ctx.fillRect(x1 + 2, y + 7, x2 - x1 - 4, 4);
  ctx.fillRect(x1 + 2, y + 17, x2 - x1 - 4, 4);
  ctx.fillStyle = '#DBA166';
  ctx.fillRect(x1 + 2, y + 7, x2 - x1 - 4, 2);

  for (let px = x1; px <= x2; px += 46) {
    drawOutlineRect(ctx, px, y, 10, 28, '#A66A36', '#3A1E0F');
    ctx.fillStyle = '#D4985E';
    ctx.fillRect(px + 2, y + 2, 6, 4);
  }
}

function drawPixelSignpost(ctx: CanvasRenderingContext2D, sx: number, sy: number) {
  fillPixelEllipse(ctx, sx + 8, sy + 44, 12, 4, 'rgba(26, 48, 20, 0.28)', 2);
  drawOutlineRect(ctx, sx + 4, sy + 6, 8, 38, '#8D5524', '#3A1E0F');
  drawOutlineRect(ctx, sx - 10, sy + 10, 26, 10, '#C98A4E', '#3A1E0F');
  drawOutlineRect(ctx, sx, sy + 22, 24, 9, '#B6773E', '#3A1E0F');
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(sx - 6, sy + 14, 16, 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(sx + 4, sy + 26, 14, 2);
}

function buildSoftMeadowGround(backSource: HTMLImageElement | null): HTMLCanvasElement {
  const c = createCanvas(GARDEN_W, GARDEN_H);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Soft sage countryside meadow base
  ctx.fillStyle = '#92C17A';
  ctx.fillRect(0, 0, GARDEN_W, GARDEN_H);

  if (backSource) {
    const cropX = 96;
    const cropY = 120;
    const cropW = 1720;
    const cropH = 600;
    for (let gy = 110; gy < GARDEN_H; gy += cropH) {
      for (let gx = 0; gx < GARDEN_W; gx += cropW) {
        ctx.drawImage(backSource, cropX, cropY, cropW, cropH, gx, gy, cropW, cropH);
      }
    }
    ctx.fillStyle = 'rgba(220, 238, 204, 0.36)';
    ctx.fillRect(0, 0, GARDEN_W, GARDEN_H);
    ctx.fillStyle = 'rgba(130, 178, 108, 0.14)';
    ctx.fillRect(0, 0, GARDEN_W, GARDEN_H);
  } else {
    for (let y = 140; y < GARDEN_H - 40; y += 36) {
      for (let x = 60; x < GARDEN_W - 60; x += 56) {
        const hash = ((x * 17 + y * 29) >> 3) % 7;
        if (hash === 0 || hash === 4) {
          ctx.fillStyle = '#89B872';
          ctx.fillRect(x, y, 32, 16);
        } else if (hash === 2) {
          ctx.fillStyle = '#9CC985';
          ctx.fillRect(x + 6, y + 4, 24, 12);
        }
      }
    }
  }

  // Pixel meadow grass blades & wildflower clover clusters across the open lawn
  for (let y = 176; y < GARDEN_H - 68; y += 44) {
    for (let x = 110; x < GARDEN_W - 110; x += 54) {
      const h = hash2D(x, y);
      if (h < 0.34) {
        const tx = (x + Math.round(h * 22)) & ~1;
        const ty = (y + Math.round(hash2D(y, x) * 18)) & ~1;
        ctx.fillStyle = '#73A658';
        ctx.fillRect(tx, ty, 2, 4);
        ctx.fillRect(tx + 4, ty - 2, 2, 6);
        ctx.fillRect(tx + 8, ty, 2, 4);
        if (h < 0.11) {
          // Tiny white chamomile or sunny buttercup blossom
          ctx.fillStyle = h < 0.055 ? '#FFFBEB' : '#FDE047';
          ctx.fillRect(tx + 2, ty - 4, 4, 4);
          ctx.fillStyle = h < 0.055 ? '#F59E0B' : '#FFFDF5';
          ctx.fillRect(tx + 3, ty - 3, 2, 2);
        }
      }
    }
  }

  // 2. Cohesive Pixel HD Cobblestone & Flagstone Farm Roads (matching Kitchen courtyard stone!)
  const trailSegments: Array<Array<[number, number]>> = [
    // Main vertical courtyard promenade from top tree border to bottom edge
    sampleQuadBezier(928, 258, 920, 456, 928, 620, 26),
    sampleQuadBezier(928, 620, 936, 860, 926, GARDEN_H + 24, 34),
    // North courtyard walkway connecting Kitchen, Warehouse & Bus Shop
    sampleQuadBezier(928, 454, 1160, 464, 1480, 454, 36),
    sampleQuadBezier(1480, 454, 1760, 446, 2004, 454, 36),
    // Livestock stations path looping down to Duck Pond Pier
    sampleQuadBezier(928, 602, 1180, 594, 1414, 604, 34),
    sampleQuadBezier(1414, 604, 1484, 616, 1480, 742, 18),
    sampleQuadBezier(1480, 742, 1476, 876, 1662, 876, 24),
    // Southern meadow cross-path
    sampleQuadBezier(1476, 876, 1210, 888, 928, 878, 34),
  ];

  // Stepping stone connector spurs from main road to the pot garden columns
  const potConnectorPoints: Array<[number, number]> = [];
  for (const ry of [296, 432, 568, 704, 840]) {
    potConnectorPoints.push([886, ry - 4], [858, ry - 2], [828, ry - 4], [798, ry - 2]);
  }

  // Layer A: Soft mossy border & warm packed earth bed along every trail point
  const drawRoadPass = (radiusX: number, radiusY: number, col: string) => {
    for (const seg of trailSegments) {
      for (const [px, py] of seg) {
        fillPixelEllipse(ctx, px, py, radiusX, radiusY, col, 2);
      }
    }
  };
  drawRoadPass(36, 26, 'rgba(104, 146, 78, 0.42)');
  drawRoadPass(29, 21, '#A6906B');
  drawRoadPass(25, 18, '#C8B48B');

  // Building Cobblestone Aprons directly beneath Kitchen, Warehouse & Bus Shop
  const aprons: Array<[number, number, number, number]> = [
    [1138, 418, 152, 28],
    [1480, 418, 156, 28],
    [1928, 418, 198, 30],
  ];
  for (const [cx, cy, rx, ry] of aprons) {
    fillPixelEllipse(ctx, cx, cy, rx + 8, ry + 5, 'rgba(104, 146, 78, 0.4)', 2);
    fillPixelEllipse(ctx, cx, cy, rx + 3, ry + 2, '#9A8460', 2);
    fillPixelEllipse(ctx, cx, cy, rx, ry, '#C8B48B', 2);
  }

  // Layer B: Hand-laid Pixel HD Flagstones & Cobblestones (matching Kitchen base!)
  const stoneMids = ['#DFD2B6', '#D5C6A6', '#E6DBC2', '#CBBBA0'];
  const stampFlagstone = (fx: number, fy: number, rw: number, rh: number, idx: number) => {
    const sx = Math.round(fx) & ~1;
    const sy = Math.round(fy) & ~1;
    fillPixelEllipse(ctx, sx, sy, rw + 1, rh + 1, '#7D6C52', 2);
    fillPixelEllipse(ctx, sx, sy, rw, rh, '#9F8E6E', 2);
    fillPixelEllipse(ctx, sx - 1, sy - 1, Math.max(4, rw - 2), Math.max(2, rh - 2), stoneMids[idx % stoneMids.length], 2);
    ctx.fillStyle = '#F2EAD6';
    ctx.fillRect(sx - Math.round(rw * 0.45), sy - Math.round(rh * 0.5), Math.max(4, rw), 2);
  };

  // Flagstones along aprons
  for (const [cx, cy, rx, ry] of aprons) {
    for (let ay = cy - ry + 6; ay <= cy + ry - 6; ay += 14) {
      const rowShift = ((ay / 14) | 0) % 2 === 0 ? 0 : 11;
      for (let ax = cx - rx + 14 + rowShift; ax <= cx + rx - 14; ax += 22) {
        const dx = (ax - cx) / rx;
        const dy = (ay - cy) / ry;
        if (dx * dx + dy * dy <= 0.86) {
          const jx = (hash2D(ax, ay) - 0.5) * 6;
          const jy = (hash2D(ay, ax) - 0.5) * 4;
          stampFlagstone(ax + jx, ay + jy, 8 + ((ax + ay) % 3), 5, (ax + ay) | 0);
        }
      }
    }
  }

  // Flagstones along every farm road
  trailSegments.forEach((seg, sIdx) => {
    seg.forEach(([px, py], pIdx) => {
      const seed = sIdx * 101 + pIdx * 17;
      // Alternating stone rows across trail width
      const rowOffsets = pIdx % 2 === 0 ? [-12, 2, 14] : [-7, 7];
      rowOffsets.forEach((off, oIdx) => {
        const jx = (hash2D(seed + oIdx, py) - 0.5) * 5;
        const jy = (hash2D(px, seed + oIdx) - 0.5) * 5;
        const isVert = sIdx === 0 || sIdx === 1 || sIdx === 5;
        const fx = isVert ? px + off + jx : px + jx;
        const fy = isVert ? py + jy : py + off * 0.72 + jy;
        stampFlagstone(fx, fy, 7 + ((seed + oIdx) % 3), 5, seed + oIdx);
      });
    });
  });

  // Charming stepping-stone links connecting main road to the flower pot meadow
  potConnectorPoints.forEach(([sx, sy], idx) => {
    stampFlagstone(sx, sy, 8, 5, idx);
  });

  // Subtle grass & clover tufts peeking along stone road edges
  for (let i = 0; i < 48; i++) {
    const seg = trailSegments[i % trailSegments.length];
    const pt = seg[(i * 7) % seg.length];
    const side = i % 2 === 0 ? -28 : 28;
    const gx = Math.round(pt[0] + (i % 3 === 0 ? side : (hash2D(i, 5) - 0.5) * 18)) & ~1;
    const gy = Math.round(pt[1] + (i % 3 !== 0 ? side * 0.65 : (hash2D(5, i) - 0.5) * 14)) & ~1;
    ctx.fillStyle = '#5D9446';
    ctx.fillRect(gx, gy, 2, 4);
    ctx.fillRect(gx + 4, gy - 2, 2, 6);
  }

  // 3. Pixel HD Mossy Stone Saucer Beds beneath the 30 Flower Pots
  for (const slot of GARDEN_SLOTS) {
    fillPixelEllipse(ctx, slot.cx, slot.baseY - 4, 31, 9, 'rgba(54, 92, 42, 0.36)', 2);
    fillPixelEllipse(ctx, slot.cx, slot.baseY - 5, 27, 7, '#8E7958', 2);
    fillPixelEllipse(ctx, slot.cx, slot.baseY - 6, 23, 5, '#C4AE84', 2);
    ctx.fillStyle = '#71A658';
    ctx.fillRect((slot.cx - 24) & ~1, (slot.baseY - 6) & ~1, 4, 2);
    ctx.fillRect((slot.cx + 20) & ~1, (slot.baseY - 7) & ~1, 4, 2);
  }

  // Shore approach flagstones leading smoothly onto the Duck Pier (x = 1644..1684)
  for (let px = 1644; px <= 1678; px += 12) {
    ctx.fillStyle = '#331A0B';
    ctx.fillRect(px, FARM_POND_PIER.y1, 11, FARM_POND_PIER.y2 - FARM_POND_PIER.y1);
    ctx.fillStyle = '#B87C48';
    ctx.fillRect(px + 1, FARM_POND_PIER.y1 + 2, 9, FARM_POND_PIER.y2 - FARM_POND_PIER.y1 - 4);
    ctx.fillStyle = '#D69B62';
    ctx.fillRect(px + 1, FARM_POND_PIER.y1 + 2, 9, 3);
  }

  // 4. Pixel HD Scenic Duck Pond + Lục Bình & Bông Lục Bình on bottom-right meadow
  const pondCanvas = buildFarmDuckPond();
  ctx.drawImage(pondCanvas, FARM_DUCK_POND.x1, FARM_DUCK_POND.y1);

  // Flower & fern tufts hugging the bench & pond meadow
  for (const [fx, fy] of [
    [1624, 962],
    [1642, 988],
    [1726, 1024],
    [2296, 1018],
    [2310, 742],
    [1678, 728],
  ]) {
    fillPixelEllipse(ctx, fx, fy + 2, 10, 4, '#568F46', 2);
    ctx.fillStyle = '#75B45B';
    ctx.fillRect(fx - 4, fy - 4, 4, 6);
    ctx.fillRect(fx + 2, fy - 5, 4, 6);
    ctx.fillStyle = '#F9A8D4';
    ctx.fillRect(fx - 2, fy - 6, 4, 3);
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(fx + 4, fy - 7, 3, 3);
  }

  // Cozy Pixel HD Arched Garden Bench overlooking Duck Pond
  drawPixelGardenBench(ctx, 1500, 966);

  // Non-blocking Timber Pasture Fences & Wayfinder Signpost tying map zones together
  drawPixelFenceSegment(ctx, 120, 860, 128);
  drawPixelFenceSegment(ctx, 1632, 1730, 392);
  drawPixelFenceSegment(ctx, 2124, 2340, 392);
  drawPixelSignpost(ctx, 976, 396);

  // 5. Lush "Hàng Cây To" (Tall Big Orchard Trees) framing Top, Left & Right Borders
  const tree0 = buildFarmBigTree(0);
  const tree1 = buildFarmBigTree(1);
  const tree2 = buildFarmBigTree(2);
  const treeBank = [tree0, tree1, tree2];

  for (let i = 0, tx = -24; tx < GARDEN_W; tx += 126, i++) {
    const tSprite = treeBank[i % treeBank.length];
    const yOff = (i % 2) * 14 - 44;
    ctx.drawImage(tSprite, tx, yOff);
  }
  for (let i = 0, ty = 170; ty < GARDEN_H - 90; ty += 168, i++) {
    ctx.drawImage(treeBank[(i + 1) % 3], -114, ty);
    ctx.drawImage(treeBank[(i + 2) % 3], GARDEN_W - 98, ty);
  }
  ctx.drawImage(tree0, -40, GARDEN_H - 135);
  ctx.drawImage(tree2, GARDEN_W - 160, GARDEN_H - 135);

  return c;
}

export interface FarmBakedAssets {
  groundCanvas: HTMLCanvasElement;
  kitchenCanvas: HTMLCanvasElement;
  warehouseCanvas: HTMLCanvasElement;
  busCanvas: HTMLCanvasElement;
  readyFromSheet: boolean;
}

let cachedAssets: FarmBakedAssets | null = null;
let buildingsImg: HTMLImageElement | null = null;
let backImg: HTMLImageElement | null = null;
let buildingsReady = false;
let backReady = false;
const farmListeners = new Set<() => void>();

function rebuildFarmCache() {
  const groundCanvas = buildSoftMeadowGround(backReady ? backImg : null);
  const kitchenCanvas =
    buildingsReady && buildingsImg
      ? extractCleanedKitchen(buildingsImg)
      : buildFallbackKitchen();
  const warehouseCanvas =
    buildingsReady && buildingsImg
      ? extractWarehouse(buildingsImg)
      : buildFallbackWarehouse();
  const busCanvas = cachedAssets?.busCanvas ?? buildMobileBusShop();

  cachedAssets = {
    groundCanvas,
    kitchenCanvas,
    warehouseCanvas,
    busCanvas,
    readyFromSheet: buildingsReady && backReady,
  };
  for (const cb of farmListeners) cb();
}

function buildFallbackKitchen(): HTMLCanvasElement {
  const c = createCanvas(FARM_BUILDINGS.kitchen.w, FARM_BUILDINGS.kitchen.h);
  const ctx = c.getContext('2d')!;
  drawOutlineRect(ctx, 20, 80, 264, 162, '#EFE2C6', '#4A2B1D');
  drawOutlineRect(ctx, 10, 24, 284, 62, '#C85A42', '#4A1812');
  return c;
}

function buildFallbackWarehouse(): HTMLCanvasElement {
  const c = createCanvas(FARM_BUILDINGS.warehouse.w, FARM_BUILDINGS.warehouse.h);
  const ctx = c.getContext('2d')!;
  drawOutlineRect(ctx, 20, 80, 272, 162, '#D9AF6E', '#4A2B1D');
  drawOutlineRect(ctx, 10, 24, 292, 62, '#D49A42', '#5A3818');
  return c;
}

function extractCleanedKitchen(img: HTMLImageElement): HTMLCanvasElement {
  const tmp = createCanvas(887, 887);
  const tCtx = tmp.getContext('2d')!;
  tCtx.drawImage(img, 0, 0, 887, 887, 0, 0, 887, 887);

  const fullData = tCtx.getImageData(0, 0, 887, 887);
  const fd = fullData.data;
  const origData = new Uint8ClampedArray(fd);
  const roofTopY = (x: number) => Math.round(246 - ((x - 185) / 74) * 2);

  for (let y = 140; y <= 284; y++) {
    for (let x = 170; x <= 268; x++) {
      const idx = (y * 887 + x) * 4;
      const a = fd[idx + 3];
      if (a === 0) continue;

      const r = fd[idx];
      const g = fd[idx + 1];
      const b = fd[idx + 2];
      const isWarmRoof = r > g + 34 && r > b + 34;
      const topY = roofTopY(x);

      if (y < topY) {
        fd[idx + 3] = 0;
        continue;
      }

      if (x >= 184 && x <= 260 && y <= topY + 2) {
        if (!isWarmRoof) {
          fd[idx] = 52;
          fd[idx + 1] = 14;
          fd[idx + 2] = 12;
          fd[idx + 3] = 255;
        }
        continue;
      }

      if (x >= 184 && x <= 260 && y <= 282 && !isWarmRoof) {
        const sx = x < 222 ? x - 38 : x + 40;
        const sy = x < 222 ? y : Math.min(284, y + 2);
        const sIdx = (sy * 887 + sx) * 4;
        fd[idx] = origData[sIdx];
        fd[idx + 1] = origData[sIdx + 1];
        fd[idx + 2] = origData[sIdx + 2];
        fd[idx + 3] = origData[sIdx + 3];
      }
    }
  }

  for (let sy = 20; sy < 165; sy++) {
    for (let sx = 590; sx < 765; sx++) {
      const idx = (sy * 887 + sx) * 4;
      const a = fd[idx + 3];
      if (a === 0) continue;
      const r = fd[idx];
      const g = fd[idx + 1];
      const b = fd[idx + 2];
      const luma = (r + g + b) / 3;

      if (sy < 126) {
        fd[idx + 3] = 0;
      } else if (sy <= 160 && sx >= 635) {
        const isCreamSmoke = r > 175 && g > 160 && b > 140;
        const isWarmSmokeOutline = r > g && r - b > 14 && luma > 88;
        if ((sx >= 662 && sy < 158) || isCreamSmoke || isWarmSmokeOutline) {
          fd[idx + 3] = 0;
        }
      }
    }
  }
  tCtx.putImageData(fullData, 0, 0);

  const out = createCanvas(FARM_BUILDINGS.kitchen.w, FARM_BUILDINGS.kitchen.h);
  const oCtx = out.getContext('2d')!;
  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';
  oCtx.drawImage(tmp, 30, 120, 804, 694, 0, 0, out.width, out.height);
  return out;
}

function extractWarehouse(img: HTMLImageElement): HTMLCanvasElement {
  const out = createCanvas(
    FARM_BUILDINGS.warehouse.w,
    FARM_BUILDINGS.warehouse.h
  );
  const oCtx = out.getContext('2d')!;
  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';
  oCtx.drawImage(img, 909, 108, 862, 712, 0, 0, out.width, out.height);
  return out;
}

function ensureLoading() {
  if (!buildingsImg) {
    buildingsImg = new Image();
    buildingsImg.onload = () => {
      buildingsReady = true;
      rebuildFarmCache();
    };
    buildingsImg.src = FARM_BUILDINGS_URL;
  }
  if (!backImg) {
    backImg = new Image();
    backImg.onload = () => {
      backReady = true;
      rebuildFarmCache();
    };
    backImg.src = FARM_BACK_URL;
  }
}

export function getFarmBakedAssets(): FarmBakedAssets {
  ensureLoading();
  if (!cachedAssets) {
    cachedAssets = {
      groundCanvas: buildSoftMeadowGround(backReady ? backImg : null),
      kitchenCanvas: buildFallbackKitchen(),
      warehouseCanvas: buildFallbackWarehouse(),
      busCanvas: buildMobileBusShop(),
      readyFromSheet: false,
    };
  }
  return cachedAssets;
}

export function subscribeFarmAssetsReady(cb: () => void): () => void {
  farmListeners.add(cb);
  ensureLoading();
  return () => {
    farmListeners.delete(cb);
  };
}
