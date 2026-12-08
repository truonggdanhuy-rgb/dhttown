import {
  buildBloomingTreeProp,
  buildFlowerGardenBedProp,
  buildGazeboProp,
  buildGorgeousPotShopPavilion,
  buildLotusPondCanvas,
  buildNoticeBoardProp,
  buildOrchardTeaHutProp,
  buildShopSpriteBySpec,
  buildStreetLampProp,
  buildVillageWellProp,
} from './xomCuiTownProps';
import {
  buildClotheslineProp,
  buildDryingMatProp,
  buildFirewoodStackProp,
  buildFishDryingRackProp,
  buildHaystackProp,
  buildHibiscusShrubProp,
  buildRiverMooringProp,
  buildVintageBicycleProp,
  buildWaterJarClusterProp,
} from './xomCuiCountrysideProps';
import {
  CAY_DA_POS,
  CONG_LANG_POS,
  MIEU_POS,
  PIER_WALK_RECT,
  POT_SHOP_STALL,
  RIVER_SHORE_Y,
  RIVER_TOP_Y,
  RoofAntennaType,
  VillageHouseSpec,
  XOM_CUI_H,
  XOM_CUI_HOUSES,
  XOM_CUI_PONDS,
  XOM_CUI_SHOPS,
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

// =========================================================================
// SOFT SUN-FADED LIGHT BRICK COURTYARD ("Nền gạch đỏ nhạt trước nhà")
// =========================================================================

function drawSoftBrickCourtyard(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const w = x2 - x1;
  const h = y2 - y1;
  if (w <= 0 || h <= 0) return;

  const brickA = '#E4B197';
  const brickB = '#DCA58A';
  const brickHi = '#EEC3AC';
  const mortar = '#C79077';
  const curb = '#DDD0BA';
  const curbDark = '#B4A28A';

  ctx.fillStyle = curbDark;
  ctx.fillRect(x1, y1, w, h);
  ctx.fillStyle = curb;
  ctx.fillRect(x1 + 2, y1 + 2, w - 4, h - 4);

  const ix1 = x1 + 4;
  const iy1 = y1 + 4;
  const ix2 = x2 - 4;
  const iy2 = y2 - 4;

  ctx.fillStyle = mortar;
  ctx.fillRect(ix1, iy1, ix2 - ix1, iy2 - iy1);

  const rowH = 9;
  const brickW = 20;
  for (let row = 0, py = iy1; py < iy2; row++, py += rowH) {
    const bh = Math.min(rowH - 2, iy2 - py);
    if (bh <= 1) break;
    const shift = (row % 2) * (brickW >> 1);
    for (let col = -1, px = ix1 - shift; px < ix2; col++, px += brickW) {
      const bx = Math.max(ix1, px + 1);
      const bxEnd = Math.min(ix2, px + brickW - 1);
      const bw = bxEnd - bx;
      if (bw <= 1) continue;
      const hash = Math.abs(row * 13 + col * 7) % 3;
      ctx.fillStyle = hash === 0 ? brickA : hash === 1 ? brickB : brickHi;
      ctx.fillRect(bx, py, bw, bh);
      ctx.fillStyle = brickHi;
      ctx.fillRect(bx, py, bw, 2);
    }
  }
}

// =========================================================================
// WOODEN BOAT DOCK ("Bến đò gỗ")
// =========================================================================

function drawWoodenBoatDock(ctx: CanvasRenderingContext2D) {
  const pr = PIER_WALK_RECT;
  const w = pr.x2 - pr.x1;
  const h = pr.y2 - pr.y1;

  ctx.fillStyle = 'rgba(35, 92, 120, 0.35)';
  ctx.fillRect(pr.x1 - 6, pr.y1 + 26, w + 12, h - 10);

  ctx.fillStyle = '#5D3A21';
  ctx.fillRect(pr.x1, pr.y1, w, h);

  for (let py = pr.y1 + 4; py < pr.y2 - 4; py += 10) {
    ctx.fillStyle = '#B87E4B';
    ctx.fillRect(pr.x1 + 4, py, w - 8, 8);
    ctx.fillStyle = '#D49B65';
    ctx.fillRect(pr.x1 + 4, py, w - 8, 2);
  }

  ctx.fillStyle = '#85532E';
  ctx.fillRect(pr.x1 + 2, pr.y1, 6, h);
  ctx.fillRect(pr.x2 - 8, pr.y1, 6, h);

  for (const [px, py] of [
    [pr.x1, pr.y1 + 10],
    [pr.x2 - 12, pr.y1 + 10],
    [pr.x1, pr.y1 + 66],
    [pr.x2 - 12, pr.y1 + 66],
    [pr.x1, pr.y2 - 14],
    [pr.x2 - 12, pr.y2 - 14],
  ]) {
    ctx.fillStyle = '#4A2B16';
    ctx.fillRect(px, py - 8, 12, 18);
    ctx.fillStyle = '#A8703F';
    ctx.fillRect(px + 2, py - 6, 8, 8);
  }
}

// =========================================================================
// SOOTHING PROCEDURAL COUNTRYSIDE TERRAIN (NO EXTERNAL AI BACKGROUND!)
// =========================================================================

function drawBambooFenceSpan(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number
) {
  if (x2 - x1 < 16) return;
  // Soft shadow & grass tufts along fence base
  ctx.fillStyle = '#537544';
  ctx.fillRect(x1, y - 3, x2 - x1, 5);
  for (let gx = x1 + 6; gx < x2 - 12; gx += 26) {
    ctx.fillStyle = '#4B6B3D';
    ctx.fillRect(gx, y - 6, 8, 4);
    ctx.fillStyle = '#7AA268';
    ctx.fillRect(gx + 2, y - 7, 4, 3);
  }

  ctx.fillStyle = '#4A3018';
  ctx.fillRect(x1, y - 17, x2 - x1, 4);
  ctx.fillRect(x1, y - 8, x2 - x1, 4);
  ctx.fillStyle = '#AD8B50';
  ctx.fillRect(x1, y - 16, x2 - x1, 2);
  ctx.fillRect(x1, y - 7, x2 - x1, 2);

  for (let px = x1; px <= x2 - 6; px += 20) {
    ctx.fillStyle = '#4A3018';
    ctx.fillRect(px, y - 25, 6, 27);
    ctx.fillStyle = '#BF9C5C';
    ctx.fillRect(px + 1, y - 24, 4, 25);
    ctx.fillStyle = '#D9BA7C';
    ctx.fillRect(px + 1, y - 24, 1, 25);
    // Tiny climbing vine & wildflower dots on select fence posts
    if ((px / 20) % 3 === 1) {
      ctx.fillStyle = '#4C7A3F';
      ctx.fillRect(px + 5, y - 19, 8, 8);
      ctx.fillStyle = '#E08E9C';
      ctx.fillRect(px + 7, y - 18, 3, 3);
    }
  }
}

function paintProceduralTerrainSlice(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  sliceW: number
) {
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(-offsetX, 0);

  // 1. Soft morning countryside sky (warm pale cerulean, gentle on eyes)
  ctx.fillStyle = '#C9E1EC';
  ctx.fillRect(0, 0, XOM_CUI_W, 88);
  ctx.fillStyle = '#D6E9F2';
  ctx.fillRect(0, 88, XOM_CUI_W, 60);
  ctx.fillStyle = '#E2F0F6';
  ctx.fillRect(0, 148, XOM_CUI_W, 44);

  // Fluffy soft pixel clouds spaced calmly across sky
  for (let cx = 140; cx < XOM_CUI_W; cx += 420) {
    const cy = 44 + ((cx * 7) % 34);
    ctx.fillStyle = '#F5FAFC';
    ctx.fillRect(cx - 48, cy, 96, 16);
    ctx.fillRect(cx - 32, cy - 12, 64, 14);
    ctx.fillRect(cx - 14, cy - 20, 28, 10);
    ctx.fillStyle = '#DFECF2';
    ctx.fillRect(cx - 46, cy + 12, 92, 4);
  }

  // 2. Distant misty mountain & muted bamboo horizon ("Lũy tre làng dịu mắt")
  for (let mx = 0; mx < XOM_CUI_W; mx += 260) {
    const mh = 34 + ((mx * 13) % 28);
    ctx.fillStyle = '#A8C4B4';
    ctx.fillRect(mx, 174 - mh, 260, mh + 30);
    ctx.fillStyle = '#8BAF95';
    ctx.fillRect(mx + 24, 184 - Math.round(mh * 0.7), 210, mh + 20);
  }

  // Layered muted sage-olive bamboo groves across top horizon (y = 160..285)
  for (let bx = 0; bx < XOM_CUI_W; bx += 42) {
    const bump = ((bx * 17) % 26) - 8;
    const shade = (bx / 42) % 3;
    ctx.fillStyle = '#4C7650';
    ctx.fillRect(bx - 10, 176 + bump, 52, 96);
    ctx.fillStyle = shade === 0 ? '#5D8A5E' : shade === 1 ? '#669464' : '#558156';
    ctx.fillRect(bx - 6, 182 + bump, 44, 84);
    ctx.fillStyle = '#79A572';
    ctx.fillRect(bx + 2, 186 + bump, 26, 26);
  }

  // 3. Soft sunlit terraced paddy fields behind the 5 houses (y = 250..380)
  ctx.fillStyle = '#92AB65';
  ctx.fillRect(0, 252, XOM_CUI_W, 118);

  // Subtle horizontal rice crop stripes, water sheen & earthen paddy dikes
  for (let py = 262; py < 366; py += 16) {
    ctx.fillStyle = py % 32 === 6 ? '#859E59' : '#9EB66F';
    ctx.fillRect(0, py, XOM_CUI_W, 8);
    ctx.fillStyle = 'rgba(176, 206, 188, 0.22)';
    ctx.fillRect(0, py + 8, XOM_CUI_W, 2);
  }
  for (let dx = 180; dx < XOM_CUI_W; dx += 480) {
    ctx.fillStyle = '#AC9566';
    ctx.fillRect(dx, 252, 12, 116);
    ctx.fillStyle = '#BFB07F';
    ctx.fillRect(dx + 2, 252, 6, 116);
  }
  ctx.fillStyle = '#A68F61';
  ctx.fillRect(0, 252, XOM_CUI_W, 6);
  ctx.fillRect(0, 314, XOM_CUI_W, 5);

  // Little countryside scarecrows ("bù nhìn") & white herons ("cò trắng") out in the rice paddies
  for (const sx of [640, 1900, 3480]) {
    ctx.fillStyle = '#6E4B23';
    ctx.fillRect(sx, 272, 3, 28);
    ctx.fillRect(sx - 9, 280, 21, 2);
    ctx.fillStyle = '#B85C4E';
    ctx.fillRect(sx - 4, 278, 11, 10);
    ctx.fillStyle = '#E6CC80';
    ctx.fillRect(sx - 5, 270, 13, 4);
    ctx.fillRect(sx - 2, 267, 7, 3);
  }
  for (const [hx, hy] of [
    [420, 294],
    [1260, 278],
    [2920, 290],
    [3920, 282],
  ]) {
    ctx.fillStyle = '#F5F7F0';
    ctx.fillRect(hx, hy, 7, 4);
    ctx.fillRect(hx + 5, hy - 4, 3, 4);
    ctx.fillStyle = '#D99B48';
    ctx.fillRect(hx + 8, hy - 3, 4, 2);
    ctx.fillStyle = '#524B3E';
    ctx.fillRect(hx + 3, hy + 4, 1, 5);
  }

  // 4. Main village soothing muted olive-sage meadow (low-glare, eye-friendly)
  ctx.fillStyle = '#6D945D';
  ctx.fillRect(0, 368, XOM_CUI_W, RIVER_SHORE_Y - 368);

  // Rich organic pixel turf texture (rounded dithered clover patches, grass tufts & meadow blooms)
  for (let gy = 376; gy < RIVER_SHORE_Y - 16; gy += 28) {
    for (let gx = 24; gx < XOM_CUI_W - 24; gx += 42) {
      const h = ((gx * 23 + gy * 37) >> 4) % 12;
      if (h === 0 || h === 4 || h === 8) {
        ctx.fillStyle = '#638954';
        ctx.fillRect(gx + 2, gy + 2, 22, 10);
        ctx.fillRect(gx + 6, gy, 14, 14);
      } else if (h === 2 || h === 7) {
        ctx.fillStyle = '#769E65';
        ctx.fillRect(gx + 6, gy + 4, 18, 8);
        ctx.fillRect(gx + 10, gy + 2, 10, 12);
      } else if (h === 5 || h === 10) {
        // Fine grass blade tuft
        ctx.fillStyle = '#527645';
        ctx.fillRect(gx + 11, gy + 9, 2, 4);
        ctx.fillRect(gx + 15, gy + 8, 2, 5);
        ctx.fillRect(gx + 19, gy + 10, 2, 3);
        ctx.fillStyle = '#84AC72';
        ctx.fillRect(gx + 13, gy + 8, 2, 4);
      } else if (h === 9) {
        // Subtle warm wildflower / white clover dot
        ctx.fillStyle = '#557A47';
        ctx.fillRect(gx + 12, gy + 10, 8, 3);
        ctx.fillStyle = (gx + gy) % 3 === 0 ? '#EAD286' : '#EDEAD6';
        ctx.fillRect(gx + 14, gy + 8, 3, 2);
      }
    }
  }

  // 5. Shady bamboo grove floor inside Cổng Làng archway (walkable up to y=340)
  ctx.fillStyle = '#5B824D';
  ctx.fillRect(CONG_LANG_POS.archLeftX - 18, 228, 212, 224);
  ctx.fillStyle = '#4B703E';
  ctx.fillRect(CONG_LANG_POS.archLeftX - 14, 240, 24, 198);
  ctx.fillRect(CONG_LANG_POS.archRightX - 10, 240, 24, 198);

  // 6. Low-Frequency Organic Scattered Stone Paths ("Đường rải đá thưa tự nhiên, không vuông, không chồng đá")
  const drawSparseStonePath = (
    rx1: number,
    ry1: number,
    rx2: number,
    ry2: number,
    axis: 'h' | 'v'
  ) => {
    const rw = rx2 - rx1;
    const rh = ry2 - ry1;
    // Calm compacted mossy-earth base (soft, low-glare)
    ctx.fillStyle = '#829964';
    ctx.fillRect(rx1 - 2, ry1 - 2, rw + 4, rh + 4);
    ctx.fillStyle = '#96916A';
    ctx.fillRect(rx1 + 2, ry1 + 2, Math.max(2, rw - 4), Math.max(2, rh - 4));
    ctx.fillStyle = '#A29B73';
    ctx.fillRect(rx1 + 6, ry1 + 6, Math.max(2, rw - 12), Math.max(2, rh - 12));

    // Gentle grass tufts along road verge
    for (let gx = rx1 + 12; gx < rx2 - 14; gx += 42) {
      const n = (gx * 13) % 4;
      ctx.fillStyle = '#6D945D';
      ctx.fillRect(gx, ry1 - 2, 6 + n, 3);
      ctx.fillRect(gx + 14, ry2 - 1, 6 + n, 3);
    }

    // Large grid cells + low occupancy (~23%) so stones are truly sparse & restful on eyes
    const cellW = axis === 'h' ? 44 : 32;
    const cellH = axis === 'h' ? 28 : 38;
    const cols = Math.max(1, Math.floor((rw - 8) / cellW));
    const rows = Math.max(1, Math.floor((rh - 8) / cellH));
    const startX = rx1 + Math.round((rw - cols * cellW) / 2);
    const startY = ry1 + Math.round((rh - rows * cellH) / 2);

    const stoneBodies = ['#BDB69F', '#B3AC96', '#C4BDA7', '#ACA590', '#B9B19A'];
    const stoneHighs = ['#CEC8B2', '#C5BFA9', '#D4CEB8', '#BEB8A3', '#CAC3AC'];
    const stoneShades = ['#99927C', '#908A75', '#A19A84', '#89836F', '#968F79'];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = startX + c * cellW;
        const cy = startY + r * cellH;
        const hash = Math.abs((cx * 73 + cy * 139 + r * 31 + c * 17) | 0);
        // Low frequency: only ~23% of large cells receive a stone
        if (!(hash % 13 === 1 || hash % 13 === 6 || hash % 13 === 10)) continue;

        const rot = (hash >> 2) % 3;
        const sw =
          rot === 0 ? 12 + (hash % 5) : rot === 1 ? 11 + (hash % 4) : 9 + (hash % 4);
        const sh =
          rot === 0 ? 7 + ((hash >> 3) % 3) : rot === 1 ? 8 + ((hash >> 3) % 3) : 7 + ((hash >> 3) % 2);

        const maxOffX = Math.max(1, cellW - sw - 6);
        const maxOffY = Math.max(1, cellH - sh - 6);
        const sx = cx + 3 + ((hash >> 5) % maxOffX);
        const sy = cy + 3 + ((hash >> 7) % maxOffY);
        const pal = hash % stoneBodies.length;
        const asymDir = ((hash >> 9) % 3) - 1; // -1, 0, +1 for natural irregular contour

        // Compute smooth rounded/organic row spans strictly inside [sx..sx+sw, sy..sy+sh]
        const rowBounds: Array<{ x: number; w: number }> = [];
        for (let dy = 0; dy < sh; dy++) {
          const ny = ((dy + 0.5) / sh) * 2 - 1;
          const curve = Math.sqrt(Math.max(0.08, 1 - ny * ny));
          const rowW = Math.max(4, Math.round(sw * curve));
          const skew = Math.round(ny * asymDir);
          const rawX = sx + Math.round((sw - rowW) / 2) + skew;
          const rowX = Math.max(sx, Math.min(sx + sw - rowW, rawX));
          rowBounds.push({ x: rowX, w: rowW });
        }

        // Soft earthy pebble rim
        ctx.fillStyle = '#7A745B';
        for (let dy = 0; dy < sh; dy++) {
          ctx.fillRect(rowBounds[dy].x, sy + dy, rowBounds[dy].w, 1);
        }

        // Inner organic stone face, bottom shade & gentle top highlight
        for (let dy = 1; dy < sh - 1; dy++) {
          const { x: rx, w: rwInner } = rowBounds[dy];
          if (rwInner <= 2) continue;
          const innerX = rx + 1;
          const innerW = rwInner - 2;
          if (dy === sh - 2) {
            ctx.fillStyle = stoneShades[pal];
            ctx.fillRect(innerX, sy + dy, innerW, 1);
          } else {
            ctx.fillStyle = stoneBodies[pal];
            ctx.fillRect(innerX, sy + dy, innerW, 1);
            if (dy === 1 && innerW >= 3) {
              ctx.fillStyle = stoneHighs[pal];
              ctx.fillRect(innerX + 1, sy + dy, Math.max(2, innerW - 3), 1);
            }
          }
        }
      }
    }
  };

  // Main East-West village stone road (sits cleanly below house yards y=468..528)
  drawSparseStonePath(74, 468, XOM_CUI_W - 74, 528, 'h');

  // Mid-Town East-West Shopping Boulevard
  drawSparseStonePath(74, 768, XOM_CUI_W - 74, 836, 'h');

  // North-South stone avenue passing through Cổng Làng archway down to Bến Đò
  drawSparseStonePath(
    CONG_LANG_POS.archLeftX + 18,
    336,
    CONG_LANG_POS.archRightX - 18,
    RIVER_SHORE_Y + 4,
    'v'
  );

  // Logical North-South neighborhood connector lanes (y = 524..1098)
  for (const [lx1, lx2] of [
    [396, 466],
    [1002, 1068],
    [1440, 1520],
    [2676, 2746],
    [3166, 3236],
    [3642, 3716],
  ]) {
    drawSparseStonePath(lx1, 524, lx2, 1098, 'v');
  }

  // Riverside promenade path along south grass edge
  drawSparseStonePath(120, 1094, XOM_CUI_W - 120, 1140, 'h');

  // Cozy sparse stepping stones connecting Chòi Nghỉ Mát (gazebos) to nearby paths
  drawSparseStonePath(1272, 956, 1442, 996, 'h');
  drawSparseStonePath(3234, 956, 3294, 996, 'h');

  // 7. Bamboo fences with lush vine/stone bases connecting homesteads
  drawBambooFenceSpan(ctx, 646, 704, 434);
  drawBambooFenceSpan(ctx, 1102, 1344, 434);
  drawBambooFenceSpan(ctx, 2860, 3076, 434);
  drawBambooFenceSpan(ctx, 3424, 3720, 434);

  // Soft stone flagstone apron in front of Cây Đa, Cái Miễu & Giếng Làng
  ctx.fillStyle = '#8E9988';
  ctx.fillRect(CAY_DA_POS.cx - 88, 442, 176, 26);
  ctx.fillStyle = '#A8B2A1';
  ctx.fillRect(MIEU_POS.cx - 64, 442, 128, 26);
  ctx.fillStyle = '#9EA898';
  ctx.fillRect(1640, 650, 180, 118);

  // Generous front & side brick courtyards ("Sân gạch tàu trước nhà & cạnh nhà") for ALL 5 village houses!
  for (const h of XOM_CUI_HOUSES) {
    drawSoftBrickCourtyard(
      ctx,
      h.yardRect.x1,
      h.yardRect.y1,
      h.yardRect.x2,
      h.yardRect.y2
    );
  }
  // Side-yard extensions where firewood, haystacks, clotheslines & fish racks sit right beside houses!
  drawSoftBrickCourtyard(ctx, 154, 418, 246, 466); // Nhà 1 side yard (củi)
  drawSoftBrickCourtyard(ctx, 578, 418, 656, 466); // Nhà 1 right side yard (cây rơm)
  drawSoftBrickCourtyard(ctx, 1182, 418, 1312, 466); // Nhà 2 right side yard (sào phơi đồ)
  drawSoftBrickCourtyard(ctx, 2248, 418, 2378, 466); // Nhà 3 left yard (lu nước & dâm bụt)
  drawSoftBrickCourtyard(ctx, 2956, 418, 3082, 466); // Nhà 4 left side yard (sào phơi đồ)
  drawSoftBrickCourtyard(ctx, 3538, 418, 3650, 466); // Nhà 4 right yard (cây rơm)
  drawSoftBrickCourtyard(ctx, 4142, 418, 4270, 466); // Nhà 5 side drying yard (giá treo cá)

  // Brick/timber dockside drying apron for Bến Đò & Quầy Cần Câu
  drawSoftBrickCourtyard(ctx, 2238, 1044, 2366, 1094);
  drawSoftBrickCourtyard(ctx, 4010, 1028, 4142, 1084);

  // Brick market plazas in front of Tiệm Chậu & All 6 New Town Shops
  drawSoftBrickCourtyard(ctx, 112, 678, 368, 768);
  for (const shop of XOM_CUI_SHOPS) {
    drawSoftBrickCourtyard(
      ctx,
      shop.apronRect.x1,
      shop.apronRect.y1,
      shop.apronRect.x2,
      shop.apronRect.y2
    );
  }

  // Cute chalk hopscotch grid ("Nhảy lò cò") in front of Tiệm Đồ Chơi (soft pastel countryside tones)
  const hx = 1218;
  const hy = 708;
  const hopCols = ['#DCA0A0', '#DECC82', '#97B8CC', '#96BF92', '#CE9FB6'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = '#EDE6D6';
    ctx.fillRect(hx + i * 16, hy, 15, 16);
    ctx.fillStyle = hopCols[i];
    ctx.fillRect(hx + i * 16 + 2, hy + 2, 11, 12);
  }

  // Twin Organic Curved Countryside Lotus Ponds ("Ao Sen Tây & Đông")
  for (const pond of XOM_CUI_PONDS) {
    const pw = pond.x2 - pond.x1;
    const ph = pond.y2 - pond.y1;
    const pondSprite = buildLotusPondCanvas(pw, ph);
    ctx.drawImage(pondSprite, pond.x1, pond.y1);
  }

  // 8. Organic riverbank earthen slope, reeds & calm jade-blue countryside river
  ctx.fillStyle = '#8F8A5C';
  ctx.fillRect(0, RIVER_SHORE_Y - 2, XOM_CUI_W, 8);
  ctx.fillStyle = '#BEA97A';
  ctx.fillRect(0, RIVER_SHORE_Y + 4, XOM_CUI_W, RIVER_TOP_Y - RIVER_SHORE_Y - 4);
  for (let sx = 18; sx < XOM_CUI_W - 20; sx += 44) {
    const wave = (sx * 5) % 4;
    ctx.fillStyle = '#6D945D';
    ctx.fillRect(sx, RIVER_SHORE_Y - 3, 18, 4 + wave);
    ctx.fillStyle = '#87926A';
    ctx.fillRect(sx + 20, RIVER_SHORE_Y + 2, 10, 4);
  }

  // Calm layered river water (soft soothing jade-teal)
  ctx.fillStyle = '#5CA0B5';
  ctx.fillRect(0, RIVER_TOP_Y, XOM_CUI_W, XOM_CUI_H - RIVER_TOP_Y);
  ctx.fillStyle = '#5293A8';
  ctx.fillRect(0, RIVER_TOP_Y + 64, XOM_CUI_W, XOM_CUI_H - RIVER_TOP_Y - 64);
  ctx.fillStyle = '#48869B';
  ctx.fillRect(0, RIVER_TOP_Y + 150, XOM_CUI_W, XOM_CUI_H - RIVER_TOP_Y - 150);

  // Soft riverbank shoreline foam edge
  ctx.fillStyle = 'rgba(218, 240, 247, 0.45)';
  ctx.fillRect(0, RIVER_TOP_Y, XOM_CUI_W, 4);

  // Clean wooden boat dock extending into the river below Cổng Làng
  drawWoodenBoatDock(ctx);

  ctx.restore();
  void sliceW;
}

