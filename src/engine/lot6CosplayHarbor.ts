import thousandSunnyUrl from '../assets/thousand_sunny.png';
import {
  buildHibiscusShrubProp,
  buildLowRiversideSedgeProp,
  buildLushFlowerPatchProp,
  buildWhiteDaisyTuftProp,
} from './xomCuiCountrysideProps';
import type { Point2D, WorldRect } from './xomCuiWorld';

// =========================================================================
// LOT 6: PIXEL FULL-HD OUTDOOR COSPLAY HARBOR COVE & THOUSAND SUNNY SHIP
// Bounds fit cleanly between East 1 (x~2712) and East 2 (x~3202),
// and between Mid-Town Blvd (y~800) and Riverside Promenade (y~1114).
// =========================================================================

type RGB = readonly [number, number, number];

export const LOT6_BOUNDS = {
  x1: 2738,
  y1: 834,
  x2: 3176,
  y2: 1086,
  cx: 2957,
} as const;

export const LOT6_WATER_RECT: WorldRect = {
  x1: 2852,
  y1: 850,
  x2: 3164,
  y2: 1014,
};

export const LOT6_PIER_DECK_RECT: WorldRect = {
  x1: 2844,
  y1: 958,
  x2: 2930,
  y2: 1012,
};

export const LOT6_SHIP_RENDER = {
  anchorX: 3036,
  waterlineY: 984,
  drawW: 258,
  drawH: 201,
  bollardX: 2922,
  bollardY: 978,
} as const;

export const LOT6_HARBOR_HIT_RECT: WorldRect = {
  x1: 2876,
  y1: 786,
  x2: 3168,
  y2: 1006,
};

export const LOT6_HARBOR_ARCH_HIT_RECT: WorldRect = {
  x1: 2742,
  y1: 806,
  x2: 2864,
  y2: 916,
};

// Player walks smoothly onto the cosplay wooden pier facing the Thousand Sunny
export const LOT6_INTERACT_SPOT: Point2D = {
  x: 2888,
  y: 1034,
};

// Solid collision rectangles inside Lot 6 (organic cove water + solid props; boardwalk, pier & bench front stay walkable!)
export const LOT6_OBSTACLES: WorldRect[] = [
  // Curved harbor bay water (excludes walkable pier finger 2844..2930, y:958..1012)
  { x1: 2856, y1: 850, x2: 3166, y2: 958 },
  { x1: 2930, y1: 958, x2: 3166, y2: 1014 },
  // Northern seawall & coastal greenery along top rim
  { x1: 2848, y1: 836, x2: 3174, y2: 856 },
  // Eastern seawall palm, boulders & garden beds
  { x1: 3136, y1: 856, x2: 3176, y2: 1082 },
  // Western Cosplay Arch, Palm tree, Pirate Chest & Bench
  { x1: 2744, y1: 874, x2: 2846, y2: 910 }, // lot6_cosplay_arch
  { x1: 2742, y1: 938, x2: 2784, y2: 974 }, // lot6_palm_l
  { x1: 2744, y1: 984, x2: 2816, y2: 1022 }, // lot6_pirate_chest
  { x1: 2744, y1: 1038, x2: 2818, y2: 1080 }, // lot6_hydrangea_sw & lantern
  // Pier mooring bollard post & telescope
  { x1: 2912, y1: 966, x2: 2932, y2: 992 },
  { x1: 2948, y1: 1020, x2: 3022, y2: 1068 }, // lot6_cosplay_bench
  { x1: 3044, y1: 1026, x2: 3118, y2: 1076 }, // lot6_telescope_anchor & flower bed
];

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hash2d(x: number, y: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return h - Math.floor(h);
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
    if (alpha >= 255) {
      this.data[i] = rgb[0];
      this.data[i + 1] = rgb[1];
      this.data[i + 2] = rgb[2];
      this.data[i + 3] = 255;
      return;
    }
    const srcA = alpha / 255;
    const dstA = this.data[i + 3] / 255;
    const outA = srcA + dstA * (1 - srcA);
    if (outA <= 0) return;
    this.data[i] = Math.round((rgb[0] * srcA + this.data[i] * dstA * (1 - srcA)) / outA);
    this.data[i + 1] = Math.round((rgb[1] * srcA + this.data[i + 1] * dstA * (1 - srcA)) / outA);
    this.data[i + 2] = Math.round((rgb[2] * srcA + this.data[i + 2] * dstA * (1 - srcA)) / outA);
    this.data[i + 3] = Math.round(outA * 255);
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

  line(x0: number, y0: number, x1: number, y1: number, rgb: RGB, thickness = 1, alpha = 255) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    const half = (thickness - 1) / 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + dx * t;
      const cy = y0 + dy * t;
      if (thickness <= 1) {
        this.px(cx, cy, rgb, alpha);
      } else {
        for (let oy = -Math.floor(half); oy <= Math.ceil(half); oy++) {
          for (let ox = -Math.floor(half); ox <= Math.ceil(half); ox++) {
            this.px(cx + ox, cy + oy, rgb, alpha);
          }
        }
      }
    }
  }

  toScaledCanvas(scale = 2): HTMLCanvasElement {
    const native = createCanvas(this.w, this.h);
    native.getContext('2d')!.putImageData(this.imgData, 0, 0);
    if (scale === 1) return native;
    const out = createCanvas(this.w * scale, this.h * scale);
    const oCtx = out.getContext('2d')!;
    oCtx.imageSmoothingEnabled = false;
    oCtx.drawImage(native, 0, 0, out.width, out.height);
    return out;
  }
}

