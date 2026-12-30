import {
  DESERT_DECORS,
  DESERT_H,
  DESERT_NATIVE_H,
  DESERT_NATIVE_W,
  DESERT_OASIS,
  DESERT_ORE_NODES,
  DESERT_SCALE,
  DESERT_W,
  DesertDecorKind,
  OreNodeSize,
  OreNodeSpec,
  OreNodeVisualKind,
} from './desertWorld';

export interface DesertProp {
  id: string;
  x: number;
  y: number;
  groundY: number;
  canvas: HTMLCanvasElement;
}

export interface BakedDesertWorld {
  groundTiles: { x: number; canvas: HTMLCanvasElement }[];
  props: DesertProp[];
  oreSpritesActive: Record<string, HTMLCanvasElement>;
  oreSpritesDepleted: Record<OreNodeSize, HTMLCanvasElement>;
}

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Fast deterministic integer hash for crisp micro-dither without grid artifacts
function hash2d(x: number, y: number): number {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

type RGB = readonly [number, number, number];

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

  hasAlpha(x: number, y: number): boolean {
    const ix = x | 0;
    const iy = y | 0;
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return false;
    return this.data[(iy * this.w + ix) * 4 + 3] > 200;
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

  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rgb: RGB,
    alpha = 255
  ) {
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

  polygon(pts: ReadonlyArray<readonly [number, number]>, rgb: RGB, alpha = 255) {
    if (pts.length < 3) return;
    let minY = this.h;
    let maxY = -1;
    for (const pt of pts) {
      if (!pt) continue;
      const py = pt[1];
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const yStart = Math.max(0, Math.floor(minY));
    const yEnd = Math.min(this.h - 1, Math.ceil(maxY));

    for (let y = yStart; y <= yEnd; y++) {
      const scanY = y + 0.49;
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i];
        const [x2, y2] = pts[(i + 1) % pts.length];
        if ((y1 <= scanY && y2 > scanY) || (y2 <= scanY && y1 > scanY)) {
          const t = (scanY - y1) / (y2 - y1);
          xs.push(x1 + t * (x2 - x1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(0, Math.round(xs[i]));
        const x1 = Math.min(this.w - 1, Math.round(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          this.px(x, y, rgb, alpha);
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

  // Adds a crisp 1px dark silhouette around opaque sprite pixels (for sharp Pixel HD read!)
  applyOutline(outlineRgb: RGB, minY = 0) {
    const w = this.w;
    const h = this.h;
    const solid = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (this.data[(y * w + x) * 4 + 3] >= 220) {
          solid[y * w + x] = 1;
        }
      }
    }
    for (let y = Math.max(0, minY); y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (solid[y * w + x]) continue;
        const n =
          (x > 0 && solid[y * w + x - 1]) ||
          (x < w - 1 && solid[y * w + x + 1]) ||
          (y > 0 && solid[(y - 1) * w + x]) ||
          (y < h - 1 && solid[(y + 1) * w + x]);
        if (n) {
          this.px(x, y, outlineRgb, 255);
        }
      }
    }
  }

  toScaledCanvas(scale = DESERT_SCALE): HTMLCanvasElement {
    const native = createCanvas(this.w, this.h);
    native.getContext('2d')!.putImageData(this.imgData, 0, 0);
    const out = createCanvas(this.w * scale, this.h * scale);
    const ctx = out.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(native, 0, 0, out.width, out.height);
    return out;
  }
}

// =========================================================================
// 1. WARM SUNLIT PIXEL HD DESERT TERRAIN (ZERO CHECKERBOARD ARTIFACTS!)
// =========================================================================

function buildDesertRoadMask(nw: number, nh: number): Uint8Array {
  const maskCanvas = createCanvas(nw, nh);
  const mCtx = maskCanvas.getContext('2d')!;
  mCtx.clearRect(0, 0, nw, nh);
  mCtx.fillStyle = '#FFFFFF';
  mCtx.strokeStyle = '#FFFFFF';
  mCtx.lineCap = 'round';
  mCtx.lineJoin = 'round';

  // Main winding canyon trail crossing East-West smoothly
  mCtx.lineWidth = 22;
  mCtx.beginPath();
  mCtx.moveTo(92, 412);
  mCtx.quadraticCurveTo(320, 428, 560, 404);
  mCtx.quadraticCurveTo(720, 392, 920, 414);
  mCtx.quadraticCurveTo(1160, 426, 1348, 396);
  mCtx.stroke();

  // North spur around Mesa rocks -> Center Quarry -> East Ore Ridge
  mCtx.lineWidth = 17;
  mCtx.beginPath();
  mCtx.moveTo(220, 412);
  mCtx.quadraticCurveTo(234, 286, 404, 272);
  mCtx.quadraticCurveTo(600, 260, 740, 276);
  mCtx.quadraticCurveTo(960, 288, 1188, 280);
  mCtx.stroke();

  // South dune trail loop
  mCtx.lineWidth = 17;
  mCtx.beginPath();
  mCtx.moveTo(350, 414);
  mCtx.quadraticCurveTo(464, 578, 720, 568);
  mCtx.quadraticCurveTo(960, 560, 1214, 588);
  mCtx.stroke();

  // Center crossroads spur connecting spawn (720, 410) north-south & around the Oasis
  mCtx.lineWidth = 18;
  mCtx.beginPath();
  mCtx.moveTo(720, 276);
  mCtx.quadraticCurveTo(714, 410, 724, 568);
  mCtx.moveTo(932, 416);
  mCtx.quadraticCurveTo(1022, 444, 1114, 410);
  mCtx.stroke();

  // Natural crossroads clearing at player arrival point (x=720, y=410 native)
  mCtx.beginPath();
  mCtx.ellipse(720, 410, 42, 24, 0, 0, Math.PI * 2);
  mCtx.fill();

  const data = mCtx.getImageData(0, 0, nw, nh).data;
  const raw = new Uint8Array(nw * nh);
  for (let i = 0; i < raw.length; i++) {
    raw[i] = data[i * 4 + 3] > 110 ? 1 : 0;
  }

  // Organic wobble & wind-blown sand nibbling on road edges (matches Xóm Củi smoothness)
  const out = new Uint8Array(nw * nh);
  for (let y = 176; y < nh - 52; y++) {
    for (let x = 36; x < nw - 36; x++) {
      const idx = y * nw + x;
      const wobX = Math.round(Math.sin(y * 0.085 + x * 0.025) * 2.2);
      const wobY = Math.round(Math.cos(x * 0.075 + y * 0.03) * 1.8);
      const sx = Math.max(0, Math.min(nw - 1, x + wobX));
      const sy = Math.max(0, Math.min(nh - 1, y + wobY));

      let onRoad = raw[sy * nw + sx] === 1;
      const isEdge =
        onRoad &&
        (!raw[sy * nw + Math.max(0, sx - 2)] ||
          !raw[sy * nw + Math.min(nw - 1, sx + 2)] ||
          !raw[Math.max(0, sy - 2) * nw + sx] ||
          !raw[Math.min(nh - 1, sy + 2) * nw + sx]);

      const h = hash2d(x, y);
      if (isEdge && h < 0.36) {
        onRoad = false;
      } else if (!onRoad && h > 0.94) {
        const near =
          raw[sy * nw + Math.max(0, sx - 3)] ||
          raw[sy * nw + Math.min(nw - 1, sx + 3)] ||
          raw[Math.max(0, sy - 3) * nw + sx] ||
          raw[Math.min(nh - 1, sy + 3) * nw + sx];
        if (near) onRoad = true;
      }
      out[idx] = onRoad ? 1 : 0;
    }
  }
  return out;
}

function drawBakedOasisOnGround(g: PixelGrid) {
  const cx = Math.round(DESERT_OASIS.cx / DESERT_SCALE); // 1023
  const cy = Math.round(DESERT_OASIS.cy / DESERT_SCALE); // 384
  const rx = Math.round(DESERT_OASIS.rx / DESERT_SCALE); // 73
  const ry = Math.round(DESERT_OASIS.ry / DESERT_SCALE); // 34

  const wetSandDark: RGB = [184, 132, 76];
  const wetSandLight: RGB = [204, 152, 92];
  const grassDark: RGB = [96, 146, 62];
  const grassMid: RGB = [126, 178, 78];
  const grassHi: RGB = [156, 206, 98];
  const waterRim: RGB = [126, 212, 208];
  const waterShallow: RGB = [84, 192, 198];
  const waterMid: RGB = [52, 156, 174];
  const waterDeep: RGB = [34, 118, 142];
  const waterHeart: RGB = [25, 92, 118];

  // Organic crescent-kidney spring contour (zero flat concentric ellipses!)
  const minX = Math.max(0, cx - rx - 34);
  const maxX = Math.min(g.w - 1, cx + rx + 34);
  const minY = Math.max(170, cy - ry - 26);
  const maxY = Math.min(g.h - 56, cy + ry + 24);

  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      const dx = (px - cx) / rx;
      const dy = (py - cy) / ry;
      const ang = Math.atan2(dy, dx);
      // Kidney indentation at bottom-center + natural asymmetric coastline
      const indent =
        Math.exp(-Math.pow(dx * 1.6, 2)) * (dy > 0 ? 0.18 : 0.08);
      const wobble =
        1 +
        0.09 * Math.sin(ang * 3 + 0.7) +
        0.05 * Math.cos(ang * 5 - 0.5) -
        indent;
      const d = Math.hypot(dx, dy) / wobble;
      const n = hash2d(px, py);

      // Lush grassy patches hugging north & northeast banks
      const lushZone = dy < 0.25 && dx > -0.85 && dx < 0.95;
      if (d > 1.04 && d <= 1.28 && lushZone) {
        const grassReach = 1.22 + 0.08 * Math.sin(ang * 7);
        if (d <= grassReach) {
          g.px(px, py, n < 0.35 ? grassDark : n < 0.8 ? grassMid : grassHi);
          continue;
        }
      }

      if (d <= 1.14 && d > 1.0) {
        g.px(px, py, n < 0.55 ? wetSandLight : wetSandDark);
      } else if (d <= 1.0 && d > 0.94) {
        g.px(px, py, lushZone && n < 0.55 ? grassDark : wetSandDark);
      } else if (d <= 0.94 && d > 0.86) {
        g.px(px, py, n < 0.32 ? waterRim : waterShallow);
      } else if (d <= 0.86 && d > 0.64) {
        g.px(px, py, waterShallow);
      } else if (d <= 0.64 && d > 0.4) {
        g.px(px, py, n < 0.12 ? waterShallow : waterMid);
      } else if (d <= 0.4 && d > 0.22) {
        g.px(px, py, waterDeep);
      } else if (d <= 0.22) {
        g.px(px, py, waterHeart);
      }
    }
  }

  // Natural faceted sandstone pebbles & mossy stones scattered organically (NOT 4 cloned circles!)
  const shoreStones: Array<[number, number, number, number]> = [
    [cx - 56, cy - 18, 6, 4],
    [cx - 48, cy - 22, 4, 3],
    [cx + 46, cy - 20, 7, 4],
    [cx + 55, cy - 14, 4, 3],
    [cx + 62, cy + 8, 5, 3],
    [cx - 62, cy + 10, 6, 4],
    [cx - 26, cy + 28, 5, 3],
    [cx + 22, cy + 26, 6, 3],
  ];
  for (const [sx, sy, sr, sh] of shoreStones) {
    g.polygon(
      [
        [sx - sr, sy + 1],
        [sx - Math.round(sr * 0.6), sy - sh],
        [sx + Math.round(sr * 0.5), sy - sh + 1],
        [sx + sr, sy + 2],
        [sx + 1, sy + sh],
      ],
      [96, 68, 48]
    );
    g.polygon(
      [
        [sx - sr + 1, sy],
        [sx - Math.round(sr * 0.5), sy - sh + 1],
        [sx + Math.round(sr * 0.4), sy - sh + 1],
        [sx + sr - 1, sy + 1],
      ],
      [176, 134, 96]
    );
    g.rect(sx - Math.round(sr * 0.4), sy - sh + 1, sr, 1, [212, 174, 128]);
  }

  // Oasis water-lily pads & tiny pink desert lotus blooms
  for (const [lx, ly, hasBloom] of [
    [cx - 32, cy - 4, true],
    [cx - 20, cy + 12, false],
    [cx + 28, cy + 6, true],
    [cx + 40, cy - 8, false],
  ] as const) {
    g.ellipse(lx, ly, 6, 4, [42, 112, 54]);
    g.ellipse(lx, ly - 1, 5, 3, [86, 166, 78]);
    g.px(lx + 3, ly, waterMid);
    if (hasBloom) {
      g.ellipse(lx, ly - 3, 3, 2, [238, 146, 174]);
      g.px(lx, ly - 4, [252, 224, 136]);
    }
  }

  // Small desert reed/grass tufts along edge (1-2px high, baked cleanly on ground)
  for (const [rx0, ry0] of [
    [cx - 68, cy - 4],
    [cx - 34, cy - 30],
    [cx + 12, cy - 32],
    [cx + 66, cy - 6],
  ]) {
    for (let b = -2; b <= 2; b++) {
      g.line(rx0 + b, ry0 + 2, rx0 + b * 2, ry0 - 5 - (Math.abs(b) % 2) * 2, [82, 142, 56]);
    }
    g.px(rx0 - 2, ry0 - 6, [138, 92, 48]);
    g.px(rx0 + 2, ry0 - 7, [138, 92, 48]);
  }
}

function drawDesertGroundBaked(): HTMLCanvasElement {
  const nw = DESERT_NATIVE_W; // 1440
  const nh = DESERT_NATIVE_H; // 720
  const g = new PixelGrid(nw, nh);

  // 1. Clear warm turquoise desert sky & distant canyon silhouette (y = 0..24 native)
  const skyTop: RGB = [110, 198, 224];
  const skyMid: RGB = [156, 222, 236];
  const skyHorizon: RGB = [244, 214, 168];
  for (let y = 0; y < 28; y++) {
    const col = y < 9 ? skyTop : y < 18 ? skyMid : skyHorizon;
    g.rect(0, y, nw, 1, col);
  }

  // Distant warm lavender-terracotta mesa horizon silhouettes
  for (let x = 0; x < nw; x++) {
    const table =
      14 +
      Math.round(Math.sin(x * 0.011) * 4 + Math.cos(x * 0.027) * 2);
    const stepMesa = ((x / 64) | 0) % 3 === 1 ? -3 : 0;
    const mesaTop = Math.max(6, table + stepMesa);
    for (let y = mesaTop; y < 28; y++) {
      g.px(x, y, y < mesaTop + 2 ? [216, 142, 102] : [188, 114, 82]);
    }
  }

  // 2. Stratified Sunlit Red-Orange Sandstone Canyon Cliff Wall (y = 22..166 native)
  const cliffTopHi: RGB = [238, 174, 112];
  const cliffTerrace: RGB = [214, 126, 74];
  const cliffStrataA: RGB = [194, 102, 56];
  const cliffStrataB: RGB = [166, 80, 44];
  const cliffShadow: RGB = [126, 56, 32];
  const cliffCrack: RGB = [88, 38, 22];

  for (let x = 0; x < nw; x++) {
    const ridgeTop = Math.round(
      24 +
        Math.sin(x * 0.015) * 6 +
        Math.cos(x * 0.043) * 3 +
        (((x / 48) | 0) % 4 === 2 ? -5 : 0)
    );
    const cliffBot = Math.round(
      164 + Math.sin(x * 0.024) * 3 + Math.cos(x * 0.07) * 2
    );

    const verticalCrevice =
      ((x + Math.round(Math.sin(x * 0.08) * 3)) % 39) < 2;

    for (let y = ridgeTop; y <= cliffBot; y++) {
      const h = hash2d(x, y);
      const bandPhase = (y + Math.round(Math.sin(x * 0.03) * 3)) % 22;

      if (y <= ridgeTop + 3) {
        g.px(x, y, cliffTopHi);
      } else if (y >= cliffBot - 4) {
        g.px(x, y, y >= cliffBot - 1 ? [146, 102, 62] : cliffCrack);
      } else if (y >= cliffBot - 9) {
        g.px(x, y, cliffShadow);
      } else if (verticalCrevice && h < 0.72) {
        g.px(x, y, cliffCrack);
      } else if (bandPhase < 4) {
        g.px(x, y, h < 0.25 ? cliffTopHi : cliffTerrace);
      } else if (bandPhase < 11) {
        g.px(x, y, h < 0.18 ? cliffStrataB : cliffStrataA);
      } else if (bandPhase < 15) {
        g.px(x, y, h < 0.22 ? cliffShadow : cliffStrataB);
      } else {
        g.px(x, y, h < 0.28 ? cliffTerrace : cliffStrataA);
      }
    }
  }

  // 3. Organic Winding Canyon Trails Mask
  const roadMask = buildDesertRoadMask(nw, nh);

  // 4. Warm Sunlit Golden-Ochre Sand Dunes (ZERO square patches / ZERO checkerboard!)
  // Carefully balanced: warm golden-ochre — noticeably lighter & sunnier than mud-brown, yet rich & grounded!
  const sandRim: RGB = [238, 198, 142];
  const sandCrest: RGB = [230, 185, 126];
  const sandBase: RGB = [219, 170, 110];
  const sandMid: RGB = [207, 155, 95];
  const sandShade: RGB = [192, 140, 82];
  const sandDeep: RGB = [178, 126, 72];

  const roadCenter: RGB = [238, 199, 144];
  const roadEdge: RGB = [228, 183, 125];
  const roadPebble: RGB = [194, 142, 86];
  const pebbleLight: RGB = [242, 212, 166];
  const clayPan: RGB = [202, 152, 98];
  const clayCrack: RGB = [166, 116, 68];

  for (let y = 162; y < nh; y++) {
    for (let x = 0; x < nw; x++) {
      // Skip where solid northern cliff above cliffBot already painted
      const cliffBot = Math.round(
        164 + Math.sin(x * 0.024) * 3 + Math.cos(x * 0.07) * 2
      );
      if (y < cliffBot) continue;

      const idx = y * nw + x;
      const n = hash2d(x, y);

      if (roadMask[idx] === 1) {
        const isBorder =
          roadMask[y * nw + Math.max(0, x - 2)] === 0 ||
          roadMask[y * nw + Math.min(nw - 1, x + 2)] === 0 ||
          roadMask[Math.max(0, y - 2) * nw + x] === 0 ||
          roadMask[Math.min(nh - 1, y + 2) * nw + x] === 0;
        if (n > 0.986) {
          g.px(x, y, roadPebble);
        } else if (n < 0.012) {
          g.px(x, y, pebbleLight);
        } else {
          g.px(x, y, isBorder ? roadEdge : roadCenter);
        }
        continue;
      }

      // Smooth sweeping desert dunes + gentle wind ripples (continuous trig, zero grid tiles!)
      const duneWave =
        Math.sin(x * 0.01 + Math.sin(y * 0.016) * 1.35) * 0.55 +
        Math.cos(x * 0.0055 - y * 0.013 + Math.sin(x * 0.0035) * 1.9) * 0.45;

      const windRipple = Math.sin(x * 0.036 + y * 0.145 + duneWave * 2.2);
      const val = duneWave * 0.78 + windRipple * 0.22 + (n - 0.5) * 0.12;

      // Scattered natural cracked desert hardpan flats in dune hollows
      const panNoise =
        Math.sin(x * 0.019 + 1.2) * Math.cos(y * 0.024 - 0.8);
      if (panNoise > 0.72 && duneWave < -0.1) {
        const crackLine =
          Math.abs(Math.sin(x * 0.23 + y * 0.17)) < 0.07 ||
          Math.abs(Math.cos(x * 0.15 - y * 0.26)) < 0.06;
        g.px(x, y, crackLine ? clayCrack : clayPan);
        continue;
      }

      if (val > 0.58) {
        g.px(x, y, sandRim);
      } else if (val > 0.26) {
        g.px(x, y, sandCrest);
      } else if (val > -0.08) {
        g.px(x, y, sandBase);
      } else if (val > -0.38) {
        g.px(x, y, sandMid);
      } else if (val > -0.66) {
        g.px(x, y, sandShade);
      } else {
        g.px(x, y, sandDeep);
      }

      // Delicate single-pixel sand pebbles & tiny sunlit mica flecks
      if (n > 0.9965) {
        g.px(x, y, pebbleLight);
      } else if (n < 0.0028) {
        g.px(x, y, [148, 98, 54]);
      }
    }
  }

  // 5. Bake the Oasis Lagoon cleanly onto the ground (NEVER covers characters!)
  drawBakedOasisOnGround(g);

  // 6. Western, Eastern & Southern Sandstone Rim Framing
  for (let y = 160; y < nh; y++) {
    const leftEdge = Math.round(46 + Math.sin(y * 0.026) * 7 + Math.cos(y * 0.07) * 3);
    const rightEdge = Math.round(
      nw - 46 + Math.cos(y * 0.024) * 7 + Math.sin(y * 0.06) * 3
    );
    for (let x = 0; x < leftEdge; x++) {
      const n = hash2d(x, y);
      const col =
        x > leftEdge - 3
          ? cliffCrack
          : x > leftEdge - 9
            ? cliffTopHi
            : n < 0.35
              ? cliffStrataB
              : cliffStrataA;
      g.px(x, y, col);
    }
    for (let x = rightEdge; x < nw; x++) {
      const n = hash2d(x, y);
      const col =
        x < rightEdge + 3
          ? cliffCrack
          : x < rightEdge + 9
            ? cliffTopHi
            : n < 0.35
              ? cliffStrataB
              : cliffStrataA;
      g.px(x, y, col);
    }
  }

  for (let x = 0; x < nw; x++) {
    const rimY = Math.round(
      nh - 48 + Math.sin(x * 0.024) * 5 + Math.cos(x * 0.062) * 3
    );
    for (let y = rimY; y < nh; y++) {
      const d = y - rimY;
      const n = hash2d(x, y);
      const band = (y + Math.round(Math.sin(x * 0.04) * 2)) % 14;
      if (d <= 2) {
        g.px(x, y, cliffTopHi);
      } else if (d <= 5) {
        g.px(x, y, cliffTerrace);
      } else if (band < 4) {
        g.px(x, y, cliffShadow);
      } else {
        g.px(x, y, n < 0.3 ? cliffStrataB : cliffStrataA);
      }
    }
  }

  return g.toScaledCanvas(DESERT_SCALE);
}

// =========================================================================
// 2. ORGANIC PIXEL HD BAOBABS & OASIS DATE PALMS (NO GEOMETRIC BLOBS!)
// =========================================================================

function buildBaobabTreeProp(style: 'majestic' | 'gnarled'): HTMLCanvasElement {
  const gw = style === 'majestic' ? 176 : 164;
  const gh = style === 'majestic' ? 156 : 148;
  const g = new PixelGrid(gw, gh);
  const cx = Math.round(gw / 2);
  const baseY = gh - 16;

  // Soft desert ground shadow
  g.ellipse(cx, baseY + 4, 56, 9, [132, 86, 46], 85);

  const barkOut: RGB = [62, 34, 18];
  const barkDeep: RGB = [104, 62, 34];
  const barkMid: RGB = [142, 88, 48];
  const barkHi: RGB = [178, 118, 68];
  const barkSun: RGB = [202, 142, 86];

  const trunkTopY = style === 'majestic' ? 68 : 64;
  const leanX = style === 'majestic' ? 0 : -4;

  // 1. Gnarled buttress roots gripping the sand
  const rootOffsets = style === 'majestic'
    ? [-24, -13, -3, 9, 22]
    : [-22, -10, 4, 18];
  for (let i = 0; i < rootOffsets.length; i++) {
    const rx = cx + rootOffsets[i];
    const startX = cx + Math.round(rootOffsets[i] * 0.45);
    g.line(startX, baseY - 12, rx, baseY + 3, barkOut, 6);
    g.line(startX, baseY - 12, rx, baseY + 2, i < 2 ? barkHi : barkMid, 4);
  }

  // 2. Organic gently tapered bottle trunk with textured bark & knot hollow
  for (let y = trunkTopY; y <= baseY; y++) {
    const t = (y - trunkTopY) / (baseY - trunkTopY);
    const bulge = Math.sin(t * Math.PI * 0.85) * 6;
    const flare = t > 0.76 ? Math.pow((t - 0.76) / 0.24, 1.5) * 14 : 0;
    const halfW = Math.round(12 + bulge + flare);
    const curX = Math.round(cx + leanX * (1 - t));

    g.rect(curX - halfW - 1, y, halfW * 2 + 3, 1, barkOut);
    for (let x = curX - halfW; x <= curX + halfW; x++) {
      const rxNorm = (x - (curX - halfW)) / Math.max(1, halfW * 2);
      const n = hash2d(x, y);
      const groove = Math.sin((x - curX) * 0.45 + Math.sin(y * 0.14) * 1.4);
      let col: RGB = barkMid;
      if (rxNorm < 0.18) {
        col = groove > 0.2 ? barkSun : barkHi;
      } else if (rxNorm < 0.48) {
        col = groove < -0.45 && n < 0.6 ? barkDeep : barkHi;
      } else if (rxNorm < 0.78) {
        col = groove < -0.35 ? barkDeep : barkMid;
      } else {
        col = barkDeep;
      }
      g.px(x, y, col);
    }
  }

  // Natural tree hollow scar on trunk
  g.ellipse(cx + 2, baseY - 26, 4, 6, barkOut);
  g.ellipse(cx + 2, baseY - 26, 2, 4, [42, 22, 12]);

  // 3. Organic twisting primary & secondary branches (NO rigid straight sticks!)
  const branches: Array<[number, number, number, number, number]> =
    style === 'majestic'
      ? [
          [cx - 10, trunkTopY + 4, cx - 44, trunkTopY - 14, 7],
          [cx - 44, trunkTopY - 14, cx - 58, trunkTopY - 22, 4],
          [cx - 6, trunkTopY + 2, cx - 22, trunkTopY - 22, 6],
          [cx, trunkTopY, cx + 4, trunkTopY - 26, 6],
          [cx + 8, trunkTopY + 2, cx + 28, trunkTopY - 22, 6],
          [cx + 10, trunkTopY + 5, cx + 46, trunkTopY - 12, 7],
          [cx + 46, trunkTopY - 12, cx + 58, trunkTopY - 20, 4],
        ]
      : [
          [cx - 12, trunkTopY + 4, cx - 48, trunkTopY - 10, 7],
          [cx - 8, trunkTopY + 1, cx - 24, trunkTopY - 24, 6],
          [cx - 2, trunkTopY, cx + 10, trunkTopY - 28, 6],
          [cx + 6, trunkTopY + 4, cx + 40, trunkTopY - 16, 7],
          [cx + 40, trunkTopY - 16, cx + 54, trunkTopY - 24, 4],
        ];

  for (const [x0, y0, x1, y1, th] of branches) {
    g.line(x0, y0, x1, y1, barkOut, th + 2);
    g.line(x0, y0, x1, y1, barkDeep, th);
    g.line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, barkMid, Math.max(2, th - 2));
  }

  // 4. Lush Organic Multi-Tuft Canopy (18 jagged leafy clusters with micro-leaf silhouettes!)
  const leafOut: RGB = [34, 64, 24];
  const leafDark: RGB = [62, 108, 42];
  const leafMid: RGB = [94, 148, 56];
  const leafBright: RGB = [132, 186, 74];
  const leafSun: RGB = [166, 212, 98];

  const tufts: Array<[number, number, number, number]> =
    style === 'majestic'
      ? [
          [cx - 58, 48, 19, 13],
          [cx - 38, 42, 23, 15],
          [cx - 46, 54, 18, 11],
          [cx - 18, 34, 25, 16],
          [cx + 4, 28, 28, 17],
          [cx + 28, 35, 24, 15],
          [cx + 50, 44, 21, 14],
          [cx + 60, 52, 17, 11],
          [cx - 24, 48, 24, 13],
          [cx + 2, 46, 28, 14],
          [cx + 30, 49, 22, 13],
          [cx - 8, 20, 22, 13],
          [cx + 16, 22, 20, 12],
        ]
      : [
          [cx - 54, 46, 18, 12],
          [cx - 34, 38, 22, 14],
          [cx - 14, 28, 24, 15],
          [cx + 8, 22, 26, 16],
          [cx + 32, 32, 22, 14],
          [cx + 52, 42, 19, 13],
          [cx - 28, 50, 20, 12],
          [cx + 2, 42, 26, 14],
          [cx + 26, 46, 22, 12],
          [cx - 4, 16, 20, 12],
        ];

  // Draw irregular leaf-dithered canopy onto mask first, then shade top-left -> bottom-right!
  const cMask = new Uint8Array(gw * gh);
  for (const [tx, ty, rx, ry] of tufts) {
    const x0 = Math.max(2, tx - rx - 3);
    const x1 = Math.min(gw - 3, tx + rx + 3);
    const y0 = Math.max(2, ty - ry - 3);
    const y1 = Math.min(gh - 3, ty + ry + 3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - tx) / rx;
        const dy = (y - ty) / ry;
        const ang = Math.atan2(dy, dx);
        const leafBumps = 1 + 0.14 * Math.sin(ang * 7 + tx) + 0.08 * Math.cos(ang * 11);
        const d = Math.hypot(dx, dy) / leafBumps;
        if (d <= 0.96 || (d <= 1.06 && hash2d(x, y) > 0.45)) {
          cMask[y * gw + x] = 1;
        }
      }
    }
  }

  for (let y = 1; y < gh - 1; y++) {
    for (let x = 1; x < gw - 1; x++) {
      if (cMask[y * gw + x]) {
        const n = hash2d(x, y);
        // Compute local tuft lightness
        let bestTop = 9;
        for (const [tx, ty, rx, ry] of tufts) {
          const d = Math.hypot((x - tx) / rx, (y - ty) / ry);
          if (d < 1.08) {
            const relY = (y - ty) / ry;
            const relX = (x - tx) / rx;
            const score = relY * 0.72 + relX * 0.35 + d * 0.25;
            if (score < bestTop) bestTop = score;
          }
        }
        if (bestTop < -0.18 && n > 0.22) {
          g.px(x, y, n > 0.72 ? leafSun : leafBright);
        } else if (bestTop < 0.22) {
          g.px(x, y, n > 0.78 ? leafBright : leafMid);
        } else if (bestTop < 0.56) {
          g.px(x, y, n > 0.65 ? leafMid : leafDark);
        } else {
          g.px(x, y, leafDark);
        }
      } else {
        const edge =
          cMask[y * gw + x - 1] ||
          cMask[y * gw + x + 1] ||
          cMask[(y - 1) * gw + x] ||
          cMask[(y + 1) * gw + x];
        if (edge) {
          g.px(x, y, leafOut);
        }
      }
    }
  }

  // Little hanging cream-amber Baobab seed pods under branches
  const pods = style === 'majestic'
    ? [[cx - 46, 62], [cx - 24, 60], [cx + 22, 60], [cx + 46, 61]]
    : [[cx - 40, 58], [cx - 16, 56], [cx + 36, 57]];
  for (const [px, py] of pods) {
    g.rect(px, py - 3, 1, 4, barkOut);
    g.rect(px - 1, py + 1, 3, 5, barkOut);
    g.rect(px, py + 2, 1, 3, [196, 168, 96]);
  }

  return g.toScaledCanvas(DESERT_SCALE);
}

