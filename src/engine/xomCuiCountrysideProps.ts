// Authentic Vietnamese countryside Pixel HD props for Xóm Củi:
// Giá treo cá khô, Dây phơi quần áo, Cây rơm vàng, Đống củi khô, Lu nước mưa,
// Nong phơi thóc/ớt, Xe đạp Phượng Hoàng, Bụi hoa dâm bụt HD, Giàn hoa giấy/tử đằng HD,
// Bồn hoa cẩm tú cầu / hướng dương / hoa hồng / bụi trúc HD, Giếng đá ong HD, Sạp trái cây HD, Hòn non bộ đèn đá HD.

type RGB = readonly [number, number, number];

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
    const x0 = Math.max(0, Math.floor(cx - rx));
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx));
    const y0 = Math.max(0, Math.floor(cy - ry));
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry));
    for (let py = y0; py <= y1; py++) {
      const dy = (py - cy) / Math.max(0.5, ry);
      for (let px = x0; px <= x1; px++) {
        const dx = (px - cx) / Math.max(0.5, rx);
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

function outlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#3B2214'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  rx: number,
  ry: number
) {
  ctx.save();
  ctx.fillStyle = 'rgba(26, 44, 22, 0.24)';
  ctx.beginPath();
  ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 1. GIÁ TREO CÁ KHÔ ("Giàn phơi cá ven sông / trước nhà") — 122 x 92
 */
export function buildFishDryingRackProp(variant: 'river' | 'yard' = 'river'): HTMLCanvasElement {
  const w = 122;
  const h = 92;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 8, 52, 7);

  for (const lx of [16, w - 22]) {
    ctx.fillStyle = '#4B3219';
    ctx.fillRect(lx + 4, 18, 5, h - 26);
    ctx.fillStyle = '#9D7B43';
    ctx.fillRect(lx + 5, 19, 3, h - 28);
  }

  for (const lx of [14, w - 20]) {
    outlineRect(ctx, lx, 14, 7, h - 22, '#C7A25E', '#4A3117');
    ctx.fillStyle = '#E0BF7B';
    ctx.fillRect(lx + 1, 15, 2, h - 24);
    ctx.fillStyle = '#6E4B23';
    ctx.fillRect(lx, 32, 7, 2);
    ctx.fillRect(lx, 54, 7, 2);
    ctx.fillRect(lx, 72, 7, 2);
  }

  outlineRect(ctx, 8, 22, w - 16, 6, '#C9A460', '#4A3117');
  ctx.fillStyle = '#E3C582';
  ctx.fillRect(9, 23, w - 18, 2);

  outlineRect(ctx, 10, 48, w - 20, 5, '#B89352', '#4A3117');
  ctx.fillStyle = '#D5B26E';
  ctx.fillRect(11, 49, w - 22, 2);

  const topFishXs = [26, 40, 54, 68, 82, 95];
  topFishXs.forEach((fx, idx) => {
    ctx.fillStyle = '#523B24';
    ctx.fillRect(fx, 27, 1, 4);
    const fishLen = idx % 2 === 0 ? 15 : 13;
    ctx.fillStyle = '#3D2212';
    ctx.fillRect(fx - 4, 31, 9, fishLen);
    ctx.fillRect(fx - 2, 30, 5, fishLen + 2);
    ctx.fillRect(fx - 3, 30 + fishLen, 7, 3);
    ctx.fillStyle = idx % 3 === 0 ? '#D89652' : '#C88446';
    ctx.fillRect(fx - 3, 32, 7, fishLen - 2);
    ctx.fillStyle = '#F2D29B';
    ctx.fillRect(fx, 32, 1, fishLen - 2);
    ctx.fillStyle = '#9D5B2C';
    ctx.fillRect(fx - 2, 35, 2, 1);
    ctx.fillRect(fx + 1, 35, 2, 1);
    ctx.fillRect(fx - 2, 39, 2, 1);
    ctx.fillRect(fx + 1, 39, 2, 1);
    ctx.fillStyle = '#B8763C';
    ctx.fillRect(fx - 2, 31 + fishLen, 5, 2);
  });

  const lowFishXs = [28, 43, 58];
  lowFishXs.forEach((fx) => {
    ctx.fillStyle = '#523B24';
    ctx.fillRect(fx, 52, 1, 3);
    ctx.fillStyle = '#3D2212';
    ctx.fillRect(fx - 3, 55, 7, 12);
    ctx.fillStyle = '#CE8F52';
    ctx.fillRect(fx - 2, 56, 5, 10);
    ctx.fillStyle = '#EFE0C4';
    ctx.fillRect(fx, 57, 1, 8);
  });

  ctx.fillStyle = '#523318';
  ctx.beginPath();
  ctx.ellipse(86, 59, 17, 9, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#CFA562';
  ctx.beginPath();
  ctx.ellipse(86, 59, 15, 7, -0.1, 0, Math.PI * 2);
  ctx.fill();
  for (const [dx, dy] of [
    [-7, -2],
    [1, -3],
    [-4, 2],
    [5, 1],
  ]) {
    ctx.fillStyle = '#6C7D87';
    ctx.fillRect(86 + dx, 59 + dy, 7, 3);
    ctx.fillStyle = '#CBD6DC';
    ctx.fillRect(86 + dx + 1, 59 + dy + 1, 5, 1);
  }

  if (variant === 'river') {
    outlineRect(ctx, 22, h - 22, 22, 14, '#BA8E4B', '#4A3117');
    ctx.fillStyle = '#8F642B';
    ctx.fillRect(24, h - 18, 18, 2);
    ctx.fillRect(24, h - 13, 18, 2);
    outlineRect(ctx, 50, h - 20, 12, 12, '#A8623B', '#422212');
    outlineRect(ctx, 52, h - 22, 8, 3, '#DFCCA8', '#422212');
  } else {
    outlineRect(ctx, 74, h - 21, 20, 13, '#BA8E4B', '#4A3117');
    ctx.fillStyle = '#8F642B';
    ctx.fillRect(76, h - 16, 16, 2);
  }

  return c;
}

/**
 * 2. DÂY PHƠI QUẦN ÁO NÔNG THÔN ("Sào phơi đồ") — 114 x 86
 */
export function buildClotheslineProp(): HTMLCanvasElement {
  const w = 114;
  const h = 86;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 7, 46, 6);

  for (const px of [10, w - 16]) {
    outlineRect(ctx, px, 10, 6, h - 16, '#BF9A56', '#4A3117');
    ctx.fillStyle = '#DEC07C';
    ctx.fillRect(px + 1, 11, 2, h - 18);
    ctx.fillStyle = '#6E4B23';
    ctx.fillRect(px, 28, 6, 2);
    ctx.fillRect(px, 52, 6, 2);
  }

  for (let rx = 15; rx <= w - 16; rx++) {
    const t = (rx - 15) / (w - 31);
    const sag = Math.round(Math.sin(t * Math.PI) * 5);
    ctx.fillStyle = '#4A3520';
    ctx.fillRect(rx, 17 + sag, 1, 2);
  }

  const drawPin = (x: number, y: number) => {
    ctx.fillStyle = '#7A4E28';
    ctx.fillRect(x, y - 3, 2, 5);
  };

  const s1y = 19;
  drawPin(25, s1y);
  drawPin(35, s1y);
  outlineRect(ctx, 21, s1y + 1, 18, 19, '#DF8B99', '#5A2A34');
  outlineRect(ctx, 17, s1y + 2, 5, 9, '#DF8B99', '#5A2A34');
  outlineRect(ctx, 38, s1y + 2, 5, 9, '#DF8B99', '#5A2A34');
  ctx.fillStyle = '#F2B8C2';
  ctx.fillRect(24, s1y + 3, 10, 4);
  ctx.fillStyle = '#B86472';
  ctx.fillRect(29, s1y + 4, 2, 13);

  const s2y = 21;
  drawPin(49, s2y);
  drawPin(58, s2y);
  outlineRect(ctx, 47, s2y + 1, 14, 9, '#3D4F63', '#1E2733');
  outlineRect(ctx, 47, s2y + 9, 6, 17, '#3D4F63', '#1E2733');
  outlineRect(ctx, 55, s2y + 9, 6, 17, '#3D4F63', '#1E2733');
  ctx.fillStyle = '#586E87';
  ctx.fillRect(49, s2y + 10, 2, 13);
  ctx.fillRect(57, s2y + 10, 2, 13);

  const s3y = 20;
  drawPin(68, s3y);
  drawPin(77, s3y);
  outlineRect(ctx, 66, s3y + 1, 13, 18, '#EFE9DB', '#3D2E24');
  for (let cy = s3y + 3; cy < s3y + 17; cy += 4) {
    for (let cx = 68; cx < 77; cx += 4) {
      ctx.fillStyle = '#4A3A31';
      ctx.fillRect(cx, cy, 2, 2);
    }
  }

  const s4y = 19;
  drawPin(86, s4y);
  drawPin(95, s4y);
  outlineRect(ctx, 83, s4y + 1, 15, 17, '#7EAEC7', '#2D4859');
  outlineRect(ctx, 80, s4y + 2, 4, 8, '#7EAEC7', '#2D4859');
  outlineRect(ctx, 97, s4y + 2, 4, 8, '#7EAEC7', '#2D4859');
  ctx.fillStyle = '#A8CFE3';
  ctx.fillRect(85, s4y + 3, 9, 4);

  outlineRect(ctx, 44, h - 22, 26, 15, '#C49854', '#4A3117');
  ctx.fillStyle = '#8F652A';
  ctx.fillRect(46, h - 17, 22, 2);
  ctx.fillRect(46, h - 12, 22, 2);
  outlineRect(ctx, 48, h - 26, 16, 6, '#E8DFC8', '#6E5A3E');
  ctx.fillStyle = '#D98989';
  ctx.fillRect(52, h - 25, 8, 3);

  return c;
}

/**
 * 3. CÂY RƠM VÀNG & GÀ MỔ THÓC ("Đống rơm quê") — 96 x 84
 */
export function buildHaystackProp(): HTMLCanvasElement {
  const w = 96;
  const h = 84;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, 46, h - 7, 36, 7);

  outlineRect(ctx, 43, 6, 6, 14, '#A88246', '#4A3117');

  const cx = 46;
  for (let y = 16; y <= h - 10; y++) {
    const t = (y - 16) / (h - 26);
    const halfW = Math.round(9 + Math.sin(t * Math.PI * 0.72) * 26);
    ctx.fillStyle = '#5E421B';
    ctx.fillRect(cx - halfW - 1, y, halfW * 2 + 2, 1);
    const col = y % 5 === 0 ? '#B88D3D' : y % 3 === 0 ? '#CFA44E' : '#DFB962';
    ctx.fillStyle = col;
    ctx.fillRect(cx - halfW, y, halfW * 2, 1);
    ctx.fillStyle = '#EDD07E';
    ctx.fillRect(cx - halfW + 1, y, Math.max(3, Math.round(halfW * 0.55)), 1);
    ctx.fillStyle = '#A87D32';
    ctx.fillRect(cx + Math.round(halfW * 0.45), y, Math.max(2, Math.round(halfW * 0.48)), 1);
  }

  for (const sx of [16, 26, 60, 72]) {
    ctx.fillStyle = '#DFB962';
    ctx.fillRect(sx, h - 12, 8, 3);
    ctx.fillStyle = '#B88D3D';
    ctx.fillRect(sx + 2, h - 10, 6, 2);
  }

  ctx.fillStyle = '#52341A';
  ctx.fillRect(74, 34, 3, 40);
  ctx.fillStyle = '#B8864B';
  ctx.fillRect(75, 35, 1, 38);
  ctx.fillStyle = '#7E8791';
  ctx.fillRect(71, 30, 9, 5);
  ctx.fillStyle = '#3B424A';
  ctx.fillRect(72, 26, 2, 5);
  ctx.fillRect(75, 25, 2, 6);
  ctx.fillRect(78, 26, 2, 5);

  outlineRect(ctx, 72, h - 19, 11, 8, '#F4EFE4', '#4A311E');
  outlineRect(ctx, 80, h - 23, 6, 6, '#F4EFE4', '#4A311E');
  ctx.fillStyle = '#D95448';
  ctx.fillRect(82, h - 25, 3, 2);
  ctx.fillStyle = '#E6A832';
  ctx.fillRect(85, h - 21, 3, 2);

  return c;
}

/**
 * 4. ĐỐNG CỦI KHÔ & THỚT CHẺ CỦI ("Góc củi Xóm Củi") — 82 x 60
 */
export function buildFirewoodStackProp(): HTMLCanvasElement {
  const w = 82;
  const h = 60;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 6, 36, 5);

  outlineRect(ctx, 8, 12, 5, h - 16, '#6E4626', '#361E0D');
  outlineRect(ctx, 48, 12, 5, h - 16, '#6E4626', '#361E0D');

  const rows = [
    { y: h - 17, count: 4, startX: 13 },
    { y: h - 25, count: 4, startX: 14 },
    { y: h - 33, count: 3, startX: 18 },
  ];
  for (const row of rows) {
    for (let i = 0; i < row.count; i++) {
      const lx = row.startX + i * 9;
      outlineRect(ctx, lx, row.y, 9, 9, '#8C5932', '#3B2010');
      ctx.fillStyle = '#E2BA7D';
      ctx.fillRect(lx + 2, row.y + 2, 5, 5);
      ctx.fillStyle = '#B8864D';
      ctx.fillRect(lx + 4, row.y + 4, 2, 2);
    }
  }

  outlineRect(ctx, 4, 10, 53, 8, '#C29A52', '#523819');
  ctx.fillStyle = '#DAB770';
  ctx.fillRect(6, 11, 49, 3);

  outlineRect(ctx, 58, h - 24, 16, 17, '#8E5A34', '#3B2010');
  ctx.fillStyle = '#DFBA7E';
  ctx.fillRect(60, h - 23, 12, 4);
  outlineRect(ctx, 63, h - 32, 7, 9, '#7A8694', '#27303A');
  outlineRect(ctx, 68, h - 39, 9, 4, '#B87E4B', '#3B2010');

  return c;
}

/**
 * 5. CỤM LU NƯỚC SÀNH & GÁO DỪA ("Lu nước mưa trước hiên") — 56 x 46
 */
export function buildWaterJarClusterProp(): HTMLCanvasElement {
  const w = 56;
  const h = 46;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, 28, h - 5, 22, 4);

  const drawJar = (cx: number, botY: number, jw: number, jh: number, withDipper: boolean) => {
    const x = Math.round(cx - jw / 2);
    const y = botY - jh;
    ctx.fillStyle = '#381C10';
    ctx.fillRect(x, y + 4, jw, jh - 6);
    ctx.fillRect(x + 2, y + 2, jw - 4, jh - 2);
    ctx.fillStyle = '#7E4226';
    ctx.fillRect(x + 1, y + 5, jw - 2, jh - 8);
    ctx.fillRect(x + 3, y + 3, jw - 6, jh - 4);
    ctx.fillStyle = '#A8623D';
    ctx.fillRect(x + 3, y + 6, 4, jh - 11);
    ctx.fillStyle = '#592B16';
    ctx.fillRect(x + 2, y + Math.round(jh * 0.45), jw - 4, 2);
    outlineRect(ctx, x + 3, y - 1, jw - 6, 4, '#A86B43', '#381C10');
    if (withDipper) {
      outlineRect(ctx, cx + 2, y - 4, 6, 4, '#6E4626', '#2E180B');
      ctx.fillStyle = '#A87D4B';
      ctx.fillRect(cx + 7, y - 6, 6, 2);
    }
  };

  drawJar(20, h - 5, 22, 26, true);
  drawJar(40, h - 4, 16, 20, false);
  return c;
}