const PIXEL_FONT_5: Record<string, string[]> = {
  S: ['0111', '1000', '0110', '0001', '1110'],
  U: ['1001', '1001', '1001', '1001', '0110'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  Y: ['1001', '1001', '0110', '0100', '0100'],
  B: ['1110', '1001', '1110', '1001', '1110'],
  A: ['0110', '1001', '1111', '1001', '1001'],
  P: ['1110', '1001', '1110', '1000', '1000'],
  O: ['0110', '1001', '1001', '1001', '0110'],
  R: ['1110', '1001', '1110', '1010', '1001'],
  T: ['1111', '0100', '0100', '0100', '0100'],
  ' ': ['00', '00', '00', '00', '00'],
};

function drawGridPixelLabel(
  g: PixelGrid,
  text: string,
  cx: number,
  topY: number,
  col: RGB,
  shadowCol?: RGB
) {
  const glyphs = text.split('').map((ch) => PIXEL_FONT_5[ch] ?? PIXEL_FONT_5[' ']);
  let totalW = 0;
  for (let i = 0; i < glyphs.length; i++) {
    totalW += glyphs[i][0].length;
    if (i < glyphs.length - 1) totalW += 1;
  }
  let curX = Math.round(cx - totalW / 2);
  for (const glyph of glyphs) {
    for (let r = 0; r < glyph.length; r++) {
      for (let c = 0; c < glyph[r].length; c++) {
        if (glyph[r][c] === '1') {
          if (shadowCol) g.px(curX + c, topY + r + 1, shadowCol);
          g.px(curX + c, topY + r, col);
        }
      }
    }
    curX += glyph[0].length + 1;
  }
}

// =========================================================================
// 1. PIXEL FULL-HD HARBOR QUAY, ORGANIC COVE BAY & TIMBER BOARDWALK GROUND
// =========================================================================

export function drawLot6HarborGround(ctx: CanvasRenderingContext2D): void {
  const { x1, y1, x2, y2 } = LOT6_BOUNDS;
  const nw = Math.ceil((x2 - x1) / 2); // 219 native (2x -> 438 world)
  const nh = Math.ceil((y2 - y1) / 2); // 126 native (2x -> 252 world)
  const g = new PixelGrid(nw, nh);

  // Local native water lagoon polygon/oval bounds (matches LOT6_WATER_RECT)
  const wx1 = Math.round((LOT6_WATER_RECT.x1 - x1) / 2); // ~57
  const wy1 = Math.round((LOT6_WATER_RECT.y1 - y1) / 2); // ~8
  const wx2 = Math.round((LOT6_WATER_RECT.x2 - x1) / 2); // ~213
  const wy2 = Math.round((LOT6_WATER_RECT.y2 - y1) / 2); // ~90
  const wCx = (wx1 + wx2) * 0.5;
  const wCy = (wy1 + wy2) * 0.5;
  const wRx = (wx2 - wx1) * 0.5;
  const wRy = (wy2 - wy1) * 0.5;

  const stoneOut: RGB = [96, 82, 66];
  const stoneLight: RGB = [242, 232, 210];
  const stoneMid: RGB = [228, 214, 188];
  const stoneWarm: RGB = [216, 198, 168];
  const curbHi: RGB = [249, 242, 226];
  const curbShade: RGB = [164, 146, 120];
  const grassEdge: RGB = [128, 178, 96];

  // 1. Organic stone coastal park promenade + subtle cobblestone texture (zero raw flat boxes)
  for (let py = 0; py < nh; py++) {
    for (let px = 0; px < nw; px++) {
      // Softly rounded park corner silhouette blending naturally into Xóm Củi grass!
      const inCorner =
        (px < 4 && py < 4 && px + py < 4) ||
        (px > nw - 5 && py < 4 && nw - 1 - px + py < 4) ||
        (px < 4 && py > nh - 5 && px + (nh - 1 - py) < 4) ||
        (px > nw - 5 && py > nh - 5 && nw - 1 - px + (nh - 1 - py) < 4);
      if (inCorner) continue;

      const isBorder =
        px === 0 || py === 0 || px === nw - 1 || py === nh - 1;
      if (isBorder) {
        g.px(px, py, stoneOut);
        continue;
      }
      if (px === 1 || py === 1) {
        g.px(px, py, curbHi);
        continue;
      }

      // Organic limestone flagstone grid with slight color variation
      const tileR = Math.floor(py / 6);
      const shift = (tileR % 2) * 5;
      const tileC = Math.floor((px + shift) / 10);
      const isGrout = py % 6 === 0 || (px + shift) % 10 === 0;
      if (isGrout) {
        g.px(px, py, curbShade);
      } else {
        const h = hash2d(tileC, tileR);
        g.px(px, py, h < 0.36 ? stoneLight : h < 0.72 ? stoneMid : stoneWarm);
      }
    }
  }

  // Soft mossy coastal greenery strips tucked cleanly along north & east promenade corners
  for (let px = 10; px < nw - 8; px++) {
    if (px > 54 && px < 210) continue;
    for (let py = 2; py < 8; py++) {
      if (hash2d(px, py) > 0.25) g.px(px, py, grassEdge);
    }
  }

  // 2. Honey-Teak Boardwalk Deck Terrace on the West Shore (native x: 3..57, y: 8..95)
  const deckOut: RGB = [74, 42, 20];
  const plankA: RGB = [194, 134, 78];
  const plankB: RGB = [178, 118, 66];
  const plankHi: RGB = [220, 162, 104];
  const plankGroove: RGB = [122, 74, 38];

  g.rect(3, 8, 55, 88, deckOut);
  for (let py = 9; py < 95; py++) {
    const plankIdx = Math.floor((py - 9) / 4);
    const rowInPlank = (py - 9) % 4;
    for (let px = 4; px < 57; px++) {
      if (rowInPlank === 3) {
        g.px(px, py, plankGroove);
      } else if (rowInPlank === 0) {
        g.px(px, py, plankHi);
      } else {
        const seam = (px + plankIdx * 11) % 18 === 0;
        g.px(px, py, seam ? plankGroove : plankIdx % 2 === 0 ? plankA : plankB);
      }
    }
  }
  // Vertical teak framing rails on left & shore edge of boardwalk
  g.rect(4, 9, 2, 85, plankGroove);
  g.rect(55, 9, 2, 85, plankGroove);

  // 3. Organic Curved Coastal Lagoon Cove ("Vịnh Cosplay") with Sandbars, Reef & Stone Riprap
  const shallowFoam: RGB = [154, 240, 246];
  const waterShallow: RGB = [88, 198, 214];
  const waterMid: RGB = [50, 156, 178];
  const waterDeep: RGB = [32, 116, 146];
  const waterAbyss: RGB = [25, 92, 122];
  const beachSand: RGB = [238, 212, 160];
  const beachWet: RGB = [212, 182, 130];
  const wallDark: RGB = [66, 62, 56];
  const wallMid: RGB = [166, 158, 142];
  const wallHi: RGB = [214, 206, 188];

  for (let py = wy1 - 5; py <= wy2 + 4; py++) {
    for (let px = wx1 - 4; px <= wx2 + 4; px++) {
      // Rounded superellipse lagoon shape (soft organic corners instead of sharp box!)
      const nx = (px - wCx) / wRx;
      const ny = (py - wCy) / wRy;
      const superDist = Math.pow(Math.abs(nx), 4.2) + Math.pow(Math.abs(ny), 4.2);
      const wobble =
        Math.sin(px * 0.16 + py * 0.12) * 0.035 +
        Math.cos(px * 0.1 - py * 0.19) * 0.025;
      const d = superDist + wobble;

      if (d <= 0.92) {
        // Inside crystal-clear lagoon cove
        const depthNorm = 1 - Math.min(1, d / 0.92);
        const topShadow = py < wy1 + 4 || px > wx2 - 5;

        // Tiny sandy cove shoal at northeast rim
        const neShoal = px > wx2 - 22 && py < wy1 + 16 && d > 0.65;
        if (neShoal) {
          g.px(px, py, d > 0.8 ? beachSand : beachWet);
          continue;
        }

        let col: RGB;
        if (d > 0.81) col = shallowFoam;
        else if (d > 0.56) col = waterShallow;
        else if (d > 0.30) col = waterMid;
        else if (depthNorm > 0.72) col = waterAbyss;
        else col = waterDeep;

        if (topShadow) {
          col = [
            Math.max(0, col[0] - 24),
            Math.max(0, col[1] - 24),
            Math.max(0, col[2] - 20),
          ];
        }
        g.px(px, py, col);
      } else if (d <= 1.12) {
        // Weathered Pixel HD limestone seawall coping curving neatly around cove
        const blockHash = Math.floor(px / 5) + Math.floor(py / 4);
        if (d > 1.07) {
          g.px(px, py, wallDark);
        } else if (d < 0.97) {
          g.px(px, py, wallDark);
        } else if (py < wCy) {
          g.px(px, py, blockHash % 2 === 0 ? wallHi : wallMid);
        } else {
          g.px(px, py, blockHash % 2 === 0 ? wallMid : wallHi);
        }
      }
    }
  }

  // 4. Crisp 2x Pixel HD Wooden Pier Finger extending cleanly over the bay
  const px1 = Math.round((LOT6_PIER_DECK_RECT.x1 - x1) / 2); // ~53
  const py1 = Math.round((LOT6_PIER_DECK_RECT.y1 - y1) / 2); // ~62
  const px2 = Math.round((LOT6_PIER_DECK_RECT.x2 - x1) / 2); // ~96
  const py2 = Math.round((LOT6_PIER_DECK_RECT.y2 - y1) / 2); // ~89

  // Water shadow beneath pier
  g.rect(px1 + 3, py2, px2 - px1, 3, [14, 58, 76], 140);
  // Dark outline + shaded timber planks
  g.rect(px1, py1, px2 - px1, py2 - py1, deckOut);
  for (let px = px1 + 1; px < px2 - 1; px++) {
    const colInPlank = (px - px1) % 4;
    for (let py = py1 + 2; py < py2 - 2; py++) {
      if (colInPlank === 3) {
        g.px(px, py, plankGroove);
      } else if (colInPlank === 0) {
        g.px(px, py, plankHi);
      } else {
        g.px(px, py, Math.floor((px - px1) / 4) % 2 === 0 ? plankA : plankB);
      }
    }
  }
  // Top & bottom pier stringer rails
  g.rect(px1 + 1, py1 + 1, px2 - px1 - 2, 2, plankGroove);
  g.rect(px1 + 1, py1 + 1, px2 - px1 - 2, 1, plankHi);
  g.rect(px1 + 1, py2 - 3, px2 - px1 - 2, 2, plankGroove);
  // Corner timber pilings + brass caps
  for (const [bx, by] of [
    [px2 - 5, py1 - 1],
    [px2 - 5, py2 - 4],
    [px1 + 2, py1 - 1],
  ]) {
    g.rect(bx, by, 5, 6, deckOut);
    g.rect(bx + 1, by + 1, 3, 4, plankB);
    g.rect(bx + 1, by + 1, 3, 1, [250, 204, 21]);
  }

  // 5. Festive Crimson & Gold Harbor Carpet Approach connecting South Promenade to Pier
  const cx1 = 56;
  const cx2 = 84;
  g.rect(cx1, 90, cx2 - cx1, nh - 91, [104, 22, 34]);
  g.rect(cx1 + 1, 90, cx2 - cx1 - 2, nh - 92, [190, 34, 56]);
  g.rect(cx1 + 2, 90, 1, nh - 92, [250, 204, 21]);
  g.rect(cx2 - 3, 90, 1, nh - 92, [250, 204, 21]);

  // 6. Nautical Rope Railings along the South Seawall Promenade (right of carpet)
  for (let rx = 94; rx <= nw - 12; rx += 24) {
    g.rect(rx, wy2 + 1, 4, 5, deckOut);
    g.rect(rx + 1, wy2 + 2, 2, 3, plankHi);
    if (rx + 24 <= nw - 12) {
      for (let x = rx + 3; x < rx + 24; x++) {
        const sag = Math.round(Math.sin(((x - rx) / 24) * Math.PI) * 1.6);
        g.px(x, wy2 + 3 + sag, [214, 168, 102]);
      }
    }
  }

  const scaled = g.toScaledCanvas(2);
  ctx.drawImage(scaled, x1, y1);
}

// =========================================================================
// 2. TRUE 2x PIXEL-HD CUSTOM PROPS + REUSED MASTER VEGETATION
// =========================================================================

function buildCosplayHarborGateProp(): HTMLCanvasElement {
  // 56x52 -> 112x104 crisp Pixel HD Grand Line Harbor Archway ("SUNNY BAY")
  const g = new PixelGrid(56, 52);
  const out: RGB = [46, 22, 14];
  const cedarDark: RGB = [114, 56, 28];
  const cedarMid: RGB = [166, 92, 46];
  const cedarHi: RGB = [212, 138, 78];
  const roofDark: RGB = [142, 24, 34];
  const roofMid: RGB = [204, 42, 54];
  const roofHi: RGB = [248, 113, 113];
  const gold: RGB = [250, 204, 21];
  const goldDark: RGB = [180, 114, 14];
  const cream: RGB = [254, 246, 220];
  const stoneOut: RGB = [62, 68, 74];
  const stoneMid: RGB = [162, 170, 178];

  // Ground shadow
  g.ellipse(28, 49, 24, 3, [28, 22, 16], 70);

  // Twin carved pillars & stone footings
  for (const px of [7, 43]) {
    g.rect(px - 1, 43, 8, 6, stoneOut);
    g.rect(px, 44, 6, 4, stoneMid);
    g.rect(px, 16, 6, 28, out);
    g.rect(px + 1, 17, 4, 26, cedarMid);
    g.rect(px + 1, 17, 1, 26, cedarHi);
    g.rect(px + 4, 17, 1, 26, cedarDark);
  }

  // Swept Crimson Japanese-Pirate Archway Roof (with upturned corners)
  for (let row = 0; row < 7; row++) {
    const rw = 42 + row * 2;
    const rx = 28 - Math.floor(rw / 2);
    g.rect(rx - 1, 8 + row, rw + 2, 2, out);
    g.rect(rx, 8 + row, rw, 1, row < 2 ? roofHi : row < 5 ? roofMid : roofDark);
  }
  // Upturned roof corner horns & golden finials
  g.rect(2, 11, 4, 3, out);
  g.rect(3, 12, 2, 1, gold);
  g.rect(50, 11, 4, 3, out);
  g.rect(51, 12, 2, 1, gold);

  // Iconic Straw Hat Crest perched on archway ridge!
  g.rect(22, 2, 12, 6, out);
  g.rect(23, 3, 10, 4, gold);
  g.rect(23, 5, 10, 2, roofMid);
  g.rect(19, 6, 18, 3, out);
  g.rect(20, 7, 16, 1, [254, 240, 138]);

  // Gold-rimmed signboard plaque: "SUNNY"
  g.rect(11, 16, 34, 12, out);
  g.rect(12, 17, 32, 10, goldDark);
  g.rect(13, 18, 30, 8, cream);
  drawGridPixelLabel(g, 'SUNNY', 28, 20, [136, 19, 55], [253, 224, 171]);

  // Hanging glowing crimson festival lanterns on left & right eaves
  for (const lx of [5, 48]) {
    g.rect(lx + 1, 15, 1, 3, out);
    g.rect(lx - 1, 18, 5, 7, out);
    g.rect(lx, 19, 3, 5, [249, 115, 22]);
    g.rect(lx + 1, 20, 1, 3, [254, 249, 195]);
  }

  return g.toScaledCanvas(2); // 112 x 104 Pixel HD
}

function buildPixelHdCoconutPalmProp(): HTMLCanvasElement {
  // 56x68 -> 112x136 crisp Pixel HD Coconut Palm (matches buildTallCoconutTree craft!)
  const g = new PixelGrid(56, 68);
  const out: RGB = [42, 28, 16];
  const trunkDark: RGB = [108, 68, 36];
  const trunkMid: RGB = [152, 100, 56];
  const trunkHi: RGB = [188, 134, 82];

  g.ellipse(24, 63, 14, 3.5, [22, 48, 18], 70);

  // Gracefully curved ringed palm trunk
  for (let i = 0; i < 40; i++) {
    const t = i / 40;
    const py = 62 - i;
    const px = 21 + Math.round(Math.sin(t * Math.PI * 0.72) * 5);
    const w = i < 8 ? 6 : i < 24 ? 5 : 4;
    const isRing = i % 4 === 0;
    g.rect(px - 1, py, w + 2, 1, out);
    g.rect(px, py, w, 1, isRing ? trunkDark : trunkMid);
    if (!isRing) g.px(px + 1, py, trunkHi);
  }

  // Lush multi-tone serrated palm fronds arching out
  const topX = 27;
  const topY = 23;
  const drawFrond = (dx: number, dy: number, len: number, droop: number) => {
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const fx = Math.round(topX + dx * s);
      const fy = Math.round(topY + dy * s * 0.78 + t * t * droop);
      const leafLen = Math.max(1, Math.round(Math.sin(t * Math.PI) * 5.2));
      g.px(fx, fy - 1, [26, 72, 26]);
      g.px(fx, fy, [142, 214, 86]);
      for (let d = 1; d <= leafLen; d++) {
        g.px(
          fx + Math.round(dx * d * 0.15),
          fy + d,
          d === leafLen ? [26, 72, 26] : d === 1 ? [104, 186, 68] : [64, 146, 56]
        );
      }
    }
  };

  drawFrond(-0.4, -0.95, 18, 8);
  drawFrond(0.42, -0.92, 18, 8);
  drawFrond(-0.92, -0.62, 24, 12);
  drawFrond(0.92, -0.58, 24, 12);
  drawFrond(-1.05, -0.1, 23, 14);
  drawFrond(1.05, -0.08, 24, 14);
  drawFrond(-0.65, 0.35, 16, 9);
  drawFrond(0.68, 0.35, 16, 9);

  // Shaded tropical coconuts under crown
  for (const [cx, cy] of [
    [topX - 3, topY + 2],
    [topX + 2, topY + 3],
    [topX - 1, topY + 4],
  ]) {
    g.ellipse(cx, cy, 2.3, 2.3, out);
    g.ellipse(cx, cy, 1.5, 1.5, [120, 66, 26]);
    g.px(cx - 1, cy - 1, [184, 124, 68]);
  }

  return g.toScaledCanvas(2); // 112 x 136 Pixel HD
}

