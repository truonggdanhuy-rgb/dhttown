import { MANNEQUIN_BASE_CONFIG } from '../data/catalog';
import { AvatarConfig } from '../types/avatar';
import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from './base2Renderer';
import { getFurnitureSprite } from './furnitureRenderer';
import {
  SANRIO_COUNTERS,
  SANRIO_EXIT_DOOR,
  SANRIO_HOUSE_PLANTS,
  SANRIO_INTERIOR_DECOR,
  SANRIO_INTERIOR_H,
  SANRIO_INTERIOR_W,
  SANRIO_KITTY_COUNTER,
  SanrioCounterSpec,
  SanrioDecorSpec,
} from './sanrioStoreWorld';

export const SANRIO_HD = 2;

export interface SanrioInteriorProp {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  canvas: HTMLCanvasElement;
}

export interface BakedSanrioInteriorWorld {
  hdScale: 1 | 2;
  floorAndWalls: HTMLCanvasElement;
  props: SanrioInteriorProp[];
  pendingTasks?: Array<() => SanrioInteriorProp>;
}

// =============================================================================
// FAST 32-BIT 2x HD PIXEL SURFACE & LAYER PAINTER (Uint32Array ImageData)
// =============================================================================

const COLOR_PACK_CACHE = new Map<string, number>();

function packColorABGR(color: string): number {
  const cached = COLOR_PACK_CACHE.get(color);
  if (cached !== undefined) return cached;

  let r = 0;
  let g = 0;
  let b = 0;
  let a = 255;

  if (color.startsWith('#')) {
    const hex = color.slice(1);
    if (hex.length === 6) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else if (hex.length === 8) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
      a = parseInt(hex.slice(6, 8), 16);
    }
  } else if (color.startsWith('rgba(') || color.startsWith('rgb(')) {
    const nums = color
      .slice(color.indexOf('(') + 1, color.lastIndexOf(')'))
      .split(',')
      .map((s) => Number(s.trim()));
    r = Math.max(0, Math.min(255, Math.round(nums[0] || 0)));
    g = Math.max(0, Math.min(255, Math.round(nums[1] || 0)));
    b = Math.max(0, Math.min(255, Math.round(nums[2] || 0)));
    if (nums.length >= 4 && Number.isFinite(nums[3])) {
      a = Math.max(0, Math.min(255, Math.round(nums[3] * 255)));
    }
  }

  const packed = ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
  COLOR_PACK_CACHE.set(color, packed);
  return packed;
}

let sharedSanrioScratchCanvas: HTMLCanvasElement | null = null;

function getSharedSanrioScratchCanvas(w: number, h: number): HTMLCanvasElement {
  if (!sharedSanrioScratchCanvas) {
    sharedSanrioScratchCanvas = document.createElement('canvas');
  }
  if (
    sharedSanrioScratchCanvas.width < w ||
    sharedSanrioScratchCanvas.height < h
  ) {
    sharedSanrioScratchCanvas.width = Math.max(sharedSanrioScratchCanvas.width, w);
    sharedSanrioScratchCanvas.height = Math.max(sharedSanrioScratchCanvas.height, h);
  }
  return sharedSanrioScratchCanvas;
}

function releaseSharedSanrioScratchCanvas(): void {
  if (!sharedSanrioScratchCanvas) return;
  sharedSanrioScratchCanvas.width = 0;
  sharedSanrioScratchCanvas.height = 0;
  sharedSanrioScratchCanvas = null;
}

function maybeDownscaleCanvas(
  src: HTMLCanvasElement,
  hdScale: 1 | 2
): HTMLCanvasElement {
  if (hdScale === 2) return src;
  const dw = Math.max(1, Math.round(src.width * 0.5));
  const dh = Math.max(1, Math.round(src.height * 0.5));
  const out = document.createElement('canvas');
  out.width = dw;
  out.height = dh;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    oCtx.imageSmoothingEnabled = true;
    oCtx.imageSmoothingQuality = 'medium';
    oCtx.drawImage(src, 0, 0, dw, dh);
  }
  src.width = 0;
  src.height = 0;
  return out;
}

class SanrioPixelSurface {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  private imgData: ImageData | null;
  private buf32: Uint32Array | null;
  private dirty = false;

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
    this.imgData = new ImageData(w, h);
    this.buf32 = new Uint32Array(this.imgData.data.buffer);
  }

  flush() {
    if (!this.dirty || !this.imgData || !this.buf32) return;
    const scratch = getSharedSanrioScratchCanvas(this.w, this.h);
    const sCtx = scratch.getContext('2d');
    if (sCtx) {
      sCtx.putImageData(this.imgData, 0, 0);
      this.ctx.drawImage(scratch, 0, 0, this.w, this.h, 0, 0, this.w, this.h);
    }
    this.buf32.fill(0);
    this.dirty = false;
  }

  px(x: number, y: number, color: string) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    this.pxPacked(ix, iy, packColorABGR(color));
  }

  pxPacked(ix: number, iy: number, packed: number) {
    if (!this.buf32) return;
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const idx = iy * this.w + ix;
    const a = (packed >>> 24) & 255;
    if (a === 255) {
      this.buf32[idx] = packed;
    } else if (a > 0) {
      const dst = this.buf32[idx];
      const da = (dst >>> 24) & 255;
      if (da === 0) {
        this.buf32[idx] = packed;
      } else {
        const sr = packed & 255;
        const sg = (packed >>> 8) & 255;
        const sb = (packed >>> 16) & 255;
        const dr = dst & 255;
        const dg = (dst >>> 8) & 255;
        const db = (dst >>> 16) & 255;
        const t = a / 255;
        const inv = 1 - t;
        const or = Math.round(sr * t + dr * inv);
        const og = Math.round(sg * t + dg * inv);
        const ob = Math.round(sb * t + db * inv);
        const oa = Math.min(255, Math.round(a + da * inv));
        this.buf32[idx] = (oa << 24) | (ob << 16) | (og << 8) | or;
      }
    }
    this.dirty = true;
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    if (w <= 0 || h <= 0) return;
    this.flush();
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(w),
      Math.round(h)
    );
  }

  shadowEllipse(cx: number, cy: number, rx: number, ry: number, alpha = 0.2) {
    const minX = Math.max(0, Math.floor(cx - rx));
    const maxX = Math.min(this.w - 1, Math.ceil(cx + rx));
    const minY = Math.max(0, Math.floor(cy - ry));
    const maxY = Math.min(this.h - 1, Math.ceil(cy + ry));
    const aFull = Math.max(0, Math.min(255, Math.round(alpha * 255)));
    const aSoft = Math.max(0, Math.min(255, Math.round(alpha * 0.55 * 255)));
    const fullCol = (aFull << 24) | (74 << 16) | (42 << 8) | 22;
    const softCol = (aSoft << 24) | (74 << 16) | (42 << 8) | 22;
    for (let y = minY; y <= maxY; y++) {
      const ny = (y - cy) / ry;
      const ny2 = ny * ny;
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny2;
        if (d2 <= 1) {
          this.pxPacked(x, y, d2 > 0.72 ? softCol : fullCol);
        }
      }
    }
  }

  layer(): SanrioLayer {
    return new SanrioLayer(this);
  }

  finalize(): HTMLCanvasElement {
    this.flush();
    this.imgData = null;
    this.buf32 = null;
    return this.canvas;
  }
}

class SanrioLayer {
  private parent: SanrioPixelSurface;
  private grid: Int32Array;
  readonly w: number;
  readonly h: number;

  constructor(parent: SanrioPixelSurface) {
    this.parent = parent;
    this.w = parent.w;
    this.h = parent.h;
    this.grid = new Int32Array(this.w * this.h);
  }

  px(x: number, y: number, color: string) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    this.grid[iy * this.w + ix] = packColorABGR(color);
  }

  get(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.grid[y * this.w + x];
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    const packed = packColorABGR(color);
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x) + Math.round(w));
    const y1 = Math.min(this.h, Math.round(y) + Math.round(h));
    for (let py = y0; py < y1; py++) {
      const row = py * this.w;
      for (let px = x0; px < x1; px++) {
        this.grid[row + px] = packed;
      }
    }
  }

  circle(cx: number, cy: number, r: number, color: string) {
    this.ellipse(cx, cy, r, r, color);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: string) {
    if (rx <= 0 || ry <= 0) return;
    const packed = packColorABGR(color);
    const minX = Math.max(0, Math.floor(cx - rx));
    const maxX = Math.min(this.w - 1, Math.ceil(cx + rx));
    const minY = Math.max(0, Math.floor(cy - ry));
    const maxY = Math.min(this.h - 1, Math.ceil(cy + ry));
    for (let y = minY; y <= maxY; y++) {
      const ny = (y - cy) / ry;
      const ny2 = ny * ny;
      const row = y * this.w;
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny2 <= 1.0) {
          this.grid[row + x] = packed;
        }
      }
    }
  }

  shadedEllipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    hi: string,
    base: string,
    shade: string,
    rim?: string
  ) {
    if (rx <= 0 || ry <= 0) return;
    const pHi = packColorABGR(hi);
    const pBase = packColorABGR(base);
    const pShade = packColorABGR(shade);
    const pRim = rim ? packColorABGR(rim) : pShade;
    const minX = Math.max(0, Math.floor(cx - rx));
    const maxX = Math.min(this.w - 1, Math.ceil(cx + rx));
    const minY = Math.max(0, Math.floor(cy - ry));
    const maxY = Math.min(this.h - 1, Math.ceil(cy + ry));
    for (let y = minY; y <= maxY; y++) {
      const ny = (y - cy) / ry;
      const row = y * this.w;
      for (let x = minX; x <= maxX; x++) {
        const nx = (x - cx) / rx;
        const d = Math.hypot(nx, ny);
        if (d <= 1.0) {
          const light = -nx * 0.42 - ny * 0.65;
          let col = pBase;
          if (rim && d > 0.85 && ny > 0.15) col = pRim;
          else if (light < -0.22 || ny > 0.56) col = pShade;
          else if (light > 0.32) col = pHi;
          this.grid[row + x] = col;
        }
      }
    }
  }

  roundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string
  ) {
    const packed = packColorABGR(color);
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const w0 = Math.round(w);
    const h0 = Math.round(h);
    const r2 = r * r + 0.35;
    const pyStart = Math.max(0, y0);
    const pyEnd = Math.min(this.h, y0 + h0);
    const pxStart = Math.max(0, x0);
    const pxEnd = Math.min(this.w, x0 + w0);
    for (let py = pyStart; py < pyEnd; py++) {
      const cy = py < y0 + r ? y0 + r : py > y0 + h0 - 1 - r ? y0 + h0 - 1 - r : py;
      const dy = py - cy;
      const dy2 = dy * dy;
      const row = py * this.w;
      for (let px = pxStart; px < pxEnd; px++) {
        const cx = px < x0 + r ? x0 + r : px > x0 + w0 - 1 - r ? x0 + w0 - 1 - r : px;
        const dx = px - cx;
        if (dx * dx + dy2 <= r2) {
          this.grid[row + px] = packed;
        }
      }
    }
  }

  bevelPanel(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    hi: string,
    base: string,
    shade: string,
    sheenDither = false
  ) {
    this.roundedRect(x, y, w, h, r, base);
    const pHi = packColorABGR(hi);
    const pShade = packColorABGR(shade);
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const w0 = Math.round(w);
    const h0 = Math.round(h);
    const pyStart = Math.max(0, y0);
    const pyEnd = Math.min(this.h, y0 + h0);
    const pxStart = Math.max(0, x0);
    const pxEnd = Math.min(this.w, x0 + w0);
    for (let py = pyStart; py < pyEnd; py++) {
      const dy = py - y0;
      const row = py * this.w;
      for (let px = pxStart; px < pxEnd; px++) {
        if (this.grid[row + px] === 0) continue;
        const dx = px - x0;
        if (dy <= 1 || dx <= 1) {
          this.grid[row + px] = pHi;
        } else if (dy >= h0 - 3 || dx >= w0 - 2) {
          this.grid[row + px] = pShade;
        } else if (sheenDither && (px + py * 2) % 23 === 0) {
          this.grid[row + px] = pHi;
        }
      }
    }
  }

  line(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: string,
    radius = 0.65
  ) {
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
    const approxLen =
      Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy);
    const steps = Math.max(8, Math.ceil(approxLen * 2.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      const r = radiusAt(t);
      const minX = Math.max(0, Math.floor(px - r));
      const maxX = Math.min(this.w - 1, Math.ceil(px + r));
      const minY = Math.max(0, Math.floor(py - r));
      const maxY = Math.min(this.h - 1, Math.ceil(py + r));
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
    const yStart = Math.max(0, Math.round(yTop));
    const yEnd = Math.min(this.h - 1, Math.round(yBot));
    for (let y = yStart; y <= yEnd; y++) {
      const ny = (y - yTop) / span;
      const hw = halfWTop + (halfWBot - halfWTop) * ny;
      const minX = Math.max(0, Math.round(cx - hw));
      const maxX = Math.min(this.w - 1, Math.round(cx + hw));
      for (let x = minX; x <= maxX; x++) {
        const nx = hw > 0 ? (x - cx) / hw : 0;
        this.px(x, y, colorAt(nx, ny, x, y));
      }
    }
  }

  satinBow(
    cx: number,
    cy: number,
    span: number,
    hi: string,
    mid: string,
    shade: string,
    knot = '#FDE047'
  ) {
    this.shadedEllipse(cx - span * 0.56, cy, span * 0.48, span * 0.36, hi, mid, shade);
    this.shadedEllipse(cx + span * 0.56, cy, span * 0.48, span * 0.36, hi, mid, shade);
    this.line(cx - span * 0.25, cy, cx - span * 0.72, cy - span * 0.08, shade, 0.7);
    this.line(cx + span * 0.25, cy, cx + span * 0.72, cy - span * 0.08, shade, 0.7);
    this.line(cx - 2, cy + 2, cx - span * 0.38, cy + span * 0.55, mid, 1.3);
    this.line(cx + 2, cy + 2, cx + span * 0.38, cy + span * 0.55, shade, 1.3);
    this.circle(cx, cy, Math.max(2.3, span * 0.25), knot);
    this.px(cx - 1, cy - 1, '#FFFFFF');
  }

  commit(outlineColor: string | null = '#1E3A5F') {
    const pOutline = outlineColor ? packColorABGR(outlineColor) : 0;
    const w = this.w;
    const h = this.h;
    const g = this.grid;

    if (pOutline !== 0) {
      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) {
          if (g[row + x] !== 0) continue;
          if (
            (x > 0 && g[row + x - 1] !== 0) ||
            (x + 1 < w && g[row + x + 1] !== 0) ||
            (y > 0 && g[row - w + x] !== 0) ||
            (y + 1 < h && g[row + w + x] !== 0)
          ) {
            this.parent.pxPacked(x, y, pOutline);
          }
        }
      }
    }
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const col = g[row + x];
        if (col !== 0) {
          this.parent.pxPacked(x, y, col);
        }
      }
    }
  }
}

