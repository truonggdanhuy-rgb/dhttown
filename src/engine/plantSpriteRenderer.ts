import { PLANT_CATALOG, PlantId } from '../data/plantCatalog';

// Larger 86x98 canvas for lush, bold, ultra-detailed mature crops while fitting inside 136px row gaps
export const PLANT_SPRITE_W = 86;
export const PLANT_SPRITE_H = 98;
export const PLANT_SOIL_Y = 92;

type RGB = readonly [number, number, number];

class PixelArt {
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

  px(x: number, y: number, rgb: RGB, a = 255) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const i = (iy * this.w + ix) * 4;
    this.data[i] = rgb[0];
    this.data[i + 1] = rgb[1];
    this.data[i + 2] = rgb[2];
    this.data[i + 3] = a;
  }

  rect(x: number, y: number, w: number, h: number, rgb: RGB) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    for (let py = y0; py < y0 + Math.round(h); py++) {
      for (let px = x0; px < x0 + Math.round(w); px++) {
        this.px(px, py, rgb);
      }
    }
  }

  disc(cx: number, cy: number, rx: number, ry: number, rgb: RGB) {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let py = y0; py <= y1; py++) {
      const dy = (py - cy) / ry;
      for (let px = x0; px <= x1; px++) {
        const dx = (px - cx) / rx;
        if (dx * dx + dy * dy <= 1) this.px(px, py, rgb);
      }
    }
  }

  outlinedDisc(cx: number, cy: number, rx: number, ry: number, fill: RGB, outline: RGB) {
    this.disc(cx, cy, rx + 1.15, ry + 1.15, outline);
    this.disc(cx, cy, rx, ry, fill);
  }

  stem(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    curve: number,
    thick: number,
    fill: RGB,
    outline: RGB
  ) {
    const steps = Math.max(14, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.8));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * curve;
      const sy = y0 + (y1 - y0) * t;
      this.disc(sx, sy, thick + 1, thick + 1, outline);
    }
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * curve;
      const sy = y0 + (y1 - y0) * t;
      this.disc(sx, sy, thick, thick, fill);
    }
  }

  leaf(
    cx: number,
    cy: number,
    dir: 1 | -1,
    len: number,
    wid: number,
    tilt: number,
    fill: RGB,
    hi: RGB,
    outline: RGB
  ) {
    const steps = Math.max(10, Math.ceil(len));
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const r = Math.sin(t * Math.PI) * wid;
        const lx = cx + dir * t * len;
        const ly = cy + t * tilt;
        if (pass === 0) {
          this.disc(lx, ly, r + 1.05, r + 1.05, outline);
        } else {
          this.disc(lx, ly, r, r, fill);
          if (t > 0.2 && t < 0.8) {
            this.px(lx, ly - r * 0.35, hi);
          }
        }
      }
    }
  }

  toCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    c.getContext('2d')!.putImageData(this.imgData, 0, 0);
    return c;
  }
}

const OUT_G: RGB = [22, 58, 22];
const OUT_W: RGB = [48, 26, 14];
const LEAF_DP: RGB = [28, 96, 36];
const LEAF_DK: RGB = [42, 132, 48];
const LEAF_MD: RGB = [76, 184, 68];
const LEAF_HI: RGB = [152, 238, 114];

const CX = 43; // Horizontal center of 86px sprite

// Shared sprout stages (identical for all 9 crops)
function buildSproutCanvas(stage: 'baby' | 'mid'): HTMLCanvasElement {
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  g.disc(CX, sy + 1, 10, 3.2, [72, 46, 26]);
  g.disc(CX, sy, 7, 2.2, [98, 66, 40]);

  if (stage === 'baby') {
    g.stem(CX, sy, CX, sy - 14, 0, 1.4, LEAF_MD, OUT_G);
    g.leaf(CX - 1, sy - 13, -1, 9, 3.6, -3, LEAF_MD, LEAF_HI, OUT_G);
    g.leaf(CX + 1, sy - 13, 1, 9, 3.6, -3, LEAF_MD, LEAF_HI, OUT_G);
    g.px(CX - 5, sy - 16, [220, 255, 205]);
  } else {
    g.stem(CX, sy, CX, sy - 25, 1.6, 1.7, LEAF_MD, OUT_G);
    g.leaf(CX - 1, sy - 13, -1, 11, 4, -3, LEAF_DK, LEAF_MD, OUT_G);
    g.leaf(CX + 1, sy - 16, 1, 11, 4, -3, LEAF_DK, LEAF_MD, OUT_G);
    g.leaf(CX - 1, sy - 24, -1, 10, 3.8, -5, LEAF_MD, LEAF_HI, OUT_G);
    g.leaf(CX + 1, sy - 24, 1, 10, 3.8, -5, LEAF_MD, LEAF_HI, OUT_G);
    g.outlinedDisc(CX, sy - 27, 2.5, 2.8, LEAF_HI, OUT_G);
  }
  return g.toCanvas();
}