function buildDatePalmProp(variant: 'tall' | 'lean'): HTMLCanvasElement {
  const gw = 78;
  const gh = 112;
  const g = new PixelGrid(gw, gh);
  const cx = variant === 'tall' ? 38 : 34;
  const topY = 26;
  const botY = 104;

  g.ellipse(cx, botY + 2, 15, 4, [120, 80, 44], 75);

  let crownX = cx;
  const dir = variant === 'tall' ? 1 : -1;
  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const curve = Math.sin(t * Math.PI * 0.9) * (variant === 'tall' ? 7 : 11) * dir;
    const tx = Math.round(cx + curve - dir * t * 3);
    if (y === topY) crownX = tx;
    const hw = Math.round(2 + t * 2.2);
    g.rect(tx - hw - 1, y, hw * 2 + 3, 1, [54, 34, 18]);
    const ring = (y - topY) % 5 < 2;
    g.rect(tx - hw, y, hw * 2 + 1, 1, ring ? [118, 80, 46] : [162, 114, 72]);
    g.rect(tx - hw, y, Math.max(1, hw), 1, ring ? [146, 102, 62] : [192, 142, 94]);
  }

  const drawFrond = (dx: number, dy: number, len: number, droop: number, back: boolean) => {
    const out: RGB = [26, 62, 24];
    const dark: RGB = back ? [46, 112, 42] : [58, 138, 52];
    const mid: RGB = back ? [72, 146, 56] : [96, 174, 70];
    const hi: RGB = back ? [102, 174, 78] : [136, 206, 92];

    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const fx = Math.round(crownX + dx * s);
      const fy = Math.round(topY + dy * s * 0.75 + t * t * droop);
      const blade = Math.max(1, Math.round(Math.sin(t * Math.PI) * 7));
      g.px(fx, fy - 1, out);
      g.px(fx, fy, hi);
      for (let d = 1; d <= blade; d++) {
        if (s % 2 === 1 && d === blade) continue;
        g.px(
          fx + Math.round(dx * d * 0.2),
          fy + d,
          d === blade ? out : d < blade * 0.5 ? mid : dark
        );
      }
    }
  };

  drawFrond(-0.4, -0.95, 24, 10, true);
  drawFrond(0.4, -0.95, 24, 10, true);
  drawFrond(-0.88, -0.62, 31, 15, true);
  drawFrond(0.88, -0.62, 31, 15, true);
  drawFrond(-1.0, -0.18, 34, 19, false);
  drawFrond(1.0, -0.18, 34, 19, false);
  drawFrond(-0.72, 0.22, 27, 14, false);
  drawFrond(0.72, 0.22, 27, 14, false);

  // Golden desert date fruit clusters under crown
  for (const [dx, dy] of [[-4, 4], [4, 5], [-1, 7]]) {
    g.ellipse(crownX + dx, topY + dy, 3, 3, [96, 52, 18]);
    g.ellipse(crownX + dx, topY + dy, 2, 2, [216, 152, 46]);
  }

  return g.toScaledCanvas(DESERT_SCALE);
}