function buildPirateTreasureAndBarrelProp(): HTMLCanvasElement {
  // 42x34 -> 84x68 crisp Pixel HD Barrel + Open Treasure Chest + Sailor Lifebuoy
  const g = new PixelGrid(42, 34);
  const out: RGB = [44, 22, 12];
  const woodDark: RGB = [110, 62, 30];
  const woodMid: RGB = [168, 104, 54];
  const woodHi: RGB = [214, 152, 92];
  const iron: RGB = [71, 85, 105];
  const gold: RGB = [250, 204, 21];
  const goldHi: RGB = [254, 249, 195];

  g.ellipse(21, 30, 18, 3, [28, 20, 14], 70);

  // Oak Pirate Barrel (left)
  g.rect(3, 10, 13, 19, out);
  g.rect(4, 11, 11, 17, woodMid);
  g.rect(5, 11, 3, 17, woodHi);
  g.rect(12, 11, 3, 17, woodDark);
  g.rect(4, 14, 11, 2, iron);
  g.rect(4, 23, 11, 2, iron);

  // Open Treasure Chest spilling gold coins & gems (right)
  g.rect(18, 13, 19, 16, out);
  // Open raised lid
  g.rect(19, 14, 17, 5, [153, 27, 27]);
  g.rect(19, 14, 17, 1, gold);
  // Sparkling gold pile inside chest!
  g.rect(20, 18, 15, 4, gold);
  g.px(23, 18, goldHi);
  g.px(28, 19, goldHi);
  g.px(32, 18, [244, 63, 94]); // ruby gem!
  g.px(25, 19, [56, 189, 248]); // sapphire gem!
  // Lower oak chest body with brass trim
  g.rect(19, 21, 17, 7, woodMid);
  g.rect(19, 21, 17, 2, gold);
  g.rect(26, 22, 3, 3, goldHi);

  // Red & white sailor lifebuoy leaning cleanly beside barrel
  g.ellipse(15, 25, 5.5, 5.5, out);
  g.ellipse(15, 25, 4.5, 4.5, [248, 250, 252]);
  g.rect(13, 21, 4, 2, [220, 38, 38]);
  g.rect(13, 28, 4, 2, [220, 38, 38]);
  g.ellipse(15, 25, 2, 2, woodDark);

  return g.toScaledCanvas(2); // 84 x 68 Pixel HD
}