/**
 * 6. CHÕNG TRE PHƠI NÔNG SẢN ("Nong phơi thóc & ớt đỏ") — 76 x 46
 */
export function buildDryingMatProp(cropType: 'rice' | 'chili' = 'rice'): HTMLCanvasElement {
  const w = 76;
  const h = 46;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 5, 32, 5);

  for (const lx of [12, w - 16]) {
    outlineRect(ctx, lx, 22, 4, h - 26, '#9B753D', '#4A3117');
  }
  outlineRect(ctx, 8, 22, w - 16, 6, '#BA9150', '#4A3117');

  for (const [tx, colA, colB] of [
    [25, '#DFB958', '#C89E3C'] as const,
    [52, cropType === 'chili' ? '#C94B3E' : '#E3C26B', cropType === 'chili' ? '#DF6B5A' : '#CCA244'] as const,
  ]) {
    ctx.fillStyle = '#4A3117';
    ctx.beginPath();
    ctx.ellipse(tx, 20, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#CFA562';
    ctx.beginPath();
    ctx.ellipse(tx, 20, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colA;
    ctx.beginPath();
    ctx.ellipse(tx, 20, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colB;
    ctx.fillRect(tx - 6, 19, 4, 2);
    ctx.fillRect(tx + 2, 18, 5, 2);
    ctx.fillRect(tx - 2, 21, 5, 2);
  }

  return c;
}

/**
 * 7. XE ĐẠP CỔ NÔNG THÔN ("Xe đạp Phượng Hoàng có giỏ mây") — 60 x 44
 */
export function buildVintageBicycleProp(): HTMLCanvasElement {
  const w = 60;
  const h = 44;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 4, 24, 3);

  const drawWheel = (cx: number, cy: number) => {
    ctx.strokeStyle = '#2B333B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#64748B';
    ctx.fillRect(cx - 1, cy - 7, 2, 14);
    ctx.fillRect(cx - 7, cy - 1, 14, 2);
  };

  drawWheel(15, h - 13);
  drawWheel(45, h - 13);

  ctx.fillStyle = '#2D5A47';
  ctx.fillRect(15, h - 14, 15, 2);
  ctx.fillRect(24, h - 26, 17, 2);
  ctx.fillRect(22, h - 27, 2, 14);
  ctx.fillRect(29, h - 14, 12, 2);
  ctx.fillRect(39, h - 30, 3, 17);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(37, h - 32, 7, 2);
  outlineRect(ctx, 43, h - 30, 9, 8, '#C89B58', '#4A3117');
  outlineRect(ctx, 19, h - 30, 8, 4, '#6E3B22', '#2E160B');
  ctx.fillStyle = '#475569';
  ctx.fillRect(11, h - 22, 11, 2);

  return c;
}

/**
 * 8. BỤI HOA DÂM BỤT PIXEL HD ("Bụi hoa dâm bụt rực rỡ") — 76 x 60 (38x30 -> 2x)
 */
export function buildHibiscusShrubProp(variant: 'red' | 'peach' = 'red'): HTMLCanvasElement {
  const gw = 38;
  const gh = 30;
  const g = new PixelGrid(gw, gh);

  g.ellipse(19, 26, 15, 3, [24, 52, 20], 70);

  const leafOut: RGB = [26, 62, 24];
  const leafDark: RGB = [44, 104, 40];
  const leafMid: RGB = [72, 142, 58];
  const leafBright: RGB = [110, 178, 76];

  const mask = new Uint8Array(gw * gh);
  const lobes: Array<[number, number, number, number]> = [
    [11, 20, 8, 6],
    [27, 20, 8, 6],
    [19, 15, 11, 8],
    [14, 13, 7, 5],
    [24, 13, 7, 5],
  ];

  for (const [bx, by, rx, ry] of lobes) {
    for (let y = Math.max(2, by - ry - 2); y <= Math.min(26, by + ry + 2); y++) {
      for (let x = Math.max(2, bx - rx - 2); x <= Math.min(gw - 3, bx + rx + 2); x++) {
        const dx = (x - bx) / rx;
        const dy = (y - by) / ry;
        const ang = Math.atan2(dy, dx);
        const serr = 1 + 0.14 * Math.sin(ang * 7 + bx);
        const d = Math.hypot(dx, dy) / serr;
        if (d <= 0.94 || (d <= 1.08 && hash2d(x, y) > 0.45)) {
          mask[y * gw + x] = 1;
        }
      }
    }
  }

  for (let y = 2; y < 27; y++) {
    for (let x = 2; x < gw - 2; x++) {
      if (mask[y * gw + x]) {
        const n = hash2d(x, y);
        const col =
          y < 13 && n > 0.3 ? leafBright : y < 19 ? (n > 0.48 ? leafMid : leafDark) : leafDark;
        g.px(x, y, col);
      } else if (
        mask[y * gw + x - 1] ||
        mask[y * gw + x + 1] ||
        mask[(y - 1) * gw + x] ||
        mask[(y + 1) * gw + x]
      ) {
        g.px(x, y, leafOut);
      }
    }
  }

  // Detailed 5-petal hibiscus blossoms + buds
  const petalDark: RGB = variant === 'red' ? [168, 28, 42] : [214, 86, 62];
  const petalMid: RGB = variant === 'red' ? [224, 58, 72] : [244, 128, 92];
  const petalHi: RGB = variant === 'red' ? [252, 132, 144] : [254, 184, 152];
  for (const [fx, fy] of [
    [10, 17],
    [16, 10],
    [23, 12],
    [28, 18],
    [19, 19],
  ]) {
    g.px(fx - 2, fy, petalDark);
    g.px(fx + 2, fy, petalDark);
    g.px(fx, fy - 2, petalHi);
    g.px(fx, fy + 2, petalDark);
    g.rect(fx - 1, fy - 1, 3, 3, petalMid);
    g.px(fx - 1, fy - 1, petalHi);
    g.px(fx, fy, [250, 204, 21]);
    g.px(fx + 1, fy - 1, [254, 249, 195]);
  }
  // Unopened flower buds
  g.rect(13, 15, 2, 1, petalDark);
  g.rect(25, 14, 2, 1, petalDark);

  return g.toScaledCanvas(2); // 76 x 60 Pixel HD
}

/**
 * 9. CỌC BUỘC THUYỀN & ĐÓ CÁ VEN SÔNG ("Bờ sông quê") — 68 x 52
 */
export function buildRiverMooringProp(): HTMLCanvasElement {
  const w = 68;
  const h = 52;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 5, 24, 4);

  for (const rx of [10, 15, 20, 54, 59]) {
    ctx.fillStyle = '#477D42';
    ctx.fillRect(rx, 14, 2, h - 18);
  }
  ctx.fillStyle = '#784A26';
  ctx.fillRect(14, 12, 4, 7);
  ctx.fillRect(54, 15, 4, 6);

  outlineRect(ctx, 27, 16, 8, h - 20, '#8A5630', '#381E0E');
  ctx.fillStyle = '#DFCCA4';
  ctx.fillRect(26, 28, 10, 3);
  ctx.fillRect(26, 32, 10, 2);

  outlineRect(ctx, 37, h - 18, 18, 11, '#B88D4B', '#4A3117');
  ctx.fillStyle = '#8F642B';
  ctx.fillRect(42, h - 17, 2, 9);
  ctx.fillRect(48, h - 17, 2, 9);

  return c;
}

/**
 * 10. BIỂN BÁO ĐẤT TRỐNG ("LÔ SỐ N") — 96 x 92
 */
export function buildPlotSignProp(lotNumber: number): HTMLCanvasElement {
  const w = 96;
  const h = 92;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  drawGroundShadow(ctx, w / 2, h - 7, 24, 5);

  outlineRect(ctx, 35, h - 17, 26, 11, '#9BA396', '#3A4238');
  ctx.fillStyle = '#CBD3C5';
  ctx.fillRect(37, h - 15, 22, 3);
  ctx.fillStyle = '#538D44';
  ctx.fillRect(30, h - 11, 6, 4);
  ctx.fillRect(60, h - 12, 7, 5);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(63, h - 13, 2, 2);

  outlineRect(ctx, 43, 36, 10, h - 50, '#8A5630', '#3B2010');
  ctx.fillStyle = '#B87B49';
  ctx.fillRect(45, 38, 3, h - 54);
  ctx.fillStyle = '#593319';
  ctx.fillRect(41, h - 24, 14, 3);

  outlineRect(ctx, 10, 18, w - 20, 34, '#D9AA66', '#4A2B14');
  ctx.fillStyle = '#F2CE8A';
  ctx.fillRect(12, 20, w - 24, 4);
  ctx.fillStyle = '#B88342';
  ctx.fillRect(12, 46, w - 24, 4);
  ctx.fillStyle = 'rgba(74, 43, 20, 0.25)';
  ctx.fillRect(14, 34, w - 28, 1);
  for (const [nx, ny] of [
    [14, 22],
    [w - 16, 22],
    [14, 46],
    [w - 16, 46],
  ]) {
    ctx.fillStyle = '#4A2B14';
    ctx.fillRect(nx, ny, 2, 2);
  }

  outlineRect(ctx, 6, 11, w - 12, 9, '#A64D34', '#3D190F');
  ctx.fillStyle = '#C86649';
  ctx.fillRect(8, 12, w - 16, 3);
  outlineRect(ctx, 12, 7, w - 24, 5, '#B85A3E', '#3D190F');

  ctx.save();
  ctx.font = 'bold 14px "Plus Jakarta Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255, 248, 225, 0.72)';
  ctx.fillText(`LÔ SỐ ${lotNumber}`, w / 2, 36.5);
  ctx.fillStyle = '#42200D';
  ctx.fillText(`LÔ SỐ ${lotNumber}`, w / 2, 35.5);
  ctx.restore();

  return c;
}

/**
 * 11. GIÀN HOA QUÊ PIXEL HD ("Giàn hoa giấy / Giàn chuông vàng / Giàn tử đằng") — 104 x 116 (52x58 -> 2x)
 */
export function buildFlowerTrellisProp(
  variant: 'bougainvillea' | 'yellow_bell' | 'wisteria' = 'bougainvillea'
): HTMLCanvasElement {
  const gw = 52;
  const gh = 58;
  const g = new PixelGrid(gw, gh);

  g.ellipse(26, 54, 21, 3, [24, 52, 20], 70);

  const woodOut: RGB = [52, 28, 14];
  const woodDark: RGB = [104, 60, 32];
  const woodMid: RGB = [148, 90, 48];
  const woodHi: RGB = [188, 124, 72];
  const stoneOut: RGB = [62, 70, 62];
  const stoneMid: RGB = [174, 184, 168];

  // Sturdy timber archway posts & diagonal cross lattice
  for (const px of [7, 41]) {
    g.rect(px - 1, 51, 6, 4, stoneOut);
    g.rect(px, 52, 4, 2, stoneMid);
    g.rect(px, 12, 4, 40, woodOut);
    g.rect(px + 1, 13, 2, 38, woodMid);
    g.rect(px + 1, 13, 1, 38, woodHi);
  }
  // Curved knee braces & back lattice slats
  g.line(10, 22, 16, 15, woodOut, 3);
  g.line(10, 22, 16, 15, woodMid, 1);
  g.line(42, 22, 36, 15, woodOut, 3);
  g.line(42, 22, 36, 15, woodMid, 1);
  g.rect(11, 24, 30, 1, woodDark);
  g.rect(11, 34, 30, 1, woodDark);
  for (let lx = 16; lx <= 36; lx += 10) {
    g.rect(lx, 15, 1, 22, woodDark);
  }

  // Overhead pergola cross-rafters
  g.rect(2, 10, 48, 5, woodOut);
  g.rect(3, 11, 46, 3, woodMid);
  for (let rx = 4; rx <= 46; rx += 6) {
    g.rect(rx, 8, 3, 3, woodHi);
  }

  // Mossy terracotta flower tubs flanking base + gnarled climbing vines
  for (const bx of [4, 39]) {
    g.rect(bx, 45, 9, 9, [66, 30, 18]);
    g.rect(bx + 1, 46, 7, 7, [188, 92, 54]);
    g.rect(bx + 1, 46, 7, 2, [224, 124, 82]);
    g.rect(bx + 2, 45, 5, 1, [68, 40, 22]);
    // Twisting vine trunk climbing up pillar
    for (let vy = 16; vy < 45; vy++) {
      const vx = bx + 4 + Math.round(Math.sin(vy * 0.35) * 1.4);
      g.px(vx, vy, [78, 50, 26]);
      g.px(vx + 1, vy, [114, 76, 42]);
    }
  }

  // Lush hash2d-dithered leafy pergola canopy & cascading side tendrils
  const leafOut: RGB = [26, 64, 26];
  const leafDark: RGB = [44, 104, 40];
  const leafMid: RGB = [76, 146, 58];
  const leafHi: RGB = [118, 190, 82];

  const cMask = new Uint8Array(gw * gh);
  const clusters: Array<[number, number, number, number]> = [
    [10, 8, 8, 5],
    [20, 7, 9, 6],
    [32, 7, 9, 6],
    [42, 8, 8, 5],
    [7, 17, 5, 8],
    [45, 17, 5, 8],
    [8, 28, 4, 8],
    [44, 28, 4, 8],
  ];
  for (const [cx, cy, rx, ry] of clusters) {
    for (let y = Math.max(1, cy - ry - 1); y <= Math.min(44, cy + ry + 1); y++) {
      for (let x = Math.max(1, cx - rx - 1); x <= Math.min(gw - 2, cx + rx + 1); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d <= 0.92 || (d <= 1.09 && hash2d(x, y) > 0.42)) {
          cMask[y * gw + x] = 1;
        }
      }
    }
  }
  for (let y = 1; y < 46; y++) {
    for (let x = 1; x < gw - 1; x++) {
      if (cMask[y * gw + x]) {
        const n = hash2d(x, y);
        g.px(x, y, y < 8 && n > 0.3 ? leafHi : n > 0.45 ? leafMid : leafDark);
      } else if (
        cMask[y * gw + x - 1] ||
        cMask[y * gw + x + 1] ||
        cMask[(y - 1) * gw + x] ||
        cMask[(y + 1) * gw + x]
      ) {
        g.px(x, y, leafOut);
      }
    }
  }

  // Abundant shaded blossom clusters + hanging flower garlands
  const fDark: RGB =
    variant === 'bougainvillea'
      ? [174, 24, 72]
      : variant === 'yellow_bell'
        ? [202, 138, 4]
        : [126, 34, 206];
  const fMid: RGB =
    variant === 'bougainvillea'
      ? [236, 62, 118]
      : variant === 'yellow_bell'
        ? [250, 204, 21]
        : [168, 85, 247];
  const fHi: RGB =
    variant === 'bougainvillea'
      ? [253, 164, 192]
      : variant === 'yellow_bell'
        ? [254, 249, 195]
        : [233, 213, 255];

  for (const [fx, fy] of [
    [9, 8],
    [16, 5],
    [24, 9],
    [32, 6],
    [40, 8],
    [13, 12],
    [29, 12],
    [44, 13],
    [7, 21],
    [9, 31],
    [44, 22],
    [43, 33],
    [20, 14],
    [35, 14],
  ]) {
    g.ellipse(fx, fy, 2.2, 2, fDark);
    g.rect(fx - 1, fy - 1, 2, 2, fMid);
    g.px(fx - 1, fy - 1, fHi);
  }
  // Tiny golden butterfly perched on top-right flowers
  g.px(37, 4, [250, 204, 21]);
  g.px(39, 4, [250, 204, 21]);
  g.px(38, 5, [74, 38, 16]);

  return g.toScaledCanvas(2); // 104 x 116 Pixel HD
}

