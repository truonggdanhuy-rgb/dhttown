import {
  CAY_DA_POS,
  CONG_LANG_POS,
  PIER_WALK_RECT,
  RIVER_SHORE_Y,
  RIVER_TOP_Y,
  RoofAntennaType,
  VillageHouseSpec,
  WEST_RIVER_STEPS_RECT,
  WOOD_POLE_POSITIONS,
  XOM_CUI_H,
  XOM_CUI_HOUSES,
  XOM_CUI_W,
} from './xomCuiWorld';

type RGB = readonly [number, number, number];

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

  line(x0: number, y0: number, x1: number, y1: number, rgb: RGB) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = -Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    for (let step = 0; step < 500; step++) {
      this.px(ix0, iy0, rgb);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        ix0 += sx;
      }
      if (e2 <= dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  circleOutline(cx: number, cy: number, r: number, rgb: RGB) {
    const x0 = Math.floor(cx - r - 1);
    const x1 = Math.ceil(cx + r + 1);
    const y0 = Math.floor(cy - r - 1);
    const y1 = Math.ceil(cy + r + 1);
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const d = Math.hypot(px - cx, py - cy);
        if (Math.abs(d - r) <= 0.65) {
          this.px(px, py, rgb);
        }
      }
    }
  }

  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rgb: RGB,
    alpha = 255
  ) {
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

function hash2d(x: number, y: number): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy);
  const b = hash2d(ix + 1, iy);
  const c = hash2d(ix, iy + 1);
  const d = hash2d(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  const dx = px - (x1 + vx * t);
  const dy = py - (y1 + vy * t);
  return Math.hypot(dx, dy);
}

// =========================================================================
// GROUND LAYER (2560 x 1360)
// =========================================================================

const ROAD_SEGMENTS: Array<[number, number, number, number, number]> = [
  // Main north-south entrance lane from top border through Cong Lang to central street
  [1280, 0, 1280, 616, 38],
  // Cay Da & Mieu connecting plaza beside Cong Lang
  [1004, 272, 1280, 282, 42],
  // Main central lane south down to wooden boat dock
  [1280, 616, 1280, 1076, 36],
  // Main East-West village road linking West residential cluster & spacious East meadow
  [330, 616, 2360, 616, 31],
  // Residential middle lane between House 1/3 and House 2/4
  [544, 480, 544, 1044, 28],
  // Lane bordering east side of House 2/4
  [962, 480, 962, 1044, 28],
  // Eastern countryside vertical dirt track down to riverside dike
  [1840, 616, 1840, 1044, 25],
  // Long southern river dike road running cleanly across entire village
  [150, 1044, 2410, 1044, 26],
  // Path to west river washing steps
  [551, 1044, 551, 1082, 24],
];

function drawBrickCourtyard(
  g: PixelGrid,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const brickA: RGB = [208, 106, 78];
  const brickB: RGB = [194, 92, 66];
  const brickHi: RGB = [223, 125, 95];
  const mortar: RGB = [158, 78, 58];
  const curb: RGB = [188, 174, 152];
  const curbDark: RGB = [126, 112, 96];

  for (let py = y1; py < y2; py++) {
    for (let px = x1; px < x2; px++) {
      if (px <= x1 + 2 || px >= x2 - 3 || py <= y1 + 2 || py >= y2 - 3) {
        const edge =
          px === x1 || px === x2 - 1 || py === y1 || py === y2 - 1;
        g.px(px, py, edge ? curbDark : curb);
        continue;
      }
      const row = ((py - y1) / 8) | 0;
      const inRow = (py - y1) % 8;
      const shift = (row % 2) * 8;
      const col = ((px - x1 + shift) / 16) | 0;
      const inCol = (px - x1 + shift) % 16;

      if (inRow === 7 || inCol === 0) {
        g.px(px, py, mortar);
      } else if (inRow === 0) {
        g.px(px, py, brickHi);
      } else {
        const h = (row * 13 + col * 7) % 3;
        g.px(px, py, h === 0 ? brickA : h === 1 ? brickB : brickHi);
      }
    }
  }
}

function buildGroundLayer(): HTMLCanvasElement {
  const g = new PixelGrid(XOM_CUI_W, XOM_CUI_H);

  const grassMain: RGB = [114, 210, 84];
  const grassLight: RGB = [132, 224, 98];
  const grassRich: RGB = [98, 192, 70];
  const grassDeep: RGB = [76, 166, 54];

  const roadBase: RGB = [226, 182, 126];
  const roadLight: RGB = [238, 198, 142];
  const roadShade: RGB = [206, 158, 102];
  const roadEdge: RGB = [174, 134, 84];

  const shoreSand: RGB = [222, 192, 138];
  const shoreWarm: RGB = [196, 165, 110];
  const waterShallow: RGB = [100, 212, 238];
  const waterMid: RGB = [66, 182, 220];
  const waterMidDeep: RGB = [50, 158, 198];
  const waterDeep: RGB = [38, 134, 176];

  // 1. Base sunlit meadows, dirt village lanes, and deeper 264px bottom river
  for (let py = 0; py < XOM_CUI_H; py++) {
    for (let px = 0; px < XOM_CUI_W; px++) {
      const wave =
        Math.sin(px * 0.013) * 6 + Math.cos(px * 0.038) * 3;
      const shoreY = RIVER_SHORE_Y + wave;
      const waterStartY = RIVER_TOP_Y + wave;

      if (py >= waterStartY) {
        const depth = py - waterStartY;
        const n = hash2d(px >> 1, py >> 1);
        if (depth < 16 + n * 7) {
          g.px(px, py, waterShallow);
        } else if (depth < 72 + n * 12) {
          g.px(px, py, n > 0.72 ? waterShallow : waterMid);
        } else if (depth < 155 + n * 14) {
          g.px(px, py, n > 0.75 ? waterMid : waterMidDeep);
        } else {
          g.px(px, py, n > 0.8 ? waterMidDeep : waterDeep);
        }
        continue;
      }

      if (py >= shoreY - 5) {
        const dy = py - (shoreY - 5);
        if (dy < 4) {
          g.px(px, py, grassDeep);
        } else {
          const n = hash2d(px >> 1, py >> 1);
          g.px(px, py, n > 0.45 ? shoreSand : shoreWarm);
        }
        continue;
      }

      let minRoadDist = 999;
      for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
        const [x1, y1, x2, y2, hw] = ROAD_SEGMENTS[i];
        if (
          px < Math.min(x1, x2) - hw - 14 ||
          px > Math.max(x1, x2) + hw + 14 ||
          py < Math.min(y1, y2) - hw - 14 ||
          py > Math.max(y1, y2) + hw + 14
        ) {
          continue;
        }
        const d = distToSegment(px, py, x1, y1, x2, y2) - hw;
        if (d < minRoadDist) minRoadDist = d;
      }

      const edgeJitter = (valueNoise(px * 0.075, py * 0.075) - 0.5) * 8;
      const rd = minRoadDist + edgeJitter;

      if (rd <= 0) {
        const n = hash2d(px >> 1, py >> 1);
        if (rd > -2.6) {
          g.px(px, py, roadEdge);
        } else if (n > 0.86) {
          g.px(px, py, roadLight);
        } else if (n < 0.16) {
          g.px(px, py, roadShade);
        } else {
          g.px(px, py, roadBase);
        }
        continue;
      }

      const macro =
        valueNoise(px * 0.011, py * 0.011) * 0.65 +
        valueNoise(px * 0.032 + 19, py * 0.032 + 7) * 0.35;
      const n = hash2d(px >> 1, py >> 1);

      if (py < 170 || px < 92 || px > XOM_CUI_W - 92) {
        g.px(px, py, n > 0.6 ? grassRich : grassDeep);
      } else if (macro > 0.61) {
        g.px(px, py, n > 0.2 ? grassLight : grassMain);
      } else if (macro < 0.35) {
        g.px(px, py, n > 0.25 ? grassRich : grassDeep);
      } else {
        g.px(px, py, n > 0.88 ? grassLight : n < 0.14 ? grassRich : grassMain);
      }
    }
  }

  // 2. Crisp meadow wildflowers, clover clusters & pebble specks
  const flowerColors: RGB[] = [
    [255, 245, 130],
    [255, 255, 245],
    [255, 152, 182],
    [255, 206, 78],
  ];
  for (let i = 0; i < 640; i++) {
    const fx = 104 + Math.floor(hash2d(i * 13, 5) * (XOM_CUI_W - 208));
    const fy = 185 + Math.floor(hash2d(i * 19, 11) * (RIVER_SHORE_Y - 210));
    const idx = (fy * XOM_CUI_W + fx) * 4;
    if (g.data[idx + 1] <= g.data[idx]) {
      // Road pebble detail
      if (i % 5 === 0) {
        g.px(fx, fy, [166, 132, 92]);
        g.px(fx + 1, fy, [184, 150, 108]);
      }
      continue;
    }

    if (i % 3 === 0) {
      const col = flowerColors[i % flowerColors.length];
      g.px(fx, fy, col);
      g.px(fx + 1, fy, col);
      g.px(fx, fy - 1, col);
      g.px(fx, fy + 1, [66, 154, 48]);
    } else {
      const tuftCol: RGB = i % 2 === 0 ? [74, 164, 52] : [144, 232, 108];
      g.px(fx - 1, fy - 1, tuftCol);
      g.px(fx, fy, tuftCol);
      g.px(fx + 1, fy - 1, tuftCol);
    }
  }

  // 3. Cong Lang brick plaza + 4 neat West House Courtyards
  drawBrickCourtyard(g, 1172, 230, 1388, 308);
  for (const h of XOM_CUI_HOUSES) {
    drawBrickCourtyard(
      g,
      h.yardRect.x1,
      h.yardRect.y1,
      h.yardRect.x2,
      h.yardRect.y2
    );
  }

  // 4. West stone river steps
  const ws = WEST_RIVER_STEPS_RECT;
  for (let step = 0; step < 6; step++) {
    const sy = ws.y1 + step * 8;
    const col: RGB = step % 2 === 0 ? [182, 176, 164] : [164, 158, 146];
    g.rect(ws.x1, sy, ws.x2 - ws.x1, 7, [98, 92, 84]);
    g.rect(ws.x1 + 1, sy + 1, ws.x2 - ws.x1 - 2, 5, col);
  }

  // 5. Central Wooden Boat Dock (Ben do) extending out into deeper river
  const pr = PIER_WALK_RECT;
  g.rect(
    pr.x1 - 5,
    pr.y1 + 20,
    pr.x2 - pr.x1 + 10,
    pr.y2 - pr.y1 - 8,
    [30, 106, 142],
    175
  );
  g.rect(pr.x1, pr.y1, pr.x2 - pr.x1, pr.y2 - pr.y1, [94, 58, 34]);
  for (let py = pr.y1 + 2; py < pr.y2 - 2; py += 7) {
    g.rect(pr.x1 + 3, py, pr.x2 - pr.x1 - 6, 5, [176, 122, 74]);
    g.rect(pr.x1 + 3, py, pr.x2 - pr.x1 - 6, 1, [202, 148, 96]);
  }
  g.rect(pr.x1 + 1, pr.y1, 4, pr.y2 - pr.y1, [122, 78, 46]);
  g.rect(pr.x2 - 5, pr.y1, 4, pr.y2 - pr.y1, [122, 78, 46]);
  for (const [px, py] of [
    [pr.x1, pr.y1 + 8],
    [pr.x2 - 7, pr.y1 + 8],
    [pr.x1, pr.y1 + 52],
    [pr.x2 - 7, pr.y1 + 52],
    [pr.x1, pr.y2 - 10],
    [pr.x2 - 7, pr.y2 - 10],
  ]) {
    g.rect(px, py - 6, 8, 12, [74, 46, 26]);
    g.rect(px + 1, py - 5, 6, 5, [156, 108, 66]);
  }

  // 6. Riverbank reeds, cattails & floating water hyacinth clusters ("bèo lục bình")
  for (let x = 96; x < XOM_CUI_W - 96; x += 22) {
    if (
      (x > WEST_RIVER_STEPS_RECT.x1 - 24 && x < WEST_RIVER_STEPS_RECT.x2 + 24) ||
      (x > PIER_WALK_RECT.x1 - 30 && x < PIER_WALK_RECT.x2 + 30)
    ) {
      continue;
    }
    if (hash2d(x, 777) > 0.42) continue;
    const wave = Math.sin(x * 0.013) * 6 + Math.cos(x * 0.038) * 3;
    const ry = Math.round(RIVER_TOP_Y + wave + 2);
    for (let k = -1; k <= 1; k++) {
      const sx = x + k * 4;
      const sh = 12 + ((x + k * 7) % 8);
      g.rect(sx, ry - sh, 1, sh, [56, 148, 52]);
      if (k === 0) {
        g.rect(sx - 1, ry - sh, 3, 5, [126, 78, 42]);
      }
    }
  }

  // Floating water hyacinth ("lục bình") near shores
  for (const [hx, hy] of [
    [290, 1134],
    [820, 1128],
    [1640, 1142],
    [2150, 1130],
    [2320, 1152],
  ]) {
    g.ellipse(hx, hy, 18, 7, [48, 148, 62]);
    g.ellipse(hx - 4, hy - 2, 9, 4, [76, 186, 82]);
    g.ellipse(hx + 6, hy + 1, 8, 4, [70, 174, 76]);
    // Tiny purple water hyacinth flower spikes
    g.rect(hx - 2, hy - 7, 3, 4, [168, 85, 247]);
    g.px(hx - 1, hy - 8, [233, 213, 255]);
    g.rect(hx + 7, hy - 5, 3, 4, [168, 85, 247]);
  }

  return g.toCanvas();
}

