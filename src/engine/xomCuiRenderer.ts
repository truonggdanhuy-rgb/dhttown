import {
  PIER_WALK_RECT,
  POT_SHOP_STALL,
  RIVER_SHORE_Y,
  RIVER_TOP_Y,
  RoofAntennaType,
  VillageHouseSpec,
  XOM_CUI_H,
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

  const brickA = '#E5AF95';
  const brickB = '#DCA388';
  const brickHi = '#F0C2AB';
  const mortar = '#C78E74';
  const curb = '#DDD0BA';
  const curbDark = '#B4A28A';

  // Stone border curb
  ctx.fillStyle = curbDark;
  ctx.fillRect(x1, y1, w, h);
  ctx.fillStyle = curb;
  ctx.fillRect(x1 + 2, y1 + 2, w - 4, h - 4);

  // Soft brick rows inside
  const ix1 = x1 + 4;
  const iy1 = y1 + 4;
  const ix2 = x2 - 4;
  const iy2 = y2 - 4;

  ctx.fillStyle = mortar;
  ctx.fillRect(ix1, iy1, ix2 - ix1, iy2 - iy1);

  const rowH = 10;
  const brickW = 22;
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

  // Soft water shadow under pier
  ctx.fillStyle = 'rgba(30, 106, 142, 0.42)';
  ctx.fillRect(pr.x1 - 6, pr.y1 + 26, w + 12, h - 10);

  // Timber frame & planks
  ctx.fillStyle = '#5D3A21';
  ctx.fillRect(pr.x1, pr.y1, w, h);

  for (let py = pr.y1 + 4; py < pr.y2 - 4; py += 10) {
    ctx.fillStyle = '#B87E4B';
    ctx.fillRect(pr.x1 + 4, py, w - 8, 8);
    ctx.fillStyle = '#D49B65';
    ctx.fillRect(pr.x1 + 4, py, w - 8, 2);
  }

  // Side rails
  ctx.fillStyle = '#85532E';
  ctx.fillRect(pr.x1 + 2, pr.y1, 6, h);
  ctx.fillRect(pr.x2 - 8, pr.y1, 6, h);

  // Mooring pilings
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
// GROUND LAYER: Integrates x_m_c_i_975b90d4.png at crisp 2x (4334 x 1450)
// =========================================================================

const BG_IMAGE_URL = './assets/aistudio/x_m_c_i_975b90d4.png';

function drawCongLangSignboard(ctx: CanvasRenderingContext2D) {
  // Cleanly cover old misspelled signboard pixels between the two cream pillars
  const bx = 2054;
  const by = 170;
  const bw = 232;
  const bh = 34;

  // Base warm mahogany wood tone matching x_m_c_i_975b90d4.png
  ctx.fillStyle = '#6E3824';
  ctx.fillRect(bx, by, bw, bh);

  // Subtle top recess shadow & warm wood bevel
  ctx.fillStyle = '#572B1B';
  ctx.fillRect(bx, by, bw, 2);
  ctx.fillRect(bx, by, 2, bh);
  ctx.fillRect(bx + bw - 2, by, 2, bh);
  ctx.fillStyle = '#844830';
  ctx.fillRect(bx + 2, by + bh - 2, bw - 4, 2);

  // Faint horizontal wood grain streaks for natural integration
  ctx.fillStyle = 'rgba(148, 86, 56, 0.28)';
  ctx.fillRect(bx + 8, by + 7, 94, 2);
  ctx.fillRect(bx + 124, by + 11, 92, 2);
  ctx.fillRect(bx + 18, by + 23, 140, 2);
  ctx.fillStyle = 'rgba(62, 28, 16, 0.28)';
  ctx.fillRect(bx + 54, by + 15, 118, 2);
  ctx.fillRect(bx + 12, by + 28, 198, 1);

  // Crisp, standard Vietnamese serif lettering ("XÓM CỦI")
  ctx.save();
  ctx.font = 'bold 20px "Times New Roman", Georgia, "Noto Serif", serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const chars = ['X', 'Ó', 'M', ' ', 'C', 'Ủ', 'I'];
  const tracking = 2;
  const widths = chars.map((ch) =>
    ch === ' ' ? 9 : ctx.measureText(ch).width
  );
  const totalW =
    widths.reduce((acc, w) => acc + w, 0) + tracking * (chars.length - 1);

  let curX = Math.round(bx + bw / 2 - totalW / 2);
  const cy = Math.round(by + bh / 2 + 2);

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch !== ' ') {
      // Engraved dark shadow for high legibility
      ctx.fillStyle = '#38180C';
      ctx.fillText(ch, curX + 1, cy + 1);
      // Warm gilded cream ink matching traditional gate plaque
      ctx.fillStyle = '#FFF2C2';
      ctx.fillText(ch, curX, cy);
    }
    curX += widths[i] + tracking;
  }
  ctx.restore();
}