/**
 * 12. CỤM BÓNG BAY, ĐỒ CHƠI & PHỤ KIỆN PIXEL HD QUANH TIỆM ĐỒ CHƠI & PHỤ KIỆN
 * - 'balloons_left': 84 x 120 (42x60 -> 2x)
 * - 'balloons_right': 76 x 116 (38x58 -> 2x)
 * - 'pinwheels_right': 92 x 104 (46x52 -> 2x), aligned at (1396, 696) for spinning pinwheel hubs!
 */
export function buildToyYardClusterProp(
  variant: 'balloons_left' | 'pinwheels_right' | 'balloons_right'
): HTMLCanvasElement {
  if (variant === 'balloons_left') {
    const gw = 42;
    const gh = 60;
    const g = new PixelGrid(gw, gh);
    g.ellipse(21, 56, 16, 3, [24, 52, 20], 70);

    // Lush 6-balloon pastel & glossy festive bouquet
    const balloons: Array<[number, number, RGB, RGB, RGB]> = [
      [8, 19, [190, 24, 93], [244, 114, 182], [252, 231, 243]],
      [19, 8, [2, 132, 199], [56, 189, 248], [224, 242, 254]],
      [31, 14, [202, 138, 4], [250, 204, 21], [254, 249, 195]],
      [13, 25, [124, 58, 237], [167, 139, 250], [237, 233, 254]],
      [25, 22, [22, 163, 74], [74, 222, 128], [220, 252, 231]],
      [34, 26, [225, 29, 72], [251, 113, 133], [255, 228, 230]],
    ];
    for (const [bx, by, dark, mid, hi] of balloons) {
      g.line(bx, by + 5, 19, 44, [120, 90, 62], 1);
      g.ellipse(bx, by, 5, 6, [48, 26, 18]);
      g.ellipse(bx, by, 4, 5, dark);
      g.ellipse(bx - 1, by - 1, 3, 4, mid);
      g.rect(bx - 2, by - 3, 1, 2, hi);
      g.px(bx, by + 5, mid);
    }

    // Painted wooden toy & ribbon gift chest on left
    g.rect(5, 46, 15, 10, [68, 36, 18]);
    g.rect(6, 47, 13, 8, [198, 134, 72]);
    g.rect(6, 47, 13, 3, [226, 168, 102]);
    g.rect(11, 49, 2, 2, [250, 204, 21]);

    // Stacked colorful ABC wooden blocks & pink ribbon box
    g.rect(20, 48, 8, 8, [58, 22, 16]);
    g.rect(21, 49, 6, 6, [224, 83, 72]);
    g.rect(28, 49, 8, 7, [24, 48, 68]);
    g.rect(29, 50, 6, 5, [78, 143, 184]);
    g.rect(23, 41, 8, 8, [131, 24, 67]);
    g.rect(24, 42, 6, 6, [244, 114, 182]);
    g.rect(26, 42, 2, 6, [250, 204, 21]);

    // Cute plush teddy bear sitting on chest
    g.rect(9, 40, 6, 6, [82, 44, 22]);
    g.rect(10, 41, 4, 4, [186, 128, 76]);
    g.rect(9, 35, 6, 5, [82, 44, 22]);
    g.rect(10, 36, 4, 3, [206, 148, 92]);
    g.px(9, 35, [166, 108, 60]);
    g.px(14, 35, [166, 108, 60]);
    g.px(11, 38, [252, 232, 202]);

    return g.toScaledCanvas(2); // 84 x 120 Pixel HD
  }

  if (variant === 'balloons_right') {
    const gw = 38;
    const gh = 58;
    const g = new PixelGrid(gw, gh);
    g.ellipse(19, 54, 14, 3, [24, 52, 20], 70);

    // 5 colorful accessory balloons rising from an outdoor accessory display pedestal
    const balloons: Array<[number, number, RGB, RGB, RGB]> = [
      [8, 17, [2, 132, 199], [56, 189, 248], [224, 242, 254]],
      [19, 8, [190, 24, 93], [244, 114, 182], [252, 231, 243]],
      [29, 16, [202, 138, 4], [250, 204, 21], [254, 249, 195]],
      [14, 24, [13, 148, 136], [45, 212, 191], [204, 251, 241]],
      [25, 25, [124, 58, 237], [167, 139, 250], [237, 233, 254]],
    ];
    for (const [bx, by, dark, mid, hi] of balloons) {
      g.line(bx, by + 5, 18, 42, [120, 90, 62], 1);
      g.ellipse(bx, by, 5, 6, [48, 26, 18]);
      g.ellipse(bx, by, 4, 5, dark);
      g.ellipse(bx - 1, by - 1, 3, 4, mid);
      g.rect(bx - 2, by - 3, 1, 2, hi);
      g.px(bx, by + 5, mid);
    }

    // Pastel-cream & wood boutique accessory display table
    g.rect(7, 42, 24, 13, [68, 36, 18]);
    g.rect(8, 43, 22, 11, [244, 232, 206]);
    g.rect(8, 43, 22, 3, [214, 164, 96]);
    g.rect(10, 48, 18, 4, [244, 114, 182]);
    // Displayed Crown + Pastel Bow Headband + Star Wand on table
    g.rect(10, 38, 6, 4, [68, 36, 18]);
    g.rect(11, 39, 4, 2, [250, 204, 21]);
    g.px(11, 38, [254, 240, 138]);
    g.px(14, 38, [254, 240, 138]);
    g.rect(20, 36, 2, 6, [120, 53, 15]);
    g.rect(19, 33, 4, 3, [250, 204, 21]);
    g.rect(25, 38, 5, 4, [190, 24, 93]);
    g.rect(26, 39, 3, 2, [252, 207, 232]);

    return g.toScaledCanvas(2); // 76 x 116 Pixel HD
  }

  // 'pinwheels_right' — 46x52 -> 92x104 Pixel HD
  // Native pinwheel stick tips sit cleanly at (10, 18), (19, 12), (28, 20)
  // which map to 2x offsets (+20, -68), (+38, -80), (+56, -64) from bottom-left (1396, 696)!
  const gw = 46;
  const gh = 52;
  const g = new PixelGrid(gw, gh);
  g.ellipse(24, 48, 19, 3, [24, 52, 20], 70);

  // Bamboo sticks rising from crate
  for (const [sx, topY] of [
    [10, 18],
    [19, 12],
    [28, 20],
  ]) {
    g.rect(sx, topY, 1, 41 - topY, [104, 68, 28]);
    g.px(sx, topY, [186, 134, 66]);
  }

  // Painted wooden display crate
  g.rect(6, 38, 24, 11, [68, 36, 18]);
  g.rect(7, 39, 22, 9, [196, 142, 74]);
  g.rect(7, 39, 22, 2, [228, 182, 108]);
  g.rect(8, 43, 20, 1, [128, 82, 38]);
  g.rect(12, 39, 2, 9, [152, 102, 48]);
  g.rect(22, 39, 2, 9, [152, 102, 48]);

  // Painted wooden rocking horse on right side
  g.rect(26, 46, 17, 2, [104, 34, 24]); // red rocker base
  g.px(25, 45, [104, 34, 24]);
  g.px(43, 45, [104, 34, 24]);
  g.rect(29, 42, 2, 4, [156, 104, 58]);
  g.rect(38, 42, 2, 4, [156, 104, 58]);
  g.rect(28, 37, 13, 6, [74, 42, 20]); // horse body
  g.rect(29, 38, 11, 4, [242, 214, 168]);
  g.rect(33, 37, 4, 3, [56, 132, 188]); // bright blue saddle
  g.rect(38, 32, 6, 6, [74, 42, 20]); // horse neck & head
  g.rect(39, 33, 4, 4, [242, 214, 168]);
  g.rect(37, 33, 2, 4, [214, 66, 56]); // crimson mane
  g.rect(26, 37, 2, 3, [214, 66, 56]); // tail
  g.px(41, 34, [42, 24, 14]); // eye

  return g.toScaledCanvas(2); // 92 x 104 Pixel HD
}

/**
 * 13. BỒN HOA & BỤI CÂY CẢNH PIXEL HD ĐA DẠNG:
 * - 'hydrangea' / 'lavender_sky': Cẩm tú cầu xanh tím & hồng (88 x 64)
 * - 'sunflower': Cụm hoa hướng dương rực rỡ & cúc vạn thọ (88 x 76)
 * - 'rose_garden' / 'rose_gold': Bồn hoa hồng & oải hương viền gạch (96 x 64)
 * - 'bamboo_clump': Bụi trúc cảnh vàng xanh & đá rêu (80 x 92)
 */
export type LushFloraVariant =
  | 'hydrangea'
  | 'sunflower'
  | 'rose_garden'
  | 'bamboo_clump'
  | 'rose_gold'
  | 'lavender_sky';