function buildCosplaySeasideBenchProp(): HTMLCanvasElement {
  // 42x26 -> 84x52 crisp Pixel HD Wrought-Iron & Teak Coastal Park Bench + Straw Hat!
  const g = new PixelGrid(42, 26);
  const out: RGB = [38, 26, 20];
  const teakDark: RGB = [132, 74, 34];
  const teakMid: RGB = [184, 114, 60];
  const teakHi: RGB = [224, 158, 96];
  const iron: RGB = [51, 65, 85];

  g.ellipse(21, 22, 18, 3, [28, 22, 18], 65);

  // Iron armrests & legs
  for (const lx of [5, 34]) {
    g.rect(lx, 12, 3, 11, iron);
    g.rect(lx - 1, 13, 5, 2, out);
  }
  // Curved teak backrest slats
  g.rect(6, 7, 30, 8, out);
  g.rect(7, 8, 28, 2, teakHi);
  g.rect(7, 11, 28, 3, teakMid);
  // Bench seat slats
  g.rect(5, 16, 32, 5, out);
  g.rect(6, 17, 30, 2, teakHi);
  g.rect(6, 19, 30, 1, teakDark);

  // Cute mini Straw Hat resting on right end of bench for cosplay photos!
  g.rect(25, 11, 10, 2, out);
  g.rect(26, 11, 8, 1, [254, 240, 138]);
  g.rect(27, 8, 6, 3, out);
  g.rect(28, 9, 4, 2, [250, 204, 21]);
  g.rect(28, 10, 4, 1, [220, 38, 38]);

  return g.toScaledCanvas(2); // 84 x 52 Pixel HD
}