const TILE_W = Math.ceil(XOM_CUI_W / 2); // 2167px (< 4096px GPU texture limit)

function buildGroundTiles(): HTMLCanvasElement[] {
  const tileLeft = createCanvas(TILE_W, XOM_CUI_H);
  const tileRight = createCanvas(XOM_CUI_W - TILE_W, XOM_CUI_H);

  paintProceduralTerrainSlice(tileLeft.getContext('2d')!, 0, tileLeft.width);
  paintProceduralTerrainSlice(
    tileRight.getContext('2d')!,
    TILE_W,
    tileRight.width
  );

  return [tileLeft, tileRight];
}

// =========================================================================
// ROOFTOP TV ANTENNA ("Ăng-ten xương cá") & SATELLITE DISH ("Chảo vệ tinh")
// =========================================================================

export function buildRoofAntennaSprite(
  type: RoofAntennaType,
  scale = 1
): HTMLCanvasElement {
  const w = Math.round(76 * scale);
  const h = Math.round(68 * scale);
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.scale(scale, scale);

  const ax = 38;
  const isRight = type === 'yagi_right' || type === 'dish_right';

  if (type === 'yagi_left' || type === 'yagi_right') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ax - 2, 10, 5, 56);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(ax - 1, 11, 3, 54);
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(ax - 1, 11, 1, 54);

    ctx.fillStyle = '#334155';
    ctx.fillRect(ax - 6, 61, 13, 5);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(ax - 5, 62, 11, 3);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ax - 28, 16, 56, 5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(ax - 27, 17, 54, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(ax - 27, 17, 54, 1);

    const elements: Array<[number, number]> = isRight
      ? [
          [ax - 22, 26],
          [ax - 14, 22],
          [ax - 5, 19],
          [ax + 4, 17],
          [ax + 13, 14],
          [ax + 21, 11],
        ]
      : [
          [ax - 21, 11],
          [ax - 13, 14],
          [ax - 4, 17],
          [ax + 5, 19],
          [ax + 14, 22],
          [ax + 22, 26],
        ];

    for (const [ex, eh] of elements) {
      const top = Math.round(18 - eh / 2);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(ex - 1, top, 4, eh);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(ex, top + 1, 2, eh - 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ex, top + 1, 1, eh - 2);
    }

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ax - 4, 14, 9, 9);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(ax - 3, 15, 7, 7);
  } else {
    const dir = isRight ? -1 : 1;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ax - 2, 34, 6, 32);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(ax - 1, 35, 4, 30);
    ctx.fillStyle = '#334155';
    ctx.fillRect(ax - 7, 61, 15, 5);

    const cx = ax + dir * 2;
    const cy = 24;
    const tilt = isRight ? 0.35 : -0.35;

    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 16, tilt, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 20, 14, tilt, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.ellipse(cx + dir * 2, cy + 2, 15, 10, tilt, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(cx - dir * 5, cy - 4, 8, 5, tilt, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.fillRect(dir > 0 ? cx : cx - 18, cy + 2, 18, 3);
    ctx.fillRect(cx + dir * 5, cy - 4, 3, 9);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(cx + dir * 16 - 2, cy, 6, 6);
    ctx.fillStyle = '#FCA5A5';
    ctx.fillRect(cx + dir * 16 - 1, cy + 1, 2, 2);
  }

  return c;
}