// =========================================================================
// 3. MULTI-TYPE CACTI, BARREL CACTI, AGAVE & DIVERSE DESERT SHRUBS
// =========================================================================

function paintSaguaroStem(
  g: PixelGrid,
  cx: number,
  topY: number,
  botY: number,
  halfW: number,
  leftArmY?: number,
  rightArmY?: number,
  bloomColor?: RGB
) {
  const out: RGB = [24, 54, 28];
  const cDark: RGB = [42, 98, 50];
  const cMid: RGB = [66, 142, 70];
  const cLight: RGB = [102, 178, 92];
  const cHi: RGB = [142, 210, 118];
  const spine: RGB = [238, 224, 168];

  const drawRibbedCol = (x: number, y: number, hw: number) => {
    for (let px = x - hw; px <= x + hw; px++) {
      const rel = (px - x) / Math.max(1, hw);
      const rib = Math.abs(px - x) % 2 === 1;
      let col = cMid;
      if (rel < -0.45) col = rib ? cHi : cLight;
      else if (rel < 0.25) col = rib ? cLight : cMid;
      else col = rib ? cDark : cMid;
      g.px(px, y, col);
    }
  };

  // Main column
  for (let y = topY; y <= botY; y++) {
    const capT = y - topY;
    const hw = capT === 0 ? Math.max(2, halfW - 2) : capT === 1 ? Math.max(2, halfW - 1) : halfW;
    g.rect(cx - hw - 1, y, hw * 2 + 3, 1, out);
    drawRibbedCol(cx, y, hw);
    if ((y - topY) % 4 === 2) {
      g.px(cx - hw - 1, y, spine);
      g.px(cx + hw + 1, y, spine);
    }
  }
  g.rect(cx - Math.max(2, halfW - 2), topY - 1, Math.max(4, (halfW - 2) * 2 + 1), 1, out);

  // Curved Saguaro Arms
  const drawArm = (side: -1 | 1, joinY: number, armLen: number, armUp: number) => {
    const ahw = Math.max(2, halfW - 1);
    const elbowX = cx + side * (halfW + armLen);
    // Horizontal elbow segment
    const xStart = Math.min(cx + side * halfW, elbowX);
    const xEnd = Math.max(cx + side * halfW, elbowX);
    for (let x = xStart; x <= xEnd; x++) {
      g.rect(x, joinY - ahw - 1, 1, ahw * 2 + 3, out);
      for (let dy = -ahw; dy <= ahw; dy++) {
        g.px(x, joinY + dy, dy < 0 ? cLight : dy === 0 ? cMid : cDark);
      }
    }
    // Vertical ascending arm
    const aTop = joinY - armUp;
    for (let y = aTop; y <= joinY + ahw; y++) {
      const cap = y === aTop ? Math.max(1, ahw - 1) : ahw;
      g.rect(elbowX - cap - 1, y, cap * 2 + 3, 1, out);
      drawRibbedCol(elbowX, y, cap);
      if ((y - aTop) % 4 === 1) {
        g.px(elbowX + side * (cap + 1), y, spine);
      }
    }
    g.rect(elbowX - Math.max(1, ahw - 1), aTop - 1, Math.max(2, (ahw - 1) * 2 + 1), 1, out);

    if (bloomColor) {
      g.rect(elbowX - 1, aTop - 3, 3, 2, bloomColor);
      g.px(elbowX, aTop - 4, [252, 232, 128]);
    }
  };

  if (leftArmY !== undefined) {
    drawArm(-1, leftArmY, 7 + (halfW % 2) * 2, 16 + (halfW % 2) * 4);
  }
  if (rightArmY !== undefined) {
    drawArm(1, rightArmY, 6 + (halfW % 2) * 2, 14 + (halfW % 2) * 3);
  }

  if (bloomColor) {
    g.rect(cx - 2, topY - 3, 4, 2, bloomColor);
    g.px(cx, topY - 4, [252, 232, 128]);
  }
}