export function buildLushFlowerPatchProp(
  variant: LushFloraVariant = 'hydrangea'
): HTMLCanvasElement {
  const mode =
    variant === 'rose_gold'
      ? 'rose_garden'
      : variant === 'lavender_sky'
        ? 'hydrangea'
        : variant;

  if (mode === 'bamboo_clump') {
    const gw = 40;
    const gh = 46;
    const g = new PixelGrid(gw, gh);
    g.ellipse(20, 42, 14, 3, [24, 52, 20], 68);

    // Mossy base river rocks
    g.ellipse(14, 40, 6, 3, [68, 78, 68]);
    g.ellipse(14, 39, 5, 2, [136, 148, 134]);
    g.ellipse(27, 40, 5, 3, [68, 78, 68]);
    g.ellipse(27, 39, 4, 2, [148, 162, 144]);
    g.rect(12, 37, 4, 1, [82, 142, 62]);

    // 4 golden-green bamboo culms with distinct dark nodes
    const culms = [
      { x: 12, top: 10, lean: -1 },
      { x: 18, top: 4, lean: 0 },
      { x: 24, top: 6, lean: 1 },
      { x: 30, top: 12, lean: 2 },
    ];
    for (const c of culms) {
      for (let y = c.top; y <= 40; y++) {
        const cx = c.x + Math.round(((40 - y) / 34) * c.lean);
        const isNode = y % 7 === 0;
        g.px(cx - 1, y, [32, 64, 24]);
        g.px(cx + 2, y, [32, 64, 24]);
        g.px(cx, y, isNode ? [66, 98, 40] : [132, 186, 76]);
        g.px(cx + 1, y, isNode ? [52, 82, 32] : [96, 152, 54]);
      }
    }

    // Feathery hash2d bamboo leaf canopy tufts
    const leafOut: RGB = [26, 64, 24];
    const leafDark: RGB = [46, 108, 40];
    const leafMid: RGB = [78, 150, 58];
    const leafHi: RGB = [128, 198, 86];
    const mask = new Uint8Array(gw * gh);
    for (const [tx, ty, rx, ry] of [
      [11, 13, 7, 5],
      [18, 8, 8, 6],
      [26, 10, 8, 6],
      [31, 16, 6, 5],
      [19, 17, 9, 5],
    ]) {
      for (let y = Math.max(1, ty - ry); y <= Math.min(34, ty + ry); y++) {
        for (let x = Math.max(1, tx - rx); x <= Math.min(gw - 2, tx + rx); x++) {
          const d = Math.hypot((x - tx) / rx, (y - ty) / ry);
          if (d <= 0.88 || (d <= 1.08 && hash2d(x, y) > 0.44)) {
            mask[y * gw + x] = 1;
          }
        }
      }
    }
    for (let y = 1; y < 35; y++) {
      for (let x = 1; x < gw - 1; x++) {
        if (mask[y * gw + x]) {
          const n = hash2d(x, y);
          g.px(x, y, y < 11 && n > 0.3 ? leafHi : n > 0.46 ? leafMid : leafDark);
        } else if (
          mask[y * gw + x - 1] ||
          mask[y * gw + x + 1] ||
          mask[(y - 1) * gw + x] ||
          mask[(y + 1) * gw + x]
        ) {
          g.px(x, y, leafOut);
        }
      }
    }
    return g.toScaledCanvas(2); // 80 x 92 Pixel HD
  }

  if (mode === 'sunflower') {
    const gw = 44;
    const gh = 38;
    const g = new PixelGrid(gw, gh);
    g.ellipse(22, 34, 18, 3, [24, 52, 20], 68);

    // Timber planter curb & mossy soil
    g.rect(4, 27, 36, 8, [68, 36, 18]);
    g.rect(5, 28, 34, 6, [154, 98, 52]);
    g.rect(5, 28, 34, 2, [196, 134, 78]);
    g.rect(7, 26, 30, 3, [64, 114, 48]);

    // Stems & broad serrated sunflower foliage
    for (const [sx, topY] of [
      [10, 14],
      [17, 9],
      [25, 11],
      [33, 15],
      [21, 18],
    ]) {
      g.rect(sx, topY, 2, 27 - topY, [44, 102, 38]);
      g.rect(sx - 3, topY + 7, 3, 2, [74, 146, 56]);
      g.rect(sx + 2, topY + 9, 3, 2, [74, 146, 56]);
    }

    // 5 Vivid Pixel HD Sunflowers
    for (const [fx, fy] of [
      [10, 14],
      [17, 8],
      [26, 11],
      [34, 15],
      [21, 18],
    ]) {
      g.ellipse(fx, fy, 4.4, 4.2, [120, 62, 12]); // outer petal shadow
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const px = fx + Math.round(Math.cos(ang) * 3.1);
        const py = fy + Math.round(Math.sin(ang) * 2.9);
        g.px(px, py, a % 2 === 0 ? [250, 204, 21] : [245, 158, 11]);
      }
      g.ellipse(fx, fy, 2.2, 2.2, [92, 46, 14]);
      g.px(fx, fy, [148, 86, 36]);
    }
    // Small orange marigolds at lower edge
    for (const [mx, my] of [
      [13, 25],
      [28, 25],
    ]) {
      g.rect(mx - 1, my - 1, 3, 3, [249, 115, 22]);
      g.px(mx, my, [254, 240, 138]);
    }
    return g.toScaledCanvas(2); // 88 x 76 Pixel HD
  }

  if (mode === 'rose_garden') {
    const gw = 48;
    const gh = 32;
    const g = new PixelGrid(gw, gh);
    g.ellipse(24, 28, 21, 3, [24, 52, 20], 68);

    // Warm brick-curbed village garden bed
    g.rect(3, 20, 42, 9, [78, 34, 22]);
    g.rect(4, 21, 40, 7, [186, 98, 72]);
    g.rect(4, 21, 40, 2, [224, 140, 112]);
    for (let bx = 10; bx < 42; bx += 7) {
      g.rect(bx, 22, 1, 6, [122, 56, 38]);
    }

    // Lush fern & rose bush foliage bed
    const mask = new Uint8Array(gw * gh);
    for (const [cx, cy, rx, ry] of [
      [13, 17, 9, 6],
      [24, 14, 11, 7],
      [35, 17, 9, 6],
    ]) {
      for (let y = Math.max(3, cy - ry); y <= Math.min(22, cy + ry); y++) {
        for (let x = Math.max(3, cx - rx); x <= Math.min(gw - 4, cx + rx); x++) {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d <= 0.9 || (d <= 1.1 && hash2d(x, y) > 0.45)) mask[y * gw + x] = 1;
        }
      }
    }
    for (let y = 3; y <= 23; y++) {
      for (let x = 3; x <= gw - 4; x++) {
        if (mask[y * gw + x]) {
          const n = hash2d(x, y);
          g.px(x, y, y < 12 && n > 0.35 ? [108, 176, 72] : n > 0.45 ? [66, 134, 52] : [40, 92, 36]);
        } else if (
          mask[y * gw + x - 1] ||
          mask[y * gw + x + 1] ||
          mask[(y - 1) * gw + x] ||
          mask[(y + 1) * gw + x]
        ) {
          g.px(x, y, [24, 58, 22]);
        }
      }
    }

    // Crimson & cream roses + violet sage spikes
    for (const [rx, ry, dark, mid, hi] of [
      [11, 16, [159, 18, 57], [225, 29, 72], [253, 164, 175]] as const,
      [20, 11, [180, 83, 9], [253, 230, 138], [255, 251, 235]] as const,
      [28, 13, [159, 18, 57], [244, 63, 94], [254, 205, 211]] as const,
      [36, 16, [159, 18, 57], [225, 29, 72], [253, 164, 175]] as const,
      [16, 18, [180, 83, 9], [254, 240, 138], [255, 255, 255]] as const,
    ]) {
      g.ellipse(rx, ry, 2.5, 2.2, dark);
      g.rect(rx - 1, ry - 1, 2, 2, mid);
      g.px(rx - 1, ry - 1, hi);
    }
    for (const lx of [23, 32]) {
      g.rect(lx, 6, 2, 5, [168, 85, 247]);
      g.px(lx, 6, [233, 213, 255]);
    }
    return g.toScaledCanvas(2); // 96 x 64 Pixel HD
  }

  // 'hydrangea' (default) — 44x32 -> 88x64 Pixel HD
  const gw = 44;
  const gh = 32;
  const g = new PixelGrid(gw, gh);
  g.ellipse(22, 28, 18, 3, [24, 52, 20], 68);

  // Mossy stone-and-timber border
  g.rect(4, 21, 36, 8, [62, 70, 62]);
  g.rect(5, 22, 34, 6, [164, 174, 158]);
  g.rect(5, 22, 34, 2, [202, 212, 196]);

  const mask = new Uint8Array(gw * gh);
  for (const [cx, cy, rx, ry] of [
    [13, 17, 8, 6],
    [22, 13, 10, 7],
    [31, 17, 8, 6],
  ]) {
    for (let y = Math.max(3, cy - ry); y <= Math.min(22, cy + ry); y++) {
      for (let x = Math.max(3, cx - rx); x <= Math.min(gw - 4, cx + rx); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d <= 0.9 || (d <= 1.1 && hash2d(x, y) > 0.44)) mask[y * gw + x] = 1;
      }
    }
  }
  for (let y = 3; y <= 23; y++) {
    for (let x = 3; x <= gw - 4; x++) {
      if (mask[y * gw + x]) {
        const n = hash2d(x, y);
        g.px(x, y, y < 12 && n > 0.35 ? [96, 168, 72] : n > 0.45 ? [58, 126, 52] : [36, 84, 34]);
      } else if (
        mask[y * gw + x - 1] ||
        mask[y * gw + x + 1] ||
        mask[(y - 1) * gw + x] ||
        mask[(y + 1) * gw + x]
      ) {
        g.px(x, y, [22, 54, 22]);
      }
    }
  }

  // Lush multi-petal hydrangea pom-poms (periwinkle blue, sky blue & soft pink)
  for (const [hx, hy, dark, mid, hi] of [
    [12, 15, [55, 48, 163], [96, 165, 250], [219, 234, 254]] as const,
    [22, 10, [109, 40, 217], [167, 139, 250], [243, 232, 255]] as const,
    [32, 15, [190, 24, 93], [244, 114, 182], [252, 231, 243]] as const,
    [19, 17, [3, 105, 161], [56, 189, 248], [224, 242, 254]] as const,
    [27, 17, [109, 40, 217], [192, 132, 252], [250, 245, 255]] as const,
  ]) {
    g.ellipse(hx, hy, 3.6, 3.2, dark);
    g.ellipse(hx - 0.5, hy - 0.5, 2.8, 2.4, mid);
    g.px(hx - 1, hy - 1, hi);
    g.px(hx + 1, hy - 1, hi);
    g.px(hx, hy, [254, 249, 195]);
  }

  return g.toScaledCanvas(2); // 88 x 64 Pixel HD
}

/**
 * 14. GIẾNG LÀNG ĐÁ ONG PIXEL HD ("Giếng nước đá ong mái lá") — 112 x 108 (56x54 -> 2x)
 */
export function buildStoneVillageWellProp(): HTMLCanvasElement {
  const gw = 56;
  const gh = 54;
  const g = new PixelGrid(gw, gh);

  g.ellipse(28, 49, 24, 4, [24, 52, 20], 68);

  const stoneOut: RGB = [60, 68, 60];
  const stoneDark: RGB = [132, 142, 130];
  const stoneMid: RGB = [174, 184, 170];
  const stoneHi: RGB = [212, 222, 206];
  const latOut: RGB = [68, 32, 18];
  const latDark: RGB = [126, 68, 40];
  const latMid: RGB = [166, 98, 60];
  const latHi: RGB = [202, 128, 84];

  // Cobblestone well apron
  g.ellipse(28, 46, 22, 6, stoneOut);
  g.ellipse(28, 45, 21, 5, stoneMid);
  g.ellipse(28, 44, 19, 4, stoneHi);

  // Laterite stone ("Đá ong") cylinder rim + water
  g.rect(14, 30, 28, 16, latOut);
  g.rect(15, 31, 26, 14, latMid);
  g.rect(16, 31, 10, 14, latHi);
  g.rect(34, 31, 7, 14, latDark);
  // Textured laterite block mortar lines
  for (const ry of [35, 40]) {
    g.rect(15, ry, 26, 1, latOut);
  }
  for (const rx of [22, 31]) {
    g.rect(rx, 31, 1, 4, latOut);
    g.rect(rx + 4, 36, 1, 4, latOut);
  }
  // Well rim + cool jade water shimmer inside
  g.ellipse(28, 30, 14, 4, latOut);
  g.ellipse(28, 30, 12, 3, latHi);
  g.ellipse(28, 30, 10, 2, [42, 122, 142]);
  g.rect(23, 29, 6, 1, [142, 222, 238]);
  // Moss flecks on stone well base
  g.rect(16, 42, 5, 2, [74, 136, 56]);
  g.rect(35, 43, 5, 2, [74, 136, 56]);

  // Wooden canopy posts & rope windlass bucket
  for (const px of [11, 42]) {
    g.rect(px, 14, 3, 30, [52, 28, 14]);
    g.rect(px + 1, 15, 1, 28, [164, 102, 54]);
  }
  g.rect(14, 19, 28, 2, [78, 44, 22]); // pulley crossbar
  g.rect(27, 20, 1, 7, [212, 186, 132]); // rope
  g.rect(24, 25, 7, 6, [54, 30, 14]); // wooden bucket
  g.rect(25, 26, 5, 4, [188, 128, 66]);
  g.rect(25, 27, 5, 1, [98, 56, 26]);

  // Pitched terracotta-cedar wellhead gable roof
  for (let r = 0; r < 10; r++) {
    const ry = 5 + r;
    const hw = 10 + Math.round(r * 1.4);
    g.rect(28 - hw - 1, ry, hw * 2 + 2, 1, [66, 24, 16]);
    g.rect(28 - hw, ry, hw * 2, 1, r % 2 === 0 ? [196, 86, 62] : [168, 66, 46]);
    if (r % 3 === 0) g.rect(28 - hw + 1, ry, hw, 1, [224, 118, 92]);
  }
  g.rect(17, 4, 22, 2, [242, 232, 208]); // white ridge beam

  // Tiny wild daisies growing beside base stones
  g.rect(9, 44, 3, 2, [68, 132, 52]);
  g.px(10, 43, [255, 255, 255]);
  g.rect(44, 44, 3, 2, [68, 132, 52]);
  g.px(45, 43, [250, 204, 21]);

  return g.toScaledCanvas(2); // 112 x 108 Pixel HD
}

/**
 * 15. SẠP TRÁI CÂY QUÊ PIXEL HD ("Sạp tre dưa hấu, bưởi, thanh long & chuối") — 96 x 76 (48x38 -> 2x)
 */
export function buildFruitStallBasketProp(): HTMLCanvasElement {
  const gw = 48;
  const gh = 38;
  const g = new PixelGrid(gw, gh);

  g.ellipse(24, 34, 20, 3, [24, 52, 20], 68);

  const woodOut: RGB = [62, 34, 16];
  const bamMid: RGB = [194, 152, 84];
  const bamHi: RGB = [226, 188, 118];
  const bamDark: RGB = [138, 98, 46];

  // Rustic bamboo produce table legs & slatted top
  for (const lx of [7, 38]) {
    g.rect(lx, 20, 3, 14, woodOut);
    g.rect(lx + 1, 21, 1, 12, bamMid);
  }
  g.rect(5, 19, 38, 7, woodOut);
  g.rect(6, 20, 36, 5, bamMid);
  g.rect(6, 20, 36, 2, bamHi);
  g.rect(8, 28, 32, 2, bamDark);

  // Basket 1 (Left): Striped round green watermelons ("Dưa hấu")
  g.rect(6, 15, 13, 6, woodOut);
  g.rect(7, 16, 11, 4, [186, 138, 72]);
  for (const [wx, wy] of [
    [10, 14],
    [15, 14],
    [12, 11],
  ]) {
    g.ellipse(wx, wy, 3.2, 2.8, [22, 68, 30]);
    g.ellipse(wx, wy, 2.4, 2.1, [54, 142, 62]);
    g.px(wx - 1, wy - 1, [126, 208, 114]);
    g.px(wx + 1, wy, [26, 86, 36]);
  }

  // Basket 2 (Middle): Golden pomelos & bright yellow banana bunch ("Bưởi & Chuối")
  g.rect(19, 15, 12, 6, woodOut);
  g.rect(20, 16, 10, 4, [186, 138, 72]);
  // Yellow bananas
  for (const [bx, by] of [
    [21, 13],
    [23, 12],
    [25, 13],
  ]) {
    g.rect(bx, by, 2, 4, [250, 204, 21]);
    g.px(bx, by, [254, 249, 195]);
  }
  // Golden pomelos
  g.ellipse(28, 13, 2.5, 2.4, [132, 156, 34]);
  g.px(27, 12, [217, 249, 157]);

  // Basket 3 (Right): Crimson dragon fruits ("Thanh long đỏ")
  g.rect(32, 15, 11, 6, woodOut);
  g.rect(33, 16, 9, 4, [186, 138, 72]);
  for (const [dx, dy] of [
    [35, 13],
    [39, 13],
    [37, 11],
  ]) {
    g.ellipse(dx, dy, 2.4, 2.4, [136, 19, 55]);
    g.ellipse(dx, dy, 1.7, 1.7, [225, 29, 72]);
    g.px(dx - 1, dy - 1, [132, 204, 22]); // green dragonfruit scale tip
  }

  // Ground wicker basket overflowing with extra oranges under table
  g.rect(18, 27, 12, 7, woodOut);
  g.rect(19, 28, 10, 5, [176, 128, 64]);
  g.px(21, 27, [249, 115, 22]);
  g.px(24, 27, [251, 146, 60]);
  g.px(27, 27, [249, 115, 22]);

  return g.toScaledCanvas(2); // 96 x 76 Pixel HD
}

/**
 * 16. HÒN NON BỘ MINI & ĐÈN ĐÁ SÂN VƯỜN PIXEL HD ("Non bộ đá rêu & đèn đá") — 88 x 88 (44x44 -> 2x)
 */
export function buildRockeryLanternProp(): HTMLCanvasElement {
  const gw = 44;
  const gh = 44;
  const g = new PixelGrid(gw, gh);

  g.ellipse(22, 40, 17, 3, [24, 52, 20], 68);

  const stOut: RGB = [52, 60, 56];
  const stDark: RGB = [108, 122, 116];
  const stMid: RGB = [152, 168, 158];
  const stHi: RGB = [196, 210, 198];

  // Mossy rock base basin + tiny water pool glint
  g.ellipse(22, 36, 15, 6, stOut);
  g.ellipse(22, 35, 14, 5, stMid);
  g.ellipse(17, 35, 8, 3, [56, 146, 168]);
  g.rect(14, 34, 4, 1, [186, 230, 253]);

  // Sculpted limestone crag peak on left
  g.ellipse(14, 27, 6, 8, stOut);
  g.ellipse(14, 26, 5, 7, stDark);
  g.ellipse(13, 24, 3, 5, stMid);
  g.px(12, 21, stHi);
  // Moss tufts on rock peak
  g.rect(11, 22, 4, 2, [68, 134, 52]);
  g.rect(16, 27, 3, 2, [96, 168, 72]);

  // Carved stone garden lantern ("Đèn đá") on right side
  g.rect(26, 28, 9, 8, stOut); // pedestal
  g.rect(27, 29, 7, 6, stMid);
  g.rect(28, 22, 5, 6, stOut); // glowing fire chamber
  g.rect(29, 23, 3, 4, [254, 240, 138]);
  g.px(30, 24, [255, 255, 255]);
  // Flared stone pagoda cap
  g.rect(24, 19, 13, 3, stOut);
  g.rect(25, 20, 11, 1, stHi);
  g.rect(27, 16, 7, 3, stOut);
  g.rect(28, 17, 5, 2, stMid);
  g.rect(29, 14, 3, 2, stOut);
  g.px(30, 15, stHi);

  // Ornamental ferns & pink flower around rockery rim
  for (const [fx, fy] of [
    [6, 34],
    [9, 37],
    [35, 36],
  ]) {
    g.ellipse(fx, fy, 3, 2, [44, 108, 42]);
    g.px(fx, fy - 1, [118, 192, 82]);
  }
  g.rect(35, 34, 2, 2, [244, 114, 182]);

  return g.toScaledCanvas(2); // 88 x 88 Pixel HD
}

