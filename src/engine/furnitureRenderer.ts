import { FurnitureItemId } from '../types/avatar';

const OUTLINE = '#3B2414';
const WOOD_DARK = '#6B4021';
const WOOD_MID = '#B97F4B';
const WOOD_BASE = '#D6A170';
const WOOD_HI = '#EBC298';
const WOOD_SPEC = '#F5D8B6';

const CLAY_DEEP = '#8C3F27';
const CLAY_SHADE = '#B3573A';
const CLAY_BASE = '#CC6E4C';
const CLAY_HI = '#E48D69';
const CLAY_RIM = '#F0A989';

const LEAF_DARK = '#115E34';
const LEAF_SHADE = '#16803D';
const LEAF_MID = '#22A855';
const LEAF_HI = '#4ADE80';
const LEAF_TIP = '#86EFAC';

class FurniturePixelSurface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
  }

  px(x: number, y: number, color: string) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(ix, iy, 1, 1);
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    if (w <= 0 || h <= 0) return;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(w),
      Math.round(h)
    );
  }

  shadowEllipse(cx: number, cy: number, rx: number, ry: number, alpha = 0.22) {
    const minX = Math.max(0, Math.floor(cx - rx));
    const maxX = Math.min(this.w - 1, Math.ceil(cx + rx));
    const minY = Math.max(0, Math.floor(cy - ry));
    const maxY = Math.min(this.h - 1, Math.ceil(cy + ry));
    const col = `rgba(34, 20, 10, ${alpha})`;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) {
          this.px(x, y, col);
        }
      }
    }
  }

  layer(): PixelLayer {
    return new PixelLayer(this);
  }
}

class PixelLayer {
  private parent: FurniturePixelSurface;
  private grid: (string | null)[];
  readonly w: number;
  readonly h: number;

  constructor(parent: FurniturePixelSurface) {
    this.parent = parent;
    this.w = parent.w;
    this.h = parent.h;
    this.grid = new Array(this.w * this.h).fill(null);
  }

  px(x: number, y: number, color: string) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    this.grid[iy * this.w + ix] = color;
  }

  get(x: number, y: number): string | null {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.grid[y * this.w + x];
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const x1 = x0 + Math.round(w);
    const y1 = y0 + Math.round(h);
    for (let py = y0; py < y1; py++) {
      for (let px = x0; px < x1; px++) {
        this.px(px, py, color);
      }
    }
  }

  circle(cx: number, cy: number, r: number, color: string) {
    this.ellipse(cx, cy, r, r, color);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    if (rx <= 0 || ry <= 0) return;
    const minX = Math.floor(cx - rx);
    const maxX = Math.ceil(cx + rx);
    const minY = Math.floor(cy - ry);
    const maxY = Math.ceil(cy + ry);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.0) {
          this.px(x, y, color);
        }
      }
    }
  }

  roundedRect(x: number, y: number, w: number, h: number, r: number, color: string) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const w0 = Math.round(w);
    const h0 = Math.round(h);
    for (let py = y0; py < y0 + h0; py++) {
      for (let px = x0; px < x0 + w0; px++) {
        const cx =
          px < x0 + r ? x0 + r : px > x0 + w0 - 1 - r ? x0 + w0 - 1 - r : px;
        const cy =
          py < y0 + r ? y0 + r : py > y0 + h0 - 1 - r ? y0 + h0 - 1 - r : py;
        const dx = px - cx;
        const dy = py - cy;
        if (dx * dx + dy * dy <= r * r + 0.35) {
          this.px(px, py, color);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, color: string, radius = 0.6) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      if (radius <= 0.65) {
        this.px(px, py, color);
      } else {
        this.circle(px, py, radius, color);
      }
    }
  }

  quadCurve(
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    colorAt: (t: number, dx: number, dy: number) => string,
    radiusAt: (t: number) => number
  ) {
    const approxLen = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy);
    const steps = Math.max(8, Math.ceil(approxLen * 2.5));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      const r = radiusAt(t);
      const minX = Math.floor(px - r);
      const maxX = Math.ceil(px + r);
      const minY = Math.floor(py - r);
      const maxY = Math.ceil(py + r);
      for (let yy = minY; yy <= maxY; yy++) {
        for (let xx = minX; xx <= maxX; xx++) {
          if (Math.hypot(xx - px, yy - py) <= r) {
            this.px(xx, yy, colorAt(t, xx - px, yy - py));
          }
        }
      }
    }
  }

  taperedColumn(
    cx: number,
    yTop: number,
    yBot: number,
    halfWTop: number,
    halfWBot: number,
    colorAt: (nx: number, ny: number, x: number, y: number) => string
  ) {
    const span = Math.max(1, yBot - yTop);
    for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
      const ny = (y - yTop) / span;
      const curve = Math.sin(ny * Math.PI) * 0.6;
      const hw = halfWTop + (halfWBot - halfWTop) * ny + curve;
      const minX = Math.round(cx - hw);
      const maxX = Math.round(cx + hw);
      for (let x = minX; x <= maxX; x++) {
        const nx = hw > 0 ? (x - cx) / hw : 0;
        this.px(x, y, colorAt(nx, ny, x, y));
      }
    }
  }

  /** Draws an organic scalloped foliage pad with multi-tone leaves (never rectangular) */
  foliagePad(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    seed = 1,
    palette?: {
      dark: string;
      shade: string;
      mid: string;
      hi: string;
      tip: string;
    }
  ) {
    const pal = palette ?? {
      dark: LEAF_DARK,
      shade: LEAF_SHADE,
      mid: LEAF_MID,
      hi: LEAF_HI,
      tip: LEAF_TIP,
    };
    const lobes = 7;
    const minX = Math.floor(cx - rx - 3);
    const maxX = Math.ceil(cx + rx + 3);
    const minY = Math.floor(cy - ry - 3);
    const maxY = Math.ceil(cy + ry + 3);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const ang = Math.atan2(dy, dx);
        const ripple =
          0.16 * Math.sin(ang * lobes + seed * 1.9) +
          0.09 * Math.cos(ang * (lobes - 2) - seed * 2.7);
        const dist = Math.hypot(dx, dy) / (1 + ripple);
        if (dist <= 1.0) {
          // Light comes from upper-left (-0.45, -0.5)
          const light = -dx * 0.55 - dy * 0.65;
          const dither = (x * 5 + y * 3 + seed) % 7 === 0 ? 0.14 : 0;
          const leafCluster = Math.sin(x * 0.75 + seed) * Math.cos(y * 0.75 - seed);
          const tone = light + dither + leafCluster * 0.18;

          let col = pal.mid;
          if (dy > 0.48 || (dist > 0.88 && light < -0.1)) col = pal.dark;
          else if (tone < -0.16) col = pal.shade;
          else if (tone > 0.55) col = pal.tip;
          else if (tone > 0.22) col = pal.hi;

          this.px(x, y, col);
        }
      }
    }
  }

  /** Draws a single detailed leaf blade oriented along angle */
  leafBlade(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    maxHalfW: number,
    flipShade = false
  ) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const ux = (x1 - x0) / len;
    const uy = (y1 - y0) / len;
    const nx = -uy;
    const ny = ux;
    const steps = Math.ceil(len * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const profile = Math.sin(t * Math.PI) * Math.pow(1 - t * 0.35, 0.5);
      const hw = maxHalfW * profile;
      const bx = x0 + ux * len * t;
      const by = y0 + uy * len * t;
      for (let s = -Math.ceil(hw); s <= Math.ceil(hw); s += 0.5) {
        if (Math.abs(s) > hw) continue;
        const px = bx + nx * s;
        const py = by + ny * s;
        const isVein = Math.abs(s) < 0.6 && t > 0.15 && t < 0.85;
        const side = flipShade ? -s : s;
        let col = LEAF_MID;
        if (isVein) col = LEAF_HI;
        else if (side < -hw * 0.35) col = LEAF_HI;
        else if (side > hw * 0.4) col = LEAF_SHADE;
        if (t > 0.82) col = LEAF_TIP;
        this.px(px, py, col);
      }
    }
  }

  /** Draws a round terracotta / ceramic pot with rim, belly shading & soil */
  drawPot(
    cx: number,
    topY: number,
    topW: number,
    botW: number,
    bodyH: number,
    rimH: number,
    pal: { deep: string; shade: string; base: string; hi: string; rim: string } = {
      deep: CLAY_DEEP,
      shade: CLAY_SHADE,
      base: CLAY_BASE,
      hi: CLAY_HI,
      rim: CLAY_RIM,
    },
    withSoil = true
  ) {
    // Pot body
    this.taperedColumn(cx, topY + rimH, topY + rimH + bodyH, topW / 2 - 1, botW / 2, (nx, ny) => {
      if (ny < 0.14) return pal.deep;
      if (ny > 0.9) return pal.deep;
      if (nx > 0.55) return pal.deep;
      if (nx > 0.2) return pal.shade;
      if (nx < -0.22 && nx > -0.62) return pal.hi;
      return pal.base;
    });
    // Flared Rim
    this.taperedColumn(cx, topY, topY + rimH, topW / 2 + 1.5, topW / 2 + 1, (nx, ny) => {
      if (ny < 0.25) return pal.rim;
      if (nx > 0.45) return pal.shade;
      if (nx < -0.2 && nx > -0.65) return pal.rim;
      return pal.hi;
    });
    // Soil ellipse inside rim
    if (withSoil) {
      this.ellipse(cx, topY + 1, topW / 2 - 2, 2.2, '#4E311E');
      this.ellipse(cx - 2, topY + 0.5, topW / 3 - 2, 1.2, '#6E472D');
    }
  }

  /** Draws wood panel with grain streaks and edge bevel */
  drawWoodBlock(x: number, y: number, w: number, h: number, r = 2) {
    this.roundedRect(x, y, w, h, r, WOOD_BASE);
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const w0 = Math.round(w);
    const h0 = Math.round(h);
    for (let py = y0; py < y0 + h0; py++) {
      for (let px = x0; px < x0 + w0; px++) {
        if (!this.get(px, py)) continue;
        const dy = py - y0;
        if (dy <= 1) {
          this.px(px, py, WOOD_HI);
        } else if (dy >= h0 - 2) {
          this.px(px, py, WOOD_MID);
        } else if ((py % 6 === 0 && (px + py * 3) % 11 > 2) || (py % 9 === 0 && px % 15 < 8)) {
          this.px(px, py, WOOD_MID);
        }
      }
    }
  }

  /** Draws crisp modern lacquered white furniture surface with bevel & soft edge shadow */
  drawWhitePanel(x: number, y: number, w: number, h: number, r = 2) {
    this.roundedRect(x, y, w, h, r, '#F8FAFC');
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const w0 = Math.round(w);
    const h0 = Math.round(h);
    for (let py = y0; py < y0 + h0; py++) {
      for (let px = x0; px < x0 + w0; px++) {
        if (!this.get(px, py)) continue;
        const dy = py - y0;
        const dx = px - x0;
        if (dy <= 1 || dx <= 1) {
          this.px(px, py, '#FFFFFF');
        } else if (dy >= h0 - 2) {
          this.px(px, py, '#CBD5E1');
        } else if (dy >= h0 - 4 || dx >= w0 - 2) {
          this.px(px, py, '#E2E8F0');
        } else if ((px + py * 2) % 19 === 0) {
          this.px(px, py, '#F1F5F9');
        }
      }
    }
  }

  commit(outlineColor: string | null = OUTLINE) {
    if (outlineColor) {
      for (let y = 0; y < this.h; y++) {
        for (let x = 0; x < this.w; x++) {
          if (this.get(x, y) !== null) continue;
          if (
            this.get(x - 1, y) !== null ||
            this.get(x + 1, y) !== null ||
            this.get(x, y - 1) !== null ||
            this.get(x, y + 1) !== null
          ) {
            this.parent.px(x, y, outlineColor);
          }
        }
      }
    }
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const col = this.get(x, y);
        if (col !== null) {
          this.parent.px(x, y, col);
        }
      }
    }
  }
}

function drawFlowerBlossom(
  layer: PixelLayer,
  cx: number,
  cy: number,
  r: number,
  petalCol: string,
  petalHi: string,
  petalShade: string,
  centerCol: string
) {
  const angles = [0, 1.25, 2.51, 3.77, 5.02];
  for (const a of angles) {
    const px = cx + Math.cos(a) * (r * 0.72);
    const py = cy + Math.sin(a) * (r * 0.72);
    layer.circle(px, py, r * 0.56, a < 2.8 ? petalShade : petalCol);
    layer.circle(px - 0.5, py - 0.5, r * 0.34, petalHi);
  }
  layer.circle(cx, cy, Math.max(1.4, r * 0.4), centerCol);
  layer.px(cx - 0.5, cy - 0.5, '#FEF9C3');
}

/* ============================================================================
 *  WALL DECOR SPRITES (2x HD)
 * ============================================================================ */

function drawWallClockSprite(): HTMLCanvasElement {
  // 26x26 world -> 52x52 HD
  const s = new FurniturePixelSurface(52, 52);
  s.shadowEllipse(26, 29, 20, 20, 0.18);

  const brass = s.layer();
  brass.roundedRect(22, 1, 8, 5, 2, '#D97706');
  brass.rect(24, 2, 4, 2, '#FDE047');
  brass.commit(OUTLINE);

  const frame = s.layer();
  const cx = 25.5;
  const cy = 27.5;
  for (let y = 5; y < 50; y++) {
    for (let x = 3; x < 48; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= 21) {
        if (d > 15.8) {
          const light = -(x - cx) * 0.04 - (y - cy) * 0.04;
          frame.px(x, y, light > 0.2 ? '#B47949' : light < -0.25 ? '#6B4021' : '#8E5932');
        } else if (d > 14.3) {
          frame.px(x, y, '#CBBBA4');
        } else {
          frame.px(x, y, y < cy - 3 ? '#FFFDF7' : '#F8F2E4');
        }
      }
    }
  }
  // 12 hour markers
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r = i % 3 === 0 ? 11.2 : 11.8;
    const mx = cx + Math.cos(a) * r;
    const my = cy + Math.sin(a) * r;
    if (i % 3 === 0) frame.circle(mx, my, 1.1, '#334155');
    else frame.px(mx, my, '#64748B');
  }
  // Hands
  frame.line(cx, cy, cx - 7, cy, '#1E293B', 0.9);
  frame.line(cx, cy, cx + 1, cy + 8, '#334155', 0.8);
  frame.line(cx, cy, cx + 6, cy - 7, '#DC2626', 0.55);
  frame.circle(cx, cy, 1.8, '#D97706');
  frame.px(cx - 0.5, cy - 0.5, '#FEF08A');
  // Glass specular glint
  frame.line(18, 17, 23, 14, 'rgba(255,255,255,0.65)', 0.6);
  frame.commit(OUTLINE);
  return s.canvas;
}

function drawWallCalendarSprite(): HTMLCanvasElement {
  // 26x28 world -> 52x56 HD
  const s = new FurniturePixelSurface(52, 56);
  s.shadowEllipse(27, 32, 20, 21, 0.16);

  const pin = s.layer();
  pin.circle(26, 4, 3, '#0284C7');
  pin.px(25, 3, '#BAE6FD');
  pin.commit(OUTLINE);

  const body = s.layer();
  body.roundedRect(5, 7, 42, 45, 3, '#FFFDF7');
  // Red header
  body.rect(5, 7, 42, 11, '#DC2626');
  body.rect(5, 7, 42, 3, '#EF4444');
  body.rect(5, 17, 42, 2, '#991B1B');
  // Gold binder rings
  for (const rx of [13, 21, 29, 37]) {
    body.rect(rx, 5, 3, 5, '#E2E8F0');
    body.px(rx + 1, 6, '#FFFFFF');
  }
  // White day cells with warm grid
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const gx = 9 + c * 7;
      const gy = 22 + r * 7;
      let fill = '#EFE7D4';
      let hi = '#FAF6EB';
      if (c === 4 && r < 2) {
        fill = '#4ADE80';
        hi = '#86EFAC';
      } else if (r === 2 && c >= 3) {
        fill = '#FB7185';
        hi = '#FDA4AF';
      } else if (r === 1 && c === 2) {
        fill = '#FACC15';
        hi = '#FEF08A';
      }
      body.rect(gx, gy, 5, 5, fill);
      body.rect(gx, gy, 4, 2, hi);
    }
  }
  // Subtle curled corner shadow at bottom-right
  body.rect(41, 46, 5, 5, '#E7DEC8');
  body.px(44, 49, '#C7B8A1');
  body.commit(OUTLINE);
  return s.canvas;
}

function drawWallBuntingSprite(): HTMLCanvasElement {
  // 48x20 world -> 96x40 HD (treo trên sợi dây thừng mảnh gọn, không còn thanh gỗ to)
  const s = new FurniturePixelSurface(96, 40);

  // Subtle shadow behind cord and flags
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = 6 + t * 84;
    const y = 9 + Math.sin(t * Math.PI) * 7;
    s.px(x + 1, y + 2, 'rgba(34,20,10,0.14)');
  }

  // Pennant flags hanging neatly along the sagging cord curve
  const flags = [
    { fill: '#2563EB', hi: '#60A5FA', shade: '#1D4ED8' },
    { fill: '#FACC15', hi: '#FEF08A', shade: '#CA8A04' },
    { fill: '#EF4444', hi: '#FCA5A5', shade: '#B91C1C' },
    { fill: '#F59E0B', hi: '#FDE68A', shade: '#B45309' },
    { fill: '#22C55E', hi: '#86EFAC', shade: '#15803D' },
  ];

  flags.forEach((f, idx) => {
    const fl = s.layer();
    const cx = 17 + idx * 15.5;
    const t = (cx - 6) / 84;
    const mt = 1 - t;
    const cordY = Math.round(mt * mt * 8 + 2 * mt * t * 18 + t * t * 8);
    const topY = cordY + 1;
    for (let dy = 0; dy < 17; dy++) {
      const hw = Math.max(0.5, 6 * (1 - dy / 17));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const col = x < cx - 1 ? f.hi : x > cx + 2 ? f.shade : f.fill;
        fl.px(x, topY + dy, col);
      }
    }
    // Tiny top stitch where flag loops onto string
    fl.rect(Math.round(cx - 2), cordY, 4, 2, f.shade);
    fl.commit(OUTLINE);
  });

  // Thin sagging twine cord + tiny brass wall pins at both ends
  const cord = s.layer();
  cord.quadCurve(6, 8, 48, 18, 90, 8, (t) => (Math.floor(t * 24) % 2 === 0 ? '#A67244' : '#7C4D25'), () => 0.65);
  cord.circle(6, 8, 1.8, '#D97706');
  cord.px(5, 7, '#FEF3C7');
  cord.circle(90, 8, 1.8, '#D97706');
  cord.px(89, 7, '#FEF3C7');
  cord.commit('#472C19');
  return s.canvas;
}

function drawWallCorkboardSmallSprite(): HTMLCanvasElement {
  // 30x26 world -> 60x52 HD
  const s = new FurniturePixelSurface(60, 52);
  s.rect(5, 9, 52, 41, 'rgba(34,20,10,0.17)');

  const pin = s.layer();
  pin.circle(30, 4, 3, '#0284C7');
  pin.px(29, 3, '#BAE6FD');
  pin.commit(OUTLINE);

  const board = s.layer();
  board.drawWoodBlock(3, 6, 54, 42, 2);
  // Cork interior with natural speckles
  board.rect(7, 10, 46, 34, '#D6A162');
  board.rect(7, 10, 46, 2, '#9C6B3B');
  for (let y = 12; y < 44; y++) {
    for (let x = 7; x < 53; x++) {
      if ((x * 13 + y * 19) % 17 === 0) board.px(x, y, '#BD8449');
      else if ((x * 7 + y * 11) % 23 === 0) board.px(x, y, '#E4B87E');
    }
  }
  board.commit(OUTLINE);

  // Cream sticky note (left)
  const n1 = s.layer();
  n1.roundedRect(10, 14, 15, 18, 1, '#FFFDF4');
  n1.rect(12, 19, 10, 1, '#94A3B8');
  n1.rect(12, 22, 8, 1, '#94A3B8');
  n1.rect(12, 25, 11, 1, '#CBD5E1');
  n1.circle(17, 15, 1.6, '#F59E0B');
  n1.commit('#78350F');

  // Sky note (top-right)
  const n2 = s.layer();
  n2.roundedRect(31, 13, 17, 13, 1, '#E0F2FE');
  n2.rect(33, 18, 12, 1, '#38BDF8');
  n2.rect(33, 21, 9, 1, '#7DD3FC');
  n2.circle(39, 14, 1.6, '#0284C7');
  n2.commit('#1E3A8A');

  // Sunny memo (bottom-right)
  const n3 = s.layer();
  n3.roundedRect(28, 28, 18, 13, 1, '#FEF08A');
  n3.rect(31, 33, 11, 1, '#CA8A04');
  n3.rect(31, 36, 9, 1, '#CA8A04');
  n3.circle(37, 29, 1.6, '#EF4444');
  n3.commit('#78350F');

  return s.canvas;
}