// =========================================================================
// SHARED PIXEL DRAWING PRIMITIVES
// =========================================================================

export interface WorldProp {
  id: string;
  x: number;
  y: number;
  groundY: number;
  canvas: HTMLCanvasElement;
}

function drawOutlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#3A2315'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

function drawTileRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  roofHex: string
) {
  const base = hexToRgb(roofHex);
  const dark = shadeRgb(base, -34);
  const midDark = shadeRgb(base, -16);
  const hi = shadeRgb(base, 22);
  const toCss = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;

  const rowH = 7;
  const rows = Math.floor(h / rowH);
  for (let r = 0; r < rows; r++) {
    const ry = y + r * rowH;
    const inset = Math.max(0, Math.round(((rows - 1 - r) / rows) * 18));
    const rw = w - inset * 2;
    const rx = x + inset;

    ctx.fillStyle = '#4A241A';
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

  const topInset = Math.max(0, Math.round(((rows - 1) / rows) * 18));
  const ridgeW = w - topInset * 2 + 6;
  const ridgeX = x + topInset - 3;
  ctx.fillStyle = '#4A241A';
  ctx.fillRect(ridgeX, y - 5, ridgeW, 7);
  ctx.fillStyle = '#F5EFE2';
  ctx.fillRect(ridgeX + 1, y - 4, ridgeW - 2, 5);
  ctx.fillStyle = '#D9D0BF';
  ctx.fillRect(ridgeX + 1, y - 1, ridgeW - 2, 2);

  ctx.fillStyle = '#4A241A';
  ctx.fillRect(ridgeX - 3, y - 8, 6, 7);
  ctx.fillRect(ridgeX + ridgeW - 3, y - 8, 6, 7);
  ctx.fillStyle = '#F5EFE2';
  ctx.fillRect(ridgeX - 2, y - 7, 4, 4);
  ctx.fillRect(ridgeX + ridgeW - 2, y - 7, 4, 4);
}

// =========================================================================
// ROOFTOP TV ANTENNA ("Ăng-ten xương cá") & SATELLITE DISH ("Chảo vệ tinh")
// =========================================================================

function drawRoofAntenna(
  ctx: CanvasRenderingContext2D,
  w: number,
  type: RoofAntennaType
) {
  const isRight = type === 'yagi_right' || type === 'dish_right';
  const ax = isRight ? w - 60 : 54;

  if (type === 'yagi_left' || type === 'yagi_right') {
    // Tall mast anchored on roof edge
    ctx.fillStyle = '#263238';
    ctx.fillRect(ax - 1, 4, 3, 30);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(ax, 4, 1, 29);

    // Angled horizontal Yagi boom + fishbone elements
    ctx.fillStyle = '#475569';
    ctx.fillRect(ax - 14, 7, 29, 3);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(ax - 13, 8, 27, 1);

    for (const [ex, eh] of [
      [ax - 11, 13],
      [ax - 6, 11],
      [ax - 1, 9],
      [ax + 5, 9],
      [ax + 11, 7],
    ]) {
      const top = Math.round(8 - eh / 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(ex, top, 2, eh);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(ex, top + 1, 1, eh - 2);
    }
  } else {
    // Curved oval Parabolic Satellite Dish ("chảo truyền hình vệ tinh")
    ctx.fillStyle = '#334155';
    ctx.fillRect(ax, 21, 4, 14);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(ax + 1, 21, 2, 13);

    const cx = ax + 2;
    const cy = 14;
    // Outer dark rim oval
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 12, 9, -0.25, 0, Math.PI * 2);
    ctx.fill();
    // Light grey dish face
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 11, 8, -0.25, 0, Math.PI * 2);
    ctx.fill();
    // Inner concave shading & bright rim highlight
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.ellipse(cx + 1, cy + 1, 8, 6, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(cx - 3, cy - 2, 4, 3, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // LNB feedhorn tripod arm jutting slightly out
    const dir = isRight ? -1 : 1;
    ctx.fillStyle = '#475569';
    ctx.fillRect(dir > 0 ? cx : cx - 10, cy + 1, 10, 2);
    ctx.fillRect(cx + dir * 3, cy - 2, 2, 5);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(cx + dir * 9 - 1, cy, 4, 4);
  }
}

// =========================================================================
// DETAILED VIETNAMESE HOUSES ("Nhà Việt", ground-level, antennas/dishes)
// =========================================================================

function buildVietnameseHouseCanvas(spec: VillageHouseSpec): HTMLCanvasElement {
  const c = createCanvas(spec.w, spec.h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const roofTopY = 30;
  const wallY = 92;
  const wallH = spec.h - wallY - 8;
  const wallX = 16;
  const wallW = spec.w - 32;

  // Soft ground shadow
  ctx.fillStyle = 'rgba(40, 26, 16, 0.25)';
  ctx.fillRect(wallX - 6, spec.h - 10, wallW + 12, 8);

  // Brick foundation plinth ("nền gạch thấp")
  ctx.fillStyle = '#4A2B1D';
  ctx.fillRect(wallX - 3, spec.h - 18, wallW + 6, 14);
  ctx.fillStyle = '#B85B43';
  ctx.fillRect(wallX - 2, spec.h - 17, wallW + 4, 12);
  ctx.fillStyle = '#D1745A';
  ctx.fillRect(wallX - 2, spec.h - 17, wallW + 4, 2);
  for (let bx = wallX + 6; bx < wallX + wallW; bx += 14) {
    ctx.fillStyle = '#8F402E';
    ctx.fillRect(bx, spec.h - 15, 1, 10);
  }

  // Limewash wall with subtle weathered brick patches
  drawOutlineRect(ctx, wallX, wallY, wallW, wallH - 8, spec.wallHex, '#4A2B1D');
  ctx.fillStyle = 'rgba(74, 43, 29, 0.22)';
  ctx.fillRect(wallX + 1, wallY + 1, wallW - 2, 8);
  // Subtle exposed weathered red bricks on plaster corner
  ctx.fillStyle = '#C86D51';
  ctx.fillRect(wallX + 12, wallY + 58, 9, 4);
  ctx.fillRect(wallX + 17, wallY + 63, 7, 4);
  ctx.fillRect(wallX + wallW - 24, wallY + 60, 10, 4);

  // Ironwood veranda columns ("cột gỗ lim")
  const colPositions = [
    wallX + 4,
    wallX + Math.round(wallW * 0.31),
    wallX + Math.round(wallW * 0.67),
    wallX + wallW - 10,
  ];
  for (const cx of colPositions) {
    drawOutlineRect(ctx, cx, wallY + 2, 7, wallH - 10, spec.trimHex, '#361D10');
    ctx.fillStyle = '#A86942';
    ctx.fillRect(cx + 1, wallY + 3, 2, wallH - 12);
    ctx.fillStyle = '#8C8881';
    ctx.fillRect(cx - 1, spec.h - 21, 9, 5);
  }

  // Central traditional 3-panel wooden slat doors ("cửa bức bàn")
  const doorW = 54;
  const doorH = 54;
  const doorX = Math.round(spec.w / 2 - doorW / 2);
  const doorY = spec.h - 18 - doorH;
  drawOutlineRect(ctx, doorX, doorY, doorW, doorH, '#5C341E', '#2D170B');
  for (let p = 0; p < 3; p++) {
    const px = doorX + 3 + p * 17;
    ctx.fillStyle = '#7C482A';
    ctx.fillRect(px, doorY + 3, 14, doorH - 6);
    ctx.fillStyle = '#D99B58';
    ctx.fillRect(px + 2, doorY + 6, 10, 12);
    ctx.fillStyle = '#3D2212';
    ctx.fillRect(px + 4, doorY + 8, 6, 8);
    ctx.fillStyle = '#6B3D22';
    ctx.fillRect(px + 2, doorY + 22, 10, 24);
  }
  // Brass door handles
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(doorX + 24, doorY + 30, 2, 4);
  ctx.fillRect(doorX + 28, doorY + 30, 2, 4);

  // Two-step brick threshold
  const stepW = 66;
  const stepX = Math.round(spec.w / 2 - stepW / 2);
  drawOutlineRect(ctx, stepX, spec.h - 12, stepW, 8, '#C8644B', '#4A2B1D');
  drawOutlineRect(ctx, stepX - 4, spec.h - 7, stepW + 8, 6, '#D97B60', '#4A2B1D');

  // Propped bamboo-stick wooden shutter windows
  const winSpots = [wallX + 22, wallX + wallW - 54];
  for (const wx of winSpots) {
    const wy = wallY + 22;
    drawOutlineRect(ctx, wx, wy, 32, 26, '#3A2315', '#28160C');
    for (let b = wx + 5; b < wx + 29; b += 6) {
      ctx.fillStyle = '#9C623B';
      ctx.fillRect(b, wy + 2, 2, 22);
    }
    drawOutlineRect(ctx, wx - 1, wy - 4, 34, 9, '#9C5C36', '#3A2315');
    ctx.fillStyle = '#BD7548';
    ctx.fillRect(wx + 1, wy - 2, 30, 3);
    ctx.fillStyle = '#D4B46A';
    ctx.fillRect(wx + 15, wy + 5, 2, 12);
  }

  // Regional / House-specific details
  if (spec.style === 'bac_3gian') {
    // Hanging strings of dried corn/red chillies under eaves
    for (const cx of [wallX + 16, wallX + wallW - 22]) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(cx, wallY + 9, 4, 7);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(cx + 5, wallY + 9, 3, 6);
    }
  } else if (spec.style === 'nam_hien') {
    // Potted marigolds & decorative veranda lanterns
    drawOutlineRect(ctx, wallX + 12, spec.h - 28, 12, 10, '#C85E40', '#4A2B1D');
    ctx.fillStyle = '#47A83E';
    ctx.fillRect(wallX + 13, spec.h - 34, 10, 7);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(wallX + 14, spec.h - 36, 3, 3);
    ctx.fillRect(wallX + 19, spec.h - 35, 3, 3);

    drawOutlineRect(ctx, wallX + wallW - 24, spec.h - 28, 12, 10, '#C85E40', '#4A2B1D');
    ctx.fillStyle = '#47A83E';
    ctx.fillRect(wallX + wallW - 23, spec.h - 34, 10, 7);
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(wallX + wallW - 21, spec.h - 36, 4, 3);
  } else if (spec.style === 'quan_nuoc') {
    // Woven bamboo shop awning + red-gold sign + glass candy jars shelf
    drawOutlineRect(ctx, wallX + 14, wallY + 12, wallW - 28, 14, '#D9A75E', '#5E3D1C');
    for (let sx = wallX + 18; sx < wallX + wallW - 18; sx += 8) {
      ctx.fillStyle = '#B8843F';
      ctx.fillRect(sx, wallY + 13, 2, 12);
    }
    drawOutlineRect(ctx, doorX + 6, wallY + 3, 42, 11, '#A62B22', '#3A1810');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(doorX + 11, wallY + 7, 32, 3);
    // Small colorful childhood candy jars on left bench
    drawOutlineRect(ctx, wallX + 14, spec.h - 30, 32, 12, '#8A542D', '#38200E');
    drawOutlineRect(ctx, wallX + 17, spec.h - 37, 8, 8, '#38BDF8', '#1E3A5F');
    drawOutlineRect(ctx, wallX + 27, spec.h - 37, 8, 8, '#F472B6', '#4A1530');
    drawOutlineRect(ctx, wallX + 37, spec.h - 36, 7, 7, '#FACC15', '#4A3808');
  } else if (spec.style === 'vuon_trellis') {
    // Thick green luffa gourd vine ("giàn mướp") with hanging gourds
    for (let vx = wallX + 14; vx < wallX + wallW - 16; vx += 12) {
      ctx.fillStyle = '#3E9E39';
      ctx.fillRect(vx, wallY + 8, 8, 6);
      ctx.fillStyle = '#6AD158';
      ctx.fillRect(vx + 2, wallY + 11, 5, 6);
      if (vx % 24 === 0) {
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(vx + 3, wallY + 13, 3, 2);
      }
      if (vx % 36 === 0) {
        ctx.fillStyle = '#4ADE80';
        ctx.fillRect(vx + 4, wallY + 16, 3, 8);
      }
    }
  }

  // Rooftop antenna or satellite dish behind ridge
  drawRoofAntenna(ctx, spec.w, spec.antenna);

  // Main Terracotta Yin-Yang Tile Roof
  drawTileRoof(ctx, 4, roofTopY, spec.w - 8, 66, spec.roofHex);

  return c;
}

// =========================================================================
// CONG LANG ("XÓM CỦI") - Ornate village gate
// =========================================================================

function buildCongLangSprites(): {
  leftPillar: HTMLCanvasElement;
  rightPillar: HTMLCanvasElement;
  archRoof: HTMLCanvasElement;
} {
  const buildPillar = (isLeft: boolean) => {
    const c = createCanvas(70, 160);
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = 'rgba(40,26,16,0.24)';
    ctx.fillRect(4, 148, 62, 9);

    drawOutlineRect(ctx, 6, 130, 58, 22, '#A89F91', '#3B3026');
    ctx.fillStyle = '#C7BFB0';
    ctx.fillRect(8, 132, 54, 4);

    drawOutlineRect(ctx, 14, 44, 44, 88, '#EFE2C4', '#4A3423');
    ctx.fillStyle = '#C86D51';
    ctx.fillRect(16, 90, 11, 6);
    ctx.fillRect(38, 64, 12, 5);
    ctx.fillStyle = '#6DA34D';
    ctx.fillRect(15, 120, 16, 8);
    ctx.fillRect(42, 46, 11, 5);

    drawOutlineRect(ctx, 25, 56, 22, 64, '#9E241E', '#3D150D');
    ctx.fillStyle = '#F5C443';
    for (let py = 64; py < 114; py += 9) {
      ctx.fillRect(31, py, 10, 4);
      ctx.fillRect(33, py + 4, 6, 2);
    }

    drawTileRoof(ctx, 4, 20, 62, 28, '#C84E37');
    drawOutlineRect(ctx, 28, 4, 14, 16, '#D4CBB8', '#3B3026');
    ctx.fillStyle = '#F3ECE0';
    ctx.fillRect(31, 6, 8, 6);

    const wx = isLeft ? 0 : 56;
    drawOutlineRect(ctx, wx, 100, 14, 46, '#E8DAC0', '#4A3423');
    ctx.fillStyle = '#C24D37';
    ctx.fillRect(wx, 94, 14, 8);
    return c;
  };

  const archW = 240;
  const archH = 196;
  const arch = createCanvas(archW, archH);
  const ctx = arch.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Crossbeam header bar with curved brick archway spandrels
  drawOutlineRect(ctx, 48, 78, archW - 96, 34, '#EFE2C4', '#4A3423');
  for (const [bx, dir] of [
    [60, 1],
    [archW - 60, -1],
  ] as const) {
    for (let dy = 0; dy < 15; dy++) {
      const span = Math.max(2, Math.round(15 - Math.sqrt(dy * 15)));
      ctx.fillStyle = '#4A3423';
      ctx.fillRect(dir > 0 ? bx : bx - span - 1, 111 + dy, span + 1, 1);
      ctx.fillStyle = '#B8543C';
      ctx.fillRect(dir > 0 ? bx : bx - span, 111 + dy, span, 1);
    }
  }
  ctx.fillStyle = '#B8543C';
  ctx.fillRect(60, 106, archW - 120, 5);
  ctx.fillStyle = '#4A3423';
  ctx.fillRect(60, 111, archW - 120, 2);

  // Signboard "XÓM CỦI"
  drawOutlineRect(ctx, 64, 80, 112, 23, '#8F1E18', '#3A150E');
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(66, 82, 108, 1);
  ctx.fillRect(66, 100, 108, 1);

  const FONT: Record<string, string[]> = {
    X: ['10001', '01010', '00100', '01010', '10001'],
    O: ['01110', '10001', '10001', '10001', '01110'],
    M: ['10001', '11011', '10101', '10001', '10001'],
    C: ['01111', '10000', '10000', '10000', '01111'],
    U: ['10001', '10001', '10001', '10001', '01110'],
    I: ['01110', '00100', '00100', '00100', '01110'],
    ' ': ['000', '000', '000', '000', '000'],
  };
  const label = 'XOM CUI';
  let lx = 83;
  const ly = 89;
  ctx.fillStyle = '#FEF08A';
  for (let i = 0; i < label.length; i++) {
    const ch = label[i];
    const glyph = FONT[ch];
    if (!glyph) continue;
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < glyph[r].length; c++) {
        if (glyph[r][c] === '1') {
          ctx.fillRect(lx + c * 2, ly + r * 2, 2, 2);
        }
      }
    }
    lx += ch === ' ' ? 8 : 12;
  }
  ctx.fillRect(101, ly - 3, 4, 2);
  ctx.fillRect(147, ly - 3, 4, 2);

  // Festive red lanterns
  for (const lxPos of [76, archW - 86]) {
    ctx.fillStyle = '#3A2315';
    ctx.fillRect(lxPos + 4, 104, 2, 5);
    drawOutlineRect(ctx, lxPos, 109, 10, 12, '#EF4444', '#4A1810');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(lxPos + 2, 109, 6, 2);
    ctx.fillRect(lxPos + 2, 118, 6, 2);
    ctx.fillRect(lxPos + 4, 121, 2, 4);
  }

  // Ornate double-tier curved roof + rooftop crest ornament
  drawTileRoof(ctx, 20, 38, archW - 40, 44, '#CC5038');
  drawTileRoof(ctx, 52, 12, archW - 104, 30, '#D45A40');
  // Central sun/pearl ridge finial
  drawOutlineRect(ctx, archW / 2 - 7, 1, 14, 9, '#F59E0B', '#4A241A');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(archW / 2 - 3, 3, 6, 4);

  return {
    leftPillar: buildPillar(true),
    rightPillar: buildPillar(false),
    archRoof: arch,
  };
}