function buildHuongDuong(): HTMLCanvasElement {
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  g.stem(CX, sy, CX, 34, -2.5, 2.6, LEAF_MD, OUT_G);
  g.leaf(CX - 1, sy - 16, -1, 18, 6.2, -6, LEAF_DK, LEAF_MD, OUT_G);
  g.leaf(CX + 1, sy - 26, 1, 18, 6.2, -7, LEAF_MD, LEAF_HI, OUT_G);
  g.leaf(CX - 2, sy - 38, -1, 14, 5, -5, LEAF_MD, LEAF_HI, OUT_G);

  const fy = 26;
  const petOut: RGB = [138, 72, 10];
  const petGold: RGB = [250, 204, 21];
  const petHi: RGB = [254, 240, 138];

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    g.outlinedDisc(
      CX + Math.cos(a) * 16.5,
      fy + Math.sin(a) * 16.5,
      4.1,
      4.1,
      i % 2 === 0 ? petGold : petHi,
      petOut
    );
  }
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) / 14) * Math.PI * 2;
    g.disc(CX + Math.cos(a) * 12, fy + Math.sin(a) * 12, 3.4, 3.4, petGold);
  }
  g.outlinedDisc(CX, fy, 9, 9, [92, 48, 22], [50, 22, 8]);
  g.disc(CX - 1, fy - 1, 6, 6, [122, 66, 30]);
  for (const [dx, dy] of [[-3, -2], [2, -2], [0, 2], [-4, 2], [4, 2], [0, -4]]) {
    g.px(CX + dx, fy + dy, [176, 110, 52]);
  }
  return g.toCanvas();
}

function buildBong(): HTMLCanvasElement {
  // Large lush cotton plant with 5 extra-fluffy snow-white bolls & rich green leaves
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  g.stem(CX, sy, CX, 32, 1, 2.4, [118, 78, 44], OUT_W);
  g.stem(CX, 66, CX - 20, 44, -4, 1.8, [118, 78, 44], OUT_W);
  g.stem(CX, 62, CX + 20, 42, 4, 1.8, [118, 78, 44], OUT_W);
  g.stem(CX, 46, CX - 13, 28, -2, 1.5, [118, 78, 44], OUT_W);
  g.stem(CX, 46, CX + 13, 26, 2, 1.5, [118, 78, 44], OUT_W);

  g.leaf(CX - 2, sy - 16, -1, 16, 5.2, -4, LEAF_DK, LEAF_MD, OUT_G);
  g.leaf(CX + 2, sy - 18, 1, 16, 5.2, -4, LEAF_DK, LEAF_MD, OUT_G);
  g.leaf(CX - 2, 54, -1, 12, 4.4, -5, LEAF_MD, LEAF_HI, OUT_G);
  g.leaf(CX + 2, 52, 1, 12, 4.4, -5, LEAF_MD, LEAF_HI, OUT_G);

  const drawCottonBoll = (bx: number, by: number, scale: number) => {
    // Pointed green/brown star calyx cradling the fluffy cotton boll
    g.outlinedDisc(bx - 5 * scale, by + 4 * scale, 3 * scale, 2 * scale, [120, 78, 38], OUT_W);
    g.outlinedDisc(bx + 5 * scale, by + 4 * scale, 3 * scale, 2 * scale, [120, 78, 38], OUT_W);
    g.outlinedDisc(bx, by + 5.2 * scale, 6.2 * scale, 3.2 * scale, [138, 92, 46], OUT_W);

    const pOut: RGB = [66, 86, 114];
    const pSh: RGB = [214, 232, 252];
    const pMid: RGB = [242, 248, 255];
    const pHi: RGB = [255, 255, 255];
    g.outlinedDisc(bx - 5 * scale, by + 0.5 * scale, 4.8 * scale, 4.8 * scale, pSh, pOut);
    g.outlinedDisc(bx + 5 * scale, by + 0.5 * scale, 4.8 * scale, 4.8 * scale, pSh, pOut);
    g.outlinedDisc(bx, by - 4.2 * scale, 5.6 * scale, 5.2 * scale, pMid, pOut);
    g.disc(bx - 3.6 * scale, by - 0.5 * scale, 3.8 * scale, 3.8 * scale, pHi);
    g.disc(bx + 3.6 * scale, by - 0.5 * scale, 3.8 * scale, 3.8 * scale, pHi);
    g.disc(bx, by - 3 * scale, 4.6 * scale, 4.2 * scale, pHi);
  };

  drawCottonBoll(CX - 21, 41, 1.1);
  drawCottonBoll(CX + 21, 39, 1.1);
  drawCottonBoll(CX - 12, 25, 1.05);
  drawCottonBoll(CX + 12, 23, 1.05);
  drawCottonBoll(CX, 16, 1.2);
  return g.toCanvas();
}