function buildTelescopeAndAnchorProp(): HTMLCanvasElement {
  // 38x34 -> 76x68 crisp Pixel HD Brass Coastal Telescope + Iron Anchor
  const g = new PixelGrid(38, 34);
  const out: RGB = [32, 30, 38];
  const brass: RGB = [234, 179, 8];
  const brassHi: RGB = [254, 240, 138];
  const iron: RGB = [71, 85, 105];
  const ironHi: RGB = [148, 163, 184];

  g.ellipse(19, 30, 15, 3, [26, 22, 18], 65);

  // Brass sightseeing telescope aimed toward the Thousand Sunny (left-up)
  g.rect(10, 26, 8, 4, out);
  g.rect(11, 27, 6, 2, ironHi);
  g.rect(12, 12, 4, 15, out);
  g.rect(13, 13, 2, 13, ironHi);
  g.rect(6, 7, 15, 6, out);
  g.rect(7, 8, 13, 4, brass);
  g.rect(8, 8, 11, 1, brassHi);
  g.rect(5, 6, 3, 7, out);
  g.rect(6, 7, 1, 5, [125, 211, 252]); // lens gleam

  // Heavy Iron Ship Anchor leaning on the right
  g.rect(27, 11, 4, 18, out);
  g.rect(28, 12, 2, 16, ironHi);
  g.rect(24, 15, 10, 3, out);
  g.rect(25, 16, 8, 1, iron);
  g.rect(22, 25, 14, 4, out);
  g.rect(23, 26, 12, 2, ironHi);
  g.rect(22, 22, 3, 4, out);
  g.rect(33, 22, 3, 4, out);

  return g.toScaledCanvas(2); // 76 x 68 Pixel HD
}