function buildSaguaroClusterProp(mode: 'cluster3' | 'twin' | 'tall'): HTMLCanvasElement {
  const gw = mode === 'cluster3' ? 76 : mode === 'twin' ? 56 : 44;
  const gh = mode === 'cluster3' ? 84 : mode === 'twin' ? 76 : 78;
  const g = new PixelGrid(gw, gh);
  const botY = gh - 10;

  // Sandy pebble base mound
  g.ellipse(Math.round(gw / 2), botY + 2, Math.round(gw * 0.38), 5, [152, 108, 64], 125);
  g.ellipse(Math.round(gw / 2), botY + 1, Math.round(gw * 0.28), 3, [202, 154, 96]);

  if (mode === 'cluster3') {
    // 3 Saguaros growing together with varied heights & blossoms!
    paintSaguaroStem(g, 19, 28, botY, 4, 48, undefined, [246, 206, 92]);
    paintSaguaroStem(g, 56, 36, botY + 1, 3, undefined, 54, [238, 118, 128]);
    paintSaguaroStem(g, 38, 12, botY + 2, 5, 34, 42, [248, 214, 104]);
  } else if (mode === 'twin') {
    paintSaguaroStem(g, 37, 28, botY + 1, 3, undefined, 46, [242, 134, 138]);
    paintSaguaroStem(g, 20, 12, botY, 4, 34, 42, [248, 214, 104]);
  } else {
    paintSaguaroStem(g, 22, 10, botY, 5, 34, 42, [244, 124, 132]);
  }

  // Tiny pebbles & desert grass tufts tucked at cactus roots
  g.rect(12, botY, 3, 2, [146, 104, 68]);
  g.rect(gw - 15, botY - 1, 4, 2, [134, 96, 62]);
  g.line(Math.round(gw * 0.28), botY + 1, Math.round(gw * 0.28) - 2, botY - 4, [118, 152, 68]);
  g.line(Math.round(gw * 0.72), botY + 1, Math.round(gw * 0.72) + 2, botY - 4, [118, 152, 68]);

  return g.toScaledCanvas(DESERT_SCALE);
}

function buildBarrelCactusClusterProp(): HTMLCanvasElement {
  const gw = 48;
  const gh = 38;
  const g = new PixelGrid(gw, gh);
  g.ellipse(24, 32, 19, 4, [138, 92, 52], 95);

  const drawBarrel = (cx: number, cy: number, rx: number, ry: number, flowerCol: RGB) => {
    const out: RGB = [26, 54, 28];
    const dark: RGB = [44, 102, 48];
    const mid: RGB = [72, 148, 68];
    const light: RGB = [114, 186, 92];
    const spine: RGB = [242, 220, 132];

    for (let y = cy - ry - 1; y <= cy + ry + 1; y++) {
      for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d > 1.14) continue;
        if (d > 0.98) {
          g.px(x, y, out);
          continue;
        }
        const rib = Math.abs(x - cx) % 3 === 0;
        if (rib && (y - cy) % 3 === 0) {
          g.px(x, y, spine);
        } else if (x - cx < -rx * 0.25 && y - cy < 0) {
          g.px(x, y, rib ? dark : light);
        } else {
          g.px(x, y, rib ? dark : mid);
        }
      }
    }
    // Crown flowers
    g.rect(cx - 2, cy - ry - 2, 5, 2, out);
    g.rect(cx - 1, cy - ry - 2, 3, 2, flowerCol);
    g.px(cx, cy - ry - 3, [252, 232, 134]);
  };

  drawBarrel(14, 23, 7, 7, [244, 198, 72]);
  drawBarrel(34, 24, 6, 6, [238, 104, 148]);
  drawBarrel(24, 25, 9, 8, [248, 126, 110]);

  return g.toScaledCanvas(DESERT_SCALE);
}

function buildPricklyPearLushProp(): HTMLCanvasElement {
  const gw = 48;
  const gh = 42;
  const g = new PixelGrid(gw, gh);
  g.ellipse(24, 36, 17, 4, [138, 92, 52], 90);

  const out: RGB = [26, 56, 30];
  const dark: RGB = [44, 104, 52];
  const mid: RGB = [76, 152, 74];
  const hi: RGB = [118, 192, 100];

  const pads: Array<[number, number, number, number]> = [
    [24, 28, 7, 8],
    [15, 21, 6, 7],
    [33, 22, 6, 7],
    [24, 15, 5, 6],
    [11, 13, 4, 5],
    [37, 14, 4, 5],
  ];
  for (const [px, py, rx, ry] of pads) g.ellipse(px, py, rx + 1, ry + 1, out);
  for (const [px, py, rx, ry] of pads) g.ellipse(px, py, rx, ry, dark);
  for (const [px, py, rx, ry] of pads) g.ellipse(px - 1, py - 1, rx - 1, ry - 1, mid);
  for (const [px, py, rx, ry] of pads) g.ellipse(px - 2, py - 2, Math.max(1, rx - 3), Math.max(1, ry - 3), hi);

  // Spine dots + magenta cactus pears
  for (const [fx, fy] of [[11, 8], [24, 9], [37, 9]]) {
    g.rect(fx - 1, fy - 2, 3, 3, [224, 66, 118]);
    g.px(fx, fy - 2, [252, 168, 198]);
  }
  return g.toScaledCanvas(DESERT_SCALE);
}

function buildAgaveRosetteProp(): HTMLCanvasElement {
  const gw = 44;
  const gh = 42;
  const g = new PixelGrid(gw, gh);
  const cx = 22;
  const cy = 32;
  g.ellipse(cx, cy + 3, 14, 4, [136, 92, 52], 80);

  const out: RGB = [28, 58, 52];
  const dark: RGB = [46, 104, 94];
  const mid: RGB = [76, 146, 130];
  const hi: RGB = [126, 192, 172];

  const blades: Array<[number, number, number]> = [
    [-16, -8, 3],
    [16, -8, 3],
    [-13, -15, 3],
    [13, -15, 3],
    [-8, -20, 3],
    [8, -20, 3],
    [-3, -24, 3],
    [3, -24, 3],
    [-11, -3, 3],
    [11, -3, 3],
    [0, -18, 4],
  ];

  for (const [dx, dy, th] of blades) {
    g.line(cx, cy, cx + dx, cy + dy, out, th + 2);
  }
  for (const [dx, dy, th] of blades) {
    g.line(cx, cy, cx + dx, cy + dy, dy < -14 ? mid : dark, th);
    g.line(cx, cy - 1, cx + Math.round(dx * 0.72), cy + Math.round(dy * 0.72), hi, 1);
    g.px(cx + dx, cy + dy, [232, 218, 164]);
  }

  return g.toScaledCanvas(DESERT_SCALE);
}

function buildDesertShrubProp(kind: 'sage' | 'bloom' | 'dry_thorn'): HTMLCanvasElement {
  const gw = 42;
  const gh = 34;
  const g = new PixelGrid(gw, gh);
  const cx = 21;
  const cy = 24;
  g.ellipse(cx, cy + 4, 14, 4, [136, 92, 52], 75);

  if (kind === 'dry_thorn') {
    const woodOut: RGB = [66, 40, 22];
    const woodMid: RGB = [132, 92, 54];
    const straw: RGB = [188, 152, 86];
    const strawHi: RGB = [218, 184, 114];
    const twigs = [
      [-12, -12], [-7, -16], [-2, -18], [4, -17], [10, -14], [13, -9], [-14, -6], [15, -5],
    ];
    for (const [dx, dy] of twigs) {
      g.line(cx, cy + 3, cx + dx, cy + dy, woodOut, 3);
    }
    for (const [dx, dy] of twigs) {
      g.line(cx, cy + 3, cx + dx, cy + dy, woodMid, 1);
      g.px(cx + dx, cy + dy, strawHi);
    }
    g.ellipse(cx - 5, cy - 3, 6, 4, straw);
    g.ellipse(cx + 5, cy - 2, 5, 4, straw);
    g.ellipse(cx, cy - 6, 6, 4, strawHi);
    return g.toScaledCanvas(DESERT_SCALE);
  }

  const out: RGB = kind === 'sage' ? [34, 62, 48] : [36, 64, 30];
  const dark: RGB = kind === 'sage' ? [68, 114, 92] : [64, 112, 48];
  const mid: RGB = kind === 'sage' ? [102, 154, 128] : [96, 152, 66];
  const hi: RGB = kind === 'sage' ? [144, 192, 166] : [138, 190, 92];

  // Woody stems at base
  g.rect(cx - 4, cy + 1, 2, 5, [76, 48, 26]);
  g.rect(cx + 2, cy + 1, 2, 5, [76, 48, 26]);

  const puffs: Array<[number, number, number, number]> = [
    [cx - 8, cy - 1, 7, 5],
    [cx + 8, cy - 1, 7, 5],
    [cx - 3, cy - 6, 8, 6],
    [cx + 4, cy - 5, 7, 5],
    [cx, cy + 1, 9, 5],
  ];
  for (const [px, py, rx, ry] of puffs) g.ellipse(px, py, rx + 1, ry + 1, out);
  for (const [px, py, rx, ry] of puffs) g.ellipse(px, py, rx, ry, dark);
  for (const [px, py, rx, ry] of puffs) g.ellipse(px - 1, py - 1, rx - 1, ry - 1, mid);
  for (const [px, py, rx, ry] of puffs) g.ellipse(px - 2, py - 2, Math.max(2, rx - 3), Math.max(2, ry - 3), hi);

  if (kind === 'bloom') {
    const blooms: Array<[number, number, RGB]> = [
      [cx - 8, cy - 3, [246, 206, 72]],
      [cx - 2, cy - 9, [238, 108, 86]],
      [cx + 5, cy - 7, [246, 206, 72]],
      [cx + 9, cy - 2, [238, 108, 86]],
      [cx + 1, cy - 1, [252, 232, 134]],
    ];
    for (const [fx, fy, col] of blooms) {
      g.rect(fx, fy, 2, 2, col);
    }
  } else {
    // Tiny silver-lavender desert sage buds
    g.rect(cx - 5, cy - 8, 2, 2, [196, 178, 224]);
    g.rect(cx + 4, cy - 7, 2, 2, [196, 178, 224]);
  }
  return g.toScaledCanvas(DESERT_SCALE);
}

// =========================================================================
// 4. STRATIFIED SANDSTONE SPIRES, BOULDERS, SKULL & PROSPECTOR CAMP
// =========================================================================