function buildDau(): HTMLCanvasElement {
  // Large, lush strawberry bush with small toothed leaves, white blossoms & 2 BIG juicy red strawberries!
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  // Dense multi-layered mound of small strawberry foliage
  g.stem(CX, sy, CX, sy - 24, 0, 2, LEAF_DK, OUT_G);
  g.leaf(CX - 2, sy - 11, -1, 18, 5.4, -7, LEAF_DP, LEAF_DK, OUT_G);
  g.leaf(CX + 2, sy - 11, 1, 18, 5.4, -7, LEAF_DP, LEAF_DK, OUT_G);
  g.leaf(CX - 4, sy - 20, -1, 16, 5, -11, LEAF_DK, LEAF_MD, OUT_G);
  g.leaf(CX + 4, sy - 20, 1, 16, 5, -11, LEAF_DK, LEAF_MD, OUT_G);
  g.leaf(CX - 2, sy - 28, -1, 12, 4.5, -14, LEAF_MD, LEAF_HI, OUT_G);
  g.leaf(CX + 2, sy - 28, 1, 12, 4.5, -14, LEAF_MD, LEAF_HI, OUT_G);
  g.outlinedDisc(CX, sy - 33, 4.5, 4.2, LEAF_MD, OUT_G);
  g.disc(CX - 1, sy - 34, 2.5, 2.4, LEAF_HI);

  // Two cute 5-petal white blossoms
  const drawFlower = (fx: number, fy: number) => {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      g.outlinedDisc(
        fx + Math.cos(a) * 3.8,
        fy + Math.sin(a) * 3.8,
        2.2,
        2.2,
        [255, 255, 255],
        [71, 85, 105]
      );
    }
    g.disc(fx, fy, 2.1, 2.1, [250, 204, 21]);
  };
  drawFlower(CX - 7, sy - 44);
  drawFlower(CX + 8, sy - 41);
  g.stem(CX - 2, sy - 32, CX - 7, sy - 40, -1, 1.1, LEAF_MD, OUT_G);
  g.stem(CX + 2, sy - 32, CX + 8, sy - 37, 1, 1.1, LEAF_MD, OUT_G);

  // Arching runners holding 2 BIG plump glossy red strawberries on left & right!
  g.stem(CX - 3, sy - 24, CX - 20, sy - 21, -8, 1.3, LEAF_MD, OUT_G);
  g.stem(CX + 3, sy - 24, CX + 20, sy - 20, -8, 1.3, LEAF_MD, OUT_G);

  const drawBigBerry = (bx: number, by: number) => {
    const bOut: RGB = [108, 12, 26];
    const bRed: RGB = [239, 34, 54];
    const bDk: RGB = [186, 18, 38];
    const bHi: RGB = [255, 148, 162];

    // Broad plump shoulder + tapered juicy tip
    g.outlinedDisc(bx - 2.4, by - 2, 6.4, 6.2, bRed, bOut);
    g.outlinedDisc(bx + 2.4, by - 2, 6.4, 6.2, bRed, bOut);
    g.outlinedDisc(bx, by + 3.5, 6.2, 5.5, bDk, bOut);
    g.outlinedDisc(bx, by + 8, 3.4, 3, bDk, bOut);

    // Inner bright crimson fill
    g.disc(bx, by - 1.5, 7.6, 5.8, bRed);
    g.disc(bx, by + 3, 5.4, 4.8, bRed);
    g.disc(bx, by + 7, 2.5, 2.2, bDk);

    // Glossy specular shine
    g.disc(bx - 3.6, by - 2.6, 1.9, 2.8, bHi);
    g.px(bx - 4, by - 3.8, [255, 240, 244]);

    // Crisp golden seeds
    for (const [sdx, sdy] of [
      [-1, -3],
      [3, -2],
      [5, 1],
      [1, 1],
      [-3, 2],
      [3, 4],
      [-1, 5],
      [0, 8],
    ]) {
      g.px(bx + sdx, by + sdy, [254, 240, 138]);
    }

    // Lush 5-leaf green calyx crown on top
    g.outlinedDisc(bx - 5, by - 8, 3.2, 1.7, LEAF_MD, OUT_G);
    g.outlinedDisc(bx + 5, by - 8, 3.2, 1.7, LEAF_MD, OUT_G);
    g.outlinedDisc(bx - 2, by - 9, 2.8, 1.9, LEAF_HI, OUT_G);
    g.outlinedDisc(bx + 2, by - 9, 2.8, 1.9, LEAF_HI, OUT_G);
    g.outlinedDisc(bx, by - 9.5, 2.5, 2, LEAF_HI, OUT_G);
  };

  drawBigBerry(CX - 20, sy - 13);
  drawBigBerry(CX + 20, sy - 12);
  return g.toCanvas();
}