function paintVillageOverlaysOnGround(ctx: CanvasRenderingContext2D) {
  ctx.imageSmoothingEnabled = false;

  // Replace misspelled Cổng Làng plaque text with crisp "XÓM CỦI"
  drawCongLangSignboard(ctx);

  // Soft sun-faded light brick entrance pads in front of the 3 houses
  drawSoftBrickCourtyard(ctx, 256, 444, 502, 474);
  drawSoftBrickCourtyard(ctx, 2652, 408, 2920, 444);
  drawSoftBrickCourtyard(ctx, 4020, 444, 4246, 474);

  // Clean wooden boat dock extending into the river below Cổng Làng
  drawWoodenBoatDock(ctx);
}

const TILE_W = Math.ceil(XOM_CUI_W / 2); // 2167px (< 4096px GPU max texture limit)

function buildGroundTiles(onImageReady?: () => void): HTMLCanvasElement[] {
  const tileLeft = createCanvas(TILE_W, XOM_CUI_H);
  const tileRight = createCanvas(XOM_CUI_W - TILE_W, XOM_CUI_H);
  const tiles = [tileLeft, tileRight];

  const drawFallback = (ctx: CanvasRenderingContext2D, w: number) => {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#9ED8F8';
    ctx.fillRect(0, 0, w, 240);
    ctx.fillStyle = '#6DC454';
    ctx.fillRect(0, 240, w, RIVER_SHORE_Y - 240);
    ctx.fillStyle = '#DFC66C';
    ctx.fillRect(0, 440, w, 56);
    ctx.fillStyle = '#C9A86A';
    ctx.fillRect(0, RIVER_SHORE_Y, w, RIVER_TOP_Y - RIVER_SHORE_Y);
    ctx.fillStyle = '#4CB3D8';
    ctx.fillRect(0, RIVER_TOP_Y, w, XOM_CUI_H - RIVER_TOP_Y);
  };

  drawFallback(tileLeft.getContext('2d')!, tileLeft.width);
  drawFallback(tileRight.getContext('2d')!, tileRight.width);

  const img = new Image();
  img.onload = () => {
    // Compose overlays on a temporary scratch context per tile so every tile stays <= 2167px wide
    const lCtx = tileLeft.getContext('2d')!;
    lCtx.imageSmoothingEnabled = false;
    lCtx.clearRect(0, 0, tileLeft.width, XOM_CUI_H);
    lCtx.drawImage(
      img,
      0,
      0,
      img.width / 2,
      img.height,
      0,
      0,
      tileLeft.width,
      XOM_CUI_H
    );
    paintVillageOverlaysOnGround(lCtx);

    const rCtx = tileRight.getContext('2d')!;
    rCtx.imageSmoothingEnabled = false;
    rCtx.clearRect(0, 0, tileRight.width, XOM_CUI_H);
    rCtx.drawImage(
      img,
      img.width / 2,
      0,
      img.width - img.width / 2,
      img.height,
      0,
      0,
      tileRight.width,
      XOM_CUI_H
    );
    rCtx.save();
    rCtx.translate(-TILE_W, 0);
    paintVillageOverlaysOnGround(rCtx);
    rCtx.restore();

    onImageReady?.();
  };
  img.src = BG_IMAGE_URL;

  return tiles;
}