// =========================================================================
// GIANT ANCIENT CAY DA + DETAILED MIEU THO UNDERNEATH + TEA BENCH
// =========================================================================

function buildCayDaSprites(): {
  trunk: HTMLCanvasElement;
  canopy: HTMLCanvasElement;
} {
  // Massive gnarled trunk & mossy roots
  const tw = 200;
  const th = 160;
  const trunk = createCanvas(tw, th);
  const tCtx = trunk.getContext('2d')!;
  tCtx.imageSmoothingEnabled = false;

  tCtx.fillStyle = 'rgba(22, 52, 18, 0.28)';
  tCtx.beginPath();
  tCtx.ellipse(tw / 2, th - 14, 90, 22, 0, 0, Math.PI * 2);
  tCtx.fill();

  // Wide buttress root flares
  drawOutlineRect(tCtx, 42, 112, 116, 30, '#6E472A', '#2B180C');
  drawOutlineRect(tCtx, 20, 124, 34, 18, '#7A5130', '#2B180C');
  drawOutlineRect(tCtx, 142, 122, 34, 20, '#7A5130', '#2B180C');
  drawOutlineRect(tCtx, 82, 128, 36, 16, '#875B38', '#2B180C');

  // Deeply furrowed massive trunk + spreading upper primary boughs
  drawOutlineRect(tCtx, 58, 12, 84, 114, '#7A4F2E', '#2B180C');
  tCtx.fillStyle = '#9E6C44';
  tCtx.fillRect(66, 16, 16, 106);
  tCtx.fillStyle = '#603B1F';
  tCtx.fillRect(88, 18, 8, 102);
  tCtx.fillStyle = '#8F603A';
  tCtx.fillRect(102, 22, 14, 98);
  tCtx.fillStyle = '#56341B';
  tCtx.fillRect(122, 16, 18, 108);

  // Diagonal primary boughs branching outward
  drawOutlineRect(tCtx, 24, 8, 42, 18, '#744A2B', '#2B180C');
  drawOutlineRect(tCtx, 136, 10, 42, 18, '#744A2B', '#2B180C');

  // Red ceremonial cloth sash tied around ancient trunk ("dải lụa đỏ")
  drawOutlineRect(tCtx, 57, 78, 86, 9, '#DC2626', '#450A0A');
  tCtx.fillStyle = '#FACC15';
  tCtx.fillRect(62, 81, 76, 2);
  drawOutlineRect(tCtx, 92, 86, 10, 14, '#B91C1C', '#450A0A');

  // Hanging aerial roots anchoring down into the earth
  for (const rx of [38, 44, 52, 146, 154, 162]) {
    tCtx.fillStyle = '#4E3019';
    tCtx.fillRect(rx, 6, 4, 120);
    tCtx.fillStyle = '#92623D';
    tCtx.fillRect(rx + 1, 6, 2, 118);
  }

  // Mossy stones around roots
  drawOutlineRect(tCtx, 18, 128, 22, 14, '#8C9184', '#33382E');
  tCtx.fillStyle = '#62A847';
  tCtx.fillRect(20, 129, 14, 5);
  drawOutlineRect(tCtx, 158, 130, 18, 12, '#8C9184', '#33382E');
  tCtx.fillStyle = '#62A847';
  tCtx.fillRect(160, 131, 12, 4);

  // Sprawling multi-tiered banyan leaf canopy (376 x 226)
  const cw = 376;
  const ch = 226;
  const can = createCanvas(cw, ch);
  const g = new PixelGrid(cw, ch);

  const outline: RGB = [20, 62, 20];
  const leafDark: RGB = [32, 104, 32];
  const leafMid: RGB = [54, 156, 46];
  const leafBright: RGB = [90, 198, 66];
  const leafSun: RGB = [140, 234, 92];

  const clusters: Array<[number, number, number, number]> = [
    [188, 100, 152, 74],
    [92, 112, 74, 52],
    [284, 112, 74, 52],
    [132, 62, 86, 48],
    [244, 62, 86, 48],
    [188, 42, 92, 40],
    [52, 130, 44, 32],
    [324, 130, 44, 32],
    [114, 140, 52, 30],
    [262, 140, 52, 30],
    [188, 138, 72, 32],
  ];

  for (let i = 0; i < 36; i++) {
    const ang = (i / 36) * Math.PI * 2;
    const cx = 188 + Math.cos(ang) * 144;
    const cy = 98 + Math.sin(ang) * 66;
    clusters.push([cx, cy, 26 + (i % 3) * 5, 19 + (i % 2) * 5]);
  }

  for (const [bx, by, rx, ry] of clusters) {
    g.ellipse(bx, by, rx + 2, ry + 2, outline);
  }
  for (const [bx, by, rx, ry] of clusters) {
    g.ellipse(bx, by, rx, ry, leafDark);
  }
  for (const [bx, by, rx, ry] of clusters) {
    g.ellipse(bx - 1, by - 5, Math.max(4, rx - 5), Math.max(3, ry - 5), leafMid);
  }
  for (const [bx, by, rx, ry] of clusters) {
    if (by < 122) {
      g.ellipse(
        bx - 2,
        by - 9,
        Math.max(3, rx - 13),
        Math.max(3, ry - 11),
        leafBright
      );
    }
  }

  // Rich textured leaf clusters across entire crown
  for (let i = 0; i < 300; i++) {
    const lx = 34 + Math.floor(hash2d(i * 17, 3) * 308);
    const ly = 16 + Math.floor(hash2d(i * 29, 7) * 156);
    const idx = (ly * cw + lx) * 4;
    if (g.data[idx + 3] < 200) continue;
    const shadeFactor = (160 - ly) / 138 + (hash2d(i, 99) - 0.5) * 0.38;
    const r = 8 + (i % 6);
    const col =
      shadeFactor > 0.82
        ? leafSun
        : shadeFactor > 0.52
          ? leafBright
          : shadeFactor > 0.24
            ? leafMid
            : leafDark;
    g.ellipse(lx, ly, r, Math.round(r * 0.7), col);
  }

  for (let i = 0; i < 125; i++) {
    const lx = 44 + Math.floor(hash2d(i * 23, 41) * 288);
    const ly = 14 + Math.floor(hash2d(i * 31, 13) * 100);
    const idx = (ly * cw + lx) * 4;
    if (g.data[idx + 3] > 200) {
      g.ellipse(lx, ly, 4, 3, leafSun);
    }
  }

  // Abundant cascading aerial roots ("rễ đa buông rủ")
  for (const [rx, ry, rh] of [
    [46, 158, 48],
    [60, 162, 54],
    [76, 166, 36],
    [296, 164, 42],
    [312, 160, 52],
    [328, 156, 44],
  ]) {
    g.rect(rx, ry, 4, rh, [58, 36, 20]);
    g.rect(rx + 1, ry, 2, rh - 1, [126, 84, 52]);
  }

  return { trunk, canopy: g.toCanvas() };
}