// =============================================================================
// 32-BIT 2x HD SANRIO CHARACTER ARTISTS (smooth volume, iris gleam, soft fur)
// =============================================================================

function drawHdCinnamoroll(
  surf: SanrioPixelSurface,
  cx: number,
  bottomY: number,
  s = 1
) {
  surf.shadowEllipse(cx, bottomY - 2 * s, 22 * s, 4.5 * s, 0.18);

  const l = surf.layer();
  l.shadedEllipse(cx - 19 * s, bottomY - 17 * s, 9 * s, 7 * s, '#FFFFFF', '#F8FAFC', '#BAE6FD');
  l.shadedEllipse(cx, bottomY - 16 * s, 14 * s, 14 * s, '#FFFFFF', '#F8FAFC', '#DBEAFE', '#BAE6FD');
  l.shadedEllipse(cx - 11 * s, bottomY - 12 * s, 5 * s, 5 * s, '#FFFFFF', '#F0F9FF', '#BAE6FD');
  l.shadedEllipse(cx + 11 * s, bottomY - 12 * s, 5 * s, 5 * s, '#FFFFFF', '#F0F9FF', '#BAE6FD');

  l.quadCurve(
    cx - 18 * s,
    bottomY - 40 * s,
    cx - 34 * s,
    bottomY - 35 * s,
    cx - 44 * s,
    bottomY - 22 * s,
    (_t, _dx, dy) => (dy > 2 * s ? '#CBE9FF' : dy < -2 * s ? '#FFFFFF' : '#F8FCFF'),
    (t) => (7 + Math.sin(t * Math.PI) * 3.5) * s
  );
  l.quadCurve(
    cx + 18 * s,
    bottomY - 40 * s,
    cx + 34 * s,
    bottomY - 35 * s,
    cx + 44 * s,
    bottomY - 22 * s,
    (_t, _dx, dy) => (dy > 2 * s ? '#CBE9FF' : dy < -2 * s ? '#FFFFFF' : '#F8FCFF'),
    (t) => (7 + Math.sin(t * Math.PI) * 3.5) * s
  );

  l.shadedEllipse(cx, bottomY - 43 * s, 23 * s, 17 * s, '#FFFFFF', '#F8FCFF', '#E0F2FE', '#BAE6FD');

  l.ellipse(cx - 11 * s, bottomY - 42 * s, 3 * s, 4.2 * s, '#0284C7');
  l.ellipse(cx + 11 * s, bottomY - 42 * s, 3 * s, 4.2 * s, '#0284C7');
  l.circle(cx - 11.8 * s, bottomY - 43.4 * s, 1.3 * s, '#FFFFFF');
  l.circle(cx + 10.2 * s, bottomY - 43.4 * s, 1.3 * s, '#FFFFFF');
  l.px(cx - 10 * s, bottomY - 40 * s, '#7DD3FC');
  l.px(cx + 12 * s, bottomY - 40 * s, '#7DD3FC');

  l.ellipse(cx - 16 * s, bottomY - 36 * s, 4.2 * s, 2.5 * s, '#F9A8D4');
  l.ellipse(cx + 16 * s, bottomY - 36 * s, 4.2 * s, 2.5 * s, '#F9A8D4');
  l.quadCurve(cx - 4 * s, bottomY - 37 * s, cx - 2 * s, bottomY - 34 * s, cx, bottomY - 36.5 * s, () => '#0369A1', () => 0.85 * s);
  l.quadCurve(cx, bottomY - 36.5 * s, cx + 2 * s, bottomY - 34 * s, cx + 4 * s, bottomY - 37 * s, () => '#0369A1', () => 0.85 * s);

  l.satinBow(cx, bottomY - 26 * s, 11 * s, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');
  l.commit('#1E3A5F');
}

function drawHdMyMelody(
  surf: SanrioPixelSurface,
  cx: number,
  bottomY: number,
  s = 1
) {
  surf.shadowEllipse(cx, bottomY - 2 * s, 19 * s, 4 * s, 0.18);

  const l = surf.layer();
  l.taperedColumn(cx, bottomY - 30 * s, bottomY - 4 * s, 11 * s, 16 * s, (nx, ny) => {
    if (ny > 0.82) return '#FFFFFF';
    if (nx > 0.35) return '#EC4899';
    if (nx < -0.3) return '#FBCFE8';
    return '#F472B6';
  });
  l.ellipse(cx, bottomY - 21 * s, 8 * s, 7 * s, '#FFFFFF');
  l.satinBow(cx, bottomY - 26 * s, 9 * s, '#BAE6FD', '#38BDF8', '#0284C7', '#FFFFFF');

  l.quadCurve(
    cx - 10 * s,
    bottomY - 56 * s,
    cx - 12 * s,
    bottomY - 71 * s,
    cx - 10 * s,
    bottomY - 82 * s,
    (_t, dx) => (dx > 2 * s ? '#EC4899' : dx < -2 * s ? '#FBCFE8' : '#F472B6'),
    (t) => (6.5 - t * 1.4) * s
  );
  l.quadCurve(
    cx + 10 * s,
    bottomY - 56 * s,
    cx + 12 * s,
    bottomY - 72 * s,
    cx + 23 * s,
    bottomY - 68 * s,
    (_t, _dx, dy) => (dy > 2 * s ? '#EC4899' : dy < -2 * s ? '#FBCFE8' : '#F472B6'),
    (t) => (6.5 - t * 1.2) * s
  );

  l.shadedEllipse(cx, bottomY - 45 * s, 21 * s, 17 * s, '#FBCFE8', '#F472B6', '#DB2777');
  l.shadedEllipse(cx, bottomY - 41 * s, 14.5 * s, 11 * s, '#FFFFFF', '#FFFDFD', '#FCE7F3');

  const fx = cx - 12 * s;
  const fy = bottomY - 58 * s;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    l.circle(fx + Math.cos(a) * 3.8 * s, fy + Math.sin(a) * 3.8 * s, 2.6 * s, '#FFFFFF');
  }
  l.circle(fx, fy, 2.2 * s, '#FACC15');

  l.ellipse(cx - 7.5 * s, bottomY - 42 * s, 2.2 * s, 3.2 * s, '#1E1B18');
  l.ellipse(cx + 7.5 * s, bottomY - 42 * s, 2.2 * s, 3.2 * s, '#1E1B18');
  l.px(cx - 8.2 * s, bottomY - 43.2 * s, '#FFFFFF');
  l.px(cx + 6.8 * s, bottomY - 43.2 * s, '#FFFFFF');
  l.ellipse(cx, bottomY - 38 * s, 2 * s, 1.5 * s, '#FACC15');
  l.ellipse(cx - 10.5 * s, bottomY - 36.5 * s, 3 * s, 2 * s, '#F9A8D4');
  l.ellipse(cx + 10.5 * s, bottomY - 36.5 * s, 3 * s, 2 * s, '#F9A8D4');

  l.commit('#5E243B');
}