// =========================================================================
// LARGE CRISP ROOFTOP TV ANTENNA ("Ăng-ten xương cá") & SATELLITE DISH ("Chảo vệ tinh")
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
    // Sturdy vertical galvanized mast
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ax - 2, 10, 5, 56);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(ax - 1, 11, 3, 54);
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(ax - 1, 11, 1, 54);

    // Roof anchor bracket
    ctx.fillStyle = '#334155';
    ctx.fillRect(ax - 6, 61, 13, 5);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(ax - 5, 62, 11, 3);

    // Wide horizontal Yagi boom
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ax - 28, 16, 56, 5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(ax - 27, 17, 54, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(ax - 27, 17, 54, 1);

    // Prominent fishbone cross-elements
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

    // Center dipole box
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ax - 4, 14, 9, 9);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(ax - 3, 15, 7, 7);
  } else {
    // Large Parabolic Satellite Dish ("Chảo vệ tinh")
    const dir = isRight ? -1 : 1;
    // Mast & mounting base
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(ax - 2, 34, 6, 32);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(ax - 1, 35, 4, 30);
    ctx.fillStyle = '#334155';
    ctx.fillRect(ax - 7, 61, 15, 5);

    const cx = ax + dir * 2;
    const cy = 24;
    const tilt = isRight ? 0.35 : -0.35;

    // Outer dark rim oval
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 16, tilt, 0, Math.PI * 2);
    ctx.fill();

    // Bright metallic dish face
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 20, 14, tilt, 0, Math.PI * 2);
    ctx.fill();

    // Inner concave shading
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.ellipse(cx + dir * 2, cy + 2, 15, 10, tilt, 0, Math.PI * 2);
    ctx.fill();

    // Specular rim highlight
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(cx - dir * 5, cy - 4, 8, 5, tilt, 0, Math.PI * 2);
    ctx.fill();

    // LNB feedhorn tripod arm & red signal cap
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
// CLEAN VIETNAMESE HOUSE RENDERER (No bar blocking facade, soft plinth, larger antenna)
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

  // Propped bamboo-stick wooden shutter windows (completely unobstructed)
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

  // Clean small shop sign & jars for quan_nuoc without any blocking horizontal bar!
  if (spec.style === 'quan_nuoc') {
    drawOutlineRect(ctx, doorX + 6, wallY + 4, 42, 11, '#A62B22', '#3A1810');
    ctx.fillStyle = '#FDE047';
    ctx.fillRect(doorX + 11, wallY + 8, 32, 3);
    drawOutlineRect(ctx, wallX + 14, spec.h - 30, 32, 12, '#8A542D', '#38200E');
    drawOutlineRect(ctx, wallX + 17, spec.h - 37, 8, 8, '#38BDF8', '#1E3A5F');
    drawOutlineRect(ctx, wallX + 27, spec.h - 37, 8, 8, '#F472B6', '#4A1530');
    drawOutlineRect(ctx, wallX + 37, spec.h - 36, 7, 7, '#FACC15', '#4A3808');
  }

  // Large clear rooftop antenna / satellite dish behind ridge
  drawRoofAntenna(ctx, spec.w, spec.antenna);

  // Main Terracotta Roof
  drawTileRoof(ctx, 4, roofTopY, spec.w - 8, 66, spec.roofHex);

  return c;
}

// =========================================================================
// TALL, LUSH VIETNAMESE PALMS & BANANA CLUMPS ("Cây dừa, cây cau, bụi chuối cao đẹp")
// =========================================================================