function drawRoofAntenna(
  ctx: CanvasRenderingContext2D,
  w: number,
  type: RoofAntennaType
) {
  const sprite = buildRoofAntennaSprite(type, 0.9);
  const isRight = type === 'yagi_right' || type === 'dish_right';
  const ax = isRight ? w - 82 : 14;
  ctx.drawImage(sprite, ax, 0);
}

// =========================================================================
// CLEAN VIETNAMESE VILLAGE HOUSE RENDERER (5 Homes Across Back Row)
// =========================================================================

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

export function buildVietnameseHouseCanvas(spec: VillageHouseSpec): HTMLCanvasElement {
  const c = createCanvas(spec.w, spec.h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const roofTopY = 44;
  const wallY = 104;
  const wallH = spec.h - wallY - 8;
  const wallX = 16;
  const wallW = spec.w - 32;

  ctx.fillStyle = 'rgba(40, 26, 16, 0.22)';
  ctx.fillRect(wallX - 6, spec.h - 10, wallW + 12, 8);

  // Softened light-terracotta plinth
  ctx.fillStyle = '#6E4735';
  ctx.fillRect(wallX - 3, spec.h - 18, wallW + 6, 14);
  ctx.fillStyle = '#D8967B';
  ctx.fillRect(wallX - 2, spec.h - 17, wallW + 4, 12);
  ctx.fillStyle = '#E8B29A';
  ctx.fillRect(wallX - 2, spec.h - 17, wallW + 4, 2);

  drawOutlineRect(ctx, wallX, wallY, wallW, wallH - 8, spec.wallHex, '#4A2B1D');
  ctx.fillStyle = 'rgba(74, 43, 29, 0.16)';
  ctx.fillRect(wallX + 1, wallY + 1, wallW - 2, 7);

  // Veranda wooden columns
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
    ctx.fillStyle = '#B8B2A8';
    ctx.fillRect(cx - 1, spec.h - 21, 9, 5);
  }

  // Central wooden slat doors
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
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(doorX + 24, doorY + 30, 2, 4);
  ctx.fillRect(doorX + 28, doorY + 30, 2, 4);

  // Soft two-step brick threshold
  const stepW = 66;
  const stepX = Math.round(spec.w / 2 - stepW / 2);
  drawOutlineRect(ctx, stepX, spec.h - 12, stepW, 8, '#DDA086', '#6E4735');
  drawOutlineRect(ctx, stepX - 4, spec.h - 7, stepW + 8, 6, '#E8B29A', '#6E4735');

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

  // Distinct style accents + countryside porch life on each of the 5 village homes
  // Rolled bamboo sun-blinds ("mành tre") under eaves
  for (const wx of winSpots) {
    ctx.fillStyle = '#B89452';
    ctx.fillRect(wx + 2, wallY + 4, 28, 7);
    ctx.fillStyle = '#8F6D32';
    ctx.fillRect(wx + 2, wallY + 7, 28, 1);
    ctx.fillRect(wx + 2, wallY + 10, 28, 1);
  }

  // Dried golden corn & garlic braids hanging along veranda eaves ("bắp ngô phơi hiên")
  if (spec.style === 'bac_3gian') {
    for (const gx of [wallX + 12, wallX + 18, wallX + wallW - 20]) {
      ctx.fillStyle = '#6E4B23';
      ctx.fillRect(gx, wallY + 6, 2, 4);
      ctx.fillStyle = '#E0B44A';
      ctx.fillRect(gx - 1, wallY + 10, 4, 9);
      ctx.fillStyle = '#F2D27A';
      ctx.fillRect(gx, wallY + 11, 2, 7);
    }
    // Woven bamboo broom ("chổi rơm") leaning against veranda post
    ctx.fillStyle = '#5E3E1C';
    ctx.fillRect(wallX + wallW - 18, spec.h - 46, 2, 18);
    ctx.fillStyle = '#DFBA62';
    ctx.fillRect(wallX + wallW - 20, spec.h - 28, 6, 10);
  } else if (spec.style === 'vuon_trellis') {
    // Flowering green trellis along right porch pillar & flower pot + watering pot on left
    ctx.fillStyle = '#4B7D3E';
    ctx.fillRect(wallX + wallW - 22, wallY + 10, 12, wallH - 28);
    ctx.fillStyle = '#6DB056';
    ctx.fillRect(wallX + wallW - 20, wallY + 12, 8, wallH - 34);
    ctx.fillStyle = '#F29BB2';
    ctx.fillRect(wallX + wallW - 18, wallY + 18, 4, 4);
    ctx.fillRect(wallX + wallW - 14, wallY + 34, 4, 4);
    ctx.fillStyle = '#F2D45A';
    ctx.fillRect(wallX + wallW - 18, wallY + 46, 4, 4);
    drawOutlineRect(ctx, wallX + wallW - 24, spec.h - 32, 16, 14, '#C65D3B', '#4A2416');
    drawOutlineRect(ctx, wallX + 14, spec.h - 30, 14, 12, '#B9643C', '#4A2416');
    ctx.fillStyle = '#5E9E4C';
    ctx.fillRect(wallX + 16, spec.h - 37, 10, 7);
  } else if (spec.style === 'nam_hien') {
    // Twin marigold pots flanking steps + hanging songbird bamboo cage
    for (const px of [stepX - 24, stepX + stepW + 8]) {
      drawOutlineRect(ctx, px, spec.h - 28, 16, 12, '#C8663E', '#4A2416');
      ctx.fillStyle = '#4A933A';
      ctx.fillRect(px + 2, spec.h - 36, 12, 8);
      ctx.fillStyle = '#F0C94A';
      ctx.fillRect(px + 3, spec.h - 38, 4, 4);
      ctx.fillRect(px + 9, spec.h - 37, 4, 4);
    }
    ctx.fillStyle = '#5E3E1C';
    ctx.fillRect(wallX + 68, wallY + 6, 2, 5);
    drawOutlineRect(ctx, wallX + 62, wallY + 11, 14, 16, '#CFA35E', '#523416');
    ctx.fillStyle = '#F4EFE2';
    ctx.fillRect(wallX + 65, wallY + 14, 8, 10);
  } else if (spec.style === 'quan_nuoc') {
    // Tea shop signboard, colorful glass drink jars, wooden table + low stools & nón lá
    drawOutlineRect(ctx, doorX + 6, wallY + 4, 42, 11, '#A62B22', '#3A1810');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(doorX + 11, wallY + 8, 32, 3);
    drawOutlineRect(ctx, wallX + 14, spec.h - 30, 32, 12, '#8A542D', '#38200E');
    drawOutlineRect(ctx, wallX + 17, spec.h - 37, 8, 8, '#38BDF8', '#1E3A5F');
    drawOutlineRect(ctx, wallX + 27, spec.h - 37, 8, 8, '#F472B6', '#4A1530');
    drawOutlineRect(ctx, wallX + 37, spec.h - 36, 7, 7, '#FACC15', '#4A3808');
    // Low rustic wooden stool + conical straw hat ("nón lá") on right porch
    drawOutlineRect(ctx, wallX + wallW - 34, spec.h - 26, 16, 9, '#9C623B', '#3B2010');
    ctx.fillStyle = '#E0C882';
    ctx.fillRect(wallX + wallW - 32, spec.h - 30, 12, 4);
    ctx.fillRect(wallX + wallW - 29, spec.h - 33, 6, 3);
  }

  // Rooftop antenna / satellite dish
  drawRoofAntenna(ctx, spec.w, spec.antenna);

  // Main Terracotta Roof with subtle countryside weathering moss flecks
  drawTileRoof(ctx, 4, roofTopY, spec.w - 8, 66, spec.roofHex);
  ctx.fillStyle = 'rgba(92, 134, 72, 0.55)';
  ctx.fillRect(48, roofTopY + 34, 8, 3);
  ctx.fillRect(spec.w - 72, roofTopY + 26, 10, 3);

  return c;
}