function buildCayDaMieu(): HTMLCanvasElement {
  // Detailed traditional Vietnamese shrine beneath the banyan tree ("Cái miễu")
  const c = createCanvas(72, 88);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(26, 48, 18, 0.25)';
  ctx.fillRect(6, 76, 60, 8);

  // Mossy stone & brick base pedestal + 2 front stone steps
  drawOutlineRect(ctx, 10, 62, 52, 18, '#B85B43', '#3D1E14');
  drawOutlineRect(ctx, 20, 72, 32, 10, '#C7BFB0', '#3B3026');
  drawOutlineRect(ctx, 16, 77, 40, 7, '#B0A898', '#3B3026');
  ctx.fillStyle = '#62A847';
  ctx.fillRect(12, 66, 7, 5);
  ctx.fillRect(54, 65, 6, 6);

  // Limewashed shrine body + red lacquer pillars
  drawOutlineRect(ctx, 14, 32, 44, 32, '#FAF0D6', '#3A2315');
  drawOutlineRect(ctx, 16, 33, 5, 30, '#B91C1C', '#3A150E');
  drawOutlineRect(ctx, 51, 33, 5, 30, '#B91C1C', '#3A150E');

  // Inner sacred altar niche with bronze incense bowl & glowing incense sticks
  drawOutlineRect(ctx, 24, 37, 24, 24, '#451A12', '#280D07');
  drawOutlineRect(ctx, 27, 41, 18, 16, '#991B1B', '#280D07');
  // Gold offering tablet
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(34, 43, 4, 8);
  // Bronze incense burner ("lư hương") + glowing red incense tips
  drawOutlineRect(ctx, 31, 52, 10, 6, '#D97706', '#451A03');
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(34, 49, 1, 3);
  ctx.fillRect(36, 48, 1, 4);
  ctx.fillRect(38, 49, 1, 3);
  ctx.fillStyle = '#FCA5A5';
  ctx.fillRect(34, 48, 1, 1);
  ctx.fillRect(36, 47, 1, 1);
  ctx.fillRect(38, 48, 1, 1);

  // Little flower vase & fruit plate on front rim
  drawOutlineRect(ctx, 18, 56, 5, 6, '#F43F5E', '#3A150E');
  drawOutlineRect(ctx, 49, 57, 6, 5, '#FACC15', '#3A2315');

  // Double-tier curved tiled shrine roof + crest pearl
  drawTileRoof(ctx, 6, 16, 60, 20, '#C84E37');
  drawTileRoof(ctx, 18, 5, 36, 13, '#D45A40');
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(34, 1, 4, 4);

  return c;
}