function buildHarborLanternPostProp(): HTMLCanvasElement {
  // 18x38 -> 36x76 crisp Pixel HD Harbor Brass-Iron Lantern Pillar
  const g = new PixelGrid(18, 38);
  const out: RGB = [24, 30, 42];
  const iron: RGB = [71, 85, 105];
  const stone: RGB = [180, 186, 194];
  const glow: RGB = [253, 224, 71];
  const glowCore: RGB = [254, 249, 195];

  g.ellipse(9, 35, 6, 2.5, [22, 22, 22], 65);
  g.rect(5, 29, 8, 6, out);
  g.rect(6, 30, 6, 4, stone);
  g.rect(7, 14, 4, 16, out);
  g.rect(8, 15, 2, 14, iron);
  g.rect(4, 5, 10, 10, out);
  g.rect(6, 7, 6, 6, glow);
  g.rect(7, 8, 4, 4, glowCore);
  g.rect(3, 3, 12, 3, out);
  g.rect(6, 1, 6, 2, out);
  g.rect(7, 2, 4, 1, [250, 204, 21]);

  return g.toScaledCanvas(2); // 36 x 76 Pixel HD
}

export interface Lot6PropItem {
  id: string;
  x: number;
  y: number;
  groundY: number;
  canvas: HTMLCanvasElement;
}

export function buildLot6HarborProps(): Lot6PropItem[] {
  const palm = buildPixelHdCoconutPalmProp();
  const lantern = buildHarborLanternPostProp();
  const hydrangea = buildLushFlowerPatchProp('hydrangea');
  const sunflower = buildLushFlowerPatchProp('sunflower');
  const hibiscus = buildHibiscusShrubProp('red');
  const daisy = buildWhiteDaisyTuftProp('full');
  const sedge = buildLowRiversideSedgeProp();

  return [
    {
      id: 'lot6_cosplay_arch',
      x: 2740,
      y: 804,
      groundY: 910,
      canvas: buildCosplayHarborGateProp(),
    },
    {
      id: 'lot6_palm_l',
      x: 2720,
      y: 838,
      groundY: 974,
      canvas: palm,
    },
    {
      id: 'lot6_pirate_crates',
      x: 2742,
      y: 954,
      groundY: 1022,
      canvas: buildPirateTreasureAndBarrelProp(),
    },
    {
      id: 'lot6_hydrangea_sw',
      x: 2738,
      y: 1022,
      groundY: 1080,
      canvas: hydrangea,
    },
    {
      id: 'lot6_lantern_l',
      x: 2806,
      y: 1004,
      groundY: 1078,
      canvas: lantern,
    },
    {
      id: 'lot6_cosplay_bench',
      x: 2944,
      y: 1016,
      groundY: 1068,
      canvas: buildCosplaySeasideBenchProp(),
    },
    {
      id: 'lot6_telescope_anchor',
      x: 3044,
      y: 1008,
      groundY: 1076,
      canvas: buildTelescopeAndAnchorProp(),
    },
    {
      id: 'lot6_sunflower_se',
      x: 3104,
      y: 1012,
      groundY: 1080,
      canvas: sunflower,
    },
    {
      id: 'lot6_palm_r',
      x: 3092,
      y: 832,
      groundY: 968,
      canvas: palm,
    },
    {
      id: 'lot6_hibiscus_e',
      x: 3122,
      y: 952,
      groundY: 1006,
      canvas: hibiscus,
    },
    {
      id: 'lot6_sedge_n',
      x: 2852,
      y: 822,
      groundY: 854,
      canvas: sedge,
    },
    {
      id: 'lot6_daisy_ne',
      x: 3086,
      y: 816,
      groundY: 856,
      canvas: daisy,
    },
  ];
}