function buildHoLo(): HTMLCanvasElement {
  // Rustic bamboo trellis with extra-big, plump, gleaming jade Calabash gourds ("Hồ Lô")
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  // Bamboo trellis frame
  g.rect(CX - 25, 16, 4, sy - 16, OUT_W);
  g.rect(CX - 24, 17, 2, sy - 17, [152, 104, 52]);
  g.rect(CX + 21, 16, 4, sy - 16, OUT_W);
  g.rect(CX + 22, 17, 2, sy - 17, [152, 104, 52]);
  g.rect(CX - 29, 18, 58, 5, OUT_W);
  g.rect(CX - 28, 19, 56, 3, [176, 124, 66]);

  // Climbing vine & lush heart leaves
  g.stem(CX, sy, CX - 14, 20, 7, 1.8, LEAF_MD, OUT_G);
  g.stem(CX, 66, CX + 15, 20, -6, 1.7, LEAF_MD, OUT_G);

  g.leaf(CX - 5, 34, -1, 14, 5.5, -3, LEAF_DK, LEAF_MD, OUT_G);
  g.leaf(CX + 5, 30, 1, 14, 5.5, -4, LEAF_MD, LEAF_HI, OUT_G);
  g.leaf(CX - 2, 18, -1, 14, 5.2, -5, LEAF_MD, LEAF_HI, OUT_G);
  g.leaf(CX + 2, 18, 1, 14, 5.2, -5, LEAF_HI, [202, 250, 160], OUT_G);

  // Two extra-large, plump, glossy Calabash gourds ("Hồ Lô")
  const drawBigGourd = (gx: number, gy: number) => {
    const gOut: RGB = [18, 56, 26];
    const gDk: RGB = [40, 152, 72];
    const gBody: RGB = [88, 214, 110];
    const gHi: RGB = [200, 254, 186];

    // Hanging stem
    g.stem(gx, gy - 15, gx, gy - 9, 0, 1.4, LEAF_DK, OUT_G);
    // Larger upper bulb
    g.outlinedDisc(gx, gy - 7, 6.6, 6.4, gBody, gOut);
    // Larger plump bottom bulb
    g.outlinedDisc(gx, gy + 7.5, 10.2, 10.2, gDk, gOut);
    g.disc(gx, gy - 7, 5.8, 5.6, gBody);
    g.disc(gx - 0.6, gy + 6.5, 9.2, 9.2, gBody);
    // Soft glossy highlights
    g.disc(gx - 2.3, gy - 8.2, 1.9, 2.5, gHi);
    g.disc(gx - 3.4, gy + 4.2, 3, 4, gHi);
    g.px(gx - 3.8, gy + 2.4, [240, 255, 232]);
    // Crimson lucky silk waist cord + knot
    g.rect(gx - 6, gy - 1, 12, 3, [225, 29, 72]);
    g.rect(gx - 5, gy - 1, 10, 1, [253, 164, 175]);
    g.px(gx + 5, gy + 2, [225, 29, 72]);
    g.px(gx + 5, gy + 3, [250, 204, 21]);
  };

  drawBigGourd(CX - 15, 50);
  drawBigGourd(CX + 15, 52);
  return g.toCanvas();
}

function buildTreXanh(): HTMLCanvasElement {
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  const drawCulm = (bx: number, topY: number, w: number) => {
    for (let y = sy; y >= topY; y -= 12) {
      const segH = Math.min(11, y - topY + 1);
      g.rect(bx - 1, y - segH, w + 2, segH, [18, 58, 24]);
      g.rect(bx, y - segH + 1, w, Math.max(1, segH - 2), [56, 178, 76]);
      g.rect(bx, y - segH + 1, 2, Math.max(1, segH - 2), [142, 234, 130]);
      g.rect(bx - 1, y - segH, w + 2, 1, [202, 250, 174]);
    }
  };

  drawCulm(CX - 14, 26, 5);
  drawCulm(CX + 11, 20, 5);
  drawCulm(CX - 2, 10, 6);

  const clusters: Array<[number, number, 1 | -1]> = [
    [CX - 14, 38, -1],
    [CX - 13, 25, -1],
    [CX - 2, 26, 1],
    [CX - 2, 13, -1],
    [CX + 2, 15, 1],
    [CX + 13, 21, 1],
    [CX + 12, 37, 1],
  ];
  for (const [lx, ly, dir] of clusters) {
    g.leaf(lx, ly, dir, 16, 2.7, -5, LEAF_MD, LEAF_HI, OUT_G);
    g.leaf(lx, ly + 2, dir, 12, 2.2, 2, LEAF_DK, LEAF_MD, OUT_G);
  }
  return g.toCanvas();
}

function buildCamTuCau(): HTMLCanvasElement {
  // Clean, dreamy Hydrangea: lush broad foliage cradling 3 smooth pastel blue/periwinkle puffball clouds
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  g.stem(CX, sy, CX, 48, 0, 2.4, LEAF_DK, OUT_G);
  g.stem(CX, 64, CX - 15, 45, -3, 1.9, LEAF_DK, OUT_G);
  g.stem(CX, 62, CX + 15, 45, 3, 1.9, LEAF_DK, OUT_G);

  g.leaf(CX - 3, sy - 16, -1, 19, 7, -5, LEAF_DP, LEAF_MD, OUT_G);
  g.leaf(CX + 3, sy - 16, 1, 19, 7, -5, LEAF_DP, LEAF_MD, OUT_G);
  g.leaf(CX - 4, sy - 28, -1, 16, 6, -6, LEAF_DK, LEAF_HI, OUT_G);
  g.leaf(CX + 4, sy - 28, 1, 16, 6, -6, LEAF_DK, LEAF_HI, OUT_G);

  // Smooth rounded cloud puffs with crisp soft-shaded florets (no dark inner clutter!)
  const drawCleanPuff = (px: number, py: number, rad: number, isLavender: boolean) => {
    const out: RGB = isLavender ? [72, 48, 146] : [37, 68, 144];
    const base: RGB = isLavender ? [144, 152, 250] : [86, 160, 250];
    const hi1: RGB = isLavender ? [196, 192, 254] : [164, 208, 254];
    const hi2: RGB = isLavender ? [232, 226, 255] : [214, 236, 255];

    g.outlinedDisc(px, py, rad, rad * 0.9, base, out);

    const dots: Array<[number, number, RGB]> = [
      [-rad * 0.45, -rad * 0.18, hi2],
      [rad * 0.36, -rad * 0.3, hi1],
      [0, -rad * 0.05, hi1],
      [-rad * 0.24, rad * 0.34, hi2],
      [rad * 0.42, rad * 0.24, hi1],
      [0, -rad * 0.52, hi2],
      [0, rad * 0.46, hi1],
    ];
    for (const [dx, dy, col] of dots) {
      g.disc(px + dx, py + dy, 3.2, 2.9, col);
      // Crisp tiny 4-petal white eye without dark outline
      g.px(px + dx, py + dy, [255, 255, 255]);
    }
  };

  drawCleanPuff(CX - 15, 44, 11.5, true);
  drawCleanPuff(CX + 15, 44, 11.5, false);
  drawCleanPuff(CX, 30, 14, false);
  return g.toCanvas();
}

