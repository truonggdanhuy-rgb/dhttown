import {
  buildBloomingTreeProp,
  buildCountrysideLanternPostProp,
  buildForgeStallProp,
  buildOxCartProp,
  buildShopSpriteBySpec,
  buildShowroomProp,
  buildUpgradeBrazierPillarProp,
  buildUpgradeOreDisplayProp,
  buildUpgradeStallProp,
  buildWoodenUtilityPoleProp,
  buildXomCuiOrderBoardProp,
} from './xomCuiTownProps';
import {
  buildEuropeanPatioTableSetProp,
  buildFurnitureStoreOutdoorLoungeProp,
  buildFurnitureStorePlanterProp,
  buildFurnitureStoreProp,
  buildFurnitureStoreSideDisplayProp,
  buildFurnitureStoreTreeProp,
  buildJapanesePostboxProp,
  buildJapaneseToroLanternProp,
  buildLot6HarborProps,
  buildRestaurantExteriorProp,
  buildRestaurantMenuEaselProp,
  buildSanrioJapaneseVendingProp,
  buildSanrioPlanterProp,
  buildSanrioStoreProp,
  buildSanrioWelcomeStandProp,
  drawFurnitureStorePlaza,
  drawLot6HarborGround,
} from './xomCuiLotProps';
import {
  buildBangTreeProp,
  buildCherryBlossomTreeProp,
  buildClotheslineProp,
  buildPhuongTreeProp,
  buildCratesAndSacksProp,
  buildDryingMatProp,
  buildFirewoodStackProp,
  buildFishDryingRackProp,
  buildFlowerTrellisProp,
  buildFruitStallBasketProp,
  buildGiraffeMascotProp,
  buildHaystackProp,
  buildHibiscusShrubProp,
  buildHorizontalFishingRodRackProp,
  buildLowRiversideSedgeProp,
  buildLushFlowerPatchProp,
  buildParasolCanopyProp,
  buildParasolSeatBaseProp,
  buildPlotSignProp,
  buildRiverMooringProp,
  buildRockeryLanternProp,
  buildStoneVillageWellProp,
  buildToyYardClusterProp,
  buildVintageBicycleProp,
  buildWaterJarClusterProp,
  buildWhiteDaisyTuftProp,
} from './xomCuiCountrysideProps';
import {
  BG_NATIVE_H,
  BG_NATIVE_W,
  BG_SCALE,
  CAY_DA_POS,
  CONG_LANG_POS,
  FORGE_STALL,
  FURNITURE_STORE_STALL,
  MIEU_POS,
  PIER_WALK_RECT,
  RESTAURANT_STALL,
  RIVER_SHORE_Y,
  RIVER_TOP_Y,
  RoofAntennaType,
  SANRIO_STORE_STALL,
  SHOWROOM_STALL,
  UPGRADE_STALL,
  VillageHouseSpec,
  XOM_CUI_EMPTY_LOTS,
  XOM_CUI_H,
  XOM_CUI_HOUSES,
  XOM_CUI_ORDER_BOARD,
  XOM_CUI_OXCART,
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

function drawShowroomModernPlaza(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const ix2 = Math.round(x2);
  const iy2 = Math.round(y2);
  const w = ix2 - ix1;
  const h = iy2 - iy1;
  if (w < 16 || h < 12) return;

  // Crisp slate architectural curb frame (2000s Saigon granite showroom plaza)
  ctx.fillStyle = '#475569';
  ctx.fillRect(ix1 - 2, iy1 - 2, w + 4, h + 4);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(ix1, iy1, w, h);

  // Subtle checkerboard pearl-granite & cool-silver floor tiles
  const tileW = 24;
  const tileH = 14;
  for (let row = 0, py = iy1 + 2; py < iy2 - 2; row++, py += tileH) {
    const th = Math.min(tileH - 1, iy2 - 2 - py);
    if (th <= 1) break;
    for (let col = 0, px = ix1 + 2; px < ix2 - 2; col++, px += tileW) {
      const tw = Math.min(tileW - 1, ix2 - 2 - px);
      if (tw <= 1) continue;
      ctx.fillStyle = (row + col) % 2 === 0 ? '#F8FAFC' : '#CBD5E1';
      ctx.fillRect(px, py, tw, th);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(px, py, tw, 1);
    }
  }

  // Teal architectural entrance trim carpet / curb strip along upper plaza
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(ix1 + 14, iy1 + 4, w - 28, 3);
}

function drawSanrioJapanesePlaza(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const ix2 = Math.round(x2);
  const iy2 = Math.round(y2);
  const w = ix2 - ix1;
  const h = iy2 - iy1;
  if (w < 16 || h < 12) return;

  // Luxury rose-granite curb border (Japanese Harajuku/Ginza boutique plaza)
  ctx.fillStyle = '#6D3B52';
  ctx.fillRect(ix1 - 2, iy1 - 2, w + 4, h + 4);
  ctx.fillStyle = '#FDF2F8';
  ctx.fillRect(ix1, iy1, w, h);

  // Checkerboard pearl-ivory & soft sakura-blush marble paving stones
  const tileW = 22;
  const tileH = 13;
  for (let row = 0, py = iy1 + 2; py < iy2 - 2; row++, py += tileH) {
    const th = Math.min(tileH - 1, iy2 - 2 - py);
    if (th <= 1) break;
    for (let col = 0, px = ix1 + 2; px < ix2 - 2; col++, px += tileW) {
      const tw = Math.min(tileW - 1, ix2 - 2 - px);
      if (tw <= 1) continue;
      const alt = (row + col) % 2 === 0;
      ctx.fillStyle = alt ? '#FFFDF9' : '#FCE7F3';
      ctx.fillRect(px, py, tw, th);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(px, py, tw, 1);
      // Occasional tiny inlaid sakura blossom motif in blush marble tiles
      if (!alt && (row * 5 + col * 3) % 7 === 0 && tw >= 12 && th >= 8) {
        ctx.fillStyle = '#F9A8D4';
        ctx.fillRect(px + Math.floor(tw / 2) - 1, py + Math.floor(th / 2) - 1, 3, 2);
      }
    }
  }

  // Plush rose-pink & gold entrance welcome runner leading straight to Sanrio Store doorway
  const cx = Math.round((ix1 + ix2) / 2);
  ctx.fillStyle = '#9D174D';
  ctx.fillRect(cx - 34, iy1 + 4, 68, h - 6);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(cx - 32, iy1 + 4, 64, h - 8);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(cx - 29, iy1 + 4, 2, h - 8);
  ctx.fillRect(cx + 27, iy1 + 4, 2, h - 8);
}

function drawRestaurantEuropeanPlaza(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const ix2 = Math.round(x2);
  const iy2 = Math.round(y2);
  const w = ix2 - ix1;
  const h = iy2 - iy1;
  if (w < 16 || h < 12) return;

  // Luxury Parisian bronze & travertine limestone curb border
  ctx.fillStyle = '#451A03';
  ctx.fillRect(ix1 - 2, iy1 - 2, w + 4, h + 4);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(ix1, iy1, w, h);

  // Diagonal-feel European checkerboard Carrara pearl & warm champagne limestone tiles
  const tileW = 22;
  const tileH = 12;
  for (let row = 0, py = iy1 + 2; py < iy2 - 2; row++, py += tileH) {
    const th = Math.min(tileH - 1, iy2 - 2 - py);
    if (th <= 1) break;
    for (let col = 0, px = ix1 + 2; px < ix2 - 2; col++, px += tileW) {
      const tw = Math.min(tileW - 1, ix2 - 2 - px);
      if (tw <= 1) continue;
      const alt = (row + col) % 2 === 0;
      ctx.fillStyle = alt ? '#FAF5EE' : '#E7DCC8';
      ctx.fillRect(px, py, tw, th);
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(px, py, tw, 1);
    }
  }

  // Grand Crimson & Brushed Gold Parisian VIP Carpet Runner leading to Quán Xá doorway
  const cx = Math.round((ix1 + ix2) / 2);
  ctx.fillStyle = '#7F1D1D';
  ctx.fillRect(cx - 32, iy1 + 2, 64, h - 4);
  ctx.fillStyle = '#BE123C';
  ctx.fillRect(cx - 29, iy1 + 2, 58, h - 4);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(cx - 26, iy1 + 2, 2, h - 4);
  ctx.fillRect(cx + 24, iy1 + 2, 2, h - 4);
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

function buildMeadowAndRoadsLayer(): HTMLCanvasElement {
  const nw = BG_NATIVE_W; // 2167
  const nh = BG_NATIVE_H; // 725
  const meadowTopY = 184; // y = 368 world
  const shoreY = Math.floor(RIVER_SHORE_Y / BG_SCALE); // 573

  // 1. Rasterize all village paths & plazas into ONE unified 1x binary mask (zero overlaps!)
  const maskCanvas = createCanvas(nw, nh);
  const mCtx = maskCanvas.getContext('2d')!;
  mCtx.clearRect(0, 0, nw, nh);
  mCtx.fillStyle = '#FFFFFF';
  mCtx.strokeStyle = '#FFFFFF';
  mCtx.lineCap = 'round';
  mCtx.lineJoin = 'round';

  // A. Main East-West Northern Village Road (y ~ 250 native = 500 world)
  mCtx.lineWidth = 22;
  mCtx.beginPath();
  mCtx.moveTo(70, 251);
  mCtx.quadraticCurveTo(360, 247, 680, 250);
  mCtx.quadraticCurveTo(920, 253, 1084, 249);
  mCtx.quadraticCurveTo(1360, 246, 1690, 250);
  mCtx.quadraticCurveTo(1920, 253, 2100, 249);
  mCtx.stroke();

  // B. Mid-Town Commercial Boulevard (runs across town & past relocated Lò Rèn, then y ~ 400 native)
  mCtx.lineWidth = 23;
  mCtx.beginPath();
  mCtx.moveTo(74, 400);
  mCtx.quadraticCurveTo(155, 401, 216, 400);
  mCtx.quadraticCurveTo(420, 404, 650, 398);
  mCtx.quadraticCurveTo(910, 395, 1084, 400);
  mCtx.quadraticCurveTo(1360, 404, 1660, 398);
  mCtx.quadraticCurveTo(1900, 396, 2100, 401);
  mCtx.stroke();

  // C. Riverside Promenade (y ~ 557 native = 1114 world)
  mCtx.lineWidth = 22;
  mCtx.beginPath();
  mCtx.moveTo(84, 557);
  mCtx.quadraticCurveTo(370, 553, 680, 558);
  mCtx.quadraticCurveTo(910, 561, 1084, 557);
  mCtx.quadraticCurveTo(1360, 553, 1670, 558);
  mCtx.quadraticCurveTo(1880, 559, 2080, 555);
  mCtx.stroke();

  // D. Central Avenue from the Park Gate ("CÔNG VIÊN") threshold down through Bến Đò
  mCtx.lineWidth = 28;
  mCtx.beginPath();
  mCtx.moveTo(1084, 174);
  mCtx.lineTo(1084, 249);
  mCtx.stroke();
  mCtx.lineWidth = 26;
  mCtx.beginPath();
  mCtx.moveTo(1084, 249);
  mCtx.quadraticCurveTo(1086, 380, 1084, 570);
  mCtx.stroke();

  // E. Neighborhood North-South Connector Lanes
  mCtx.lineWidth = 21;
  mCtx.beginPath();
  // West 1
  mCtx.moveTo(216, 248);
  mCtx.quadraticCurveTo(211, 325, 215, 402);
  mCtx.quadraticCurveTo(219, 480, 213, 556);
  // West 2
  mCtx.moveTo(518, 248);
  mCtx.quadraticCurveTo(523, 325, 517, 400);
  mCtx.quadraticCurveTo(512, 480, 518, 556);
  // West 3 (from Cây Đa down to Riverside)
  mCtx.moveTo(740, 228);
  mCtx.quadraticCurveTo(745, 320, 741, 399);
  mCtx.quadraticCurveTo(736, 479, 742, 557);
  // East 1
  mCtx.moveTo(1356, 248);
  mCtx.quadraticCurveTo(1351, 325, 1357, 400);
  mCtx.quadraticCurveTo(1361, 480, 1354, 556);
  // East 2
  mCtx.moveTo(1601, 249);
  mCtx.quadraticCurveTo(1606, 325, 1600, 399);
  mCtx.quadraticCurveTo(1595, 478, 1601, 556);
  // East 3
  mCtx.moveTo(1840, 249);
  mCtx.quadraticCurveTo(1846, 325, 1841, 399);
  mCtx.quadraticCurveTo(1836, 478, 1842, 557);
  mCtx.stroke();

  // F. Curved stepping spurs to Quầy Cần Câu & Cái Miễu (Lot 1 stays clean grass)
  mCtx.lineWidth = 18;
  mCtx.beginPath();
  mCtx.moveTo(1840, 542);
  mCtx.quadraticCurveTo(1885, 547, 1941, 544);
  mCtx.moveTo(888, 228);
  mCtx.quadraticCurveTo(886, 240, 888, 250);
  mCtx.stroke();

  // G. Soft organic clearings under Cây Đa & Cái Miễu (fused directly into mask)
  for (const [cx, cy, rx, ry] of [
    [Math.round(CAY_DA_POS.cx / 2), 228, 36, 10],
    [Math.round(MIEU_POS.cx / 2), 228, 26, 9],
  ]) {
    mCtx.beginPath();
    mCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    mCtx.fill();
  }

  const maskData = mCtx.getImageData(0, 0, nw, nh).data;
  maskCanvas.width = 0;
  maskCanvas.height = 0;
  const rawRoad = new Uint8Array(nw * nh);
  for (let i = 0; i < rawRoad.length; i++) {
    rawRoad[i] = maskData[i * 4 + 3] > 110 ? 1 : 0;
  }

  // 2. Organic wobble & grass-nibbled pixel edge (ZERO borders, ZERO concentric rings!)
  const roadMask = new Uint8Array(nw * nh);
  const archX1 = Math.floor((CONG_LANG_POS.archLeftX - 18) / BG_SCALE);
  const archX2 = Math.ceil((CONG_LANG_POS.archLeftX + 194) / BG_SCALE);

  const hash2d = (x: number, y: number) =>
    (((x * 374761393) ^ (y * 668265263)) >>> 0) & 255;

  for (let y = 166; y < shoreY; y++) {
    const rowOff = y * nw;
    for (let x = 2; x < nw - 2; x++) {
      const idx = rowOff + x;
      const cur = rawRoad[idx];
      // Keep straight clean edges inside Cổng Làng arch shadow (y < 184)
      if (y < meadowTopY) {
        roadMask[idx] = cur;
        continue;
      }
      const n4 =
        rawRoad[idx - 1] +
        rawRoad[idx + 1] +
        rawRoad[idx - nw] +
        rawRoad[idx + nw];
      const wob =
        Math.sin(x * 0.17 + y * 0.11) + Math.cos(x * 0.08 - y * 0.19);
      const h = hash2d(x, y);

      if (cur === 1) {
        if (n4 < 4) {
          // Rim pixel: grass blades naturally nibble inward, never forming a solid outline!
          roadMask[idx] = wob < -0.52 || h < 72 ? 0 : 1;
        } else {
          roadMask[idx] = 1;
        }
      } else if (n4 > 0 && wob > 0.78 && h > 165) {
        // Occasional natural earth crumb spilling 1px into grass
        roadMask[idx] = 1;
      }
    }
  }

  // 3. Paint cohesive 2px-aligned pixel grass + borderless sunlit earth path into one PixelGrid
  const g = new PixelGrid(nw, nh);
  const grassBase: RGB = [148, 197, 114]; // #94C572
  const grassShade: RGB = [140, 189, 108]; // #8DBD6C (calm low-contrast clover)
  const grassLight: RGB = [157, 205, 123]; // #9DCD7B
  const grassTuftDark: RGB = [125, 174, 94]; // #7DAE5E
  const grassTuftHi: RGB = [172, 218, 138]; // #ACDA8A
  const archShade: RGB = [132, 181, 99]; // #84B563
  const archEdge: RGB = [116, 164, 85]; // #74A455

  const roadBase: RGB = [223, 202, 159]; // #DFCA9F (warm sandy earth)
  const roadDark: RGB = [214, 191, 144]; // #D6BF90
  const roadLight: RGB = [230, 212, 174]; // #E6D4AE
  const pebbleDark: RGB = [202, 180, 134]; // #CAB486
  const pebbleLight: RGB = [235, 224, 196]; // #EBE0C4

  for (let y = 114; y < shoreY; y++) {
    const rowOff = y * nw;
    for (let x = 0; x < nw; x++) {
      const idx = rowOff + x;
      if (y < meadowTopY) {
        if (x < archX1 || x > archX2) continue;
        if (roadMask[idx] === 1) {
          const patch = Math.sin(x * 0.22 + y * 0.17) + Math.cos(x * 0.12 - y * 0.25);
          g.px(x, y, patch < -0.5 ? roadDark : patch > 0.6 ? roadLight : roadBase);
        } else if (x < archX1 + 12 || x > archX2 - 12) {
          g.px(x, y, archEdge);
        } else {
          g.px(x, y, archShade);
        }
        continue;
      }

      if (roadMask[idx] === 1) {
        const patch =
          Math.sin(x * 0.11 + y * 0.09) + Math.cos(x * 0.07 - y * 0.13);
        const h = hash2d(x, y);
        let col: RGB =
          patch < -0.55 ? roadDark : patch > 0.65 ? roadLight : roadBase;
        if (h < 9) col = pebbleDark;
        else if (h > 249) col = pebbleLight;
        g.px(x, y, col);
      } else {
        const patch =
          Math.sin(x * 0.08 + y * 0.09) + Math.cos(x * 0.05 - y * 0.11);
        const col: RGB =
          patch < -0.68 ? grassShade : patch > 0.72 ? grassLight : grassBase;
        g.px(x, y, col);
      }
    }
  }

  // 4. Calm pixel-art grass tufts & tiny meadow wildflowers (same pixel resolution as buildings!)
  for (let gy = meadowTopY + 6; gy < shoreY - 8; gy += 18) {
    for (let gx = 14; gx < nw - 14; gx += 26) {
      const h = hash2d(gx, gy);
      const tx = gx + (h % 7);
      const ty = gy + ((h >> 3) % 5);
      // Skip if near road
      let nearRoad = false;
      for (let dy = -2; dy <= 2 && !nearRoad; dy++) {
        for (let dx = -2; dx <= 3; dx++) {
          if (roadMask[(ty + dy) * nw + (tx + dx)] === 1) {
            nearRoad = true;
            break;
          }
        }
      }
      if (nearRoad) continue;

      if (h % 5 === 0) {
        g.px(tx, ty, grassTuftDark);
        g.px(tx, ty - 1, grassTuftHi);
        g.px(tx + 2, ty, grassTuftDark);
        g.px(tx + 2, ty - 1, grassTuftDark);
      } else if (h % 13 === 4) {
        g.px(tx, ty + 1, grassTuftDark);
        g.px(tx + 1, ty + 1, grassTuftDark);
        g.px(tx, ty, h % 2 === 0 ? [247, 226, 139] : [250, 247, 232]);
        g.px(tx + 1, ty, h % 2 === 0 ? [247, 226, 139] : [250, 247, 232]);
      }
    }
  }

  // 5. Flat warm village flagstones (NO dark borders!) on Central Avenue, Giếng Làng & intersections
  const stoneTopA: RGB = [230, 223, 203]; // #E6DFCB
  const stoneTopB: RGB = [221, 212, 188]; // #DDD4BC
  const stoneEdge: RGB = [204, 193, 167]; // #CCC1A7 (soft natural depth, zero outline)

  const stampFlagstone = (sx: number, sy: number, sw: number, sh: number, alt: boolean) => {
    for (let dy = 0; dy < sh; dy++) {
      for (let dx = 0; dx < sw; dx++) {
        // Soft clipped corners for rounded village paving stones
        if (
          (dx === 0 || dx === sw - 1) &&
          (dy === 0 || dy === sh - 1)
        ) {
          continue;
        }
        const px = sx + dx;
        const py = sy + dy;
        if (px < 1 || py < 168 || px >= nw - 1 || py >= shoreY - 1) continue;
        if (roadMask[py * nw + px] !== 1) return; // keep cleanly inside earth path
      }
    }
    const topCol = alt ? stoneTopA : stoneTopB;
    for (let dy = 0; dy < sh; dy++) {
      for (let dx = 0; dx < sw; dx++) {
        if ((dx === 0 || dx === sw - 1) && (dy === 0 || dy === sh - 1)) continue;
        g.px(sx + dx, sy + dy, dy === sh - 1 ? stoneEdge : topCol);
      }
    }
  };

  // Central Avenue flagstones (Park Gate threshold -> Bến Đò)
  for (let sy = 186; sy < 248; sy += 10) {
    const h = hash2d(1084, sy);
    stampFlagstone(1073 + (h % 3), sy, 8, 4, h % 2 === 0);
    stampFlagstone(1085 + ((h >> 2) % 3), sy + 2, 8, 4, (h >> 1) % 2 === 0);
  }
  for (let sy = 252; sy < shoreY - 12; sy += 11) {
    const h = hash2d(1084, sy);
    const x1 = 1074 + (h % 4);
    const x2 = 1085 + ((h >> 2) % 4);
    stampFlagstone(x1, sy, 6 + (h % 3), 4, h % 2 === 0);
    if ((h & 7) > 1) {
      stampFlagstone(x2, sy + 3, 6 + ((h >> 3) % 3), 4, (h >> 1) % 2 === 0);
    }
  }

  // Calm stepping stones around main intersections
  for (const [cx, cy, rx, ry] of [
    [216, 400, 12, 8],
    [518, 400, 12, 8],
    [740, 400, 12, 8],
    [1356, 400, 12, 8],
    [1601, 400, 12, 8],
    [1841, 400, 12, 8],
  ]) {
    for (let dy = -ry; dy <= ry; dy += 8) {
      for (let dx = -rx; dx <= rx; dx += 11) {
        if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 0.85) continue;
        const h = hash2d(cx + dx, cy + dy);
        if (h % 3 === 0) continue;
        stampFlagstone(
          cx + dx + (h % 3) - 1,
          cy + dy + ((h >> 2) % 3) - 1,
          5 + (h % 3),
          4,
          h % 2 === 0
        );
      }
    }
  }

  return g.toCanvas();
}

function paintProceduralTerrainSlice(
  ctx: CanvasRenderingContext2D,
  offsetX: number,
  sliceW: number,
  meadowLayer: HTMLCanvasElement
) {
  ctx.imageSmoothingEnabled = true;
  ctx.save();
  ctx.translate(-offsetX, 0);

  // 1. Bright sunny morning countryside sky (light, cheerful, calm on eyes)
  ctx.fillStyle = '#D5ECF6';
  ctx.fillRect(0, 0, XOM_CUI_W, 88);
  ctx.fillStyle = '#E1F2FA';
  ctx.fillRect(0, 88, XOM_CUI_W, 60);
  ctx.fillStyle = '#ECF7FC';
  ctx.fillRect(0, 148, XOM_CUI_W, 44);

  // Fluffy soft pixel clouds spaced calmly across sky
  for (let cx = 140; cx < XOM_CUI_W; cx += 420) {
    const cy = 44 + ((cx * 7) % 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 48, cy, 96, 16);
    ctx.fillRect(cx - 32, cy - 12, 64, 14);
    ctx.fillRect(cx - 14, cy - 20, 28, 10);
    ctx.fillStyle = '#E6F2F7';
    ctx.fillRect(cx - 46, cy + 12, 92, 4);
  }

  // 2. Distant misty hills & fresh spring bamboo horizon
  for (let mx = 0; mx < XOM_CUI_W; mx += 260) {
    const mh = 34 + ((mx * 13) % 28);
    ctx.fillStyle = '#B7D4C2';
    ctx.fillRect(mx, 174 - mh, 260, mh + 30);
    ctx.fillStyle = '#9BC2A5';
    ctx.fillRect(mx + 24, 184 - Math.round(mh * 0.7), 210, mh + 20);
  }

  // Layered sunlit bamboo groves across top horizon (y = 160..285)
  for (let bx = 0; bx < XOM_CUI_W; bx += 42) {
    const bump = ((bx * 17) % 26) - 8;
    const shade = (bx / 42) % 3;
    ctx.fillStyle = '#6A9B64';
    ctx.fillRect(bx - 10, 176 + bump, 52, 96);
    ctx.fillStyle = shade === 0 ? '#7BAF72' : shade === 1 ? '#85B979' : '#73A66B';
    ctx.fillRect(bx - 6, 182 + bump, 44, 84);
    ctx.fillStyle = '#98C988';
    ctx.fillRect(bx + 2, 186 + bump, 26, 26);
  }

  // 3. Sunlit spring rice paddies behind the 5 houses (y = 250..380)
  ctx.fillStyle = '#B0CF74';
  ctx.fillRect(0, 252, XOM_CUI_W, 118);

  for (let py = 262; py < 366; py += 16) {
    ctx.fillStyle = py % 32 === 6 ? '#A3C468' : '#BCDA80';
    ctx.fillRect(0, py, XOM_CUI_W, 8);
    ctx.fillStyle = 'rgba(220, 242, 230, 0.25)';
    ctx.fillRect(0, py + 8, XOM_CUI_W, 2);
  }
  for (let dx = 180; dx < XOM_CUI_W; dx += 480) {
    ctx.fillStyle = '#C2AB7C';
    ctx.fillRect(dx, 252, 12, 116);
    ctx.fillStyle = '#D3C294';
    ctx.fillRect(dx + 2, 252, 6, 116);
  }
  ctx.fillStyle = '#BDA676';
  ctx.fillRect(0, 252, XOM_CUI_W, 6);
  ctx.fillRect(0, 314, XOM_CUI_W, 5);

  // Little countryside scarecrows ("bù nhìn") & white herons ("cò trắng") out in the rice paddies
  for (const sx of [640, 1900, 3480]) {
    ctx.fillStyle = '#7D582C';
    ctx.fillRect(sx, 272, 3, 28);
    ctx.fillRect(sx - 9, 280, 21, 2);
    ctx.fillStyle = '#C86A5A';
    ctx.fillRect(sx - 4, 278, 11, 10);
    ctx.fillStyle = '#EED488';
    ctx.fillRect(sx - 5, 270, 13, 4);
    ctx.fillRect(sx - 2, 267, 7, 3);
  }
  for (const [hx, hy] of [
    [420, 294],
    [1260, 278],
    [2920, 290],
    [3920, 282],
  ]) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(hx, hy, 7, 4);
    ctx.fillRect(hx + 5, hy - 4, 3, 4);
    ctx.fillStyle = '#E4A652';
    ctx.fillRect(hx + 8, hy - 3, 4, 2);
    ctx.fillStyle = '#5C5446';
    ctx.fillRect(hx + 3, hy + 4, 1, 5);
  }

  // 4. Unified crisp 2px pixel-art meadow grass & borderless earthen/flagstone village roads
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(meadowLayer, 0, 0, BG_NATIVE_W, BG_NATIVE_H, 0, 0, XOM_CUI_W, XOM_CUI_H);
  ctx.imageSmoothingEnabled = prevSmooth;

  // 7. Bamboo fences with lush vine/stone bases connecting homesteads
  drawBambooFenceSpan(ctx, 646, 704, 434);
  drawBambooFenceSpan(ctx, 1102, 1344, 434);
  drawBambooFenceSpan(ctx, 2860, 3076, 434);
  drawBambooFenceSpan(ctx, 3424, 3720, 434);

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

  // Brick/timber dockside drying apron at Quầy Cần Câu
  drawSoftBrickCourtyard(ctx, 4010, 1028, 4142, 1084);

  // Brick market plazas in front of expanded Lò Rèn
  drawSoftBrickCourtyard(ctx, 98, 1008, 404, 1086);

  // Lot 2 Modern 2000s Saigon Granite Plaza under Showroom & outdoor bike display
  drawShowroomModernPlaza(ctx, 512, 1004, 978, 1084);
  drawShowroomModernPlaza(ctx, 912, 978, 982, 1016);
  ctx.fillStyle = '#475569';
  ctx.fillRect(646, 1076, 162, 12);
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(648, 1078, 158, 10);
  ctx.fillStyle = '#0D9488';
  ctx.fillRect(664, 1080, 126, 4);

  // Lot 3 Luxury Japanese Terrazzo & Sakura Plaza under Sanrio Store
  drawSanrioJapanesePlaza(ctx, 1066, 1004, 1452, 1084);
  ctx.fillStyle = '#6D3B52';
  ctx.fillRect(1218, 1076, 82, 12);
  ctx.fillStyle = '#FCE7F3';
  ctx.fillRect(1220, 1078, 78, 10);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(1227, 1080, 64, 4);

  // Lot 4 Luxury Parisian Carrara Marble Plaza under Quán Xá & decorative European patio dining sets
  drawRestaurantEuropeanPlaza(ctx, 1608, 1004, 1996, 1084);
  ctx.fillStyle = '#451A03';
  ctx.fillRect(1782, 1076, 84, 12);
  ctx.fillStyle = '#FAF5EE';
  ctx.fillRect(1784, 1078, 80, 10);
  ctx.fillStyle = '#BE123C';
  ctx.fillRect(1791, 1080, 66, 4);

  // Lot 5 full-plot plaza: main brick apron + symmetrical wing stone-brick alcoves
  drawSoftBrickCourtyard(ctx, 2290, 1006, 2592, 1084);
  drawSoftBrickCourtyard(ctx, 2202, 876, 2292, 924);
  drawSoftBrickCourtyard(ctx, 2590, 876, 2678, 924);
  drawSoftBrickCourtyard(ctx, 2204, 1036, 2292, 1084);
  drawSoftBrickCourtyard(ctx, 2590, 1036, 2678, 1084);

  // Lot 6: Outdoor Cosplay Harbor Bay & Boardwalk Pier ("Cửa Hàng Sưu Tập")
  drawLot6HarborGround(ctx);

  for (const shop of XOM_CUI_SHOPS) {
    drawSoftBrickCourtyard(
      ctx,
      shop.apronRect.x1,
      shop.apronRect.y1,
      shop.apronRect.x2,
      shop.apronRect.y2
    );
  }
  drawFurnitureStorePlaza(
    ctx,
    FURNITURE_STORE_STALL.apronRect.x1,
    FURNITURE_STORE_STALL.apronRect.y1,
    FURNITURE_STORE_STALL.apronRect.x2,
    FURNITURE_STORE_STALL.apronRect.y2
  );

  // Cute chalk hopscotch grid ("Nhảy lò cò") in front of Tiệm Đồ Chơi
  const hx = 1218;
  const hy = 708;
  const hopCols = ['#DCA0A0', '#DECC82', '#97B8CC', '#96BF92', '#CE9FB6'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = '#EDE6D6';
    ctx.fillRect(hx + i * 16, hy, 15, 16);
    ctx.fillStyle = hopCols[i];
    ctx.fillRect(hx + i * 16 + 2, hy + 2, 11, 12);
  }

  // 8. Organic riverbank earthen slope, reeds & fresh jade-aqua countryside river
  ctx.fillStyle = '#A8A26F';
  ctx.fillRect(0, RIVER_SHORE_Y - 2, XOM_CUI_W, 8);
  ctx.fillStyle = '#D2BE8F';
  ctx.fillRect(0, RIVER_SHORE_Y + 4, XOM_CUI_W, RIVER_TOP_Y - RIVER_SHORE_Y - 4);
  for (let sx = 18; sx < XOM_CUI_W - 20; sx += 44) {
    const wave = (sx * 5) % 4;
    ctx.fillStyle = '#94C572';
    ctx.fillRect(sx, RIVER_SHORE_Y - 3, 18, 4 + wave);
    ctx.fillStyle = '#9EB07C';
    ctx.fillRect(sx + 20, RIVER_SHORE_Y + 2, 10, 4);
  }

  // Fresh clear layered river water (bright jade-aqua)
  ctx.fillStyle = '#6BB9CE';
  ctx.fillRect(0, RIVER_TOP_Y, XOM_CUI_W, XOM_CUI_H - RIVER_TOP_Y);
  ctx.fillStyle = '#5FACBE';
  ctx.fillRect(0, RIVER_TOP_Y + 64, XOM_CUI_W, XOM_CUI_H - RIVER_TOP_Y - 64);
  ctx.fillStyle = '#549FB2';
  ctx.fillRect(0, RIVER_TOP_Y + 150, XOM_CUI_W, XOM_CUI_H - RIVER_TOP_Y - 150);

  // Soft riverbank shoreline foam edge
  ctx.fillStyle = 'rgba(228, 248, 255, 0.52)';
  ctx.fillRect(0, RIVER_TOP_Y, XOM_CUI_W, 4);

  // Clean wooden boat dock extending into the river below Cổng Làng
  drawWoodenBoatDock(ctx);

  ctx.restore();
  void sliceW;
}