function drawWallCorkboardLargeSprite(): HTMLCanvasElement {
  // 44x30 world -> 88x60 HD
  const s = new FurniturePixelSurface(88, 60);
  s.rect(5, 9, 80, 49, 'rgba(34,20,10,0.17)');

  const pin = s.layer();
  pin.circle(54, 4, 3, '#0284C7');
  pin.px(53, 3, '#BAE6FD');
  pin.commit(OUTLINE);

  const board = s.layer();
  board.drawWoodBlock(3, 6, 82, 50, 2);
  board.rect(7, 10, 74, 42, '#D6A162');
  board.rect(7, 10, 74, 2, '#9C6B3B');
  for (let y = 12; y < 52; y++) {
    for (let x = 7; x < 81; x++) {
      if ((x * 11 + y * 23) % 19 === 0) board.px(x, y, '#BD8449');
      else if ((x * 5 + y * 17) % 29 === 0) board.px(x, y, '#E4B87E');
    }
  }
  board.commit(OUTLINE);

  // Postcard / Memo 1 (left)
  const p1 = s.layer();
  p1.roundedRect(11, 14, 19, 23, 1, '#FFFDF5');
  p1.rect(13, 17, 15, 7, '#BAE6FD');
  p1.rect(13, 22, 15, 2, '#4ADE80');
  p1.rect(13, 27, 13, 1, '#94A3B8');
  p1.rect(13, 30, 10, 1, '#CBD5E1');
  p1.circle(20, 15, 1.7, '#EF4444');
  p1.commit('#78350F');

  // Center top & yellow note
  const p2 = s.layer();
  p2.roundedRect(35, 14, 18, 14, 1, '#FFFDF5');
  p2.rect(38, 19, 12, 1, '#94A3B8');
  p2.rect(38, 22, 9, 1, '#CBD5E1');
  p2.circle(44, 15, 1.7, '#22C55E');
  p2.commit('#78350F');

  const p3 = s.layer();
  p3.roundedRect(37, 32, 14, 15, 1, '#FDE047');
  p3.rect(39, 37, 10, 1, '#B45309');
  p3.rect(39, 40, 7, 1, '#B45309');
  p3.circle(44, 33, 1.7, '#D97706');
  p3.commit('#78350F');

  // Pink & Blue notes right
  const p4 = s.layer();
  p4.roundedRect(55, 26, 15, 17, 1, '#FDA4AF');
  p4.rect(58, 31, 9, 1, '#BE123C');
  p4.rect(58, 34, 8, 1, '#BE123C');
  p4.circle(62, 27, 1.7, '#0284C7');
  p4.commit('#78350F');

  const p5 = s.layer();
  p5.roundedRect(62, 13, 14, 15, 1, '#7DD3FC');
  p5.rect(64, 18, 10, 1, '#0369A1');
  p5.circle(69, 14, 1.7, '#0369A1');
  p5.commit('#1E3A8A');

  return s.canvas;
}

function drawWallHangingPlanterSprite(): HTMLCanvasElement {
  // 28x30 world -> 56x60 HD
  const s = new FurniturePixelSurface(56, 60);
  s.shadowEllipse(28, 46, 20, 11, 0.16);

  // Braided rope V
  const ropes = s.layer();
  ropes.line(28, 4, 8, 36, '#C89B6E', 1.1);
  ropes.line(28, 4, 48, 36, '#C89B6E', 1.1);
  ropes.circle(28, 4, 2.5, WOOD_HI);
  ropes.commit(OUTLINE);

  // Lush foliage back
  const leaf = s.layer();
  leaf.foliagePad(17, 29, 10, 7, 1);
  leaf.foliagePad(39, 29, 10, 7, 3);
  leaf.foliagePad(28, 27, 11, 8, 5);
  leaf.commit(OUTLINE);

  // Slatted wooden planter crate
  const box = s.layer();
  box.drawWoodBlock(6, 35, 44, 18, 2);
  for (const sx of [16, 28, 40]) {
    box.rect(sx, 36, 1, 16, WOOD_DARK);
  }
  box.rect(6, 43, 44, 1, WOOD_MID);
  box.commit(OUTLINE);

  // Trailing vines hanging over crate rim
  const vines = s.layer();
  vines.leafBlade(14, 34, 9, 44, 3, false);
  vines.leafBlade(41, 34, 46, 43, 2.8, true);
  vines.circle(25, 36, 3, LEAF_HI);
  vines.commit(OUTLINE);

  return s.canvas;
}

function drawWallMacramePlantSprite(): HTMLCanvasElement {
  // 24x36 world -> 48x72 HD
  const s = new FurniturePixelSurface(48, 72);
  s.shadowEllipse(24, 49, 14, 14, 0.14);

  // Top peg & macrame diamond ropes
  const cord = s.layer();
  cord.circle(24, 5, 3, WOOD_HI);
  cord.line(24, 7, 11, 36, '#D6B185', 0.9);
  cord.line(24, 7, 37, 36, '#D6B185', 0.9);
  cord.line(24, 18, 17, 29, '#EBD3B4', 0.8);
  cord.line(24, 18, 31, 29, '#EBD3B4', 0.8);
  cord.commit(OUTLINE);

  // Cascading foliage crown & drooping vines
  const crown = s.layer();
  crown.foliagePad(24, 30, 14, 9, 2);
  crown.leafBlade(13, 33, 6, 49, 3.2, false);
  crown.leafBlade(35, 33, 42, 47, 3.2, true);
  crown.leafBlade(20, 34, 16, 52, 2.8, false);
  crown.commit(OUTLINE);

  // Pot + macrame net + braided tassel
  const pot = s.layer();
  pot.drawPot(24, 38, 22, 16, 15, 4);
  // Rope cradle lines over pot
  pot.line(14, 39, 20, 57, '#E6C79C', 0.85);
  pot.line(34, 39, 28, 57, '#E6C79C', 0.85);
  pot.line(24, 40, 24, 57, '#D6B185', 0.85);
  // Hanging tassel tail
  pot.roundedRect(21, 57, 6, 11, 2, '#D6A170');
  pot.rect(23, 59, 1, 8, WOOD_MID);
  pot.commit(OUTLINE);

  return s.canvas;
}

function drawWallPlantShelfSprite(): HTMLCanvasElement {
  // 42x28 world -> 84x56 HD
  const s = new FurniturePixelSurface(84, 56);
  s.rect(6, 38, 72, 10, 'rgba(34,20,10,0.15)');

  // Pot 1 (left): fluffy leafy herb
  const p1 = s.layer();
  p1.foliagePad(17, 17, 9, 7, 1);
  p1.commit(OUTLINE);
  const c1 = s.layer();
  c1.drawPot(17, 23, 14, 10, 10, 3);
  c1.commit(OUTLINE);

  // Pot 2 (center): ribbed saguaro cactus + pink top bloom
  const p2 = s.layer();
  p2.roundedRect(37, 8, 10, 18, 5, LEAF_MID);
  p2.roundedRect(33, 13, 5, 8, 2, LEAF_MID);
  p2.roundedRect(46, 14, 5, 7, 2, LEAF_SHADE);
  p2.rect(40, 10, 2, 14, LEAF_HI);
  p2.circle(42, 7, 2.2, '#F472B6');
  p2.px(42, 6, '#FEF08A');
  p2.commit(OUTLINE);
  const c2 = s.layer();
  c2.drawPot(42, 24, 14, 11, 9, 3, {
    deep: '#92400E',
    shade: '#B45309',
    base: '#D97706',
    hi: '#F59E0B',
    rim: '#FDE68A',
  });
  c2.commit(OUTLINE);

  // Pot 3 (right): wide fern bowl
  const p3 = s.layer();
  p3.foliagePad(66, 16, 11, 7, 4);
  p3.commit(OUTLINE);
  const c3 = s.layer();
  c3.drawPot(66, 23, 17, 12, 10, 3);
  c3.commit(OUTLINE);

  // Floating oak shelf + corbel brackets
  const shelf = s.layer();
  shelf.drawWoodBlock(7, 42, 8, 7, 1);
  shelf.drawWoodBlock(69, 42, 8, 7, 1);
  shelf.drawWoodBlock(3, 35, 78, 8, 2);
  shelf.commit(OUTLINE);

  return s.canvas;
}

function drawWallCoatRackSprite(): HTMLCanvasElement {
  // 40x34 world -> 80x68 HD
  const s = new FurniturePixelSurface(80, 68);
  s.rect(6, 10, 68, 10, 'rgba(34,20,10,0.14)');

  // Peg rail
  const rail = s.layer();
  rail.drawWoodBlock(3, 5, 74, 10, 2);
  for (const px of [15, 31, 48, 63]) {
    rail.circle(px, 12, 3, WOOD_HI);
    rail.px(px - 1, 11, WOOD_SPEC);
  }
  rail.commit(OUTLINE);

  // Hanging stitched leather satchel (left)
  const bag = s.layer();
  bag.line(15, 13, 13, 36, '#8B5A33', 1.4);
  bag.line(29, 13, 31, 36, '#8B5A33', 1.4);
  bag.roundedRect(9, 35, 26, 24, 3, '#A26D42');
  bag.roundedRect(9, 35, 26, 12, 3, '#BE8454');
  bag.rect(10, 36, 24, 2, '#D9A775');
  // Stitching & brass clasp
  bag.rect(11, 45, 22, 1, '#784826');
  bag.roundedRect(19, 44, 6, 6, 1, '#FACC15');
  bag.px(21, 46, '#FEF9C3');
  bag.commit(OUTLINE);

  // Draped green parka / coat (right)
  const coat = s.layer();
  coat.quadCurve(48, 14, 44, 34, 45, 61, (t) => (t < 0.4 ? LEAF_MID : LEAF_SHADE), (t) => 5.5 + t * 2);
  coat.quadCurve(52, 14, 58, 34, 57, 61, (t) => (t < 0.5 ? LEAF_HI : LEAF_MID), (t) => 5 + t * 2);
  coat.rect(49, 16, 4, 43, LEAF_DARK);
  coat.circle(49, 16, 4.5, LEAF_SHADE);
  coat.commit(OUTLINE);

  return s.canvas;
}

function drawWallBookShelfSprite(): HTMLCanvasElement {
  // 48x26 world -> 96x52 HD
  const s = new FurniturePixelSurface(96, 52);
  s.rect(5, 35, 86, 9, 'rgba(34,20,10,0.16)');

  // Left mini pot
  const pot = s.layer();
  pot.foliagePad(14, 15, 6, 5, 2);
  pot.drawPot(14, 20, 11, 8, 9, 2.5);
  pot.commit(OUTLINE);

  // Horizontal stacked books
  const hBooks = s.layer();
  hBooks.roundedRect(24, 24, 20, 7, 1, '#F5EFE6');
  hBooks.rect(25, 25, 18, 2, '#FFFFFF');
  hBooks.roundedRect(26, 17, 18, 7, 1, '#F59E0B');
  hBooks.rect(28, 19, 13, 2, '#FDE68A');
  hBooks.commit(OUTLINE);

  // Upright hardcover books
  const uBooks = s.layer();
  const spines = [
    { x: 46, w: 7, h: 21, col: '#0284C7', hi: '#38BDF8', band: '#FEF08A' },
    { x: 54, w: 8, h: 23, col: '#E11D48', hi: '#FB7185', band: '#FFFDF7' },
    { x: 63, w: 7, h: 19, col: '#1D4ED8', hi: '#60A5FA', band: '#FACC15' },
  ];
  spines.forEach((b) => {
    const by = 31 - b.h;
    uBooks.roundedRect(b.x, by, b.w, b.h, 1, b.col);
    uBooks.rect(b.x + 1, by + 1, 2, b.h - 2, b.hi);
    uBooks.rect(b.x + 1, by + 4, b.w - 2, 2, b.band);
  });
  uBooks.commit(OUTLINE);

  // Ceramic pencil cup with colored pencils
  const cup = s.layer();
  cup.line(77, 18, 75, 9, '#FACC15', 1.1);
  cup.line(81, 18, 83, 8, '#EF4444', 1.1);
  cup.line(79, 18, 79, 10, '#38BDF8', 1.1);
  cup.roundedRect(73, 17, 12, 14, 2, '#38BDF8');
  cup.rect(74, 18, 3, 12, '#BAE6FD');
  cup.commit(OUTLINE);

  // Floating oak shelf + brackets
  const shelf = s.layer();
  shelf.drawWoodBlock(9, 38, 9, 8, 1);
  shelf.drawWoodBlock(78, 38, 9, 8, 1);
  shelf.drawWoodBlock(3, 30, 90, 9, 2);
  shelf.commit(OUTLINE);

  return s.canvas;
}

function drawWallLandscapePaintingSprite(): HTMLCanvasElement {
  // 36x26 world -> 72x52 HD
  const s = new FurniturePixelSurface(72, 52);
  s.rect(5, 7, 64, 42, 'rgba(34,20,10,0.18)');

  const frame = s.layer();
  frame.drawWoodBlock(3, 3, 66, 44, 2);
  frame.rect(7, 7, 58, 36, '#B88253');
  // Canvas sky gradient
  for (let y = 9; y < 29; y++) {
    const col = y < 16 ? '#38BDF8' : y < 23 ? '#7DD3FC' : '#BAE6FD';
    frame.rect(9, y, 54, 1, col);
  }
  // Golden sun + warm glow
  frame.circle(53, 15, 4.5, '#FEF08A');
  frame.circle(53, 15, 3, '#FACC15');
  // Fluffy clouds
  frame.ellipse(23, 14, 7, 2.5, '#FFFFFF');
  frame.ellipse(26, 12, 4, 2.5, '#FFFFFF');
  frame.ellipse(39, 19, 6, 2.2, '#F8FAFC');
  // Distant hills
  for (let x = 9; x < 63; x++) {
    const hillY = 27 + Math.round(Math.sin(x * 0.09) * 3);
    frame.rect(x, hillY, 1, 41 - hillY, '#4ADE80');
  }
  // Meadow & path
  frame.rect(9, 31, 54, 10, '#22C55E');
  frame.rect(9, 36, 54, 5, '#16A34A');
  // Lush foreground tree on left & bushes
  frame.rect(16, 26, 3, 10, '#7C4D2B');
  frame.foliagePad(18, 23, 7, 5.5, 4);
  frame.foliagePad(32, 30, 5, 3.5, 2);
  frame.commit(OUTLINE);
  return s.canvas;
}

function drawWallHelloKittyPaintingSprite(): HTMLCanvasElement {
  // 38x28 world -> 76x56 HD (Tranh Hello Kitty khung hồng viền vàng pastel)
  const s = new FurniturePixelSurface(76, 56);
  s.rect(5, 7, 68, 46, 'rgba(34,20,10,0.18)');

  const frame = s.layer();
  // Glossy pastel sakura frame with champagne-gold inner lip
  frame.roundedRect(3, 3, 70, 48, 4, '#F472B6');
  frame.roundedRect(5, 5, 66, 44, 3, '#FBCFE8');
  frame.rect(7, 7, 62, 40, '#FDE047');
  frame.rect(9, 9, 58, 36, '#FFF5FA');
  // Soft pastel sky & heart backdrop inside canvas
  for (let y = 10; y < 44; y++) {
    const col = y < 22 ? '#E0F2FE' : y < 34 ? '#FCE7F3' : '#FBCFE8';
    frame.rect(10, y, 56, 1, col);
  }
  // Tiny sparkles & hearts
  frame.px(16, 15, '#FFFFFF');
  frame.px(60, 16, '#FFFFFF');
  frame.rect(14, 22, 3, 2, '#F472B6');
  frame.px(15, 24, '#F472B6');
  frame.rect(59, 24, 3, 2, '#FB7185');
  frame.px(60, 26, '#FB7185');

  // Hello Kitty mini shoulders / collar in painting
  frame.roundedRect(27, 35, 22, 10, 4, '#E11D48');
  frame.roundedRect(31, 35, 14, 4, 2, '#FFFFFF');
  frame.circle(38, 39, 2, '#FACC15');

  // Cute Hello Kitty head & ears
  frame.ellipse(29, 18, 4.2, 5.2, '#FFFFFF');
  frame.ellipse(47, 18, 4.2, 5.2, '#FFFFFF');
  frame.ellipse(29, 19, 2.1, 2.8, '#FBCFE8');
  frame.ellipse(38, 26, 13.5, 9.8, '#FFFFFF');
  frame.ellipse(38, 25, 11.5, 8.2, '#FFFFFF');

  // Signature bright red bow on her right ear
  frame.circle(44, 17, 3.2, '#E11D48');
  frame.circle(49, 19, 3.2, '#E11D48');
  frame.circle(46.5, 18, 2.1, '#FB7185');
  frame.px(44, 16, '#FDA4AF');

  // Eyes, yellow nose, cheeks, whiskers
  frame.ellipse(32.5, 26, 1.4, 2.1, '#0F172A');
  frame.ellipse(43.5, 26, 1.4, 2.1, '#0F172A');
  frame.ellipse(38, 28.5, 1.9, 1.3, '#FACC15');
  frame.ellipse(29, 29.5, 2, 1.2, '#F9A8D4');
  frame.ellipse(47, 29.5, 2, 1.2, '#F9A8D4');
  for (const wy of [25, 27.5, 30]) {
    frame.line(23, wy, 26.5, wy + 0.3, '#334155', 0.65);
    frame.line(49.5, wy + 0.3, 53, wy, '#334155', 0.65);
  }
  frame.commit(OUTLINE);
  return s.canvas;
}

function drawWallHelloKittyClockSprite(): HTMLCanvasElement {
  // 28x28 world -> 56x56 HD (Đồng hồ Hello Kitty tai mèo nơ đỏ)
  const s = new FurniturePixelSurface(56, 56);
  s.shadowEllipse(28, 32, 21, 18, 0.18);

  const ring = s.layer();
  ring.roundedRect(24, 2, 8, 5, 2, '#FACC15');
  ring.rect(26, 3, 4, 2, '#FEF08A');
  ring.commit(OUTLINE);

  const body = s.layer();
  // Two crisp white cat ears sticking up cleanly
  body.ellipse(14, 14, 6.2, 7.6, '#FFFFFF');
  body.ellipse(42, 14, 6.2, 7.6, '#FFFFFF');
  body.ellipse(14, 15, 3.2, 4.2, '#FBCFE8');

  // Outer pastel pink bezel & glossy white cat-head clock frame
  body.ellipse(28, 30, 22, 17, '#FBCFE8');
  body.ellipse(28, 29, 21, 16, '#FFFFFF');
  // Delicate pastel blush-ivory dial inside
  body.ellipse(28, 30, 15.5, 12.2, '#FFF1F7');
  body.ellipse(28, 29, 14.5, 11.2, '#FFFFFF');

  // Signature bright red bow on top-right ear!
  body.circle(38, 12, 4.2, '#E11D48');
  body.circle(45, 15, 4.2, '#E11D48');
  body.circle(41.5, 13.5, 2.7, '#FB7185');
  body.px(38, 10.5, '#FDA4AF');

  // Whiskers etched at sides of outer frame
  for (const wy of [27, 30.5, 34]) {
    body.line(6, wy, 10, wy + 0.5, '#334155', 0.7);
    body.line(46, wy + 0.5, 50, wy, '#334155', 0.7);
  }

  // 12 cute pastel pink hour markers
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const mx = 28 + Math.cos(a) * 11.8;
    const my = 30 + Math.sin(a) * 9.0;
    if (i % 3 === 0) body.circle(mx, my, 1.3, '#EC4899');
    else body.px(mx, my, '#F472B6');
  }

  // Clock hands & golden center nose pin
  body.line(28, 30, 22, 27, '#1E293B', 1.0);
  body.line(28, 30, 28, 21, '#334155', 0.85);
  body.line(28, 30, 35, 26, '#E11D48', 0.65);
  body.ellipse(28, 30.5, 2.4, 1.7, '#FACC15');
  body.px(27.5, 29.8, '#FEF9C3');
  body.commit(OUTLINE);
  return s.canvas;
}