/**
 * 17. LINH VẬT HƯƠU CAO CỔ ĐÓN KHÁCH TIỆM ĐỒ CHƠI PIXEL HD — 84 x 124 (42x62 -> 2x)
 */
export function buildGiraffeMascotProp(): HTMLCanvasElement {
  const gw = 42;
  const gh = 62;
  const g = new PixelGrid(gw, gh);

  const out: RGB = [62, 34, 18];
  const furDark: RGB = [208, 142, 42];
  const furMid: RGB = [244, 186, 68];
  const furHi: RGB = [253, 224, 128];
  const cream: RGB = [254, 245, 222];
  const spot: RGB = [148, 72, 28];
  const hoof: RGB = [78, 48, 32];
  const redMid: RGB = [220, 48, 56];
  const redHi: RGB = [252, 165, 165];

  // Ground shadow & carved wooden/stone welcome pedestal
  g.ellipse(21, 58, 15, 3, [24, 52, 20], 72);
  g.rect(8, 50, 26, 8, [68, 40, 22]);
  g.rect(9, 51, 24, 6, [174, 116, 62]);
  g.rect(9, 51, 24, 2, [216, 162, 102]);
  g.rect(12, 54, 18, 2, [250, 204, 21]); // brass name plate on plinth

  // Hind legs & front legs standing neatly on plinth
  for (const lx of [14, 23]) {
    g.rect(lx, 41, 5, 10, out);
    g.rect(lx + 1, 41, 3, 8, furMid);
    g.rect(lx + 1, 49, 3, 2, hoof);
  }
  // Cute curled tail with dark tuft
  g.line(12, 39, 9, 44, out, 2);
  g.px(10, 43, furDark);
  g.rect(8, 44, 3, 3, spot);

  // Chubby plush giraffe torso
  g.ellipse(19, 36, 8, 7, out);
  g.ellipse(19, 36, 7, 6, furMid);
  g.ellipse(21, 37, 4.5, 4.5, cream); // cream tummy
  g.ellipse(16, 34, 2, 2, spot);
  g.ellipse(15, 38, 1.5, 1.5, spot);
  g.px(18, 31, furHi);

  // Welcoming waving left arm & right arm holding mini balloon/bell
  g.line(25, 34, 32, 28, out, 4);
  g.line(25, 34, 32, 28, furMid, 2);
  g.rect(31, 26, 3, 3, hoof);
  // Left arm holding tiny welcome pennant sign
  g.line(13, 35, 9, 31, out, 4);
  g.line(13, 35, 9, 31, furMid, 2);
  g.rect(6, 20, 2, 22, [104, 64, 30]); // pennant pole
  g.rect(2, 21, 9, 6, [47, 77, 102]);
  g.rect(3, 22, 7, 4, [252, 235, 159]);
  g.rect(4, 23, 5, 2, [220, 48, 56]); // cute heart emblem on welcome flag

  // Tall spotted giraffe neck
  g.rect(16, 17, 7, 17, out);
  g.rect(17, 17, 5, 16, furMid);
  g.rect(17, 17, 2, 15, furHi);
  g.rect(19, 20, 2, 3, spot);
  g.rect(18, 25, 2, 3, spot);
  // Short chestnut mane ridges along back of neck
  for (let my = 18; my <= 29; my += 3) {
    g.rect(14, my, 2, 2, spot);
  }

  // Cheerful crimson ribbon bowtie at collar
  g.rect(15, 29, 9, 4, out);
  g.rect(16, 30, 3, 2, redMid);
  g.rect(20, 30, 3, 2, redMid);
  g.px(19, 30, redHi);

  // Friendly Giraffe Head, Ears, Ossicones & Expressive Smile
  // Ossicones (giraffe horns)
  for (const hx of [17, 22]) {
    g.rect(hx, 6, 2, 5, out);
    g.px(hx + 1, 7, furMid);
    g.rect(hx - 1, 4, 3, 3, spot);
    g.px(hx, 5, furHi);
  }
  // Floppy ears
  g.rect(12, 11, 4, 3, out);
  g.rect(13, 12, 2, 1, furHi);
  g.rect(24, 11, 4, 3, out);
  g.rect(25, 12, 2, 1, furHi);

  // Main head & cream snout
  g.ellipse(20, 14, 6.5, 5.5, out);
  g.ellipse(20, 14, 5.5, 4.5, furMid);
  g.ellipse(20, 12, 3.5, 2, furHi);
  g.ellipse(22, 16, 4.8, 3.2, out);
  g.ellipse(22, 16, 3.8, 2.3, cream);
  // Bright friendly eyes & rosy cheeks
  g.rect(18, 12, 2, 2, [24, 16, 12]);
  g.px(18, 12, [255, 255, 255]);
  g.rect(23, 12, 2, 2, [24, 16, 12]);
  g.px(23, 12, [255, 255, 255]);
  g.px(16, 15, [244, 142, 152]);
  // Cute nostrils & warm smile
  g.px(21, 15, spot);
  g.px(24, 15, spot);
  g.rect(20, 17, 4, 1, [168, 72, 62]);

  return g.toScaledCanvas(2); // 84 x 124 Pixel HD
}

/**
 * 18. GIÀN CẦN CÂU NHIỀU MÀU THANH MẢNH PIXEL HD — 136 x 88 (native 1x Pixel HD)
 */
export function buildHorizontalFishingRodRackProp(): HTMLCanvasElement {
  const gw = 136;
  const gh = 88;
  const g = new PixelGrid(gw, gh);

  const out: RGB = [46, 25, 13];
  const woodDeep: RGB = [96, 56, 28];
  const woodMid: RGB = [152, 96, 48];
  const woodHi: RGB = [206, 146, 86];
  const brass: RGB = [234, 179, 8];
  const brassHi: RGB = [254, 240, 138];
  const stoneOut: RGB = [52, 58, 54];
  const stoneMid: RGB = [148, 160, 152];
  const stoneHi: RGB = [194, 206, 198];
  const silver: RGB = [226, 232, 240];
  const reelDark: RGB = [30, 41, 59];

  // Soft ground contact shadow
  g.ellipse(68, 82, 56, 4.5, [22, 48, 18], 76);

  // Slim open-frame timber uprights (no solid wood backing board so grass shows cleanly behind rods)
  for (const px of [27, 104]) {
    // Compact stone/iron anchor footing
    g.rect(px - 2, 77, 9, 6, stoneOut);
    g.rect(px - 1, 78, 7, 4, stoneMid);
    g.rect(px - 1, 78, 7, 1, stoneHi);

    // Slim 5px-total vertical post (1px dark outline + 3px shaded walnut timber)
    g.rect(px, 12, 5, 66, out);
    g.rect(px + 1, 13, 3, 64, woodMid);
    g.rect(px + 1, 13, 1, 64, woodHi);
    g.rect(px + 3, 13, 1, 64, woodDeep);

    // Subtle carved finial cap
    g.rect(px - 1, 10, 7, 3, out);
    g.rect(px, 11, 5, 1, woodHi);
  }

  // Minimalist slim top crossbar & lower stretcher rail (only 4px tall total)
  g.rect(20, 14, 96, 4, out);
  g.rect(21, 15, 94, 2, woodMid);
  g.rect(21, 15, 94, 1, woodHi);

  g.rect(27, 72, 82, 4, out);
  g.rect(28, 73, 80, 2, woodDeep);
  g.rect(28, 73, 80, 1, woodMid);

  // Delicate joinery corner gussets at top & bottom corners
  for (const [bx, dir] of [
    [32, 1],
    [103, -1],
  ] as const) {
    for (let i = 0; i < 4; i++) {
      g.px(bx + dir * i, 18 + (3 - i), out);
      g.px(bx + dir * i, 71 - (3 - i), out);
    }
  }

  // 6 Vivid Tapered Pixel HD Fishing Rods spaced cleanly apart so grass breathes between every rod
  const rodPalette: Array<[RGB, RGB, RGB, boolean]> = [
    [[185, 28, 28], [239, 68, 68], [254, 202, 202], true], // Ruby Crimson
    [[15, 118, 110], [20, 184, 166], [153, 246, 228], false], // Jade Aqua
    [[29, 78, 216], [59, 130, 246], [191, 219, 254], true], // Cobalt Blue
    [[180, 83, 9], [245, 158, 11], [254, 243, 199], false], // Golden Bamboo
    [[21, 128, 61], [34, 197, 94], [187, 247, 208], true], // Emerald Green
    [[190, 24, 93], [244, 114, 182], [252, 231, 243], false], // Sakura Coral
  ];

  rodPalette.forEach(([dark, mid, hi, gripLeft], idx) => {
    const ry = 23 + idx * 8;

    // Tiny brass cradle pegs holding the rod on the two slim uprights
    g.rect(26, ry + 1, 7, 2, out);
    g.rect(27, ry + 1, 5, 1, brass);
    g.rect(103, ry + 1, 7, 2, out);
    g.rect(104, ry + 1, 5, 1, brass);

    const buttX = gripLeft ? 10 : 125;
    const dir = gripLeft ? 1 : -1;

    // Tapered Pixel HD rod shaft:
    // Segment 1 (Butt -> mid-blank, 66px): 3px tall (outline + highlight + deep shade)
    // Segment 2 (Mid-upper -> taper, 28px): 2px tall
    // Segment 3 (Flexible whip tip, 20px): crisp 1px colored tip + silver tip-top ring
    const seg1Start = gripLeft ? 12 : 58;
    const seg1Len = 66;
    const seg2Start = gripLeft ? 78 : 30;
    const seg2Len = 28;
    const seg3Start = gripLeft ? 106 : 12;
    const seg3Len = 18;

    // Outline behind rod segments (subtle 1px dark edge)
    g.rect(seg1Start - 1, ry - 1, seg1Len + 1, 4, out);
    g.rect(seg2Start, ry, seg2Len, 3, out);
    g.rect(seg3Start, ry, seg3Len, 2, out);

    // Main rod blank colors
    g.rect(seg1Start, ry, seg1Len, 1, hi);
    g.rect(seg1Start, ry + 1, seg1Len, 1, dark);
    g.rect(seg2Start, ry, seg2Len, 1, mid);
    g.rect(seg2Start, ry + 1, seg2Len, 1, dark);
    g.rect(seg3Start, ry, seg3Len, 1, mid);
    g.rect(gripLeft ? seg3Start + 6 : seg3Start, ry, seg3Len - 6, 1, hi);

    // Bright tip-top guide ring at rod tip
    const tipX = gripLeft ? seg3Start + seg3Len - 1 : seg3Start;
    g.px(tipX, ry - 1, silver);
    g.px(tipX, ry, brassHi);

    // Metallic line-guide rings spaced along blank
    for (const offset of [34, 56, 78, 96]) {
      const gx = buttX + dir * offset;
      g.px(gx, ry - 1, silver);
      g.px(gx, ry - 2, out);
    }

    // Cork handle grip, EVA butt cap & brass reel-seat trim
    const gripStart = gripLeft ? 11 : 104;
    g.rect(gripStart - 1, ry - 1, 22, 4, out);
    g.rect(gripStart, ry, 20, 2, [218, 174, 112]); // cork base
    g.rect(gripStart + 2, ry, 16, 1, [242, 206, 150]); // cork highlight
    // Dark EVA butt pommel cap
    const evaX = gripLeft ? gripStart : gripStart + 16;
    g.rect(evaX, ry, 4, 2, reelDark);
    // Gold winding check ring at front of grip
    const ringX = gripLeft ? gripStart + 19 : gripStart;
    g.rect(ringX, ry, 1, 2, brassHi);

    // Detailed compact spinning reel hanging neatly below reel seat
    const reelX = gripLeft ? gripStart + 13 : gripStart + 2;
    g.rect(reelX, ry + 2, 5, 4, out);
    g.rect(reelX + 1, ry + 2, 3, 3, reelDark);
    g.rect(reelX + 1, ry + 3, 2, 1, brass); // gold spool rim
    g.px(reelX + 2, ry + 2, silver); // bail glint
    g.px(reelX + (gripLeft ? 5 : -1), ry + 3, silver); // crank knob
  });

  // Compact low-profile tackle tray & mini bobber pot centered beneath lower rail
  g.rect(48, 74, 24, 9, out);
  g.rect(49, 75, 22, 7, [178, 122, 62]);
  g.rect(49, 75, 22, 2, [214, 158, 92]);
  g.rect(58, 76, 4, 2, brassHi); // brass clasp
  g.rect(52, 78, 4, 2, [239, 68, 68]); // mini red float inside tray
  g.rect(62, 78, 4, 2, [56, 189, 248]); // mini sky float

  g.rect(76, 75, 13, 8, out);
  g.rect(77, 76, 11, 6, [15, 118, 110]); // teal tackle bucket
  g.rect(77, 76, 11, 1, [45, 212, 191]);
  g.px(82, 75, brass);

  return g.toScaledCanvas(1); // 136 x 88 crisp native Pixel HD
}

/**
 * 19. CÂY HOA ANH ĐÀO / BẰNG LĂNG TÍM PIXEL HD — 144 x 160 (72x80 -> 2x)
 */