// =========================================================================
// CỔNG LÀNG "XÓM CỦI" (Depth-split: Pillars at groundY=444, Roof & Signboard at 454)
// =========================================================================

function buildCongLangPillar(side: 'left' | 'right'): HTMLCanvasElement {
  const w = 114;
  const h = 236;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft shadow on ground
  ctx.fillStyle = 'rgba(30, 42, 22, 0.25)';
  ctx.fillRect(6, h - 12, w - 12, 12);

  // Outer low wing wall with stone cap
  const wingX = side === 'left' ? 4 : 48;
  drawOutlineRect(ctx, wingX, 148, 62, 78, '#EFE6CE', '#5A4A38');
  drawOutlineRect(ctx, wingX - 2, 142, 66, 10, '#C7BFAD', '#5A4A38');
  drawOutlineRect(ctx, wingX, 194, 62, 32, '#B6B0A2', '#5A4A38');

  // Main tall cream plaster gate pillar
  const pilX = side === 'left' ? 54 : 10;
  drawOutlineRect(ctx, pilX, 24, 50, 204, '#F5ECD4', '#5A4632');
  // Base stone plinth
  drawOutlineRect(ctx, pilX - 4, 184, 58, 44, '#B9B2A3', '#4E4438');
  ctx.fillStyle = '#D4CEC0';
  ctx.fillRect(pilX - 2, 186, 54, 6);

  // Red vertical parallel couplet scroll ("Câu đối đỏ")
  drawOutlineRect(ctx, pilX + 12, 54, 26, 108, '#9F2B23', '#421612');
  ctx.fillStyle = '#FDE047';
  for (let cy = 66; cy <= 142; cy += 18) {
    ctx.fillRect(pilX + 19, cy, 12, 3);
    ctx.fillRect(pilX + 23, cy - 3, 4, 10);
    ctx.fillRect(pilX + 20, cy + 7, 10, 2);
  }

  // Warm paper lantern hanging on inner arch edge
  const lanX = side === 'left' ? w - 14 : 2;
  ctx.fillStyle = '#4A2B16';
  ctx.fillRect(lanX + 5, 42, 2, 12);
  drawOutlineRect(ctx, lanX, 54, 12, 16, '#EA580C', '#5C2208');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(lanX + 3, 57, 6, 10);

  return c;
}