function drawWallFairyLightsSprite(): HTMLCanvasElement {
  // 52x20 world -> 104x40 HD (treo trên sợi dây điện mảnh gọn, không còn thanh gỗ to)
  const s = new FurniturePixelSurface(104, 40);

  const bulbs = [
    { fill: '#F59E0B', hi: '#FEF08A', halo: 'rgba(251, 191, 36, 0.28)' },
    { fill: '#22C55E', hi: '#BBF7D0', halo: 'rgba(74, 222, 128, 0.25)' },
    { fill: '#38BDF8', hi: '#E0F2FE', halo: 'rgba(56, 189, 248, 0.25)' },
    { fill: '#F472B6', hi: '#FCE7F3', halo: 'rgba(244, 114, 182, 0.25)' },
    { fill: '#FACC15', hi: '#FFFBEB', halo: 'rgba(250, 204, 21, 0.28)' },
  ];

  // Soft glow halos centered behind each bulb along sagging wire
  bulbs.forEach((b, i) => {
    const bx = 17 + i * 17.5;
    const t = (bx - 6) / 92;
    const mt = 1 - t;
    const wireY = Math.round(mt * mt * 8 + 2 * mt * t * 17 + t * t * 8);
    const by = wireY + 11;
    for (let y = by - 9; y <= by + 9; y++) {
      for (let x = Math.round(bx - 9); x <= Math.round(bx + 9); x++) {
        if (Math.hypot(x - bx, y - by) <= 8) s.px(x, y, b.halo);
      }
    }
  });

  // Thin sagging wire + tiny wall pins (no wooden beam!)
  const wire = s.layer();
  wire.quadCurve(6, 8, 52, 17, 98, 8, () => '#334155', () => 0.65);
  wire.circle(6, 8, 1.8, '#94A3B8');
  wire.px(5, 7, '#F8FAFC');
  wire.circle(98, 8, 1.8, '#94A3B8');
  wire.px(97, 7, '#F8FAFC');
  wire.commit('#0F172A');

  bulbs.forEach((b, i) => {
    const bx = 17 + i * 17.5;
    const t = (bx - 6) / 92;
    const mt = 1 - t;
    const wireY = Math.round(mt * mt * 8 + 2 * mt * t * 17 + t * t * 8);
    const bl = s.layer();
    bl.rect(bx - 2, wireY + 1, 4, 4, '#64748B');
    bl.px(bx - 1, wireY + 2, '#CBD5E1');
    bl.circle(bx, wireY + 11, 5.1, b.fill);
    bl.circle(bx - 1.5, wireY + 9.5, 2.4, b.hi);
    bl.px(bx - 2, wireY + 9, '#FFFFFF');
    bl.commit(OUTLINE);
  });

  return s.canvas;
}

function drawWallUtensilRackSprite(): HTMLCanvasElement {
  // 44x28 world -> 88x56 HD (giá treo dao, thớt gỗ & dụng cụ nấu ăn)
  const s = new FurniturePixelSurface(88, 56);
  s.rect(6, 12, 76, 4, 'rgba(34,20,10,0.14)');

  // Hanging tools on hooks (cutting board, chef knife, spatula, ladle, whisk)
  const tools = s.layer();
  // Wooden cutting board on right
  tools.roundedRect(62, 16, 16, 28, 3, WOOD_BASE);
  tools.roundedRect(64, 18, 12, 24, 2, WOOD_HI);
  tools.rect(67, 19, 6, 3, '#3B2414'); // cutout grip
  tools.rect(69, 13, 2, 5, '#64748B'); // hook

  // Chef knife
  tools.rect(12, 13, 3, 9, '#334155');
  tools.px(13, 15, '#94A3B8');
  tools.rect(11, 22, 5, 19, '#CBD5E1');
  tools.rect(11, 22, 2, 18, '#F8FAFC');
  tools.rect(15, 23, 1, 16, '#94A3B8');

  // Slotted spatula
  tools.rect(25, 13, 3, 13, WOOD_DARK);
  tools.roundedRect(23, 26, 7, 13, 1, '#94A3B8');
  tools.rect(24, 27, 4, 10, '#E2E8F0');
  tools.px(25, 30, '#64748B');
  tools.px(25, 33, '#64748B');
  tools.px(27, 30, '#64748B');
  tools.px(27, 33, '#64748B');

  // Soup ladle
  tools.rect(38, 13, 3, 17, '#94A3B8');
  tools.rect(38, 13, 1, 15, '#F8FAFC');
  tools.circle(39.5, 33, 4.8, '#CBD5E1');
  tools.circle(38.5, 32, 2.5, '#F8FAFC');

  // Wire whisk
  tools.rect(50, 13, 3, 12, WOOD_MID);
  tools.ellipse(51.5, 31, 4.2, 6.5, '#CBD5E1');
  tools.ellipse(51.5, 31, 2.5, 4.8, '#475569');
  tools.line(51.5, 25, 51.5, 37, '#E2E8F0', 0.6);

  tools.commit(OUTLINE);

  // Horizontal brushed steel & walnut wall rail
  const bar = s.layer();
  bar.roundedRect(5, 7, 78, 6, 2, WOOD_DARK);
  bar.rect(7, 8, 74, 2, WOOD_MID);
  bar.rect(9, 12, 70, 2, '#94A3B8');
  // Chrome hook knobs
  for (const hx of [13, 26, 39, 51, 70]) {
    bar.circle(hx, 13, 2, '#E2E8F0');
    bar.px(hx - 1, 12, '#FFFFFF');
  }
  bar.commit(OUTLINE);

  return s.canvas;
}

function drawWallCupShelfSprite(): HTMLCanvasElement {
  // 44x26 world -> 88x52 HD (kệ treo tường trắng & cốc sứ, ly thủy tinh)
  const s = new FurniturePixelSurface(88, 52);
  s.rect(6, 33, 76, 5, 'rgba(34,20,10,0.14)');

  // Items on upper shelf (cups, glass jar, tumblers)
  const items = s.layer();
  // Pastel mint mug
  items.roundedRect(11, 14, 11, 14, 2, '#86EFAC');
  items.rect(12, 15, 3, 11, '#DCFCE7');
  items.roundedRect(21, 17, 4, 7, 1.5, '#4ADE80');
  // Clear glass tumbler
  items.roundedRect(28, 12, 9, 16, 1.5, '#BAE6FD');
  items.rect(29, 13, 2, 13, '#F0F9FF');
  items.rect(30, 19, 6, 7, '#E0F2FE');
  // Glass cookie jar with cork lid
  items.roundedRect(41, 10, 14, 18, 3, '#E0F2FE');
  items.rect(43, 12, 3, 14, '#FFFFFF');
  items.rect(43, 20, 10, 6, '#FDE68A'); // biscuits inside
  items.roundedRect(43, 7, 10, 4, 1, WOOD_BASE);
  // Warm cream teapot / pitcher
  items.roundedRect(59, 13, 12, 15, 3, '#FEF3C7');
  items.rect(61, 15, 3, 11, '#FFFFFF');
  items.roundedRect(62, 10, 6, 3, 1, '#F59E0B');
  items.roundedRect(70, 16, 4, 7, 1.5, '#FDE68A');
  items.commit(OUTLINE);

  // Hanging mugs beneath shelf
  const hanging = s.layer();
  const hangMugs = [
    { x: 18, col: '#FCA5A5', hi: '#FEE2E2' },
    { x: 40, col: '#FDE047', hi: '#FEF9C3' },
    { x: 64, col: '#93C5FD', hi: '#DBEAFE' },
  ];
  for (const hm of hangMugs) {
    hanging.rect(hm.x + 2, 34, 2, 4, '#94A3B8');
    hanging.roundedRect(hm.x - 4, 37, 10, 10, 2, hm.col);
    hanging.rect(hm.x - 3, 38, 3, 7, hm.hi);
    hanging.roundedRect(hm.x + 5, 39, 3, 5, 1, hm.col);
  }
  hanging.commit(OUTLINE);

  // Crisp white floating wall shelf + brackets
  const shelf = s.layer();
  shelf.drawWhitePanel(4, 27, 80, 7, 2);
  shelf.roundedRect(10, 33, 5, 7, 1, '#CBD5E1');
  shelf.roundedRect(73, 33, 5, 7, 1, '#CBD5E1');
  shelf.commit(OUTLINE);

  return s.canvas;
}

/* ============================================================================
 *  FLOOR & TABLETOP DECOR SPRITES (2x HD)
 * ============================================================================ */

function drawWoodenChairSprite(): HTMLCanvasElement {
  // 32x28 world -> 64x56 HD
  const s = new FurniturePixelSurface(64, 56);
  s.shadowEllipse(32, 51, 24, 4, 0.24);

  const legs = s.layer();
  // Back legs
  legs.rect(12, 24, 6, 23, WOOD_DARK);
  legs.rect(46, 24, 6, 23, WOOD_DARK);
  // Horizontal stretcher rungs
  legs.drawWoodBlock(14, 38, 36, 4, 1);
  // Front tapered oak legs
  legs.drawWoodBlock(9, 24, 8, 28, 2);
  legs.drawWoodBlock(47, 24, 8, 28, 2);
  // Under-seat apron
  legs.drawWoodBlock(6, 20, 52, 7, 2);
  legs.commit(OUTLINE);

  const seat = s.layer();
  seat.drawWoodBlock(3, 3, 58, 20, 4);
  // Chamfered sunlit top plank edge
  seat.rect(6, 5, 52, 3, WOOD_SPEC);
  seat.rect(6, 11, 52, 1, WOOD_MID);
  seat.rect(6, 17, 52, 1, WOOD_MID);
  // Wood peg joinery
  seat.circle(11, 9, 1.2, WOOD_DARK);
  seat.circle(53, 9, 1.2, WOOD_DARK);
  seat.commit(OUTLINE);

  return s.canvas;
}

function drawWoodenTableSprite(): HTMLCanvasElement {
  // 76x40 world -> 152x80 HD
  const s = new FurniturePixelSurface(152, 80);
  s.shadowEllipse(76, 73, 66, 5, 0.24);

  const frame = s.layer();
  // Back legs
  frame.rect(13, 42, 9, 29, WOOD_DARK);
  frame.rect(130, 42, 9, 29, WOOD_DARK);
  // Side stretchers
  frame.rect(14, 58, 124, 4, WOOD_DARK);
  // Front carved legs
  frame.drawWoodBlock(8, 39, 11, 35, 2);
  frame.drawWoodBlock(133, 39, 11, 35, 2);
  // Apron with subtle bevel
  frame.drawWoodBlock(6, 33, 140, 10, 2);
  frame.commit(OUTLINE);

  const top = s.layer();
  top.drawWoodBlock(3, 3, 146, 34, 5);
  top.rect(7, 5, 138, 4, WOOD_SPEC);
  // Plank seams & staggered end-joints
  top.rect(5, 14, 142, 1, WOOD_MID);
  top.rect(5, 24, 142, 1, WOOD_MID);
  top.rect(48, 5, 1, 9, WOOD_MID);
  top.rect(104, 15, 1, 9, WOOD_MID);
  top.rect(36, 25, 1, 8, WOOD_MID);
  top.rect(112, 25, 1, 8, WOOD_MID);
  // Subtle wood knot
  top.ellipse(76, 19, 4, 1.8, WOOD_MID);
  top.px(76, 19, WOOD_DARK);
  top.commit(OUTLINE);

  return s.canvas;
}

function drawWoodenWardrobeSprite(): HTMLCanvasElement {
  // 54x58 world -> 108x116 HD
  const s = new FurniturePixelSurface(108, 116);
  s.shadowEllipse(54, 111, 46, 4, 0.24);

  const body = s.layer();
  body.rect(10, 106, 10, 6, WOOD_DARK);
  body.rect(88, 106, 10, 6, WOOD_DARK);
  body.drawWoodBlock(5, 6, 98, 102, 3);
  // Crown molding
  body.drawWoodBlock(2, 2, 104, 9, 2);
  body.rect(5, 3, 98, 2, WOOD_SPEC);
  // Base plinth
  body.rect(6, 98, 96, 9, '#7E512E');
  body.commit(OUTLINE);

  // Glass window bays
  for (const bx of [12, 58]) {
    s.rect(bx, 15, 38, 82, OUTLINE);
    s.rect(bx + 2, 17, 34, 78, '#4E311E');
    // Hanging rod
    s.rect(bx + 2, 22, 34, 3, '#CBD5E1');
    s.rect(bx + 2, 22, 34, 1, '#F8FAFC');
    // Shelf at bottom of bay
    s.rect(bx + 2, 79, 34, 4, WOOD_MID);
  }

  // Clothes inside left bay (sky jacket + cream coat + folded pants)
  const clothesL = s.layer();
  clothesL.roundedRect(16, 27, 13, 34, 3, '#38BDF8');
  clothesL.rect(22, 28, 1, 32, '#0284C7');
  clothesL.rect(18, 27, 9, 4, '#BAE6FD');
  clothesL.roundedRect(31, 27, 13, 40, 3, '#F5EFE6');
  clothesL.rect(37, 28, 1, 38, '#CBD5E1');
  clothesL.roundedRect(18, 71, 22, 8, 2, '#64748B');
  clothesL.commit('#332014');

  // Clothes inside right bay (coral dress + amber knit)
  const clothesR = s.layer();
  clothesR.roundedRect(62, 27, 13, 46, 3, '#E11D48');
  clothesR.rect(62, 52, 13, 21, '#BE123C');
  clothesR.roundedRect(77, 27, 13, 32, 3, '#F59E0B');
  clothesR.rect(79, 27, 9, 4, '#FDE68A');
  clothesR.roundedRect(65, 72, 24, 7, 2, '#E2E8F0');
  clothesR.commit('#332014');

  // Glass tint + diagonal sheen streaks + center mullions + brass knobs
  for (const bx of [14, 60]) {
    s.rect(bx, 17, 34, 78, 'rgba(186, 230, 253, 0.22)');
    for (let i = 0; i < 14; i++) {
      s.px(bx + 4 + i, 36 - i, 'rgba(255,255,255,0.5)');
      s.px(bx + 5 + i, 36 - i, 'rgba(255,255,255,0.3)');
      s.px(bx + 14 + i, 74 - i, 'rgba(255,255,255,0.42)');
    }
  }
  const brass = s.layer();
  brass.circle(47, 56, 2.5, '#FACC15');
  brass.circle(61, 56, 2.5, '#FACC15');
  brass.px(46, 55, '#FEF9C3');
  brass.px(60, 55, '#FEF9C3');
  brass.commit(OUTLINE);

  return s.canvas;
}

function drawSmallBookshelfSprite(): HTMLCanvasElement {
  // 96x32 world -> 192x64 HD
  const s = new FurniturePixelSurface(192, 64);
  s.shadowEllipse(96, 59, 88, 4, 0.22);

  const body = s.layer();
  body.rect(10, 54, 10, 7, WOOD_DARK);
  body.rect(172, 54, 10, 7, WOOD_DARK);
  body.drawWoodBlock(5, 12, 182, 44, 2);
  // Wide oak top surface (for stacking 1x1, 2x1, 3x1)
  body.drawWoodBlock(2, 2, 188, 17, 3);
  body.rect(6, 4, 180, 3, WOOD_SPEC);
  body.rect(6, 11, 180, 1, WOOD_MID);
  body.commit(OUTLINE);

  // 3 wide open cubbies with detailed books
  const cubbies = [
    { x: 11, w: 52 },
    { x: 70, w: 52 },
    { x: 129, w: 52 },
  ];
  const palette = [
    ['#E11D48', '#FB7185', '#FEF08A'],
    ['#0284C7', '#38BDF8', '#FFFDF7'],
    ['#059669', '#34D399', '#FDE68A'],
    ['#D97706', '#FBBF24', '#FFFBEB'],
    ['#7C3AED', '#A78BFA', '#F5F3FF'],
    ['#0F766E', '#2DD4BF', '#FEF9C3'],
  ];

  cubbies.forEach((cb, ci) => {
    s.rect(cb.x, 22, cb.w, 29, OUTLINE);
    s.rect(cb.x + 2, 24, cb.w - 4, 25, '#543520');
    s.rect(cb.x + 2, 24, cb.w - 4, 3, '#3B2314');

    const books = s.layer();
    let bx = cb.x + 4;
    let bi = ci * 3;
    while (bx + 7 <= cb.x + cb.w - 4) {
      if (ci === 1 && bx > cb.x + 31) break; // Leave cozy nook for a tiny trinket
      const bw = bi % 3 === 0 ? 7 : 6;
      const bh = 16 + (bi % 4) * 2;
      const by = 48 - bh;
      const [col, hi, band] = palette[bi % palette.length];
      books.roundedRect(bx, by, bw, bh, 1, col);
      books.rect(bx + 1, by + 1, 2, bh - 2, hi);
      books.rect(bx + 1, by + 4, bw - 2, 2, band);
      bx += bw + 1;
      bi++;
    }
    if (ci === 1) {
      // Cozy stacked horizontal book + gold bookend in middle bay
      books.roundedRect(cb.x + 33, 41, 14, 7, 1, '#F5EFE6');
      books.rect(cb.x + 35, 43, 10, 2, '#D97706');
    }
    books.commit('#2C1A0E');
  });

  return s.canvas;
}

function drawFruitPlateSprite(): HTMLCanvasElement {
  // 28x24 world (taller 1x1!) -> 56x48 HD
  const s = new FurniturePixelSurface(56, 48);
  s.shadowEllipse(28, 42, 20, 4.5, 0.22);

  // Sculpted footed porcelain dish
  const plate = s.layer();
  // Pedestal base
  plate.taperedColumn(28, 36, 42, 8, 12, (nx) => (nx > 0.35 ? '#CBD5E1' : nx < -0.25 ? '#FFFFFF' : '#E2E8F0'));
  // Shallow curved porcelain bowl
  plate.ellipse(28, 31, 23, 8, '#E2E8F0');
  plate.ellipse(28, 29, 22, 6.5, '#FFFFFF');
  plate.ellipse(28, 29, 18, 4.5, '#F1F5F9');
  // Delicate blue porcelain rim motif
  for (let a = 0; a < 10; a++) {
    const ang = (a / 10) * Math.PI;
    const rx = 28 + Math.cos(ang) * 20;
    const ry = 31 + Math.sin(ang) * 5;
    plate.px(rx, ry, '#3B82F6');
  }
  plate.commit(OUTLINE);

  // Back fruit: Sunny orange with dimples & leaf
  const orange = s.layer();
  orange.circle(32, 16, 7.5, '#F97316');
  orange.circle(30, 14, 4.5, '#FB923C');
  orange.circle(29, 13, 2, '#FDBA74');
  orange.px(34, 18, '#EA580C');
  orange.px(35, 15, '#EA580C');
  orange.leafBlade(32, 9, 38, 6, 2, false);
  orange.commit(OUTLINE);

  // Left fruit: Glossy red apple with stem & green leaf
  const apple = s.layer();
  apple.ellipse(17, 22, 7.5, 7, '#DC2626');
  apple.ellipse(15, 20, 4.5, 4, '#EF4444');
  apple.circle(14, 19, 2, '#FCA5A5');
  apple.px(13, 18, '#FFFFFF');
  apple.line(17, 15, 18, 11, '#78350F', 0.9);
  apple.leafBlade(17, 13, 11, 10, 2.2, true);
  apple.commit(OUTLINE);

  // Right fruit: Cluster of individual shaded purple grapes!
  const grapes = s.layer();
  const grapePts = [
    [39, 19], [43, 20], [37, 23], [41, 24], [45, 24],
    [39, 27], [43, 28], [41, 30],
  ];
  for (const [gx, gy] of grapePts) {
    grapes.circle(gx, gy, 3.1, '#7E22CE');
    grapes.circle(gx - 0.8, gy - 0.8, 1.5, '#A855F7');
    grapes.px(gx - 1, gy - 1, '#E9D5FF');
  }
  grapes.commit(OUTLINE);

  // Front curved banana + pair of cherries
  const banana = s.layer();
  banana.quadCurve(
    18,
    27,
    28,
    33,
    37,
    27,
    (t, _dx, dy) => (dy < 0 ? '#FEF08A' : t > 0.85 ? '#A16207' : '#FACC15'),
    (t) => 1.8 + Math.sin(t * Math.PI) * 1.6
  );
  banana.px(17, 27, '#78350F');
  banana.commit(OUTLINE);

  return s.canvas;
}