function drawHdKuromi(
  surf: SanrioPixelSurface,
  cx: number,
  bottomY: number,
  s = 1
) {
  surf.shadowEllipse(cx, bottomY - 2 * s, 19 * s, 4 * s, 0.2);

  const l = surf.layer();
  l.taperedColumn(cx, bottomY - 30 * s, bottomY - 4 * s, 11 * s, 16 * s, (nx, ny) => {
    if (ny < 0.25) return '#F472B6';
    if (ny > 0.85) return '#E0F2FE';
    if (nx > 0.35) return '#1E1B2E';
    if (nx < -0.3) return '#4C3D63';
    return '#312542';
  });
  l.satinBow(cx, bottomY - 23 * s, 8 * s, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');

  l.quadCurve(
    cx - 10 * s,
    bottomY - 56 * s,
    cx - 16 * s,
    bottomY - 70 * s,
    cx - 21 * s,
    bottomY - 82 * s,
    (_t, dx) => (dx > 1.5 * s ? '#1E1B2E' : '#312542'),
    (t) => (7.2 - t * 4.5) * s
  );
  l.quadCurve(
    cx + 10 * s,
    bottomY - 56 * s,
    cx + 16 * s,
    bottomY - 70 * s,
    cx + 21 * s,
    bottomY - 82 * s,
    (_t, dx) => (dx > 1.5 * s ? '#1E1B2E' : '#312542'),
    (t) => (7.2 - t * 4.5) * s
  );
  l.shadedEllipse(cx - 21.5 * s, bottomY - 83 * s, 4.2 * s, 4.2 * s, '#FBCFE8', '#F472B6', '#DB2777');
  l.shadedEllipse(cx + 21.5 * s, bottomY - 83 * s, 4.2 * s, 4.2 * s, '#FBCFE8', '#F472B6', '#DB2777');

  l.shadedEllipse(cx, bottomY - 45 * s, 21 * s, 17 * s, '#4C3D63', '#312542', '#1E1B2E');
  l.shadedEllipse(cx, bottomY - 40 * s, 15 * s, 10.5 * s, '#FFFFFF', '#FFFDFD', '#F1F5F9');

  l.circle(cx, bottomY - 53 * s, 4.3 * s, '#FB7185');
  l.px(cx - 1.5 * s, bottomY - 53 * s, '#1E1B2E');
  l.px(cx + 1.5 * s, bottomY - 53 * s, '#1E1B2E');

  l.ellipse(cx - 7.5 * s, bottomY - 41 * s, 2.4 * s, 3 * s, '#1E1B2E');
  l.ellipse(cx + 7.5 * s, bottomY - 41 * s, 2.4 * s, 3 * s, '#1E1B2E');
  l.px(cx - 8.2 * s, bottomY - 42 * s, '#FFFFFF');
  l.px(cx + 6.8 * s, bottomY - 42 * s, '#FFFFFF');
  l.line(cx - 10.5 * s, bottomY - 44 * s, cx - 5 * s, bottomY - 42.5 * s, '#1E1B2E', 0.8 * s);
  l.line(cx + 10.5 * s, bottomY - 44 * s, cx + 5 * s, bottomY - 42.5 * s, '#1E1B2E', 0.8 * s);
  l.ellipse(cx - 10.5 * s, bottomY - 36 * s, 2.8 * s, 1.8 * s, '#F9A8D4');
  l.ellipse(cx + 10.5 * s, bottomY - 36 * s, 2.8 * s, 1.8 * s, '#F9A8D4');
  l.line(cx - 2.5 * s, bottomY - 35.5 * s, cx + 2.5 * s, bottomY - 36.2 * s, '#DB2777', 0.7 * s);

  l.commit('#1E1B2E');
}

function drawHdPompompurin(
  surf: SanrioPixelSurface,
  cx: number,
  bottomY: number,
  s = 1
) {
  surf.shadowEllipse(cx, bottomY - 2 * s, 21 * s, 4.5 * s, 0.18);

  const l = surf.layer();
  l.shadedEllipse(cx, bottomY - 17 * s, 17 * s, 15 * s, '#FEF9C3', '#FDE68A', '#F59E0B', '#D97706');
  l.satinBow(cx, bottomY - 27 * s, 10 * s, '#BAE6FD', '#38BDF8', '#0284C7', '#FFFFFF');

  l.quadCurve(
    cx - 17 * s,
    bottomY - 50 * s,
    cx - 24 * s,
    bottomY - 42 * s,
    cx - 23 * s,
    bottomY - 30 * s,
    (_t, dx) => (dx > 1.5 * s ? '#F59E0B' : '#FDE68A'),
    (t) => (5.2 + Math.sin(t * Math.PI) * 1.5) * s
  );
  l.quadCurve(
    cx + 17 * s,
    bottomY - 50 * s,
    cx + 24 * s,
    bottomY - 42 * s,
    cx + 23 * s,
    bottomY - 30 * s,
    (_t, dx) => (dx > 1.5 * s ? '#F59E0B' : '#FDE68A'),
    (t) => (5.2 + Math.sin(t * Math.PI) * 1.5) * s
  );

  l.shadedEllipse(cx, bottomY - 44 * s, 20 * s, 16 * s, '#FEF9C3', '#FDE68A', '#FCD34D', '#F59E0B');
  l.shadedEllipse(cx, bottomY - 60 * s, 13 * s, 5.5 * s, '#92400E', '#78350F', '#451A03');
  l.rect(cx - 1.5 * s, bottomY - 67 * s, 3 * s, 4 * s, '#451A03');

  l.circle(cx - 8.5 * s, bottomY - 45 * s, 2.3 * s, '#451A03');
  l.circle(cx + 8.5 * s, bottomY - 45 * s, 2.3 * s, '#451A03');
  l.px(cx - 9.2 * s, bottomY - 46 * s, '#FFFFFF');
  l.px(cx + 7.8 * s, bottomY - 46 * s, '#FFFFFF');
  l.ellipse(cx, bottomY - 40.5 * s, 2.3 * s, 1.7 * s, '#451A03');
  l.quadCurve(cx - 3.5 * s, bottomY - 38.5 * s, cx, bottomY - 37 * s, cx + 3.5 * s, bottomY - 38.5 * s, () => '#78350F', () => 0.75 * s);
  l.ellipse(cx - 12.5 * s, bottomY - 39 * s, 3.2 * s, 2 * s, '#F9A8D4');
  l.ellipse(cx + 12.5 * s, bottomY - 39 * s, 3.2 * s, 2 * s, '#F9A8D4');

  l.commit('#78350F');
}

function drawHdPochacco(
  surf: SanrioPixelSurface,
  cx: number,
  bottomY: number,
  s = 1
) {
  surf.shadowEllipse(cx, bottomY - 2 * s, 18 * s, 4 * s, 0.18);

  const l = surf.layer();
  l.taperedColumn(cx, bottomY - 28 * s, bottomY - 4 * s, 10 * s, 13 * s, (nx, ny) => {
    if (ny > 0.72) return '#FFFFFF';
    if (nx > 0.35) return '#0284C7';
    if (nx < -0.3) return '#7DD3FC';
    return '#38BDF8';
  });
  l.ellipse(cx, bottomY - 19 * s, 7 * s, 5.5 * s, '#FFFFFF');

  l.quadCurve(cx - 16 * s, bottomY - 48 * s, cx - 23 * s, bottomY - 39 * s, cx - 21 * s, bottomY - 28 * s, (_t, dx) => (dx < -1 * s ? '#334155' : '#0F172A'), (t) => (4.5 + t * 0.8) * s);
  l.quadCurve(cx + 16 * s, bottomY - 48 * s, cx + 23 * s, bottomY - 39 * s, cx + 21 * s, bottomY - 28 * s, (_t, dx) => (dx < -1 * s ? '#334155' : '#0F172A'), (t) => (4.5 + t * 0.8) * s);

  l.shadedEllipse(cx, bottomY - 43 * s, 18 * s, 15.5 * s, '#FFFFFF', '#F8FAFC', '#E2E8F0');
  l.line(cx - 5 * s, bottomY - 57 * s, cx - 7 * s, bottomY - 64 * s, '#1E293B', 1.7 * s);
  l.line(cx, bottomY - 58 * s, cx, bottomY - 66 * s, '#0F172A', 1.8 * s);
  l.line(cx + 5 * s, bottomY - 57 * s, cx + 8 * s, bottomY - 63 * s, '#1E293B', 1.7 * s);

  l.ellipse(cx - 7 * s, bottomY - 44 * s, 2.1 * s, 3 * s, '#0F172A');
  l.ellipse(cx + 7 * s, bottomY - 44 * s, 2.1 * s, 3 * s, '#0F172A');
  l.px(cx - 7.5 * s, bottomY - 45 * s, '#FFFFFF');
  l.px(cx + 6.5 * s, bottomY - 45 * s, '#FFFFFF');
  l.ellipse(cx, bottomY - 39.5 * s, 2.5 * s, 1.8 * s, '#0F172A');
  l.ellipse(cx - 11 * s, bottomY - 39 * s, 3 * s, 1.8 * s, '#F9A8D4');
  l.ellipse(cx + 11 * s, bottomY - 39 * s, 3 * s, 1.8 * s, '#F9A8D4');

  l.commit('#1E3A5F');
}

function drawHdKeroppi(
  surf: SanrioPixelSurface,
  cx: number,
  bottomY: number,
  s = 1
) {
  surf.shadowEllipse(cx, bottomY - 2 * s, 18 * s, 4 * s, 0.18);

  const l = surf.layer();
  l.taperedColumn(cx, bottomY - 26 * s, bottomY - 4 * s, 10 * s, 13 * s, (_nx, ny) =>
    ny < 0.35 ? '#EF4444' : ny > 0.8 ? '#E2E8F0' : '#FFFFFF'
  );
  l.satinBow(cx, bottomY - 23 * s, 8 * s, '#7DD3FC', '#38BDF8', '#0369A1', '#FEF08A');

  l.shadedEllipse(cx, bottomY - 36 * s, 19.5 * s, 13.5 * s, '#BBF7D0', '#86EFAC', '#4ADE80');
  l.shadedEllipse(cx - 9 * s, bottomY - 49 * s, 7.2 * s, 7.2 * s, '#FFFFFF', '#F8FAFC', '#E2E8F0');
  l.shadedEllipse(cx + 9 * s, bottomY - 49 * s, 7.2 * s, 7.2 * s, '#FFFFFF', '#F8FAFC', '#E2E8F0');
  l.circle(cx - 8.5 * s, bottomY - 48.5 * s, 3.1 * s, '#0F172A');
  l.circle(cx + 8.5 * s, bottomY - 48.5 * s, 3.1 * s, '#0F172A');
  l.px(cx - 9.5 * s, bottomY - 49.5 * s, '#FFFFFF');
  l.px(cx + 7.5 * s, bottomY - 49.5 * s, '#FFFFFF');

  l.ellipse(cx - 13 * s, bottomY - 34 * s, 3.8 * s, 2.5 * s, '#FB7185');
  l.ellipse(cx + 13 * s, bottomY - 34 * s, 3.8 * s, 2.5 * s, '#FB7185');
  l.line(cx - 5 * s, bottomY - 32 * s, cx, bottomY - 29 * s, '#14532D', 0.9 * s);
  l.line(cx, bottomY - 29 * s, cx + 5 * s, bottomY - 32 * s, '#14532D', 0.9 * s);

  l.commit('#14532D');
}

function drawHdKitty(
  surf: SanrioPixelSurface,
  cx: number,
  bottomY: number,
  s = 1
) {
  surf.shadowEllipse(cx, bottomY - 2 * s, 19 * s, 4 * s, 0.18);

  const l = surf.layer();
  l.taperedColumn(cx, bottomY - 29 * s, bottomY - 4 * s, 11 * s, 15 * s, (nx, ny) => {
    if (ny < 0.25) return '#FFFFFF';
    if (nx > 0.35) return '#0284C7';
    if (nx < -0.3) return '#7DD3FC';
    return '#38BDF8';
  });
  l.ellipse(cx, bottomY - 17 * s, 9 * s, 6.5 * s, '#FCE7F3');
  l.satinBow(cx, bottomY - 25 * s, 8 * s, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');

  l.shadedEllipse(cx - 12.5 * s, bottomY - 56 * s, 5.5 * s, 7 * s, '#FFFFFF', '#F8FAFC', '#DBEAFE');
  l.shadedEllipse(cx + 12.5 * s, bottomY - 56 * s, 5.5 * s, 7 * s, '#FFFFFF', '#F8FAFC', '#DBEAFE');
  l.ellipse(cx - 12.5 * s, bottomY - 55 * s, 2.6 * s, 3.6 * s, '#FBCFE8');

  l.shadedEllipse(cx, bottomY - 43 * s, 20.5 * s, 15 * s, '#FFFFFF', '#F8FAFC', '#E0F2FE', '#BAE6FD');
  l.satinBow(cx + 12 * s, bottomY - 54 * s, 10 * s, '#FB7185', '#E11D48', '#881337', '#F43F5E');

  l.ellipse(cx - 8.5 * s, bottomY - 42 * s, 2.1 * s, 3.2 * s, '#0F172A');
  l.ellipse(cx + 8.5 * s, bottomY - 42 * s, 2.1 * s, 3.2 * s, '#0F172A');
  l.px(cx - 9.2 * s, bottomY - 43.2 * s, '#FFFFFF');
  l.px(cx + 7.8 * s, bottomY - 43.2 * s, '#FFFFFF');
  l.ellipse(cx, bottomY - 38 * s, 2.5 * s, 1.8 * s, '#FACC15');
  l.ellipse(cx - 12.5 * s, bottomY - 37 * s, 3 * s, 1.8 * s, '#F9A8D4');
  l.ellipse(cx + 12.5 * s, bottomY - 37 * s, 3 * s, 1.8 * s, '#F9A8D4');

  for (const dy of [-43, -39.5, -36]) {
    l.line(cx - 17 * s, bottomY + dy * s, cx - 23 * s, bottomY + (dy - 0.8) * s, '#1E3A5F', 0.75 * s);
    l.line(cx + 17 * s, bottomY + dy * s, cx + 23 * s, bottomY + (dy - 0.8) * s, '#1E3A5F', 0.75 * s);
  }

  l.commit('#1E3A5F');
}

// =============================================================================
// FAST NATIVE 2D HELPERS FOR FLOOR & WALLS (zero 3680x2480 SanrioLayer stalls)
// =============================================================================

function drawFastBevelBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  hi: string,
  base: string,
  shade: string,
  outline: string | null = '#1E3A5F'
) {
  ctx.save();
  if (outline) {
    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.roundRect(x - 2, y - 2, w + 4, h + 4, r + 2);
    ctx.fill();
  }
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();

  ctx.fillStyle = hi;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(2, w - 2), Math.max(2, h - 2), r);
  ctx.fill();

  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, Math.max(1, w - 4), Math.max(1, h - 4), Math.max(1, r - 1));
  ctx.fill();
  ctx.restore();
}

function drawFastSatinBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  span: number,
  hi: string,
  mid: string,
  shade: string,
  knot = '#FDE047'
) {
  const surf = new SanrioPixelSurface(Math.ceil(span * 3), Math.ceil(span * 2.4));
  const l = surf.layer();
  l.satinBow(surf.w / 2, surf.h / 2 - 2, span, hi, mid, shade, knot);
  l.commit('#1E3A5F');
  ctx.drawImage(surf.finalize(), Math.round(cx - surf.w / 2), Math.round(cy - surf.h / 2 + 2));
}

function buildWindowSprite(): HTMLCanvasElement {
  const surf = new SanrioPixelSurface(160, 176);
  const win = surf.layer();
  win.bevelPanel(2, 2, 156, 172, 10, '#FEF08A', '#D9A441', '#92400E', false);
  for (let gy = 10; gy < 166; gy++) {
    const t = (gy - 10) / 156;
    win.rect(10, gy, 140, 1, t < 0.45 ? '#7DD3FC' : t < 0.78 ? '#BAE6FD' : '#E0F2FE');
  }
  win.shadedEllipse(50, 36, 24, 11, '#FFFFFF', '#F8FAFC', '#E0F2FE');
  win.shadedEllipse(68, 32, 16, 10, '#FFFFFF', '#F8FAFC', '#E0F2FE');
  win.shadedEllipse(108, 64, 22, 10, '#FFFFFF', '#F8FAFC', '#E0F2FE');
  win.shadedEllipse(38, 128, 28, 18, '#FCE7F3', '#F9A8D4', '#F472B6');
  win.shadedEllipse(116, 136, 30, 16, '#FFF1F2', '#FBCFE8', '#F472B6');
  win.bevelPanel(10, 10, 24, 156, 3, '#7DD3FC', '#38BDF8', '#0284C7', false);
  win.bevelPanel(126, 10, 24, 156, 3, '#7DD3FC', '#38BDF8', '#0284C7', false);
  win.rect(10, 10, 9, 156, '#F472B6');
  win.rect(141, 10, 9, 156, '#F472B6');
  win.rect(78, 6, 4, 164, '#F59E0B');
  win.rect(10, 86, 140, 4, '#F59E0B');
  win.commit('#1E3A5F');
  return surf.finalize();
}

// =============================================================================
// 2x HD MARBLE FLOOR, WALLS, WINDOWS, PORTRAITS, RUGS & HANGING HOUSE PLANTS
// =============================================================================

