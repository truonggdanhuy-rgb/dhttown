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
    seed = 1
  ) {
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
          const dither = ((x * 5 + y * 3 + seed) % 7 === 0) ? 0.14 : 0;
          const leafCluster = Math.sin(x * 0.75 + seed) * Math.cos(y * 0.75 - seed);
          const tone = light + dither + leafCluster * 0.18;

          let col = LEAF_MID;
          if (dy > 0.48 || dist > 0.88 && light < -0.1) col = LEAF_DARK;
          else if (tone < -0.16) col = LEAF_SHADE;
          else if (tone > 0.55) col = LEAF_TIP;
          else if (tone > 0.22) col = LEAF_HI;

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
  // 48x20 world -> 96x40 HD
  const s = new FurniturePixelSurface(96, 40);
  s.rect(5, 11, 86, 6, 'rgba(34,20,10,0.14)');

  // Pennant flags hanging on sagging string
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
    const topY = 12 + Math.round(Math.sin((idx / 4) * Math.PI) * 3);
    for (let dy = 0; dy < 18; dy++) {
      const hw = Math.max(0.5, 6 * (1 - dy / 18));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const col = x < cx - 1 ? f.hi : x > cx + 2 ? f.shade : f.fill;
        fl.px(x, topY + dy, col);
      }
    }
    fl.commit(OUTLINE);
  });

  // Sagging cord & top wooden peg rod
  const bar = s.layer();
  bar.quadCurve(8, 11, 48, 18, 88, 11, () => '#784A26', () => 0.7);
  bar.drawWoodBlock(3, 5, 90, 7, 2);
  bar.circle(9, 8, 1.5, WOOD_DARK);
  bar.circle(87, 8, 1.5, WOOD_DARK);
  bar.commit(OUTLINE);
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

function drawWallFairyLightsSprite(): HTMLCanvasElement {
  // 52x20 world -> 104x40 HD
  const s = new FurniturePixelSurface(104, 40);
  s.rect(4, 10, 96, 6, 'rgba(34,20,10,0.14)');

  const bulbs = [
    { fill: '#F59E0B', hi: '#FEF08A', halo: 'rgba(251, 191, 36, 0.28)' },
    { fill: '#22C55E', hi: '#BBF7D0', halo: 'rgba(74, 222, 128, 0.25)' },
    { fill: '#38BDF8', hi: '#E0F2FE', halo: 'rgba(56, 189, 248, 0.25)' },
    { fill: '#F472B6', hi: '#FCE7F3', halo: 'rgba(244, 114, 182, 0.25)' },
    { fill: '#FACC15', hi: '#FFFBEB', halo: 'rgba(250, 204, 21, 0.28)' },
  ];

  // Soft glow halos behind bulbs
  bulbs.forEach((b, i) => {
    const bx = 17 + i * 17.5;
    for (let y = 16; y < 38; y++) {
      for (let x = Math.round(bx - 9); x <= Math.round(bx + 9); x++) {
        if (Math.hypot(x - bx, y - 26) <= 8) s.px(x, y, b.halo);
      }
    }
  });

  // Wooden top beam + cord
  const bar = s.layer();
  bar.drawWoodBlock(3, 5, 98, 7, 2);
  bar.quadCurve(9, 12, 52, 17, 95, 12, () => '#52341F', () => 0.65);
  bar.commit(OUTLINE);

  bulbs.forEach((b, i) => {
    const bx = 17 + i * 17.5;
    const bl = s.layer();
    bl.rect(bx - 2, 14, 4, 4, '#64748B');
    bl.circle(bx, 24, 5.2, b.fill);
    bl.circle(bx - 1.5, 22.5, 2.4, b.hi);
    bl.px(bx - 2, 22, '#FFFFFF');
    bl.commit(OUTLINE);
  });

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
