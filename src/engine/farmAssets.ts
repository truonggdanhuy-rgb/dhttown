import {
  FARM_BUILDINGS,
  FARM_DUCK_POND,
  FARM_POND_PIER,
  GARDEN_H,
  GARDEN_SLOTS,
  GARDEN_W,
} from './gardenWorld';

type RGB = readonly [number, number, number];

const FARM_BUILDINGS_URL = './assets/aistudio/nh__kho_nh__b_p_08ecd137.png';
const FARM_BACK_URL = './assets/aistudio/back_e2a47d90.png';

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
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
    this.data[i] = rgb[0];
    this.data[i + 1] = rgb[1];
    this.data[i + 2] = rgb[2];
    this.data[i + 3] = alpha;
  }

  rect(x: number, y: number, w: number, h: number, rgb: RGB, alpha = 255) {
    const x0 = Math.max(0, x | 0);
    const y0 = Math.max(0, y | 0);
    const x1 = Math.min(this.w, (x + w) | 0);
    const y1 = Math.min(this.h, (y + h) | 0);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        const i = (py * this.w + px) * 4;
        this.data[i] = rgb[0];
        this.data[i + 1] = rgb[1];
        this.data[i + 2] = rgb[2];
        this.data[i + 3] = alpha;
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
  outline = '#3F2718'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string,
  outline = '#2B241E'
) {
  ctx.fillStyle = outline;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

// =========================================================================
// 1. TALL LUSH FARM TREES ("HÀNG CÂY TO" BACKGROUND BORDER)
// =========================================================================

export function buildFarmBigTree(variant: 0 | 1 | 2): HTMLCanvasElement {
  const g = new PixelGrid(210, 224);

  // Soft canopy ground shadow
  g.ellipse(105, 208, 66, 12, [42, 76, 36], 70);

  // Thick gnarled trunk & roots
  const trunkDark: RGB = [66, 42, 24];
  const trunkMid: RGB = [118, 78, 46];
  const trunkHi: RGB = [148, 102, 64];

  for (let y = 108; y <= 208; y++) {
    const t = (y - 108) / 100;
    const hw = Math.round(13 + t * t * 13);
    g.rect(105 - hw - 1, y, hw * 2 + 2, 1, trunkDark);
    g.rect(105 - hw, y, hw * 2, 1, trunkMid);
    g.rect(105 - hw + 3, y, Math.max(3, Math.round(hw * 0.4)), 1, trunkHi);
  }

  // Soothing sage-emerald countryside foliage palette
  const outlineCol: RGB = variant === 1 ? [36, 74, 42] : [38, 80, 36];
  const darkCol: RGB = variant === 1 ? [68, 120, 68] : [74, 130, 62];
  const midCol: RGB = variant === 1 ? [98, 152, 90] : [104, 162, 82];
  const hiCol: RGB = variant === 1 ? [132, 184, 114] : [136, 194, 104];

  const lobes: Array<[number, number, number, number]> = [
    [54, 104, 42, 30],
    [156, 104, 42, 30],
    [78, 72, 52, 36],
    [132, 72, 52, 36],
    [105, 52, 58, 38],
    [105, 96, 62, 34],
  ];

  for (const [cx, cy, rx, ry] of lobes) g.ellipse(cx, cy + 3, rx + 3, ry + 3, outlineCol);
  for (const [cx, cy, rx, ry] of lobes) g.ellipse(cx, cy, rx, ry, darkCol);
  for (const [cx, cy, rx, ry] of lobes)
    g.ellipse(cx - 3, cy - 5, Math.round(rx * 0.8), Math.round(ry * 0.78), midCol);
  for (const [cx, cy, rx, ry] of lobes)
    g.ellipse(cx - 6, cy - 11, Math.round(rx * 0.5), Math.round(ry * 0.45), hiCol);

  // Tiny soft white/gold orchard blossoms on variant 2
  if (variant === 2) {
    for (const [fx, fy] of [
      [62, 86],
      [96, 46],
      [136, 68],
      [152, 98],
      [82, 104],
      [118, 84],
    ]) {
      g.ellipse(fx, fy, 4, 3, [250, 246, 224]);
      g.px(fx, fy, [238, 198, 92]);
    }
  }

  return g.toCanvas();
}

// =========================================================================
// 2. MOBILE BUS QUẦY HÀNG ("XE BUS ĐỤC LỖ MỞ QUẦY HÀNG NHỎ", 386 x 224)
// =========================================================================

export function buildMobileBusShop(): HTMLCanvasElement {
  const w = FARM_BUILDINGS.bus_shop.w; // 386
  const h = FARM_BUILDINGS.bus_shop.h; // 224
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Gravel parking pad & shadow
  ctx.fillStyle = 'rgba(26, 48, 20, 0.24)';
  ctx.fillRect(16, h - 14, w - 32, 12);

  // Roof cargo rack + crates & potted sprout on roof (y = 18..54)
  drawOutlineRect(ctx, 90, 38, 194, 7, '#64584C', '#2E2620');
  for (let rx = 102; rx <= 268; rx += 32) {
    ctx.fillStyle = '#4A3B31';
    ctx.fillRect(rx, 43, 4, 8);
  }
  // Wooden crates & rolled fabric on bus roof
  drawOutlineRect(ctx, 114, 18, 38, 22, '#C28A4E', '#4A2B14');
  ctx.fillStyle = '#96632E';
  ctx.fillRect(117, 23, 32, 2);
  ctx.fillRect(117, 32, 32, 2);
  drawOutlineRect(ctx, 160, 24, 44, 16, '#E2BA64', '#4A2B14');
  drawOutlineRect(ctx, 214, 21, 30, 19, '#6C9A88', '#254238');
  // Small potted sprout on roof rack
  drawOutlineRect(ctx, 254, 26, 16, 14, '#C56A45', '#472112');
  ctx.fillStyle = '#4E9446';
  ctx.fillRect(256, 17, 12, 9);

  // Main Vintage Bus Shell (x = 24..364, y = 48..194)
  // Upper cream body
  ctx.fillStyle = '#2B3538';
  ctx.fillRect(36, 46, 314, 148);
  ctx.fillRect(24, 78, 338, 116);
  ctx.fillStyle = '#F7EED4';
  ctx.fillRect(39, 49, 308, 62);
  ctx.fillRect(27, 81, 332, 32);

  // Lower pastel sage-mint bus body + warm honey belt stripe
  ctx.fillStyle = '#6FA28E';
  ctx.fillRect(27, 114, 332, 76);
  ctx.fillStyle = '#5B8B78';
  ctx.fillRect(27, 168, 332, 22);
  ctx.fillStyle = '#E2B45E';
  ctx.fillRect(27, 108, 332, 7);

  // Front Driver Cab & Windshield on Left (x = 28..96)
  drawOutlineRect(ctx, 32, 72, 54, 38, '#95C2CE', '#263B44');
  ctx.fillStyle = '#DCEFF4';
  ctx.fillRect(36, 75, 16, 20);
  // Side mirror & warm round headlight + silver bumper
  drawOutlineRect(ctx, 18, 92, 10, 16, '#7C878E', '#2B3538');
  ctx.fillStyle = '#3F4A50';
  ctx.fillRect(26, 98, 6, 3);
  drawCircle(ctx, 38, 154, 8, '#FCE89A', '#4A3A22');
  drawOutlineRect(ctx, 18, 174, 24, 13, '#D8DEE2', '#3B444B');
  // Rear bumper on right
  drawOutlineRect(ctx, 352, 174, 18, 13, '#D8DEE2', '#3B444B');
  drawOutlineRect(ctx, 354, 148, 8, 14, '#C8564A', '#4A1812');

  // Small driver door window (x = 94..132)
  drawOutlineRect(ctx, 94, 72, 36, 34, '#95C2CE', '#263B44');
  ctx.fillStyle = '#DCEFF4';
  ctx.fillRect(97, 75, 10, 16);

  // === WIDE CUT-OUT SERVING WINDOW ("XE ĐỤC LỖ LÀM QUẦY", x = 142..330) ===
  // Dark cozy interior behind serving hole (y = 70..136)
  drawOutlineRect(ctx, 142, 70, 188, 66, '#482B1B', '#26140A');
  ctx.fillStyle = '#6A4128';
  ctx.fillRect(148, 76, 176, 54);
  // Inside shelves stocked with glass jars, seed packets & bottles
  drawOutlineRect(ctx, 154, 98, 164, 5, '#8F5A36', '#2D170B');
  const jarColors = ['#E09A48', '#78B072', '#D96B6B', '#6FA6C4', '#DFC66A', '#B488C4'];
  for (let i = 0; i < 6; i++) {
    drawOutlineRect(ctx, 162 + i * 26, 82, 14, 16, jarColors[i], '#2D170B');
    ctx.fillStyle = '#F7EFE0';
    ctx.fillRect(164 + i * 26, 80, 10, 3);
  }

  // Propped-open upper hatch flap + striped countryside awning above hole (y = 52..72)
  drawOutlineRect(ctx, 138, 52, 196, 12, '#C86448', '#4A2016');
  const stripeW = 14;
  for (let sx = 140, i = 0; sx < 326; sx += stripeW, i++) {
    ctx.fillStyle = i % 2 === 0 ? '#C85E42' : '#FAF0D6';
    ctx.fillRect(sx, 63, Math.min(stripeW, 332 - sx), 12);
    ctx.fillRect(sx + 1, 75, Math.min(stripeW - 2, 330 - sx), 3);
  }
  // Support struts holding open hatch
  ctx.fillStyle = '#3B444B';
  ctx.fillRect(146, 68, 3, 24);
  ctx.fillRect(323, 68, 3, 24);

  // Protruding Wooden Counter Ledge at lower window sill (y = 132..144)
  drawOutlineRect(ctx, 136, 132, 200, 11, '#B67B48', '#3B2010');
  ctx.fillStyle = '#D69B62';
  ctx.fillRect(138, 133, 196, 3);

  // Display items sitting cleanly on the counter ledge
  drawOutlineRect(ctx, 154, 119, 20, 13, '#C85A42', '#472112'); // berry box
  drawOutlineRect(ctx, 186, 118, 16, 14, '#E8C048', '#5E4212'); // honey jar
  drawOutlineRect(ctx, 214, 119, 18, 13, '#6AA86E', '#254728'); // seed pack
  drawOutlineRect(ctx, 250, 120, 28, 12, '#A47142', '#3B2010'); // tray

  // Wooden Plaque Signboard below serving counter: "QUẦY XE BUS"
  drawOutlineRect(ctx, 174, 150, 124, 24, '#6A3822', '#33170C');
  ctx.fillStyle = 'rgba(255,248,220,0.22)';
  ctx.fillRect(176, 152, 120, 2);
  ctx.save();
  ctx.font = 'bold 12px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2B1309';
  ctx.fillText('QUẦY XE BUS', 237, 163);
  ctx.fillStyle = '#FCEBB2';
  ctx.fillText('QUẦY XE BUS', 236, 162);
  ctx.restore();

  // Foreground cute wooden crate & flour sack sitting on right step beside bus
  drawOutlineRect(ctx, 326, 168, 24, 24, '#B67B48', '#3B2010');
  ctx.fillStyle = '#8F5B32';
  ctx.fillRect(329, 175, 18, 2);
  ctx.fillRect(329, 183, 18, 2);

  // Rounded Tires & Hubcaps
  for (const wx of [76, 294]) {
    drawCircle(ctx, wx, 188, 22, '#2B3136', '#14181B');
    drawCircle(ctx, wx, 188, 12, '#D8DEE2', '#475159');
    drawCircle(ctx, wx, 188, 5, '#8A96A0', '#475159');
  }

  return c;
}

// =========================================================================
// 3. LARGE SCENIC DUCK POND ("AO VỊT RẤT ĐẸP", 1000 x 448)
// =========================================================================

export function buildFarmDuckPond(): HTMLCanvasElement {
  const pw = FARM_DUCK_POND.x2 - FARM_DUCK_POND.x1; // 1000
  const ph = FARM_DUCK_POND.y2 - FARM_DUCK_POND.y1; // 448
  const g = new PixelGrid(pw, ph);

  const cx = pw / 2;
  const cy = ph / 2;
  const rx = pw * 0.46;
  const ry = ph * 0.43;

  const bankRim: RGB = [104, 124, 92];
  const sandRim: RGB = [188, 178, 146];
  const waterEdge: RGB = [76, 148, 166];
  const waterMid: RGB = [96, 170, 188];
  const waterCenter: RGB = [116, 188, 204];

  for (let py = 0; py < ph; py++) {
    for (let px = 0; px < pw; px++) {
      const dx = (px - cx) / rx;
      const dy = (py - cy) / ry;
      const ang = Math.atan2(dy, dx);
      const wobble = 1 + 0.05 * Math.sin(ang * 3 + 0.5) + 0.03 * Math.cos(ang * 5);
      const d = Math.hypot(dx, dy) / wobble;

      if (d <= 1.07 && d > 1.01) {
        g.px(px, py, bankRim);
      } else if (d <= 1.01 && d > 0.94) {
        g.px(px, py, sandRim);
      } else if (d <= 0.94) {
        g.px(px, py, d > 0.78 ? waterEdge : d > 0.46 ? waterMid : waterCenter);
      }
    }
  }

  // Smooth river stones around the curved pond border
  for (let a = 0; a < 42; a++) {
    const ang = (a / 42) * Math.PI * 2;
    const wobble = 1 + 0.05 * Math.sin(ang * 3 + 0.5) + 0.03 * Math.cos(ang * 5);
    const sx = Math.round(cx + Math.cos(ang) * rx * wobble * 0.99);
    const sy = Math.round(cy + Math.sin(ang) * ry * wobble * 0.99);
    g.ellipse(sx, sy, 9 + (a % 4), 6, [108, 118, 100]);
    g.ellipse(sx - 1, sy - 1, 6 + (a % 3), 4, [166, 174, 156]);
  }

  // Perimeter lotus pads & water lilies (keeping wide central water open for duck slots!)
  const perimeterPads: Array<[number, number, boolean]> = [
    [0.2, 0.24, true],
    [0.28, 0.2, false],
    [0.72, 0.2, true],
    [0.82, 0.28, false],
    [0.86, 0.62, true],
    [0.76, 0.78, false],
    [0.22, 0.76, true],
    [0.32, 0.82, false],
    [0.14, 0.64, false],
  ];
  for (const [fx, fy, bloom] of perimeterPads) {
    const lx = Math.round(pw * fx);
    const ly = Math.round(ph * fy);
    g.ellipse(lx, ly, 16, 9, [42, 108, 52]);
    g.ellipse(lx, ly - 1, 13, 7, [78, 160, 80]);
    g.px(lx + 8, ly, waterMid);
    g.px(lx + 9, ly, waterMid);
    if (bloom) {
      g.ellipse(lx, ly - 6, 7, 4, [230, 132, 166]);
      g.ellipse(lx, ly - 8, 4, 2, [248, 206, 222]);
      g.px(lx, ly - 7, [242, 214, 108]);
    }
  }

  // Lush cattail reeds along shoreline corners (proportional to pond size)
  const reedSpots: Array<[number, number]> = [
    [Math.round(pw * 0.14), Math.round(ph * 0.32)],
    [Math.round(pw * 0.84), Math.round(ph * 0.3)],
    [Math.round(pw * 0.86), Math.round(ph * 0.72)],
    [Math.round(pw * 0.18), Math.round(ph * 0.76)],
  ];
  for (const [rx0, ry0] of reedSpots) {
    for (let b = -4; b <= 4; b += 2) {
      g.rect(rx0 + b * 2, ry0 - 22 + Math.abs(b), 2, 22, [58, 122, 58]);
    }
    g.rect(rx0 - 3, ry0 - 25, 3, 7, [122, 74, 38]);
    g.rect(rx0 + 5, ry0 - 22, 3, 6, [122, 74, 38]);
  }

  const canvas = g.toCanvas();
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Wooden duck feeding pier jutting onto left shore
  const pierX = 0;
  const pierY = FARM_POND_PIER.y1 - FARM_DUCK_POND.y1;
  const pierW = FARM_POND_PIER.x2 - FARM_DUCK_POND.x1;
  const pierH = FARM_POND_PIER.y2 - FARM_POND_PIER.y1;
  ctx.fillStyle = 'rgba(26, 72, 92, 0.32)';
  ctx.fillRect(pierX + 12, pierY + 10, pierW, pierH);
  drawOutlineRect(ctx, pierX, pierY, pierW, pierH, '#7A4C2B', '#3B2010');
  for (let px = pierX + 4; px < pierX + pierW - 6; px += 14) {
    ctx.fillStyle = '#B87E4C';
    ctx.fillRect(px, pierY + 4, 11, pierH - 8);
    ctx.fillStyle = '#D49D68';
    ctx.fillRect(px, pierY + 4, 11, 3);
  }
  for (const [px, py] of [
    [pierX + pierW - 14, pierY - 2],
    [pierX + pierW - 14, pierY + pierH - 12],
  ]) {
    drawOutlineRect(ctx, px, py, 12, 14, '#9E663A', '#3B2010');
  }

  return canvas;
}

// =========================================================================
// 4. REAL-TIME LIGHTWEIGHT ANIMATIONS (NEW SMOKE & POND RIPPLES)
// =========================================================================

export const FARM_KITCHEN_CHIMNEY_POS = {
  x: FARM_BUILDINGS.kitchen.x + 228,
  y: FARM_BUILDINGS.kitchen.y + 5,
};

/**
 * Ultra-lightweight procedural pixel chimney smoke (zero array allocations, zero lag).
 */
export function drawLightweightKitchenSmoke(
  ctx: CanvasRenderingContext2D,
  tick: number
) {
  const ox = FARM_KITCHEN_CHIMNEY_POS.x;
  const oy = FARM_KITCHEN_CHIMNEY_POS.y;
  const puffCount = 5;

  for (let i = 0; i < puffCount; i++) {
    const progress = ((tick * 0.00042 + i / puffCount) % 1);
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
  const phase = tick * 0.0022;
  for (let i = 0; i < 10; i++) {
    const rx =
      FARM_DUCK_POND.x1 +
      Math.round(pw * 0.18) +
      ((i * 78) % Math.max(80, Math.round(pw * 0.62))) +
      Math.round(Math.sin(phase + i * 0.9) * 8);
    const ry =
      FARM_DUCK_POND.y1 +
      Math.round(ph * 0.22) +
      ((i * 31) % Math.max(50, Math.round(ph * 0.56)));
    ctx.fillStyle = 'rgba(236, 250, 255, 0.5)';
    ctx.fillRect(rx, ry, 18, 2);
  }
}

// =========================================================================
// 5. ASYNC LOADER FOR USER ARTWORK + COMPLETE BAKED FARM WORLD
// =========================================================================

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
  // Left half of nh__kho_nh__b_p_08ecd137.png (887 x 887)
  const tmp = createCanvas(887, 887);
  const tCtx = tmp.getContext('2d')!;
  tCtx.drawImage(img, 0, 0, 887, 887, 0, 0, 887, 887);

  // 1. Surgical removal of the extra left grey chimney (x: 170..268, y: 140..284)
  //    & seamlessly inpainting red roof tiles from adjacent horizontal tile columns.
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

      // Everything above the sloped roof ridge line is transparent sky
      if (y < topY) {
        fd[idx + 3] = 0;
        continue;
      }

      // Along the roof crest (topY .. topY + 2), keep crisp dark roof outline
      if (x >= 184 && x <= 260 && y <= topY + 2) {
        if (!isWarmRoof) {
          fd[idx] = 52;
          fd[idx + 1] = 14;
          fd[idx + 2] = 12;
          fd[idx + 3] = 255;
        }
        continue;
      }

      // Inside chimney overlap on the roof: sample adjacent clean tile column at same height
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

  // 2. Surgical removal of the old static smoke puff above the right chimney nozzle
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

function buildSoftMeadowGround(backSource: HTMLImageElement | null): HTMLCanvasElement {
  const c = createCanvas(GARDEN_W, GARDEN_H);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Softened pixel meadow grass base
  ctx.fillStyle = '#92C17A';
  ctx.fillRect(0, 0, GARDEN_W, GARDEN_H);

  if (backSource) {
    // Tile the clean grassy interior of back_e2a47d90.png seamlessly across the yard
    const cropX = 96;
    const cropY = 120;
    const cropW = 1720;
    const cropH = 600;
    for (let gy = 110; gy < GARDEN_H; gy += cropH) {
      for (let gx = 0; gx < GARDEN_W; gx += cropW) {
        ctx.drawImage(backSource, cropX, cropY, cropW, cropH, gx, gy, cropW, cropH);
      }
    }
    // Soft pastel sage veil to tone down neon saturation ("màu cỏ á, nên nhạt lại")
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

  // 2. Hay Day-style rounded, borderless, connected earthen footpaths (continuous all the way to bottom map edge!)
  const traceFarmTrails = () => {
    ctx.beginPath();
    // Main vertical path from north pot courtyard all the way down to bottom map border (y = GARDEN_H + 36)
    ctx.moveTo(928, 276);
    ctx.quadraticCurveTo(920, 456, 928, 620);
    ctx.quadraticCurveTo(936, 860, 926, GARDEN_H + 36);

    // North courtyard curved promenade in front of Kitchen, Warehouse & Bus Shop
    ctx.moveTo(928, 454);
    ctx.quadraticCurveTo(1160, 464, 1480, 454);
    ctx.quadraticCurveTo(1760, 446, 1988, 454);

    // Pasture stations curved loop -> sweeping down -> connecting to Pond Pier & looping back to main vertical road
    ctx.moveTo(928, 602);
    ctx.quadraticCurveTo(1180, 594, 1414, 604);
    ctx.quadraticCurveTo(1484, 616, 1480, 742);
    ctx.quadraticCurveTo(1476, 876, 1656, 876);

    // Southern east-west cross trail connecting Pond Pier back to the vertical trunk
    ctx.moveTo(1476, 876);
    ctx.quadraticCurveTo(1210, 888, 928, 878);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Soft grassy moss transition feather (borderless blend into lawn)
  ctx.strokeStyle = 'rgba(138, 164, 102, 0.34)';
  ctx.lineWidth = 74;
  traceFarmTrails();
  ctx.stroke();

  // Pass 2: Warm sandy-ochre footpath shoulder
  ctx.strokeStyle = '#CEB27E';
  ctx.lineWidth = 56;
  traceFarmTrails();
  ctx.stroke();

  // Pass 3: Sunlit Hay Day worn trail center
  ctx.strokeStyle = '#DFC89A';
  ctx.lineWidth = 40;
  traceFarmTrails();
  ctx.stroke();

  // Pass 4: Soft inner warm foot-worn highlight
  ctx.strokeStyle = 'rgba(240, 224, 186, 0.55)';
  ctx.lineWidth = 22;
  traceFarmTrails();
  ctx.stroke();
  ctx.restore();

  // Soft rounded earthen aprons directly under Kitchen, Warehouse & Bus Shop (no sharp boxes!)
  ctx.save();
  for (const [cx, cy, rx, ry] of [
    [1140, 418, 148, 28],
    [1480, 418, 152, 28],
    [1928, 416, 192, 30],
  ]) {
    ctx.fillStyle = 'rgba(206, 178, 126, 0.72)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 10, ry + 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#DFC89A';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic warm pebbles & stepping stones scattered lightly along paths
  const pebbles: Array<[number, number, number, number]> = [
    [916, 330, 5, 3],
    [940, 408, 6, 3],
    [918, 530, 5, 3],
    [938, 690, 6, 4],
    [920, 825, 5, 3],
    [936, 960, 6, 3],
    [918, 1055, 5, 3],
    [1080, 458, 6, 3],
    [1295, 450, 5, 3],
    [1640, 454, 6, 3],
    [1840, 449, 5, 3],
    [1120, 602, 5, 3],
    [1325, 598, 6, 3],
    [1478, 710, 5, 3],
    [1560, 874, 6, 3],
    [1250, 882, 5, 3],
  ];
  for (const [px, py, rx, ry] of pebbles) {
    ctx.fillStyle = 'rgba(164, 134, 92, 0.48)';
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Individual soft soil/moss pads directly on grass for the 30 pots (NO fence around crops!)
  for (const slot of GARDEN_SLOTS) {
    ctx.fillStyle = 'rgba(72, 110, 56, 0.35)';
    ctx.beginPath();
    ctx.ellipse(slot.cx, slot.baseY - 4, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#A88358';
    ctx.beginPath();
    ctx.ellipse(slot.cx, slot.baseY - 5, 25, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Resized Scenic Duck Pond on the bottom-right meadow
  const pondCanvas = buildFarmDuckPond();
  ctx.drawImage(pondCanvas, FARM_DUCK_POND.x1, FARM_DUCK_POND.y1);

  // Cozy wooden garden bench overlooking the Duck Pond
  const bx = 1500;
  const by = 968;
  ctx.fillStyle = 'rgba(26, 48, 20, 0.25)';
  ctx.fillRect(bx + 4, by + 32, 108, 10);
  drawOutlineRect(ctx, bx, by, 114, 36, '#B67B48', '#3F2718');
  ctx.fillStyle = '#D59862';
  ctx.fillRect(bx + 3, by + 4, 108, 10);
  ctx.fillRect(bx + 3, by + 18, 108, 12);

  // 5. Lush "Hàng Cây To" (Tall Big Trees) forming a tranquil natural backdrop along Top, Left & Right borders!
  const tree0 = buildFarmBigTree(0);
  const tree1 = buildFarmBigTree(1);
  const tree2 = buildFarmBigTree(2);
  const treeBank = [tree0, tree1, tree2];

  // Top tree line (y = -48..176 across entire 2460px farm width)
  for (let i = 0, tx = -24; tx < GARDEN_W; tx += 126, i++) {
    const tSprite = treeBank[i % treeBank.length];
    const yOff = (i % 2) * 14 - 44;
    ctx.drawImage(tSprite, tx, yOff);
  }
  // Left & Right side orchard tree border
  for (let i = 0, ty = 170; ty < GARDEN_H - 90; ty += 168, i++) {
    ctx.drawImage(treeBank[(i + 1) % 3], -114, ty);
    ctx.drawImage(treeBank[(i + 2) % 3], GARDEN_W - 98, ty);
  }
  // Bottom corners tree framing
  ctx.drawImage(tree0, -40, GARDEN_H - 135);
  ctx.drawImage(tree2, GARDEN_W - 160, GARDEN_H - 135);

  return c;
}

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