export function buildCherryBlossomTreeProp(
  palette: 'sakura' | 'bang_lang' = 'sakura'
): HTMLCanvasElement {
  const gw = 72;
  const gh = 80;
  const g = new PixelGrid(gw, gh);
  const cx = 36;
  const baseY = 74;

  // Soft petal-tinted shadow on meadow
  g.ellipse(cx, baseY + 1, 21, 4, [42, 54, 42], 70);

  const barkOut: RGB = [52, 28, 22];
  const barkDark: RGB = [88, 52, 42];
  const barkMid: RGB = [124, 76, 60];
  const barkHi: RGB = [156, 102, 82];

  // Gnarled trunk & spreading surface roots
  for (const [dx, col] of [[-7, barkHi], [-2, barkMid], [3, barkDark], [7, barkDark]] as const) {
    g.line(cx + Math.round(dx * 0.4), baseY - 5, cx + dx, baseY + 1, barkOut, 3);
    g.line(cx + Math.round(dx * 0.4), baseY - 5, cx + dx, baseY, col, 2);
  }
  for (let y = 34; y <= baseY; y++) {
    const t = (y - 34) / (baseY - 34);
    const hw = Math.round(2.5 + t * t * 3.5);
    const curve = Math.round(Math.sin(t * Math.PI) * (palette === 'bang_lang' ? -2 : 2));
    g.rect(cx + curve - hw - 1, y, hw * 2 + 3, 1, barkOut);
    for (let x = cx + curve - hw; x <= cx + curve + hw; x++) {
      const rel = (x - (cx + curve)) / Math.max(1, hw);
      g.px(x, y, rel < -0.35 ? barkHi : rel < 0.35 ? barkMid : barkDark);
    }
  }
  // Forked boughs supporting blossom cloud
  g.line(cx + 1, 40, cx - 14, 27, barkOut, 4);
  g.line(cx + 1, 40, cx - 14, 27, barkMid, 2);
  g.line(cx + 1, 38, cx + 15, 26, barkOut, 4);
  g.line(cx + 1, 38, cx + 15, 26, barkDark, 2);

  // Lush hash2d-dithered blossom canopy clusters
  const isBangLang = palette === 'bang_lang';
  const pOut: RGB = isBangLang ? [92, 18, 98] : [138, 42, 86];
  const pDeep: RGB = isBangLang ? [162, 34, 174] : [206, 84, 134];
  const pMid: RGB = isBangLang ? [217, 70, 239] : [244, 146, 184];
  const pLight: RGB = isBangLang ? [240, 171, 252] : [252, 198, 222];
  const pSun: RGB = isBangLang ? [252, 232, 255] : [255, 238, 246];

  const tufts: Array<[number, number, number, number]> = [
    [cx - 18, 28, 13, 9],
    [cx + 18, 28, 13, 9],
    [cx - 10, 18, 15, 11],
    [cx + 10, 18, 15, 11],
    [cx, 12, 17, 10],
    [cx, 27, 21, 11],
  ];
  const mask = new Uint8Array(gw * gh);
  for (const [tx, ty, rx, ry] of tufts) {
    for (let y = Math.max(1, ty - ry - 2); y <= Math.min(gh - 12, ty + ry + 2); y++) {
      for (let x = Math.max(1, tx - rx - 2); x <= Math.min(gw - 2, tx + rx + 2); x++) {
        const dx = (x - tx) / rx;
        const dy = (y - ty) / ry;
        const ang = Math.atan2(dy, dx);
        const bumps = 1 + 0.14 * Math.sin(ang * 7 + tx) + 0.08 * Math.cos(ang * 11);
        const d = Math.hypot(dx, dy) / bumps;
        if (d <= 0.94 || (d <= 1.08 && hash2d(x, y) > 0.44)) mask[y * gw + x] = 1;
      }
    }
  }

  for (let y = 1; y < gh - 10; y++) {
    for (let x = 1; x < gw - 1; x++) {
      if (mask[y * gw + x]) {
        const n = hash2d(x, y);
        let bestTop = 9;
        for (const [tx, ty, rx, ry] of tufts) {
          const d = Math.hypot((x - tx) / rx, (y - ty) / ry);
          if (d < 1.08) {
            const score = ((y - ty) / ry) * 0.72 + ((x - tx) / rx) * 0.35 + d * 0.25;
            if (score < bestTop) bestTop = score;
          }
        }
        g.px(
          x,
          y,
          bestTop < -0.14 && n > 0.25
            ? n > 0.68 ? pSun : pLight
            : bestTop < 0.24
              ? n > 0.7 ? pLight : pMid
              : n > 0.6 ? pMid : pDeep
        );
      } else if (
        mask[y * gw + x - 1] || mask[y * gw + x + 1] || mask[(y - 1) * gw + x] || mask[(y + 1) * gw + x]
      ) {
        g.px(x, y, pOut);
      }
    }
  }

  // Richer deep blossom highlights & drifting falling petals (plus subtle green leaf clusters on Bằng Lăng)
  for (const [bx, by] of [[24, 19], [35, 11], [47, 20], [31, 28], [43, 27], [18, 29]]) {
    g.px(bx, by, isBangLang ? [134, 25, 143] : [219, 39, 119]);
    g.px(bx - 1, by, pSun);
    if (isBangLang) {
      g.px(bx + 1, by + 1, [62, 142, 68]);
    }
  }
  for (const [px, py] of [[18, 46], [23, 55], [48, 49], [53, 60], [21, 74], [30, 76], [44, 75], [50, 73]]) {
    g.px(px, py, pLight);
    g.px(px + 1, py, pMid);
  }

  return g.toScaledCanvas(2); // 144 x 160 Pixel HD
}

/**
 * 20. GHẾ THƯ GIÃN TIỆM TÓC CHỊ HAI (TÁCH ĐẾ GHẾ + CỘT DÙ PHÍA SAU & TÁN DÙ Ở TRÊN)
 * - Base chair + FULL vertical pole behind backrest: 88 x 116 (44x58 -> 2x) -> groundY = 680 < 682 (nằm sau lưng nhân vật!)
 * - Parasol canopy top ONLY (NO pole hanging in front of face!): 104 x 52 (52x26 -> 2x) -> groundY = 694
 */
export function buildParasolSeatBaseProp(): HTMLCanvasElement {
  const gw = 44;
  const gh = 58;
  const g = new PixelGrid(gw, gh);

  const woodOut: RGB = [58, 30, 16];
  const woodDark: RGB = [114, 66, 36];
  const woodMid: RGB = [166, 108, 60];
  const woodHi: RGB = [208, 150, 94];
  const cushOut: RGB = [122, 48, 56];
  const cushMid: RGB = [242, 168, 178];
  const cushHi: RGB = [253, 224, 228];

  // Ground shadow under bench & parasol
  g.ellipse(22, 54, 17, 3.5, [24, 52, 20], 72);

  // Full vertical parasol center post rising cleanly BEHIND backrest all the way into dome canopy
  g.rect(20, 2, 4, 48, woodOut);
  g.rect(21, 2, 2, 47, woodDark);
  g.rect(21, 2, 1, 47, woodHi);
  // Subtle brass joint ring mid-pole
  g.rect(20, 18, 4, 2, [217, 169, 44]);

  // Cozy slatted rosewood garden bench backrest (shifted +24 down)
  g.rect(7, 34, 30, 10, woodOut);
  g.rect(8, 35, 28, 8, woodMid);
  g.rect(9, 35, 26, 2, woodHi);
  for (let bx = 11; bx <= 33; bx += 4) {
    g.rect(bx, 37, 2, 5, woodDark);
  }

  // Curved armrests & front legs
  for (const ax of [6, 34]) {
    g.rect(ax, 41, 4, 13, woodOut);
    g.rect(ax + 1, 42, 2, 11, woodMid);
    g.rect(ax + 1, 42, 1, 3, woodHi);
  }

  // Thick cushioned pastel-rose seat + base rail
  g.rect(8, 44, 28, 6, cushOut);
  g.rect(9, 45, 26, 4, cushMid);
  g.rect(10, 45, 24, 2, cushHi);
  g.rect(8, 50, 28, 3, woodOut);
  g.rect(9, 51, 26, 1, woodDark);

  // Small decorative throw pillow on left corner of bench
  g.rect(10, 40, 6, 5, [78, 114, 102]);
  g.rect(11, 41, 4, 3, [156, 208, 190]);

  return g.toScaledCanvas(2); // 88 x 116 Pixel HD
}

export function buildParasolCanopyProp(): HTMLCanvasElement {
  const gw = 52;
  const gh = 26;
  const g = new PixelGrid(gw, gh);

  const out: RGB = [88, 34, 42];
  const pinkDark: RGB = [196, 86, 102];
  const pinkMid: RGB = [236, 134, 148];
  const creamDark: RGB = [224, 208, 182];
  const creamMid: RGB = [252, 244, 228];
  const creamHi: RGB = [255, 255, 250];
  const woodOut: RGB = [58, 30, 16];

  // Striped dome parasol canopy ONLY (no lower pole blocking player's face!)
  for (let y = 4; y <= 21; y++) {
    const t = (y - 4) / 17;
    const hw = Math.round(4 + Math.pow(t, 0.72) * 20);
    g.rect(26 - hw - 1, y, hw * 2 + 2, 1, out);
    for (let x = 26 - hw; x < 26 + hw; x++) {
      const angleFrac = (x - 26) / Math.max(1, hw);
      const stripe = Math.floor((angleFrac + 1) * 3) % 2;
      if (y >= 19) {
        g.px(x, y, stripe === 0 ? pinkDark : creamDark);
      } else if (y <= 7) {
        g.px(x, y, stripe === 0 ? pinkMid : creamHi);
      } else {
        g.px(x, y, stripe === 0 ? pinkMid : creamMid);
      }
    }
  }
  // Subtle underside canopy shadow & scalloped valance lobes
  g.rect(6, 21, 40, 1, out);
  for (let sx = 4; sx <= 46; sx += 4) {
    const isPink = ((sx - 4) / 4) % 2 === 0;
    g.rect(sx, 22, 4, 2, out);
    g.rect(sx + 1, 22, 2, 1, isPink ? pinkMid : creamMid);
  }
  // Turned wooden finial cap on umbrella peak
  g.rect(24, 1, 4, 3, woodOut);
  g.rect(25, 2, 2, 1, [250, 204, 21]);

  return g.toScaledCanvas(2); // 104 x 52 Pixel HD
}

/**
 * 21. BỤI CÓI & HOA VEN SÔNG THẤP PIXEL HD (KHÔNG BAO GIỜ CHE NGƯỜI ĐI DẠO VEN SÔNG) — 68 x 30 (34x15 -> 2x)
 */
export function buildLowRiversideSedgeProp(): HTMLCanvasElement {
  const gw = 34;
  const gh = 15;
  const g = new PixelGrid(gw, gh);

  g.ellipse(17, 13, 13, 2, [24, 52, 20], 68);

  // Smooth river stones at bank edge
  g.ellipse(8, 12, 4, 2, [74, 82, 72]);
  g.ellipse(8, 11, 3, 1.5, [152, 162, 148]);
  g.ellipse(25, 12, 4, 2, [74, 82, 72]);
  g.ellipse(25, 11, 3, 1.5, [164, 174, 158]);

  // Low lakeside reeds & blooming yellow water-iris tufts (max height 30px, well below walkers!)
  for (const [bx, topY] of [
    [11, 5],
    [14, 3],
    [17, 4],
    [20, 3],
    [23, 6],
  ]) {
    g.rect(bx, topY, 2, 13 - topY, [44, 98, 42]);
    g.px(bx, topY, [122, 194, 84]);
  }
  // Tiny golden & cream bank wildflowers
  for (const [fx, fy, col] of [
    [12, 9, [250, 204, 21]] as const,
    [19, 8, [255, 255, 255]] as const,
    [22, 10, [244, 114, 182]] as const,
  ]) {
    g.rect(fx, fy, 2, 2, col);
  }

  return g.toScaledCanvas(2); // 68 x 30 Pixel HD
}

/**
 * 22. CÂY CHUỐI CÓ NẢI PIXEL HD (BÊN TRÁI TIỆM CHẬU) — 116 x 144 (58x72 -> 2x)
 */
export function buildFruitingBananaTreeProp(): HTMLCanvasElement {
  const gw = 58;
  const gh = 72;
  const g = new PixelGrid(gw, gh);

  const out: RGB = [26, 62, 24];
  const stemDark: RGB = [72, 116, 46];
  const stemMid: RGB = [116, 164, 68];
  const stemHi: RGB = [158, 204, 96];
  const leafDark: RGB = [44, 112, 42];
  const leafMid: RGB = [74, 154, 58];
  const leafHi: RGB = [124, 198, 86];
  const ribCol: RGB = [184, 226, 118];

  // Soft ground shadow
  g.ellipse(29, 66, 19, 4, [24, 52, 20], 72);

  // Small sucker banana stalk on right + tall main pseudostem in center
  g.rect(34, 46, 5, 20, out);
  g.rect(35, 47, 3, 18, stemMid);
  g.px(35, 48, stemHi);

  for (let y = 26; y <= 66; y++) {
    const hw = y > 58 ? 4 : y > 40 ? 3 : 2;
    g.rect(28 - hw - 1, y, hw * 2 + 2, 1, out);
    for (let x = 28 - hw; x < 28 + hw; x++) {
      const rel = (x - 28) / Math.max(1, hw);
      g.px(x, y, rel < -0.25 ? stemHi : rel < 0.35 ? stemMid : stemDark);
    }
  }
  // Overlapping tropical leaf-sheath rings on trunk
  for (const ry of [36, 45, 54]) {
    g.rect(25, ry, 6, 1, stemDark);
  }

  // Broad arching tropical banana fronds (6 lush fronds fanning left, top, and right!)
  const drawFrond = (
    sx: number,
    sy: number,
    ex: number,
    ey: number,
    droop: number,
    width: number
  ) => {
    const steps = 26;
    const pts: Array<{ x: number; y: number; w: number }> = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = sx + (ex - sx) * t;
      const py = sy + (ey - sy) * t + Math.sin(t * Math.PI) * -droop + t * t * (droop * 0.55);
      const w = Math.sin(t * Math.PI) * width + (1 - t) * 0.8;
      pts.push({ x: px, y: py, w });
    }
    // Dark leaf outline
    for (const p of pts) {
      g.ellipse(p.x, p.y, p.w + 1, p.w * 0.55 + 1, out);
    }
    // Rich emerald leaf blade + sun highlight + subtle banana leaf serration notches
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i > 6 && i % 6 === 0) continue; // authentic wind-torn banana leaf slit!
      g.ellipse(p.x, p.y, p.w, p.w * 0.5, i < steps * 0.55 ? leafMid : leafDark);
      g.ellipse(p.x, p.y - p.w * 0.2, p.w * 0.72, p.w * 0.28, leafHi);
    }
    // Crisp central leaf midrib
    for (const p of pts) {
      g.px(p.x, p.y, ribCol);
    }
  };

  drawFrond(28, 25, 8, 19, 7, 4.4); // upper left
  drawFrond(28, 25, 49, 18, 7, 4.4); // upper right
  drawFrond(28, 26, 26, 6, 3, 4.2); // upright crown center
  drawFrond(27, 29, 4, 34, 5, 4.8); // sweeping mid-left
  drawFrond(29, 29, 53, 33, 5, 4.8); // sweeping mid-right
  drawFrond(36, 46, 51, 43, 4, 3.3); // young side shoot frond

  // Hanging Curved Banana Stem + Prominent Golden & Ripe-Green Banana Cluster ("Nải chuối")!
  g.line(30, 31, 35, 36, [66, 98, 38], 2);
  const bananaOut: RGB = [74, 48, 12];
  const bananaMid: RGB = [250, 204, 21];
  const bananaHi: RGB = [254, 240, 138];
  const bananaTip: RGB = [163, 230, 53];

  // Upper hand of bananas (5 plump curved fingers)
  for (const [bx, by] of [
    [32, 36],
    [34, 37],
    [36, 37],
    [38, 36],
  ]) {
    g.rect(bx - 1, by - 1, 4, 7, bananaOut);
    g.rect(bx, by, 2, 5, bananaMid);
    g.px(bx, by, bananaTip);
    g.px(bx + 1, by + 2, bananaHi);
  }
  // Lower hand of ripe golden bananas
  for (const [bx, by] of [
    [33, 42],
    [35, 43],
    [37, 42],
  ]) {
    g.rect(bx - 1, by - 1, 3, 6, bananaOut);
    g.rect(bx, by, 2, 4, bananaMid);
    g.px(bx, by + 1, bananaHi);
  }
  // Hanging crimson-purple banana blossom heart ("Bắp chuối") at bottom of bunch
  g.rect(35, 47, 1, 3, [66, 98, 38]);
  g.ellipse(35.5, 52, 2.8, 3.6, [68, 16, 34]);
  g.ellipse(35.5, 52, 2, 2.8, [157, 23, 77]);
  g.px(35, 51, [244, 114, 182]);

  return g.toScaledCanvas(2); // 116 x 144 Pixel HD
}