function buildCongLangRoofAndSign(): HTMLCanvasElement {
  const w = 400;
  const h = 190;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Mahogany beam & crisp "XÓM CỦI" signboard spanning between pillars
  drawOutlineRect(ctx, 82, 124, 236, 48, '#EFE6CE', '#5A4632');
  const bx = 94;
  const by = 130;
  const bw = 212;
  const bh = 36;
  drawOutlineRect(ctx, bx, by, bw, bh, '#6E3824', '#38180C');
  ctx.fillStyle = 'rgba(148, 86, 56, 0.30)';
  ctx.fillRect(bx + 10, by + 8, 84, 2);
  ctx.fillRect(bx + 116, by + 24, 80, 2);

  // Crisp serif "XÓM CỦI" lettering
  ctx.save();
  ctx.font = 'bold 21px "Times New Roman", Georgia, "Noto Serif", serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38180C';
  ctx.fillText('XÓM CỦI', bx + bw / 2 + 1, by + bh / 2 + 2);
  ctx.fillStyle = '#FFF2C2';
  ctx.fillText('XÓM CỦI', bx + bw / 2, by + bh / 2 + 1);
  ctx.restore();

  // Lower wide curved terracotta roof tier
  drawTileRoof(ctx, 22, 68, 356, 62, '#C8563E');
  // Upper smaller pavilion roof tier
  drawTileRoof(ctx, 74, 20, 252, 54, '#CE5C44');

  // Traditional upturned eaves tips & ridge finials
  ctx.fillStyle = '#E8DFC8';
  ctx.fillRect(14, 120, 14, 8);
  ctx.fillRect(w - 28, 120, 14, 8);
  ctx.fillRect(66, 64, 12, 7);
  ctx.fillRect(w - 78, 64, 12, 7);

  return c;
}

// =========================================================================
// CÂY ĐA CỔ THỤ ("Cây đa cổ thụ & bệ đá nghỉ chân")
// =========================================================================

function buildCayDaProp(): HTMLCanvasElement {
  const g = new PixelGrid(360, 358);

  // Soft wide canopy shadow on meadow & stone bench base
  g.ellipse(180, 344, 108, 12, [34, 68, 28], 75);

  // Stone resting bench/pedestal circling the base
  g.rect(104, 326, 152, 18, [88, 92, 82]);
  g.rect(107, 328, 146, 14, [178, 182, 168]);
  g.rect(107, 328, 146, 4, [206, 210, 196]);

  // Thick gnarled trunk & buttress roots
  const trunkDark: RGB = [66, 40, 24];
  const trunkMid: RGB = [118, 76, 46];
  const trunkHi: RGB = [148, 100, 64];

  for (let y = 186; y <= 332; y++) {
    const t = (y - 186) / (332 - 186);
    const flare = Math.round(t * t * 34);
    const halfW = 24 + flare;
    g.rect(180 - halfW - 2, y, halfW * 2 + 4, 1, trunkDark);
    g.rect(180 - halfW, y, halfW * 2, 1, trunkMid);
    g.rect(180 - halfW + 4, y, Math.max(6, Math.round(halfW * 0.45)), 1, trunkHi);
  }

  // Hanging aerial roots ("rễ phụ cây đa")
  const aerialXs = [92, 114, 134, 224, 246, 268];
  for (let i = 0; i < aerialXs.length; i++) {
    const ax = aerialXs[i];
    const bot = 290 + (i % 3) * 14;
    g.rect(ax - 1, 174, 4, bot - 174, trunkDark);
    g.rect(ax, 174, 2, bot - 174, trunkMid);
  }

  // Lush soothing layered banyan foliage clusters
  const leafOutline: RGB = [32, 76, 36];
  const leafDark: RGB = [66, 126, 62];
  const leafMid: RGB = [96, 160, 82];
  const leafBright: RGB = [128, 192, 102];

  const lobes: Array<[number, number, number, number]> = [
    [90, 164, 62, 42],
    [270, 164, 62, 42],
    [136, 128, 74, 52],
    [224, 128, 74, 52],
    [180, 96, 86, 56],
    [76, 134, 46, 36],
    [284, 134, 46, 36],
    [180, 152, 92, 48],
  ];

  for (const [cx, cy, rx, ry] of lobes) {
    g.ellipse(cx, cy + 3, rx + 3, ry + 3, leafOutline);
  }
  for (const [cx, cy, rx, ry] of lobes) {
    g.ellipse(cx, cy + 2, rx, ry, leafDark);
  }
  for (const [cx, cy, rx, ry] of lobes) {
    g.ellipse(cx - 2, cy - 4, Math.round(rx * 0.82), Math.round(ry * 0.78), leafMid);
  }
  for (const [cx, cy, rx, ry] of lobes) {
    g.ellipse(cx - 5, cy - 10, Math.round(rx * 0.52), Math.round(ry * 0.45), leafBright);
  }

  return g.toCanvas();
}

// =========================================================================
// CÁI MIỄU THỜ THÀNH HOÀNG ("Cái miễu nhỏ bên cây đa")
// =========================================================================