// =========================================================================
// 3. ZERO-LAG LIVE WATER, FLOATING THOUSAND SUNNY, BUNTING & SEAGULLS
// =========================================================================

let sunnyImg: HTMLImageElement | null = null;
let sunnyLoaded = false;
let sunnyReflectionCanvas: HTMLCanvasElement | null = null;

function ensureThousandSunnyAssets(): {
  img: HTMLImageElement | null;
  refl: HTMLCanvasElement | null;
} {
  if (!sunnyImg && typeof Image !== 'undefined') {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      sunnyLoaded = true;
      const rw = LOT6_SHIP_RENDER.drawW;
      const rh = 68;
      const rc = createCanvas(rw, rh);
      const rctx = rc.getContext('2d');
      if (rctx) {
        rctx.save();
        rctx.translate(0, rh);
        rctx.scale(1, -0.34);
        rctx.globalAlpha = 0.42;
        rctx.drawImage(
          img,
          0,
          img.height * 0.25,
          img.width,
          img.height * 0.72,
          0,
          0,
          rw,
          LOT6_SHIP_RENDER.drawH * 0.72
        );
        rctx.restore();
        rctx.globalCompositeOperation = 'destination-in';
        const grad = rctx.createLinearGradient(0, 0, 0, rh);
        grad.addColorStop(0, 'rgba(0,0,0,0.85)');
        grad.addColorStop(0.55, 'rgba(0,0,0,0.35)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        rctx.fillStyle = grad;
        rctx.fillRect(0, 0, rw, rh);
      }
      sunnyReflectionCanvas = rc;
    };
    img.src = thousandSunnyUrl;
    sunnyImg = img;
  }
  return {
    img: sunnyLoaded ? sunnyImg : null,
    refl: sunnyReflectionCanvas,
  };
}

/**
 * Draws calm, rounded-cove water waves, sunlight glints & ship reflection.
 */
export function drawLot6HarborWater(
  ctx: CanvasRenderingContext2D,
  tick: number,
  lowQuality = false
): void {
  const wr = LOT6_WATER_RECT;
  const { refl } = ensureThousandSunnyAssets();

  ctx.save();
  // Clip cleanly inside rounded oval lagoon so shimmer never spills over curved seawall corners!
  ctx.beginPath();
  ctx.roundRect(wr.x1 + 4, wr.y1 + 4, wr.x2 - wr.x1 - 8, wr.y2 - wr.y1 - 8, 22);
  ctx.clip();

  const waveCount = lowQuality ? 4 : 7;
  for (let i = 0; i < waveCount; i++) {
    const wy = wr.y1 + 14 + i * 21;
    const shift = Math.sin(tick * 0.0014 + i * 1.15) * 14;
    const xBase = wr.x1 + 16 + ((i * 47) % 60) + shift;
    const len = 58 + ((i * 29) % 40);
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(186, 248, 255, 0.24)' : 'rgba(124, 224, 240, 0.18)';
    ctx.fillRect(Math.round(xBase), wy, len, 2);
    ctx.fillRect(Math.round(xBase + 132), wy + 7, Math.round(len * 0.72), 2);
  }

  if (refl && !lowQuality) {
    const driftX = Math.sin(tick * 0.00072) * 3.4;
    const bobY = Math.sin(tick * 0.0014) * 2.1;
    const rx0 = Math.round(
      LOT6_SHIP_RENDER.anchorX - LOT6_SHIP_RENDER.drawW / 2 + driftX
    );
    const ry0 = Math.round(LOT6_SHIP_RENDER.waterlineY - 22 + bobY * 0.45);
    const strips = 7;
    const sh = Math.floor(refl.height / strips);
    ctx.globalAlpha = 0.52;
    for (let s = 0; s < strips; s++) {
      const waveOff = Math.sin(tick * 0.0028 + s * 0.85) * (1.2 + s * 0.42);
      ctx.drawImage(
        refl,
        0,
        s * sh,
        refl.width,
        sh,
        rx0 + waveOff,
        ry0 + s * sh,
        refl.width,
        sh
      );
    }
    ctx.globalAlpha = 1;
  }

  if (!lowQuality) {
    const sparkle = 0.35 + 0.35 * Math.sin(tick * 0.0032);
    ctx.fillStyle = `rgba(255, 255, 255, ${sparkle.toFixed(2)})`;
    for (let k = 0; k < 5; k++) {
      const sx = wr.x1 + 26 + k * 56 + Math.round(Math.sin(tick * 0.0018 + k) * 6);
      const sy = wr.y1 + 14 + ((k * 37) % 116);
      ctx.fillRect(sx, sy, 5, 2);
    }
  }

  ctx.restore();
}

/**
 * Draws the Thousand Sunny smoothly floating on Lot 6 water + swaying rope,
 * festooned harbor bunting flags, twinkling lanterns, and circling seagulls!
 */