function buildBambooBench(): HTMLCanvasElement {
  const c = createCanvas(62, 34);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(30,26,18,0.22)';
  ctx.fillRect(4, 26, 54, 6);
  drawOutlineRect(ctx, 8, 18, 6, 12, '#A4783A', '#3B2810');
  drawOutlineRect(ctx, 48, 18, 6, 12, '#A4783A', '#3B2810');
  drawOutlineRect(ctx, 4, 12, 54, 10, '#D4B064', '#3B2810');
  for (let y = 14; y <= 18; y += 2) {
    ctx.fillStyle = '#B89046';
    ctx.fillRect(6, y, 50, 1);
  }
  drawOutlineRect(ctx, 24, 5, 10, 8, '#D97745', '#3B2810');
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(27, 4, 4, 2);
  drawOutlineRect(ctx, 37, 8, 5, 5, '#FAF5E8', '#3B2810');
  drawOutlineRect(ctx, 44, 8, 5, 5, '#FAF5E8', '#3B2810');
  return c;
}

// =========================================================================
// TALL PERIMETER LUY TRE XANH (170-206px tall, lush feathery bamboo leaves)
// =========================================================================

function drawBambooLeafSpray(
  g: PixelGrid,
  cx: number,
  cy: number,
  variant: number
) {
  const dark: RGB = [26, 82, 30];
  const mid: RGB = variant % 2 === 0 ? [70, 184, 62] : [54, 154, 52];
  const bright: RGB = [134, 230, 94];

  const blades: Array<[number, number]> = [
    [-8, 5],
    [-4, 7],
    [4, 7],
    [8, 5],
  ];
  for (const [dx, dy] of blades) {
    const steps = 8;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = Math.round(cx + dx * t);
      const py = Math.round(cy + dy * t * t);
      const thick = s > 1 && s < 6 ? 2 : 1;
      for (let w = 0; w < thick; w++) {
        g.px(px, py + w - 1, dark);
        g.px(px, py + w + 1, dark);
      }
      g.px(px, py, s < 3 ? bright : mid);
      if (thick > 1) g.px(px, py + 1, mid);
    }
  }
}

function buildBambooClump(width: number, height: number, seed: number): HTMLCanvasElement {
  const g = new PixelGrid(width, height);
  g.ellipse(width / 2, height - 8, width * 0.45, 8, [26, 62, 22], 70);

  const stalkCount = Math.max(6, Math.floor(width / 10));
  const stalkTips: Array<[number, number]> = [];

  for (let i = 0; i < stalkCount; i++) {
    const baseX = Math.round(
      10 +
        (i / Math.max(1, stalkCount - 1)) * (width - 20) +
        (hash2d(i, seed) - 0.5) * 4
    );
    const sh = Math.round(height * (0.72 + hash2d(seed, i * 5) * 0.24));
    const topY = height - 8 - sh;
    const lean = ((i % 3) - 1) * 4;
    const sw = i % 2 === 0 ? 4 : 3;

    for (let sy = topY; sy < height - 8; sy++) {
      const t = 1 - (sy - topY) / sh;
      const sx = Math.round(baseX + lean * t * t);
      g.rect(sx - 1, sy, sw + 2, 1, [28, 76, 32]);
      g.rect(sx, sy, sw, 1, i % 2 === 0 ? [74, 174, 64] : [92, 194, 74]);
      g.px(sx + 1, sy, [146, 230, 108]);
      if ((sy - topY) % 14 === 12) {
        g.rect(sx - 1, sy, sw + 2, 2, [34, 92, 36]);
        g.rect(sx, sy - 1, sw, 1, [180, 240, 138]);
      }
    }
    stalkTips.push([baseX + lean, topY]);
  }

  for (let t = 0; t < stalkCount * 5; t++) {
    const tip = stalkTips[t % stalkTips.length];
    const lx = tip[0] + Math.round((hash2d(t * 7, seed + 11) - 0.5) * 22);
    const ly =
      tip[1] +
      Math.round(hash2d(seed + 13, t * 9) * Math.max(34, height * 0.48));
    drawBambooLeafSpray(g, lx, ly, t + seed);
  }

  return g.toCanvas();
}

// =========================================================================
// GIANT HAYSTACK ("Đống rơm to"), XE DAP THO, XE KEO HANG, WOODEN POLES
// =========================================================================

function buildGiantHaystackAndJar(): HTMLCanvasElement {
  const g = new PixelGrid(96, 94);
  // Ground shadow
  g.ellipse(38, 82, 32, 9, [30, 24, 14], 68);

  // Tall central bamboo anchor pole ("cọc cây rơm")
  g.rect(35, 3, 6, 22, [58, 38, 16]);
  g.rect(36, 4, 4, 20, [168, 126, 62]);

  // Stepped wide golden straw layers (74px wide x 66px tall stack!)
  for (let dy = 0; dy < 64; dy++) {
    const t = dy / 63;
    // Slight mushroom flare near middle, tapered cone top, ruffled bottom
    const flare = t < 0.7 ? Math.pow(t / 0.7, 0.75) * 32 : 32 - (t - 0.7) * 14;
    const hw = Math.round(5 + flare + Math.sin(dy * 0.55) * 1.5);
    const py = 18 + dy;
    g.rect(38 - hw - 1, py, hw * 2 + 2, 1, [94, 62, 20]);
    for (let px = 38 - hw; px <= 38 + hw; px++) {
      const n = hash2d(px, py);
      const col: RGB =
        px < 33
          ? n > 0.35
            ? [248, 214, 108]
            : [232, 186, 70]
          : px > 48
            ? n > 0.4
              ? [194, 140, 42]
              : [172, 120, 32]
            : n > 0.5
              ? [230, 182, 68]
              : [212, 160, 52];
      // Horizontal tier shadow bands every ~14px
      const isTierEdge = dy > 10 && dy % 14 === 0 && (px + dy) % 2 === 0;
      g.px(px, py, isTierEdge ? [146, 98, 26] : col);
    }
  }

  // Loose straw wisps scattered at the foot of the haystack
  for (const [wx, wy] of [
    [10, 82],
    [22, 85],
    [48, 85],
    [58, 81],
  ]) {
    g.rect(wx, wy, 7, 2, [224, 174, 62]);
  }

  // Large clay water jar ("chum nước") beside haystack
  g.ellipse(81, 80, 11, 5, [30, 24, 14], 65);
  g.rect(71, 54, 20, 26, [56, 27, 14]);
  g.rect(72, 55, 18, 24, [154, 84, 52]);
  g.rect(74, 59, 6, 16, [186, 110, 72]);
  g.rect(73, 50, 16, 6, [56, 27, 14]);
  g.rect(74, 51, 14, 4, [124, 64, 36]);

  return g.toCanvas();
}