function buildMieuProp(): HTMLCanvasElement {
  const w = 156;
  const h = 182;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Stone platform shadow & tiered dais
  ctx.fillStyle = 'rgba(28, 46, 24, 0.25)';
  ctx.fillRect(6, h - 10, w - 12, 10);
  drawOutlineRect(ctx, 12, h - 22, w - 24, 16, '#B8B3A4', '#4F483D');
  drawOutlineRect(ctx, 20, h - 30, w - 40, 10, '#CCC7B8', '#4F483D');

  // Brick/plaster shrine body
  drawOutlineRect(ctx, 26, 88, w - 52, 66, '#EFE1C2', '#4E3122');

  // Red shrine pillars & arched altar doorway
  drawOutlineRect(ctx, 32, 90, 9, 62, '#A62D24', '#421510');
  drawOutlineRect(ctx, w - 41, 90, 9, 62, '#A62D24', '#421510');

  drawOutlineRect(ctx, 56, 102, 44, 52, '#3D1E14', '#24100A');
  // Warm golden altar glow inside
  ctx.fillStyle = '#9E2A22';
  ctx.fillRect(62, 108, 32, 26);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(72, 114, 12, 14);

  // Bronze incense burner ("lư hương") & tiny glowing joss sticks
  drawOutlineRect(ctx, 68, h - 38, 20, 11, '#A16207', '#422006');
  ctx.fillStyle = '#D97706';
  ctx.fillRect(70, h - 36, 16, 4);
  // Incense sticks + red ember tips
  ctx.fillStyle = '#B45309';
  ctx.fillRect(74, h - 46, 2, 8);
  ctx.fillRect(78, h - 47, 2, 9);
  ctx.fillRect(82, h - 45, 2, 7);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(74, h - 47, 2, 2);
  ctx.fillRect(78, h - 48, 2, 2);
  ctx.fillRect(82, h - 46, 2, 2);

  // Double-tiered mossy red curved shrine roof
  drawTileRoof(ctx, 10, 48, w - 20, 44, '#B94E38');
  drawTileRoof(ctx, 34, 20, w - 68, 32, '#C85A42');

  // Turned-up eaves corners & moss flecks
  ctx.fillStyle = '#E8DFC8';
  ctx.fillRect(6, 84, 8, 6);
  ctx.fillRect(w - 14, 84, 8, 6);
  ctx.fillStyle = '#6FA258';
  ctx.fillRect(24, 62, 8, 4);
  ctx.fillRect(w - 42, 72, 10, 4);

  return c;
}

// =========================================================================
// COZY RIVERSIDE WOODEN BENCH PROP ("Ghế gỗ nghỉ ven sông")
// =========================================================================

function buildWoodenBenchProp(): HTMLCanvasElement {
  const w = 96;
  const h = 44;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(22, 46, 20, 0.25)';
  ctx.fillRect(4, h - 8, w - 8, 8);
  drawOutlineRect(ctx, 12, 24, 8, 16, '#5A341B', '#2E180B');
  drawOutlineRect(ctx, w - 20, 24, 8, 16, '#5A341B', '#2E180B');
  drawOutlineRect(ctx, 6, 4, w - 12, 12, '#B67B48', '#3B2010');
  drawOutlineRect(ctx, 4, 18, w - 8, 11, '#C98E59', '#3B2010');
  ctx.fillStyle = '#DFAA76';
  ctx.fillRect(6, 19, w - 12, 3);
  return c;
}

// =========================================================================
// TALL, LUSH VIETNAMESE PALMS & BANANA CLUMPS ("Cây dừa, cây cau, bụi chuối")
// =========================================================================

function buildTallCoconutTree(): HTMLCanvasElement {
  const g = new PixelGrid(180, 268);
  g.ellipse(84, 254, 30, 9, [26, 62, 22], 60);

  const trunkTopY = 64;
  const trunkBotY = 254;
  let crownX = 96;

  for (let y = trunkTopY; y <= trunkBotY; y++) {
    const t = (y - trunkTopY) / (trunkBotY - trunkTopY);
    const curve = Math.sin(t * Math.PI * 0.92) * 18 - t * 10;
    const cx = Math.round(92 + curve);
    if (y === trunkTopY) crownX = cx;

    const halfW = Math.round(4 + t * 3.5);
    g.rect(cx - halfW - 1, y, halfW * 2 + 3, 1, [54, 34, 18]);

    const ring = (y - trunkTopY) % 9 < 2;
    const baseCol: RGB = ring ? [122, 86, 56] : [164, 126, 86];
    const hiCol: RGB = ring ? [146, 108, 72] : [192, 152, 108];
    const shCol: RGB = ring ? [94, 64, 40] : [132, 98, 64];

    g.rect(cx - halfW, y, halfW * 2 + 1, 1, baseCol);
    g.rect(cx - halfW, y, Math.max(2, halfW - 1), 1, hiCol);
    g.rect(cx + halfW - 1, y, 2, 1, shCol);
  }

  const drawCoconutFrond = (
    dirX: number,
    dirY: number,
    len: number,
    droop: number,
    isBack: boolean
  ) => {
    const leafOutline: RGB = [26, 68, 28];
    const leafDark: RGB = isBack ? [48, 122, 48] : [62, 148, 58];
    const leafMid: RGB = isBack ? [68, 152, 62] : [94, 180, 76];
    const leafBright: RGB = isBack ? [98, 178, 80] : [132, 206, 98];

    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const fx = Math.round(crownX + dirX * s);
      const fy = Math.round(trunkTopY + dirY * s * 0.72 + t * t * droop);

      const leaflet = Math.max(2, Math.round(Math.sin(t * Math.PI) * 14));
      g.px(fx, fy - 2, leafOutline);
      g.px(fx, fy - 1, leafBright);
      g.px(fx, fy, leafMid);

      const gap = s % 3 === 0 ? Math.max(1, leaflet - 3) : leaflet;
      for (let d = 1; d <= gap; d++) {
        const lx = fx + Math.round(dirX * (d * 0.22));
        const col =
          d === gap
            ? leafOutline
            : d < gap * 0.45
              ? leafMid
              : leafDark;
        g.px(lx, fy + d, col);
        g.px(lx + (dirX > 0 ? 1 : -1), fy + d, col);
      }
    }
  };

  drawCoconutFrond(-0.42, -0.95, 48, 22, true);
  drawCoconutFrond(0.42, -0.95, 48, 22, true);
  drawCoconutFrond(-0.88, -0.68, 64, 34, true);
  drawCoconutFrond(0.88, -0.68, 64, 34, true);

  drawCoconutFrond(-1.0, -0.22, 74, 40, false);
  drawCoconutFrond(1.0, -0.22, 74, 40, false);
  drawCoconutFrond(-0.76, 0.16, 60, 32, false);
  drawCoconutFrond(0.76, 0.16, 60, 32, false);

  const coconuts: Array<[number, number, RGB]> = [
    [crownX - 8, trunkTopY + 7, [76, 134, 46]],
    [crownX + 6, trunkTopY + 8, [88, 148, 52]],
    [crownX - 2, trunkTopY + 11, [128, 86, 46]],
    [crownX + 10, trunkTopY + 12, [68, 118, 40]],
  ];
  for (const [cx, cy, col] of coconuts) {
    g.ellipse(cx, cy, 5, 5, [34, 52, 20]);
    g.ellipse(cx, cy, 4, 4, col);
    g.px(cx - 1, cy - 1, [166, 214, 96]);
  }

  return g.toCanvas();
}

function buildTallArecaTree(): HTMLCanvasElement {
  const g = new PixelGrid(136, 256);
  g.ellipse(68, 244, 20, 7, [24, 58, 20], 60);

  const topY = 58;
  const botY = 244;
  const cx = 68;

  for (let y = topY + 18; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const halfW = t > 0.75 ? 4 : 3;
    g.rect(cx - halfW - 1, y, halfW * 2 + 3, 1, [48, 38, 26]);
    const ring = y % 8 === 0;
    g.rect(
      cx - halfW,
      y,
      halfW * 2 + 1,
      1,
      ring ? [118, 108, 88] : [168, 158, 134]
    );
    g.rect(cx - halfW, y, 2, 1, [196, 186, 162]);
  }

  g.rect(cx - 4, topY, 9, 20, [32, 82, 34]);
  g.rect(cx - 3, topY + 1, 7, 18, [84, 164, 72]);
  g.rect(cx - 2, topY + 1, 2, 18, [128, 198, 98]);

  for (const [ax, ay] of [
    [cx - 8, topY + 18],
    [cx - 5, topY + 23],
    [cx + 6, topY + 19],
    [cx + 8, topY + 24],
  ]) {
    g.ellipse(ax, ay, 3, 4, [28, 72, 24]);
    g.ellipse(ax, ay, 2, 3, [120, 192, 68]);
  }

  const drawArecaFrond = (dirX: number, dirY: number, len: number, droop: number) => {
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const fx = Math.round(cx + dirX * s);
      const fy = Math.round(topY + dirY * s * 0.78 + t * t * droop);
      const leaflet = Math.max(1, Math.round(Math.sin(t * Math.PI) * 10));
      g.px(fx, fy - 1, [28, 74, 28]);
      g.px(fx, fy, [126, 204, 92]);
      for (let d = 1; d <= leaflet; d++) {
        g.px(
          fx + Math.round(dirX * d * 0.2),
          fy + d,
          d === leaflet ? [28, 74, 28] : [74, 164, 64]
        );
      }
    }
  };

  drawArecaFrond(-0.35, -0.95, 38, 14);
  drawArecaFrond(0.35, -0.95, 38, 14);
  drawArecaFrond(-0.82, -0.72, 48, 22);
  drawArecaFrond(0.82, -0.72, 48, 22);
  drawArecaFrond(-1.0, -0.25, 52, 26);
  drawArecaFrond(1.0, -0.25, 52, 26);

  return g.toCanvas();
}