function drawFloorAndWalls(hdScale: 1 | 2 = SANRIO_HD): HTMLCanvasElement {
  const w = SANRIO_INTERIOR_W * SANRIO_HD; // 3680 design space
  const h = SANRIO_INTERIOR_H * SANRIO_HD; // 2480 design space
  const canvas = document.createElement('canvas');
  canvas.width = SANRIO_INTERIOR_W * hdScale;
  canvas.height = SANRIO_INTERIOR_H * hdScale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D context unavailable');
  if (hdScale === 1) {
    ctx.scale(0.5, 0.5);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';
  } else {
    ctx.imageSmoothingEnabled = false;
  }

  // 1. Deep sapphire-slate outer border frame
  ctx.fillStyle = '#1E3A5F';
  ctx.fillRect(0, 0, w, h);

  // Crown ceiling cornice in powder-blue + champagne gold trim (2x HD)
  drawFastBevelBox(ctx, 28, 20, w - 56, 36, 4, '#FFFFFF', '#BAE6FD', '#7DD3FC');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(32, 48, w - 64, 6);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(32, 48, w - 64, 2);

  // 2. Upper Wall (y = 56..264 in 2x): Light Sky-Blue Dominant + White & Pastel Pink Stripes
  ctx.fillStyle = '#DFF2FE';
  ctx.fillRect(44, 56, w - 88, 208);
  for (let sx = 48, idx = 0; sx < w - 60; sx += 56, idx++) {
    ctx.fillStyle =
      idx % 5 === 2 ? '#FCE7F3' : idx % 3 === 0 ? '#F8FCFF' : '#C9E9FF';
    ctx.fillRect(sx, 56, 26, 208);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(sx, 56, 3, 208);
  }

  // Luxury Lower Wainscoting Wall Paneling (y = 264..360 in 2x)
  drawFastBevelBox(ctx, 44, 264, w - 88, 96, 2, '#E0F2FE', '#BAE6FD', '#7DD3FC');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(48, 266, w - 96, 6);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(48, 266, w - 96, 2);
  for (let px = 72, idx = 0; px < w - 116; px += 92, idx++) {
    const isPink = idx % 4 === 1;
    drawFastBevelBox(
      ctx,
      px,
      284,
      68,
      64,
      4,
      '#FFFFFF',
      isPink ? '#FFF5F9' : '#F8FCFF',
      isPink ? '#F9A8D4' : '#7DD3FC'
    );
    ctx.fillStyle = isPink ? '#FCE7F3' : '#E0F2FE';
    ctx.beginPath();
    ctx.roundRect(px + 8, 292, 52, 48, 3);
    ctx.fill();
  }

  // 4 Tall Arched Boutique Windows (single cached 160x176 32-bit HD sprite stamped 4 times!)
  const winSprite = buildWindowSprite();
  for (const wx1x of [486, 706, 1062, 1282]) {
    ctx.drawImage(winSprite, wx1x * 2 - 2, 70);
  }

  // Center Grand Sanrio Medallion Plaque
  drawFastBevelBox(ctx, 1656, 76, 368, 108, 10, '#FFFFFF', '#F8FAFC', '#CBD5E1');
  drawFastBevelBox(ctx, 1666, 86, 348, 88, 8, '#FFFFFF', '#E0F2FE', '#BAE6FD');
  drawFastSatinBow(ctx, 1840, 76, 22, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');
  ctx.fillStyle = '#0369A1';
  ctx.font = 'bold 28px "Nunito", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SANRIO', 1840, 114);
  ctx.fillStyle = '#DB2777';
  ctx.font = 'bold 17px "Nunito", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TOWN STORE', 1840, 148);

  // 6 Ornate Framed 32-bit HD Sanrio Character Portraits (enlarged 136x176 local surfaces!)
  const portraitSpecs = [
    { x: 150, bg: '#E0F2FE', bg2: '#BAE6FD', draw: (s: SanrioPixelSurface) => drawHdCinnamoroll(s, 68, 158, 1.1) },
    { x: 318, bg: '#FCE7F3', bg2: '#FBCFE8', draw: (s: SanrioPixelSurface) => drawHdMyMelody(s, 68, 162, 1.1) },
    { x: 618, bg: '#F0F9FF', bg2: '#DBEAFE', draw: (s: SanrioPixelSurface) => drawHdKitty(s, 68, 160, 1.16) },
    { x: 1188, bg: '#F3E8FF', bg2: '#E9D5FF', draw: (s: SanrioPixelSurface) => drawHdKuromi(s, 68, 162, 1.1) },
    { x: 1458, bg: '#FEF9C3', bg2: '#FDE68A', draw: (s: SanrioPixelSurface) => drawHdPompompurin(s, 68, 160, 1.12) },
    { x: 1626, bg: '#DCFCE7', bg2: '#BBF7D0', draw: (s: SanrioPixelSurface) => drawHdKeroppi(s, 68, 160, 1.16) },
  ];
  for (const p of portraitSpecs) {
    const pSurf = new SanrioPixelSurface(136, 176);
    const fr = pSurf.layer();
    fr.bevelPanel(2, 2, 132, 172, 6, '#FEF08A', '#D9A441', '#92400E', false);
    fr.bevelPanel(10, 10, 116, 156, 4, p.bg, p.bg, p.bg2, false);
    fr.commit('#1E3A5F');
    p.draw(pSurf);
    ctx.drawImage(pSurf.finalize(), p.x * 2 - 6, 78);
  }

  // Display actual sellable Hello Kitty Clock & Hello Kitty Painting on boutique walls
  const hkPaintingSpr = getFurnitureSprite('wall_hellokitty_painting');
  const hkClockSpr = getFurnitureSprite('wall_hellokitty_clock');
  for (const px1x of [52, 390, 1380, 1724]) {
    ctx.drawImage(hkPaintingSpr, px1x * 2, 118);
  }
  for (const cx1x of [792, 1020]) {
    ctx.drawImage(hkClockSpr, cx1x * 2, 118);
  }

  // Reuse lush 2x HD House Wall Hanging Planters & Fairy Lights along wall columns!
  const hangingCrate = getFurnitureSprite('wall_hanging_planter');
  const macramePlant = getFurnitureSprite('wall_macrame_plant');
  const fairyLights = getFurnitureSprite('wall_fairy_lights');
  for (const fx of [96, 520, 1280, 1680]) {
    ctx.drawImage(fairyLights, fx * 2, 54);
  }
  for (const hx of [244, 594, 1144, 1546]) {
    ctx.drawImage(hangingCrate, hx * 2 - 28, 198);
  }
  for (const mx of [414, 1388, 1742]) {
    ctx.drawImage(macramePlant, mx * 2 - 24, 176);
  }

  // Draped ceiling garland fairy lights (2x HD warm pearl/pink/ice-blue bulbs)
  for (let lx = 68; lx < w - 68; lx += 48) {
    const dip = Math.round(Math.sin((lx / w) * Math.PI * 10) * 10);
    ctx.fillStyle = '#D9A441';
    ctx.fillRect(lx - 4, 56 + dip, 8, 4);
    ctx.fillStyle =
      lx % 144 === 68 ? '#FFFFFF' : lx % 96 === 20 ? '#F9A8D4' : '#7DD3FC';
    ctx.fillRect(lx - 3, 60 + dip, 6, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(lx - 1, 62 + dip, 2, 2);
  }

  // 3. 32-BIT HD VEINED MARBLE FLOOR (single repeating pattern -> 20x faster!)
  const fx1 = 44;
  const fy1 = 360;
  const fx2 = w - 44;
  const fy2 = 2408;
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(fx1, fy1, fx2 - fx1, fy2 - fy1);

  const tileSize = 64; // 32 world px * 2
  const patTileCols = 6;
  const patCanvas = document.createElement('canvas');
  patCanvas.width = tileSize * patTileCols;
  patCanvas.height = tileSize * patTileCols;
  const pCtx = patCanvas.getContext('2d');
  if (pCtx) {
    pCtx.fillStyle = '#E0F2FE';
    pCtx.fillRect(0, 0, patCanvas.width, patCanvas.height);
    for (let r = 0; r < patTileCols; r++) {
      const py = r * tileSize;
      for (let col = 0; col < patTileCols; col++) {
        const px = col * tileSize;
        const tw = tileSize - 2;
        const th = tileSize - 2;
        const pat = (r * 3 + col * 5) % 12;
        const checker = (r + col) % 2;

        let tileCol: string;
        let veinCol: string;
        if (pat === 2 || pat === 9) {
          tileCol = '#FCEAF3';
          veinCol = '#F9A8D4';
        } else if (pat === 5 || pat === 11) {
          tileCol = '#FFFFFF';
          veinCol = '#DBEAFE';
        } else if (checker === 0) {
          tileCol = '#D9F0FF';
          veinCol = '#BAE6FD';
        } else {
          tileCol = '#C8E8FF';
          veinCol = '#93C5FD';
        }

        pCtx.fillStyle = tileCol;
        pCtx.fillRect(px, py, tw, th);

        pCtx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        pCtx.fillRect(px, py, tw, 2);
        pCtx.fillRect(px, py, 2, th);
        pCtx.fillStyle = 'rgba(148, 163, 184, 0.25)';
        pCtx.fillRect(px, py + th - 2, tw, 2);
        pCtx.fillRect(px + tw - 2, py, 2, th);

        if ((r + col * 2) % 3 === 0) {
          pCtx.fillStyle = veinCol;
          const vx = px + 12 + ((r * 7) % 16);
          const vy = py + 18 + ((col * 11) % 18);
          pCtx.fillRect(vx, vy, 14, 2);
          pCtx.fillRect(vx + 12, vy + 2, 10, 2);
          pCtx.fillRect(vx + 20, vy + 4, 6, 2);
        }

        if ((r + col) % 2 === 0) {
          pCtx.fillStyle = (r + col) % 4 === 0 ? '#38BDF8' : '#F472B6';
          pCtx.fillRect(px + tw - 3, py + th - 3, 8, 8);
          pCtx.fillStyle = '#FFFFFF';
          pCtx.fillRect(px + tw - 1, py + th - 1, 4, 4);
        }
      }
    }
    const marblePattern = ctx.createPattern(patCanvas, 'repeat');
    if (marblePattern) {
      ctx.save();
      ctx.translate(fx1, fy1);
      ctx.fillStyle = marblePattern;
      ctx.fillRect(0, 0, fx2 - fx1, fy2 - fy1);
      ctx.restore();
    }
    patCanvas.width = 0;
    patCanvas.height = 0;
  }

  // Soft ambient wall shadow along top wainscoting for 3D depth
  ctx.fillStyle = 'rgba(30, 58, 95, 0.14)';
  ctx.fillRect(fx1, fy1, fx2 - fx1, 8);
  ctx.fillStyle = 'rgba(30, 58, 95, 0.06)';
  ctx.fillRect(fx1, fy1 + 8, fx2 - fx1, 10);

  // Champagne gold & porcelain perimeter border inlay
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(fx1 + 16, fy1 + 12, fx2 - fx1 - 32, 8);
  ctx.fillRect(fx1 + 16, fy2 - 20, fx2 - fx1 - 32, 8);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(fx1 + 24, fy1 + 20, fx2 - fx1 - 48, 4);
  ctx.fillRect(fx1 + 24, fy2 - 24, fx2 - fx1 - 48, 4);
  ctx.fillRect(fx1 + 24, fy1 + 20, 4, fy2 - fy1 - 44);
  ctx.fillRect(fx2 - 28, fy1 + 20, 4, fy2 - fy1 - 44);

  // 4. PLUSH 32-BIT WOVEN CARPETS & WING RUNNERS (fast Canvas2D roundRect!)
  const drawWovenCarpet = (
    rx: number,
    ry: number,
    rw: number,
    rh: number,
    outerBorder: string,
    outerFill: string,
    midBorder: string,
    innerFill: string
  ) => {
    drawFastBevelBox(ctx, rx, ry, rw, rh, 14, '#FFFFFF', outerFill, outerBorder);
    drawFastBevelBox(ctx, rx + 20, ry + 20, rw - 40, rh - 40, 10, '#FFFFFF', innerFill, midBorder);
    ctx.fillStyle = '#FFFFFF';
    for (let sx = rx + 26; sx < rx + rw - 26; sx += 16) {
      ctx.fillRect(sx, ry + 8, 6, 4);
      ctx.fillRect(sx, ry + rh - 12, 6, 4);
    }
  };

  drawWovenCarpet(1476, 1040, 728, 520, '#0284C7', '#BAE6FD', '#F472B6', '#F8FCFF');
  ctx.fillStyle = '#FCE7F3';
  ctx.beginPath();
  ctx.roundRect(1536, 1096, 608, 408, 18);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.roundRect(1564, 1124, 552, 352, 14);
  ctx.fill();

  drawFastBevelBox(ctx, 1748, 1560, 184, 824, 6, '#E0F2FE', '#BAE6FD', '#0369A1');
  ctx.fillStyle = '#FCE7F3';
  ctx.fillRect(1768, 1564, 144, 816);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(1788, 1564, 104, 816);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(1804, 1564, 72, 816);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(1762, 1564, 4, 816);
  ctx.fillRect(1914, 1564, 4, 816);

  drawFastBevelBox(ctx, 1748, 628, 184, 412, 6, '#E0F2FE', '#BAE6FD', '#0369A1');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(1772, 632, 136, 404);
  ctx.fillStyle = '#FCE7F3';
  ctx.fillRect(1796, 632, 88, 404);

  drawWovenCarpet(136, 908, 896, 304, '#0284C7', '#BAE6FD', '#7DD3FC', '#E0F2FE');
  ctx.fillStyle = '#FCE7F3';
  ctx.beginPath();
  ctx.roundRect(200, 960, 768, 200, 12);
  ctx.fill();
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.roundRect(224, 984, 720, 152, 10);
  ctx.fill();

  drawWovenCarpet(2508, 908, 1028, 324, '#DB2777', '#FBCFE8', '#60A5FA', '#E0F2FE');
  ctx.fillStyle = '#FFF1F6';
  ctx.beginPath();
  ctx.roundRect(2568, 964, 908, 212, 12);
  ctx.fill();

  drawWovenCarpet(2488, 1912, 888, 320, '#0369A1', '#BAE6FD', '#F472B6', '#DCFCE7');
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.roundRect(2556, 1972, 752, 200, 12);
  ctx.fill();

  drawWovenCarpet(216, 1880, 1220, 392, '#0284C7', '#BAE6FD', '#7DD3FC', '#FCE7F3');
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.roundRect(276, 1940, 1100, 272, 12);
  ctx.fill();

  // 5. Side Wall Borders & Double Glass Exit Doors ("Lối ra")
  drawFastBevelBox(ctx, 20, 56, 28, h - 96, 2, '#FFFFFF', '#BAE6FD', '#7DD3FC');
  drawFastBevelBox(ctx, w - 48, 56, 28, h - 96, 2, '#FFFFFF', '#BAE6FD', '#7DD3FC');
  drawFastBevelBox(ctx, 20, h - 76, 1708, 56, 2, '#FFFFFF', '#BAE6FD', '#7DD3FC');
  drawFastBevelBox(ctx, 1952, h - 76, w - 1972, 56, 2, '#FFFFFF', '#BAE6FD', '#7DD3FC');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(28, h - 74, 1696, 4);
  ctx.fillRect(1956, h - 74, w - 1984, 4);

  const dx = SANRIO_EXIT_DOOR.cx * 2 - 112;
  const dy = h - 80;
  drawFastBevelBox(ctx, dx, dy, 224, 68, 4, '#FEF08A', '#D9A441', '#92400E');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(dx + 8, dy + 8, 100, 52);
  ctx.fillRect(dx + 116, dy + 8, 100, 52);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(dx + 20, dy + 12, 20, 40);
  ctx.fillRect(dx + 128, dy + 12, 20, 40);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(dx + 100, dy + 24, 6, 20);
  ctx.fillRect(dx + 118, dy + 24, 6, 20);

  drawFastBevelBox(ctx, 1752, 2336, 176, 48, 6, '#7DD3FC', '#38BDF8', '#0284C7');
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(1760, 2344, 160, 32, 4);
  ctx.fill();

  ctx.fillStyle = '#0369A1';
  ctx.font = 'bold 20px "Nunito", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Lối ra', 1840, 2360);

  return canvas;
}

// =============================================================================
// 4 OFFICIAL SHOP COUNTERS (2x HD 32-BIT, ENLARGED SANRIO CHARACTERS)
// =============================================================================