function buildSandstoneSpireProp(): HTMLCanvasElement {
  const gw = 54;
  const gh = 68;
  const g = new PixelGrid(gw, gh);
  g.ellipse(27, 60, 21, 5, [132, 86, 46], 90);

  // Tall stratified desert hoodoo rock pillar + side buttress rock
  g.polygon(
    [
      [8, 59],
      [12, 34],
      [18, 14],
      [25, 8],
      [34, 11],
      [39, 28],
      [46, 46],
      [44, 60],
    ],
    [164, 82, 46]
  );
  // Stratified geological sandstone layers
  for (let y = 10; y < 60; y++) {
    for (let x = 8; x < 48; x++) {
      if (!g.hasAlpha(x, y)) continue;
      const band = (y + Math.round(Math.sin(x * 0.25) * 2)) % 9;
      if (x < 24 && band < 3) {
        g.px(x, y, [224, 148, 92]);
      } else if (x < 27) {
        g.px(x, y, band < 4 ? [204, 116, 68] : [182, 96, 52]);
      } else if (x > 35) {
        g.px(x, y, band < 3 ? [136, 62, 34] : [116, 52, 28]);
      } else {
        g.px(x, y, band < 3 ? [190, 102, 56] : [156, 78, 42]);
      }
    }
  }
  // Sharp bevel top cap & cracks
  g.line(18, 14, 25, 8, [242, 186, 128], 1);
  g.line(25, 8, 34, 11, [242, 186, 128], 1);
  g.line(24, 24, 28, 38, [96, 42, 22], 1);
  g.applyOutline([78, 34, 18], 4);
  return g.toScaledCanvas(DESERT_SCALE);
}

function buildSandstoneBouldersProp(): HTMLCanvasElement {
  const gw = 48;
  const gh = 36;
  const g = new PixelGrid(gw, gh);
  g.ellipse(24, 31, 19, 4, [132, 86, 46], 85);

  // Back large faceted rock
  g.polygon([[7, 29], [10, 14], [20, 9], [31, 13], [34, 28]], [176, 102, 56]);
  g.polygon([[10, 14], [20, 9], [25, 13], [18, 20]], [222, 148, 94]);
  g.polygon([[25, 13], [31, 13], [34, 28], [24, 28]], [132, 66, 36]);

  // Front angled rock
  g.polygon([[22, 31], [26, 19], [36, 17], [42, 25], [39, 31]], [188, 114, 66]);
  g.polygon([[26, 19], [36, 17], [34, 22], [25, 24]], [232, 166, 112]);

  // Small pebble stone
  g.polygon([[6, 30], [9, 24], [15, 25], [16, 31]], [198, 126, 74]);
  g.applyOutline([78, 36, 20], 6);
  return g.toScaledCanvas(DESERT_SCALE);
}

function buildDesertSkullProp(): HTMLCanvasElement {
  const gw = 36;
  const gh = 30;
  const g = new PixelGrid(gw, gh);
  g.ellipse(18, 24, 12, 4, [132, 86, 46], 85);

  const out: RGB = [74, 48, 32];
  const bone: RGB = [238, 226, 198];
  const boneHi: RGB = [250, 244, 226];
  const boneShade: RGB = [202, 184, 152];

  // Sweeping horns
  g.line(12, 14, 5, 7, out, 4);
  g.line(24, 14, 31, 7, out, 4);
  g.line(12, 14, 5, 7, boneShade, 2);
  g.line(24, 14, 31, 7, boneShade, 2);
  g.px(5, 7, boneHi);
  g.px(31, 7, boneHi);

  // Cranium & snout
  g.polygon([[12, 12], [24, 12], [23, 21], [20, 25], [16, 25], [13, 21]], out);
  g.polygon([[13, 13], [23, 13], [22, 20], [19, 24], [17, 24], [14, 20]], bone);
  g.rect(14, 13, 8, 2, boneHi);
  // Eye sockets & nasal cavity
  g.rect(14, 16, 3, 3, [58, 38, 26]);
  g.rect(19, 16, 3, 3, [58, 38, 26]);
  g.rect(17, 21, 2, 2, [58, 38, 26]);

  return g.toScaledCanvas(DESERT_SCALE);
}

function buildMineCampProp(): HTMLCanvasElement {
  const gw = 54;
  const gh = 54;
  const g = new PixelGrid(gw, gh);
  g.ellipse(26, 47, 21, 4, [132, 86, 46], 90);

  const out: RGB = [52, 28, 14];
  const woodDark: RGB = [116, 68, 34];
  const woodMid: RGB = [158, 98, 52];
  const woodHi: RGB = [196, 134, 78];

  // Wooden mine directional signpost on left
  g.rect(13, 12, 4, 35, out);
  g.rect(14, 13, 2, 33, woodMid);
  // Arrow plank pointing right -> ore quarry
  g.polygon([[8, 14], [27, 14], [32, 18], [27, 22], [8, 22]], out);
  g.polygon([[9, 15], [26, 15], [30, 18], [26, 21], [9, 21]], woodHi);
  g.rect(11, 17, 12, 2, woodDark);

  // Supply crate on right
  g.rect(25, 31, 18, 16, out);
  g.rect(26, 32, 16, 14, woodMid);
  g.rect(26, 32, 16, 2, woodHi);
  g.line(26, 32, 41, 45, woodDark, 1);
  g.line(41, 32, 26, 45, woodDark, 1);

  // Glowing prospector brass lantern perched on crate
  g.rect(31, 22, 6, 9, out);
  g.rect(32, 23, 4, 7, [248, 198, 66]);
  g.rect(33, 25, 2, 3, [255, 248, 196]);
  g.rect(30, 21, 8, 2, [92, 54, 28]);

  // Spare prospector pickaxe leaning against crate
  g.line(40, 46, 47, 27, out, 2);
  g.line(40, 46, 47, 27, woodHi, 1);
  g.line(43, 25, 50, 29, [78, 92, 108], 2);
  g.px(43, 25, [206, 220, 232]);

  return g.toScaledCanvas(DESERT_SCALE);
}

// =========================================================================
// 5. MULTI-SIZE, MULTI-STYLE PIXEL HD CRYSTALLINE ORE ROCKS
// =========================================================================

interface CrystalPalette {
  a: [RGB, RGB, RGB]; // [dark, mid, bright]
  b: [RGB, RGB, RGB];
  c: [RGB, RGB, RGB];
}

function getCrystalPalette(kind: OreNodeVisualKind): CrystalPalette {
  switch (kind) {
    case 'rainbow_geode':
      return {
        a: [[116, 36, 154], [186, 86, 236], [242, 186, 255]], // Amethyst
        b: [[24, 114, 172], [58, 186, 242], [188, 244, 255]], // Sapphire
        c: [[22, 134, 86], [56, 206, 138], [182, 252, 212]],  // Emerald
      };
    case 'copper_cluster':
      return {
        a: [[144, 54, 22], [218, 104, 42], [250, 172, 102]],  // Burnished Copper
        b: [[164, 70, 26], [234, 128, 56], [252, 196, 132]],
        c: [[34, 118, 114], [66, 182, 168], [164, 236, 222]], // Verdigris patina
      };
    case 'gold_vein':
      return {
        a: [[154, 96, 14], [234, 168, 32], [254, 232, 112]],  // Pure Gold
        b: [[172, 114, 18], [246, 194, 48], [255, 246, 164]],
        c: [[168, 90, 26], [236, 146, 54], [252, 212, 124]],  // Topaz amber
      };
    case 'quartz_spire':
      return {
        a: [[102, 34, 156], [168, 82, 234], [228, 174, 255]], // Royal Amethyst
        b: [[138, 44, 166], [212, 104, 228], [248, 196, 255]], // Rose Quartz
        c: [[82, 46, 148], [136, 98, 224], [212, 196, 255]],  // Violet Crystal
      };
    case 'diamond_meteor':
      return {
        a: [[48, 128, 186], [112, 214, 250], [228, 252, 255]], // Ice Diamond
        b: [[84, 152, 212], [156, 232, 255], [246, 255, 255]], // White Prism
        c: [[74, 92, 184], [132, 168, 244], [214, 236, 255]],  // Astral Blue
      };
  }
}

function drawFacetedCrystal(
  g: PixelGrid,
  bx: number,
  by: number,
  w: number,
  h: number,
  tilt: number,
  colors: [RGB, RGB, RGB]
) {
  const tipX = Math.round(bx + tilt * h);
  const tipY = Math.round(by - h);
  const halfW = Math.max(2, Math.round(w / 2));

  // Left sunlit facet, right shaded facet, sharp white ridge
  const leftFacet: [number, number][] = [
    [bx - halfW, by],
    [bx - halfW + Math.round(tilt * h * 0.45), by - Math.round(h * 0.7)],
    [tipX, tipY],
    [Math.round(bx + tilt * h * 0.25), by - Math.round(h * 0.22)],
    [bx, by + 1],
  ];
  const rightFacet: [number, number][] = [
    [bx, by + 1],
    [Math.round(bx + tilt * h * 0.25), by - Math.round(h * 0.22)],
    [tipX, tipY],
    [bx + halfW + Math.round(tilt * h * 0.45), by - Math.round(h * 0.65)],
    [bx + halfW, by],
  ];

  g.polygon(rightFacet, colors[0]);
  g.polygon(leftFacet, colors[1]);
  // Crisp highlight ridge & tip glint
  g.line(bx - Math.max(1, halfW - 1), by - 2, tipX, tipY + 1, colors[2], 1);
  g.px(tipX, tipY, [255, 255, 255]);
}