/**
 * 23. THÙNG HÀNG & BAO TẢI NÔNG SẢN PIXEL HD (ĐẶT CẠNH BẢNG ĐƠN HÀNG XÓM CỦI)
 * - 'left': 72 x 60 (36x30 -> 2x)
 * - 'right': 58 x 54 (29x27 -> 2x)
 */
export function buildCratesAndSacksProp(
  variant: 'left' | 'right' = 'left'
): HTMLCanvasElement {
  const gw = variant === 'left' ? 36 : 29;
  const gh = variant === 'left' ? 30 : 27;
  const g = new PixelGrid(gw, gh);

  const out: RGB = [52, 28, 14];
  const woodDark: RGB = [122, 74, 38];
  const woodMid: RGB = [174, 114, 62];
  const woodHi: RGB = [216, 158, 96];
  const sackDark: RGB = [164, 128, 80];
  const sackMid: RGB = [210, 176, 122];
  const sackHi: RGB = [238, 214, 168];

  g.ellipse(gw / 2, gh - 4, gw * 0.42, 3, [24, 52, 20], 68);

  if (variant === 'left') {
    // Tall tied burlap grain sack behind crate
    g.ellipse(11, 16, 7, 10, out);
    g.ellipse(11, 16, 6, 9, sackDark);
    g.ellipse(10, 15, 5, 8, sackMid);
    g.ellipse(9, 13, 3, 4, sackHi);
    g.rect(8, 5, 6, 3, out);
    g.rect(9, 6, 4, 1, sackHi);
    g.rect(9, 8, 4, 1, woodDark);

    // Front nailed timber produce crate
    g.rect(14, 14, 18, 13, out);
    g.rect(15, 15, 16, 11, woodMid);
    g.rect(15, 15, 16, 3, woodHi);
    g.rect(15, 22, 16, 4, woodDark);
    g.line(15, 17, 30, 25, woodDark, 1);
    g.rect(15, 19, 16, 1, out);

    // Top small basket of golden oranges & apples peeking out
    g.ellipse(23, 12, 6, 3, out);
    g.ellipse(23, 12, 5, 2, [249, 115, 22]);
    g.px(20, 11, [250, 204, 21]);
    g.px(24, 11, [239, 68, 68]);
    g.px(26, 12, [254, 240, 138]);
  } else {
    // Compact wooden parcel crate + plump rice sack beside board & oxcart
    g.rect(4, 11, 14, 13, out);
    g.rect(5, 12, 12, 11, woodMid);
    g.rect(5, 12, 12, 2, woodHi);
    g.rect(5, 18, 12, 1, woodDark);
    g.rect(9, 8, 5, 3, out);
    g.rect(10, 9, 3, 2, [226, 56, 48]); // wax-sealed parcel

    g.ellipse(21, 16, 6, 8, out);
    g.ellipse(21, 16, 5, 7, sackMid);
    g.ellipse(20, 14, 3, 4, sackHi);
    g.rect(19, 7, 4, 3, out);
    g.rect(20, 8, 2, 1, sackHi);
    g.rect(19, 10, 4, 1, woodDark);
  }

  return g.toScaledCanvas(2); // 72x60 or 58x54 Pixel HD
}

/**
 * 24. BỤI HOA CÚC TRẮNG & CỎ PIXEL HD CỠ LỚN CHI TIẾT (CẮM TẠI CÁC GÓC CỎ TRỐNG TRÊN MAP)
 * - 'full': 96 x 52 (48x26 -> 2x)
 * - 'mini': 76 x 44 (38x22 -> 2x)
 */
export function buildWhiteDaisyTuftProp(
  variant: 'full' | 'mini' = 'full'
): HTMLCanvasElement {
  const isFull = variant === 'full';
  const gw = isFull ? 48 : 38;
  const gh = isFull ? 26 : 22;
  const g = new PixelGrid(gw, gh);

  const leafOut: RGB = [24, 60, 24];
  const leafDark: RGB = [42, 98, 38];
  const leafMid: RGB = [74, 148, 54];
  const leafHi: RGB = [122, 194, 82];
  const leafSun: RGB = [160, 218, 108];

  const petalOut: RGB = [108, 126, 134];
  const petalShade: RGB = [218, 232, 240];
  const petalWhite: RGB = [255, 255, 255];
  const goldRim: RGB = [202, 114, 14];
  const goldMid: RGB = [250, 204, 21];
  const goldHi: RGB = [254, 249, 195];

  const cx = Math.floor(gw / 2);
  const baseY = gh - 4;

  // 1. Soft ground shadow beneath leafy daisy bush
  g.ellipse(cx, baseY + 1.5, gw * 0.42, 3, [22, 50, 18], 72);

  // 2. Smooth mossy meadow pebbles tucked at front edge
  const pebbles: Array<[number, number, number]> = isFull
    ? [
        [10, baseY + 1, 2.5],
        [gw - 10, baseY + 1, 2.5],
        [cx - 3, baseY + 1.5, 2],
      ]
    : [
        [9, baseY + 1, 2.2],
        [gw - 9, baseY + 1, 2.2],
      ];
  for (const [px, py, pr] of pebbles) {
    g.ellipse(px, py, pr + 0.8, 1.8, [64, 74, 64]);
    g.ellipse(px, py - 0.3, pr, 1.2, [162, 174, 158]);
  }

  // 3. Lush hash2d-dithered multi-lobed green foliage mound
  const mask = new Uint8Array(gw * gh);
  const lobes: Array<[number, number, number, number]> = isFull
    ? [
        [12, 17, 9, 5],
        [36, 17, 9, 5],
        [18, 14, 10, 6],
        [30, 14, 10, 6],
        [24, 12, 11, 6.5],
      ]
    : [
        [11, 14, 7.5, 4.5],
        [27, 14, 7.5, 4.5],
        [19, 11, 9.5, 5.5],
      ];
  for (const [lx, ly, rx, ry] of lobes) {
    for (let y = Math.max(2, Math.floor(ly - ry - 1)); y <= Math.min(baseY, Math.ceil(ly + ry + 1)); y++) {
      for (let x = Math.max(2, Math.floor(lx - rx - 1)); x <= Math.min(gw - 3, Math.ceil(lx + rx + 1)); x++) {
        const d = Math.hypot((x - lx) / rx, (y - ly) / ry);
        if (d <= 0.9 || (d <= 1.08 && hash2d(x, y) > 0.44)) {
          mask[y * gw + x] = 1;
        }
      }
    }
  }
  for (let y = 2; y <= baseY; y++) {
    for (let x = 2; x < gw - 2; x++) {
      if (mask[y * gw + x]) {
        const n = hash2d(x, y);
        const topBias = y < (isFull ? 12 : 10);
        g.px(
          x,
          y,
          topBias && n > 0.32
            ? n > 0.72
              ? leafSun
              : leafHi
            : y > baseY - 4
              ? n > 0.55
                ? leafMid
                : leafDark
              : n > 0.48
                ? leafMid
                : leafDark
        );
      } else if (
        mask[y * gw + x - 1] ||
        mask[y * gw + x + 1] ||
        mask[(y - 1) * gw + x] ||
        mask[(y + 1) * gw + x]
      ) {
        g.px(x, y, leafOut);
      }
    }
  }

  // 4. Graceful flanking meadow grass blades framing the bush
  const bladePairs: Array<[number, number, number]> = isFull
    ? [
        [5, baseY, 10],
        [8, baseY, 8],
        [gw - 6, baseY, 10],
        [gw - 9, baseY, 8],
      ]
    : [
        [5, baseY, 9],
        [gw - 6, baseY, 9],
      ];
  for (const [bx, by, topY] of bladePairs) {
    const dir = bx < cx ? -1 : 1;
    g.line(bx, by, bx + dir * 2, topY, leafOut, 2.2);
    g.line(bx, by - 1, bx + dir * 2, topY + 1, leafHi, 1);
  }

  // 5. Detailed Pixel HD White Daisy Blossoms ("Hoa cúc trắng / Cúc họa mi") + flower stems + buds
  const drawHdDaisy = (fx: number, fy: number, scale: 'lg' | 'md') => {
    // Slender green flower stem dipping into foliage
    g.line(fx, fy + 2, fx + (fx < cx ? 1 : -1), Math.min(baseY - 2, fy + 7), leafOut, 2);
    g.line(fx, fy + 2, fx + (fx < cx ? 1 : -1), Math.min(baseY - 2, fy + 6), leafMid, 1);

    const rOuter = scale === 'lg' ? 4.3 : 3.4;
    const petalTips: Array<[number, number]> = [];
    const petalCount = 8;
    for (let i = 0; i < petalCount; i++) {
      const ang = (i / petalCount) * Math.PI * 2;
      petalTips.push([
        fx + Math.cos(ang) * rOuter,
        fy + Math.sin(ang) * (rOuter * 0.85),
      ]);
    }
    // Crisp soft-slate outline around petals so pure white pops cleanly
    for (const [tx, ty] of petalTips) {
      g.line(fx, fy, tx, ty, petalOut, scale === 'lg' ? 3 : 2.5);
    }
    // Shaded petal bases + snowy-white sunlit petal tips
    for (const [tx, ty] of petalTips) {
      const mx = fx + (tx - fx) * 0.55;
      const my = fy + (ty - fy) * 0.55;
      g.line(fx, fy, tx, ty, petalShade, scale === 'lg' ? 1.8 : 1.4);
      g.line(mx, my, tx, ty, petalWhite, scale === 'lg' ? 1.8 : 1.4);
      g.px(tx, ty, petalWhite);
    }
    // Rich golden-amber flower disc
    g.ellipse(fx, fy, scale === 'lg' ? 1.8 : 1.5, scale === 'lg' ? 1.6 : 1.3, goldRim);
    g.ellipse(fx, fy - 0.3, scale === 'lg' ? 1.3 : 1.0, scale === 'lg' ? 1.1 : 0.9, goldMid);
    g.px(fx - 0.5, fy - 0.5, goldHi);
  };

  // Half-open white daisy buds nestled along the leaves
  const buds: Array<[number, number]> = isFull
    ? [
        [10, 12],
        [24, 17],
        [38, 12],
      ]
    : [
        [10, 11],
        [28, 11],
      ];
  for (const [bx, by] of buds) {
    g.rect(bx - 1, by - 1, 3, 4, leafOut);
    g.rect(bx, by - 2, 2, 2, petalWhite);
    g.px(bx, by, leafHi);
  }

  // Main clustered blooming white daisies (back row -> front row for clean depth)
  if (isFull) {
    drawHdDaisy(17, 8, 'md');
    drawHdDaisy(31, 8, 'md');
    drawHdDaisy(24, 6, 'lg');
    drawHdDaisy(12, 14, 'lg');
    drawHdDaisy(36, 14, 'lg');
    drawHdDaisy(24, 13, 'lg');
  } else {
    drawHdDaisy(14, 7, 'md');
    drawHdDaisy(24, 7, 'md');
    drawHdDaisy(19, 12, 'lg');
    drawHdDaisy(11, 13, 'md');
  }

  return g.toScaledCanvas(2); // 96x52 ('full') or 76x44 ('mini') Pixel HD
}

function drawRlePixelSprite(
  g: PixelGrid,
  rle: string,
  palette: Record<string, RGB>,
  offsetX = 0,
  offsetY = 0
) {
  const rows = rle.split('|');
  for (let ry = 0; ry < rows.length; ry++) {
    const row = rows[ry];
    let cx = offsetX;
    let i = 0;
    while (i < row.length) {
      let numStr = '';
      while (i < row.length && row[i] >= '0' && row[i] <= '9') {
        numStr += row[i];
        i++;
      }
      const count = numStr.length > 0 ? parseInt(numStr, 10) : 1;
      const token = row[i++];
      if (token && token !== '.') {
        const rgb = palette[token];
        if (rgb) {
          for (let k = 0; k < count; k++) {
            g.px(cx + k, offsetY + ry, rgb);
          }
        }
      }
      cx += count;
    }
  }
}