function buildKimTien(): HTMLCanvasElement {
  // Lush ZZ Money Tree adorned with gleaming antique gold coins ("đồng xu vàng")!
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  const drawCoin = (qx: number, qy: number, r = 4.2) => {
    const cOut: RGB = [132, 64, 10];
    const cGold: RGB = [250, 204, 21];
    const cHi: RGB = [254, 249, 195];
    g.outlinedDisc(qx, qy, r, r, cGold, cOut);
    g.disc(qx - 0.8, qy - 0.8, r * 0.55, r * 0.55, cHi);
    g.rect(qx - 1, qy - 1, 2, 2, cOut);
  };

  const drawBranch = (bx: number, topX: number, topY: number, pairs: number) => {
    g.stem(bx, sy, topX, topY, (topX - bx) * 0.18, 2, LEAF_DK, OUT_G);
    for (let i = 1; i <= pairs; i++) {
      const t = i / (pairs + 0.5);
      const px = bx + (topX - bx) * t;
      const py = sy + (topY - sy) * t;
      g.leaf(px - 1, py, -1, 9.5, 4, -4, LEAF_MD, LEAF_HI, OUT_G);
      g.leaf(px + 1, py, 1, 9.5, 4, -4, LEAF_MD, LEAF_HI, OUT_G);
    }
    g.outlinedDisc(topX, topY - 3, 3.2, 4.2, LEAF_HI, OUT_G);
  };

  drawBranch(CX - 7, CX - 20, 26, 5);
  drawBranch(CX + 7, CX + 20, 24, 5);
  drawBranch(CX, CX, 13, 6);

  drawCoin(CX - 20, 31, 4.4);
  drawCoin(CX + 20, 29, 4.4);
  drawCoin(CX - 7, 48, 4.2);
  drawCoin(CX + 8, 42, 4.2);
  drawCoin(CX, 19, 4.8);
  drawCoin(CX - 11, sy - 4, 4);
  drawCoin(CX + 11, sy - 4, 4);
  return g.toCanvas();
}

function buildTao(): HTMLCanvasElement {
  // Artistic Bonsai Apple Tree ("gốc bonsai đẹp nở ra 2 quả táo đẹp"):
  // Sculpted S-curved gnarled trunk, mossy roots, layered bonsai cloud foliage pads & 2 large glossy crimson apples!
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  const barkDk: RGB = [98, 56, 30];
  const barkMd: RGB = [138, 84, 46];
  const barkHi: RGB = [174, 114, 68];

  // Mossy bonsai root flare at soil base
  g.outlinedDisc(CX - 8, sy - 2, 7.5, 4, LEAF_DK, OUT_G);
  g.disc(CX - 9, sy - 3, 5, 2.5, LEAF_MD);
  g.outlinedDisc(CX + 6, sy - 1, 6, 3, barkDk, OUT_W);

  // Iconic S-curved bonsai trunk sweeping left-to-right then gracefully up
  g.stem(CX - 3, sy - 2, CX - 10, 68, -4, 4.5, barkDk, OUT_W);
  g.stem(CX - 10, 68, CX + 7, 48, 5, 3.8, barkMd, OUT_W);
  g.stem(CX + 7, 48, CX + 1, 28, -3, 2.8, barkMd, OUT_W);
  // Secondary bonsai branch sweeping left for asymmetrical balance
  g.stem(CX - 2, 54, CX - 19, 40, -3, 2.2, barkMd, OUT_W);
  // Secondary lower right twig
  g.stem(CX + 6, 46, CX + 20, 39, 2, 2, barkMd, OUT_W);
  // Warm bark grain highlights
  g.px(CX - 9, 66, barkHi);
  g.px(CX - 8, 63, barkHi);
  g.px(CX + 5, 48, barkHi);
  g.px(CX + 4, 44, barkHi);

  // Sculpted bonsai cloud foliage pads (left pad, right pad, tall crown pad)
  const drawCloudPad = (px: number, py: number, rx: number, ry: number) => {
    g.outlinedDisc(px, py + 1.5, rx, ry, LEAF_DP, OUT_G);
    g.outlinedDisc(px - rx * 0.42, py, rx * 0.68, ry * 0.88, LEAF_DK, OUT_G);
    g.outlinedDisc(px + rx * 0.42, py, rx * 0.68, ry * 0.88, LEAF_DK, OUT_G);
    g.disc(px, py - ry * 0.15, rx * 0.86, ry * 0.78, LEAF_MD);
    g.disc(px - rx * 0.2, py - ry * 0.42, rx * 0.56, ry * 0.46, LEAF_HI);
  };

  drawCloudPad(CX - 20, 38, 14, 8);
  drawCloudPad(CX + 20, 37, 13, 7.5);
  drawCloudPad(CX, 22, 18, 10.5);

  // Tiny delicate bonsai blossom accents
  for (const [fx, fy] of [[CX - 14, 21], [CX + 11, 18]]) {
    g.disc(fx, fy, 2.2, 2.2, [255, 228, 238]);
    g.px(fx, fy, [250, 204, 21]);
  }

  // 2 BIG, plump, glossy red apples hanging prominently from the left & right bonsai branches!
  const drawHeroApple = (ax: number, ay: number) => {
    const aOut: RGB = [98, 10, 28];
    const aRed: RGB = [235, 30, 62];
    const aDk: RGB = [178, 14, 44];
    const aHi: RGB = [254, 205, 211];

    // Stem + tiny leaf tag
    g.stem(ax, ay - 10, ax, ay - 5, 0, 1.1, OUT_W, OUT_W);
    g.leaf(ax + 1, ay - 8, 1, 5.5, 2.1, -2, LEAF_HI, [210, 252, 170], OUT_G);

    // Classic plump double-lobed apple silhouette
    g.outlinedDisc(ax - 2.3, ay, 5.4, 5.8, aRed, aOut);
    g.outlinedDisc(ax + 2.3, ay, 5.4, 5.8, aDk, aOut);
    g.disc(ax, ay + 0.5, 6.2, 5.4, aRed);
    g.disc(ax - 1.5, ay - 0.5, 4.5, 4.2, aRed);
    // Crisp glossy highlight
    g.disc(ax - 2.6, ay - 1.8, 1.8, 2.3, aHi);
    g.px(ax - 2.9, ay - 2.8, [255, 255, 255]);
  };

  drawHeroApple(CX - 18, 49);
  drawHeroApple(CX + 18, 47);
  return g.toCanvas();
}