function buildXeDapTho(withCargo = true): HTMLCanvasElement {
  // Classic Vietnamese Thong Nhat cargo bicycle ("Xe đạp thồ")
  const g = new PixelGrid(74, 52);
  g.ellipse(36, 44, 30, 6, [30, 24, 14], 60);

  const tireDark: RGB = [34, 34, 38];
  const rimMetal: RGB = [203, 213, 225];
  const frameRed: RGB = withCargo ? [22, 101, 52] : [185, 28, 28];
  const frameHi: RGB = withCargo ? [74, 222, 128] : [248, 113, 113];
  const outline: RGB = [24, 24, 27];

  // Rear & Front spoked wheels
  for (const wx of [18, 54]) {
    g.circleOutline(wx, 34, 10, tireDark);
    g.circleOutline(wx, 34, 8, rimMetal);
    g.line(wx - 7, 34, wx + 7, 34, [148, 163, 184]);
    g.line(wx, 27, wx, 41, [148, 163, 184]);
    g.rect(wx - 1, 33, 3, 3, outline);
  }

  // Classic steel diamond frame + fork + chainstay
  g.line(18, 34, 34, 34, frameRed);
  g.line(18, 33, 31, 21, frameRed);
  g.line(34, 34, 30, 19, frameRed);
  g.line(31, 21, 47, 20, frameHi);
  g.line(34, 34, 47, 20, frameRed);
  g.line(47, 14, 54, 34, frameRed); // fork

  // Handlebars + bell + saddle
  g.line(47, 15, 44, 11, rimMetal);
  g.rect(40, 10, 8, 3, tireDark);
  g.rect(26, 16, 9, 4, [92, 52, 28]); // leather saddle

  if (withCargo) {
    // Overflowing twin bamboo cargo baskets ("sọt tre thồ hàng") strapped on rear rack!
    g.rect(6, 16, 22, 15, [64, 40, 18]);
    g.rect(7, 17, 20, 13, [212, 162, 86]);
    for (let gy = 20; gy < 29; gy += 3) {
      g.rect(8, gy, 18, 1, [164, 114, 48]);
    }
    // Produce peeking out of basket
    g.ellipse(14, 15, 6, 4, [74, 186, 68]);
    g.ellipse(21, 15, 5, 4, [234, 179, 8]);
  } else {
    // Simple metal rear carrier rack
    g.rect(12, 22, 16, 2, rimMetal);
  }

  return g.toCanvas();
}

function buildXeKeoHang(loadedRice = true): HTMLCanvasElement {
  // Classic Vietnamese 2-wheeled wooden/iron cargo pull-cart ("Xe kéo hàng")
  const g = new PixelGrid(88, 54);
  g.ellipse(42, 46, 36, 6, [30, 24, 14], 62);

  // Wooden slatted cargo bed
  g.rect(16, 20, 44, 15, [58, 34, 16]);
  g.rect(17, 21, 42, 13, [176, 122, 68]);
  for (let y = 24; y <= 30; y += 3) {
    g.rect(18, y, 40, 1, [126, 78, 38]);
  }
  // Vertical side stakes
  for (const sx of [17, 30, 44, 56]) {
    g.rect(sx, 17, 3, 17, [104, 62, 32]);
  }

  // Long front pull-handles resting down toward the road
  g.line(58, 28, 82, 42, [58, 34, 16]);
  g.line(58, 27, 82, 41, [148, 102, 54]);
  g.line(58, 31, 80, 44, [118, 76, 38]);

  // Cargo piled on cart
  if (loadedRice) {
    // Stacked plump burlap rice sacks ("bao gạo")
    g.rect(20, 10, 18, 11, [74, 54, 30]);
    g.rect(21, 11, 16, 9, [224, 198, 146]);
    g.rect(36, 11, 17, 10, [74, 54, 30]);
    g.rect(37, 12, 15, 8, [212, 184, 132]);
    g.rect(27, 4, 17, 9, [74, 54, 30]);
    g.rect(28, 5, 15, 7, [232, 208, 158]);
  } else {
    // Crates & bamboo basket
    g.rect(21, 10, 16, 11, [54, 36, 18]);
    g.rect(22, 11, 14, 9, [196, 148, 84]);
    g.rect(39, 12, 14, 9, [30, 64, 118]);
    g.rect(40, 13, 12, 7, [56, 189, 248]);
  }

  // Big spoked iron/rubber wheel in front-foreground
  const wx = 38;
  const wy = 36;
  g.circleOutline(wx, wy, 11, [28, 28, 32]);
  g.circleOutline(wx, wy, 10, [46, 46, 52]);
  g.circleOutline(wx, wy, 8, [180, 188, 198]);
  g.line(wx - 7, wy, wx + 7, wy, [148, 163, 184]);
  g.line(wx, wy - 7, wx, wy + 7, [148, 163, 184]);
  g.rect(wx - 2, wy - 2, 5, 5, [58, 34, 16]);

  return g.toCanvas();
}

function buildDryingTraysAndChicks(withChicks: boolean): HTMLCanvasElement {
  // Round bamboo winnowing trays ("nong / nia phơi thóc & ớt") + optional pecking chickens
  const g = new PixelGrid(64, 44);
  g.ellipse(26, 26, 20, 11, [30, 24, 14], 55);
  g.ellipse(26, 24, 19, 10, [118, 78, 34]);
  g.ellipse(26, 24, 17, 8, [224, 184, 108]);
  // Golden paddy or red chillies spread on tray
  g.ellipse(26, 24, 14, 6, withChicks ? [245, 208, 76] : [239, 68, 68]);
  if (!withChicks) {
    // Second smaller tray beside it
    g.ellipse(50, 30, 11, 7, [118, 78, 34]);
    g.ellipse(50, 30, 9, 5, [245, 208, 76]);
  } else {
    // Cute pixel mother hen & 2 yellow chicks pecking!
    g.rect(44, 22, 10, 8, [58, 34, 16]);
    g.rect(45, 23, 8, 6, [250, 240, 220]);
    g.rect(47, 19, 4, 4, [250, 240, 220]);
    g.px(48, 18, [239, 68, 68]); // red comb
    g.px(44, 21, [245, 158, 11]); // beak
    g.rect(50, 33, 4, 3, [250, 204, 21]); // chick 1
    g.rect(56, 30, 4, 3, [250, 204, 21]); // chick 2
  }
  return g.toCanvas();
}

function buildWoodenUtilityPole(lampDir: 1 | -1): HTMLCanvasElement {
  // Rustic Vietnamese wooden utility pole ("cột điện gỗ" with porcelain insulators & streetlamp)
  const g = new PixelGrid(44, 156);
  // Shadow
  g.ellipse(22, 147, 14, 5, [24, 36, 18], 65);

  // Concrete anchor collar at base
  g.rect(16, 134, 12, 14, [68, 72, 76]);
  g.rect(17, 135, 10, 12, [168, 172, 176]);
  g.rect(17, 135, 3, 12, [196, 200, 204]);

  // Tall weathered wooden pole shaft
  g.rect(18, 12, 8, 124, [48, 28, 16]);
  g.rect(19, 13, 6, 122, [118, 76, 44]);
  g.rect(20, 13, 2, 122, [148, 102, 64]);
  // Pole number stencil / black band
  g.rect(19, 104, 6, 6, [248, 250, 252]);
  g.rect(20, 106, 4, 2, [30, 41, 59]);

  // Top wooden crossarm ("xà gỗ") + white ceramic insulators ("sứ trắng")
  g.rect(8, 20, 28, 5, [48, 28, 16]);
  g.rect(9, 21, 26, 3, [146, 98, 58]);
  for (const ix of [11, 21, 31]) {
    g.rect(ix, 16, 3, 5, [241, 245, 249]);
    g.px(ix + 1, 15, [148, 163, 184]);
  }

  // Curved metal streetlamp arm + enamel shade & warm bulb
  const armX = lampDir > 0 ? 25 : 9;
  g.rect(armX, 34, 10, 2, [51, 65, 85]);
  const bulbX = lampDir > 0 ? 33 : 8;
  g.rect(bulbX - 2, 36, 7, 3, [30, 41, 59]);
  g.rect(bulbX, 39, 3, 3, [254, 240, 138]);

  return g.toCanvas();
}

// =========================================================================
// REMAINING BOTANICAL TREES & YARD PROPS
// =========================================================================