function buildLushBananaClump(): HTMLCanvasElement {
  const g = new PixelGrid(144, 154);
  g.ellipse(72, 140, 44, 11, [22, 54, 18], 62);

  g.rect(54, 66, 15, 74, [34, 76, 26]);
  g.rect(56, 68, 11, 70, [104, 164, 68]);
  g.rect(57, 68, 4, 70, [134, 196, 92]);

  g.rect(74, 76, 13, 64, [34, 76, 26]);
  g.rect(76, 78, 9, 60, [88, 148, 60]);

  const drawBroadBananaLeaf = (
    ox: number,
    oy: number,
    dir: number,
    len: number,
    lift: number
  ) => {
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const lx = Math.round(ox + dir * s);
      const ly = Math.round(oy - Math.sin(t * Math.PI * 0.78) * lift + t * t * 18);
      const halfH = Math.max(1, Math.round(Math.sin(t * Math.PI) * 9));
      const isSplit = s > len * 0.56 && s < len * 0.62;
      for (let dy = -halfH; dy <= halfH; dy++) {
        if (isSplit && dy > 2) continue;
        const edge = Math.abs(dy) === halfH;
        g.px(
          lx,
          ly + dy,
          edge ? [32, 78, 32] : dy < 0 ? [122, 198, 88] : [78, 166, 64]
        );
      }
      g.px(lx, ly, [156, 218, 114]);
    }
  };

  drawBroadBananaLeaf(62, 68, -1, 56, 26);
  drawBroadBananaLeaf(74, 68, 1, 56, 26);
  drawBroadBananaLeaf(64, 58, -1, 48, 36);
  drawBroadBananaLeaf(72, 58, 1, 48, 36);
  drawBroadBananaLeaf(66, 54, -1, 30, 44);
  drawBroadBananaLeaf(70, 54, 1, 30, 44);

  g.rect(65, 68, 5, 18, [46, 98, 34]);
  for (let row = 0; row < 3; row++) {
    const by = 72 + row * 6;
    g.ellipse(66, by, 7, 3, [34, 72, 22]);
    g.ellipse(66, by, 6, 2, row === 0 ? [214, 204, 78] : [142, 198, 74]);
  }
  g.ellipse(67, 94, 5, 8, [68, 18, 28]);
  g.ellipse(67, 94, 4, 6, [172, 46, 68]);

  return g.toCanvas();
}

// =========================================================================
// BAKED WORLD ASSEMBLY
// =========================================================================

export interface GroundTile {
  x: number;
  canvas: HTMLCanvasElement;
}

export interface BakedXomCuiWorld {
  groundTiles: GroundTile[];
  props: WorldProp[];
}

export function buildXomCuiWorld(): BakedXomCuiWorld {
  const tiles = buildGroundTiles();
  const groundTiles: GroundTile[] = [
    { x: 0, canvas: tiles[0] },
    { x: TILE_W, canvas: tiles[1] },
  ];
  const props: WorldProp[] = [];

  // 1. All 5 Vietnamese Village Houses across the back row
  for (const house of XOM_CUI_HOUSES) {
    props.push({
      id: house.id,
      x: house.x,
      y: house.y,
      groundY: house.groundY,
      canvas: buildVietnameseHouseCanvas(house),
    });
  }

  // 2. Cổng Làng "XÓM CỦI" (depth-split so player walks cleanly under the arch roof!)
  const gateLeft = buildCongLangPillar('left');
  const gateRight = buildCongLangPillar('right');
  const gateRoof = buildCongLangRoofAndSign();

  props.push(
    {
      id: 'cong_lang_left',
      x: CONG_LANG_POS.archLeftX - gateLeft.width,
      y: CONG_LANG_POS.groundY - gateLeft.height + 12,
      groundY: CONG_LANG_POS.groundY,
      canvas: gateLeft,
    },
    {
      id: 'cong_lang_right',
      x: CONG_LANG_POS.archRightX,
      y: CONG_LANG_POS.groundY - gateRight.height + 12,
      groundY: CONG_LANG_POS.groundY,
      canvas: gateRight,
    },
    {
      id: 'cong_lang_roof',
      x: CONG_LANG_POS.cx - gateRoof.width / 2,
      y: CONG_LANG_POS.topY,
      groundY: CONG_LANG_POS.groundY + 12,
      canvas: gateRoof,
    }
  );

  // 3. Cây Đa Cổ Thụ & Cái Miễu beside Cổng Làng
  const cayDa = buildCayDaProp();
  const mieu = buildMieuProp();
  props.push(
    {
      id: 'cay_da',
      x: Math.round(CAY_DA_POS.cx - cayDa.width / 2),
      y: CAY_DA_POS.topY,
      groundY: CAY_DA_POS.trunkGroundY,
      canvas: cayDa,
    },
    {
      id: 'cai_mieu',
      x: Math.round(MIEU_POS.cx - mieu.width / 2),
      y: MIEU_POS.topY,
      groundY: MIEU_POS.groundY,
      canvas: mieu,
    }
  );

  // 4. Tall Coconut, Areca & Banana trees flanking the 5 homes
  const coconut = buildTallCoconutTree();
  const areca = buildTallArecaTree();
  const banana = buildLushBananaClump();

  props.push(
    { id: 'h1_banana_left', x: 86, y: 312, groundY: 458, canvas: banana },
    { id: 'h1_h2_coconut', x: 584, y: 204, groundY: 462, canvas: coconut },
    { id: 'h2_areca_right', x: 1102, y: 208, groundY: 458, canvas: areca },

    { id: 'h3_areca_left', x: 2392, y: 208, groundY: 458, canvas: areca },
    { id: 'h3_h4_coconut', x: 2854, y: 204, groundY: 462, canvas: coconut },
    { id: 'h4_h5_banana', x: 3438, y: 312, groundY: 460, canvas: banana },
    { id: 'h5_coconut_left', x: 3574, y: 204, groundY: 462, canvas: coconut },
    { id: 'h5_banana_right', x: 4048, y: 314, groundY: 460, canvas: banana }
  );

  // 5. Redesigned gorgeous "Tiệm Chậu" + All 6 New Town Shops + Landmarks & Park Decor
  const bench = buildWoodenBenchProp();
  const lamp = buildStreetLampProp();
  const well = buildVillageWellProp();
  const gazeboWest = buildGazeboProp('#C65A42');
  const gazeboEast = buildGazeboProp('#2E7D6F');
  const teaHut = buildOrchardTeaHutProp();
  const noticeBoard = buildNoticeBoardProp();
  const phuongTree = buildBloomingTreeProp('phuong');
  const hoaSuTree = buildBloomingTreeProp('hoa_su');
  const mangoTree = buildBloomingTreeProp('mango');
  const willowTree = buildBloomingTreeProp('willow');
  const sunflowerBed = buildFlowerGardenBedProp('sunflower');
  const mixedBed = buildFlowerGardenBedProp('mixed');

  props.push(
    // Gorgeous redesigned Tiệm Chậu Pavilion
    {
      id: 'pot_shop_stall',
      x: POT_SHOP_STALL.x,
      y: POT_SHOP_STALL.y,
      groundY: POT_SHOP_STALL.groundY,
      canvas: buildGorgeousPotShopPavilion(),
    },
    // All 6 requested new shops (Trạm Thú Cưng, Tiệm Đồ Chơi, Tiệm Tóc Chị Hai, Sài Gòn Tân Thời, Trạm Y Tế, Quầy Cần Câu)
    ...XOM_CUI_SHOPS.map((shop) => ({
      id: shop.id,
      x: shop.x,
      y: shop.y,
      groundY: shop.groundY,
      canvas: buildShopSpriteBySpec(shop),
    })),

    // Giếng Làng, Bảng Tin Xóm & Chòi Trà Vườn Đông Bắc
    { id: 'gieng_lang', x: 1664, y: 564, groundY: 682, canvas: well },
    { id: 'notice_board', x: 1942, y: 526, groundY: 604, canvas: noticeBoard },
    { id: 'orchard_tea_hut', x: 3810, y: 528, groundY: 684, canvas: teaHut },
    { id: 'mango_east_north', x: 4070, y: 512, groundY: 678, canvas: mangoTree },

    // West & East Park Gazebos, Blooming Trees & Flowerbeds (clean spacing between lanes!)
    { id: 'sunflower_west', x: 156, y: 904, groundY: 1020, canvas: sunflowerBed },
    { id: 'gazebo_west', x: 1106, y: 880, groundY: 1038, canvas: gazeboWest },
    { id: 'phuong_west', x: 1554, y: 808, groundY: 974, canvas: phuongTree },
    { id: 'flowerbed_west', x: 1852, y: 904, groundY: 1018, canvas: mixedBed },

    { id: 'hoasu_east', x: 2386, y: 808, groundY: 974, canvas: hoaSuTree },
    { id: 'bench_park_east', x: 2566, y: 988, groundY: 1030, canvas: bench },
    { id: 'gazebo_east', x: 3280, y: 880, groundY: 1038, canvas: gazeboEast },
    { id: 'phuong_east', x: 3482, y: 808, groundY: 974, canvas: phuongTree },
    { id: 'willow_east', x: 4110, y: 880, groundY: 1046, canvas: willowTree },

    // Cozy riverside resting benches
    { id: 'bench_west', x: 1318, y: 1044, groundY: 1084, canvas: bench },
    { id: 'bench_mid_east', x: 2374, y: 1044, groundY: 1084, canvas: bench },
    { id: 'bench_east', x: 2878, y: 1044, groundY: 1084, canvas: bench }
  );

  // 6. Authentic Vietnamese Countryside Homestead & Riverside Props
  // Placed directly on house front yards / side yards, Quầy Cần Câu & Bến Đò (never stranded in empty meadow!)
  const fishRackRiver = buildFishDryingRackProp('river');
  const fishRackYard = buildFishDryingRackProp('yard');
  const clothesline = buildClotheslineProp();
  const haystack = buildHaystackProp();
  const firewood = buildFirewoodStackProp();
  const waterJars = buildWaterJarClusterProp();
  const dryingRice = buildDryingMatProp('rice');
  const dryingChili = buildDryingMatProp('chili');
  const bicycle = buildVintageBicycleProp();
  const hibiscus = buildHibiscusShrubProp();
  const mooring = buildRiverMooringProp();

  props.push(
    // Nhà 1 ("Nhà Đầu Xóm") — side firewood, front water jars, drying rice & haystack right beside yard
    { id: 'firewood_h1', x: 160, y: 380, groundY: 440, canvas: firewood },
    { id: 'jars_h1', x: 254, y: 396, groundY: 442, canvas: waterJars },
    { id: 'drying_rice_h1', x: 492, y: 400, groundY: 446, canvas: dryingRice },
    { id: 'haystack_h1', x: 564, y: 358, groundY: 442, canvas: haystack },

    // Nhà 2 ("Nhà Vườn Hoa") — hibiscus, front chili mat, vintage bike & side-yard clothesline
    { id: 'hibiscus_h2', x: 696, y: 404, groundY: 444, canvas: hibiscus },
    { id: 'drying_chili_h2', x: 774, y: 400, groundY: 446, canvas: dryingChili },
    { id: 'bicycle_h2', x: 1004, y: 400, groundY: 444, canvas: bicycle },
    { id: 'clothesline_h2', x: 1190, y: 358, groundY: 444, canvas: clothesline },

    // Nhà 3 ("Nhà Giữa Làng") — hibiscus & jars by left yard, porch jars & front drying rice
    { id: 'hibiscus_gate', x: 2254, y: 404, groundY: 444, canvas: hibiscus },
    { id: 'jars_h3', x: 2314, y: 398, groundY: 444, canvas: waterJars },
    { id: 'jars_h3_front', x: 2530, y: 398, groundY: 444, canvas: waterJars },
    { id: 'drying_rice_h3', x: 2760, y: 400, groundY: 446, canvas: dryingRice },

    // Nhà 4 ("Nhà Ông Bảy") — side clothesline, front bicycle, front-right firewood & side haystack
    { id: 'clothesline_h4', x: 2964, y: 358, groundY: 444, canvas: clothesline },
    { id: 'bicycle_h4', x: 3098, y: 400, groundY: 444, canvas: bicycle },
    { id: 'firewood_h4', x: 3328, y: 384, groundY: 444, canvas: firewood },
    { id: 'haystack_h4', x: 3548, y: 358, groundY: 442, canvas: haystack },

    // Nhà 5 ("Quán Nước Cuối Xóm") — front water jars & side-yard fish drying rack
    { id: 'jars_h5', x: 3740, y: 396, groundY: 442, canvas: waterJars },
    { id: 'fish_rack_h5', x: 4148, y: 358, groundY: 450, canvas: fishRackYard },

    // Fish drying racks ("Giá treo cá khô") anchored right at Bến Đò & Quầy Bán Cần Câu
    { id: 'fish_rack_dock', x: 2240, y: 996, groundY: 1088, canvas: fishRackRiver },
    { id: 'fish_rack_tackle', x: 4016, y: 980, groundY: 1072, canvas: fishRackRiver },

    // Subtle hibiscus framing the Lotus Ponds & Park Gazebos
    { id: 'hibiscus_pond_w', x: 440, y: 920, groundY: 960, canvas: hibiscus },
    { id: 'hibiscus_pond_e', x: 3148, y: 920, groundY: 960, canvas: hibiscus },

    // Riverside mooring posts, reeds & fish traps along the bank
    { id: 'mooring_west', x: 1620, y: 1102, groundY: 1152, canvas: mooring },
    { id: 'mooring_dock_l', x: 2040, y: 1102, groundY: 1152, canvas: mooring },
    { id: 'mooring_dock_r', x: 2292, y: 1102, groundY: 1152, canvas: mooring },
    { id: 'mooring_tackle', x: 3840, y: 1102, groundY: 1152, canvas: mooring }
  );

  // Streetlamps neatly lining the Mid-Town Boulevard & Central Avenue
  for (const [lx, ly] of [
    [484, 766],
    [1074, 766],
    [1536, 766],
    [2044, 560],
    [2262, 560],
    [2044, 766],
    [2262, 766],
    [2756, 766],
    [3244, 766],
    [3724, 766],
    [1020, 1094],
    [1980, 1094],
    [2320, 1094],
    [3250, 1094],
  ]) {
    props.push({
      id: `lamp_${lx}_${ly}`,
      x: lx,
      y: ly - 88,
      groundY: ly,
      canvas: lamp,
    });
  }

  props.sort((a, b) => a.groundY - b.groundY);
  return { groundTiles, props };
}