function buildCounterSprite(spec: SanrioCounterSpec): HTMLCanvasElement {
  const w = spec.w * SANRIO_HD;
  const h = spec.h * SANRIO_HD;
  const topPad = 32; // extra headroom above counter top for enlarged mascots
  const surf = new SanrioPixelSurface(w, h);
  surf.shadowEllipse(w / 2, h - 10, w / 2 - 10, 9, 0.22);

  const l = surf.layer();
  if (spec.id === 'furniture') {
    // Sky-blue & porcelain tufted furniture boutique counter
    l.bevelPanel(8, 84 + topPad, w - 16, h - 96 - topPad, 6, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
    l.bevelPanel(20, 104 + topPad, w - 40, h - 124 - topPad, 5, '#E0F2FE', '#BAE6FD', '#7DD3FC', false);
    for (let px = 36; px < w - 60; px += 68) {
      l.bevelPanel(px, 116 + topPad, 48, 60, 6, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
      l.circle(px + 24, 146 + topPad, 5, '#F9A8D4');
    }
    l.bevelPanel(0, 72 + topPad, w, 24, 5, '#FFFFFF', '#F0F9FF', '#BAE6FD', false);
    l.rect(4, 90 + topPad, w - 8, 4, '#F59E0B');
    l.satinBow(w / 2, 98 + topPad, 16, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');

    // Countertop mini lamp, sofa model, bonsai & teacup
    l.bevelPanel(36, 54 + topPad, 24, 20, 3, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
    l.bevelPanel(24, 26 + topPad, 48, 30, 8, '#FFFFFF', '#F8FAFC', '#BAE6FD', false);
    l.rect(34, 34 + topPad, 28, 12, '#FEF08A');
    l.bevelPanel(108, 38 + topPad, 76, 36, 8, '#FBCFE8', '#F9A8D4', '#EC4899', false);
    l.roundedRect(120, 48 + topPad, 22, 16, 4, '#FFFFFF');
    l.roundedRect(150, 48 + topPad, 22, 16, 4, '#FFFFFF');
    l.bevelPanel(w - 86, 48 + topPad, 36, 26, 4, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
    l.shadedEllipse(w - 68, 34 + topPad, 20, 14, '#86EFAC', '#4ADE80', '#16A34A');
    l.commit('#1E3A5F');

    drawHdCinnamoroll(surf, 266, 80 + topPad, 0.96);
  } else if (spec.id === 'clothing') {
    // Pastel pink & sky-blue couture atelier counter
    l.bevelPanel(8, 84 + topPad, w - 16, h - 96 - topPad, 6, '#FFFFFF', '#FFFDFD', '#FBCFE8', false);
    l.bevelPanel(20, 104 + topPad, w - 40, h - 124 - topPad, 5, '#FCE7F3', '#FBCFE8', '#F472B6', false);
    for (let px = 36; px < w - 60; px += 68) {
      l.bevelPanel(px, 116 + topPad, 48, 60, 6, '#FFFFFF', '#FCE7F3', '#F9A8D4', false);
      l.circle(px + 24, 146 + topPad, 5, '#7DD3FC');
    }
    l.bevelPanel(0, 72 + topPad, w, 24, 5, '#FFFFFF', '#FFF5FA', '#FBCFE8', false);
    l.rect(4, 90 + topPad, w - 8, 4, '#F59E0B');
    l.satinBow(w / 2, 98 + topPad, 16, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');

    // Folded pastel garments + velvet pincushion + gift box
    l.bevelPanel(36, 56 + topPad, 56, 18, 4, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
    l.bevelPanel(40, 40 + topPad, 48, 18, 4, '#FCE7F3', '#FBCFE8', '#EC4899', false);
    l.bevelPanel(44, 26 + topPad, 40, 16, 4, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);

    l.shadedEllipse(308, 62 + topPad, 13, 11, '#FB7185', '#F43F5E', '#BE123C');
    l.line(304, 52 + topPad, 302, 42 + topPad, '#FEF08A', 1.2);
    l.line(312, 52 + topPad, 315, 41 + topPad, '#FEF08A', 1.2);
    l.bevelPanel(346, 36 + topPad, 68, 38, 5, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
    l.rect(376, 36 + topPad, 8, 38, '#F472B6');
    l.satinBow(380, 34 + topPad, 12, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');
    l.commit('#3B1D38');

    drawHdMyMelody(surf, 148, 80 + topPad, 0.96);
    drawHdKuromi(surf, 254, 80 + topPad, 0.96);
  } else if (spec.id === 'pet') {
    // Pastel Mint & Blossom Pink Keroppi Pet Counter
    l.bevelPanel(8, 84 + topPad, w - 16, h - 96 - topPad, 6, '#FFFFFF', '#F0FDF4', '#86EFAC', false);
    l.bevelPanel(20, 104 + topPad, w - 40, h - 124 - topPad, 5, '#DCFCE7', '#BBF7D0', '#4ADE80', false);
    for (let px = 36; px < w - 60; px += 68) {
      l.bevelPanel(px, 116 + topPad, 48, 60, 6, '#FFFFFF', '#FCE7F3', '#F472B6', false);
      // Tiny cute paw print inside each panel
      l.circle(px + 24, 149 + topPad, 6, '#EC4899');
      l.circle(px + 16, 139 + topPad, 2.5, '#EC4899');
      l.circle(px + 24, 136 + topPad, 2.5, '#EC4899');
      l.circle(px + 32, 139 + topPad, 2.5, '#EC4899');
    }
    l.bevelPanel(0, 72 + topPad, w, 24, 5, '#FFFFFF', '#FFF5FA', '#FBCFE8', false);
    l.rect(4, 90 + topPad, w - 8, 4, '#F59E0B');
    l.satinBow(w / 2, 98 + topPad, 16, '#FBCFE8', '#EC4899', '#9D174D', '#FEF08A');

    // Pet treat bowl, lily-pad bed cushion & pastel carry house on countertop
    l.bevelPanel(36, 52 + topPad, 52, 22, 6, '#FEF9C3', '#FDE68A', '#D97706', false);
    l.shadedEllipse(62, 50 + topPad, 18, 7, '#FBCFE8', '#F472B6', '#DB2777');
    l.bevelPanel(338, 34 + topPad, 66, 40, 8, '#FFFFFF', '#FCE7F3', '#F472B6', false);
    l.bevelPanel(356, 46 + topPad, 30, 28, 6, '#BAE6FD', '#7DD3FC', '#0284C7', false);
    l.commit('#14532D');

    drawHdKeroppi(surf, w / 2, 82 + topPad, 1.08);
  } else {
    // Illuminated Glass Showcase Accessories Counter
    l.bevelPanel(8, 80 + topPad, w - 16, h - 92 - topPad, 6, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
    l.bevelPanel(20, 96 + topPad, w - 40, 68, 5, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
    // Glass diagonal sheen
    l.line(30, 158 + topPad, 64, 102 + topPad, '#FFFFFF', 4);
    l.line(48, 158 + topPad, 76, 102 + topPad, '#FFFFFF', 2);

    // Jewels, crowns, bags, wands inside illuminated glass showcase
    l.bevelPanel(46, 122 + topPad, 32, 28, 4, '#FEF9C3', '#FDE047', '#CA8A04', false);
    l.bevelPanel(110, 118 + topPad, 36, 32, 4, '#FBCFE8', '#F472B6', '#DB2777', false);
    l.bevelPanel(182, 122 + topPad, 32, 28, 4, '#BAE6FD', '#38BDF8', '#0284C7', false);
    l.bevelPanel(252, 122 + topPad, 32, 28, 4, '#E9D5FF', '#A78BFA', '#6D28D9', false);
    l.bevelPanel(320, 118 + topPad, 36, 32, 4, '#FFF1F2', '#F9A8D4', '#EC4899', false);
    l.bevelPanel(392, 122 + topPad, 32, 28, 4, '#FEF9C3', '#FDE68A', '#D97706', false);

    l.bevelPanel(0, 68 + topPad, w, 22, 5, '#FFFFFF', '#F0FDFA', '#BAE6FD', false);
    l.rect(4, 86 + topPad, w - 8, 4, '#F59E0B');
    l.satinBow(w / 2, 174 + topPad, 15, '#FEF9C3', '#FACC15', '#CA8A04', '#FFFFFF');

    // Hello Kitty ears headband bust left + Hello Kitty balloon stand right
    l.bevelPanel(44, 34 + topPad, 44, 36, 8, '#FEF9C3', '#FDE68A', '#F59E0B', false);
    l.shadedEllipse(54, 24 + topPad, 7, 10, '#FFFFFF', '#F8FAFC', '#CBD5E1');
    l.shadedEllipse(78, 24 + topPad, 7, 10, '#FFFFFF', '#F8FAFC', '#CBD5E1');
    l.satinBow(78, 30 + topPad, 8, '#FB7185', '#E11D48', '#881337', '#F43F5E');

    l.rect(406, 26 + topPad, 4, 42, '#94A3B8');
    l.shadedEllipse(408, 22 + topPad, 16, 14, '#FFFFFF', '#FCE7F3', '#F472B6');
    l.satinBow(416, 14 + topPad, 7, '#FB7185', '#E11D48', '#881337', '#F43F5E');
    l.commit('#1E3A5F');

    drawHdPompompurin(surf, 188, 76 + topPad, 0.96);
    drawHdPochacco(surf, 310, 76 + topPad, 1.02);
  }

  return surf.finalize();
}

// =============================================================================
// GRAND CHECKOUT COUNTER (HELLO KITTY 2x HD)
// =============================================================================

function buildCheckoutCounterSprite(): HTMLCanvasElement {
  const w = SANRIO_KITTY_COUNTER.w * SANRIO_HD; // 560
  const h = SANRIO_KITTY_COUNTER.h * SANRIO_HD; // 244
  const surf = new SanrioPixelSurface(w, h);
  surf.shadowEllipse(w / 2, h - 10, w / 2 - 12, 10, 0.22);

  const l = surf.layer();
  l.bevelPanel(8, 92, w - 16, h - 108, 8, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
  l.bevelPanel(20, 112, w - 40, h - 136, 6, '#E0F2FE', '#BAE6FD', '#7DD3FC', true);
  for (let px = 36; px < w - 56; px += 72) {
    l.bevelPanel(px, 128, 48, 68, 6, '#FFFFFF', '#F0F9FF', '#7DD3FC', false);
    l.circle(px + 24, 162, 5.5, '#F9A8D4');
  }
  l.bevelPanel(0, 76, w, 28, 6, '#FFFFFF', '#FFF5FA', '#FBCFE8', false);
  l.rect(4, 98, w - 8, 4, '#F59E0B');
  l.satinBow(w / 2, 108, 18, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');

  // Cash register left
  l.bevelPanel(48, 36, 88, 44, 6, '#7DD3FC', '#38BDF8', '#0284C7', false);
  l.bevelPanel(60, 20, 52, 24, 4, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
  l.rect(66, 26, 40, 12, '#0F172A');
  l.rect(70, 30, 20, 4, '#4ADE80');
  l.rect(56, 64, 72, 8, '#FACC15');

  // Bouquet vase beside register
  l.bevelPanel(152, 50, 28, 28, 6, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
  l.shadedEllipse(166, 40, 16, 12, '#FBCFE8', '#F472B6', '#DB2777');
  l.shadedEllipse(166, 32, 10, 8, '#E0F2FE', '#7DD3FC', '#38BDF8');

  // Gift bags & service bell right
  l.bevelPanel(404, 40, 40, 36, 4, '#FBCFE8', '#F9A8D4', '#EC4899', false);
  l.bevelPanel(452, 44, 36, 32, 4, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
  l.shadedEllipse(366, 70, 12, 8, '#FEF08A', '#FACC15', '#CA8A04');
  l.commit('#1E3A5F');

  return surf.finalize();
}

// =============================================================================
// BESPOKE 32-BIT 2x HD WING DECOR, CAFE BAR, MANNEQUINS & SITTABLE CHAIRS
// =============================================================================

function stampMannequinAvatar(
  surf: SanrioPixelSurface,
  patch: Partial<AvatarConfig>,
  w2x: number,
  h2x: number,
  cxTarget = w2x / 2,
  renderScale: 1 | 2 = 2
) {
  const tmp = document.createElement('canvas');
  const mannequinCfg: AvatarConfig = {
    ...MANNEQUIN_BASE_CONFIG,
    ...patch,
    view: 'front',
  };
  renderBase2ToCanvas(tmp, mannequinCfg, renderScale, {
    action: 'idle',
    tick: 0,
    skipEffects: true,
    hideShadow: true,
  });
  surf.flush();
  const feetYInTmp = (97 + BASE2_TOP_PAD) * 2;
  const feetYDest = h2x - 24;
  const drawX = Math.round(cxTarget - BASE2_CENTER_X * 2);
  const drawY = Math.round(feetYDest - feetYInTmp);
  surf.ctx.imageSmoothingEnabled = false;
  surf.ctx.drawImage(tmp, drawX, drawY, tmp.width * (2 / renderScale), tmp.height * (2 / renderScale));
  tmp.width = 0;
  tmp.height = 0;
}

function buildDecorSprite(
  spec: SanrioDecorSpec,
  hdScale: 1 | 2 = SANRIO_HD
): HTMLCanvasElement {
  const w = spec.w * SANRIO_HD;
  const h = spec.h * SANRIO_HD;
  const surf = new SanrioPixelSurface(w, h);
  const ctx = surf.ctx;

  if (spec.kind === 'furn_hellokitty_chair') {
    const chairSpr = getFurnitureSprite('hellokitty_chair');
    ctx.drawImage(chairSpr, 0, 0, w, h);
    return surf.finalize();
  }

  if (spec.kind === 'furn_hellokitty_table') {
    const tblSpr = getFurnitureSprite('hellokitty_table');
    ctx.drawImage(tblSpr, 0, 0, w, h);
    return surf.finalize();
  }

  if (spec.kind === 'cafe_round_table') {
    // Reuse 2x HD Table White Round Big + Strawberry Cake / Iced Coffee from House Decor!
    const tableSpr = getFurnitureSprite('table_white_round_big');
    ctx.drawImage(tableSpr, 0, 12, w, h - 12);
    if (spec.variant === 'blue') {
      const cakeSpr = getFurnitureSprite('food_strawberry_cake');
      const teaSpr = getFurnitureSprite('tea_set');
      ctx.drawImage(teaSpr, 28, 12, 46, 36);
      ctx.drawImage(cakeSpr, 90, 14, 48, 36);
    } else {
      const coffeeSpr = getFurnitureSprite('food_iced_coffee');
      const croissantSpr = getFurnitureSprite('food_croissant_plate');
      ctx.drawImage(coffeeSpr, 34, 8, 36, 42);
      ctx.drawImage(croissantSpr, 88, 16, 48, 34);
    }
    return surf.finalize();
  }

  if (spec.kind === 'cafe_pastel_chair') {
    const chairSpr = getFurnitureSprite('chair_white');
    ctx.drawImage(chairSpr, 0, 8, w, h - 8);
    // Tint plush seat cushion pastel sky-blue or sakura-pink + cute mini bow on backrest!
    const l = surf.layer();
    const isBlue = spec.variant !== 'pink';
    l.shadedEllipse(
      w / 2,
      h - 32,
      20,
      7,
      '#FFFFFF',
      isBlue ? '#BAE6FD' : '#FBCFE8',
      isBlue ? '#38BDF8' : '#F472B6'
    );
    l.satinBow(
      w / 2,
      16,
      8,
      '#FFFFFF',
      isBlue ? '#38BDF8' : '#EC4899',
      isBlue ? '#0284C7' : '#9D174D',
      '#FEF08A'
    );
    l.commit('#1E3A5F');
    return surf.finalize();
  }

  surf.shadowEllipse(w / 2, h - 10, w / 2 - 12, 8, 0.2);
  const l = surf.layer();

  switch (spec.kind) {
    case 'center_fountain': {
      const cx = w / 2;
      // Outer octagonal scalloped fountain pool
      l.shadedEllipse(cx, h - 68, w / 2 - 14, 62, '#FFFFFF', '#F8FAFC', '#CBD5E1');
      l.shadedEllipse(cx, h - 72, w / 2 - 30, 48, '#BAE6FD', '#7DD3FC', '#0284C7');
      l.shadedEllipse(cx, h - 74, w / 2 - 46, 36, '#E0F2FE', '#BAE6FD', '#38BDF8');
      // Water sheen arcs
      l.line(cx - 100, h - 84, cx - 44, h - 80, '#FFFFFF', 1.4);
      l.line(cx + 42, h - 64, cx + 104, h - 60, '#FFFFFF', 1.4);
      l.line(cx - 46, h - 52, cx + 48, h - 52, '#FFFFFF', 1.2);

      // Middle marble pedestal tier
      l.bevelPanel(cx - 88, 152, 176, 62, 16, '#FFFFFF', '#F8FCFF', '#BAE6FD', false);
      l.bevelPanel(cx - 74, 162, 148, 34, 12, '#FFFFFF', '#FCE7F3', '#F9A8D4', false);
      l.satinBow(cx, 204, 18, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');

      // Top golden-rimmed pedestal
      l.bevelPanel(cx - 54, 110, 108, 46, 12, '#E0F2FE', '#BAE6FD', '#0284C7', false);
      l.rect(cx - 50, 148, 100, 4, '#F59E0B');
      l.commit('#1E3A5F');

      // 4 crisp enlarged 32-bit HD Sanrio Mascot Sculptures around the fountain
      drawHdCinnamoroll(surf, cx, 116, 1.14);
      drawHdKitty(surf, cx - 102, 208, 1.1);
      drawHdMyMelody(surf, cx + 102, 208, 1.06);
      drawHdPompompurin(surf, cx, 248, 1.0);
      break;
    }

    case 'furn_bookshelf': {
      l.bevelPanel(8, 16, w - 16, h - 28, 6, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
      l.bevelPanel(20, 28, w - 40, h - 52, 4, '#E0F2FE', '#DBEAFE', '#93C5FD', false);
      l.satinBow(w / 2, 16, 14, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');
      for (const sy of [88, 152, 216]) {
        l.bevelPanel(20, sy, w - 40, 12, 2, '#FFFFFF', '#BAE6FD', '#38BDF8', false);
      }
      // Pastel books, bonsai, clock, teacups
      l.bevelPanel(36, 44, 20, 42, 2, '#FBCFE8', '#F9A8D4', '#EC4899', false);
      l.bevelPanel(58, 50, 18, 36, 2, '#BAE6FD', '#7DD3FC', '#0284C7', false);
      l.bevelPanel(78, 46, 20, 40, 2, '#FEF9C3', '#FDE68A', '#D97706', false);
      l.circle(156, 68, 16, '#FFFFFF');
      l.circle(156, 68, 11, '#E0F2FE');
      l.bevelPanel(44, 108, 48, 42, 6, '#FBCFE8', '#F9A8D4', '#DB2777', false);
      l.bevelPanel(128, 112, 48, 38, 4, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
      l.shadedEllipse(152, 100, 20, 13, '#86EFAC', '#4ADE80', '#16A34A');
      l.bevelPanel(40, 172, 56, 42, 4, '#BAE6FD', '#7DD3FC', '#0284C7', false);
      l.bevelPanel(124, 176, 52, 38, 4, '#FEF9C3', '#FDE68A', '#CA8A04', false);
      l.commit('#1E3A5F');
      break;
    }

    case 'furn_cinnamoroll_statue': {
      l.bevelPanel(20, 184, w - 40, 68, 14, '#FFFFFF', '#F8FCFF', '#CBD5E1', false);
      l.bevelPanel(32, 196, w - 64, 42, 10, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
      l.satinBow(w / 2, 232, 15, '#FBCFE8', '#F472B6', '#DB2777', '#FFFFFF');
      l.commit('#1E3A5F');
      drawHdCinnamoroll(surf, w / 2, 192, 1.54);
      break;
    }

    case 'furn_cloud_sofa': {
      // Scalloped cloud sofa backrest + armrests + bow pillows
      l.shadedEllipse(w * 0.28, 60, 54, 34, '#E0F2FE', '#BAE6FD', '#7DD3FC');
      l.shadedEllipse(w * 0.5, 50, 62, 38, '#FFFFFF', '#BAE6FD', '#7DD3FC');
      l.shadedEllipse(w * 0.72, 60, 54, 34, '#E0F2FE', '#BAE6FD', '#7DD3FC');
      l.bevelPanel(10, 64, 42, 86, 14, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
      l.bevelPanel(w - 52, 64, 42, 86, 14, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
      l.bevelPanel(36, 86, w - 72, 66, 10, '#FFFFFF', '#F0F9FF', '#BAE6FD', false);
      l.bevelPanel(52, 58, 44, 36, 8, '#FCE7F3', '#FBCFE8', '#F472B6', false);
      l.bevelPanel(w - 96, 58, 44, 36, 8, '#FCE7F3', '#FBCFE8', '#F472B6', false);
      l.satinBow(w / 2, 36, 14, '#FBCFE8', '#F472B6', '#DB2777', '#FFFFFF');
      l.commit('#1E3A5F');
      break;
    }

    case 'furn_tea_table': {
      const cx = w / 2;
      l.taperedColumn(cx, 66, h - 18, 14, 22, (nx) => (nx > 0.3 ? '#7DD3FC' : '#BAE6FD'));
      l.shadedEllipse(cx, h - 20, 44, 12, '#FFFFFF', '#F8FAFC', '#CBD5E1');
      l.shadedEllipse(cx, 46, w / 2 - 12, 26, '#FFFFFF', '#F8FAFC', '#BAE6FD');
      l.shadedEllipse(cx, 44, w / 2 - 26, 18, '#E0F2FE', '#BAE6FD', '#7DD3FC');
      l.commit('#1E3A5F');
      surf.flush();
      ctx.drawImage(getFurnitureSprite('tea_set'), 28, 12, 56, 44);
      ctx.drawImage(getFurnitureSprite('food_strawberry_cake'), 102, 12, 58, 44);
      break;
    }

    case 'furn_floor_lamp': {
      l.commit('#1E3A5F');
      surf.flush();
      ctx.drawImage(getFurnitureSprite('floor_standing_lamp'), 8, 8, w - 16, h - 16);
      const bowLayer = surf.layer();
      bowLayer.satinBow(w / 2, 46, 11, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');
      bowLayer.commit('#3B1D38');
      break;
    }

    case 'cloth_shoe_stand': {
      l.bevelPanel(14, h - 26, w - 28, 16, 4, '#FFFFFF', '#FBCFE8', '#DB2777', false);
      l.rect(w / 2 - 6, 42, 12, h - 68, '#D9A441');
      l.shadedEllipse(w / 2, 108, 46, 14, '#FFFFFF', '#E0F2FE', '#7DD3FC');
      l.shadedEllipse(w / 2, 62, 36, 11, '#FFFFFF', '#FCE7F3', '#F472B6');
      // Mini heels & beret on display tiers
      l.bevelPanel(w / 2 - 28, 92, 20, 14, 3, '#BAE6FD', '#38BDF8', '#0284C7', false);
      l.bevelPanel(w / 2 + 8, 92, 20, 14, 3, '#FBCFE8', '#EC4899', '#9D174D', false);
      l.shadedEllipse(w / 2, 48, 18, 10, '#E0F2FE', '#7DD3FC', '#0284C7');
      l.satinBow(w / 2, 42, 10, '#FBCFE8', '#EC4899', '#9D174D', '#FEF08A');
      l.commit('#1E3A5F');
      break;
    }

    case 'cloth_mannequin_melody': {
      const cx = w / 2;
      l.shadedEllipse(cx, h - 22, 42, 14, '#FFFFFF', '#FCE7F3', '#F472B6');
      l.shadedEllipse(cx, h - 25, 34, 10, '#FFFFFF', '#FFF5FA', '#FBCFE8');
      l.commit('#5E243B');
      stampMannequinAvatar(
        surf,
        {
          topId: 'melody_tee',
          bottomId: 'melody_skirt',
          headwearId: 'hellokitty_ears',
          hairStyle: 'long_straight',
          hairColor: '#F472B6',
        },
        w,
        h,
        cx,
        hdScale
      );
      break;
    }

    case 'cloth_mannequin_kuromi': {
      const cx = w / 2 + 28;
      l.shadedEllipse(cx, h - 22, 42, 14, '#FFFFFF', '#E0F2FE', '#38BDF8');
      l.shadedEllipse(cx, h - 25, 34, 10, '#FFFFFF', '#FCE7F3', '#F9A8D4');
      l.commit('#1E3A5F');
      stampMannequinAvatar(
        surf,
        {
          topId: 'melody_tee',
          bottomId: 'melody_pink_shorts',
          handId: 'hellokitty_balloon',
          hairStyle: 'bob_blunt',
          hairColor: '#5B3424',
        },
        w,
        h,
        cx,
        hdScale
      );
      break;
    }

    case 'cloth_mannequin_pompurin_m': {
      const cx = w / 2;
      l.shadedEllipse(cx, h - 22, 38, 12, '#FEF9C3', '#FDE68A', '#D97706');
      l.commit('#78350F');
      stampMannequinAvatar(
        surf,
        {
          setId: 'pompurin_male',
          topId: 'pompurin_male_top',
          bottomId: 'pompurin_male_bottom',
          hairStyle: 'pompurin_hair_male',
        },
        w,
        h,
        cx,
        hdScale
      );
      break;
    }

    case 'cloth_mannequin_pompurin_f': {
      const cx = w / 2;
      l.shadedEllipse(cx, h - 22, 38, 12, '#FEF9C3', '#FDE68A', '#D97706');
      l.commit('#78350F');
      stampMannequinAvatar(
        surf,
        {
          setId: 'pompurin_female',
          topId: 'pompurin_female_top',
          bottomId: 'pompurin_female_bottom',
          hairStyle: 'pompurin_hair_female',
        },
        w,
        h,
        cx,
        hdScale
      );
      break;
    }

    case 'cloth_mirror': {
      l.bevelPanel(12, 16, w - 24, h - 40, 18, '#FEF08A', '#D9A441', '#92400E', false);
      l.bevelPanel(22, 26, w - 44, h - 60, 14, '#FFFFFF', '#E0F2FE', '#BAE6FD', false);
      l.line(34, 180, 74, 48, '#FFFFFF', 5);
      l.line(54, 180, 92, 62, '#FFFFFF', 2.5);
      l.bevelPanel(22, 26, 16, 84, 4, '#BAE6FD', '#7DD3FC', '#0284C7', false);
      l.satinBow(w / 2, 16, 14, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');
      l.bevelPanel(16, h - 28, w - 32, 16, 4, '#FEF08A', '#D9A441', '#92400E', false);
      l.commit('#1E3A5F');
      break;
    }

    case 'cloth_rack_left':
    case 'cloth_rack_right': {
      const isLeft = spec.kind === 'cloth_rack_left';
      l.bevelPanel(20, h - 28, w - 40, 16, 4, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
      l.bevelPanel(28, 32, 12, h - 56, 3, '#FEF08A', '#D9A441', '#92400E', false);
      l.bevelPanel(w - 40, 32, 12, h - 56, 3, '#FEF08A', '#D9A441', '#92400E', false);
      l.bevelPanel(24, 24, w - 48, 14, 4, '#FEF9C3', '#FACC15', '#CA8A04', false);
      l.satinBow(w / 2, 22, 15, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');

      const palettes = isLeft
        ? [
            ['#BAE6FD', '#7DD3FC', '#0284C7'],
            ['#FBCFE8', '#F9A8D4', '#DB2777'],
            ['#FFFFFF', '#F8FAFC', '#CBD5E1'],
            ['#DDD6FE', '#A78BFA', '#6D28D9'],
            ['#E0F2FE', '#BAE6FD', '#38BDF8'],
          ]
        : [
            ['#FCE7F3', '#FBCFE8', '#EC4899'],
            ['#BAE6FD', '#38BDF8', '#0369A1'],
            ['#4C3D63', '#312542', '#1E1B2E'],
            ['#FEF9C3', '#FDE047', '#CA8A04'],
            ['#FBCFE8', '#F472B6', '#BE123C'],
          ];
      for (let i = 0; i < 5; i++) {
        const gx = 48 + i * 44;
        const [hi, mid, shade] = palettes[i];
        l.rect(gx + 14, 38, 4, 10, '#D97706');
        l.rect(gx + 6, 48, 20, 4, '#D97706');
        l.taperedColumn(gx + 16, 52, 124 + (i % 2) * 16, 13, 18, (nx) =>
          nx < -0.35 ? hi : nx > 0.35 ? shade : mid
        );
      }
      l.commit('#1E3A5F');
      break;
    }

    case 'cloth_ottoman': {
      l.shadedEllipse(w / 2, 62, w / 2 - 14, 28, '#E0F2FE', '#BAE6FD', '#38BDF8');
      l.shadedEllipse(w / 2, 34, w / 2 - 22, 20, '#FFFFFF', '#FCE7F3', '#F9A8D4');
      l.satinBow(w / 2, 60, 12, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');
      l.commit('#1E3A5F');
      break;
    }

    case 'cafe_seating_counter': {
      // QUẦY NGỒI GHẾ — Pastel Sky-Blue & Porcelain Marble Sanrio Cafe Bar
      l.bevelPanel(8, 78, w - 16, h - 92, 8, '#FFFFFF', '#F8FCFF', '#CBD5E1', false);
      l.bevelPanel(20, 96, w - 40, h - 118, 6, '#E0F2FE', '#BAE6FD', '#7DD3FC', false);
      // Vertical pastel wood slats across front of cafe bar
      for (let sx = 32; sx < w - 34; sx += 24) {
        l.bevelPanel(sx, 104, 14, h - 134, 3, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
      }
      // Veined white marble bar top overhanging
      l.bevelPanel(0, 62, w, 24, 6, '#FFFFFF', '#F8FAFC', '#BAE6FD', false);
      l.rect(6, 80, w - 12, 4, '#F59E0B');
      l.satinBow(w / 2, 92, 16, '#FBCFE8', '#EC4899', '#9D174D', '#FEF08A');
      l.commit('#1E3A5F');
      surf.flush();

      // High-detail Espresso Machine, Cake Display & Iced Coffees on the Cafe Bar!
      ctx.drawImage(getFurnitureSprite('kitchen_espresso_machine'), 24, 2, 68, 64);
      ctx.drawImage(getFurnitureSprite('food_strawberry_cake'), 148, 22, 56, 44);
      ctx.drawImage(getFurnitureSprite('food_iced_coffee'), 218, 16, 42, 48);
      ctx.drawImage(getFurnitureSprite('tea_set'), 316, 22, 56, 44);
      drawHdCinnamoroll(surf, 122, 68, 0.78);
      break;
    }

    case 'cafe_bar_stool': {
      const cx = w / 2;
      const isBlue = spec.variant !== 'pink';
      // Champagne-gold pedestal base & footrest ring
      l.shadedEllipse(cx, h - 14, 20, 7, '#FEF08A', '#D9A441', '#92400E');
      l.rect(cx - 4, 28, 8, h - 42, '#D9A441');
      l.shadedEllipse(cx, h - 28, 16, 5, '#FEF08A', '#F59E0B', '#B45309');
      // Soft tufted velvet cushion
      l.shadedEllipse(
        cx,
        28,
        24,
        12,
        '#FFFFFF',
        isBlue ? '#BAE6FD' : '#FBCFE8',
        isBlue ? '#38BDF8' : '#F472B6'
      );
      l.shadedEllipse(
        cx,
        23,
        22,
        10,
        '#FFFFFF',
        isBlue ? '#E0F2FE' : '#FCE7F3',
        isBlue ? '#BAE6FD' : '#FBCFE8'
      );
      l.satinBow(cx, 34, 8, '#FFFFFF', isBlue ? '#38BDF8' : '#EC4899', isBlue ? '#0284C7' : '#9D174D', '#FEF08A');
      l.commit('#1E3A5F');
      break;
    }

    case 'acc_sticker_rack': {
      const cx = w / 2;
      l.shadedEllipse(cx, h - 18, 42, 12, '#FFFFFF', '#BAE6FD', '#0284C7');
      l.rect(cx - 5, 28, 10, h - 46, '#D9A441');
      l.bevelPanel(28, 32, w - 56, 124, 6, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
      // 3x4 grid of colorful Sanrio character postcards & stickers
      const cardCols = ['#BAE6FD', '#FBCFE8', '#FEF9C3', '#DCFCE7', '#E9D5FF', '#FDE68A'];
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          const ccx = 38 + col * 34;
          const ccy = 44 + row * 27;
          l.bevelPanel(ccx, ccy, 26, 20, 3, '#FFFFFF', cardCols[(row * 3 + col) % cardCols.length], '#94A3B8', false);
        }
      }
      l.satinBow(cx, 26, 13, '#FBCFE8', '#EC4899', '#9D174D', '#FEF08A');
      l.commit('#1E3A5F');
      break;
    }

    case 'acc_pompompurin_display': {
      l.bevelPanel(20, 174, w - 40, 72, 12, '#FEF9C3', '#FDE68A', '#D97706', false);
      l.bevelPanel(32, 186, w - 64, 44, 8, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
      l.satinBow(w / 2, 224, 15, '#FEF9C3', '#FACC15', '#CA8A04', '#FFFFFF');
      l.commit('#78350F');
      drawHdPompompurin(surf, w / 2, 182, 1.48);
      break;
    }

    case 'pet_keroppi_stage': {
      l.bevelPanel(16, 158, w - 32, 64, 12, '#FFFFFF', '#DCFCE7', '#4ADE80', false);
      l.bevelPanel(28, 168, w - 56, 38, 8, '#FCE7F3', '#FBCFE8', '#F472B6', false);
      l.satinBow(w / 2, 202, 14, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');
      l.commit('#14532D');
      drawHdKeroppi(surf, w / 2, 166, 1.48);
      break;
    }

    case 'acc_gacha_tower': {
      const cx = w / 2;
      l.bevelPanel(20, 148, w - 40, 120, 8, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
      l.bevelPanel(36, 192, w - 72, 52, 6, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
      l.bevelPanel(cx - 24, 208, 48, 28, 4, '#334155', '#1E293B', '#0F172A', false);
      l.bevelPanel(cx - 12, 164, 24, 20, 4, '#FEF08A', '#FACC15', '#CA8A04', false);

      // Clear dome with 32-bit shaded capsule spheres
      l.bevelPanel(24, 44, w - 48, 108, 18, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
      const balls: [number, number, string, string, string][] = [
        [56, 126, '#FBCFE8', '#F472B6', '#DB2777'],
        [92, 122, '#BAE6FD', '#38BDF8', '#0284C7'],
        [128, 126, '#FEF9C3', '#FACC15', '#CA8A04'],
        [72, 94, '#E9D5FF', '#A78BFA', '#6D28D9'],
        [110, 94, '#FFFFFF', '#FBCFE8', '#EC4899'],
        [54, 72, '#E0F2FE', '#BAE6FD', '#38BDF8'],
        [94, 68, '#FEF9C3', '#FDE68A', '#D97706'],
        [126, 74, '#FCE7F3', '#F9A8D4', '#EC4899'],
      ];
      for (const [bx, by, hi, mid, shade] of balls) {
        l.shadedEllipse(bx, by, 13, 13, hi, mid, shade);
      }
      l.line(40, 126, 62, 56, '#FFFFFF', 2.5);
      l.satinBow(cx, 36, 14, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');
      l.commit('#1E3A5F');
      break;
    }

    case 'acc_glass_case_l':
    case 'acc_glass_case_r': {
      const isLeft = spec.kind === 'acc_glass_case_l';
      l.bevelPanel(8, 68, w - 16, h - 80, 6, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
      l.bevelPanel(20, 84, w - 40, 76, 5, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
      l.bevelPanel(12, 24, w - 24, 52, 6, '#FFFFFF', '#BAE6FD', '#38BDF8', false);
      l.rect(20, 30, w - 40, 40, '#FFFFFF');
      l.line(28, 66, 48, 34, '#E0F2FE', 2.5);
      if (isLeft) {
        // Showcase Tai Hello Kitty (cat ears pairs) + crown & bows
        l.shadedEllipse(48, 48, 7, 11, '#FFFFFF', '#F8FAFC', '#CBD5E1');
        l.shadedEllipse(70, 48, 7, 11, '#FFFFFF', '#F8FAFC', '#CBD5E1');
        l.satinBow(71, 52, 7, '#FB7185', '#E11D48', '#881337', '#F43F5E');
        l.shadedEllipse(116, 48, 7, 11, '#FFFFFF', '#F8FAFC', '#CBD5E1');
        l.shadedEllipse(138, 48, 7, 11, '#FFFFFF', '#F8FAFC', '#CBD5E1');
        l.satinBow(139, 52, 7, '#FB7185', '#E11D48', '#881337', '#F43F5E');
        l.bevelPanel(176, 36, 36, 26, 4, '#FEF9C3', '#FACC15', '#CA8A04', false);
        l.bevelPanel(236, 38, 32, 24, 4, '#E9D5FF', '#A78BFA', '#6D28D9', false);
      } else {
        // Showcase Bóng bay Hello Kitty (giant foil Kitty head balloons) + pastel accessories
        l.line(62, 54, 62, 72, '#94A3B8', 1.2);
        l.shadedEllipse(50, 34, 5, 8, '#FFFFFF', '#FBCFE8', '#F472B6');
        l.shadedEllipse(74, 34, 5, 8, '#FFFFFF', '#FBCFE8', '#F472B6');
        l.shadedEllipse(62, 45, 19, 15, '#FFFFFF', '#F8FAFC', '#E2E8F0');
        l.circle(55, 44, 2, '#1B120E');
        l.circle(69, 44, 2, '#1B120E');
        l.circle(62, 48, 2, '#FACC15');
        l.satinBow(73, 35, 8, '#FB7185', '#E11D48', '#881337', '#F43F5E');

        l.line(134, 54, 134, 72, '#94A3B8', 1.2);
        l.shadedEllipse(122, 34, 5, 8, '#FFFFFF', '#E0F2FE', '#7DD3FC');
        l.shadedEllipse(146, 34, 5, 8, '#FFFFFF', '#E0F2FE', '#7DD3FC');
        l.shadedEllipse(134, 45, 19, 15, '#FFFFFF', '#FCE7F3', '#FBCFE8');
        l.circle(127, 44, 2, '#1B120E');
        l.circle(141, 44, 2, '#1B120E');
        l.circle(134, 48, 2, '#FACC15');
        l.satinBow(145, 35, 8, '#FB7185', '#E11D48', '#881337', '#F43F5E');

        l.bevelPanel(178, 36, 34, 28, 4, '#FEF9C3', '#FDE047', '#CA8A04', false);
        l.bevelPanel(234, 36, 32, 28, 4, '#FFF1F2', '#FBCFE8', '#EC4899', false);
      }
      l.satinBow(w / 2, 22, 14, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');
      l.commit('#1E3A5F');
      break;
    }

    case 'lounge_photo_arch': {
      const cx = w / 2;
      l.bevelPanel(28, 36, w - 56, h - 48, 46, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
      l.bevelPanel(52, 60, w - 104, h - 80, 36, '#FFFFFF', '#F8FAFC', '#BAE6FD', false);
      l.bevelPanel(72, 80, w - 144, h - 104, 28, '#FFF5FA', '#FCE7F3', '#FBCFE8', false);
      l.shadedEllipse(cx, 128, 38, 32, '#FEF9C3', '#FDE047', '#F59E0B');
      l.satinBow(cx, 32, 20, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');
      l.commit('#1E3A5F');
      drawHdPochacco(surf, 114, h - 24, 1.14);
      drawHdKeroppi(surf, w - 114, h - 24, 1.16);
      drawHdCinnamoroll(surf, cx, h - 24, 1.16);
      break;
    }

    case 'lounge_plush_tower': {
      l.bevelPanel(16, 178, w - 32, 72, 10, '#E0F2FE', '#BAE6FD', '#38BDF8', false);
      l.bevelPanel(36, 122, w - 72, 60, 8, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
      l.satinBow(w / 2, 224, 15, '#FBCFE8', '#F472B6', '#DB2777', '#FFFFFF');
      l.commit('#1E3A5F');
      drawHdKitty(surf, 66, 188, 1.08);
      drawHdPompompurin(surf, 158, 188, 1.02);
      drawHdMyMelody(surf, 112, 130, 1.1);
      break;
    }

    case 'lounge_claw_machine': {
      const cx = w / 2;
      // Pastel-blue & pink illuminated Sanrio plushie claw arcade cabinet
      l.bevelPanel(14, 146, w - 28, h - 158, 8, '#FBCFE8', '#F472B6', '#DB2777', false);
      l.bevelPanel(28, 188, w - 56, 48, 6, '#FFFFFF', '#E0F2FE', '#7DD3FC', false);
      // Glowing arcade joystick & button ledge
      l.bevelPanel(10, 134, w - 20, 18, 4, '#FFFFFF', '#BAE6FD', '#0284C7', false);
      l.circle(46, 130, 5, '#EC4899');
      l.circle(122, 136, 4.5, '#FACC15');
      // Illuminated glass cabinet top
      l.bevelPanel(14, 24, w - 28, 112, 8, '#FFFFFF', '#E0F2FE', '#BAE6FD', false);
      l.bevelPanel(24, 34, w - 48, 94, 5, '#F8FCFF', '#DFF2FE', '#BAE6FD', false);
      // Metallic gantry & claw inside window
      l.rect(28, 40, w - 56, 5, '#94A3B8');
      l.rect(cx - 2, 45, 4, 24, '#64748B');
      l.line(cx, 69, cx - 12, 80, '#475569', 1.4);
      l.line(cx, 69, cx + 12, 80, '#475569', 1.4);
      l.satinBow(cx, 20, 14, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');
      l.commit('#1E3A5F');
      // Mini plushies piled inside glass box!
      drawHdKitty(surf, 56, 128, 0.48);
      drawHdCinnamoroll(surf, 92, 128, 0.45);
      drawHdMyMelody(surf, 126, 128, 0.48);
      break;
    }

    case 'lounge_sofa_sw': {
      l.shadedEllipse(w * 0.3, 52, 54, 30, '#E0F2FE', '#BAE6FD', '#7DD3FC');
      l.shadedEllipse(w * 0.7, 52, 54, 30, '#E0F2FE', '#BAE6FD', '#7DD3FC');
      l.bevelPanel(16, 36, w - 32, 74, 14, '#E0F2FE', '#7DD3FC', '#0284C7', false);
      l.bevelPanel(12, 76, w - 24, 68, 12, '#FFFFFF', '#FCE7F3', '#F472B6', false);
      l.satinBow(w / 2, 36, 15, '#BAE6FD', '#38BDF8', '#0284C7', '#FEF08A');
      l.commit('#1E3A5F');
      break;
    }

    case 'lounge_gift_stack': {
      l.bevelPanel(32, 108, 96, 68, 6, '#BAE6FD', '#7DD3FC', '#0284C7', false);
      l.rect(76, 108, 8, 68, '#FFFFFF');
      l.bevelPanel(136, 120, 68, 56, 6, '#FBCFE8', '#F9A8D4', '#DB2777', false);
      l.rect(166, 120, 8, 56, '#FEF08A');
      l.bevelPanel(72, 64, 68, 48, 6, '#FFFFFF', '#F8FAFC', '#CBD5E1', false);
      l.rect(102, 64, 8, 48, '#38BDF8');
      l.satinBow(106, 62, 13, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');
      // Floating pastel balloons
      l.line(60, 34, 60, 72, '#94A3B8', 0.9);
      l.line(156, 28, 156, 68, '#94A3B8', 0.9);
      l.shadedEllipse(60, 26, 18, 22, '#FFFFFF', '#BAE6FD', '#38BDF8');
      l.shadedEllipse(156, 22, 18, 22, '#FFFFFF', '#FBCFE8', '#F472B6');
      l.commit('#1E3A5F');
      break;
    }
  }

  return surf.finalize();
}

export function buildSanrioInteriorWorld(
  hdScale: 1 | 2 = SANRIO_HD,
  progressive = false
): BakedSanrioInteriorWorld {
  const floorAndWalls = drawFloorAndWalls(hdScale);
  const props: SanrioInteriorProp[] = [];
  const tasks: Array<() => SanrioInteriorProp> = [];

  tasks.push(() => ({
    id: 'kitty_counter',
    x: SANRIO_KITTY_COUNTER.x,
    y: SANRIO_KITTY_COUNTER.y,
    w: SANRIO_KITTY_COUNTER.w,
    h: SANRIO_KITTY_COUNTER.h,
    groundY: SANRIO_KITTY_COUNTER.groundY,
    canvas: maybeDownscaleCanvas(buildCheckoutCounterSprite(), hdScale),
  }));

  for (const counter of SANRIO_COUNTERS) {
    tasks.push(() => ({
      id: `counter_${counter.id}`,
      x: counter.x,
      y: counter.y,
      w: counter.w,
      h: counter.h,
      groundY: counter.groundY,
      canvas: maybeDownscaleCanvas(buildCounterSprite(counter), hdScale),
    }));
  }

  for (const decor of SANRIO_INTERIOR_DECOR) {
    tasks.push(() => ({
      id: decor.id,
      x: decor.x,
      y: decor.y,
      w: decor.w,
      h: decor.h,
      groundY: decor.groundY,
      canvas: maybeDownscaleCanvas(buildDecorSprite(decor, hdScale), hdScale),
    }));
  }

  // Bring high-detail 32-bit Potted Plants & Bonsai directly from House Decor!
  for (const p of SANRIO_HOUSE_PLANTS) {
    tasks.push(() => ({
      id: p.id,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      groundY: p.groundY,
      canvas: getFurnitureSprite(p.furnitureId),
    }));
  }

  if (!progressive) {
    for (const run of tasks) {
      props.push(run());
    }
    releaseSharedSanrioScratchCanvas();
    return { hdScale, floorAndWalls, props };
  }

  // Bake entrance/spawn-vicinity props first so frame 1 renders cleanly without stalling low-RAM CPUs
  const world: BakedSanrioInteriorWorld = {
    hdScale,
    floorAndWalls,
    props,
    pendingTasks: tasks,
  };
  stepSanrioInteriorWorldBuild(world, 9, 4);
  return world;
}

export function stepSanrioInteriorWorldBuild(
  world: BakedSanrioInteriorWorld | null | undefined,
  budgetMs = 6,
  maxPerStep = 4
): boolean {
  if (!world || !world.pendingTasks || world.pendingTasks.length === 0) {
    return false;
  }
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  let built = 0;
  while (world.pendingTasks.length > 0 && built < maxPerStep) {
    const task = world.pendingTasks.shift()!;
    world.props.push(task());
    built++;
    if (
      typeof performance !== 'undefined' &&
      performance.now() - t0 >= budgetMs
    ) {
      break;
    }
  }
  if (world.pendingTasks.length === 0) {
    world.pendingTasks = undefined;
    releaseSharedSanrioScratchCanvas();
  }
  return true;
}

export function releaseSanrioInteriorWorld(
  world: BakedSanrioInteriorWorld | null | undefined
): void {
  if (!world) return;
  world.pendingTasks = undefined;
  world.floorAndWalls.width = 0;
  world.floorAndWalls.height = 0;
  for (const prop of world.props) {
    // Only zero custom-baked canvases; do not clear shared House getFurnitureSprite caches!
    if (!prop.id.startsWith('plant_') && prop.canvas.width > 0) {
      prop.canvas.width = 0;
      prop.canvas.height = 0;
    }
  }
  world.props.length = 0;
  releaseSharedSanrioScratchCanvas();
  if (kittyFrameCache) {
    kittyFrameCache.idleOpen.width = 0;
    kittyFrameCache.idleOpen.height = 0;
    kittyFrameCache.idleBlink.width = 0;
    kittyFrameCache.idleBlink.height = 0;
    kittyFrameCache.waveOpen.width = 0;
    kittyFrameCache.waveOpen.height = 0;
    kittyFrameCache.waveBlink.width = 0;
    kittyFrameCache.waveBlink.height = 0;
    kittyFrameCache = null;
  }
}

// =============================================================================
// 32-BIT 2x HD ANIMATED NPC HELLO KITTY (pre-baked sprite sheet frames!)
// =============================================================================

let kittyFrameCache: {
  idleOpen: HTMLCanvasElement;
  idleBlink: HTMLCanvasElement;
  waveOpen: HTMLCanvasElement;
  waveBlink: HTMLCanvasElement;
} | null = null;

function buildKittyNpcFrame(blink: boolean, waving: boolean): HTMLCanvasElement {
  // 66x90 world -> 132x180 2x HD (enlarged Hello Kitty cashier!)
  const surf = new SanrioPixelSurface(132, 180);
  const cx = 66;
  const bottomY = 170;

  surf.shadowEllipse(cx, bottomY - 2, 32, 7, 0.2);

  const l = surf.layer();
  // Sky-blue & pastel-pink boutique pinafore apron
  l.taperedColumn(cx, bottomY - 64, bottomY - 6, 25, 35, (nx, ny) => {
    if (ny < 0.24) return '#FFFFFF';
    if (nx > 0.35) return '#0284C7';
    if (nx < -0.3) return '#7DD3FC';
    return '#38BDF8';
  });
  l.shadedEllipse(cx, bottomY - 35, 21, 15, '#FFF5FA', '#FCE7F3', '#F9A8D4');
  l.satinBow(cx, bottomY - 58, 13, '#FBCFE8', '#EC4899', '#9D174D', '#FFFFFF');

  // Paws (right paw waves cheerfully when player approaches!)
  l.shadedEllipse(cx - 32, bottomY - 42, 8.5, 12, '#FFFFFF', '#F8FAFC', '#DBEAFE');
  if (waving) {
    l.shadedEllipse(cx + 35, bottomY - 64, 8.5, 13, '#FFFFFF', '#F8FAFC', '#DBEAFE');
  } else {
    l.shadedEllipse(cx + 32, bottomY - 42, 8.5, 12, '#FFFFFF', '#F8FAFC', '#DBEAFE');
  }

  // Sculpted cat ears
  l.shadedEllipse(cx - 27, bottomY - 122, 11, 15, '#FFFFFF', '#F8FAFC', '#DBEAFE');
  l.shadedEllipse(cx + 27, bottomY - 122, 11, 15, '#FFFFFF', '#F8FAFC', '#DBEAFE');
  l.ellipse(cx - 27, bottomY - 120, 5.5, 8, '#FBCFE8');

  // Smooth oval Kitty head with subtle cerulean chin shadow
  l.shadedEllipse(cx, bottomY - 94, 44, 32, '#FFFFFF', '#F8FAFC', '#E0F2FE', '#BAE6FD');

  // Signature red satin bow on right ear
  l.satinBow(cx + 26, bottomY - 118, 20, '#FB7185', '#E11D48', '#881337', '#F43F5E');

  // Eyes (open glossy ovals vs curved happy blink)
  if (blink) {
    l.line(cx - 23, bottomY - 93, cx - 14, bottomY - 93, '#0F172A', 1.8);
    l.line(cx + 14, bottomY - 93, cx + 23, bottomY - 93, '#0F172A', 1.8);
  } else {
    l.ellipse(cx - 19, bottomY - 93, 4.6, 6.8, '#0F172A');
    l.ellipse(cx + 19, bottomY - 93, 4.6, 6.8, '#0F172A');
    l.px(cx - 20.5, bottomY - 95.5, '#FFFFFF');
    l.px(cx + 17.5, bottomY - 95.5, '#FFFFFF');
  }

  // Golden nose + rosy oval cheeks + whiskers
  l.shadedEllipse(cx, bottomY - 83, 5.4, 4, '#FEF08A', '#FACC15', '#D97706');
  l.ellipse(cx - 27, bottomY - 82, 6, 3.6, '#F9A8D4');
  l.ellipse(cx + 27, bottomY - 82, 6, 3.6, '#F9A8D4');
  for (const dy of [-94, -87, -80]) {
    l.line(cx - 37, bottomY + dy, cx - 50, bottomY + dy - 1, '#1E3A5F', 1.3);
    l.line(cx + 37, bottomY + dy, cx + 50, bottomY + dy - 1, '#1E3A5F', 1.3);
  }

  l.commit('#1E3A5F');
  return surf.finalize();
}

function getKittyNpcFrames() {
  if (!kittyFrameCache) {
    kittyFrameCache = {
      idleOpen: buildKittyNpcFrame(false, false),
      idleBlink: buildKittyNpcFrame(true, false),
      waveOpen: buildKittyNpcFrame(false, true),
      waveBlink: buildKittyNpcFrame(true, true),
    };
  }
  return kittyFrameCache;
}

/**
 * Draws the 32-bit 2x HD animated NPC Hello Kitty behind the checkout counter.
 */
export function drawSanrioKittyNpc(
  ctx: CanvasRenderingContext2D,
  tick: number,
  playerNearCounter: boolean
) {
  const cx = SANRIO_KITTY_COUNTER.kittyX;
  const baseY = SANRIO_KITTY_COUNTER.kittyY;
  const bob = Math.sin(tick * 0.004) * 1.2;
  const blink = (tick % 3600) > 3440;
  const waveUp = playerNearCounter && Math.sin(tick * 0.011) > 0;
  const frames = getKittyNpcFrames();
  const spr = waveUp
    ? blink
      ? frames.waveBlink
      : frames.waveOpen
    : blink
      ? frames.idleBlink
      : frames.idleOpen;

  ctx.save();
  // Draw 132x180 2x HD sprite cleanly into 66x90 world coordinates
  ctx.drawImage(spr, cx - 33, baseY - 85 + bob, 66, 90);

  if (playerNearCounter) {
    const py = baseY - 94 + Math.sin(tick * 0.008) * 1.8;
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(cx - 34, py, 68, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 33, py + 1, 66, 14);
    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 8px "Nunito", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Chào bạn ♥', cx, py + 8);
  }

  ctx.restore();
}

/**
 * Draws floating bobbing counter labels ("chữ nhấp nhô chỗ quầy") at native HD resolution
 * directly onto the display canvas — crisp, lightweight, and free of oversized counter banners.
 */
export function drawSanrioFloatingCounterLabelsOnScreen(
  dispCtx: CanvasRenderingContext2D,
  tick: number,
  hoveredCounterId: string | null,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  if (viewW <= 0 || viewH <= 0) return;

  const cssW = dispCtx.canvas.clientWidth;
  const dpr =
    cssW > 0
      ? Math.max(0.5, Math.min(3.5, canvasWidth / cssW))
      : typeof window !== 'undefined'
        ? Math.max(0.5, Math.min(3.5, window.devicePixelRatio || 1))
        : 1;

  dispCtx.save();
  const fontPx = Math.max(12, Math.round(13.5 * dpr));
  dispCtx.font = `800 ${fontPx}px "Nunito", "Plus Jakarta Sans", system-ui, sans-serif`;
  dispCtx.textAlign = 'center';
  dispCtx.textBaseline = 'bottom';

  for (const counter of SANRIO_COUNTERS) {
    const bobWorldY = Math.sin(tick * 0.0044 + counter.labelPhase) * 3.8;
    const sx = ((counter.bobAnchor.x - camX) / viewW) * canvasWidth;
    const sy = ((counter.bobAnchor.y + bobWorldY - camY) / viewH) * canvasHeight;
    const isHovered = hoveredCounterId === counter.id;

    const sxPos = Math.round(sx);
    const syPos = Math.round(sy);
    dispCtx.save();
    dispCtx.lineJoin = 'round';
    dispCtx.lineWidth = Math.max(2.5, 3.4 * dpr);
    dispCtx.strokeStyle = isHovered ? '#0369A1' : '#1E3A5F';
    dispCtx.strokeText(counter.floatingLabel, sxPos, syPos);

    dispCtx.fillStyle = 'rgba(15, 23, 42, 0.3)';
    dispCtx.fillText(counter.floatingLabel, sxPos, syPos + Math.max(1, Math.round(1.5 * dpr)));

    dispCtx.fillStyle = isHovered
      ? '#FEF08A'
      : counter.id === 'clothing'
        ? '#FBCFE8'
        : counter.id === 'accessories'
          ? '#FEF9C3'
          : counter.id === 'pet'
            ? '#A7F3D0'
            : '#E0F2FE';
    dispCtx.fillText(counter.floatingLabel, sxPos, syPos);

    // Tiny subtle bobbing triangle pointer right beneath text
    const arrowY = Math.round(sy + 3 * dpr);
    const aw = Math.max(3, Math.round(4 * dpr));
    dispCtx.fillStyle = isHovered ? '#FEF08A' : '#FFFFFF';
    dispCtx.beginPath();
    dispCtx.moveTo(Math.round(sx - aw), arrowY);
    dispCtx.lineTo(Math.round(sx + aw), arrowY);
    dispCtx.lineTo(Math.round(sx), arrowY + aw);
    dispCtx.closePath();
    dispCtx.fill();
    dispCtx.restore();
  }

  dispCtx.restore();
}