function buildOaiHuong(): HTMLCanvasElement {
  // Clean, graceful 5-spike Lavender bouquet with clear spacing between every purple stalk
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;

  const sageDk: RGB = [74, 128, 96];
  const sageHi: RGB = [150, 210, 170];

  // Clean silvery-sage base leaves
  g.leaf(CX - 2, sy - 6, -1, 16, 2.7, -9, sageDk, sageHi, OUT_G);
  g.leaf(CX + 2, sy - 6, 1, 16, 2.7, -9, sageDk, sageHi, OUT_G);
  g.leaf(CX - 1, sy - 8, -1, 12, 2.4, -14, sageHi, [192, 236, 204], OUT_G);
  g.leaf(CX + 1, sy - 8, 1, 12, 2.4, -14, sageHi, [192, 236, 204], OUT_G);

  // 5 well-spaced, crisp arching lavender spikes (never blurry or crowded)
  const spikes: Array<[number, number, number]> = [
    [CX - 20, 32, -3],
    [CX - 10, 20, -1.5],
    [CX, 14, 0],
    [CX + 10, 20, 1.5],
    [CX + 20, 32, 3],
  ];

  const lavOut: RGB = [72, 26, 144];
  const lavDk: RGB = [147, 51, 234];
  const lavLt: RGB = [221, 186, 254];

  for (const [tx, topY, curve] of spikes) {
    g.stem(CX, sy - 7, tx, topY + 14, curve, 1.2, sageDk, OUT_G);
    for (let y = topY + 18; y >= topY; y -= 4.5) {
      g.outlinedDisc(tx - 1.7, y, 2.2, 1.9, lavDk, lavOut);
      g.outlinedDisc(tx + 1.7, y - 1, 2.2, 1.9, lavLt, lavOut);
    }
    g.outlinedDisc(tx, topY - 2.2, 2.1, 2.5, lavLt, lavOut);
  }
  return g.toCanvas();
}

function buildLuaMi(): HTMLCanvasElement {
  // Golden wheat bundle with plump grain ears & warm swaying blades
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;
  const wheatOut: RGB = [120, 74, 12];
  const wheatGold: RGB = [245, 194, 46];
  const wheatHi: RGB = [254, 240, 138];
  const stalkCol: RGB = [194, 146, 52];

  const stalks: Array<[number, number, number]> = [
    [CX - 18, 28, -3],
    [CX - 9, 20, -1.5],
    [CX, 16, 0],
    [CX + 9, 20, 1.5],
    [CX + 18, 28, 3],
  ];
  for (const [tx, topY, curve] of stalks) {
    g.stem(CX, sy - 4, tx, topY + 14, curve, 1.3, stalkCol, wheatOut);
    for (let y = topY + 16; y >= topY; y -= 4) {
      g.outlinedDisc(tx - 2.2, y, 2.4, 1.8, wheatGold, wheatOut);
      g.outlinedDisc(tx + 2.2, y - 1, 2.4, 1.8, wheatHi, wheatOut);
    }
    g.outlinedDisc(tx, topY - 3, 2, 2.8, wheatHi, wheatOut);
  }
  g.leaf(CX - 3, sy - 6, -1, 13, 2.5, -6, stalkCol, wheatGold, wheatOut);
  g.leaf(CX + 3, sy - 6, 1, 13, 2.5, -6, stalkCol, wheatGold, wheatOut);
  return g.toCanvas();
}