function drawSmallVaseSprite(): HTMLCanvasElement {
  // 24x36 world (tall 1x1!) -> 48x72 HD
  const s = new FurniturePixelSurface(48, 72);
  s.shadowEllipse(24, 67, 13, 3.5, 0.2);

  // Stems & rich serrated foliage
  const stems = s.layer();
  stems.quadCurve(24, 38, 22, 26, 20, 12, () => LEAF_SHADE, () => 0.9);
  stems.quadCurve(24, 38, 28, 26, 33, 18, () => LEAF_MID, () => 0.9);
  stems.quadCurve(24, 38, 17, 27, 12, 20, () => LEAF_MID, () => 0.9);
  stems.leafBlade(19, 31, 8, 27, 3.6, false);
  stems.leafBlade(28, 30, 39, 25, 3.6, true);
  stems.leafBlade(22, 23, 14, 14, 3.2, false);
  stems.leafBlade(26, 24, 35, 16, 3.2, true);
  stems.commit(OUTLINE);

  // Graceful turned celadon amphora vase (22x30 px tall!)
  const vase = s.layer();
  vase.taperedColumn(24, 39, 66, 4.5, 7, (nx, ny) => {
    // Sculpted belly profile via brightness
    if (ny > 0.92) return '#4D8B81';
    if (ny < 0.14) return '#66A79C';
    if (nx > 0.45) return '#5E9E93';
    if (nx < -0.2 && nx > -0.62) return '#DCF5F0';
    return '#93D2C6';
  });
  // Belly widen curve
  vase.ellipse(24, 53, 11, 10, '#93D2C6');
  vase.ellipse(21, 51, 5, 6, '#C4ECE5');
  vase.ellipse(20, 49, 2.2, 3.2, '#FFFFFF');
  // Decorative painted floral glaze band
  vase.px(23, 53, '#3B82F6');
  vase.px(25, 53, '#3B82F6');
  vase.px(24, 52, '#60A5FA');
  vase.px(24, 54, '#60A5FA');
  vase.px(28, 54, '#3B82F6');
  // Flared vase lip
  vase.ellipse(24, 38, 7, 2.2, '#DCF5F0');
  vase.ellipse(24, 38, 4.5, 1, '#4D8B81');
  vase.commit(OUTLINE);

  // Multi-petal floral bouquet!
  const flowers = s.layer();
  drawFlowerBlossom(flowers, 13, 19, 4.5, '#FBCFE8', '#FFF1F2', '#F472B6', '#FACC15');
  drawFlowerBlossom(flowers, 34, 18, 4.5, '#FFFDF7', '#FFFFFF', '#E2E8F0', '#F59E0B');
  drawFlowerBlossom(flowers, 23, 11, 5.5, '#F472B6', '#FBCFE8', '#DB2777', '#FDE047');
  drawFlowerBlossom(flowers, 24, 24, 4.2, '#FEF08A', '#FFFBEB', '#F59E0B', '#EA580C');
  flowers.commit(OUTLINE);

  return s.canvas;
}

function drawFlowerPotSprite(): HTMLCanvasElement {
  // 26x34 world (taller 1x1!) -> 52x68 HD
  const s = new FurniturePixelSurface(52, 68);
  s.shadowEllipse(26, 63, 15, 4, 0.22);

  // Organic layered leaf canopy behind blossoms
  const foliage = s.layer();
  foliage.foliagePad(17, 29, 9, 8, 2);
  foliage.foliagePad(35, 29, 9, 8, 4);
  foliage.foliagePad(26, 24, 12, 10, 6);
  foliage.leafBlade(16, 33, 7, 36, 3, false);
  foliage.leafBlade(36, 33, 45, 36, 3, true);
  foliage.commit(OUTLINE);

  // Detailed ribbed terracotta pot
  const pot = s.layer();
  pot.drawPot(26, 36, 26, 17, 21, 5.5);
  pot.commit(OUTLINE);

  // Cheerful pixel blossoms with shaded petals & pistils
  const blooms = s.layer();
  drawFlowerBlossom(blooms, 14, 18, 5, '#FDE047', '#FEF9C3', '#EAB308', '#EA580C');
  drawFlowerBlossom(blooms, 36, 17, 5, '#F472B6', '#FBCFE8', '#DB2777', '#FEF08A');
  drawFlowerBlossom(blooms, 25, 11, 5.2, '#FFFFFF', '#FFFFFF', '#CBD5E1', '#FACC15');
  drawFlowerBlossom(blooms, 26, 25, 4.3, '#FB923C', '#FED7AA', '#EA580C', '#FEF08A');
  blooms.commit(OUTLINE);

  return s.canvas;
}

function drawTeaSetSprite(): HTMLCanvasElement {
  // 38x26 world -> 76x52 HD
  const s = new FurniturePixelSurface(76, 52);
  s.shadowEllipse(38, 45, 32, 5, 0.22);

  // Carved wooden / bamboo serving tray
  const tray = s.layer();
  tray.drawWoodBlock(4, 32, 68, 13, 3);
  tray.roundedRect(8, 33, 60, 7, 2, WOOD_SPEC);
  tray.rect(10, 36, 56, 1, WOOD_BASE);
  // Side brass handles
  tray.roundedRect(2, 34, 4, 5, 1, '#D97706');
  tray.roundedRect(70, 34, 4, 5, 1, '#D97706');
  tray.commit(OUTLINE);

  // White porcelain teapot with blue floral glaze
  const pot = s.layer();
  // Curved gooseneck spout
  pot.quadCurve(19, 31, 10, 29, 10, 20, () => '#F8FAFC', (t) => 2.1 - t * 0.7);
  // Arched handle
  pot.quadCurve(36, 22, 44, 24, 37, 32, () => '#E2E8F0', () => 1.3);
  // Round belly
  pot.ellipse(27, 28, 11, 9, '#F8FAFC');
  pot.ellipse(24, 25, 6, 5, '#FFFFFF');
  pot.ellipse(29, 31, 7, 4, '#CBD5E1');
  // Blue porcelain rim & blossom motif
  pot.rect(20, 21, 14, 1.5, '#3B82F6');
  pot.px(27, 28, '#2563EB');
  pot.px(26, 27, '#60A5FA');
  pot.px(28, 27, '#60A5FA');
  pot.px(26, 29, '#60A5FA');
  pot.px(28, 29, '#60A5FA');
  // Domed lid & golden finial
  pot.ellipse(27, 19, 6.5, 2.5, '#FFFFFF');
  pot.circle(27, 15, 2, '#FACC15');
  pot.commit(OUTLINE);

  // Two porcelain teacups on saucers filled with warm amber tea
  for (const cx of [50, 62]) {
    const cup = s.layer();
    cup.ellipse(cx, 36, 5.5, 2, '#E2E8F0');
    cup.taperedColumn(cx, 27, 35, 4.2, 2.8, (nx) => (nx > 0.35 ? '#CBD5E1' : nx < -0.25 ? '#FFFFFF' : '#F8FAFC'));
    cup.ellipse(cx, 27, 4, 1.4, '#B45309');
    cup.px(cx - 1, 27, '#F59E0B');
    cup.commit(OUTLINE);
  }

  // Delicate rising steam wisps
  for (const [sx, sy] of [[10, 14], [11, 10], [49, 22], [50, 18], [62, 21]]) {
    s.px(sx, sy, 'rgba(255,255,255,0.75)');
    s.px(sx + 1, sy - 2, 'rgba(255,255,255,0.5)');
  }

  return s.canvas;
}

function drawDecorSet3x1Sprite(): HTMLCanvasElement {
  // 72x24 world -> 144x48 HD
  const s = new FurniturePixelSurface(144, 48);
  s.shadowEllipse(72, 42, 66, 4.5, 0.2);

  // Long oak display runner tray
  const tray = s.layer();
  tray.drawWoodBlock(4, 32, 136, 10, 3);
  tray.rect(8, 33, 128, 2, WOOD_SPEC);
  tray.commit(OUTLINE);

  // Left: Horizontal cloth-bound books + brass bookmark ribbon
  const books = s.layer();
  books.roundedRect(11, 24, 34, 9, 2, '#0284C7');
  books.rect(14, 26, 28, 3, '#BAE6FD');
  books.roundedRect(15, 16, 28, 8, 2, '#F59E0B');
  books.rect(18, 18, 22, 3, '#FEF3C7');
  books.rect(36, 24, 3, 10, '#E11D48');
  books.commit(OUTLINE);

  // Center: Scented candle in frosted glass jar + warm flame
  for (let y = 2; y < 22; y++) {
    for (let x = 58; x < 82; x++) {
      if (Math.hypot(x - 70, y - 12) <= 10) s.px(x, y, 'rgba(251, 191, 36, 0.25)');
    }
  }
  const candle = s.layer();
  candle.taperedColumn(70, 17, 33, 7.5, 7, (nx, ny) =>
    ny < 0.2 ? '#FFFFFF' : nx < -0.25 ? '#FFFBEB' : nx > 0.35 ? '#E2E8F0' : '#FEF3C7'
  );
  candle.rect(70, 13, 1, 4, '#475569');
  candle.ellipse(70, 10, 2.2, 4, '#F59E0B');
  candle.circle(70, 11, 1.3, '#FEF08A');
  candle.commit(OUTLINE);

  // Right: Twin ceramic succulent & blooming mini pots
  const pots = s.layer();
  pots.foliagePad(100, 17, 7, 6, 1);
  pots.foliagePad(122, 16, 8, 6, 3);
  pots.drawPot(100, 22, 13, 9, 11, 3, {
    deep: '#CBD5E1',
    shade: '#E2E8F0',
    base: '#F8FAFC',
    hi: '#FFFFFF',
    rim: '#FFFFFF',
  });
  pots.drawPot(122, 22, 14, 10, 11, 3);
  drawFlowerBlossom(pots, 122, 13, 3.2, '#F472B6', '#FCE7F3', '#DB2777', '#FACC15');
  pots.commit(OUTLINE);

  return s.canvas;
}

function drawFloorFileBoxSprite(): HTMLCanvasElement {
  // 28x26 world -> 56x52 HD
  const s = new FurniturePixelSurface(56, 52);
  s.shadowEllipse(28, 46, 22, 4.5, 0.22);

  // Fanned manila folders & sheets sticking out
  const papers = s.layer();
  papers.roundedRect(9, 10, 13, 19, 1, '#E7DEC8');
  papers.rect(11, 13, 8, 1, '#94A3B8');
  papers.roundedRect(21, 5, 16, 24, 1, '#FFFDF7');
  papers.rect(22, 3, 7, 3, '#FACC15'); // Yellow folder tab
  papers.rect(24, 10, 10, 1, '#64748B');
  papers.rect(24, 13, 8, 1, '#94A3B8');
  papers.roundedRect(36, 9, 12, 20, 1, '#E0F2FE');
  papers.rect(39, 7, 6, 3, '#38BDF8'); // Blue folder tab
  papers.commit(OUTLINE);

  // Dovetailed wooden desk crate
  const crate = s.layer();
  crate.drawWoodBlock(4, 21, 48, 25, 2);
  crate.rect(6, 23, 44, 2, WOOD_SPEC);
  crate.rect(4, 32, 48, 1, WOOD_MID);
  // Recessed finger-pull handle slot
  crate.roundedRect(20, 29, 16, 5, 2, WOOD_DARK);
  crate.rect(21, 30, 14, 1, '#2C1A0E');
  crate.commit(OUTLINE);

  return s.canvas;
}

function drawFloorWelcomeMatSprite(): HTMLCanvasElement {
  // 44x18 world -> 88x36 HD
  const s = new FurniturePixelSurface(88, 36);
  s.shadowEllipse(44, 31, 40, 4, 0.16);

  const mat = s.layer();
  mat.roundedRect(3, 5, 82, 25, 3, '#9C6B3B');
  mat.roundedRect(5, 7, 78, 21, 2, '#D9A76C');
  mat.roundedRect(8, 9, 72, 17, 1, '#E6BC85');
  // Coir woven stipple texture
  for (let y = 10; y < 25; y++) {
    for (let x = 9; x < 79; x++) {
      if ((x * 7 + y * 13) % 11 === 0) mat.px(x, y, '#CE9B5F');
      else if ((x * 5 + y * 17) % 13 === 0) mat.px(x, y, '#F0CAA0');
    }
  }
  mat.commit(OUTLINE);

  // Crisp 2x pixel WELCOME lettering centered on mat
  const letters: number[][][] = [
    [[0,0],[0,1],[0,2],[0,3],[0,4],[1,4],[2,2],[2,3],[3,4],[4,0],[4,1],[4,2],[4,3],[4,4]], // W
    [[0,0],[0,1],[0,2],[0,3],[0,4],[1,0],[1,2],[1,4],[2,0],[2,2],[2,4],[3,0],[3,4]], // E
    [[0,0],[0,1],[0,2],[0,3],[0,4],[1,4],[2,4],[3,4]], // L
    [[0,1],[0,2],[0,3],[1,0],[1,4],[2,0],[2,4],[3,0],[3,4]], // C
    [[0,1],[0,2],[0,3],[1,0],[1,4],[2,0],[2,4],[3,1],[3,2],[3,3]], // O
    [[0,0],[0,1],[0,2],[0,3],[0,4],[1,1],[2,2],[3,1],[4,0],[4,1],[4,2],[4,3],[4,4]], // M
    [[0,0],[0,1],[0,2],[0,3],[0,4],[1,0],[1,2],[1,4],[2,0],[2,2],[2,4],[3,0],[3,4]], // E
  ];
  let cx = 14;
  letters.forEach((glyph, idx) => {
    for (const [gx, gy] of glyph) {
      s.rect(cx + gx * 2, 13 + gy * 2, 2, 2, OUTLINE);
    }
    cx += idx === 0 || idx === 5 ? 11 : 9;
  });

  return s.canvas;
}