// =========================================================================
// SUBTLE RIVER ANIMATION (Gentle ripples & wooden sampans on bottom river)
// =========================================================================

function drawPixelSampan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  withCanopy = false
) {
  const bx = Math.round(x);
  const by = Math.round(y);

  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(1.5, 1.5);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.fillRect(8, 18, 68, 2);

  ctx.fillStyle = '#3B2010';
  ctx.fillRect(12, 11, 58, 7);
  ctx.fillRect(6, 7, 70, 6);
  ctx.fillRect(1, 4, 80, 4);

  ctx.fillStyle = '#8F5732';
  ctx.fillRect(13, 11, 56, 5);
  ctx.fillRect(7, 7, 68, 5);
  ctx.fillStyle = '#B87848';
  ctx.fillRect(3, 5, 76, 3);

  ctx.fillStyle = '#6B3D20';
  ctx.fillRect(16, 8, 50, 3);
  ctx.fillStyle = '#D99B60';
  ctx.fillRect(24, 6, 7, 6);
  ctx.fillRect(50, 6, 7, 6);

  if (withCanopy) {
    ctx.fillStyle = '#4A3118';
    ctx.fillRect(26, -5, 30, 13);
    ctx.fillStyle = '#C9A25E';
    ctx.fillRect(27, -4, 28, 11);
    ctx.fillStyle = '#E5C382';
    ctx.fillRect(28, -3, 26, 3);
  } else {
    ctx.fillStyle = '#E5B476';
    ctx.fillRect(28, 9, 26, 2);
  }
  ctx.restore();
}

export function drawRiverOverlay(
  ctx: CanvasRenderingContext2D,
  tick: number,
  camX: number,
  viewW: number
) {
  const phase = tick * 0.0022;
  const startX = Math.max(0, Math.floor(camX / 72) * 72);
  const endX = Math.min(XOM_CUI_W, Math.ceil((camX + viewW) / 72) * 72);

  for (let rx = startX; rx < endX; rx += 72) {
    for (let row = 0; row < 5; row++) {
      const ry = RIVER_TOP_Y + 34 + row * 48;
      if (ry >= XOM_CUI_H - 12) continue;
      const offset = Math.round(Math.sin(phase + rx * 0.015 + row * 1.4) * 10);
      const wx = rx + offset + ((row * 27) % 32);
      const wLen = 20 + ((rx + row * 11) % 16);
      ctx.fillStyle =
        row <= 1 ? 'rgba(224, 247, 255, 0.45)' : 'rgba(186, 236, 252, 0.30)';
      ctx.fillRect(wx, ry, wLen, 3);
    }
  }

  const boat1Bob = Math.round(Math.sin(tick * 0.0024) * 2);
  drawPixelSampan(ctx, 2248, 1218 + boat1Bob, false);

  const boat2X = 520 + ((tick * 0.014) % 1400);
  const boat2Bob = Math.round(Math.cos(tick * 0.0022) * 2);
  drawPixelSampan(ctx, boat2X, 1294 + boat2Bob, true);

  const boat3X = 3680 - ((tick * 0.012) % 1200);
  const boat3Bob = Math.round(Math.sin(tick * 0.002 + 1.1) * 2);
  drawPixelSampan(ctx, boat3X, 1348 + boat3Bob, false);
}