function buildCaRot(): HTMLCanvasElement {
  // Two plump orange carrots peeking out of soil with lush feathery green tops
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;
  const carOut: RGB = [134, 46, 10];
  const carOrg: RGB = [249, 115, 22];
  const carHi: RGB = [253, 186, 116];

  const drawCarrot = (cx: number, tilt: number, rootY: number) => {
    // Feathery green leaves above carrot crown
    g.leaf(cx - 2, rootY - 2, -1, 16, 3.2, -12, LEAF_DK, LEAF_HI, OUT_G);
    g.leaf(cx + 2, rootY - 2, 1, 16, 3.2, -12, LEAF_DK, LEAF_HI, OUT_G);
    g.leaf(cx, rootY - 4, 1, 14, 2.8, -16, LEAF_MD, LEAF_HI, OUT_G);
    g.leaf(cx, rootY - 4, -1, 14, 2.8, -16, LEAF_MD, LEAF_HI, OUT_G);

    // Tapered plump carrot root
    for (let t = 0; t <= 1; t += 0.08) {
      const y = rootY + t * 24;
      const rx = 7.5 * (1 - t * 0.78);
      g.outlinedDisc(cx + t * tilt, y, rx, 3.2, carOrg, carOut);
      g.disc(cx + t * tilt - rx * 0.28, y, rx * 0.42, 1.8, carHi);
    }
  };

  drawCarrot(CX - 10, -2, sy - 26);
  drawCarrot(CX + 11, 2, sy - 22);
  return g.toCanvas();
}

function buildNgoVang(): HTMLCanvasElement {
  // Tall sweet corn stalks with golden corn cobs & emerald husks
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;
  const cornOut: RGB = [132, 82, 8];
  const cornGold: RGB = [250, 204, 21];
  const cornHi: RGB = [254, 249, 195];

  g.stem(CX, sy, CX, 22, 0, 2.6, LEAF_MD, OUT_G);
  g.leaf(CX - 2, sy - 16, -1, 20, 4.4, -7, LEAF_DK, LEAF_HI, OUT_G);
  g.leaf(CX + 2, sy - 22, 1, 20, 4.4, -7, LEAF_DK, LEAF_HI, OUT_G);
  g.leaf(CX - 2, 46, -1, 17, 3.8, -9, LEAF_MD, LEAF_HI, OUT_G);
  g.leaf(CX + 2, 42, 1, 17, 3.8, -9, LEAF_MD, LEAF_HI, OUT_G);

  // Tassel crown
  g.stem(CX, 22, CX - 5, 12, -2, 1.1, cornGold, cornOut);
  g.stem(CX, 22, CX + 5, 12, 2, 1.1, cornGold, cornOut);

  const drawCob = (cx: number, cy: number) => {
    g.outlinedDisc(cx, cy, 5.2, 9.5, cornGold, cornOut);
    g.disc(cx - 1.5, cy - 2, 2.2, 6, cornHi);
    g.leaf(cx - 2, cy + 7, -1, 9, 2.8, -11, LEAF_DK, LEAF_MD, OUT_G);
    g.leaf(cx + 2, cy + 7, 1, 9, 2.8, -11, LEAF_DK, LEAF_MD, OUT_G);
  };
  drawCob(CX - 10, 56);
  drawCob(CX + 10, 50);
  return g.toCanvas();
}

function buildCaChua(): HTMLCanvasElement {
  // Bushy tomato vine laden with 4 glossy bright-red cherry tomatoes
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;
  const tomOut: RGB = [110, 12, 16];
  const tomRed: RGB = [239, 68, 68];
  const tomHi: RGB = [254, 202, 202];

  g.stem(CX, sy, CX - 4, 28, -3, 2.4, LEAF_DK, OUT_G);
  g.stem(CX, sy - 14, CX + 14, 38, 3, 2, LEAF_DK, OUT_G);
  g.stem(CX - 2, 56, CX - 16, 44, -2, 1.8, LEAF_MD, OUT_G);

  g.outlinedDisc(CX - 14, 42, 11, 7, LEAF_DK, OUT_G);
  g.outlinedDisc(CX + 13, 40, 11, 7, LEAF_DK, OUT_G);
  g.outlinedDisc(CX, 28, 13, 8, LEAF_MD, OUT_G);
  g.disc(CX, 26, 9, 5, LEAF_HI);

  const drawTomato = (tx: number, ty: number, r = 6) => {
    g.outlinedDisc(tx, ty, r, r * 0.92, tomRed, tomOut);
    g.disc(tx - 1.8, ty - 1.8, r * 0.35, r * 0.35, tomHi);
    g.rect(tx - 2, ty - r, 4, 2, OUT_G);
    g.px(tx, ty - r, LEAF_HI);
  };
  drawTomato(CX - 15, 52, 6.2);
  drawTomato(CX + 14, 49, 6.2);
  drawTomato(CX - 2, 42, 5.8);
  drawTomato(CX + 5, 64, 5.4);
  return g.toCanvas();
}

function buildBiDo(): HTMLCanvasElement {
  // Plump ribbed autumn pumpkin resting on broad emerald leaves & curly vine
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;
  const pOut: RGB = [116, 40, 8];
  const pDk: RGB = [217, 78, 14];
  const pMd: RGB = [249, 115, 22];
  const pHi: RGB = [253, 186, 116];

  g.leaf(CX - 8, sy - 6, -1, 18, 5, -3, LEAF_DK, LEAF_HI, OUT_G);
  g.leaf(CX + 8, sy - 6, 1, 18, 5, -3, LEAF_DK, LEAF_HI, OUT_G);
  g.stem(CX + 12, sy - 16, CX + 22, sy - 32, 4, 1.3, LEAF_MD, OUT_G);

  const py = sy - 16;
  g.outlinedDisc(CX - 11, py, 8.5, 12.5, pDk, pOut);
  g.outlinedDisc(CX + 11, py, 8.5, 12.5, pDk, pOut);
  g.outlinedDisc(CX - 5, py + 0.5, 8.5, 13.5, pMd, pOut);
  g.outlinedDisc(CX + 5, py + 0.5, 8.5, 13.5, pMd, pOut);
  g.outlinedDisc(CX, py + 1, 7.5, 14, pHi, pOut);
  g.disc(CX - 1, py - 2, 4, 9, [254, 215, 170]);
  g.stem(CX, py - 12, CX + 4, py - 21, 2, 2.2, LEAF_DK, OUT_G);
  return g.toCanvas();
}