function buildBananaAndPapaya(withPapaya: boolean): HTMLCanvasElement {
  const g = new PixelGrid(76, 82);
  g.ellipse(38, 72, 24, 7, [22, 54, 18], 65);

  g.rect(27, 36, 8, 36, [38, 69, 23]);
  g.rect(28, 37, 6, 34, [108, 162, 68]);
  g.rect(38, 42, 7, 30, [38, 69, 23]);
  g.rect(39, 43, 5, 28, [90, 142, 56]);

  const drawArchLeaf = (ox: number, oy: number, dir: number, len: number, lift: number) => {
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const lx = Math.round(ox + dir * s);
      const ly = Math.round(oy - Math.sin(t * Math.PI * 0.78) * lift + t * t * 10);
      const halfH = Math.max(1, Math.round(Math.sin(t * Math.PI) * 5));
      for (let dy = -halfH; dy <= halfH; dy++) {
        const edge = Math.abs(dy) === halfH;
        g.px(
          lx,
          ly + dy,
          edge ? [31, 77, 30] : dy < 0 ? [136, 232, 102] : [88, 198, 68]
        );
      }
      g.px(lx, ly, [168, 242, 126]);
    }
  };

  drawArchLeaf(32, 36, -1, 28, 14);
  drawArchLeaf(38, 36, 1, 28, 14);
  drawArchLeaf(33, 30, -1, 24, 20);
  drawArchLeaf(37, 30, 1, 24, 20);
  drawArchLeaf(35, 28, 1, 14, 24);
  drawArchLeaf(35, 28, -1, 14, 24);

  g.rect(33, 41, 6, 10, [61, 16, 24]);
  g.rect(34, 42, 4, 8, [164, 44, 62]);

  if (withPapaya) {
    // Tall slender papaya stem tucked alongside with yellow-green papaya cluster
    g.rect(54, 22, 6, 50, [68, 104, 46]);
    g.rect(55, 23, 4, 48, [126, 164, 82]);
    g.ellipse(53, 28, 4, 5, [132, 204, 22]);
    g.ellipse(60, 29, 4, 5, [234, 179, 8]);
    drawArchLeaf(56, 22, -1, 18, 12);
    drawArchLeaf(58, 22, 1, 18, 12);
  }
  return g.toCanvas();
}

function buildCoconutOrArecaTree(isCoconut: boolean): HTMLCanvasElement {
  const g = new PixelGrid(92, 124);
  g.ellipse(46, 112, 17, 6, [22, 54, 18], 65);

  let topX = 46;
  const topY = 30;
  for (let y = topY; y < 114; y++) {
    const t = (y - topY) / 84;
    const cx = Math.round(46 + (isCoconut ? Math.sin(t * Math.PI) * 8 : 0));
    if (y === topY) topX = cx;
    const w = isCoconut ? 7 : 5;
    g.rect(cx - Math.floor(w / 2) - 1, y, w + 2, 1, [58, 38, 22]);
    g.rect(
      cx - Math.floor(w / 2),
      y,
      w,
      1,
      y % 6 === 0 ? [124, 92, 62] : [166, 132, 92]
    );
  }

  const drawFrond = (dirX: number, dirY: number, len: number, droop: number) => {
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const fx = Math.round(topX + dirX * s);
      const fy = Math.round(topY + dirY * s * 0.6 + t * t * droop);
      const leafletLen = Math.max(1, Math.round(Math.sin(t * Math.PI) * 6));
      g.px(fx, fy - 1, [30, 74, 28]);
      g.px(fx, fy, [132, 224, 98]);
      for (let d = 1; d <= leafletLen; d++) {
        g.px(fx, fy + d, d === leafletLen ? [28, 72, 26] : [78, 184, 64]);
      }
    }
  };

  drawFrond(-1, -0.35, 36, 19);
  drawFrond(1, -0.35, 36, 19);
  drawFrond(-0.85, -0.8, 30, 15);
  drawFrond(0.85, -0.8, 30, 15);
  drawFrond(-0.45, -1.0, 22, 8);
  drawFrond(0.45, -1.0, 22, 8);

  if (isCoconut) {
    g.ellipse(topX - 4, topY + 5, 4, 4, [76, 114, 40]);
    g.ellipse(topX + 4, topY + 6, 4, 4, [118, 84, 46]);
  }
  return g.toCanvas();
}

function buildBougainvilleaArbor(): HTMLCanvasElement {
  const c = createCanvas(66, 68);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  drawOutlineRect(ctx, 10, 16, 6, 46, '#7C4B2A', '#2E1B0E');
  drawOutlineRect(ctx, 50, 16, 6, 46, '#7C4B2A', '#2E1B0E');
  drawOutlineRect(ctx, 6, 12, 54, 7, '#8E5834', '#2E1B0E');
  drawOutlineRect(ctx, 6, 4, 54, 22, '#43A43B', '#1E4D1B');
  for (let i = 0; i < 16; i++) {
    const fx = 10 + ((i * 11) % 44);
    const fy = 6 + ((i * 7) % 16);
    ctx.fillStyle = i % 2 === 0 ? '#F43F8E' : '#FB71A8';
    ctx.fillRect(fx, fy, 5, 4);
    ctx.fillStyle = '#FBCFE8';
    ctx.fillRect(fx + 1, fy + 1, 2, 2);
  }
  return c;
}

function buildTeaTableSet(plasticStools: boolean): HTMLCanvasElement {
  const c = createCanvas(64, 44);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(30,26,18,0.2)';
  ctx.fillRect(4, 34, 56, 7);
  const stoolCol = plasticStools ? '#2563EB' : '#A46A3C';
  const stoolOut = plasticStools ? '#1E3A8A' : '#38200E';
  drawOutlineRect(ctx, 6, 22, 12, 14, stoolCol, stoolOut);
  drawOutlineRect(ctx, 46, 22, 12, 14, plasticStools ? '#EF4444' : stoolCol, plasticStools ? '#7F1D1D' : stoolOut);
  drawOutlineRect(ctx, 20, 16, 24, 20, '#8A542D', '#38200E');
  ctx.fillStyle = '#B87B49';
  ctx.fillRect(21, 17, 22, 6);
  drawOutlineRect(ctx, 27, 9, 9, 8, '#3B82F6', '#1E3A5F');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(29, 11, 3, 2);
  return c;
}

function buildWaterJarsTrio(count: 2 | 3): HTMLCanvasElement {
  const c = createCanvas(count === 3 ? 64 : 48, 38);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(30,26,18,0.2)';
  ctx.fillRect(2, 30, (count === 3 ? 60 : 44), 6);
  drawOutlineRect(ctx, 4, 12, 17, 22, '#9A5434', '#381B0E');
  drawOutlineRect(ctx, 6, 9, 13, 5, '#7A4024', '#381B0E');
  drawOutlineRect(ctx, 24, 14, 16, 20, '#A85F3D', '#381B0E');
  drawOutlineRect(ctx, 26, 11, 12, 4, '#7A4024', '#381B0E');
  if (count === 3) {
    drawOutlineRect(ctx, 43, 15, 16, 19, '#8E492B', '#381B0E');
    drawOutlineRect(ctx, 45, 12, 12, 4, '#7A4024', '#381B0E');
  }
  return c;
}

// =========================================================================
// BAKED WORLD + OVERHEAD POWER LINES + RIVER ANIMATION
// =========================================================================

export interface BakedXomCuiWorld {
  layerGround: HTMLCanvasElement;
  props: WorldProp[];
}