export function drawLot6ThousandSunnyShip(
  ctx: CanvasRenderingContext2D,
  tick: number,
  isHovered = false,
  lowQuality = false
): void {
  const { img } = ensureThousandSunnyAssets();
  const { anchorX, waterlineY, drawW, drawH, bollardX, bollardY } = LOT6_SHIP_RENDER;

  const bobY =
    Math.sin(tick * 0.0014) * 2.2 + Math.sin(tick * 0.0028 + 0.5) * 0.55;
  const driftX = Math.sin(tick * 0.00072) * 3.4;
  const roll = Math.sin(tick * 0.0011 + 0.7) * 0.018;

  const shipCx = anchorX + driftX;
  const shipPivotY = waterlineY - 12 + bobY;

  // 1. Concentric gentle ocean ripple rings around hull
  const ripplePulse = 0.5 + 0.5 * Math.sin(tick * 0.0024);
  ctx.save();
  ctx.strokeStyle = `rgba(224, 249, 255, ${(0.30 + ripplePulse * 0.22).toFixed(2)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(
    shipCx + 2,
    waterlineY - 2,
    102 + ripplePulse * 6,
    12 + ripplePulse * 2,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  if (!lowQuality) {
    ctx.strokeStyle = `rgba(165, 243, 252, ${(0.24 - ripplePulse * 0.12).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(
      shipCx + 2,
      waterlineY,
      118 + (1 - ripplePulse) * 7,
      15,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }
  ctx.restore();

  // 2. Swaying catenary mooring rope linking pier bollard to Thousand Sunny bow
  const bowCleatX = shipCx - 78;
  const bowCleatY = shipPivotY - 34;
  const midX = (bollardX + bowCleatX) * 0.5;
  const midY = Math.max(bollardY, bowCleatY) + 14 + Math.sin(tick * 0.0018) * 1.6;
  ctx.save();
  ctx.strokeStyle = '#4A2C15';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bollardX, bollardY - 2);
  ctx.quadraticCurveTo(midX, midY, bowCleatX, bowCleatY);
  ctx.stroke();
  ctx.strokeStyle = '#D4A36A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bollardX, bollardY - 2);
  ctx.quadraticCurveTo(midX, midY, bowCleatX, bowCleatY);
  ctx.stroke();
  ctx.restore();

  // 3. Draw Thousand Sunny sprite
  if (img) {
    ctx.save();
    ctx.translate(shipCx, shipPivotY);
    ctx.rotate(roll);
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (isHovered) {
      ctx.shadowColor = 'rgba(253, 224, 71, 0.72)';
      ctx.shadowBlur = 10;
    }
    ctx.drawImage(img, -drawW / 2, -drawH + 22, drawW, drawH);
    ctx.imageSmoothingEnabled = prevSmooth;
    ctx.restore();
  }

  // 4. Foreground animated wave-crest highlights lapping hull waterline
  if (!lowQuality) {
    const waveX = shipCx - 90 + Math.sin(tick * 0.0021) * 8;
    ctx.fillStyle = 'rgba(240, 253, 255, 0.58)';
    ctx.fillRect(Math.round(waveX), Math.round(waterlineY + 1 + bobY * 0.35), 40, 2);
    ctx.fillRect(Math.round(waveX + 84), Math.round(waterlineY - 2 + bobY * 0.25), 48, 2);

    // 5. Cheerful coastal bunting flags gently fluttering from pier gate toward cove!
    const bx0 = 2838;
    const by0 = 834;
    const bx1 = 2906;
    const by1 = 860;
    ctx.save();
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx0, by0);
    ctx.quadraticCurveTo((bx0 + bx1) * 0.5, by0 + 18, bx1, by1);
    ctx.stroke();
    const flagColors = ['#EF4444', '#FACC15', '#38BDF8', '#22C55E', '#F97316'];
    for (let f = 1; f <= 5; f++) {
      const t = f / 6;
      const fx = Math.round(bx0 + (bx1 - bx0) * t);
      const fy = Math.round(by0 + (by1 - by0) * t + Math.sin(t * Math.PI) * 10);
      const sway = Math.round(Math.sin(tick * 0.004 + f * 0.9) * 1.5);
      ctx.fillStyle = flagColors[(f - 1) % flagColors.length];
      ctx.beginPath();
      ctx.moveTo(fx - 3, fy);
      ctx.lineTo(fx + 3, fy);
      ctx.lineTo(fx + sway, fy + 6);
      ctx.closePath();
      ctx.fill();
    }

    // 6. Two graceful Pixel HD white seagulls gliding smoothly high over the cove
    for (let gIdx = 0; gIdx < 2; gIdx++) {
      const t = tick * (0.00055 + gIdx * 0.00014) + gIdx * 2.7;
      const gx = Math.round(3015 + Math.cos(t) * (76 + gIdx * 18));
      const gy = Math.round(806 + Math.sin(t * 2) * 12 + gIdx * 14);
      const flap = Math.sin(tick * 0.008 + gIdx * 2.1) > 0 ? -2 : 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(gx - 4, gy + flap, 3, 2);
      ctx.fillRect(gx - 1, gy, 3, 2);
      ctx.fillRect(gx + 2, gy + flap, 3, 2);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(gx - 1, gy + 1, 2, 1);
    }

    // 7. Gentle golden coin sparkles gleaming from the open pirate treasure chest
    const chestSpark = 0.4 + 0.5 * Math.sin(tick * 0.006);
    ctx.fillStyle = `rgba(254, 249, 195, ${chestSpark.toFixed(2)})`;
    ctx.fillRect(2790, 990, 2, 2);
    ctx.fillRect(2802, 986, 2, 2);
    ctx.restore();
  }

  // 8. Clean hover prompt badge above ship
  if (isHovered) {
    const label = 'Cửa Hàng Sưu Tập';
    ctx.save();
    ctx.font = 'bold 12px "Plus Jakarta Sans", system-ui, sans-serif';
    const textW = Math.ceil(ctx.measureText(label).width);
    const pillW = textW + 20;
    const pillH = 24;
    const bx = Math.round(shipCx - pillW / 2);
    const by = Math.round(shipPivotY - drawH + 10);
    ctx.fillStyle = '#1E1B4B';
    ctx.fillRect(bx - 2, by - 2, pillW + 4, pillH + 4);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(bx, by, pillW, pillH);
    ctx.fillStyle = '#1E1B4B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, shipCx, by + pillH / 2 + 0.5);
    ctx.restore();
  }
}