const BANG_TREE_RLE =
  '45.2m2.2m37.|37.2m.2m.2m2s2mskm36.|36.mskmskmk8sm35.|34.2m6sklh5shlm35.|34.m16shm3.2m.2m27.|33.m10s4h2s2hlm.mshmsk2m25.|32.m4hlh3s2h3s4hlhlmk4s3hm24.|23.2m.5m.mk4l3s2h5sl2h3sh4s3hkm24.|23.msmk3sm2.m3lh2shl2hs2hs2l8shlhl2km2.2m19.|20.m.m6slk2mklhlklhk3l2hlhlh3sh2s4h2lk2h2mhkm18.|18.2msmh6s2hlh4s2lk3lkh2l8hshlh2k2hs5hkm17.|18.2m3s2h2s3hlh6shls2hl2k4s2h2l3h2klh3s6hm17.|20.mhs4hsh2l7sh2s2hlk7s3l2hk2lhs2hshlhlm18.|20.m2h7slh6sh2shlklh2shs4h3k2l4hl2h2lm19.|16.2m.m2lh7shs2h2s3hl2hkl3s4hlh11lh2l2km2.3m13.|15.mhkmklh9s2h2s2h2lkhlk3hshk2h2k5l2kl2klk2l3h2m2skm12.|13.2m3sh2l5s2h2sh2l4hl3klklk3h5k2l3k2sh2slhlk4h2s3hm11.|12.m4h2sh4s2h2s3h2l2hklkmkB2l3khk2lBkBAk8sh2lh5s2h2lm11.|11.m2lh3sh2sh2sl7h2lkl2kBABlklh5lBCBkh8s4h3s3h2lhk2m9.|10.m2hsh2s2hshlshlk2hk2hk5lkBCAk5h3lACk8s3h3s4hl6hlm8.|10.mk2hs2h2l2h5l2k9l2kCkl5h3lADlh3s2h2shlh3shlh2l6h2l2m6.|10.m5h3l3h11lk4lBCk3h2lhlkl3k3hlh2sh2sl5h3lhl2hlhlkhm6.|7.3m2h2lhlkh3s2h3l2s3hkl2k3lA2C3l2sl2sk3sk3l2s5hl3h5lk2lk2l2m7.|7.m3h2mlhl2h2s2h2l4s4hk2B3m2AClh10sh2l4hl3hk2lk2l4h2k3m9.|6.m2h2m2.3m5h2l5s4hkACA2.mlh2l10shlk2hlhlkhk5l6hm3.m8.|7.2m7.m3hlkh3s2hl2h3kCA.ml2h10s5hlklhl2k5l4hlhlm2.mh4m4.|16.mlh2k2hs2hshl3k2B2Cml2h6s3h3s4hl4kBA5lh2l2h3l2m3hkhkm3.|17.2mkl7h6lAC2l4h2s2hs2l2hshl3h3k2B3l3kl2kh3lhl6hlkm2.|13.3m3.m5h3l2k2l2k2l4hl4h2s2hl3h2l2h2kBCA3lmB3klk2l11hkm.|10.3mkhlm2.m2l2hl3khs2kshl2h4s3h2s2h3lh3lkl2m2Ck3l2CA3l2h2s3h2l2hl2hlm.|9.m3h2s2h2m2kl3khsl6shlh5s2l3h2l3h3lkm.ACA2km2C4l3hs3hsh3lk3m2.|7.2mlh4s3h2l4kh9s2h3shsh2lkhkl5h3lm.AC2A2CB6l4h2l3h2km5.|6.m3h4shs2h2lkhk2l9shlhshl4h2k2l3hl2hklm.A4C3k5l2k4lkh2lm6.|6.m2hsh2s4hlhl4h4s2hs4hlk2hk4hl3k2h4k3lmA2C2k3s2khlhs3k3lk2lkm5.|5.m3hl2s2hlh2l4sh4s2h2s3h2lkl2k5lk2B2k2lk4lmCkh5slk5sh2k3l2hlm5.|5.mh3l4h3lsh2s3h3slhs3h4lh2l2k2lkmCB5lk3lBkh6sh6shl2hl3h2l3m2.|5.mk2hlkl2klk2h2s3hl2h2l3hlhk2l3h2l3kmBA7lkl3k2h3s2h7s4h2kl6hm.|4.mk2hs2h4lk8hk2lkhl2h2kl5h2lkABC7l3ks2klh2s2h5s3hs4hk2l4hkm.|2.2m2h4s3h4l2hk4h3lk2ml2kl7hlkBCm6l2kh3s2hsh3l2s2h2s3hsh2lkl6hkm|.mhl2h3shs4h3lkl2k2l3km2.m2k6hl2hk2Bk5l2k2h2sh2s2hshl3hsh2shl3hk4l2hlhlm|.m3h2s2h4s3h11lk3ABk2h2khlk2lmBk6lk2h2sh2s2hs2hk2ls5h2l2h2k2lk2lm2lm|2.mhs3hs6h4l2k2lkl2hlk3B4km5k2Bk3lkml2k4hshk3h3k4hk2h3klk2l2k2m.2m.|.mhs2hl2shl3h5k2s2ks4h2lk2Bkm2k2B2k2BCBk2lm.mkl2hl3h2kh2klk3h5k4lk2lm6.|m4hl3hlmkhlksh7s4h2lkmBm.mlAC3BC2BAkm2.mk3l5kB6kh2k5l4hklk2m4.|m2h3lmhlm.2mlkh4sh3s2hl2h2kABA2.2mBCB3CBAm2.m4k2m3kBCB3kABk4l4hs2h5l2m2.|.2mklm.3m3.m2h7shlh3lk2A2BA3.AB4CBA3.m2k2m2.A2BCBAkBA3k3l11h3lm2.|3.3m7.m2h2s2hs4hl4k3BCA4.AB3CBA2.mBkm3.A2B2CAB2A2k5l2h3l4hkl2hlm2.|10.3m2l3hls2hl2hkm2AB3A2C2A3.A4CA2.ABA3.AB2C2B2A2.m2l2h5l2h2lhkl4hkm.|9.mk2h3lhl4hklh2k3A3.A2CBA2.AC2DCA.A2B4A4C2A2.2m4lh3lk2l2h2k5l2hkm|8.m5h4l2hlh3k2lkm5.A2CB3AC2D2CA2B2AB4CBAB3Am5lh3lkmlhlk9lm|8.m3lh4l2kh3k5lm6.AB2C2BC3DC4B5CB6A2B2mlk2l2km.2mk4l2km2lm.|8.2mk2h5l2m2k5lkm7.AB2CBC3D2C2B2CD2CBA6.mA2Bm3klkm3.2mk3lm.2m2.|10.m2lk2mkm2.mk3lklm9.A5C3DCB2CD2CBA9.m2k5lkm4.2mklm5.|10.ml2m2.m4.2m2l3m10.AB3C4DBC2DCBA9.m7lk2lm5.2m6.|11.m11.2m14.2A3C3DC2D2CA10.m2k3lk2mklm13.|41.A2C6D2CA10.4mklm2.3m13.|41.A2C5D2CA15.mlm18.|41.ABC5DCBA16.m19.|42.AC4D2CA37.|42.AC4D2CA37.|42.AC5DCA37.|42.AC5DCA37.|42.AC5DCA37.|42.AC5DCA37.|41.A2C5DCBA36.|41.A2C5DCBA36.|41.ACDC3D3CA36.|41.A6D3CBA35.|38.3ACDC2DC2D3CA35.|37.A5C3D2CDCB2CA34.|35.2A3C2B2D2CB2C2D2BC2A32.|34.A2CB3A2DC2B2ABCDC2A2B2A30.|35.3A3.AC3A2.3ACA.3A31.|41.2A8.A36.';

const PHUONG_TREE_RLE =
  '47.p.3p2.2p38.|46.prp2tr2p2tp37.|37.4p3.2pq4t2r3tr2p35.|36.p4rp2.p3rt3rt6r2p3.2p2.p25.|35.e2f2r2q2pq7rt6rqp3.pq2prp24.|26.p2.p3.2e2gf3q2rt2rqrtrq2rq2r5q3pr3t2rp23.|25.pq2pt3pg2ef2gep4r3qr4qfqrq2feqrt5rtrp23.|24.p2r3t2rpe2.ege2.p2rpe2fq5fepe2feqrt8rp22.|22.2p2rt4rp4.2e4.2p2.e3f2gfe3.p2qrt2rq4rprp22.|19.3p10rp2.pqp.2p4.eg2f3gf3epr2tr3tr2qrp.2p22.|15.4prt2q2rtrq2r3q2pq2tp2t3p.3e2g4fgq2r2t3rt2r2qp2.3e20.|15.pt2rt3r2q2r3q2fqr6t2rtrpe2.e3f3gq10rqrqpe3ge2.2p15.|13.2p4t4r2qrq3fqr2qrtrt7rfe.efeqf2g2fq3r2q2rq5rfgf2epqt4p11.|12.p2r2t3r3q4fgfqr3tr2t2r2q4rqBp3qtq2fgfqrq3f3q5rqfe.p2r4trp10.|9.2p2.p6rqf2e2fg2f2q3trt3rtr3qrqfq4t3r3fq2f3gfBq2rq2rqe2.prtrt3rp9.|8.p2r2p8rp2.e2fqrq3t6rt2rq3fqr3tr2trq3f5gfB2q3prBp.p8rp9.|7.pr3t6r3p4.eq4rt3rq6r3f2qrt7rq2f3gf2g2fe3.p2rpqrq3r3qrp8.|6.p2r2t6rp4.3efq8r2q2rqrq2fqt4rt5r2q2f2g2f2ge4.e6fqr2qr2tr2p6.|5.p3rt6r2qp.pe4gqf2q3rqrqf2q3fq2r2trq4r4qtqe6fe3pef6gfq3rt4rp5.|5.3p6r3q2tpt2qf3g2fq2r3q7fq5r2q2rq2rq3tq3fqtrq2t2q8gB8rp5.|8.4pr2q3r2t3rqfq3f3q2f5g5f3rq2f2q2r2t2rt2rfq2r4trqf8gfq3r2qp6.|12.p2fqrt5rq2t2qtrqf8g2fe2f2q4fq9r2fqr2t3rqf2gf3gfg2f3q3f2e4.|12.p4qrq3rqr5trq2gf6g2fAe3f3gf2q2rq2rqr2qr5t2r4qfgf2g8f3ge3.|11.prt2r2qfqrq4rt4rqf2g2f2q2fe.ABf5g2frqf3qfqr3tr3trqrtrqfgfgfe4f3g2fge2.|3.2p3.3p5rq3fq2rt5rqrq3f2qtr2qp2.e7gfq4feq2rt8r2t2rqfe2fe3f3eg2f2e2.|2.p2t3p5rqrq4fq8r4fqr3t2rtqpe7g2fq4fqrt2rq7rt3rqeBe3qfe3.3e4.|.p2rt2r3q2rqfq4gf3qrq2r2qfg2f7rt2rqgf5g3f2gfeq4r2qrq6r2qf3q2r3q3p7.|p4rq3fqr2f5gf2g2fqf2q3fg3fqf7rq2f2g2fgfe4fAB2r2q2fq2f2qrq2r2q4rt4rtrp6.|pr2qf4g2f6g2f4g2fBe3f2q2f4q3rq2rqBg4fB2fe2Bfeqrqf2g4fqr2qrqfq2rt4r2trqp5.|.pf4gfg4f3g2f4gfgf2BAfq2t2q2tqtr2qfq2rqefBA2BeB2A2fB2efgf2g10f3q3rq2t4r3p2.|.e5g2f2e5fef2gfg4f2Beqrtr5tr2q2fqrp.ABABABA3fAB2fg3fgfeq5fq2t5qrt3r2t3rp.|egf2geg2e2.e4fBfg6feBq4r2trt3rtrq3fe2.A3BA3fBC6fe2fqtq2fr4t2r2fq2rq3rt3rp.|2efge.e3.e3g6fAB2fg2fq2rt3rt2rt4rq3f2eA2CB2fefBA5fqr2q3tq2r2t4rq2f2qf4rt3rp|2.3e4.e5g2feABABf3g2f5rt5r2qr4f2gf2CBfe.ABA3e2Bq2r3t9rq2fg3f3rp2r3p|7.2prqfgfgfe2.ABA2ef2gq3r2q2rq2r2qfq3f2g2fBCBA2.3A3.Aq2rt6r3q4rpe4f2qp.2p3.|6.p3t3rq2fe3.2A2.egq2r2q2f2qeqrq4fgf3gfBCA2.AB3A.A2Bq9rfqr2qp2.e4fqe6.|4.2pr2t4rq3BA3.2A.ef2rq5fe2Bqefgf2gfe3gf2C2ACA2.2ABCApr2p2r3qrqfq3fe.e3f2gfe5.|4.p2rt4rq2fg2fe2.2A2.e2qfgf2g3f3B3f2ge.e2geB3CA4.ACA2.p2.pq2f2q4f3ge2f5ge5.|3.p2q5rqf4gfg2efB3A4f2gfg3fB2CBA2ge2.2e.A2CA4.A2CA4.e3fg3fqrqf3g2f3gf2ge4.|2.p3tr3q2f6g5fe3Bf2e2gfgf4A2CAf2e5.A2CA4.ACA4.e3f2gfqr2t2rqfgfef3gfege3.|2.prt4r2fCf3gfg6feB2ABfgfAfe4.ACBA7.A2CA3.A2CA3.AB2f2gfq2r3t2rqfe.ef2ge.e4.|.p4rqrq4f2e7f2e2A2.Aef3BA4.ABCA7.ABCA2.A2C2B3ABfgfg2f8rqp3.2ege6.|.pr2pr5fge2.eg2f2ge8.2ABCBA3.ABCBA6.ABCA.A3CB3A2f3gf2gfq2rqrq3fe4.e7.|.2p2.pf3gf2g2eg4f2ge5.2e3fA2CA3.A2CA5.AB2C2A3CBA3.e5gfgferq4f2gfe11.|5.e2gegfeg2eg4fegfe3.eg4fe2AC2A.AB2CA4.AB2CB3CBA3.e2gfgfgf2e.e4f3gfe11.|5.ege.2e.e2.e2fge.ege3.e5fe2.A2CA2B2CA4.AB3CDCBA4.3efg3e3.e3f2ge2ge11.|4.e2ge.2e3.e4ge2.e4.efgefgfe2.2A4CDCA2.ABCDCD2CA5.e2.2e5.eg3fge.egfe10.|5.2e6.egfgfege6.ege.egfe4.2A3CDC2A2BC2D2CA9.2e5.3e2fge.ege11.|13.2efge.e7.2e3.2e7.ABC2DC2BC2D2CBA10.e5.e2.3e3.e12.|15.ege24.ABCD2CBC2DCBA39.|16.e26.A2CD2C3DCA40.|44.A2CDC2D2CA40.|44.ABC5DCA40.|45.ABC4DCA40.|46.ABC3D2CA39.|46.ABC4DCA39.|47.ABC3DCA39.|47.ABC3D2CA38.|48.AB4DCA38.|48.AB5DA38.|48.AC5DCA37.|48.AB5DCA37.|48.AB5DCA37.|48.AC4D2CA37.|47.ABC4D2CA37.|47.A2C4D2CA37.|46.A2CB3DCD2CA36.|46.ABC3D2CD2CB2A34.|44.2AB2C2DCB2CDB2CB2A32.|42.2A5CDCB3ACDB6A30.|41.7ADC2A3.2ABA35.|48.2A7.A36.';

/**
 * Pixel HD Cây Bàng lá xòe tán rộng (176 x 154).
 */
export function buildBangTreeProp(): HTMLCanvasElement {
  const g = new PixelGrid(88, 77);
  g.ellipse(46, 73, 28, 3.6, [22, 54, 18], 58);
  drawRlePixelSprite(
    g,
    BANG_TREE_RLE,
    {
      m: [21, 56, 26],
      k: [27, 89, 34],
      l: [48, 128, 45],
      h: [88, 168, 56],
      s: [146, 206, 72],
      A: [54, 28, 16],
      B: [98, 56, 33],
      C: [145, 90, 54],
      D: [184, 126, 78],
    },
    0,
    0
  );
  return g.toScaledCanvas(2);
}

/**
 * Pixel HD Cây Phượng vĩ hoa đỏ rực (188 x 150).
 */
export function buildPhuongTreeProp(): HTMLCanvasElement {
  const g = new PixelGrid(94, 75);
  g.ellipse(50, 71, 29, 3.6, [22, 54, 18], 58);
  drawRlePixelSprite(
    g,
    PHUONG_TREE_RLE,
    {
      p: [112, 22, 16],
      q: [192, 42, 24],
      r: [239, 68, 36],
      t: [251, 118, 44],
      u: [253, 186, 78],
      e: [20, 62, 26],
      f: [44, 118, 42],
      g: [92, 166, 54],
      A: [54, 28, 16],
      B: [98, 56, 33],
      C: [145, 90, 54],
      D: [184, 126, 78],
    },
    0,
    0
  );
  return g.toScaledCanvas(2);
}