export function buildXomCuiWorld(): BakedXomCuiWorld {
  const layerGround = buildGroundLayer();
  const props: WorldProp[] = [];

  // 1. Ornate Cong Lang ("XÓM CỦI") at top-center
  const cong = buildCongLangSprites();
  props.push({
    id: 'cong_left',
    x: CONG_LANG_POS.archLeftX - 70,
    y: CONG_LANG_POS.groundY - 154,
    groundY: CONG_LANG_POS.groundY,
    canvas: cong.leftPillar,
  });
  props.push({
    id: 'cong_right',
    x: CONG_LANG_POS.archRightX,
    y: CONG_LANG_POS.groundY - 154,
    groundY: CONG_LANG_POS.groundY,
    canvas: cong.rightPillar,
  });
  props.push({
    id: 'cong_arch',
    x: CONG_LANG_POS.cx - 120,
    y: CONG_LANG_POS.topY,
    groundY: CONG_LANG_POS.groundY + 2,
    canvas: cong.archRoof,
  });

  // 2. Giant Ancient Cay Da + Detailed Mieu Tho + Bamboo Tea Bench
  const banyan = buildCayDaSprites();
  props.push({
    id: 'cay_da_trunk',
    x: CAY_DA_POS.cx - 100,
    y: CAY_DA_POS.trunkGroundY - 146,
    groundY: CAY_DA_POS.trunkGroundY,
    canvas: banyan.trunk,
  });
  props.push({
    id: 'cay_da_canopy',
    x: CAY_DA_POS.cx - 188,
    y: CAY_DA_POS.topY,
    groundY: CAY_DA_POS.trunkGroundY + 3,
    canvas: banyan.canopy,
  });
  props.push({
    id: 'cay_da_mieu',
    x: 1064,
    y: 192,
    groundY: 274,
    canvas: buildCayDaMieu(),
  });
  props.push({
    id: 'cay_da_bench',
    x: 874,
    y: 242,
    groundY: 272,
    canvas: buildBambooBench(),
  });

  // 3. Tall Lush Perimeter Luy Tre Xanh (STRICTLY outer perimeter, zero middle bamboo!)
  const topLeftXs = [54, 150, 246, 342, 438, 534, 630, 726];
  topLeftXs.forEach((bx, idx) => {
    const h = 166 + (idx % 2) * 18;
    props.push({
      id: `bamboo_top_l_${idx}`,
      x: bx,
      y: 178 - h,
      groundY: 176,
      canvas: buildBambooClump(112, h, idx + 1),
    });
  });

  const topRightXs = [1450, 1550, 1650, 1750, 1850, 1950, 2050, 2150, 2250, 2350];
  topRightXs.forEach((bx, idx) => {
    const h = 168 + (idx % 2) * 18;
    props.push({
      id: `bamboo_top_r_${idx}`,
      x: bx,
      y: 178 - h,
      groundY: 176,
      canvas: buildBambooClump(114, h, idx + 31),
    });
  });

  for (let by = 240; by <= 1040; by += 116) {
    props.push({
      id: `bamboo_west_${by}`,
      x: -14,
      y: by - 168,
      groundY: by,
      canvas: buildBambooClump(104, 176, by + 3),
    });
    props.push({
      id: `bamboo_east_${by}`,
      x: XOM_CUI_W - 92,
      y: by - 168,
      groundY: by,
      canvas: buildBambooClump(104, 176, by + 9),
    });
  }

  // 4. 4 Authentic Vietnamese Ground-Level Houses grouped cleanly on Left
  for (const h of XOM_CUI_HOUSES) {
    props.push({
      id: h.id,
      x: h.x,
      y: h.y,
      groundY: h.groundY,
      canvas: buildVietnameseHouseCanvas(h),
    });
  }

  // 5. Unique Decor Per House Yard + Countryside Carts, Cargo Bikes & Giant Haystacks
  const giantHay = buildGiantHaystackAndJar();
  const bikeCargo = buildXeDapTho(true);
  const bikePlain = buildXeDapTho(false);
  const pullCartRice = buildXeKeoHang(true);
  const pullCartCrate = buildXeKeoHang(false);
  const bananaOnly = buildBananaAndPapaya(false);
  const bananaPapaya = buildBananaAndPapaya(true);
  const coconut = buildCoconutOrArecaTree(true);
  const areca = buildCoconutOrArecaTree(false);
  const arbor = buildBougainvilleaArbor();
  const woodenTea = buildTeaTableSet(false);
  const stallTea = buildTeaTableSet(true);
  const jars2 = buildWaterJarsTrio(2);
  const jars3 = buildWaterJarsTrio(3);
  const trayChilli = buildDryingTraysAndChicks(false);
  const trayChicks = buildDryingTraysAndChicks(true);

  props.push(
    // House 1 (NW) decor: Giant haystack + banana + cargo bike + drying chillies/rice tray
    { id: 'nw_hay', x: 452, y: 400, groundY: 486, canvas: giantHay },
    { id: 'nw_banana', x: 112, y: 396, groundY: 472, canvas: bananaOnly },
    { id: 'nw_bike', x: 168, y: 508, groundY: 554, canvas: bikeCargo },
    { id: 'nw_tray', x: 386, y: 514, groundY: 552, canvas: trayChilli },

    // House 2 (NE) decor: Bougainvillea arbor + tall areca + water jars + wooden tea table + loaded pull-cart
    { id: 'ne_arbor', x: 880, y: 412, groundY: 476, canvas: arbor },
    { id: 'ne_areca', x: 906, y: 348, groundY: 468, canvas: areca },
    { id: 'ne_jars', x: 568, y: 434, groundY: 470, canvas: jars2 },
    { id: 'ne_tea', x: 602, y: 510, groundY: 550, canvas: woodenTea },
    { id: 'ne_cart', x: 814, y: 506, groundY: 554, canvas: pullCartRice },

    // House 3 (SW) decor: Giant haystack + papaya & banana + 3 clay jars + parked bike + pecking chicks tray
    { id: 'sw_hay', x: 452, y: 788, groundY: 874, canvas: giantHay },
    { id: 'sw_papaya', x: 112, y: 784, groundY: 862, canvas: bananaPapaya },
    { id: 'sw_jars', x: 172, y: 902, groundY: 938, canvas: jars3 },
    { id: 'sw_bike', x: 398, y: 894, groundY: 940, canvas: bikePlain },
    { id: 'sw_chicks', x: 286, y: 908, groundY: 944, canvas: trayChicks },

    // House 4 (SE - Quan Nuoc) decor: Coconut palm + 2 colorful tea-stall tables + crate pull-cart
    { id: 'se_coconut', x: 880, y: 742, groundY: 858, canvas: coconut },
    { id: 'se_tea1', x: 594, y: 894, groundY: 936, canvas: stallTea },
    { id: 'se_tea2', x: 772, y: 894, groundY: 936, canvas: stallTea },
    { id: 'se_cart', x: 836, y: 916, groundY: 964, canvas: pullCartCrate },

    // Spacious East Countryside props: giant haystack, pull-cart & cargo bike along village lanes
    { id: 'east_hay', x: 1738, y: 452, groundY: 538, canvas: giantHay },
    { id: 'east_cart', x: 1918, y: 622, groundY: 670, canvas: pullCartRice },
    { id: 'east_bike', x: 1622, y: 954, groundY: 1000, canvas: bikeCargo }
  );

  // 6. Rustic Wooden Utility Poles ("cột điện gỗ")
  WOOD_POLE_POSITIONS.forEach((p, idx) => {
    props.push({
      id: `wood_pole_${idx}`,
      x: p.x - 22,
      y: p.y - 148,
      groundY: p.y,
      canvas: buildWoodenUtilityPole(p.lampDir),
    });
  });

  props.sort((a, b) => a.groundY - b.groundY);
  return { layerGround, props };
}

// =========================================================================
// CLEAN ROAD-TO-ROAD OVERHEAD POWER LINES (NO drop lines into houses!)
// =========================================================================

export function drawUtilityPoleWires(ctx: CanvasRenderingContext2D) {
  const poleLinks: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
  ];
  const wireOffsets = [-11, 0, 10];

  ctx.fillStyle = '#1E293B';
  for (const [ia, ib] of poleLinks) {
    const a = WOOD_POLE_POSITIONS[ia];
    const b = WOOD_POLE_POSITIONS[ib];
    if (!a || !b) continue;
    const ay = a.y - 131;
    const by = b.y - 131;

    for (const ox of wireOffsets) {
      const x1 = a.x + ox;
      const x2 = b.x + ox;
      const dist = Math.hypot(x2 - x1, by - ay);
      const steps = Math.max(12, Math.ceil(dist / 3));
      const sag = Math.min(22, dist * 0.045);

      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = Math.round(x1 + (x2 - x1) * t);
        const py = Math.round(ay + (by - ay) * t + Math.sin(t * Math.PI) * sag);
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }
}

// =========================================================================
// DEEP RIVER ANIMATION (Sampans, wooden roofed riverboat, shimmering ripples)
// =========================================================================

function drawPixelSampan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  withCanopy = false
) {
  const bx = Math.round(x);
  const by = Math.round(y);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.fillRect(bx + 8, by + 18, 68, 2);

  ctx.fillStyle = '#3B2010';
  ctx.fillRect(bx + 12, by + 11, 58, 7);
  ctx.fillRect(bx + 6, by + 7, 70, 6);
  ctx.fillRect(bx + 1, by + 4, 80, 4);

  ctx.fillStyle = '#8F5732';
  ctx.fillRect(bx + 13, by + 11, 56, 5);
  ctx.fillRect(bx + 7, by + 7, 68, 5);
  ctx.fillStyle = '#B87848';
  ctx.fillRect(bx + 3, by + 5, 76, 3);

  ctx.fillStyle = '#6B3D20';
  ctx.fillRect(bx + 16, by + 8, 50, 3);
  ctx.fillStyle = '#D99B60';
  ctx.fillRect(bx + 24, by + 6, 7, 6);
  ctx.fillRect(bx + 50, by + 6, 7, 6);

  if (withCanopy) {
    ctx.fillStyle = '#4A3118';
    ctx.fillRect(bx + 26, by - 5, 30, 13);
    ctx.fillStyle = '#C9A25E';
    ctx.fillRect(bx + 27, by - 4, 28, 11);
    ctx.fillStyle = '#E5C382';
    ctx.fillRect(bx + 28, by - 3, 26, 3);
  } else {
    ctx.fillStyle = '#E5B476';
    ctx.fillRect(bx + 28, by + 9, 26, 2);
  }
}

export function drawRiverOverlay(
  ctx: CanvasRenderingContext2D,
  tick: number,
  camX: number,
  viewW: number
) {
  const phase = tick * 0.0025;
  const startX = Math.max(0, Math.floor(camX / 48) * 48);
  const endX = Math.min(XOM_CUI_W, Math.ceil((camX + viewW) / 48) * 48);

  for (let rx = startX; rx < endX; rx += 48) {
    for (let row = 0; row < 7; row++) {
      const ry = RIVER_TOP_Y + 26 + row * 34;
      if (ry >= XOM_CUI_H - 6) continue;
      const offset = Math.round(Math.sin(phase + rx * 0.02 + row * 1.3) * 9);
      const wx = rx + offset + ((row * 19) % 24);
      const wLen = 14 + ((rx + row * 7) % 12);
      ctx.fillStyle =
        row <= 1 ? 'rgba(224, 247, 255, 0.56)' : 'rgba(186, 236, 252, 0.38)';
      ctx.fillRect(wx, ry, wLen, 2);
    }
  }

  // Moored wooden sampan beside main dock
  const boat1Bob = Math.round(Math.sin(tick * 0.0024) * 2);
  drawPixelSampan(ctx, 1346, 1152 + boat1Bob, false);

  // Two boats cruising smoothly across different depth lanes of the wide river
  const boat2X = 240 + ((tick * 0.011) % 720);
  const boat2Bob = Math.round(Math.cos(tick * 0.0022) * 2);
  drawPixelSampan(ctx, boat2X, 1216 + boat2Bob, true);

  const boat3X = 2120 - ((tick * 0.009) % 620);
  const boat3Bob = Math.round(Math.sin(tick * 0.002 + 1.1) * 2);
  drawPixelSampan(ctx, boat3X, 1266 + boat3Bob, false);
}