function buildOreRockSprite(
  visualKind: OreNodeVisualKind,
  size: OreNodeSize
): HTMLCanvasElement {
  const dims =
    size === 'lg'
      ? { gw: 74, gh: 58 }
      : size === 'md'
        ? { gw: 58, gh: 47 }
        : { gw: 42, gh: 35 };

  const g = new PixelGrid(dims.gw, dims.gh);
  const s = size === 'lg' ? 1.28 : size === 'md' ? 1.0 : 0.74;
  const cx = Math.round(dims.gw / 2);
  const baseY = dims.gh - 6;

  // Ground shadow
  g.ellipse(cx, baseY + 1, Math.round(23 * s), Math.round(4.5 * s), [128, 84, 44], 105);

  const isMeteor = visualKind === 'diamond_meteor';
  const rockSun: RGB = isMeteor ? [136, 144, 166] : [188, 162, 134];
  const rockLight: RGB = isMeteor ? [104, 110, 132] : [156, 130, 104];
  const rockMid: RGB = isMeteor ? [74, 78, 98] : [124, 100, 80];
  const rockDark: RGB = isMeteor ? [48, 52, 68] : [88, 70, 56];
  const crack: RGB = [42, 30, 24];

  // Hand-sculpted craggy faceted rock base (distinct silhouettes per size!)
  const bodyPoly: [number, number][] =
    size === 'lg'
      ? [
          [cx - 28, baseY],
          [cx - 31, baseY - 12],
          [cx - 22, baseY - 26],
          [cx - 8, baseY - 31],
          [cx + 10, baseY - 29],
          [cx + 25, baseY - 21],
          [cx + 30, baseY - 9],
          [cx + 26, baseY + 1],
        ]
      : size === 'md'
        ? [
            [cx - 22, baseY],
            [cx - 24, baseY - 10],
            [cx - 15, baseY - 22],
            [cx - 2, baseY - 25],
            [cx + 12, baseY - 21],
            [cx + 22, baseY - 11],
            [cx + 20, baseY + 1],
          ]
        : [
            [cx - 15, baseY],
            [cx - 17, baseY - 8],
            [cx - 11, baseY - 15],
            [cx - 1, baseY - 18],
            [cx + 9, baseY - 15],
            [cx + 15, baseY - 8],
            [cx + 14, baseY + 1],
          ];

  g.polygon(bodyPoly, rockMid);

  // Chiseled top-left sunlit facet & right crag shadow
  g.polygon(
    [
      bodyPoly[1],
      bodyPoly[2],
      bodyPoly[3],
      [cx + Math.round(2 * s), baseY - Math.round(14 * s)],
      [cx - Math.round(10 * s), baseY - Math.round(11 * s)],
    ],
    rockLight
  );
  g.polygon(
    [
      bodyPoly[2],
      bodyPoly[3],
      [cx - Math.round(2 * s), baseY - Math.round(20 * s)],
      [cx - Math.round(15 * s), baseY - Math.round(17 * s)],
    ],
    rockSun
  );
  g.polygon(
    [
      bodyPoly[4],
      bodyPoly[5],
      bodyPoly[6],
      [cx + Math.round(6 * s), baseY],
      [cx + Math.round(4 * s), baseY - Math.round(14 * s)],
    ],
    rockDark
  );

  // Subtle rock fissure lines
  g.line(cx - Math.round(12 * s), baseY - Math.round(7 * s), cx - Math.round(3 * s), baseY - Math.round(13 * s), crack, 1);
  g.line(cx + Math.round(5 * s), baseY - Math.round(11 * s), cx + Math.round(14 * s), baseY - Math.round(5 * s), crack, 1);

  // Embedded sparkling crystal spires / metallic nuggets
  const pal = getCrystalPalette(visualKind);
  if (visualKind === 'gold_vein') {
    // Rich branching gold veins across rock face + small amber crystal tips
    g.line(cx - Math.round(15 * s), baseY - Math.round(12 * s), cx - Math.round(4 * s), baseY - Math.round(17 * s), pal.a[1], Math.max(2, Math.round(2.5 * s)));
    g.line(cx - Math.round(4 * s), baseY - Math.round(17 * s), cx + Math.round(9 * s), baseY - Math.round(11 * s), pal.b[1], Math.max(2, Math.round(2 * s)));
    g.line(cx - Math.round(7 * s), baseY - Math.round(8 * s), cx + Math.round(4 * s), baseY - Math.round(5 * s), pal.a[2], 2);
    drawFacetedCrystal(g, cx - Math.round(3 * s), baseY - Math.round(20 * s), Math.round(8 * s), Math.round(15 * s), -0.18, pal.b);
    drawFacetedCrystal(g, cx + Math.round(8 * s), baseY - Math.round(16 * s), Math.round(7 * s), Math.round(12 * s), 0.24, pal.c);
    if (size === 'lg') {
      drawFacetedCrystal(g, cx - Math.round(13 * s), baseY - Math.round(15 * s), 6, 11, -0.32, pal.a);
    }
  } else {
    // Sharp multi-angled crystal shards erupting out of stone!
    drawFacetedCrystal(
      g,
      cx - Math.round(9 * s),
      baseY - Math.round(17 * s),
      Math.round(7 * s),
      Math.round(15 * s),
      -0.32,
      pal.b
    );
    drawFacetedCrystal(
      g,
      cx + Math.round(9 * s),
      baseY - Math.round(16 * s),
      Math.round(7 * s),
      Math.round(14 * s),
      0.34,
      pal.c
    );
    drawFacetedCrystal(
      g,
      cx,
      baseY - Math.round(20 * s),
      Math.round(9 * s),
      Math.round(19 * s),
      0.04,
      pal.a
    );
    // Lower front side shard
    drawFacetedCrystal(
      g,
      cx + Math.round(5 * s),
      baseY - Math.round(7 * s),
      Math.round(6 * s),
      Math.round(10 * s),
      0.26,
      pal.b
    );
    if (size === 'lg') {
      drawFacetedCrystal(g, cx - Math.round(15 * s), baseY - Math.round(10 * s), 6, 11, -0.4, pal.c);
    }
  }

  g.applyOutline([38, 25, 20], 2);

  // Small adjacent stone pebbles around boulder base
  g.rect(cx - Math.round(21 * s), baseY, 4, 2, rockDark);
  g.rect(cx - Math.round(20 * s), baseY, 2, 1, rockSun);
  g.rect(cx + Math.round(18 * s), baseY + 1, 3, 2, rockDark);

  return g.toScaledCanvas(DESERT_SCALE);
}

function buildDepletedOreSprite(size: OreNodeSize): HTMLCanvasElement {
  const dims =
    size === 'lg'
      ? { gw: 74, gh: 58 }
      : size === 'md'
        ? { gw: 58, gh: 47 }
        : { gw: 42, gh: 35 };

  const g = new PixelGrid(dims.gw, dims.gh);
  const s = size === 'lg' ? 1.25 : size === 'md' ? 1.0 : 0.74;
  const cx = Math.round(dims.gw / 2);
  const baseY = dims.gh - 6;

  g.ellipse(cx, baseY + 1, Math.round(20 * s), Math.round(4 * s), [128, 84, 44], 90);
  g.polygon(
    [
      [cx - Math.round(18 * s), baseY],
      [cx - Math.round(14 * s), baseY - Math.round(9 * s)],
      [cx - Math.round(3 * s), baseY - Math.round(12 * s)],
      [cx + Math.round(11 * s), baseY - Math.round(10 * s)],
      [cx + Math.round(18 * s), baseY],
    ],
    [98, 82, 70]
  );
  g.polygon(
    [
      [cx - Math.round(14 * s), baseY - Math.round(9 * s)],
      [cx - Math.round(3 * s), baseY - Math.round(12 * s)],
      [cx + Math.round(4 * s), baseY - Math.round(6 * s)],
      [cx - Math.round(8 * s), baseY - Math.round(4 * s)],
    ],
    [130, 110, 94]
  );
  g.applyOutline([44, 30, 22], 12);
  return g.toScaledCanvas(DESERT_SCALE);
}

// =========================================================================
// 6. ASSEMBLY & RUNTIME ANIMATED EFFECTS (OASIS WATER + ORE SPARKLES)
// =========================================================================

const DECOR_BUILDERS: Record<DesertDecorKind, () => HTMLCanvasElement> = {
  baobab_majestic: () => buildBaobabTreeProp('majestic'),
  baobab_gnarled: () => buildBaobabTreeProp('gnarled'),
  date_palm_tall: () => buildDatePalmProp('tall'),
  date_palm_lean: () => buildDatePalmProp('lean'),
  saguaro_cluster: () => buildSaguaroClusterProp('cluster3'),
  saguaro_twin: () => buildSaguaroClusterProp('twin'),
  saguaro_tall: () => buildSaguaroClusterProp('tall'),
  barrel_cactus_cluster: buildBarrelCactusClusterProp,
  prickly_pear_lush: buildPricklyPearLushProp,
  agave_rosette: buildAgaveRosetteProp,
  shrub_sage: () => buildDesertShrubProp('sage'),
  shrub_bloom: () => buildDesertShrubProp('bloom'),
  shrub_dry_thorn: () => buildDesertShrubProp('dry_thorn'),
  sandstone_spire: buildSandstoneSpireProp,
  sandstone_boulders: buildSandstoneBouldersProp,
  desert_skull: buildDesertSkullProp,
  mine_camp: buildMineCampProp,
};

export function buildDesertWorld(): BakedDesertWorld {
  const groundFull = drawDesertGroundBaked();
  const tileW = Math.floor(DESERT_W / 2); // 1440
  const tileL = createCanvas(tileW, DESERT_H);
  const tileR = createCanvas(DESERT_W - tileW, DESERT_H);
  tileL.getContext('2d')!.drawImage(groundFull, 0, 0, tileW, DESERT_H, 0, 0, tileW, DESERT_H);
  tileR
    .getContext('2d')!
    .drawImage(groundFull, tileW, 0, DESERT_W - tileW, DESERT_H, 0, 0, DESERT_W - tileW, DESERT_H);
  groundFull.width = 0;
  groundFull.height = 0;

  const spriteCache = new Map<DesertDecorKind, HTMLCanvasElement>();
  const getDecorCanvas = (kind: DesertDecorKind) => {
    let c = spriteCache.get(kind);
    if (!c) {
      c = DECOR_BUILDERS[kind]();
      spriteCache.set(kind, c);
    }
    return c;
  };

  const props: DesertProp[] = DESERT_DECORS.map((d) => ({
    id: d.id,
    x: d.x,
    y: d.y,
    groundY: d.groundY,
    canvas: getDecorCanvas(d.kind),
  }));

  const oreSpritesActive: Record<string, HTMLCanvasElement> = {};
  const kinds: OreNodeVisualKind[] = [
    'rainbow_geode',
    'copper_cluster',
    'gold_vein',
    'quartz_spire',
    'diamond_meteor',
  ];
  const sizes: OreNodeSize[] = ['sm', 'md', 'lg'];
  for (const k of kinds) {
    for (const sz of sizes) {
      oreSpritesActive[`${k}_${sz}`] = buildOreRockSprite(k, sz);
    }
  }

  const oreSpritesDepleted: Record<OreNodeSize, HTMLCanvasElement> = {
    sm: buildDepletedOreSprite('sm'),
    md: buildDepletedOreSprite('md'),
    lg: buildDepletedOreSprite('lg'),
  };

  return {
    groundTiles: [
      { x: 0, canvas: tileL },
      { x: tileW, canvas: tileR },
    ],
    props,
    oreSpritesActive,
    oreSpritesDepleted,
  };
}

export function releaseDesertWorld(world: BakedDesertWorld | null | undefined): void {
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
  for (const c of Object.values(world.oreSpritesActive)) {
    c.width = 0;
    c.height = 0;
  }
  for (const c of Object.values(world.oreSpritesDepleted)) {
    c.width = 0;
    c.height = 0;
  }
}

const SPARKLE_COLORS_BY_KIND: Record<OreNodeVisualKind, string[]> = {
  rainbow_geode: ['#FDE047', '#E879F9', '#38BDF8', '#4ADE80', '#FB923C'],
  copper_cluster: ['#FB923C', '#FDBA74', '#2DD4BF', '#FEF08A'],
  gold_vein: ['#FACC15', '#FEF08A', '#F59E0B', '#FFFFFF'],
  quartz_spire: ['#E879F9', '#C084FC', '#F9A8D4', '#FFFFFF'],
  diamond_meteor: ['#7DD3FC', '#BAE6FD', '#FFFFFF', '#A5B4FC'],
};

export function drawDesertOreNode(
  ctx: CanvasRenderingContext2D,
  node: OreNodeSpec,
  baked: BakedDesertWorld,
  tick: number,
  now: number,
  respawnAt: number,
  isMiningTarget: boolean,
  isHovered: boolean
) {
  const isDepleted = respawnAt > now;

  let shakeX = 0;
  let shakeY = 0;
  if (isMiningTarget && !isDepleted) {
    const cycle = (tick % 440) / 440;
    if (cycle > 0.5 && cycle < 0.78) {
      shakeX = Math.round(Math.sin(tick * 0.9) * 3);
      shakeY = Math.round(Math.cos(tick * 1.1) * 1.5);
    }
  }

  const key = `${node.visualKind}_${node.size}`;
  const sprite = isDepleted
    ? baked.oreSpritesDepleted[node.size]
    : baked.oreSpritesActive[key] ?? baked.oreSpritesActive['rainbow_geode_md'];
  const drawX = Math.round(node.x + shakeX);
  const drawY = Math.round(node.y + shakeY);

  ctx.drawImage(sprite, drawX, drawY);

  if (!isDepleted) {
    const sparklePalette = SPARKLE_COLORS_BY_KIND[node.visualKind];
    const sparkleCount = node.size === 'lg' ? 6 : node.size === 'md' ? 5 : 4;
    const seedBase = node.x * 13 + node.y * 7;

    for (let i = 0; i < sparkleCount; i++) {
      const phase = tick * 0.0045 + i * 1.35 + (seedBase % 17);
      const pulse = Math.sin(phase);
      if (pulse < 0.22) continue;

      const ox = Math.round(node.w * 0.16 + ((seedBase + i * 23) % Math.max(24, Math.round(node.w * 0.68))));
      const oy = Math.round(node.h * 0.14 + ((seedBase + i * 19) % Math.max(18, Math.round(node.h * 0.44)))) - Math.round((pulse - 0.2) * 8);
      const sx = drawX + ox;
      const sy = drawY + oy;
      const color = sparklePalette[(seedBase + i) % sparklePalette.length];

      ctx.fillStyle = color;
      ctx.fillRect(sx - 1, sy - 1, 3, 3);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx, sy, 1, 1);
      if (pulse > 0.7) {
        ctx.fillStyle = color;
        ctx.fillRect(sx - 3, sy, 2, 1);
        ctx.fillRect(sx + 2, sy, 2, 1);
        ctx.fillRect(sx, sy - 3, 1, 2);
        ctx.fillRect(sx, sy + 2, 1, 2);
      }
    }

    if (isHovered) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.88)';
      ctx.fillRect(drawX + Math.round(node.w * 0.18), drawY + node.h - 2, 14, 2);
      ctx.fillRect(drawX + Math.round(node.w * 0.82) - 14, drawY + node.h - 2, 14, 2);
    }
  } else {
    const totalMs = 12_000;
    const remMs = Math.max(0, respawnAt - now);
    const pct = Math.max(0.05, Math.min(1, 1 - remMs / totalMs));
    const bw = Math.round(node.w * 0.42);
    const bx = Math.round(node.x + node.w / 2 - bw / 2);
    const by = Math.round(node.y + node.h * 0.32);
    ctx.fillStyle = 'rgba(24, 15, 10, 0.72)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(bx, by, Math.round(bw * pct), 4);
  }
}