function buildTallCoconutTree(): HTMLCanvasElement {
  // Tall graceful coconut palm (180 x 268) towering high above village houses!
  const g = new PixelGrid(180, 268);
  g.ellipse(84, 254, 30, 9, [26, 62, 22], 60);

  const trunkTopY = 64;
  const trunkBotY = 254;
  let crownX = 96;

  // Curved ringed coconut trunk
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

  // Sweeping multi-tiered palm fronds with serrated hanging leaflets
  const drawCoconutFrond = (
    dirX: number,
    dirY: number,
    len: number,
    droop: number,
    isBack: boolean
  ) => {
    const leafOutline: RGB = [22, 68, 22];
    const leafDark: RGB = isBack ? [38, 126, 40] : [52, 158, 48];
    const leafMid: RGB = isBack ? [58, 160, 54] : [88, 198, 68];
    const leafBright: RGB = isBack ? [92, 194, 72] : [142, 232, 96];

    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const fx = Math.round(crownX + dirX * s);
      const fy = Math.round(trunkTopY + dirY * s * 0.72 + t * t * droop);

      // Leaflet length peaks mid-frond
      const leaflet = Math.max(2, Math.round(Math.sin(t * Math.PI) * 14));
      g.px(fx, fy - 2, leafOutline);
      g.px(fx, fy - 1, leafBright);
      g.px(fx, fy, leafMid);

      // Feathered drooping leaflets every 2px for authentic palm silhouette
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

  // Back/upper fronds
  drawCoconutFrond(-0.42, -0.95, 48, 22, true);
  drawCoconutFrond(0.42, -0.95, 48, 22, true);
  drawCoconutFrond(-0.88, -0.68, 64, 34, true);
  drawCoconutFrond(0.88, -0.68, 64, 34, true);

  // Lush foreground sweeping fronds
  drawCoconutFrond(-1.0, -0.22, 74, 40, false);
  drawCoconutFrond(1.0, -0.22, 74, 40, false);
  drawCoconutFrond(-0.76, 0.16, 60, 32, false);
  drawCoconutFrond(0.76, 0.16, 60, 32, false);

  // Cluster of coconuts nestled beneath crown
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
  // Tall slender elegant Areca palm ("Cây cau cao thanh mảnh", 136 x 256)
  const g = new PixelGrid(136, 256);
  g.ellipse(68, 244, 20, 7, [24, 58, 20], 60);

  const topY = 58;
  const botY = 244;
  const cx = 68;

  // Straight segmented slender trunk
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

  // Smooth green crownshaft ("bẹ cau") at top of trunk
  g.rect(cx - 4, topY, 9, 20, [32, 82, 34]);
  g.rect(cx - 3, topY + 1, 7, 18, [84, 174, 68]);
  g.rect(cx - 2, topY + 1, 2, 18, [132, 216, 98]);

  // Bright areca nut cluster ("buồng cau") hanging under crownshaft
  for (const [ax, ay] of [
    [cx - 8, topY + 18],
    [cx - 5, topY + 23],
    [cx + 6, topY + 19],
    [cx + 8, topY + 24],
  ]) {
    g.ellipse(ax, ay, 3, 4, [28, 72, 24]);
    g.ellipse(ax, ay, 2, 3, [120, 208, 56]);
  }

  // Feathery upright & arching areca fronds
  const drawArecaFrond = (dirX: number, dirY: number, len: number, droop: number) => {
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const fx = Math.round(cx + dirX * s);
      const fy = Math.round(topY + dirY * s * 0.78 + t * t * droop);
      const leaflet = Math.max(1, Math.round(Math.sin(t * Math.PI) * 10));
      g.px(fx, fy - 1, [24, 72, 24]);
      g.px(fx, fy, [136, 228, 92]);
      for (let d = 1; d <= leaflet; d++) {
        g.px(
          fx + Math.round(dirX * d * 0.2),
          fy + d,
          d === leaflet ? [24, 72, 24] : [68, 178, 58]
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
  // Lush tall banana clump with broad leaves & hanging banana bunch (144 x 154)
  const g = new PixelGrid(144, 154);
  g.ellipse(72, 140, 44, 11, [22, 54, 18], 62);

  // Two thick overlapping green pseudostems
  g.rect(54, 66, 15, 74, [34, 76, 26]);
  g.rect(56, 68, 11, 70, [104, 168, 66]);
  g.rect(57, 68, 4, 70, [136, 204, 88]);

  g.rect(74, 76, 13, 64, [34, 76, 26]);
  g.rect(76, 78, 9, 60, [88, 152, 56]);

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
      // Natural tropical split notch at 60% length
      const isSplit = s > len * 0.56 && s < len * 0.62;
      for (let dy = -halfH; dy <= halfH; dy++) {
        if (isSplit && dy > 2) continue;
        const edge = Math.abs(dy) === halfH;
        g.px(
          lx,
          ly + dy,
          edge ? [28, 78, 28] : dy < 0 ? [128, 224, 90] : [76, 186, 58]
        );
      }
      g.px(lx, ly, [172, 242, 124]);
    }
  };

  drawBroadBananaLeaf(62, 68, -1, 56, 26);
  drawBroadBananaLeaf(74, 68, 1, 56, 26);
  drawBroadBananaLeaf(64, 58, -1, 48, 36);
  drawBroadBananaLeaf(72, 58, 1, 48, 36);
  drawBroadBananaLeaf(66, 54, -1, 30, 44);
  drawBroadBananaLeaf(70, 54, 1, 30, 44);

  // Hanging banana bunch ("buồng chuối") & burgundy banana blossom ("bắp chuối")
  g.rect(65, 68, 5, 18, [46, 98, 34]);
  for (let row = 0; row < 3; row++) {
    const by = 72 + row * 6;
    g.ellipse(66, by, 7, 3, [34, 72, 22]);
    g.ellipse(66, by, 6, 2, row === 0 ? [220, 214, 74] : [142, 212, 66]);
  }
  // Red-purple banana flower bud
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

function buildPotShopStall(): HTMLCanvasElement {
  const w = POT_SHOP_STALL.w;
  const h = POT_SHOP_STALL.h;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Soft ground shadow
  ctx.fillStyle = 'rgba(20, 48, 18, 0.28)';
  ctx.fillRect(4, h - 10, w - 8, 10);

  // Wooden back posts
  drawOutlineRect(ctx, 10, 26, 8, h - 32, '#8F5732', '#3B2010');
  drawOutlineRect(ctx, w - 18, 26, 8, h - 32, '#8F5732', '#3B2010');

  // Wooden signboard ("TIỆM CHẬU")
  drawOutlineRect(ctx, 14, 2, w - 28, 20, '#6E3824', '#38180C');
  ctx.font = 'bold 11px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#38180C';
  ctx.fillText('TIỆM CHẬU', w / 2 + 1, 13);
  ctx.fillStyle = '#FFF2C2';
  ctx.fillText('TIỆM CHẬU', w / 2, 12);

  // Striped bamboo/terracotta awning roof
  ctx.fillStyle = '#3B2010';
  ctx.fillRect(2, 22, w - 4, 20);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#D95B38' : '#FAF3DC';
    ctx.fillRect(4 + i * 15, 24, 15, 16);
  }
  ctx.fillStyle = '#B84224';
  ctx.fillRect(4, 38, w - 8, 3);

  // Front wooden counter & display shelf
  drawOutlineRect(ctx, 8, 54, w - 16, 36, '#B87B48', '#3B2010');
  ctx.fillStyle = '#D99E67';
  ctx.fillRect(10, 56, w - 20, 4);
  ctx.fillStyle = '#8F5732';
  ctx.fillRect(10, 72, w - 20, 2);

  // Display 3 miniature sample pots on the counter
  // 1) Terracotta pot
  drawOutlineRect(ctx, 20, 42, 14, 13, '#D25E32', '#3B2010');
  ctx.fillStyle = '#4B2A1A';
  ctx.fillRect(22, 43, 10, 3);
  // 2) Blue-white porcelain pot
  drawOutlineRect(ctx, 51, 41, 14, 14, '#E8EEF5', '#273549');
  ctx.fillStyle = '#3B6FD4';
  ctx.fillRect(54, 48, 8, 4);
  // 3) Gold pot
  drawOutlineRect(ctx, 82, 42, 14, 13, '#E04338', '#3B2010');
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(83, 43, 12, 3);

  return c;
}

export function buildXomCuiWorld(onReady?: () => void): BakedXomCuiWorld {
  const tiles = buildGroundTiles(onReady);
  const groundTiles: GroundTile[] = [
    { x: 0, canvas: tiles[0] },
    { x: TILE_W, canvas: tiles[1] },
  ];
  const props: WorldProp[] = [];

  // 1. Large, clear Rooftop TV Antennas & Satellite Dishes on the 3 houses in x_m_c_i_975b90d4.png
  const yagiRight = buildRoofAntennaSprite('yagi_right', 1);
  const yagiLeft = buildRoofAntennaSprite('yagi_left', 1);
  const dishRight = buildRoofAntennaSprite('dish_right', 1);

  props.push(
    // House 1 (West): Yagi fishbone TV antenna on roof ridge (y=264)
    { id: 'ant_house1', x: 430, y: 204, groundY: 452, canvas: yagiRight },
    // House 2 (Center-Right): Satellite dish on roof ridge (y=188)
    { id: 'dish_house2', x: 2838, y: 128, groundY: 438, canvas: dishRight },
    // House 3 (Far-Right): Yagi fishbone TV antenna on roof ridge (y=270)
    { id: 'ant_house3', x: 4022, y: 210, groundY: 454, canvas: yagiLeft }
  );

  // 2. Tall, lush Coconut, Areca & Banana trees flanking the houses
  const coconut = buildTallCoconutTree();
  const areca = buildTallArecaTree();
  const banana = buildLushBananaClump();

  props.push(
    // Left & Right of House 1 (West)
    { id: 'west_banana', x: 84, y: 316, groundY: 458, canvas: banana },
    { id: 'west_coconut', x: 500, y: 206, groundY: 462, canvas: coconut },

    // Left & Right of House 2 (Center-Right)
    { id: 'mid_areca', x: 2476, y: 210, groundY: 456, canvas: areca },
    { id: 'mid_coconut', x: 2918, y: 206, groundY: 460, canvas: coconut },

    // Left of House 3 (Far-Right)
    { id: 'east_coconut', x: 3846, y: 206, groundY: 462, canvas: coconut },
    { id: 'east_banana', x: 3768, y: 320, groundY: 464, canvas: banana },

    // Rough "Tiệm chậu" stall on the far left edge of Xóm Củi
    {
      id: 'pot_shop_stall',
      x: POT_SHOP_STALL.x,
      y: POT_SHOP_STALL.y,
      groundY: POT_SHOP_STALL.groundY,
      canvas: buildPotShopStall(),
    }
  );

  props.sort((a, b) => a.groundY - b.groundY);
  return { groundTiles, props };
}

// =========================================================================
// SUBTLE RIVER ANIMATION (Gentle ripples & 2x wooden sampans on bottom river)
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

  // Moored wooden sampan beside dock
  const boat1Bob = Math.round(Math.sin(tick * 0.0024) * 2);
  drawPixelSampan(ctx, 2248, 1218 + boat1Bob, false);

  // Two boats cruising smoothly across the wide river
  const boat2X = 520 + ((tick * 0.014) % 1400);
  const boat2Bob = Math.round(Math.cos(tick * 0.0022) * 2);
  drawPixelSampan(ctx, boat2X, 1294 + boat2Bob, true);

  const boat3X = 3680 - ((tick * 0.012) % 1200);
  const boat3Bob = Math.round(Math.sin(tick * 0.002 + 1.1) * 2);
  drawPixelSampan(ctx, boat3X, 1348 + boat3Bob, false);
}