const TILE_W = 2168; // Even integer (2 * 1084) for exact 2x pixel alignment

function buildGroundTiles(): HTMLCanvasElement[] {
  const meadowLayer = buildMeadowAndRoadsLayer();
  const tileLeft = createCanvas(TILE_W, XOM_CUI_H);
  const tileRight = createCanvas(XOM_CUI_W - TILE_W, XOM_CUI_H);

  paintProceduralTerrainSlice(
    tileLeft.getContext('2d')!,
    0,
    tileLeft.width,
    meadowLayer
  );
  paintProceduralTerrainSlice(
    tileRight.getContext('2d')!,
    TILE_W,
    tileRight.width,
    meadowLayer
  );

  meadowLayer.width = 0;
  meadowLayer.height = 0;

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
// CỔNG CÔNG VIÊN "CÔNG VIÊN" (Depth-split: Pillars at groundY=444, Arch & Sign at 456)
// =========================================================================

function buildCongLangPillar(side: 'left' | 'right'): HTMLCanvasElement {
  const w = 114;
  const h = 236;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft garden ground shadow
  ctx.fillStyle = 'rgba(24, 48, 28, 0.24)';
  ctx.fillRect(4, h - 12, w - 8, 12);

  // Outer low ornamental wrought-iron park fence & stone planter base
  const wingX = side === 'left' ? 4 : 48;
  drawOutlineRect(ctx, wingX, 186, 62, 40, '#B9C0B0', '#404A3D');
  ctx.fillStyle = '#D5DCCB';
  ctx.fillRect(wingX + 2, 188, 58, 6);
  // Wrought-iron vertical fence bars & top rail
  ctx.fillStyle = '#24342D';
  ctx.fillRect(wingX, 148, 62, 4);
  ctx.fillRect(wingX, 176, 62, 4);
  for (let bx = wingX + 6; bx < wingX + 58; bx += 9) {
    ctx.fillRect(bx, 144, 3, 42);
    ctx.fillStyle = '#D9A441';
    ctx.fillRect(bx, 141, 3, 3);
    ctx.fillStyle = '#24342D';
  }
  // Lush flower box along wing fence
  drawOutlineRect(ctx, wingX + 4, 172, 54, 14, '#3B7A47', '#1E4627');
  ctx.fillStyle = '#5BB365';
  ctx.fillRect(wingX + 6, 173, 50, 6);
  const bloomCols = ['#F472B6', '#FDE047', '#FB7185', '#FFFFFF'];
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = bloomCols[(i + (side === 'right' ? 2 : 0)) % bloomCols.length];
    ctx.fillRect(wingX + 8 + i * 8, 174 + (i % 2) * 3, 4, 4);
  }

  // Main ivory-travertine classical park pillar
  const pilX = side === 'left' ? 54 : 10;
  drawOutlineRect(ctx, pilX, 24, 50, 204, '#F7F1E3', '#495243');
  // Carved recessed vertical panel
  drawOutlineRect(ctx, pilX + 8, 44, 34, 134, '#EBE2CC', '#B7AE97');
  ctx.fillStyle = '#FDFBF5';
  ctx.fillRect(pilX + 4, 28, 4, 152);
  // Molded capital & base plinth
  drawOutlineRect(ctx, pilX - 4, 22, 58, 12, '#DCD4C0', '#495243');
  drawOutlineRect(ctx, pilX - 4, 184, 58, 44, '#A9B09F', '#424A3E');
  ctx.fillStyle = '#CFD6C5';
  ctx.fillRect(pilX - 2, 186, 54, 6);

  // Decorative climbing emerald ivy & blossoms on pillar
  ctx.fillStyle = '#2F6F3E';
  ctx.fillRect(pilX + 10, 48, 8, 22);
  ctx.fillRect(pilX + 16, 62, 8, 36);
  ctx.fillRect(pilX + 12, 92, 10, 28);
  ctx.fillRect(pilX + 26, 114, 8, 34);
  ctx.fillStyle = '#58B368';
  ctx.fillRect(pilX + 12, 50, 6, 14);
  ctx.fillRect(pilX + 18, 66, 6, 20);
  ctx.fillRect(pilX + 28, 118, 5, 18);
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(pilX + 13, 56, 4, 4);
  ctx.fillRect(pilX + 19, 80, 4, 4);
  ctx.fillRect(pilX + 28, 126, 4, 4);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(pilX + 15, 104, 4, 4);

  // Ornate Park Lamp Globe on inner arch edge
  const lanX = side === 'left' ? w - 16 : 2;
  ctx.fillStyle = '#24342D';
  ctx.fillRect(side === 'left' ? pilX + 48 : pilX - 10, 40, 12, 3);
  ctx.fillRect(lanX + 5, 40, 3, 12);
  drawOutlineRect(ctx, lanX, 52, 14, 18, '#F59E0B', '#24342D');
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(lanX + 3, 55, 8, 12);
  ctx.fillStyle = '#24342D';
  ctx.fillRect(lanX + 2, 50, 10, 3);

  return c;
}