// Drawn directly over baked ground tiles BEFORE all Y-sorted entities so water NEVER overlaps player!
export function drawOasisAnimatedWater(
  ctx: CanvasRenderingContext2D,
  tick: number
) {
  const phase = tick * 0.0028;
  const cx = DESERT_OASIS.cx;
  const cy = DESERT_OASIS.cy;
  for (let i = 0; i < 7; i++) {
    const rx =
      cx - 88 + ((i * 31) % 172) + Math.round(Math.sin(phase + i * 1.1) * 7);
    const ry = cy - 26 + ((i * 13) % 52);
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(232, 252, 255, 0.56)' : 'rgba(182, 244, 252, 0.36)';
    ctx.fillRect(rx, ry, 14, 2);
  }
}

// Crisp 1px-native Pixel HD sprite helper for Bedouin Desert Canopy + Merchant NPC
interface NativePx {
  w: number;
  h: number;
  set: (x: number, y: number, c: string | null) => void;
  get: (x: number, y: number) => string | null;
  rect: (x: number, y: number, rw: number, rh: number, c: string) => void;
  ellipse: (cx: number, cy: number, rx: number, ry: number, c: string) => void;
  line: (x0: number, y0: number, x1: number, y1: number, c: string) => void;
  outline: (c: string) => void;
  toCanvas2x: () => HTMLCanvasElement;
}

function makeNativePx(w: number, h: number): NativePx {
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
    for (let py = y; py < y + rh; py++) {
      for (let px = x; px < x + rw; px++) set(px, py, c);
    }
  };
  const ellipse = (cx: number, cy: number, rx: number, ry: number, c: string) => {
    for (let py = Math.floor(cy - ry - 1); py <= Math.ceil(cy + ry + 1); py++) {
      for (let px = Math.floor(cx - rx - 1); px <= Math.ceil(cx + rx + 1); px++) {
        if (((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1) set(px, py, c);
      }
    }
  };
  const line = (x0: number, y0: number, x1: number, y1: number, c: string) => {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  };
  const outline = (c: string) => {
    const marks: Array<[number, number]> = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (get(x, y) !== null) continue;
        if (
          get(x - 1, y) !== null ||
          get(x + 1, y) !== null ||
          get(x, y - 1) !== null ||
          get(x, y + 1) !== null
        ) {
          marks.push([x, y]);
        }
      }
    }
    for (const [x, y] of marks) set(x, y, c);
  };
  const toCanvas2x = () => {
    const cv = document.createElement('canvas');
    cv.width = w * 2;
    cv.height = h * 2;
    const c = cv.getContext('2d')!;
    c.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const col = buf[y * w + x];
        if (!col) continue;
        c.fillStyle = col;
        c.fillRect(x * 2, y * 2, 2, 2);
      }
    }
    return cv;
  };
  return { w, h, set, get, rect, ellipse, line, outline, toCanvas2x };
}

let cachedCanopyCanvas: HTMLCanvasElement | null = null;
let cachedMerchantSprite: HTMLCanvasElement | null = null;

function buildCanopySprite(): HTMLCanvasElement {
  // 116 x 98 native -> 232 x 196 world px (crisp 1px Pixel HD Bedouin shade canopy with generous headroom!)
  const p = makeNativePx(116, 98);
  const cx = 58;
  const gy = 86; // carpet center baseline (matches world gy when drawn at gy - ch + 26)

  // 1. Ornate Woven Persian Carpet on shaded sand
  const rx0 = 19;
  const rx1 = 97;
  const ry0 = 73;
  const ry1 = 92;
  p.rect(rx0, ry0, rx1 - rx0, ry1 - ry0, '#5C1414'); // deep border
  p.rect(rx0 + 2, ry0 + 2, rx1 - rx0 - 4, ry1 - ry0 - 4, '#9E2626'); // crimson field
  // Golden braided frame
  p.rect(rx0 + 3, ry0 + 2, rx1 - rx0 - 6, 1, '#E5A93A');
  p.rect(rx0 + 3, ry1 - 3, rx1 - rx0 - 6, 1, '#E5A93A');
  p.rect(rx0 + 3, ry0 + 2, 1, ry1 - ry0 - 4, '#E5A93A');
  p.rect(rx1 - 4, ry0 + 2, 1, ry1 - ry0 - 4, '#E5A93A');
  // Royal indigo inner runner band
  p.rect(rx0 + 6, ry0 + 5, rx1 - rx0 - 12, ry1 - ry0 - 10, '#1E3A5F');
  p.rect(rx0 + 8, ry0 + 6, rx1 - rx0 - 16, ry1 - ry0 - 12, '#B92F2F');
  // Woven gold & cream geometric medallions
  for (const mx of [35, 58, 81]) {
    p.ellipse(mx, 82, 5, 3, '#E5A93A');
    p.ellipse(mx, 82, 3, 2, '#1E3A5F');
    p.set(mx, 82, '#FDF6E3');
  }
  // Delicate cream fringe tassels left & right
  for (let ty = ry0 + 1; ty < ry1; ty += 2) {
    p.rect(rx0 - 3, ty, 3, 1, '#F2E5C6');
    p.rect(rx1, ty, 3, 1, '#F2E5C6');
  }

  // 2. Back draped shaded tapestry curtain hanging behind the merchant
  for (let y = 26; y <= 73; y++) {
    const shade = (y & 1) === 0 ? '#6A1C1A' : '#5A1616';
    for (let x = 22; x <= 94; x++) {
      const wave = ((x + y) % 8 === 0) ? '#7A2320' : shade;
      p.set(x, y, wave);
    }
  }
  // Decorative saffron diamond weave across back tapestry
  for (let x = 26; x <= 90; x += 8) {
    for (let y = 38; y <= 66; y += 10) {
      p.set(x, y - 2, '#C88E38');
      p.set(x - 1, y - 1, '#C88E38');
      p.set(x + 1, y - 1, '#C88E38');
      p.set(x, y, '#E8C478');
    }
  }
  // Darkened side privacy drapes gently tied back with gold rope
  for (let y = 26; y <= 74; y++) {
    const drapeW = y < 54 ? 9 - Math.round((y - 26) * 0.13) : 6 + Math.round((y - 54) * 0.15);
    for (let i = 0; i < drapeW; i++) {
      p.set(22 + i, y, i < 2 ? '#D9C298' : i < 5 ? '#EBDAB6' : '#C9AE7E');
      p.set(94 - i, y, i < 2 ? '#C9AE7E' : i < 5 ? '#EBDAB6' : '#D9C298');
    }
  }
  // Gold tie-back cords
  p.rect(22, 53, 6, 1, '#E5A93A');
  p.rect(89, 53, 6, 1, '#E5A93A');

  // 3. Back carved cedarwood support poles
  for (const px of [21, 93]) {
    p.rect(px, 19, 3, 58, '#4A2B16');
    p.rect(px + 1, 19, 1, 58, '#6E4223');
  }

  // 4. Solid diagonal rope guy-lines pegged neatly into wooden stakes on both sides
  p.line(18, 28, 4, 78, '#8B6232');
  p.line(17, 29, 4, 79, '#C49A62');
  p.line(98, 28, 112, 78, '#8B6232');
  p.line(99, 29, 112, 79, '#C49A62');
  // Wooden tent stakes grounded on sand
  p.rect(3, 76, 2, 6, '#4A2B16');
  p.rect(3, 76, 1, 5, '#7D4A26');
  p.rect(111, 76, 2, 6, '#4A2B16');
  p.rect(112, 76, 1, 5, '#7D4A26');

  // 5. Left-front carved wooden merchant counter & authentic desert wares (shifted cleanly left of merchant!)
  // Dark outline & warm cedar counter body
  p.rect(23, 67, 23, 15, '#3D2212');
  p.rect(24, 68, 21, 13, '#8A5228');
  p.rect(24, 68, 21, 2, '#B87640'); // sunlit front lip
  p.rect(24, 73, 21, 1, '#593318');
  p.rect(24, 79, 21, 2, '#593318');
  // Top counter shelf plane
  p.rect(22, 64, 25, 4, '#3D2212');
  p.rect(23, 65, 23, 2, '#C8894E');
  // Emerald velvet runner draped across counter center
  p.rect(28, 65, 13, 10, '#0F5C46');
  p.rect(29, 65, 11, 9, '#158062');
  p.rect(28, 74, 13, 1, '#E5A93A');
  // Miniature gleaming Metal Detector resting clearly on the emerald cloth!
  p.line(30, 67, 37, 71, '#CBD5E1');
  p.line(30, 66, 33, 68, '#38BDF8'); // ergonomic blue grip highlight
  p.rect(32, 66, 4, 3, '#1E293B');
  p.rect(33, 67, 2, 1, '#34D399'); // glowing mini LCD
  p.ellipse(38, 71, 2.6, 1.4, '#F59E0B'); // gleaming gold-copper search coil rim
  p.set(38, 71, '#334155');
  // Clay amphora desert water jug on right side of stall
  p.rect(81, 67, 10, 14, '#4A2512');
  p.ellipse(86, 74, 4.5, 6.2, '#B85A34');
  p.ellipse(85, 72, 2.2, 3.6, '#DA8055');
  p.rect(84, 65, 4, 3, '#9E4625');
  p.rect(83, 64, 6, 1, '#DA8055');
  p.line(82, 68, 81, 72, '#9E4625'); // jug handle
  // Rolled ancient parchment map scrolls beside jug
  p.rect(72, 75, 9, 4, '#F5E7C4');
  p.rect(72, 78, 9, 1, '#CBB07A');
  p.rect(76, 75, 1, 4, '#991B1B'); // red wax ribbon tie
  // Small woven basket of dates on far left sand beside pole
  p.ellipse(16, 78, 4.5, 3.2, '#A16227');
  p.ellipse(16, 76, 4.0, 1.8, '#5C2612');
  p.set(15, 76, '#8A3A1B');
  p.set(17, 75, '#8A3A1B');

  // 6. Front cedarwood support poles with brass finials (flanking open entrance!)
  for (const px of [18, 95]) {
    p.rect(px, 26, 4, 57, '#3D2212');
    p.rect(px + 1, 26, 2, 57, '#7D4A26');
    p.rect(px + 1, 26, 1, 57, '#B37240'); // crisp highlight edge
    // Ornate brass wrap bands
    p.rect(px, 38, 4, 2, '#D99B29');
    p.rect(px, 62, 4, 2, '#D99B29');
    // Top wooden finial & brass spire
    p.rect(px, 14, 4, 10, '#4A2B16');
    p.ellipse(px + 2, 13, 2.2, 2.2, '#E5A93A');
    p.set(px + 1, 12, '#FEF08A');
  }

  // 7. Grand Striped Bedouin Awning Roof (gently sagging natural cloth curve!)
  const stripeColors = ['#F5EBD4', '#9E2A2B', '#E5B24C', '#9E2A2B'];
  for (let x = 11; x <= 105; x++) {
    const u = (x - 58) / 47; // -1..1
    const topSag = Math.round((1 - Math.abs(u)) * -8 + u * u * 3); // graceful central ridge peak!
    const topY = 12 + topSag;
    const botY = 28 + Math.round(Math.abs(u) * 2 + (1 - u * u) * 1.5);
    const stripeIdx = Math.floor((x - 11) / 6) % stripeColors.length;
    const baseCol = stripeColors[stripeIdx];

    for (let y = topY; y <= botY; y++) {
      const v = (y - topY) / Math.max(1, botY - topY);
      let col = baseCol;
      if (v < 0.22) {
        col = baseCol === '#F5EBD4' ? '#FFFDF5' : baseCol === '#E5B24C' ? '#FCD77A' : '#BD3838';
      } else if (v > 0.78) {
        col = baseCol === '#F5EBD4' ? '#DFD0AF' : baseCol === '#E5B24C' ? '#C28A28' : '#7A1E1F';
      } else if (((x + y) & 3) === 0 && baseCol === '#F5EBD4') {
        col = '#ECE0C3';
      }
      p.set(x, y, col);
    }
    // Dark outline top seam
    p.set(x, topY - 1, '#3D2212');
    // Stitched golden trim band along bottom edge
    p.set(x, botY + 1, '#E5A93A');
    p.set(x, botY + 2, '#5C3216');

    // Scalloped hanging valance drape with tiny swaying gold fringe beads
    const scallopH = Math.round(2 + Math.abs(Math.sin((x - 11) * 0.42)) * 3);
    for (let sy = 1; sy <= scallopH; sy++) {
      const vc = sy === scallopH ? '#E5A93A' : stripeIdx % 2 === 1 ? '#7F1D1D' : '#E8D6B0';
      p.set(x, botY + 2 + sy, vc);
    }
    if (scallopH >= 4 && (x % 3 === 0)) {
      p.set(x, botY + 2 + scallopH + 1, '#FCD34D'); // golden dangling bead tassel
    }
  }
  // Ornate central brass tent ridge crest ornament
  p.ellipse(cx, 3, 3, 2, '#E5A93A');
  p.set(cx, 1, '#FEF08A');
  p.rect(cx - 1, 4, 2, 2, '#B4761A');

  // Crisp subtle horizontal shadow beam directly beneath awning overhang
  for (let x = 22; x <= 94; x++) {
    p.set(x, 32, 'rgba(38,20,10,0.28)');
  }

  // Soft contact shadow strip on rug beneath counter and amphora
  for (let x = 23; x <= 46; x++) p.set(x, 82, 'rgba(38,20,10,0.34)');
  for (let x = 80; x <= 92; x++) p.set(x, 81, 'rgba(38,20,10,0.32)');

  void gy;
  return p.toCanvas2x();
}