function buildDuaHau(): HTMLCanvasElement {
  // Big glossy dark-and-light striped watermelon with lush vine leaves
  const g = new PixelArt(PLANT_SPRITE_W, PLANT_SPRITE_H);
  const sy = PLANT_SOIL_Y;
  const melOut: RGB = [12, 54, 24];
  const melLt: RGB = [134, 239, 172];
  const melDk: RGB = [22, 101, 52];

  g.leaf(CX - 10, sy - 8, -1, 18, 5, -5, LEAF_DK, LEAF_HI, OUT_G);
  g.leaf(CX + 10, sy - 8, 1, 18, 5, -5, LEAF_DK, LEAF_HI, OUT_G);

  const my = sy - 17;
  g.outlinedDisc(CX, my, 18, 15, melLt, melOut);
  // Crisp dark green watermelon stripes
  for (const sx of [-11, -4, 4, 11]) {
    g.stem(CX + sx * 0.7, my - 13, CX + sx * 0.7, my + 13, sx * 0.35, 1.8, melDk, melDk);
  }
  g.disc(CX - 6, my - 6, 4.5, 2.5, [220, 252, 231]);
  g.stem(CX, my - 14, CX + 5, my - 23, 2, 1.5, LEAF_DK, OUT_G);
  return g.toCanvas();
}

const sproutBabyCache: { canvas?: HTMLCanvasElement } = {};
const sproutMidCache: { canvas?: HTMLCanvasElement } = {};
const matureCache = new Map<PlantId, HTMLCanvasElement>();
const thumbCache = new Map<PlantId, string>();

export function getSproutSprite(stage: 'baby' | 'mid'): HTMLCanvasElement {
  if (stage === 'baby') {
    if (!sproutBabyCache.canvas) sproutBabyCache.canvas = buildSproutCanvas('baby');
    return sproutBabyCache.canvas;
  }
  if (!sproutMidCache.canvas) sproutMidCache.canvas = buildSproutCanvas('mid');
  return sproutMidCache.canvas;
}

export function getMaturePlantSprite(plantId: PlantId): HTMLCanvasElement {
  const hit = matureCache.get(plantId);
  if (hit) return hit;

  let c: HTMLCanvasElement;
  switch (plantId) {
    case 'huong_duong':
      c = buildHuongDuong();
      break;
    case 'bong':
      c = buildBong();
      break;
    case 'dau':
      c = buildDau();
      break;
    case 'ho_lo':
      c = buildHoLo();
      break;
    case 'tre_xanh':
      c = buildTreXanh();
      break;
    case 'cam_tu_cau':
      c = buildCamTuCau();
      break;
    case 'kim_tien':
      c = buildKimTien();
      break;
    case 'tao':
      c = buildTao();
      break;
    case 'oai_huong':
      c = buildOaiHuong();
      break;
    case 'lua_mi':
      c = buildLuaMi();
      break;
    case 'ca_rot':
      c = buildCaRot();
      break;
    case 'ngo_vang':
      c = buildNgoVang();
      break;
    case 'ca_chua':
      c = buildCaChua();
      break;
    case 'bi_do':
      c = buildBiDo();
      break;
    case 'dua_hau':
      c = buildDuaHau();
      break;
  }
  matureCache.set(plantId, c);
  return c;
}

export function getPlantThumbUrl(plantId: PlantId): string {
  const hit = thumbCache.get(plantId);
  if (hit) return hit;

  const sprite = getMaturePlantSprite(plantId);
  const sCtx = sprite.getContext('2d')!;
  const { width: sw, height: sh, data } = sCtx.getImageData(
    0,
    0,
    sprite.width,
    sprite.height
  );

  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const c = document.createElement('canvas');
  c.width = 76;
  c.height = 76;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  if (maxX >= minX && maxY >= minY) {
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const pad = 4;
    const avail = 76 - pad * 2;
    const scale = Math.min(avail / bw, avail / bh);
    const dw = Math.max(1, Math.round(bw * scale));
    const dh = Math.max(1, Math.round(bh * scale));
    const dx = Math.round((76 - dw) / 2);
    const dy = Math.round((76 - dh) / 2);
    ctx.drawImage(sprite, minX, minY, bw, bh, dx, dy, dw, dh);
  } else {
    ctx.drawImage(sprite, 1, 4, PLANT_SPRITE_W - 2, 86, 0, 0, 76, 76);
  }

  const url = c.toDataURL('image/png');
  thumbCache.set(plantId, url);
  return url;
}

export function warmPlantSprites() {
  getSproutSprite('baby');
  getSproutSprite('mid');
  for (const p of PLANT_CATALOG) {
    getMaturePlantSprite(p.id);
    getPlantThumbUrl(p.id);
  }
}