function buildCongLangRoofAndSign(): HTMLCanvasElement {
  const w = 400;
  const h = 190;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Sunlit forest-green & brass Park Signboard spanning cleanly between pillars
  drawOutlineRect(ctx, 78, 122, 244, 52, '#F7F1E3', '#495243');
  const bx = 88;
  const by = 128;
  const bw = 224;
  const bh = 40;
  drawOutlineRect(ctx, bx, by, bw, bh, '#174B36', '#0E2E20');
  ctx.strokeStyle = '#E5B94E';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 3, by + 3, bw - 6, bh - 6);

  // Subtle decorative leaf sprigs flanking sign text
  ctx.fillStyle = '#6EE7B7';
  ctx.fillRect(bx + 12, by + 18, 10, 3);
  ctx.fillRect(bx + 15, by + 15, 4, 9);
  ctx.fillRect(bx + bw - 22, by + 18, 10, 3);
  ctx.fillRect(bx + bw - 19, by + 15, 4, 9);

  // Crisp serif "CÔNG VIÊN" lettering
  ctx.save();
  ctx.font = 'bold 22px "Times New Roman", Georgia, "Noto Serif", serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#092016';
  ctx.fillText('CÔNG VIÊN', bx + bw / 2 + 1, by + bh / 2 + 2);
  ctx.fillStyle = '#FFF7D1';
  ctx.fillText('CÔNG VIÊN', bx + bw / 2, by + bh / 2 + 1);
  ctx.restore();

  // Arched green park pergola canopy & shingled pavilion roof tiers
  drawTileRoof(ctx, 22, 68, 356, 60, '#2B6E4E');
  drawTileRoof(ctx, 76, 20, 248, 54, '#36825D');

  // Ivory & golden park roof ridge finials
  ctx.fillStyle = '#F4ECDA';
  ctx.fillRect(14, 118, 14, 8);
  ctx.fillRect(w - 28, 118, 14, 8);
  ctx.fillRect(68, 64, 12, 7);
  ctx.fillRect(w - 80, 64, 12, 7);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(w / 2 - 6, 12, 12, 10);
  ctx.fillRect(w / 2 - 2, 6, 4, 8);

  // Lush blooming cherry & vine garland across upper eaves
  const garlandXs = [54, 92, 134, 176, 224, 266, 308, 346];
  for (let i = 0; i < garlandXs.length; i++) {
    const gx = garlandXs[i];
    const gy = 114 + (i % 2) * 3;
    ctx.fillStyle = '#2E6F3E';
    ctx.fillRect(gx - 8, gy, 16, 7);
    ctx.fillStyle = '#5CC271';
    ctx.fillRect(gx - 6, gy + 1, 12, 4);
    ctx.fillStyle = i % 2 === 0 ? '#F9A8D4' : '#FDE047';
    ctx.fillRect(gx - 2, gy + 2, 5, 4);
  }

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

  // 2. Cổng Làng "THỊ TRẤN" (depth-split so player walks cleanly under the arch roof!)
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

  // 5. Expanded Pixel HD Lò Rèn + Upgraded Town Shops + Empty Zoned Lots 1..7
  const countrysideLantern = buildCountrysideLanternPostProp();
  const woodenPole = buildWoodenUtilityPoleProp();
  const orderBoard = buildXomCuiOrderBoardProp();
  const oxCart = buildOxCartProp();
  const willowTree = buildBloomingTreeProp('willow');
  const bangTree = buildBangTreeProp();
  const phuongTreeHD = buildPhuongTreeProp();
  const cherryBlossom = buildCherryBlossomTreeProp('sakura');
  const bangLangTree = buildCherryBlossomTreeProp('bang_lang');
  const parasolBase = buildParasolSeatBaseProp();
  const parasolCanopy = buildParasolCanopyProp();
  const giraffeMascot = buildGiraffeMascotProp();
  const horizontalRodRack = buildHorizontalFishingRodRackProp();
  const lowSedge = buildLowRiversideSedgeProp();
  const cratesSacksLeft = buildCratesAndSacksProp('left');
  const cratesSacksRight = buildCratesAndSacksProp('right');
  const daisyFull = buildWhiteDaisyTuftProp('full');
  const daisyMini = buildWhiteDaisyTuftProp('mini');
  const trellisBougainvillea = buildFlowerTrellisProp('bougainvillea');
  const trellisYellowBell = buildFlowerTrellisProp('yellow_bell');
  const toyBalloonsLeft = buildToyYardClusterProp('balloons_left');
  const toyPinwheelsRight = buildToyYardClusterProp('pinwheels_right');
  const toyBalloonsRight = buildToyYardClusterProp('balloons_right');
  const flowerHydrangea = buildLushFlowerPatchProp('hydrangea');
  const flowerSunflower = buildLushFlowerPatchProp('sunflower');
  const flowerRoseGarden = buildLushFlowerPatchProp('rose_garden');
  const bambooClump = buildLushFlowerPatchProp('bamboo_clump');
  const stoneVillageWell = buildStoneVillageWellProp();
  const fruitStall = buildFruitStallBasketProp();
  const rockeryLantern = buildRockeryLanternProp();
  const upgradeOreLeft = buildUpgradeOreDisplayProp('left');
  const upgradeOreRight = buildUpgradeOreDisplayProp('right');
  const upgradeBrazier = buildUpgradeBrazierPillarProp();

  props.push(
    // Upgraded Pixel HD Blacksmith Forge ("Lò Rèn") in SW built plot
    {
      id: 'forge_stall',
      x: FORGE_STALL.x,
      y: FORGE_STALL.y,
      groundY: FORGE_STALL.groundY,
      canvas: buildForgeStallProp(),
    },
    // Lot 2: 2000s Saigon 2-story Modern Showroom ("Showroom · Thú Cưỡi")
    {
      id: 'showroom_stall',
      x: SHOWROOM_STALL.x,
      y: SHOWROOM_STALL.y,
      groundY: SHOWROOM_STALL.groundY,
      canvas: buildShowroomProp(),
    },
    // Lot 3: Pixel HD Luxury Japanese Boutique ("Sanrio Store")
    {
      id: 'sanrio_store',
      x: SANRIO_STORE_STALL.x,
      y: SANRIO_STORE_STALL.y,
      groundY: SANRIO_STORE_STALL.groundY,
      canvas: buildSanrioStoreProp(),
    },
    // Lot 4: Pixel HD Modern Bistro ("Quán Xá")
    {
      id: 'restaurant_stall',
      x: RESTAURANT_STALL.x,
      y: RESTAURANT_STALL.y,
      groundY: RESTAURANT_STALL.groundY,
      canvas: buildRestaurantExteriorProp(),
    },
    // Lot 5 Seasonal Upgrade Booth ("Quầy Nâng Cấp") + full-plot Pixel HD plaza props
    {
      id: 'upgrade_stall',
      x: UPGRADE_STALL.x,
      y: UPGRADE_STALL.y,
      groundY: UPGRADE_STALL.groundY,
      canvas: buildUpgradeStallProp(),
    },
    { id: 'upgrade_ore_rack_l', x: 2204, y: 838, groundY: 916, canvas: upgradeOreLeft },
    { id: 'upgrade_ore_rack_r', x: 2592, y: 838, groundY: 916, canvas: upgradeOreRight },
    { id: 'upgrade_brazier_l', x: 2206, y: 990, groundY: 1078, canvas: upgradeBrazier },
    { id: 'upgrade_brazier_r', x: 2622, y: 990, groundY: 1078, canvas: upgradeBrazier },
    // Unified Furniture Boutique ("Tiệm Nội Thất") left of Trạm Thú Cưng
    {
      id: 'furniture_store',
      x: FURNITURE_STORE_STALL.x,
      y: FURNITURE_STORE_STALL.y,
      groundY: FURNITURE_STORE_STALL.groundY,
      canvas: buildFurnitureStoreProp(),
    },
    // All 6 upgraded town shops (Trạm Thú Cưng, Tiệm Đồ Chơi, Tiệm Tóc Chị Hai, Sài Gòn Tân Thời, Trạm Y Tế, Quầy Cần Câu)
    ...XOM_CUI_SHOPS.map((shop) => ({
      id: shop.id,
      x: shop.x,
      y: shop.y,
      groundY: shop.groundY,
      canvas: buildShopSpriteBySpec(shop),
    })),

    // Cleared Miễu Plaza: Bảng Cáo Thị Đơn Hàng Thị Trấn & Xe Bò Chở Hàng
    {
      id: 'xom_cui_order_board',
      x: XOM_CUI_ORDER_BOARD.x,
      y: XOM_CUI_ORDER_BOARD.y,
      groundY: XOM_CUI_ORDER_BOARD.groundY,
      canvas: orderBoard,
    },
    {
      id: 'ox_cart',
      x: XOM_CUI_OXCART.x,
      y: XOM_CUI_OXCART.y,
      groundY: XOM_CUI_OXCART.groundY,
      canvas: oxCart,
    },

    // Cleared Zoned Empty Plots (Lô số 1, 7) — strictly clean grass + numbered wooden signpost ONLY
    ...XOM_CUI_EMPTY_LOTS.map((lot) => {
      const sign = buildPlotSignProp(lot.lotNumber);
      return {
        id: lot.id,
        x: Math.round(lot.cx - sign.width / 2),
        y: lot.groundY - sign.height,
        groundY: lot.groundY,
        canvas: sign,
      };
    }),

    // Lot 6: Outdoor Cosplay Harbor Bay & Pier Props ("Cửa Hàng Sưu Tập")
    ...buildLot6HarborProps(),

    // Riverside Willow beside Quầy Cần Câu (172x180 Pixel HD)
    { id: 'willow_east', x: 4120, y: 866, groundY: 1046, canvas: willowTree }
  );

  // 6. Authentic Vietnamese Countryside Homestead, Built-Lot Gardens & Riverside Props
  // Strictly positioned on built plots & home yards (NEVER inside empty zoned Lots 1..7!)
  const fishRackRiver = buildFishDryingRackProp('river');
  const fishRackYard = buildFishDryingRackProp('yard');
  const clothesline = buildClotheslineProp();
  const haystack = buildHaystackProp();
  const firewood = buildFirewoodStackProp();
  const waterJars = buildWaterJarClusterProp();
  const dryingRice = buildDryingMatProp('rice');
  const dryingChili = buildDryingMatProp('chili');
  const bicycle = buildVintageBicycleProp();
  const hibiscusRed = buildHibiscusShrubProp('red');
  const hibiscusPeach = buildHibiscusShrubProp('peach');
  const mooring = buildRiverMooringProp();

  props.push(
    // Nhà 1 ("Nhà Đầu Xóm") — side firewood, front water jars, sunflower garden, drying rice & haystack
    { id: 'firewood_h1', x: 160, y: 380, groundY: 440, canvas: firewood },
    { id: 'jars_h1', x: 254, y: 396, groundY: 442, canvas: waterJars },
    { id: 'flower_patch_h1', x: 406, y: 376, groundY: 446, canvas: flowerSunflower },
    { id: 'drying_rice_h1', x: 492, y: 400, groundY: 446, canvas: dryingRice },
    { id: 'haystack_h1', x: 564, y: 358, groundY: 442, canvas: haystack },

    // Nhà 2 ("Nhà Vườn Hoa") — hibiscus, chili mat, hydrangea bed, bike, clothesline & bougainvillea trellis
    { id: 'hibiscus_h2', x: 686, y: 390, groundY: 444, canvas: hibiscusRed },
    { id: 'drying_chili_h2', x: 774, y: 400, groundY: 446, canvas: dryingChili },
    { id: 'flower_patch_h2_front', x: 916, y: 388, groundY: 446, canvas: flowerHydrangea },
    { id: 'bicycle_h2', x: 1004, y: 400, groundY: 444, canvas: bicycle },
    { id: 'clothesline_h2', x: 1190, y: 358, groundY: 444, canvas: clothesline },
    { id: 'trellis_h2_gate', x: 1286, y: 346, groundY: 454, canvas: trellisBougainvillea },

    // Tall Areca tree between Cây Đa & Cái Miễu + iconic Pixel HD Giếng Làng Đá Ong beside Cái Miễu
    { id: 'areca_mieu_r', x: 1568, y: 204, groundY: 456, canvas: areca },
    { id: 'village_well_mieu', x: 1858, y: 350, groundY: 454, canvas: stoneVillageWell },

    // Nhà 3 ("Nhà Giữa Làng") — porch jars, rose garden & front drying rice (kept clear of Park Gate!)
    { id: 'jars_h3_front', x: 2530, y: 398, groundY: 444, canvas: waterJars },
    { id: 'flower_patch_h3', x: 2672, y: 388, groundY: 446, canvas: flowerRoseGarden },
    { id: 'drying_rice_h3', x: 2760, y: 400, groundY: 446, canvas: dryingRice },

    // Nhà 4 ("Nhà Ông Bảy") — side clothesline, front bicycle, hydrangea bed, firewood & side haystack
    { id: 'clothesline_h4', x: 2964, y: 358, groundY: 444, canvas: clothesline },
    { id: 'bicycle_h4', x: 3098, y: 400, groundY: 444, canvas: bicycle },
    { id: 'flower_patch_h4', x: 3240, y: 388, groundY: 446, canvas: flowerHydrangea },
    { id: 'firewood_h4', x: 3328, y: 384, groundY: 444, canvas: firewood },
    { id: 'haystack_h4', x: 3548, y: 358, groundY: 442, canvas: haystack },

    // Nhà 5 ("Quán Nước Cuối Xóm") — hibiscus, front water jars, chili drying mat & side-yard fish rack
    { id: 'hibiscus_h5', x: 3628, y: 390, groundY: 444, canvas: hibiscusRed },
    { id: 'jars_h5', x: 3740, y: 396, groundY: 442, canvas: waterJars },
    { id: 'drying_chili_h5', x: 3948, y: 400, groundY: 446, canvas: dryingChili },
    { id: 'fish_rack_h5', x: 4148, y: 358, groundY: 450, canvas: fishRackYard },

    // Lò Rèn SW built plot greenery & quenching water jars
    { id: 'forge_bamboo_l', x: 66, y: 926, groundY: 1010, canvas: bambooClump },
    { id: 'forge_hibiscus_sw', x: 74, y: 1022, groundY: 1076, canvas: hibiscusRed },
    { id: 'hibiscus_forge_ne', x: 356, y: 956, groundY: 1010, canvas: hibiscusPeach },
    { id: 'forge_jars_se', x: 366, y: 1034, groundY: 1076, canvas: waterJars },

    // Lot 2 Showroom left Sakura tree (giống Tiệm Tóc Chị Hai), bamboo, outdoor display bike & landscaped plaza
    { id: 'cherry_blossom_showroom_l', x: 472, y: 852, groundY: 1012, canvas: cherryBlossom },
    { id: 'showroom_bamboo_r', x: 914, y: 866, groundY: 950, canvas: bambooClump },
    { id: 'showroom_bicycle_r', x: 916, y: 966, groundY: 1010, canvas: bicycle },
    { id: 'lantern_showroom_l', x: 462, y: 986, groundY: 1078, canvas: countrysideLantern },
    { id: 'showroom_flower_l', x: 506, y: 1016, groundY: 1076, canvas: flowerRoseGarden },
    { id: 'showroom_daisy_l', x: 598, y: 1032, groundY: 1078, canvas: daisyMini },
    { id: 'showroom_daisy_r', x: 796, y: 1032, groundY: 1078, canvas: daisyMini },
    { id: 'showroom_flower_r', x: 856, y: 1016, groundY: 1076, canvas: flowerHydrangea },
    { id: 'lantern_showroom_r', x: 954, y: 986, groundY: 1078, canvas: countrysideLantern },

    // Lot 3 Sanrio Store Japanese street-style exterior decor (Sakura tree, Jihanki vending machine, Tōrō stone lanterns, Welcome stand, Postbox & planters)
    { id: 'sanrio_sakura_l', x: 1020, y: 852, groundY: 1012, canvas: cherryBlossom },
    { id: 'sanrio_vending_r', x: 1408, y: 922, groundY: 1010, canvas: buildSanrioJapaneseVendingProp() },
    { id: 'sanrio_toro_l', x: 1070, y: 1014, groundY: 1080, canvas: buildJapaneseToroLanternProp() },
    { id: 'sanrio_planter_l', x: 1113, y: 1026, groundY: 1078, canvas: buildSanrioPlanterProp() },
    { id: 'sanrio_board_l', x: 1179, y: 1018, groundY: 1068, canvas: buildSanrioWelcomeStandProp() },
    { id: 'sanrio_postbox_r', x: 1305, y: 1014, groundY: 1068, canvas: buildJapanesePostboxProp() },
    { id: 'sanrio_planter_r', x: 1344, y: 1026, groundY: 1078, canvas: buildSanrioPlanterProp() },
    { id: 'sanrio_toro_r', x: 1412, y: 1014, groundY: 1080, canvas: buildJapaneseToroLanternProp() },

    // Lot 4 Quán Xá non-sittable luxury European marble bistro sets, menu easel & flanking Phượng/Bàng trees
    { id: 'restaurant_patio_set_l', x: 1618, y: 1010, groundY: 1078, canvas: buildEuropeanPatioTableSetProp('left') },
    { id: 'restaurant_menu_l', x: 1740, y: 1022, groundY: 1072, canvas: buildRestaurantMenuEaselProp() },
    { id: 'restaurant_patio_set_r', x: 1872, y: 1010, groundY: 1078, canvas: buildEuropeanPatioTableSetProp('right') },
    { id: 'restaurant_phuong_l', x: 1488, y: 828, groundY: 972, canvas: phuongTreeHD },
    { id: 'restaurant_bang_r', x: 1986, y: 868, groundY: 1016, canvas: bangTree },

    // Lot 5 Quầy Nâng Cấp flanking hibiscus blooms & front daisies
    { id: 'upgrade_flower_l', x: 2206, y: 928, groundY: 988, canvas: hibiscusRed },
    { id: 'upgrade_flower_r', x: 2594, y: 928, groundY: 988, canvas: hibiscusPeach },
    { id: 'upgrade_daisy_l', x: 2248, y: 1032, groundY: 1078, canvas: daisyMini },
    { id: 'upgrade_daisy_r', x: 2584, y: 1032, groundY: 1078, canvas: daisyMini },

    // Tiệm Nội Thất (left of Trạm Thú Cưng) lush trees, planters & outdoor display furniture
    {
      id: 'furniture_store_tree_l',
      x: 64,
      y: 526,
      groundY: 682,
      canvas: buildFurnitureStoreTreeProp('left'),
    },
    {
      id: 'furniture_store_tree_r',
      x: 368,
      y: 534,
      groundY: 682,
      canvas: buildFurnitureStoreTreeProp('right'),
    },
    {
      id: 'furniture_store_lounge_l',
      x: 85,
      y: 670,
      groundY: 758,
      canvas: buildFurnitureStoreOutdoorLoungeProp(),
    },
    {
      id: 'furniture_store_planter_l',
      x: 162,
      y: 706,
      groundY: 756,
      canvas: buildFurnitureStorePlanterProp(0),
    },
    {
      id: 'furniture_store_planter_r',
      x: 306,
      y: 706,
      groundY: 756,
      canvas: buildFurnitureStorePlanterProp(1),
    },
    {
      id: 'furniture_store_display_r',
      x: 362,
      y: 686,
      groundY: 758,
      canvas: buildFurnitureStoreSideDisplayProp(),
    },

    // Trạm Thú Cưng surrounding Pixel HD Phượng tree, stone rockery lantern, flowers & yellow bell trellis
    { id: 'pet_tree_l', x: 426, y: 526, groundY: 670, canvas: phuongTreeHD },
    { id: 'flower_patch_pet_l', x: 448, y: 636, groundY: 700, canvas: flowerHydrangea },
    { id: 'trellis_pet_l', x: 442, y: 650, groundY: 758, canvas: trellisYellowBell },
    { id: 'pet_rockery_r', x: 944, y: 552, groundY: 632, canvas: rockeryLantern },
    { id: 'hibiscus_pet_r', x: 952, y: 630, groundY: 684, canvas: hibiscusRed },
    { id: 'flower_patch_pet_r', x: 944, y: 684, groundY: 754, canvas: flowerSunflower },

    // Đồ Chơi & Phụ Kiện surrounding balloons, Giraffe mascot, pinwheels & accessory display stand
    { id: 'toy_balloons_left', x: 1054, y: 566, groundY: 686, canvas: toyBalloonsLeft },
    { id: 'toy_giraffe_mascot', x: 1316, y: 618, groundY: 742, canvas: giraffeMascot },
    { id: 'toy_pinwheels_right', x: 1396, y: 592, groundY: 696, canvas: toyPinwheelsRight },
    { id: 'toy_balloons_right', x: 1396, y: 642, groundY: 758, canvas: toyBalloonsRight },

    // Miễu plaza: uncluttered walkway, wooden crates & burlap sacks flanking Order Board, rockery lantern
    { id: 'hibiscus_mieu_l', x: 1492, y: 702, groundY: 756, canvas: hibiscusRed },
    { id: 'crates_board_l', x: 1492, y: 640, groundY: 700, canvas: cratesSacksLeft },
    { id: 'crates_board_r', x: 1746, y: 646, groundY: 700, canvas: cratesSacksRight },
    { id: 'rockery_mieu_e', x: 2056, y: 526, groundY: 606, canvas: rockeryLantern },
    { id: 'flower_patch_mieu_r', x: 2060, y: 626, groundY: 684, canvas: flowerHydrangea },

    // Tiệm Tóc Chị Hai: Pixel HD Cherry Blossom tree (left) & Sittable Parasol Seat (pole behind player, dome above!)
    { id: 'cherry_blossom_salon_l', x: 2180, y: 524, groundY: 684, canvas: cherryBlossom },
    { id: 'parasol_seat_base_r', x: 2602, y: 564, groundY: 680, canvas: parasolBase },
    { id: 'parasol_seat_canopy_r', x: 2594, y: 536, groundY: 694, canvas: parasolCanopy },
    { id: 'flower_patch_salon_l', x: 2192, y: 696, groundY: 754, canvas: flowerRoseGarden },
    { id: 'flower_patch_salon_r', x: 2602, y: 696, groundY: 754, canvas: flowerHydrangea },

    // Sài Gòn Tân Thời bamboo clump, hydrangea/rose gardens, bougainvillea trellis & vintage bicycle (clear of East 1)
    { id: 'bamboo_boutique_l', x: 2728, y: 542, groundY: 626, canvas: bambooClump },
    { id: 'flower_patch_boutique_l', x: 2726, y: 626, groundY: 684, canvas: flowerHydrangea },
    { id: 'hibiscus_boutique_l', x: 2728, y: 702, groundY: 756, canvas: hibiscusRed },
    { id: 'boutique_trellis_r', x: 3102, y: 522, groundY: 630, canvas: trellisBougainvillea },
    { id: 'bicycle_boutique_r', x: 3122, y: 640, groundY: 684, canvas: bicycle },
    { id: 'flower_patch_boutique_r', x: 3106, y: 696, groundY: 754, canvas: flowerRoseGarden },

    // Trạm Y Tế: vibrant purple Bằng Lăng tree on left, Pixel HD Cây Bàng on right & Pixel HD Cây Phượng at bare NE lawn
    { id: 'bang_lang_clinic_l', x: 3178, y: 524, groundY: 684, canvas: bangLangTree },
    { id: 'clinic_tree_r', x: 3550, y: 530, groundY: 678, canvas: bangTree },
    { id: 'lot1_east_phuong', x: 4096, y: 526, groundY: 670, canvas: phuongTreeHD },
    { id: 'flower_patch_clinic_l', x: 3202, y: 696, groundY: 754, canvas: flowerHydrangea },
    { id: 'flower_patch_clinic_r', x: 3598, y: 684, groundY: 754, canvas: flowerSunflower },

    // Quầy Bán Cần Câu yard: fruit stall, horizontal billiard-style multi-rod rack, twin fish drying racks & coastal flora
    { id: 'fruit_stall_tackle', x: 3714, y: 828, groundY: 898, canvas: fruitStall },
    { id: 'horizontal_rod_rack_tackle', x: 3826, y: 826, groundY: 914, canvas: horizontalRodRack },
    { id: 'fish_rack_tackle_ne', x: 3992, y: 836, groundY: 928, canvas: fishRackYard },
    { id: 'hibiscus_tackle_l', x: 3696, y: 1020, groundY: 1074, canvas: hibiscusRed },
    { id: 'jars_tackle_l', x: 3702, y: 974, groundY: 1014, canvas: waterJars },
    { id: 'fish_rack_tackle', x: 4016, y: 980, groundY: 1072, canvas: fishRackRiver },
    { id: 'hibiscus_tackle_e', x: 4186, y: 1022, groundY: 1076, canvas: hibiscusPeach },

    // Riverside mooring posts & low bank sedges along the south grassy bank (never occluding promenade walkers!)
    { id: 'sedge_river_1', x: 684, y: 1122, groundY: 1152, canvas: lowSedge },
    { id: 'sedge_river_2', x: 1184, y: 1122, groundY: 1152, canvas: lowSedge },
    { id: 'mooring_west', x: 1620, y: 1102, groundY: 1152, canvas: mooring },
    { id: 'mooring_dock_l', x: 2040, y: 1102, groundY: 1152, canvas: mooring },
    { id: 'mooring_dock_r', x: 2292, y: 1102, groundY: 1152, canvas: mooring },
    { id: 'sedge_river_3', x: 2784, y: 1122, groundY: 1152, canvas: lowSedge },
    { id: 'sedge_river_4', x: 3250, y: 1122, groundY: 1152, canvas: lowSedge },
    { id: 'mooring_tackle', x: 3840, y: 1102, groundY: 1152, canvas: mooring },

    // Pixel HD White Daisy Bushes in open grassy pockets (above Oxcart, around town & riverside — NEVER in Lots 1..7!)
    { id: 'daisy_board_nw', x: 1502, y: 522, groundY: 566, canvas: daisyMini },
    { id: 'daisy_board_ne', x: 1730, y: 520, groundY: 564, canvas: daisyMini },
    { id: 'daisy_ox_1', x: 1804, y: 514, groundY: 566, canvas: daisyFull },
    { id: 'daisy_ox_2', x: 1906, y: 516, groundY: 560, canvas: daisyMini },
    { id: 'daisy_ox_3', x: 1986, y: 514, groundY: 566, canvas: daisyFull },
    { id: 'daisy_pot_sw', x: 42, y: 716, groundY: 766, canvas: daisyFull },
    { id: 'daisy_toy_sw', x: 1052, y: 704, groundY: 748, canvas: daisyMini },
    { id: 'daisy_salon_ne', x: 2616, y: 518, groundY: 562, canvas: daisyMini },
    { id: 'daisy_clinic_nw', x: 3206, y: 512, groundY: 556, canvas: daisyMini },
    { id: 'daisy_forge_ne', x: 328, y: 852, groundY: 896, canvas: daisyMini },
    { id: 'daisy_tackle_nw', x: 3704, y: 910, groundY: 954, canvas: daisyMini },
    { id: 'daisy_tackle_e', x: 4050, y: 926, groundY: 978, canvas: daisyFull },
    { id: 'daisy_h1_e', x: 576, y: 418, groundY: 462, canvas: daisyMini },
    { id: 'daisy_mieu_l', x: 1628, y: 410, groundY: 462, canvas: daisyFull },
    { id: 'daisy_mieu_r', x: 1978, y: 416, groundY: 460, canvas: daisyMini },
    { id: 'daisy_gate_r', x: 2292, y: 414, groundY: 458, canvas: daisyMini },
    { id: 'daisy_h4_l', x: 2986, y: 412, groundY: 464, canvas: daisyFull },
    { id: 'daisy_h5_e', x: 4020, y: 420, groundY: 464, canvas: daisyMini },
    { id: 'daisy_river_1', x: 904, y: 1102, groundY: 1154, canvas: daisyFull },
    { id: 'daisy_river_2', x: 1414, y: 1110, groundY: 1154, canvas: daisyMini },
    { id: 'daisy_river_3', x: 2524, y: 1102, groundY: 1154, canvas: daisyFull },
    { id: 'daisy_river_4', x: 3044, y: 1110, groundY: 1154, canvas: daisyMini },
    { id: 'daisy_river_5', x: 3544, y: 1102, groundY: 1154, canvas: daisyFull }
  );

  // Warm Countryside Lantern Posts (cleanly placed on street corners & built plots, clear of Lots 1..7 and Park Gate front)
  for (const [lx, ly] of [
    [442, 766],
    [1492, 766],
    [3218, 766],
    [100, 1084],
    [3710, 1084],
  ]) {
    props.push({
      id: `lantern_${lx}_${ly}`,
      x: lx,
      y: ly - 92,
      groundY: ly,
      canvas: countrysideLantern,
    });
  }

  // Rustic Wooden Utility/Lamp Poles along village lane intersections (strictly clear of Lots 1..7, NS lanes & Park Gate)
  for (const [px, py] of [
    [1056, 766],
    [2734, 766],
    [3644, 766],
    [396, 1094],
    [3644, 1094],
  ]) {
    props.push({
      id: `wood_pole_${px}_${py}`,
      x: px,
      y: py - 110,
      groundY: py,
      canvas: woodenPole,
    });
  }

  props.sort((a, b) => a.groundY - b.groundY);
  return { groundTiles, props };
}

export function releaseXomCuiWorld(world: BakedXomCuiWorld | null | undefined): void {
  if (!world) return;
  for (const tile of world.groundTiles) {
    tile.canvas.width = 0;
    tile.canvas.height = 0;
  }
  for (const prop of world.props) {
    if (prop.canvas.width > 0) {
      prop.canvas.width = 0;
      prop.canvas.height = 0;
    }
  }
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
  viewW: number,
  lowQuality = false
) {
  if (!lowQuality) {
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