function buildMerchantSprite(): HTMLCanvasElement {
  // Crisp 34 x 48 native -> 68 x 96 world px (fine 1px Pixel HD matching base2 characters!)
  const p = makeNativePx(34, 48);
  const cx = 17;

  // 1. Leather desert sandals
  p.rect(cx - 6, 43, 5, 3, '#5C3317');
  p.rect(cx + 1, 43, 5, 3, '#5C3317');
  p.rect(cx - 5, 43, 3, 1, '#9E6234');
  p.rect(cx + 2, 43, 3, 1, '#9E6234');

  // 2. Flowing alabaster ivory thobe robe (natural subtle curved skirt flare & folds!)
  for (let y = 23; y <= 43; y++) {
    const hw = Math.round(6.8 + (y - 23) * 0.14);
    for (let x = cx - hw; x <= cx + hw; x++) {
      const dx = x - cx;
      let col = '#F6EFE0';
      if (dx >= hw - 2 || dx <= -hw + 1) col = '#DDD0B4';
      if (dx === -2 || dx === 3) col = '#E6DAC0'; // vertical soft fabric pleat
      if (y === 42 || y === 43) col = '#CBB996';
      p.set(x, y, col);
    }
  }
  // Intricate golden embroidered front placket & bottom hem
  p.rect(cx - 1, 23, 2, 6, '#E5A93A');
  p.rect(cx - 8, 41, 16, 1, '#E5A93A');

  // 3. Royal crimson-burgundy open outer bisht vest/cloak with gold lapels
  for (let y = 22; y <= 41; y++) {
    const hw = Math.round(8.2 + (y - 22) * 0.14);
    const sideW = y < 29 ? 4 : 3;
    for (let i = 0; i < sideW; i++) {
      p.set(cx - hw + i, y, i === sideW - 1 ? '#E5A93A' : i === 0 ? '#6E1418' : '#991B1B');
      p.set(cx + hw - i, y, i === sideW - 1 ? '#E5A93A' : i === 0 ? '#5C1014' : '#85181C');
    }
  }
  // Shoulder mantle drape
  p.rect(cx - 8, 22, 16, 2, '#7F1D1D');
  p.rect(cx - 4, 22, 8, 2, '#F6EFE0'); // open ivory collar v-neck
  p.rect(cx - 1, 23, 2, 1, '#D99B29');

  // 4. Woven crimson-and-gold waist sash + brass belt clasp
  p.rect(cx - 6, 32, 12, 3, '#991B1B');
  p.rect(cx - 6, 32, 12, 1, '#E5A93A');
  p.rect(cx - 2, 32, 4, 3, '#D99B29');
  p.rect(cx - 1, 33, 2, 1, '#FEF08A');

  // 5. Sleeves & warm hands (right hand presenting a tiny golden astrolabe/compass!)
  p.rect(cx - 11, 27, 4, 6, '#991B1B');
  p.rect(cx - 11, 33, 3, 2, '#D2986A');
  p.rect(cx + 7, 26, 4, 5, '#85181C');
  p.rect(cx + 9, 28, 3, 3, '#D2986A');
  // Sparkling golden brass compass in hand
  p.ellipse(cx + 12, 27, 2.2, 2.2, '#E5A93A');
  p.set(cx + 12, 27, '#10B981');
  p.set(cx + 11, 26, '#FEF08A');

  // 6. Neck & Warm Shaded Olive-Tan Face (expressive 1px Pixel HD!)
  p.rect(cx - 2, 20, 4, 3, '#B57B50');
  for (let y = 10; y <= 20; y++) {
    const hw = y < 12 || y > 18 ? 4.8 : 5.6;
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const shade = x > cx + 2 ? '#C2875A' : x < cx - 3 ? '#E0AA7C' : '#D59B6D';
      p.set(x, y, shade);
    }
  }
  // Rosy cheeks
  p.rect(cx - 4, 16, 2, 1, '#C97B5E');
  p.rect(cx + 2, 16, 2, 1, '#C97B5E');
  // Arched expressive dark brows & sparkling eyes
  p.rect(cx - 4, 13, 3, 1, '#3A2315');
  p.rect(cx + 1, 13, 3, 1, '#3A2315');
  p.rect(cx - 3, 14, 2, 2, '#1E1109');
  p.rect(cx + 2, 14, 2, 2, '#1E1109');
  p.set(cx - 3, 14, '#FFFFFF');
  p.set(cx + 2, 14, '#FFFFFF');
  // Neat sculpted rich espresso mustache, beard & gentle warm smile
  p.rect(cx - 3, 17, 6, 1, '#422818');
  p.rect(cx - 5, 18, 10, 2, '#362013');
  p.rect(cx - 4, 20, 8, 2, '#2B190E');
  p.rect(cx - 2, 22, 4, 1, '#26150C');
  p.rect(cx - 1, 18, 2, 1, '#F8F3EA'); // friendly smile

  // 7. Graceful Rounded White-and-Crimson Checkered Keffiyeh Headscarf!
  for (let y = 4; y <= 11; y++) {
    const hw = y === 4 ? 4 : y === 5 ? 6 : 7;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const check = ((x + y) & 1) === 0 && y > 5 && ((x + y) % 3 === 0);
      p.set(x, y, check ? '#B91C1C' : '#FAF6EE');
    }
  }
  // Flowing headscarf drapes framing both sides of the face smoothly down to shoulders
  for (let y = 10; y <= 24; y++) {
    const side = y > 20 ? 3 : 2;
    for (let i = 0; i < side; i++) {
      const isRed = (y + i) % 3 === 0;
      p.set(cx - 7 + i - (y > 18 ? 1 : 0), y, isRed ? '#B91C1C' : '#F4ECE0');
      p.set(cx + 7 - i + (y > 18 ? 1 : 0), y, isRed ? '#991B1B' : '#E8DEC8');
    }
  }
  // Iconic braided double black Agal crown cord
  p.rect(cx - 7, 7, 14, 2, '#111827');
  p.rect(cx - 6, 6, 12, 1, '#1F2937');
  p.rect(cx - 4, 7, 3, 1, '#475569');
  p.rect(cx + 1, 7, 3, 1, '#475569');

  // Fine dark warm-umber outline around character for crisp readability
  p.outline('#311B10');
  return p.toCanvas2x();
}

/**
 * Draws the shaded Bedouin Desert Canopy ("Chòi Sa Mạc") + crisp 1px Pixel HD "Cư dân Sa mạc" NPC.
 */
export function drawDesertMerchantNpc(
  ctx: CanvasRenderingContext2D,
  tick: number,
  x: number,
  groundY: number,
  isHovered: boolean,
  isNearby: boolean
) {
  if (!cachedCanopyCanvas) cachedCanopyCanvas = buildCanopySprite();
  if (!cachedMerchantSprite) cachedMerchantSprite = buildMerchantSprite();

  const cx = Math.round(x);
  const gy = Math.round(groundY);
  const bob = Math.sin(tick * 0.0032) > 0.35 ? -2 : 0;

  // Soft cast ground shadow under canopy
  ctx.fillStyle = 'rgba(68, 38, 16, 0.24)';
  ctx.fillRect(cx - 90, gy - 18, 186, 34);
  ctx.fillStyle = 'rgba(68, 38, 16, 0.14)';
  ctx.fillRect(cx - 100, gy - 12, 204, 26);

  // Subtle hover / nearby highlight strip in front of Persian rug
  if (isHovered || isNearby) {
    ctx.fillStyle = isHovered ? 'rgba(253, 224, 71, 0.9)' : 'rgba(251, 191, 36, 0.5)';
    ctx.fillRect(cx - 46, gy + 16, 92, 3);
  }

  // Draw crisp 1px-native Pixel HD Canopy Stall (centered horizontally, rug grounded at gy)
  const cw = cachedCanopyCanvas.width; // 232
  const ch = cachedCanopyCanvas.height; // 196
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cachedCanopyCanvas, Math.round(cx - cw / 2), Math.round(gy - ch + 26));

  // Soft contact shadow directly under merchant's sandals on the Persian carpet
  ctx.fillStyle = 'rgba(38, 20, 10, 0.34)';
  ctx.fillRect(cx - 12, gy + 2, 32, 6);

  // Draw crisp 1px-native Pixel HD Cư dân Sa mạc standing inside the cool shaded canopy (clear of counter!)
  const mw = cachedMerchantSprite.width; // 68
  const mh = cachedMerchantSprite.height; // 96
  ctx.drawImage(
    cachedMerchantSprite,
    Math.round(cx - mw / 2 + 4),
    Math.round(gy - mh + 6 + bob)
  );
  ctx.imageSmoothingEnabled = prevSmooth;

  // Live hanging Moroccan pierced brass lantern suspended cleanly from awning bottom valance edge
  const lx = cx + 60;
  const ly = gy - 96;
  ctx.fillStyle = '#D99B29';
  ctx.fillRect(lx - 1, ly - 10, 4, 2); // tiny brass hook ring at trim edge
  ctx.fillStyle = '#5C3216';
  ctx.fillRect(lx, ly - 8, 2, 8);
  const pulse = 0.24 + Math.sin(tick * 0.006) * 0.08;
  ctx.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
  ctx.fillRect(lx - 10, ly - 2, 22, 22);
  ctx.fillStyle = '#3D2212';
  ctx.fillRect(lx - 5, ly, 12, 2);
  ctx.fillRect(lx - 4, ly + 2, 10, 12);
  ctx.fillRect(lx - 6, ly + 14, 14, 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(lx - 2, ly + 4, 6, 8);
  ctx.fillStyle = '#FEF9C3';
  ctx.fillRect(lx, ly + 6, 2, 4);

  // Clean crisp name plaque centered just above tent ridge peak
  const label = 'Cư dân Sa mạc';
  ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
  const tw = ctx.measureText(label).width;
  const pw = Math.ceil(tw + 18);
  const px = Math.round(cx - pw / 2);
  const py = Math.round(gy - ch + 4);
  ctx.fillStyle = isHovered ? 'rgba(120, 53, 15, 0.96)' : 'rgba(30, 24, 19, 0.84)';
  ctx.fillRect(px, py, pw, 20);
  ctx.fillStyle = isHovered ? '#FDE047' : '#D6B88A';
  ctx.fillRect(px, py, pw, 2);
  ctx.fillRect(px, py + 18, pw, 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFBEB';
  ctx.fillText(label, cx, py + 10.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}