function drawFloorTwinSucculentsSprite(): HTMLCanvasElement {
  // 38x32 world -> 76x64 HD
  const s = new FurniturePixelSurface(76, 64);
  s.shadowEllipse(20, 58, 14, 4, 0.2);
  s.shadowEllipse(55, 58, 14, 4, 0.2);

  // Left pot: Layered Echeveria succulent rosette
  const leftPlant = s.layer();
  const lx = 20;
  const ly = 29;
  const outerAngs = [0, 0.78, 1.57, 2.35, 3.14, 3.92, 4.71, 5.5];
  outerAngs.forEach((a) => {
    leftPlant.leafBlade(lx, ly, lx + Math.cos(a) * 14, ly + Math.sin(a) * 10 - 2, 3.8, a > 1.5);
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    leftPlant.leafBlade(lx, ly - 2, lx + Math.cos(a) * 9, ly + Math.sin(a) * 6 - 4, 3, false);
  }
  leftPlant.circle(lx, ly - 3, 2.5, LEAF_TIP);
  leftPlant.commit(OUTLINE);

  const leftPot = s.layer();
  leftPot.drawPot(20, 35, 24, 17, 17, 5);
  leftPot.commit(OUTLINE);

  // Right pot: Spiky variegated aloe/haworthia blades
  const rightPlant = s.layer();
  const rx = 55;
  rightPlant.leafBlade(rx - 5, 36, rx - 14, 15, 3.2, false);
  rightPlant.leafBlade(rx + 5, 36, rx + 14, 14, 3.2, true);
  rightPlant.leafBlade(rx - 2, 36, rx - 6, 7, 3.5, false);
  rightPlant.leafBlade(rx + 2, 36, rx + 6, 8, 3.5, true);
  rightPlant.leafBlade(rx, 36, rx, 4, 3.8, false);
  rightPlant.commit(OUTLINE);

  const rightPot = s.layer();
  rightPot.drawPot(55, 35, 24, 17, 17, 5);
  rightPot.commit(OUTLINE);

  return s.canvas;
}

function drawFloorRugOvalGreenSprite(): HTMLCanvasElement {
  // 48x20 world -> 96x40 HD
  const s = new FurniturePixelSurface(96, 40);
  s.shadowEllipse(48, 22, 45, 17, 0.14);

  const rug = s.layer();
  const cx = 47.5;
  const cy = 19.5;
  for (let y = 2; y < 38; y++) {
    for (let x = 2; x < 94; x++) {
      const nx = (x - cx) / 44;
      const ny = (y - cy) / 16.5;
      const d = Math.hypot(nx, ny);
      if (d <= 1.0) {
        const stitch = (x + y) % 5 === 0 || (x - y) % 7 === 0;
        let col = '#4D9F2A';
        if (d > 0.88) col = '#3F8421';
        else if (d > 0.78) col = stitch ? '#65A30D' : '#4D9F2A';
        else if (d > 0.56) col = stitch ? '#84CC16' : '#65A30D';
        else if (d > 0.46) col = '#A3E635';
        else col = stitch ? '#EDE4CB' : '#F8F2E2';
        rug.px(x, y, col);
      }
    }
  }
  rug.commit(OUTLINE);
  return s.canvas;
}

function drawFloorRugRectGreenSprite(): HTMLCanvasElement {
  // 54x24 world -> 108x48 HD
  const s = new FurniturePixelSurface(108, 48);
  s.shadowEllipse(54, 27, 51, 20, 0.14);

  const rug = s.layer();
  rug.roundedRect(4, 3, 100, 41, 6, '#65A30D');
  rug.roundedRect(6, 5, 96, 37, 5, '#84CC16');
  rug.roundedRect(13, 10, 82, 27, 3, '#FBF6E8');
  // Soft woven wool texture
  for (let y = 11; y < 36; y++) {
    for (let x = 14; x < 94; x++) {
      if ((x * 3 + y * 5) % 9 === 0) rug.px(x, y, '#EFE5CB');
      else if ((x + y) % 7 === 0) rug.px(x, y, '#FFFFFF');
    }
  }
  // Corner fringe tassels
  for (let fy = 9; fy <= 37; fy += 4) {
    rug.rect(2, fy, 2, 2, '#E7DEC8');
    rug.rect(104, fy, 2, 2, '#E7DEC8');
  }
  rug.commit(OUTLINE);
  return s.canvas;
}

function drawFloorSnakePlantSprite(): HTMLCanvasElement {
  // 28x48 world (tall 1x1!) -> 56x96 HD
  const s = new FurniturePixelSurface(56, 96);
  s.shadowEllipse(28, 90, 16, 4.5, 0.22);

  // Overlapping variegated sword leaves
  const leaves = s.layer();
  const blades = [
    { x0: 21, y0: 59, x1: 10, y1: 22, w: 3.8, flip: false },
    { x0: 35, y0: 59, x1: 45, y1: 20, w: 3.8, flip: true },
    { x0: 24, y0: 59, x1: 18, y1: 9, w: 4.2, flip: false },
    { x0: 32, y0: 59, x1: 37, y1: 11, w: 4.2, flip: true },
    { x0: 28, y0: 59, x1: 27, y1: 4, w: 4.8, flip: false },
    { x0: 26, y0: 59, x1: 22, y1: 27, w: 3.5, flip: true },
    { x0: 31, y0: 59, x1: 34, y1: 26, w: 3.5, flip: false },
  ];
  blades.forEach((b, idx) => {
    const len = Math.hypot(b.x1 - b.x0, b.y1 - b.y0);
    const ux = (b.x1 - b.x0) / len;
    const uy = (b.y1 - b.y0) / len;
    const nx = -uy;
    const ny = ux;
    const steps = Math.ceil(len * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const hw = b.w * Math.sin(t * Math.PI * 0.85 + 0.15);
      const bx = b.x0 + ux * len * t;
      const by = b.y0 + uy * len * t;
      for (let d = -hw; d <= hw; d += 0.5) {
        const stripe = Math.floor(t * 14 + idx) % 2 === 0;
        let col = stripe ? LEAF_SHADE : LEAF_MID;
        if (Math.abs(d) > hw * 0.72) col = '#D9F99D'; // Variegated golden border!
        else if (b.flip && d > 0) col = LEAF_DARK;
        leaves.px(bx + nx * d, by + ny * d, col);
      }
    }
  });
  leaves.commit(OUTLINE);

  // Tall ribbed terracotta pot + saucer
  const pot = s.layer();
  pot.ellipse(28, 88, 13, 3.5, CLAY_DEEP);
  pot.drawPot(28, 57, 28, 19, 25, 6);
  pot.commit(OUTLINE);

  return s.canvas;
}

function drawFloorLeafyTreePotSprite(): HTMLCanvasElement {
  // 34x50 world (tall 1x1!) -> 68x100 HD
  const s = new FurniturePixelSurface(68, 100);
  s.shadowEllipse(34, 94, 18, 4.5, 0.22);

  // Branching woody trunk
  const trunk = s.layer();
  trunk.quadCurve(34, 66, 32, 48, 34, 24, (t, dx) => (dx > 0.6 ? WOOD_DARK : t < 0.3 ? '#7C4D2B' : '#9C6B43'), (t) => 2.6 - t * 1.1);
  trunk.quadCurve(33, 46, 24, 38, 18, 30, () => '#7C4D2B', () => 1.3);
  trunk.quadCurve(34, 42, 43, 35, 50, 28, () => '#7C4D2B', () => 1.3);
  trunk.commit(OUTLINE);

  // Rich multi-tiered organic canopy (NO rectangular slabs!)
  const canopy = s.layer();
  canopy.foliagePad(20, 40, 12, 8, 1);
  canopy.foliagePad(48, 38, 12, 8, 2);
  canopy.foliagePad(34, 42, 13, 8, 3);
  canopy.foliagePad(17, 26, 13, 10, 4);
  canopy.foliagePad(50, 25, 13, 10, 5);
  canopy.foliagePad(34, 23, 17, 12, 6);
  canopy.foliagePad(34, 12, 13, 9, 7);
  canopy.commit(OUTLINE);

  // Terracotta pot
  const pot = s.layer();
  pot.drawPot(34, 65, 30, 21, 23, 6);
  pot.commit(OUTLINE);

  return s.canvas;
}

function drawFloorBonsaiPotSprite(): HTMLCanvasElement {
  // 34x36 world (1x1 upgraded from old rectangular blocks!) -> 68x72 HD
  const s = new FurniturePixelSurface(68, 72);
  s.shadowEllipse(34, 65, 24, 4.5, 0.22);

  // Curved glazed bonsai tray with corner bracket feet & mossy soil
  const pot = s.layer();
  pot.roundedRect(14, 59, 8, 5, 1, '#5B3A23');
  pot.roundedRect(46, 59, 8, 5, 1, '#5B3A23');
  pot.drawPot(
    34,
    46,
    44,
    38,
    11,
    4,
    {
      deep: '#5C3822',
      shade: '#7C4D2B',
      base: '#9C6B43',
      hi: '#B88253',
      rim: '#D6A170',
    },
    false
  );
  // Lush moss mound inside bonsai tray
  pot.ellipse(34, 46, 18, 4.2, LEAF_SHADE);
  pot.ellipse(31, 45, 11, 2.6, LEAF_MID);
  pot.ellipse(27, 45, 5, 1.5, LEAF_HI);
  pot.commit(OUTLINE);

  // Gnarled S-curved woody trunk + root flare + forked branches
  const trunk = s.layer();
  trunk.quadCurve(
    35,
    46,
    25,
    34,
    37,
    21,
    (_t, dx) => (dx > 0.9 ? '#52321C' : dx < -0.9 ? '#A87148' : '#7C4D2B'),
    (t) => 4.2 - t * 2.1
  );
  // Exposed root flares
  trunk.quadCurve(33, 45, 28, 47, 23, 47, () => '#6B4021', () => 1.3);
  trunk.quadCurve(36, 45, 41, 47, 46, 47, () => '#52321C', () => 1.2);
  // Left & right branches
  trunk.quadCurve(29, 34, 21, 31, 16, 26, () => '#6B4021', (t) => 2 - t * 0.9);
  trunk.quadCurve(33, 29, 43, 28, 51, 25, () => '#6B4021', (t) => 1.9 - t * 0.8);
  trunk.commit(OUTLINE);

  // Four organic scalloped bonsai foliage clouds (ZERO rectangles!)
  const clouds = s.layer();
  clouds.foliagePad(16, 24, 12, 7.5, 2);
  clouds.foliagePad(51, 23, 12, 7.5, 5);
  clouds.foliagePad(35, 14, 16, 9, 8);
  clouds.foliagePad(27, 16, 9, 6, 3);
  clouds.commit(OUTLINE);

  return s.canvas;
}

function drawFloorDigitalNightstandSprite(): HTMLCanvasElement {
  // 30x36 world -> 60x72 HD
  const s = new FurniturePixelSurface(60, 72);
  s.shadowEllipse(30, 67, 24, 4.5, 0.22);

  // Oak nightstand with recessed drawer
  const cab = s.layer();
  cab.rect(9, 60, 7, 7, WOOD_DARK);
  cab.rect(44, 60, 7, 7, WOOD_DARK);
  cab.drawWoodBlock(6, 26, 48, 36, 3);
  cab.drawWoodBlock(4, 24, 52, 6, 2);
  // Recessed drawer face
  cab.roundedRect(11, 35, 38, 19, 2, WOOD_HI);
  cab.rect(12, 35, 36, 1, WOOD_SPEC);
  cab.roundedRect(25, 43, 10, 4, 1, WOOD_DARK);
  cab.commit(OUTLINE);

  // Retro wooden digital alarm clock showing 07:00
  const clk = s.layer();
  clk.drawWoodBlock(11, 5, 38, 19, 3);
  clk.roundedRect(14, 8, 32, 13, 2, '#0F172A');
  // Crisp green LED 07:00 digits
  const led = '#4ADE80';
  const ledHi = '#BBF7D0';
  // '0'
  clk.rect(16, 10, 5, 9, led);
  clk.rect(18, 12, 1, 5, '#0F172A');
  // '7'
  clk.rect(23, 10, 5, 2, ledHi);
  clk.rect(26, 12, 2, 7, led);
  // ':'
  clk.px(29, 13, ledHi);
  clk.px(29, 16, ledHi);
  // '0'
  clk.rect(31, 10, 5, 9, led);
  clk.rect(33, 12, 1, 5, '#0F172A');
  // '0'
  clk.rect(38, 10, 5, 9, led);
  clk.rect(40, 12, 1, 5, '#0F172A');
  clk.commit(OUTLINE);

  return s.canvas;
}

function drawFloorBottleCabinetSprite(): HTMLCanvasElement {
  // 34x42 world -> 68x84 HD
  const s = new FurniturePixelSurface(68, 84);
  s.shadowEllipse(34, 79, 28, 4.5, 0.22);

  // Books on top-left
  const books = s.layer();
  books.roundedRect(9, 23, 18, 7, 1, '#E11D48');
  books.rect(11, 25, 13, 2, '#FDA4AF');
  books.roundedRect(11, 16, 15, 7, 1, '#FACC15');
  books.rect(13, 18, 10, 2, '#FEF9C3');
  books.commit(OUTLINE);

  // Translucent blue glass apothecary bottle + cork
  const bottle = s.layer();
  bottle.rect(35, 3, 4, 4, '#C88E5B');
  bottle.taperedColumn(37, 7, 15, 2.5, 3, () => '#7DD3FC');
  bottle.roundedRect(31, 14, 12, 16, 3, '#38BDF8');
  bottle.rect(33, 16, 3, 11, '#E0F2FE');
  bottle.rect(40, 16, 2, 12, '#0284C7');
  bottle.commit(OUTLINE);

  // Small ceramic cream jar
  const jar = s.layer();
  jar.roundedRect(47, 18, 11, 12, 2, '#F5EFE6');
  jar.rect(48, 17, 9, 3, '#C88E5B');
  jar.rect(49, 20, 3, 8, '#FFFFFF');
  jar.commit(OUTLINE);

  // 2-door cabinet base
  const cab = s.layer();
  cab.rect(9, 71, 8, 8, WOOD_DARK);
  cab.rect(51, 71, 8, 8, WOOD_DARK);
  cab.drawWoodBlock(5, 31, 58, 41, 3);
  cab.drawWoodBlock(3, 29, 62, 6, 2);
  cab.roundedRect(9, 39, 23, 28, 2, WOOD_HI);
  cab.roundedRect(36, 39, 23, 28, 2, WOOD_HI);
  cab.circle(29, 53, 2, '#7C4D2B');
  cab.circle(39, 53, 2, '#7C4D2B');
  cab.commit(OUTLINE);

  return s.canvas;
}

function drawFloorStandingLampSprite(): HTMLCanvasElement {
  // 24x58 world -> 48x116 HD
  const s = new FurniturePixelSurface(48, 116);
  s.shadowEllipse(24, 110, 16, 4.5, 0.22);

  // Warm ambient glow under lampshade
  for (let y = 28; y < 52; y++) {
    for (let x = 6; x < 42; x++) {
      if (Math.hypot((x - 24) / 18, (y - 34) / 16) <= 1) {
        s.px(x, y, 'rgba(253, 224, 71, 0.16)');
      }
    }
  }

  // Turned wooden stand + tiered circular base
  const stand = s.layer();
  stand.line(31, 34, 31, 46, '#78350F', 0.8);
  stand.circle(31, 47, 1.8, '#FACC15');
  stand.drawWoodBlock(21, 32, 6, 70, 2);
  stand.ellipse(24, 105, 14, 5, WOOD_BASE);
  stand.ellipse(24, 102, 11, 3.8, WOOD_HI);
  stand.ellipse(24, 99, 7, 2.5, WOOD_SPEC);
  stand.commit(OUTLINE);

  // Pleated cream fabric lampshade
  const shade = s.layer();
  shade.circle(24, 3, 2.5, '#FACC15');
  shade.taperedColumn(24, 5, 34, 12, 19, (nx, ny) => {
    const pleat = Math.floor((nx + 1) * 5) % 2 === 0;
    if (ny > 0.88) return '#D97706';
    if (ny > 0.72) return '#FDE68A';
    if (nx < -0.25) return pleat ? '#FFFFFF' : '#FFFBEB';
    if (nx > 0.4) return pleat ? '#FDE68A' : '#FCD34D';
    return pleat ? '#FEF9C3' : '#FEF3C7';
  });
  shade.commit(OUTLINE);

  return s.canvas;
}

function drawFloorRadioShelfSprite(): HTMLCanvasElement {
  // 48x40 world -> 96x80 HD
  const s = new FurniturePixelSurface(96, 80);
  s.shadowEllipse(48, 74, 42, 4.5, 0.22);

  // Low oak bookcase body
  const shelf = s.layer();
  shelf.rect(8, 68, 9, 7, WOOD_DARK);
  shelf.rect(79, 68, 9, 7, WOOD_DARK);
  shelf.drawWoodBlock(4, 33, 88, 37, 3);
  shelf.drawWoodBlock(2, 31, 92, 6, 2);
  shelf.commit(OUTLINE);

  // Recessed book cubby
  s.rect(9, 41, 78, 24, OUTLINE);
  s.rect(11, 43, 74, 20, '#543520');
  const books = s.layer();
  const cols = [
    ['#0284C7', '#38BDF8'], ['#22C55E', '#86EFAC'], ['#E11D48', '#FB7185'],
    ['#FACC15', '#FEF08A'], ['#38BDF8', '#BAE6FD'], ['#F97316', '#FDBA74'],
    ['#0F766E', '#5EEAD4'], ['#7C3AED', '#C4B5FD'], ['#EC4899', '#FBCFE8'],
  ];
  cols.forEach(([c, hi], i) => {
    const bx = 13 + i * 8;
    const bh = 15 + (i % 3) * 2;
    const by = 62 - bh;
    books.roundedRect(bx, by, 7, bh, 1, c);
    books.rect(bx + 1, by + 1, 2, bh - 2, hi);
    books.rect(bx + 1, by + 4, 5, 2, '#FFFDF7');
  });
  books.commit('#2C1A0E');

  // Vintage walnut radio on top-left + mini cactus on right
  const radio = s.layer();
  radio.line(48, 7, 56, 2, '#94A3B8', 0.8);
  radio.drawWoodBlock(7, 7, 48, 24, 3);
  // Woven speaker grille
  radio.roundedRect(12, 12, 26, 14, 2, '#F5EFE6');
  for (let gy = 14; gy < 25; gy += 3) {
    radio.rect(14, gy, 22, 1, '#92400E');
  }
  // Tuning dial & brass knobs
  radio.roundedRect(42, 12, 8, 6, 1, '#1E293B');
  radio.rect(43, 14, 6, 2, '#FDE047');
  radio.circle(44, 23, 2, '#CBD5E1');
  radio.circle(49, 23, 2, '#FACC15');
  radio.commit(OUTLINE);

  const cactus = s.layer();
  cactus.roundedRect(70, 9, 8, 12, 4, LEAF_MID);
  cactus.rect(73, 11, 2, 8, LEAF_HI);
  cactus.drawPot(74, 19, 14, 10, 10, 3, {
    deep: '#CBD5E1',
    shade: '#E2E8F0',
    base: '#F8FAFC',
    hi: '#FFFFFF',
    rim: '#FFFFFF',
  });
  cactus.commit(OUTLINE);

  return s.canvas;
}

function drawFloorRetroTvSprite(): HTMLCanvasElement {
  // 44x48 world -> 88x96 HD
  const s = new FurniturePixelSurface(88, 96);
  s.shadowEllipse(44, 90, 38, 4.5, 0.22);

  // Wooden TV cabinet stand
  const stand = s.layer();
  stand.rect(10, 82, 8, 8, WOOD_DARK);
  stand.rect(70, 82, 8, 8, WOOD_DARK);
  stand.drawWoodBlock(6, 59, 76, 24, 3);
  stand.drawWoodBlock(4, 57, 80, 6, 2);
  stand.roundedRect(16, 67, 56, 12, 2, WOOD_HI);
  stand.roundedRect(39, 71, 10, 4, 1, WOOD_DARK);
  stand.commit(OUTLINE);

  // Bunny-ear antennas + CRT TV
  const tv = s.layer();
  tv.line(41, 17, 28, 4, '#64748B', 1);
  tv.line(47, 17, 60, 4, '#64748B', 1);
  tv.circle(28, 4, 1.8, '#CBD5E1');
  tv.circle(60, 4, 1.8, '#CBD5E1');
  tv.roundedRect(36, 14, 16, 5, 2, '#334155');
  // Outer TV casing
  tv.roundedRect(12, 18, 64, 40, 4, '#475569');
  tv.roundedRect(14, 20, 60, 36, 3, '#64748B');
  // Curved CRT glass screen
  tv.roundedRect(18, 24, 40, 28, 5, '#1E293B');
  tv.roundedRect(20, 26, 36, 24, 4, '#334155');
  // Diagonal glass reflection
  tv.line(23, 33, 30, 27, '#64748B', 1.2);
  tv.line(25, 36, 34, 28, '#475569', 0.9);
  // Rotary dials & speaker grille
  tv.circle(65, 28, 3.2, '#CBD5E1');
  tv.circle(65, 37, 3.2, '#94A3B8');
  for (let sy = 44; sy <= 50; sy += 2) {
    tv.rect(61, sy, 8, 1, '#1E293B');
  }
  tv.commit(OUTLINE);

  return s.canvas;
}

function drawFloorLampCredenzaSprite(): HTMLCanvasElement {
  // 58x46 world -> 116x92 HD
  const s = new FurniturePixelSurface(116, 92);
  s.shadowEllipse(58, 86, 52, 4.5, 0.22);

  // Credenza 2-drawer base + stepped hutch
  const cred = s.layer();
  cred.rect(9, 77, 10, 9, WOOD_DARK);
  cred.rect(97, 77, 10, 9, WOOD_DARK);
  cred.drawWoodBlock(4, 48, 108, 31, 3);
  cred.drawWoodBlock(2, 46, 112, 6, 2);
  // Two drawers
  cred.roundedRect(10, 56, 44, 18, 2, WOOD_HI);
  cred.roundedRect(62, 56, 44, 18, 2, WOOD_HI);
  cred.roundedRect(27, 63, 10, 4, 1, WOOD_DARK);
  cred.roundedRect(79, 63, 10, 4, 1, WOOD_DARK);
  // Raised mini hutch on right
  cred.drawWoodBlock(64, 30, 46, 18, 2);
  cred.rect(68, 34, 38, 11, '#543520');
  cred.roundedRect(71, 37, 14, 8, 1, '#0284C7');
  cred.roundedRect(88, 37, 14, 8, 1, '#15803D');
  cred.commit(OUTLINE);

  // Cozy table lamp on left
  for (let y = 23; y < 38; y++) {
    for (let x = 14; x < 44; x++) {
      if (Math.hypot(x - 29, y - 28) <= 13) s.px(x, y, 'rgba(253, 224, 71, 0.16)');
    }
  }
  const lamp = s.layer();
  lamp.drawWoodBlock(26, 26, 6, 17, 1);
  lamp.ellipse(29, 44, 11, 3.5, WOOD_BASE);
  lamp.taperedColumn(29, 6, 27, 10, 16, (nx, ny) => {
    const pleat = Math.floor((nx + 1) * 4) % 2 === 0;
    if (ny > 0.85) return '#D97706';
    if (nx < -0.2) return pleat ? '#FFFFFF' : '#FFFBEB';
    return pleat ? '#FEF9C3' : '#FDE68A';
  });
  lamp.commit(OUTLINE);

  // Amber apothecary jar + mini potted succulent on hutch top
  const jar = s.layer();
  jar.roundedRect(71, 14, 14, 16, 3, '#F59E0B');
  jar.rect(73, 16, 4, 11, '#FEF3C7');
  jar.roundedRect(74, 11, 8, 4, 1, '#B88253');
  jar.commit(OUTLINE);

  const miniPot = s.layer();
  miniPot.foliagePad(97, 15, 7, 6, 3);
  miniPot.drawPot(97, 19, 13, 9, 10, 3, {
    deep: '#CBD5E1',
    shade: '#E2E8F0',
    base: '#F8FAFC',
    hi: '#FFFFFF',
    rim: '#FFFFFF',
  });
  miniPot.commit(OUTLINE);

  return s.canvas;
}

/* ============================================================================
 *  NEW BONSAI, WHITE DINING, KITCHEN & FOOD DECOR SPRITES (2x HD)
 * ============================================================================ */

function drawBonsaiLinhSamSprite(): HTMLCanvasElement {
  // 42x46 world -> 84x92 HD (Bonsai Linh Sam nở hoa tím thanh nhã)
  const s = new FurniturePixelSurface(84, 92);
  s.shadowEllipse(42, 85, 28, 6, 0.24);

  // Shallow celadon-glazed rectangular bonsai pot
  const pot = s.layer();
  pot.roundedRect(17, 68, 50, 14, 3, '#0F766E');
  pot.rect(19, 69, 46, 3, '#2DD4BF');
  pot.rect(20, 72, 24, 8, '#14B8A6');
  pot.rect(22, 82, 8, 4, '#115E59');
  pot.rect(54, 82, 8, 4, '#115E59');
  pot.ellipse(42, 68, 22, 4, '#4E311E');
  pot.ellipse(38, 67, 14, 2.5, '#15803D'); // moss cushion
  pot.commit(OUTLINE);

  // Twisted S-curved dark wood Linh Sam trunk & branches
  const wood = s.layer();
  wood.quadCurve(40, 68, 26, 52, 45, 34, (_t, dx) => (dx < 0 ? '#7C5338' : '#533522'), (t) => 5.2 * (1 - t * 0.45));
  wood.quadCurve(36, 50, 24, 43, 18, 37, () => '#65432D', (t) => 2.8 * (1 - t * 0.4));
  wood.quadCurve(42, 42, 56, 38, 65, 34, () => '#65432D', (t) => 2.8 * (1 - t * 0.4));
  wood.quadCurve(44, 35, 42, 25, 43, 20, () => '#7C5338', (t) => 2.5 * (1 - t * 0.4));
  wood.commit(OUTLINE);

  // Lush deep-emerald foliage pads
  const canopy = s.layer();
  const linhSamPal = {
    dark: '#064E3B',
    shade: '#047857',
    mid: '#10B981',
    hi: '#34D399',
    tip: '#6EE7B7',
  };
  canopy.foliagePad(19, 36, 13, 8, 2, linhSamPal);
  canopy.foliagePad(64, 33, 14, 8, 5, linhSamPal);
  canopy.foliagePad(43, 19, 17, 10, 7, linhSamPal);
  canopy.foliagePad(32, 26, 11, 7, 9, linhSamPal);
  canopy.commit(OUTLINE);

  // Violet-purple Linh Sam blossoms clustered across canopy pads
  const blooms = s.layer();
  const blossomCoords: [number, number][] = [
    [14, 33], [22, 31], [18, 38], [31, 22], [39, 14], [47, 13],
    [42, 20], [51, 19], [60, 29], [68, 30], [63, 35],
  ];
  blossomCoords.forEach(([bx, by], idx) => {
    const col = idx % 2 === 0 ? '#9333EA' : '#A855F7';
    blooms.circle(bx, by, 2.3, col);
    blooms.px(bx - 1, by - 1, '#E9D5FF');
    blooms.px(bx, by, '#FEF08A');
  });
  // Two fallen purple petals on moss
  blooms.px(31, 67, '#C084FC');
  blooms.px(48, 68, '#A855F7');
  blooms.commit(null);

  return s.canvas;
}

function drawBonsaiMapleSprite(): HTMLCanvasElement {
  // 46x48 world -> 92x96 HD (Bonsai Phong lá đỏ)
  const s = new FurniturePixelSurface(92, 96);
  s.shadowEllipse(46, 89, 30, 6, 0.24);

  // Low dark stoneware basin + white accent stones
  const pot = s.layer();
  pot.roundedRect(17, 71, 58, 13, 4, '#334155');
  pot.rect(19, 72, 54, 3, '#64748B');
  pot.rect(20, 75, 22, 7, '#475569');
  pot.rect(23, 84, 9, 4, '#1E293B');
  pot.rect(60, 84, 9, 4, '#1E293B');
  pot.ellipse(46, 71, 25, 4.2, '#4E311E');
  pot.ellipse(44, 70, 15, 2.5, '#65A30D');
  pot.circle(61, 70, 2.4, '#CBD5E1');
  pot.commit(OUTLINE);

  // Elegant twin-bough maple trunk
  const wood = s.layer();
  wood.quadCurve(46, 71, 41, 52, 34, 33, (_t, dx) => (dx < 0 ? '#8C6245' : '#5B3C27'), (t) => 5.4 * (1 - t * 0.45));
  wood.quadCurve(43, 52, 56, 44, 67, 36, () => '#6E4932', (t) => 3.5 * (1 - t * 0.45));
  wood.quadCurve(38, 42, 26, 36, 18, 32, () => '#6E4932', (t) => 2.8 * (1 - t * 0.45));
  wood.commit(OUTLINE);

  // Crimson & fiery-orange autumn maple leaf pads
  const maplePal = {
    dark: '#7F1D1D',
    shade: '#B91C1C',
    mid: '#EF4444',
    hi: '#F97316',
    tip: '#FDBA74',
  };
  const canopy = s.layer();
  canopy.foliagePad(19, 31, 14, 9, 1, maplePal);
  canopy.foliagePad(68, 35, 16, 9, 4, maplePal);
  canopy.foliagePad(35, 22, 18, 11, 6, maplePal);
  canopy.foliagePad(52, 26, 13, 8, 8, maplePal);
  canopy.commit(OUTLINE);

  // Fallen red leaves on pot surface
  s.px(29, 71, '#EF4444');
  s.px(30, 71, '#F97316');
  s.px(55, 70, '#EF4444');

  return s.canvas;
}

function drawBonsaiAncientPineSprite(): HTMLCanvasElement {
  // 50x54 world -> 100x108 HD (Tùng La Hán đại thụ dáng hoành)
  const s = new FurniturePixelSurface(100, 108);
  s.shadowEllipse(50, 100, 34, 7, 0.25);

  // Low dark mahogany display stand
  const stand = s.layer();
  stand.roundedRect(14, 91, 66, 6, 2, '#5C3419');
  stand.rect(16, 92, 62, 2, '#854D27');
  stand.rect(18, 97, 8, 5, '#45240F');
  stand.rect(68, 97, 8, 5, '#45240F');
  stand.commit(OUTLINE);

  // Wide bronze-brown drum bonsai pot
  const pot = s.layer();
  pot.drawPot(47, 74, 52, 42, 14, 4, {
    deep: '#451A03',
    shade: '#78350F',
    base: '#92400E',
    hi: '#B45309',
    rim: '#D97706',
  });
  pot.ellipse(45, 74, 16, 2.6, '#15803D');
  pot.commit(OUTLINE);

  // Gnarled wind-swept ancient pine trunk with exposed nebari roots
  const wood = s.layer();
  wood.quadCurve(45, 74, 34, 58, 49, 44, (_t, dx) => (dx < 0 ? '#85583B' : '#4E311E'), (t) => 6.4 * (1 - t * 0.42));
  wood.quadCurve(46, 52, 68, 48, 82, 42, () => '#6E462C', (t) => 4.2 * (1 - t * 0.55));
  wood.quadCurve(40, 56, 26, 48, 18, 43, () => '#6E462C', (t) => 3.5 * (1 - t * 0.45));
  wood.quadCurve(49, 44, 44, 32, 47, 23, () => '#85583B', (t) => 3.6 * (1 - t * 0.45));
  wood.commit(OUTLINE);

  // Staggered dense deep-jade pine needle clouds
  const pinePal = {
    dark: '#064E3B',
    shade: '#14532D',
    mid: '#15803D',
    hi: '#22C55E',
    tip: '#86EFAC',
  };
  const pads = s.layer();
  pads.foliagePad(18, 42, 13, 8, 2, pinePal);
  pads.foliagePad(80, 41, 14, 8, 5, pinePal);
  pads.foliagePad(62, 34, 13, 8, 9, pinePal);
  pads.foliagePad(34, 30, 14, 8, 11, pinePal);
  pads.foliagePad(48, 19, 19, 11, 4, pinePal);
  pads.commit(OUTLINE);

  return s.canvas;
}

function drawChairWhiteSprite(): HTMLCanvasElement {
  // 32x34 world -> 64x68 HD (Ghế trắng tựa lưng hiện đại)
  const s = new FurniturePixelSurface(64, 68);
  s.shadowEllipse(32, 61, 18, 5, 0.22);

  // Back legs + vertical slatted white backrest
  const back = s.layer();
  back.drawWhitePanel(15, 6, 5, 53, 1);
  back.drawWhitePanel(44, 6, 5, 53, 1);
  // Top arched crown rail
  back.drawWhitePanel(14, 5, 36, 7, 2);
  // Slats
  back.drawWhitePanel(23, 12, 4, 24, 1);
  back.drawWhitePanel(30, 12, 4, 24, 1);
  back.drawWhitePanel(37, 12, 4, 24, 1);
  back.commit(OUTLINE);

  // Front legs
  const legs = s.layer();
  legs.drawWhitePanel(14, 42, 5, 19, 1);
  legs.drawWhitePanel(45, 42, 5, 19, 1);
  legs.drawWhitePanel(16, 48, 32, 4, 1);
  legs.commit(OUTLINE);

  // Plush warm cream cushion & white seat frame
  const seat = s.layer();
  seat.drawWhitePanel(12, 37, 40, 7, 2);
  seat.roundedRect(14, 33, 36, 6, 2, '#E7E5E4');
  seat.roundedRect(15, 33, 34, 4, 2, '#FAF8F5');
  seat.commit(OUTLINE);

  return s.canvas;
}

function drawWhiteDiningTableSurface(
  widthWorld: number,
  heightWorld: number,
  topH: number,
  isDeep = false
): HTMLCanvasElement {
  const w = widthWorld * 2;
  const h = heightWorld * 2;
  const s = new FurniturePixelSurface(w, h);
  s.shadowEllipse(w / 2, h - 7, w / 2 - 8, isDeep ? 10 : 7, 0.22);

  // 4 slender tapered white legs
  const leg = s.layer();
  const legW = 8;
  const topBot = 10 + topH;
  leg.drawWhitePanel(14, topBot - 2, legW, h - topBot - 8, 1);
  leg.drawWhitePanel(w - 14 - legW, topBot - 2, legW, h - topBot - 8, 1);
  leg.drawWhitePanel(22, topBot + 4, legW - 1, h - topBot - 16, 1);
  leg.drawWhitePanel(w - 22 - (legW - 1), topBot + 4, legW - 1, h - topBot - 16, 1);
  // Subtle recessed apron rail
  leg.drawWhitePanel(18, topBot - 2, w - 36, 9, 1);
  leg.commit(OUTLINE);

  // Crisp beveled tabletop
  const top = s.layer();
  top.drawWhitePanel(6, 8, w - 12, topH, 4);
  // Subtle molded inlay border on large tables
  if (w >= 200) {
    top.rect(16, 14, w - 32, 1, '#E2E8F0');
    top.rect(16, 8 + topH - 7, w - 32, 1, '#E2E8F0');
  }
  top.commit(OUTLINE);

  return s.canvas;
}

function drawTableWhite2x1Sprite(): HTMLCanvasElement {
  // 76x40 world -> 152x80 HD
  return drawWhiteDiningTableSurface(76, 40, 26, false);
}

function drawHelloKittyChairSprite(): HTMLCanvasElement {
  // 34x36 world -> 68x72 HD (Ghế Hello Kitty tựa tai mèo nơ đỏ cực cute)
  const s = new FurniturePixelSurface(68, 72);
  s.shadowEllipse(34, 65, 19, 5.5, 0.22);

  // Backrest frame & Hello Kitty shaped cat-ear backrest!
  const back = s.layer();
  back.roundedRect(17, 36, 5, 24, 1.5, '#F472B6');
  back.roundedRect(46, 36, 5, 24, 1.5, '#F472B6');
  // Cat ears sticking up smoothly from curved Kitty backrest
  back.ellipse(21, 13, 6.2, 8.2, '#FFFFFF');
  back.ellipse(47, 13, 6.2, 8.2, '#FFFFFF');
  back.ellipse(21, 14, 3.1, 4.4, '#FBCFE8');
  // Curved Hello Kitty head cushion backrest
  back.ellipse(34, 24, 20.5, 14.5, '#FCE7F3');
  back.ellipse(34, 23, 19.5, 13.5, '#FFFFFF');
  // Signature red satin bow on right ear!
  back.circle(42, 11, 4.2, '#E11D48');
  back.circle(49, 14, 4.2, '#E11D48');
  back.circle(45.5, 12.5, 2.7, '#FB7185');
  back.px(42, 9.5, '#FDA4AF');
  // Cute Hello Kitty eyes, yellow nose, rosy cheeks & whiskers on chair backrest!
  back.ellipse(26.5, 23, 1.7, 2.5, '#0F172A');
  back.ellipse(41.5, 23, 1.7, 2.5, '#0F172A');
  back.ellipse(34, 26, 2.4, 1.6, '#FACC15');
  back.ellipse(22.5, 27, 2.4, 1.4, '#F9A8D4');
  back.ellipse(45.5, 27, 2.4, 1.4, '#F9A8D4');
  for (const wy of [22.5, 25.5, 28.5]) {
    back.line(15, wy, 19.5, wy + 0.4, '#334155', 0.65);
    back.line(48.5, wy + 0.4, 53, wy, '#334155', 0.65);
  }
  back.commit(OUTLINE);

  // Pastel pink sculpted front legs
  const legs = s.layer();
  legs.roundedRect(14, 45, 6, 20, 2, '#F472B6');
  legs.rect(15, 46, 2, 18, '#FBCFE8');
  legs.roundedRect(48, 45, 6, 20, 2, '#F472B6');
  legs.rect(49, 46, 2, 18, '#FBCFE8');
  legs.roundedRect(17, 52, 34, 4, 1.5, '#F9A8D4');
  // Cute white pearl feet caps
  legs.roundedRect(14, 62, 6, 3, 1, '#FFFFFF');
  legs.roundedRect(48, 62, 6, 3, 1, '#FFFFFF');
  legs.commit(OUTLINE);

  // Plush strawberry-milk seat cushion with white scalloped lace rim
  const seat = s.layer();
  seat.roundedRect(11, 39, 46, 9, 3, '#EC4899');
  seat.roundedRect(12, 37, 44, 8, 3, '#F9A8D4');
  seat.roundedRect(14, 36, 40, 5, 2.5, '#FCE7F3');
  seat.roundedRect(18, 36, 32, 3, 1.5, '#FFF5FA');
  // Tiny scalloped white pearl dots along seat front edge
  for (let px = 16; px <= 50; px += 6) {
    seat.circle(px, 45, 1.8, '#FFFFFF');
  }
  seat.commit(OUTLINE);

  return s.canvas;
}

function drawHelloKittyTableSprite(): HTMLCanvasElement {
  // 76x40 world -> 152x80 HD (Bàn Hello Kitty 2x1 màu hồng pastel & trắng sứ)
  const w = 152;
  const h = 80;
  const s = new FurniturePixelSurface(w, h);
  s.shadowEllipse(w / 2, h - 7, w / 2 - 8, 7, 0.22);

  // 4 slender pastel-pink & white pearl legs + scalloped front apron
  const leg = s.layer();
  const topBot = 36;
  for (const [lx, ly, lh] of [
    [14, topBot - 2, h - topBot - 8],
    [w - 22, topBot - 2, h - topBot - 8],
    [22, topBot + 4, h - topBot - 16],
    [w - 29, topBot + 4, h - topBot - 16],
  ]) {
    leg.roundedRect(lx, ly, 8, lh, 2, '#F472B6');
    leg.rect(lx + 1, ly + 1, 2, lh - 4, '#FBCFE8');
    leg.roundedRect(lx, ly + lh - 4, 8, 4, 1.5, '#FFFFFF');
  }
  // Pastel pink apron skirt & scalloped white lace trim
  leg.roundedRect(18, topBot - 2, w - 36, 12, 2, '#F9A8D4');
  leg.rect(20, topBot + 6, w - 40, 2, '#EC4899');
  for (let px = 24; px <= w - 24; px += 8) {
    leg.circle(px, topBot + 9, 2.2, '#FFFFFF');
  }
  // Center red satin bow emblem on table apron!
  leg.circle(w / 2 - 5, topBot + 4, 3.2, '#E11D48');
  leg.circle(w / 2 + 5, topBot + 4, 3.2, '#E11D48');
  leg.circle(w / 2, topBot + 4, 2.2, '#FB7185');
  leg.px(w / 2 - 5, topBot + 2.5, '#FDA4AF');
  leg.commit(OUTLINE);

  // Crisp glossy porcelain-white & pastel-pink beveled tabletop
  const top = s.layer();
  top.roundedRect(6, 8, w - 12, 28, 5, '#F472B6');
  top.roundedRect(6, 6, w - 12, 25, 5, '#FBCFE8');
  top.roundedRect(8, 7, w - 16, 22, 4, '#FFFFFF');
  top.roundedRect(12, 10, w - 24, 16, 3, '#FFF5FA');
  top.rect(16, 12, w - 32, 2, '#FFFFFF');
  // Subtle pastel pink inlay border & tiny Kitty badge on tabletop edge
  top.rect(14, 24, w - 28, 1.5, '#F9A8D4');
  top.ellipse(w / 2, 18, 7.5, 5.2, '#FFFFFF');
  top.ellipse(w / 2 - 5, 13, 2.2, 2.8, '#FFFFFF');
  top.ellipse(w / 2 + 5, 13, 2.2, 2.8, '#FFFFFF');
  top.circle(w / 2 + 4, 13, 1.8, '#E11D48');
  top.circle(w / 2 - 3, 18, 0.9, '#0F172A');
  top.circle(w / 2 + 3, 18, 0.9, '#0F172A');
  top.ellipse(w / 2, 19.5, 1.2, 0.8, '#FACC15');
  top.commit(OUTLINE);

  return s.canvas;
}

function drawTableWhiteRoundBigSprite(): HTMLCanvasElement {
  // 88x54 world -> 176x108 HD (Bàn tròn trắng lớn chân trụ cổ điển)
  const s = new FurniturePixelSurface(176, 108);
  s.shadowEllipse(88, 97, 62, 10, 0.24);

  // Central sculpted white pedestal & 4 curved feet
  const base = s.layer();
  base.quadCurve(88, 84, 62, 92, 50, 96, () => '#E2E8F0', () => 3.5);
  base.quadCurve(88, 84, 114, 92, 126, 96, () => '#CBD5E1', () => 3.5);
  base.quadCurve(88, 86, 76, 95, 72, 99, () => '#F8FAFC', () => 3.2);
  base.quadCurve(88, 86, 100, 95, 104, 99, () => '#E2E8F0', () => 3.2);
  base.taperedColumn(88, 56, 88, 9, 13, (nx) =>
    nx > 0.35 ? '#CBD5E1' : nx < -0.25 ? '#FFFFFF' : '#F1F5F9'
  );
  base.ellipse(88, 60, 15, 5, '#E2E8F0');
  base.commit(OUTLINE);

  // Grand elliptical round tabletop
  const top = s.layer();
  // Rim thickness edge
  top.ellipse(88, 41, 78, 30, '#CBD5E1');
  top.ellipse(88, 39, 78, 30, '#E2E8F0');
  // Main crisp white tabletop
  top.ellipse(88, 35, 78, 29, '#F8FAFC');
  top.ellipse(84, 31, 68, 23, '#FFFFFF');
  // Delicate subtle circular runner highlight ring
  for (let a = 0; a < 180; a++) {
    const rad = (a * 2 * Math.PI) / 180;
    const rx = 88 + Math.cos(rad) * 58;
    const ry = 35 + Math.sin(rad) * 20;
    top.px(rx, ry, '#E2E8F0');
  }
  top.commit(OUTLINE);

  return s.canvas;
}

function drawTableWhite4x2Sprite(): HTMLCanvasElement {
  // 128x50 world -> 256x100 HD
  return drawWhiteDiningTableSurface(128, 50, 38, true);
}

function drawTableWhite4x3Sprite(): HTMLCanvasElement {
  // 136x64 world -> 272x128 HD
  return drawWhiteDiningTableSurface(136, 64, 58, true);
}

function drawKitchenCounterWoodSprite(): HTMLCanvasElement {
  // 68x40 world -> 136x80 HD (Tủ bếp gỗ ấm mặt đá thạch anh sáng)
  const s = new FurniturePixelSurface(136, 80);
  s.shadowEllipse(68, 74, 62, 6, 0.24);

  // Oak cabinet body
  const body = s.layer();
  body.drawWoodBlock(8, 24, 120, 50, 2);
  // Kickboard recessed base
  body.rect(12, 68, 112, 6, '#5C3419');
  // Two top drawers
  body.roundedRect(14, 28, 51, 13, 1, WOOD_HI);
  body.roundedRect(71, 28, 51, 13, 1, WOOD_HI);
  body.rect(34, 33, 10, 3, '#D97706'); // brass pulls
  body.rect(91, 33, 10, 3, '#D97706');
  // Two lower shaker cabinet doors
  body.roundedRect(14, 44, 51, 22, 1, WOOD_MID);
  body.roundedRect(18, 47, 43, 16, 1, WOOD_BASE);
  body.roundedRect(71, 44, 51, 22, 1, WOOD_MID);
  body.roundedRect(75, 47, 43, 16, 1, WOOD_BASE);
  body.circle(60, 53, 1.8, '#F59E0B');
  body.circle(76, 53, 1.8, '#F59E0B');
  body.commit(OUTLINE);

  // Light quartz/marble countertop
  const top = s.layer();
  top.drawWhitePanel(5, 6, 126, 20, 2);
  // Subtle natural marble veins
  top.line(22, 12, 45, 18, '#E2E8F0', 0.6);
  top.line(82, 10, 106, 16, '#E2E8F0', 0.6);
  top.commit(OUTLINE);

  return s.canvas;
}

function drawKitchenCounterWhiteSprite(): HTMLCanvasElement {
  // 68x40 world -> 136x80 HD (Tủ bếp trắng hiện đại mặt gỗ sồi)
  const s = new FurniturePixelSurface(136, 80);
  s.shadowEllipse(68, 74, 62, 6, 0.24);

  // Crisp white Shaker cabinet body
  const body = s.layer();
  body.drawWhitePanel(8, 24, 120, 50, 2);
  body.rect(12, 68, 112, 6, '#94A3B8');
  // Twin drawers
  body.roundedRect(14, 28, 51, 13, 1, '#FFFFFF');
  body.rect(14, 39, 51, 2, '#CBD5E1');
  body.roundedRect(71, 28, 51, 13, 1, '#FFFFFF');
  body.rect(71, 39, 51, 2, '#CBD5E1');
  body.rect(34, 33, 10, 3, '#475569');
  body.rect(91, 33, 10, 3, '#475569');
  // Twin lower doors
  body.roundedRect(14, 44, 51, 22, 1, '#E2E8F0');
  body.roundedRect(18, 47, 43, 16, 1, '#FFFFFF');
  body.roundedRect(71, 44, 51, 22, 1, '#E2E8F0');
  body.roundedRect(75, 47, 43, 16, 1, '#FFFFFF');
  body.circle(60, 53, 1.8, '#475569');
  body.circle(76, 53, 1.8, '#475569');
  body.commit(OUTLINE);

  // Honey butcher-block oak countertop
  const top = s.layer();
  top.drawWoodBlock(5, 6, 126, 20, 2);
  top.commit(OUTLINE);

  return s.canvas;
}

function drawKitchenPlateCabinetSprite(): HTMLCanvasElement {
  // 50x56 world -> 100x112 HD (Tủ kính đứng đựng chén bát dĩa sứ)
  const s = new FurniturePixelSurface(100, 112);
  s.shadowEllipse(50, 105, 42, 6, 0.24);

  // Outer white/oak china hutch frame
  const cab = s.layer();
  cab.drawWoodBlock(8, 6, 84, 7, 2); // crown top molding
  cab.drawWhitePanel(11, 13, 78, 92, 2);
  cab.rect(15, 99, 70, 6, '#94A3B8'); // toe kick
  // Lower drawers & cupboard
  cab.roundedRect(17, 68, 66, 12, 1, '#FFFFFF');
  cab.rect(17, 78, 66, 2, '#CBD5E1');
  cab.rect(45, 72, 10, 3, '#D97706');
  cab.roundedRect(17, 82, 31, 15, 1, '#E2E8F0');
  cab.roundedRect(20, 84, 25, 11, 1, '#FFFFFF');
  cab.roundedRect(52, 82, 31, 15, 1, '#E2E8F0');
  cab.roundedRect(55, 84, 25, 11, 1, '#FFFFFF');
  cab.commit(OUTLINE);

  // Upper glass display bay showing neatly stacked dishes & bowls
  const glass = s.layer();
  glass.roundedRect(17, 17, 66, 48, 2, '#DBEAFE');
  glass.rect(19, 19, 62, 44, '#EFF6FF');
  // Shelves
  glass.rect(18, 32, 64, 3, WOOD_MID);
  glass.rect(18, 48, 64, 3, WOOD_MID);
  // Top shelf: neat stacks of dinner plates + turquoise bowls
  for (let i = 0; i < 4; i++) {
    glass.ellipse(30, 29 - i * 2, 8, 2, '#FFFFFF');
    glass.ellipse(30, 30 - i * 2, 8, 1.5, '#94A3B8');
  }
  glass.ellipse(53, 29, 8, 3, '#38BDF8');
  glass.ellipse(53, 27, 7, 2, '#BAE6FD');
  glass.ellipse(70, 29, 7, 3, '#FDE047');
  glass.ellipse(70, 27, 6, 2, '#FEF9C3');
  // Middle shelf: upright vertical decorative plates + teacups
  glass.circle(27, 41, 6, '#FFFFFF');
  glass.circle(27, 41, 3.5, '#93C5FD');
  glass.circle(41, 41, 6, '#FFFFFF');
  glass.circle(41, 41, 3.5, '#FDA4AF');
  glass.roundedRect(56, 39, 9, 8, 2, '#86EFAC');
  glass.roundedRect(68, 39, 9, 8, 2, '#FCA5A5');
  // Bottom shelf: bowls & porcelain pitcher
  glass.roundedRect(24, 53, 12, 10, 3, '#FFFFFF');
  glass.roundedRect(43, 55, 14, 8, 2, '#FDE68A');
  glass.roundedRect(64, 52, 11, 11, 2, '#CBD5E1');
  // Glass mullion center bar + diagonal shine streak
  glass.rect(49, 17, 2, 48, '#FFFFFF');
  glass.line(23, 22, 34, 44, 'rgba(255,255,255,0.65)', 1);
  glass.line(55, 22, 66, 44, 'rgba(255,255,255,0.65)', 1);
  glass.commit(OUTLINE);

  return s.canvas;
}

function drawKitchenDishRackSprite(): HTMLCanvasElement {
  // 36x28 world -> 72x56 HD (Kệ úp chén dĩa hiện đại 2 tầng)
  const s = new FurniturePixelSurface(72, 56);
  s.shadowEllipse(36, 51, 31, 4, 0.22);

  // Drain drip tray at base
  const rack = s.layer();
  rack.roundedRect(5, 44, 62, 7, 2, '#475569');
  rack.rect(7, 45, 58, 2, '#94A3B8');
  // Vertical matte black side support frames
  rack.rect(7, 13, 3, 32, '#1E293B');
  rack.rect(50, 13, 3, 32, '#1E293B');
  rack.rect(7, 13, 46, 3, '#334155');
  rack.rect(7, 29, 46, 3, '#334155');

  // Top tier: neat vertical ceramic plates tilted slightly
  for (let i = 0; i < 5; i++) {
    const px = 13 + i * 7;
    rack.ellipse(px, 18, 3.2, 8.5, '#FFFFFF');
    rack.ellipse(px + 1, 18, 1.5, 6.5, '#CBD5E1');
  }
  // Bottom tier: stacked bowls & two mugs
  rack.ellipse(17, 40, 7, 3.5, '#BAE6FD');
  rack.ellipse(17, 37, 6.5, 3, '#FFFFFF');
  rack.roundedRect(28, 35, 9, 8, 2, '#FDE047');
  rack.roundedRect(40, 35, 9, 8, 2, '#FCA5A5');

  // Side cutlery basket with spoons/chopsticks
  rack.roundedRect(55, 29, 10, 15, 2, '#334155');
  rack.rect(57, 18, 2, 12, '#CBD5E1');
  rack.rect(61, 16, 2, 14, WOOD_BASE);
  rack.commit(OUTLINE);

  return s.canvas;
}

function drawKitchenEspressoMachineSprite(): HTMLCanvasElement {
  // 30x34 world -> 60x68 HD (Máy pha cà phê Espresso barista cực chi tiết)
  const s = new FurniturePixelSurface(60, 68);
  s.shadowEllipse(30, 62, 23, 4.5, 0.24);

  // Subtle rising steam wisps above cup
  s.px(25, 45, 'rgba(255,255,255,0.65)');
  s.px(26, 43, 'rgba(255,255,255,0.55)');

  // Layer 1: Cup warmer cups sitting on top deck
  const topCups = s.layer();
  // Stacked white cup + sage cup on top warmer
  topCups.roundedRect(14, 7, 10, 8, 2, '#FFFFFF');
  topCups.rect(15, 8, 3, 6, '#F1F5F9');
  topCups.roundedRect(23, 9, 3, 4, 1, '#CBD5E1');
  topCups.roundedRect(36, 8, 10, 7, 2, '#A7F3D0');
  topCups.rect(37, 9, 3, 5, '#ECFDF5');
  topCups.roundedRect(45, 9, 3, 4, 1, '#6EE7B7');
  topCups.commit(OUTLINE);

  // Layer 2: Main Café Barista machine chassis & brushed steel drip base
  const chassis = s.layer();
  // Rubber feet
  chassis.rect(12, 60, 5, 3, '#1E293B');
  chassis.rect(43, 60, 5, 3, '#1E293B');
  // Main sage-forest curved espresso housing
  chassis.roundedRect(9, 16, 42, 40, 4, '#0F766E');
  // Left highlight & right enamel shading
  chassis.rect(11, 18, 14, 34, '#14B8A6');
  chassis.rect(12, 18, 4, 32, '#2DD4BF');
  chassis.rect(45, 19, 4, 33, '#115E59');
  // Top chrome cup-warmer deck & safety rail
  chassis.roundedRect(9, 13, 42, 5, 2, '#E2E8F0');
  chassis.rect(11, 14, 38, 2, '#FFFFFF');
  chassis.rect(12, 10, 2, 4, '#94A3B8');
  chassis.rect(46, 10, 2, 4, '#94A3B8');
  chassis.rect(12, 10, 36, 1, '#CBD5E1');

  // Brushed stainless steel front fascia panel
  chassis.roundedRect(15, 21, 30, 12, 2, '#E2E8F0');
  chassis.rect(16, 22, 28, 3, '#FFFFFF');
  chassis.rect(16, 31, 28, 2, '#94A3B8');

  // Recessed brew cavity behind cup (dark slate metal backsplash)
  chassis.rect(15, 33, 30, 21, '#334155');
  chassis.rect(17, 34, 26, 19, '#1E293B');
  chassis.rect(18, 35, 6, 17, '#334155'); // metallic reflection stripe

  // Drip tray basin with perforated chrome grille
  chassis.roundedRect(8, 52, 44, 9, 2, '#64748B');
  chassis.rect(10, 52, 40, 3, '#CBD5E1');
  for (let gx = 13; gx <= 45; gx += 4) {
    chassis.rect(gx, 53, 2, 2, '#1E293B');
  }
  chassis.rect(10, 57, 40, 3, '#475569');
  chassis.commit(OUTLINE);

  // Layer 3: Analog pressure gauge, brew switches, steam wand & brass grouphead
  const hardware = s.layer();
  // Analog pressure dial in center
  hardware.circle(30, 26.5, 4.5, '#94A3B8');
  hardware.circle(30, 26.5, 3.5, '#FFFFFF');
  hardware.px(28, 25, '#22C55E');
  hardware.px(29, 24, '#22C55E');
  hardware.px(31, 24, '#EF4444');
  hardware.px(30, 26.5, '#0F172A');
  hardware.px(31, 25.5, '#DC2626'); // gauge needle

  // Left/right toggle switches & indicator LEDs
  hardware.rect(18, 24, 4, 5, '#475569');
  hardware.px(19, 25, '#FFFFFF');
  hardware.px(23, 27, '#EF4444'); // power red glow
  hardware.rect(38, 24, 4, 5, '#475569');
  hardware.px(39, 25, '#FFFFFF');
  hardware.px(36, 27, '#22C55E'); // ready green glow

  // Left chrome steam knob & articulated steam wand
  hardware.circle(13, 27, 2.5, '#1E293B');
  hardware.quadCurve(13, 30, 12, 40, 15, 46, () => '#CBD5E1', () => 1.0);
  hardware.rect(11, 35, 3, 4, '#1E293B'); // heat-proof black grip
  hardware.px(15, 46, '#FFFFFF');

  // Heavy chrome brew grouphead + portafilter + walnut handle
  hardware.rect(24, 33, 12, 4, '#CBD5E1');
  hardware.rect(25, 34, 4, 2, '#FFFFFF');
  hardware.roundedRect(25, 36, 10, 5, 1.5, '#475569');
  hardware.rect(29, 41, 2, 2, '#94A3B8'); // double spout
  // Angled walnut wood portafilter handle extending to right
  hardware.quadCurve(34, 38, 43, 39, 51, 41, (_t, dx) => (dx < 0 ? WOOD_HI : WOOD_MID), () => 1.8);
  hardware.circle(51, 41, 2.0, '#D97706'); // brass cap
  hardware.commit(OUTLINE);

  // Layer 4: Pouring espresso stream, white cappuccino cup + milk frothing pitcher
  const cups = s.layer();
  // Rich espresso stream from spout into mug
  cups.rect(29, 42, 2, 5, '#78350F');
  cups.px(29, 44, '#D97706');

  // White saucer + ceramic cappuccino mug
  cups.ellipse(30, 53, 8, 2.2, '#E2E8F0');
  cups.roundedRect(24, 45, 12, 8, 2, '#FFFFFF');
  cups.rect(25, 46, 4, 6, '#F1F5F9');
  cups.roundedRect(35, 47, 3, 4, 1, '#CBD5E1');
  cups.ellipse(30, 45, 5, 1.8, '#92400E'); // crema top
  cups.px(29, 45, '#FEF3C7'); // latte art dot

  // Mini stainless milk frothing pitcher on right
  cups.taperedColumn(43, 44, 53, 3.8, 4.4, (nx) =>
    nx > 0.3 ? '#94A3B8' : nx < -0.2 ? '#FFFFFF' : '#CBD5E1'
  );
  cups.roundedRect(46, 46, 3, 5, 1, '#94A3B8');
  cups.commit(OUTLINE);

  return s.canvas;
}

function drawKitchenStandMixerSprite(): HTMLCanvasElement {
  // 30x32 world -> 60x64 HD (Máy nhào bột làm bánh phong cách cổ điển cực chi tiết)
  const s = new FurniturePixelSurface(60, 64);
  s.shadowEllipse(30, 57, 23, 4.5, 0.24);

  // Layer 1: Sculpted die-cast stand mixer body (base + curved rear neck + arched motor head)
  const body = s.layer();
  // Rounded heavy pedestal base
  body.roundedRect(10, 48, 40, 10, 4, '#BE123C');
  body.roundedRect(12, 47, 36, 7, 3, '#E11D48');
  body.rect(14, 48, 22, 3, '#FB7185');
  // Curved rear upright column spine
  body.quadCurve(42, 50, 46, 36, 41, 21, (_t, dx) => (dx < 0 ? '#FB7185' : '#BE123C'), () => 6.2);
  // Sculpted bullet-shaped tilt-head motor housing
  body.roundedRect(10, 10, 38, 16, 6, '#E11D48');
  body.roundedRect(12, 11, 33, 9, 4, '#F43F5E');
  body.rect(15, 12, 22, 3, '#FDA4AF'); // glossy enamel top highlight
  // Brushed chrome wrap-around trim band on motor head
  body.rect(11, 18, 36, 3, '#CBD5E1');
  body.rect(13, 18, 18, 2, '#FFFFFF');
  // Chrome front attachment hub badge
  body.circle(12, 18, 3.2, '#E2E8F0');
  body.circle(12, 18, 1.5, '#64748B');
  // Side speed-control lever + indicator plate
  body.rect(31, 17, 10, 4, '#475569');
  body.circle(36, 18, 2.2, '#F8FAFC');
  body.px(35, 17, '#0F172A');
  // Locking tilt latch lever on neck
  body.rect(38, 32, 5, 3, '#CBD5E1');
  body.commit(OUTLINE);

  // Layer 2: Multi-wire stainless balloon whisk + creamy dough batter inside bowl rim
  const whisk = s.layer();
  // Planetary shaft hub descending from underside of mixer head
  whisk.rect(19, 25, 5, 6, '#CBD5E1');
  whisk.px(20, 26, '#FFFFFF');
  // Balloon whisk interlocking wire loops
  whisk.quadCurve(21, 30, 14, 37, 21, 42, () => '#CBD5E1', () => 0.65);
  whisk.quadCurve(21, 30, 28, 37, 21, 42, () => '#94A3B8', () => 0.65);
  whisk.quadCurve(21, 30, 18, 37, 21, 42, () => '#FFFFFF', () => 0.6);
  whisk.line(21, 30, 21, 42, '#E2E8F0', 0.65);
  // Creamy golden batter mound inside mixing bowl
  whisk.ellipse(22, 36, 11, 3.5, '#FEF3C7');
  whisk.ellipse(20, 35, 7, 2, '#FFFBEB');
  whisk.commit(OUTLINE);

  // Layer 3: Deep brushed stainless-steel mixing bowl with curved side handle & rolled rim
  const bowl = s.layer();
  // Ergonomic curved chrome handle on left side of bowl
  bowl.quadCurve(11, 36, 4, 41, 13, 47, () => '#CBD5E1', () => 1.5);
  // Bowl tapered metallic body
  bowl.taperedColumn(22, 34, 51, 13, 9.5, (nx, ny) => {
    if (ny < 0.14) return '#FFFFFF'; // bright rolled rim
    if (nx > 0.45) return '#64748B';
    if (nx > 0.18) return '#94A3B8';
    if (nx < -0.15 && nx > -0.55) return '#FFFFFF'; // vertical mirror specular band
    return '#CBD5E1';
  });
  // Clamping plate foot beneath bowl
  bowl.ellipse(22, 51, 9.5, 2.2, '#94A3B8');
  bowl.commit(OUTLINE);

  return s.canvas;
}

function drawKitchenToasterOvenSprite(): HTMLCanvasElement {
  // 30x26 world -> 60x52 HD (Lò nướng bánh mini mặt bếp)
  const s = new FurniturePixelSurface(60, 52);
  s.shadowEllipse(30, 47, 25, 4, 0.22);

  const ov = s.layer();
  // Retro cream & brushed steel oven chassis
  ov.roundedRect(6, 12, 48, 33, 4, '#FDE68A');
  ov.rect(8, 13, 44, 4, '#FEF9C3');
  ov.rect(10, 45, 7, 3, '#64748B');
  ov.rect(43, 45, 7, 3, '#64748B');

  // Viewing window with warm glowing interior + baking croissants
  ov.roundedRect(10, 18, 28, 22, 2, '#334155');
  ov.roundedRect(12, 20, 24, 18, 1, '#F59E0B');
  ov.rect(12, 20, 24, 7, '#FBBF24');
  // Baked golden bread loaves inside glow
  ov.ellipse(19, 32, 5, 3, '#92400E');
  ov.ellipse(19, 31, 4, 2, '#D97706');
  ov.ellipse(29, 32, 5, 3, '#92400E');
  ov.ellipse(29, 31, 4, 2, '#D97706');
  // Window handle + glass shine
  ov.rect(15, 19, 18, 2, '#E2E8F0');
  ov.line(14, 22, 20, 34, 'rgba(255,255,255,0.45)', 0.7);

  // Right control panel dials
  ov.rect(41, 18, 10, 22, '#E2E8F0');
  ov.circle(46, 23, 2.5, '#475569');
  ov.circle(46, 30, 2.5, '#475569');
  ov.px(46, 36, '#EF4444');
  ov.commit(OUTLINE);

  return s.canvas;
}

function drawFoodCroissantPlateSprite(): HTMLCanvasElement {
  // 24x20 world -> 48x40 HD (Đĩa bánh sừng bò)
  const s = new FurniturePixelSurface(48, 40);
  s.shadowEllipse(24, 33, 18, 4, 0.22);

  const pl = s.layer();
  pl.ellipse(24, 27, 18, 8, '#CBD5E1');
  pl.ellipse(24, 25, 18, 8, '#FFFFFF');
  pl.ellipse(24, 25, 13, 5.5, '#F1F5F9');

  // Two golden layered croissants
  pl.ellipse(19, 22, 8, 4.5, '#D97706');
  pl.ellipse(18, 21, 5.5, 3, '#FBBF24');
  pl.px(16, 20, '#FEF3C7');
  pl.ellipse(29, 25, 8, 4.5, '#B45309');
  pl.ellipse(28, 24, 5.5, 3, '#F59E0B');
  pl.px(27, 23, '#FDE68A');
  pl.commit(OUTLINE);

  return s.canvas;
}

function drawFoodIcedCoffeeSprite(): HTMLCanvasElement {
  // 22x26 world -> 44x52 HD (Ly cà phê sữa đá & bánh quy)
  const s = new FurniturePixelSurface(44, 52);
  s.shadowEllipse(22, 46, 15, 4, 0.22);

  const cf = s.layer();
  // Coaster + two cookies on right
  cf.ellipse(17, 42, 11, 4, WOOD_MID);
  cf.circle(32, 41, 4.5, '#D97706');
  cf.px(31, 40, '#451A03');
  cf.px(33, 42, '#451A03');
  // Tall iced coffee glass
  cf.taperedColumn(17, 17, 42, 7.5, 5.5, (nx, ny) => {
    if (ny > 0.6) return nx < -0.2 ? '#FEF3C7' : '#D6A170'; // condensed milk swirl
    if (ny < 0.25) return '#E0F2FE'; // foam/glass rim
    return nx < -0.25 ? '#92400E' : '#5C2E11';
  });
  // Ice cubes + straw
  cf.rect(13, 19, 4, 4, '#E0F2FE');
  cf.rect(18, 20, 4, 4, '#BAE6FD');
  cf.line(20, 20, 26, 7, '#EF4444', 1.1);
  cf.px(23, 13, '#FFFFFF');
  cf.commit(OUTLINE);

  return s.canvas;
}

function drawFoodBanhMiTraySprite(): HTMLCanvasElement {
  // 28x22 world -> 56x44 HD (Chảo bánh mì ốp la)
  const s = new FurniturePixelSurface(56, 44);
  s.shadowEllipse(28, 36, 22, 5, 0.22);

  const tray = s.layer();
  // Cast-iron skillet pan + handle
  tray.roundedRect(40, 22, 12, 4, 1, '#1E293B');
  tray.ellipse(24, 27, 19, 10, '#1E293B');
  tray.ellipse(24, 25, 16, 8, '#334155');
  // Sunny-side-up fried egg
  tray.ellipse(18, 25, 7, 5, '#FFFFFF');
  tray.circle(18, 24, 2.8, '#FACC15');
  // Crispy golden mini baguette + tomato & cucumber slices
  tray.ellipse(30, 23, 8, 4, '#D97706');
  tray.ellipse(29, 22, 6, 2.5, '#FBBF24');
  tray.circle(25, 29, 2.5, '#EF4444');
  tray.circle(31, 29, 2.5, '#22C55E');
  tray.commit(OUTLINE);

  return s.canvas;
}

function drawFoodPancakeStackSprite(): HTMLCanvasElement {
  // 24x26 world -> 48x52 HD (Đĩa pancake mật ong)
  const s = new FurniturePixelSurface(48, 52);
  s.shadowEllipse(24, 45, 17, 4, 0.22);

  const pk = s.layer();
  pk.ellipse(24, 40, 17, 6.5, '#93C5FD');
  pk.ellipse(24, 38, 17, 6.5, '#FFFFFF');
  // 3 stacked golden pancakes
  for (let i = 0; i < 3; i++) {
    const py = 36 - i * 5;
    pk.ellipse(24, py, 12, 4.5, '#B45309');
    pk.ellipse(24, py - 2, 12, 4.2, '#FBBF24');
  }
  // Dripping honey glaze + melting butter pat + strawberry
  pk.ellipse(24, 24, 8, 3, '#F59E0B');
  pk.rect(20, 25, 3, 6, '#F59E0B');
  pk.rect(27, 25, 2, 4, '#F59E0B');
  pk.rect(21, 19, 6, 4, '#FEF08A');
  pk.circle(28, 20, 2.5, '#EF4444');
  pk.commit(OUTLINE);

  return s.canvas;
}

function drawFoodPhoBowlSprite(): HTMLCanvasElement {
  // 26x24 world -> 52x48 HD (Tô phở bò nóng hổi)
  const s = new FurniturePixelSurface(52, 48);
  s.shadowEllipse(26, 42, 16, 4, 0.22);

  const ph = s.layer();
  // Blue-and-white ceramic bowl
  ph.taperedColumn(26, 23, 41, 17, 10, (nx, ny) => {
    if (ny > 0.72) return '#2563EB';
    if (nx > 0.4) return '#CBD5E1';
    return '#FFFFFF';
  });
  ph.ellipse(26, 23, 17, 6.5, '#FFFFFF');
  // Rich golden broth, noodles, beef slices & scallions
  ph.ellipse(26, 23, 14, 5, '#D97706');
  ph.ellipse(23, 24, 7, 2.5, '#FEF3C7');
  ph.ellipse(30, 22, 5, 2.5, '#991B1B');
  ph.px(21, 22, '#22C55E');
  ph.px(27, 25, '#22C55E');
  ph.px(32, 23, '#4ADE80');
  // Chopsticks resting on bowl rim
  ph.line(18, 17, 45, 22, WOOD_BASE, 0.8);
  ph.line(19, 14, 46, 19, WOOD_HI, 0.8);
  ph.commit(OUTLINE);

  // Delicate rising steam curls
  s.px(21, 12, 'rgba(255,255,255,0.85)');
  s.px(22, 10, 'rgba(255,255,255,0.75)');
  s.px(28, 11, 'rgba(255,255,255,0.85)');
  s.px(27, 8, 'rgba(255,255,255,0.7)');

  return s.canvas;
}

function drawFoodStrawberryCakeSprite(): HTMLCanvasElement {
  // 26x26 world -> 52x52 HD (Bánh kem dâu tây trên chân đế sứ)
  const s = new FurniturePixelSurface(52, 52);
  s.shadowEllipse(26, 46, 15, 4, 0.22);

  const ck = s.layer();
  // Ceramic cake stand
  ck.ellipse(26, 44, 12, 3.5, '#E2E8F0');
  ck.rect(23, 36, 6, 8, '#CBD5E1');
  ck.ellipse(26, 36, 18, 5.5, '#FFFFFF');
  // Two-layer frosted strawberry shortcake
  ck.roundedRect(13, 20, 26, 16, 3, '#FFF1F2');
  ck.rect(13, 27, 26, 3, '#FDA4AF'); // strawberry jam middle layer
  ck.ellipse(26, 20, 13, 4.5, '#FFFFFF');
  // Whipped cream piping + bright red strawberries on top
  for (const sx of [18, 26, 34]) {
    ck.circle(sx, 17, 3.2, '#EF4444');
    ck.px(sx - 1, 16, '#FCA5A5');
  }
  ck.px(26, 13, '#22C55E');
  ck.commit(OUTLINE);

  return s.canvas;
}

function drawFoodSushiBoatSprite(): HTMLCanvasElement {
  // 64x38 world -> 128x76 HD (Thuyền gỗ sushi thập cẩm cỡ 2x1 cực rõ nét)
  const s = new FurniturePixelSurface(128, 76);
  s.shadowEllipse(64, 66, 54, 8, 0.24);

  // Layer 1: Carved Japanese Funamori wooden boat on geta bridge stilts
  const hull = s.layer();
  hull.roundedRect(34, 55, 11, 12, 2, WOOD_DARK);
  hull.roundedRect(83, 55, 11, 12, 2, WOOD_DARK);
  hull.rect(36, 57, 4, 8, WOOD_MID);
  hull.rect(85, 57, 4, 8, WOOD_MID);

  // Swept boat hull & raised bow/stern
  hull.quadCurve(9, 28, 62, 60, 118, 26, () => WOOD_MID, () => 9.0);
  hull.quadCurve(14, 27, 63, 53, 113, 25, () => WOOD_BASE, () => 7.0);
  // Pointed curved prow (left) & raised stern bridge (right)
  hull.roundedRect(5, 20, 11, 11, 3, WOOD_DARK);
  hull.rect(7, 21, 5, 4, WOOD_HI);
  hull.roundedRect(105, 18, 16, 14, 3, WOOD_DARK);
  hull.rect(108, 20, 10, 4, WOOD_HI);

  // Spacious cedar deck with plank seams
  hull.ellipse(64, 35, 47, 14, WOOD_HI);
  for (let px = 26; px <= 100; px += 11) {
    hull.line(px, 24, px, 46, WOOD_MID, 0.7);
  }
  hull.quadCurve(16, 37, 64, 52, 111, 35, () => '#7C4D25', () => 1.4);
  hull.commit(OUTLINE);

  // Layer 2: Bamboo baran leaf beds + lacquer soy sauce saucer
  const leaves = s.layer();
  leaves.ellipse(42, 33, 18, 7, '#15803D');
  leaves.ellipse(40, 32, 14, 5.5, '#22C55E');
  leaves.px(34, 30, '#86EFAC');
  leaves.ellipse(79, 34, 19, 7, '#15803D');
  leaves.ellipse(78, 33, 15, 5.5, '#22C55E');
  // Lacquer soy dish at stern
  leaves.ellipse(106, 31, 8, 4.5, '#1E293B');
  leaves.ellipse(106, 30, 5.4, 2.8, '#451A03');
  leaves.px(104, 29, '#92400E');
  leaves.commit(OUTLINE);

  // Layer 3a: Two Salmon Nigiri (left)
  const nigiriSalmon = s.layer();
  for (const [nx, ny] of [[22, 26], [33, 33]]) {
    nigiriSalmon.roundedRect(nx, ny + 4, 15, 7, 3, '#FFFFFF');
    nigiriSalmon.roundedRect(nx - 1, ny, 17, 7, 3, '#F97316');
    nigiriSalmon.line(nx + 2, ny + 2, nx + 5, ny + 4, '#FED7AA', 0.65);
    nigiriSalmon.line(nx + 8, ny + 1, nx + 11, ny + 4, '#FED7AA', 0.65);
  }
  nigiriSalmon.commit(OUTLINE);

  // Layer 3b: Red Tuna Nigiri & Golden Tamago with black nori strap
  const nigiriMix = s.layer();
  // Tuna nigiri
  nigiriMix.roundedRect(44, 25, 15, 7, 3, '#FFFFFF');
  nigiriMix.roundedRect(43, 21, 17, 7, 3, '#DC2626');
  nigiriMix.rect(46, 22, 7, 2, '#F87171');
  // Tamago omelette nigiri
  nigiriMix.roundedRect(55, 34, 15, 7, 3, '#FFFFFF');
  nigiriMix.roundedRect(54, 30, 17, 7, 3, '#FACC15');
  nigiriMix.rect(56, 31, 6, 2, '#FEF08A');
  nigiriMix.rect(61, 30, 3.5, 11, '#1E293B');
  nigiriMix.commit(OUTLINE);

  // Layer 3c: Four detailed cut Maki / California rolls
  const makis = s.layer();
  const makiList = [
    { x: 70, y: 27, core: '#EF4444' },
    { x: 83, y: 26, core: '#22C55E' },
    { x: 76, y: 37, core: '#F97316' },
    { x: 89, y: 36, core: '#FACC15' },
  ];
  for (const mk of makiList) {
    makis.circle(mk.x, mk.y, 6.0, '#1E293B');
    makis.circle(mk.x, mk.y, 4.2, '#FFFFFF');
    makis.circle(mk.x, mk.y, 2.0, mk.core);
    makis.px(mk.x - 1, mk.y - 1, '#FFFBEB');
  }
  makis.commit(OUTLINE);

  // Layer 4: Pickled pink ginger, green wasabi & bamboo chopsticks
  const sides = s.layer();
  sides.circle(47, 39, 4.0, '#F472B6');
  sides.circle(46, 38, 2.0, '#FCE7F3');
  sides.circle(97, 35, 3.3, '#84CC16');
  sides.px(96, 34, '#BEF264');
  // Bamboo chopsticks along lower deck
  sides.line(24, 48, 86, 44, '#EBC298', 1.1);
  sides.line(26, 52, 88, 48, '#D6A170', 1.1);
  sides.commit(OUTLINE);

  return s.canvas;
}

function drawFoodRoastChickenSprite(): HTMLCanvasElement {
  // 36x26 world -> 72x52 HD (Đĩa gà quay mật ong bàn đại tiệc)
  const s = new FurniturePixelSurface(72, 52);
  s.shadowEllipse(36, 44, 30, 6, 0.24);

  const rc = s.layer();
  // Oval porcelain serving platter
  rc.ellipse(36, 34, 30, 11, '#CBD5E1');
  rc.ellipse(36, 32, 30, 11, '#FFFFFF');
  rc.ellipse(36, 32, 24, 8, '#F8FAFC');
  // Lettuce & herb bed
  rc.ellipse(22, 32, 6, 3, '#22C55E');
  rc.ellipse(50, 32, 6, 3, '#22C55E');
  // Golden-amber roast chicken + crispy drumsticks
  rc.ellipse(36, 27, 14, 8.5, '#B45309');
  rc.ellipse(34, 25, 11, 6, '#D97706');
  rc.ellipse(32, 23, 6, 3, '#FBBF24');
  rc.ellipse(48, 30, 5, 3, '#92400E');
  rc.ellipse(53, 31, 2.5, 2, '#FEF3C7'); // drumstick tip
  rc.ellipse(23, 30, 5, 3, '#92400E');
  // Cherry tomatoes & golden potatoes
  rc.circle(19, 34, 2.4, '#EF4444');
  rc.circle(52, 34, 2.4, '#F59E0B');
  rc.commit(OUTLINE);

  return s.canvas;
}

function drawPaintBucketSprite(itemId: FurnitureItemId): HTMLCanvasElement {
  // 22x24 world -> 44x48 HD
  const s = new FurniturePixelSurface(44, 48);
  s.shadowEllipse(22, 43, 16, 4, 0.22);

  const styleMap: Record<
    string,
    { drip: string; shade: string; badgeBg: string; accent: string }
  > = {
    paint_floor_vn_tile: {
      drip: '#94B8AE',
      shade: '#B7D1C9',
      badgeBg: '#F3EFE4',
      accent: '#C9A875',
    },
    paint_floor_jp_tatami: {
      drip: '#CFD7B9',
      shade: '#B9C3A0',
      badgeBg: '#D8DFC2',
      accent: '#6E7F6B',
    },
    paint_floor_eu_herringbone: {
      drip: '#DFCBB2',
      shade: '#CBB192',
      badgeBg: '#EADBC8',
      accent: '#A98765',
    },
    paint_floor_med_terracotta: {
      drip: '#DEC1A8',
      shade: '#CA9E7C',
      badgeBg: '#EDE2D3',
      accent: '#C78A68',
    },
    paint_floor_nordic_cream: {
      drip: '#EBE6DC',
      shade: '#D8D1C4',
      badgeBg: '#F7F4EE',
      accent: '#B5ADA0',
    },
    paint_wall_daisy: {
      drip: '#FFFDF7',
      shade: '#E8EEE2',
      badgeBg: '#D1FAE5',
      accent: '#FACC15',
    },
    paint_wall_nordic_sage: {
      drip: '#D8E6DA',
      shade: '#BDD2C0',
      badgeBg: '#E4ECE5',
      accent: '#648870',
    },
    paint_wall_jp_shoji: {
      drip: '#F5F0E2',
      shade: '#DFD6C0',
      badgeBg: '#FAF6EB',
      accent: '#B6895B',
    },
    paint_wall_eu_wainscot: {
      drip: '#DCE7F3',
      shade: '#C3D3E5',
      badgeBg: '#EDF3F9',
      accent: '#7D95B3',
    },
    paint_wall_med_lime: {
      drip: '#F6EDE0',
      shade: '#E4D5C0',
      badgeBg: '#FAF4EB',
      accent: '#8EB5C2',
    },
    paint_wall_hellokitty: {
      drip: '#FBCFE8',
      shade: '#F472B6',
      badgeBg: '#FFF1F7',
      accent: '#E11D48',
    },
    paint_floor_hellokitty: {
      drip: '#F9A8D4',
      shade: '#EC4899',
      badgeBg: '#FCE7F3',
      accent: '#E11D48',
    },
  };
  const st = styleMap[itemId] ?? styleMap.paint_floor_vn_tile;

  const bucket = s.layer();
  // Arched metal handle + wood grip
  bucket.quadCurve(8, 16, 22, 1, 36, 16, () => '#64748B', () => 0.9);
  bucket.roundedRect(16, 3, 12, 4, 1, WOOD_BASE);
  // Brushed steel tapered bucket
  bucket.taperedColumn(22, 12, 42, 14, 12, (nx) =>
    nx > 0.4 ? '#94A3B8' : nx < -0.25 ? '#F8FAFC' : '#CBD5E1'
  );
  // Rolled steel rim
  bucket.ellipse(22, 12, 15, 3, '#F8FAFC');
  bucket.ellipse(22, 12, 12, 1.8, st.drip);
  // Paint drips down front
  bucket.rect(10, 14, 20, 4, st.drip);
  bucket.roundedRect(13, 17, 4, 6, 1.5, st.drip);
  bucket.roundedRect(23, 17, 3, 4, 1.5, st.shade);
  // Label preview badge
  bucket.roundedRect(13, 25, 18, 12, 2, st.badgeBg);
  if (itemId === 'paint_wall_daisy') {
    bucket.circle(22, 31, 4, '#FFFFFF');
    bucket.circle(22, 31, 1.8, st.accent);
  } else if (itemId === 'paint_wall_jp_shoji') {
    bucket.rect(21, 25, 2, 12, st.accent);
    bucket.rect(13, 30, 18, 2, st.accent);
  } else if (
    itemId === 'paint_wall_hellokitty' ||
    itemId === 'paint_floor_hellokitty'
  ) {
    // Mini crisp Hello Kitty emblem with red bow on the paint bucket!
    bucket.ellipse(18, 27.5, 1.8, 2.2, '#FFFFFF');
    bucket.ellipse(26, 27.5, 1.8, 2.2, '#FFFFFF');
    bucket.ellipse(22, 31, 5.2, 3.8, '#FFFFFF');
    bucket.circle(25, 27.5, 1.8, st.accent);
    bucket.px(20, 31, '#0F172A');
    bucket.px(24, 31, '#0F172A');
    bucket.px(22, 32, '#FACC15');
  } else {
    bucket.roundedRect(17, 27, 10, 8, 1, st.accent);
    bucket.roundedRect(19, 29, 6, 4, 1, st.badgeBg);
  }
  bucket.commit(OUTLINE);

  return s.canvas;
}

const spriteCache = new Map<FurnitureItemId, HTMLCanvasElement>();
const thumbCache = new Map<FurnitureItemId, string>();

export function getFurnitureSprite(id: FurnitureItemId): HTMLCanvasElement {
  const cached = spriteCache.get(id);
  if (cached) return cached;

  let canvas: HTMLCanvasElement;
  switch (id) {
    case 'clock_wall':
      canvas = drawWallClockSprite();
      break;
    case 'wall_calendar':
      canvas = drawWallCalendarSprite();
      break;
    case 'wall_bunting':
      canvas = drawWallBuntingSprite();
      break;
    case 'wall_corkboard_small':
      canvas = drawWallCorkboardSmallSprite();
      break;
    case 'wall_hanging_planter':
      canvas = drawWallHangingPlanterSprite();
      break;
    case 'wall_macrame_plant':
      canvas = drawWallMacramePlantSprite();
      break;
    case 'wall_plant_shelf':
      canvas = drawWallPlantShelfSprite();
      break;
    case 'wall_corkboard_large':
      canvas = drawWallCorkboardLargeSprite();
      break;
    case 'wall_coat_rack':
      canvas = drawWallCoatRackSprite();
      break;
    case 'wall_book_shelf':
      canvas = drawWallBookShelfSprite();
      break;
    case 'wall_landscape_painting':
      canvas = drawWallLandscapePaintingSprite();
      break;
    case 'wall_fairy_lights':
      canvas = drawWallFairyLightsSprite();
      break;
    case 'wall_utensil_rack':
      canvas = drawWallUtensilRackSprite();
      break;
    case 'wall_cup_shelf':
      canvas = drawWallCupShelfSprite();
      break;
    case 'wooden_chair':
      canvas = drawWoodenChairSprite();
      break;
    case 'wooden_table':
      canvas = drawWoodenTableSprite();
      break;
    case 'wooden_wardrobe':
      canvas = drawWoodenWardrobeSprite();
      break;
    case 'small_bookshelf':
      canvas = drawSmallBookshelfSprite();
      break;
    case 'fruit_plate':
      canvas = drawFruitPlateSprite();
      break;
    case 'small_vase':
      canvas = drawSmallVaseSprite();
      break;
    case 'tea_set':
      canvas = drawTeaSetSprite();
      break;
    case 'flower_pot':
      canvas = drawFlowerPotSprite();
      break;
    case 'decor_set_3x1':
      canvas = drawDecorSet3x1Sprite();
      break;
    case 'floor_file_box':
      canvas = drawFloorFileBoxSprite();
      break;
    case 'floor_welcome_mat':
      canvas = drawFloorWelcomeMatSprite();
      break;
    case 'floor_twin_succulents':
      canvas = drawFloorTwinSucculentsSprite();
      break;
    case 'floor_rug_oval_green':
      canvas = drawFloorRugOvalGreenSprite();
      break;
    case 'floor_snake_plant':
      canvas = drawFloorSnakePlantSprite();
      break;
    case 'floor_leafy_tree_pot':
      canvas = drawFloorLeafyTreePotSprite();
      break;
    case 'floor_rug_rect_green':
      canvas = drawFloorRugRectGreenSprite();
      break;
    case 'floor_digital_nightstand':
      canvas = drawFloorDigitalNightstandSprite();
      break;
    case 'floor_bottle_cabinet':
      canvas = drawFloorBottleCabinetSprite();
      break;
    case 'floor_standing_lamp':
      canvas = drawFloorStandingLampSprite();
      break;
    case 'floor_bonsai_pot':
      canvas = drawFloorBonsaiPotSprite();
      break;
    case 'floor_radio_shelf':
      canvas = drawFloorRadioShelfSprite();
      break;
    case 'floor_retro_tv':
      canvas = drawFloorRetroTvSprite();
      break;
    case 'floor_lamp_credenza':
      canvas = drawFloorLampCredenzaSprite();
      break;
    case 'bonsai_linh_sam':
      canvas = drawBonsaiLinhSamSprite();
      break;
    case 'bonsai_maple':
      canvas = drawBonsaiMapleSprite();
      break;
    case 'bonsai_ancient_pine':
      canvas = drawBonsaiAncientPineSprite();
      break;
    case 'chair_white':
      canvas = drawChairWhiteSprite();
      break;
    case 'table_white_2x1':
      canvas = drawTableWhite2x1Sprite();
      break;
    case 'table_white_round_big':
      canvas = drawTableWhiteRoundBigSprite();
      break;
    case 'table_white_4x2':
      canvas = drawTableWhite4x2Sprite();
      break;
    case 'table_white_4x3':
      canvas = drawTableWhite4x3Sprite();
      break;
    case 'kitchen_counter_wood':
      canvas = drawKitchenCounterWoodSprite();
      break;
    case 'kitchen_counter_white':
      canvas = drawKitchenCounterWhiteSprite();
      break;
    case 'kitchen_plate_cabinet':
      canvas = drawKitchenPlateCabinetSprite();
      break;
    case 'kitchen_dish_rack':
      canvas = drawKitchenDishRackSprite();
      break;
    case 'kitchen_espresso_machine':
      canvas = drawKitchenEspressoMachineSprite();
      break;
    case 'kitchen_stand_mixer':
      canvas = drawKitchenStandMixerSprite();
      break;
    case 'kitchen_toaster_oven':
      canvas = drawKitchenToasterOvenSprite();
      break;
    case 'food_croissant_plate':
      canvas = drawFoodCroissantPlateSprite();
      break;
    case 'food_iced_coffee':
      canvas = drawFoodIcedCoffeeSprite();
      break;
    case 'food_banh_mi_tray':
      canvas = drawFoodBanhMiTraySprite();
      break;
    case 'food_pancake_stack':
      canvas = drawFoodPancakeStackSprite();
      break;
    case 'food_pho_bowl':
      canvas = drawFoodPhoBowlSprite();
      break;
    case 'food_strawberry_cake':
      canvas = drawFoodStrawberryCakeSprite();
      break;
    case 'food_sushi_boat':
      canvas = drawFoodSushiBoatSprite();
      break;
    case 'food_roast_chicken':
      canvas = drawFoodRoastChickenSprite();
      break;
    case 'hellokitty_chair':
      canvas = drawHelloKittyChairSprite();
      break;
    case 'hellokitty_table':
      canvas = drawHelloKittyTableSprite();
      break;
    case 'wall_hellokitty_painting':
      canvas = drawWallHelloKittyPaintingSprite();
      break;
    case 'wall_hellokitty_clock':
      canvas = drawWallHelloKittyClockSprite();
      break;
    default:
      canvas = drawPaintBucketSprite(id);
      break;
  }
  spriteCache.set(id, canvas);
  return canvas;
}

export function renderFurnitureThumbDataUrl(id: FurnitureItemId): string {
  const cached = thumbCache.get(id);
  if (cached) return cached;

  const sprite = getFurnitureSprite(id);
  const maxDim = Math.max(sprite.width, sprite.height);
  const scale = maxDim >= 100 ? 1 : 2;
  const c = document.createElement('canvas');
  c.width = sprite.width * scale;
  c.height = sprite.height * scale;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, 0, 0, c.width, c.height);
  }
  const url = c.toDataURL('image/png');
  thumbCache.set(id, url);
  return url;
}
