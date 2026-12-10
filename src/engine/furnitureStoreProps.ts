import { FURNITURE_STORE_STALL } from './xomCuiWorld';

function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawOutlineRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#362419'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

// Crisp 4x5 uppercase pixel bitmap font for "NỘI THẤT"
const PIXEL_FONT_VI: Record<string, string[]> = {
  N: ['1001', '1101', '1011', '1001', '1001'],
  O: ['0110', '1001', '1001', '1001', '0110'],
  I: ['111', '010', '010', '010', '111'],
  T: ['11111', '00100', '00100', '00100', '00100'],
  H: ['1001', '1001', '1111', '1001', '1001'],
  A: ['0110', '1001', '1111', '1001', '1001'],
  ' ': ['00', '00', '00', '00', '00'],
};

function drawBoutiquePixelText(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  scale = 2
) {
  const letters = ['N', 'O', 'I', ' ', 'T', 'H', 'A', 'T'];
  const gap = scale;
  let totalW = 0;
  for (let i = 0; i < letters.length; i++) {
    const g = PIXEL_FONT_VI[letters[i]];
    totalW += g[0].length * scale;
    if (i < letters.length - 1) totalW += gap;
  }

  let curX = Math.round(cx - totalW / 2);
  for (let idx = 0; idx < letters.length; idx++) {
    const ch = letters[idx];
    const g = PIXEL_FONT_VI[ch];
    const gw = g[0].length * scale;

    for (let r = 0; r < g.length; r++) {
      for (let c = 0; c < g[r].length; c++) {
        if (g[r][c] === '1') {
          ctx.fillStyle = '#15322C';
          ctx.fillRect(curX + c * scale, topY + r * scale + scale, scale, scale);
          ctx.fillStyle = '#FFFDF7';
          ctx.fillRect(curX + c * scale, topY + r * scale, scale, scale);
        }
      }
    }

    // Crisp pixel Vietnamese diacritics above O (Ô + nặng dot) and A (Â + sắc)
    if (ch === 'O') {
      ctx.fillStyle = '#FDE047';
      // Circumflex ^
      ctx.fillRect(curX + scale, topY - 4, 2 * scale, 2);
      ctx.fillRect(curX + scale + 1, topY - 6, 2, 2);
      // Heavy dot below O
      ctx.fillRect(curX + scale + 1, topY + 5 * scale + 1, 2, 2);
    } else if (ch === 'A') {
      ctx.fillStyle = '#FDE047';
      // Circumflex ^
      ctx.fillRect(curX + scale, topY - 4, 2 * scale, 2);
      ctx.fillRect(curX + scale + 1, topY - 6, 2, 2);
      // Acute accent above ^
      ctx.fillRect(curX + 2 * scale + 1, topY - 8, 2, 2);
      ctx.fillRect(curX + 2 * scale - 1, topY - 6, 2, 2);
    }

    curX += gw + gap;
  }
}

/**
 * Youthful Nordic/Saigon Cream-Terrazzo & Honey-Oak Plaza under Tiệm Nội Thất
 */
export function drawFurnitureStorePlaza(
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

  // Warm timber-sage curb frame
  ctx.fillStyle = '#362419';
  ctx.fillRect(ix1 - 2, iy1 - 2, w + 4, h + 4);
  ctx.fillStyle = '#C9955B';
  ctx.fillRect(ix1, iy1, w, h);
  ctx.fillStyle = '#E8C596';
  ctx.fillRect(ix1 + 1, iy1 + 1, w - 2, 2);

  // Cream terrazzo & pale sage-stone staggered tiles
  const tx1 = ix1 + 4;
  const ty1 = iy1 + 4;
  const tx2 = ix2 - 4;
  const ty2 = iy2 - 4;
  ctx.fillStyle = '#C8BFAF';
  ctx.fillRect(tx1, ty1, tx2 - tx1, ty2 - ty1);

  const tileW = 24;
  const tileH = 12;
  for (let row = 0, py = ty1; py < ty2; row++, py += tileH) {
    const th = Math.min(tileH - 1, ty2 - py);
    if (th <= 1) break;
    const shift = (row % 2) * 12;
    for (let col = -1, px = tx1 - shift; px < tx2; col++, px += tileW) {
      const rx = Math.max(tx1, px);
      const rxEnd = Math.min(tx2, px + tileW - 1);
      const rw = rxEnd - rx;
      if (rw <= 1) continue;
      const alt = Math.abs(row + col) % 3;
      ctx.fillStyle =
        alt === 0 ? '#FAF6EE' : alt === 1 ? '#EFE8D8' : '#E3ECE8';
      ctx.fillRect(rx, py, rw, th);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(rx, py, rw, 1);
      // Subtle terrazzo speckles
      if (rw >= 10 && th >= 6 && (row * 7 + col * 5) % 4 === 0) {
        ctx.fillStyle = '#5FA396';
        ctx.fillRect(rx + 4, py + 4, 2, 2);
        ctx.fillStyle = '#E09F5A';
        ctx.fillRect(rx + rw - 6, py + 6, 2, 2);
      }
    }
  }

  // Youthful Sage-Teal & Cream entrance runner carpet leading straight to double glass doors
  const cx = Math.round((ix1 + ix2) / 2);
  ctx.fillStyle = '#24584F';
  ctx.fillRect(cx - 32, iy1 + 2, 64, h - 5);
  ctx.fillStyle = '#3B8C7E';
  ctx.fillRect(cx - 30, iy1 + 2, 60, h - 7);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(cx - 27, iy1 + 2, 2, h - 7);
  ctx.fillRect(cx + 25, iy1 + 2, 2, h - 7);
  // Subtle woven geometric diamond step markers
  for (let dy = iy1 + 14; dy < iy2 - 14; dy += 20) {
    ctx.fillStyle = '#A7F3D0';
    ctx.fillRect(cx - 3, dy, 6, 2);
    ctx.fillRect(cx - 1, dy - 2, 2, 6);
  }
}

/**
 * Pixel HD Unified Furniture Boutique ("Tiệm Nội Thất") — 264 x 216
 * Youthful Nordic/Saigon studio with double panoramic furniture showcase windows
 * displaying House living decor (left) and Bistro/Café decor (right).
 */
export function buildFurnitureStoreProp(): HTMLCanvasElement {
  const W = FURNITURE_STORE_STALL.w; // 264
  const H = FURNITURE_STORE_STALL.h; // 216
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ground ambient shadow
  ctx.fillStyle = 'rgba(28, 32, 26, 0.24)';
  ctx.fillRect(10, H - 8, W - 20, 7);

  // 1. Main Youthful Cream Stucco & Honey-Oak Facade Body
  drawOutlineRect(ctx, 14, 80, W - 28, H - 86, '#FAF4E8', '#362419');

  // Subtle vertical honey-oak architectural slat pilasters flanking bays
  for (const px of [16, 94, 162, 240]) {
    drawOutlineRect(ctx, px, 84, 8, H - 92, '#D49A5A', '#4A2F1B');
    ctx.fillStyle = '#E8BA84';
    ctx.fillRect(px + 2, 86, 2, H - 96);
  }

  // Youthful Sage-Mint fluted wainscot band along lower facade
  drawOutlineRect(ctx, 16, 186, 80, 22, '#54AB9A', '#26534A');
  drawOutlineRect(ctx, 168, 186, 80, 22, '#54AB9A', '#26534A');
  for (let fx = 20; fx < 92; fx += 6) {
    ctx.fillStyle = '#3B8C7E';
    ctx.fillRect(fx, 189, 2, 16);
    ctx.fillStyle = '#7EC7B8';
    ctx.fillRect(fx + 2, 189, 1, 16);
  }
  for (let fx = 172; fx < 244; fx += 6) {
    ctx.fillStyle = '#3B8C7E';
    ctx.fillRect(fx, 189, 2, 16);
    ctx.fillStyle = '#7EC7B8';
    ctx.fillRect(fx + 2, 189, 1, 16);
  }

  // Stone foundation plinth at base
  drawOutlineRect(ctx, 12, H - 10, W - 24, 8, '#D6CFC2', '#362419');
  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(14, H - 9, W - 28, 2);

  // 2. Standing-Seam Sage-Teal Modern Pitched Roof + Skylight Dormer
  const roofTopY = 30;
  const roofRows = 9;
  const rowH = 6;
  for (let r = 0; r < roofRows; r++) {
    const ry = roofTopY + r * rowH;
    const inset = Math.round(((roofRows - 1 - r) / roofRows) * 26);
    const rx = 8 + inset;
    const rw = W - 16 - inset * 2;
    drawOutlineRect(ctx, rx, ry, rw, rowH + 1, '#3B8C7E', '#214740');
    ctx.fillStyle = '#5BB8A6';
    ctx.fillRect(rx + 1, ry + 1, rw - 2, 1);
    ctx.fillStyle = '#2B6E63';
    ctx.fillRect(rx + 1, ry + rowH - 1, rw - 2, 1);

    // Standing-seam vertical architectural ribs
    for (let sx = rx + 8; sx < rx + rw - 6; sx += 12) {
      ctx.fillStyle = '#214740';
      ctx.fillRect(sx, ry + 1, 2, rowH - 1);
      ctx.fillStyle = '#7CD2C1';
      ctx.fillRect(sx + 2, ry + 1, 1, rowH - 1);
    }
  }

  // Warm Honey-Oak Fascia Beam under Roof Eave
  drawOutlineRect(ctx, 8, 82, W - 16, 10, '#D49A5A', '#362419');
  ctx.fillStyle = '#F0C896';
  ctx.fillRect(10, 84, W - 20, 2);

  // Center Architectural Skylight Glass Gable Dormer (y = 38..80)
  drawOutlineRect(ctx, 102, 42, 60, 40, '#FAF4E8', '#362419');
  drawOutlineRect(ctx, 107, 47, 50, 32, '#CBEBF0', '#244A52');
  // Warm glowing attic showroom rafters & pendant light visible inside skylight
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(128, 52, 8, 6);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(125, 56, 14, 3);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(111, 51, 2, 22);
  ctx.fillRect(115, 51, 2, 14);
  ctx.fillStyle = '#362419';
  ctx.fillRect(131, 47, 2, 32);

  // 3. Rooftop Architectural Signboard ("NỘI THẤT") with Mini Sofa & Lamp Emblems
  drawOutlineRect(ctx, 56, 6, 152, 28, '#D49A5A', '#362419');
  drawOutlineRect(ctx, 60, 10, 144, 20, '#256157', '#163832');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(62, 11, 140, 1);
  // Left mini armchair icon on signboard
  drawOutlineRect(ctx, 66, 15, 11, 9, '#F59E0B', '#362419');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(68, 17, 7, 4);
  // Right mini pendant lamp icon on signboard
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(191, 12, 2, 4);
  drawOutlineRect(ctx, 186, 16, 12, 6, '#FDE047', '#362419');
  // Crisp Pixel Title "NỘI THẤT"
  drawBoutiquePixelText(ctx, 132, 16, 2);

  // Cute tiny terracotta rooftop flower accents on left & right eaves
  for (const lx of [34, 218]) {
    drawOutlineRect(ctx, lx, 62, 12, 10, '#D97757', '#362419');
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(lx - 1, 56, 14, 7);
    ctx.fillStyle = '#FB7185';
    ctx.fillRect(lx + 2, 57, 3, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(lx + 8, 56, 3, 3);
  }

  // 4. Striped Youthful Sage-Teal & Cream Awnings over both Showcase Bays
  for (const [ax, aw] of [
    [18, 76],
    [170, 76],
  ]) {
    drawOutlineRect(ctx, ax, 92, aw, 18, '#FAF4E8', '#26534A');
    for (let sx = ax + 2; sx < ax + aw - 4; sx += 12) {
      ctx.fillStyle = '#3B8C7E';
      ctx.fillRect(sx, 93, 6, 15);
      ctx.fillStyle = '#5BB8A6';
      ctx.fillRect(sx + 1, 94, 2, 12);
    }
    // Scalloped awning valence + warm light bar underneath
    for (let sx = ax + 2; sx < ax + aw - 3; sx += 6) {
      ctx.fillStyle = (Math.floor((sx - ax) / 6) % 2 === 0) ? '#3B8C7E' : '#F4ECE0';
      ctx.fillRect(sx, 109, 5, 3);
    }
  }

  // 5. LEFT SHOWCASE WINDOW (x = 20..92, y = 114..184): "Nội Thất Nhà" Cozy Living Vignette
  drawOutlineRect(ctx, 20, 114, 72, 70, '#D49A5A', '#362419');
  drawOutlineRect(ctx, 24, 118, 64, 62, '#E9F4F2', '#264B47');
  // Warm sunlit showroom back wall & oak floor strip inside window
  ctx.fillStyle = '#F7EFE2';
  ctx.fillRect(25, 119, 62, 46);
  ctx.fillStyle = '#D9A76E';
  ctx.fillRect(25, 165, 62, 14);
  ctx.fillStyle = '#B98047';
  ctx.fillRect(25, 165, 62, 2);

  // Mini framed botanical wall picture & hanging pothos plant
  drawOutlineRect(ctx, 42, 124, 18, 14, '#FFFFFF', '#785032');
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(47, 128, 8, 6);
  // Hanging vine top-left
  ctx.fillStyle = '#4D7C0F';
  ctx.fillRect(28, 119, 2, 12);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(26, 127, 6, 5);

  // Brass arched floor lamp on right side of left showcase
  ctx.fillStyle = '#B45309';
  ctx.fillRect(76, 128, 2, 39);
  ctx.fillRect(71, 166, 11, 3);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(68, 126, 10, 2);
  drawOutlineRect(ctx, 64, 128, 10, 7, '#FDE047', '#92400E');

  // Cozy mint plush sofa with mustard cushions
  drawOutlineRect(ctx, 30, 147, 36, 20, '#4AB09B', '#1F4D44');
  ctx.fillStyle = '#7ED6C4';
  ctx.fillRect(32, 149, 32, 8);
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(34, 151, 7, 6);
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(54, 151, 7, 6);
  // Mini oak coffee table in front of sofa
  drawOutlineRect(ctx, 38, 166, 22, 9, '#C98A4B', '#4A2F1B');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(46, 163, 5, 3);

  // Crisp glass reflection streaks across left window
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.fillRect(28, 121, 4, 54);
  ctx.fillRect(35, 121, 2, 36);

  // 6. RIGHT SHOWCASE WINDOW (x = 172..244, y = 114..184): "Nội Thất Quán" Bistro Vignette
  drawOutlineRect(ctx, 172, 114, 72, 70, '#D49A5A', '#362419');
  drawOutlineRect(ctx, 176, 118, 64, 62, '#FBF3E4', '#264B47');
  // Warm terracotta bistro back wall & checkerboard café floor inside right window
  ctx.fillStyle = '#F6E7D6';
  ctx.fillRect(177, 119, 62, 46);
  for (let fy = 165; fy < 179; fy += 5) {
    for (let fx = 177; fx < 239; fx += 6) {
      ctx.fillStyle = ((fx + fy) % 12 < 6) ? '#E2D4C0' : '#B89B7C';
      ctx.fillRect(fx, fy, 6, 5);
    }
  }

  // Hanging dome pendant lamp inside café window
  ctx.fillStyle = '#362419';
  ctx.fillRect(197, 119, 2, 8);
  drawOutlineRect(ctx, 191, 127, 14, 7, '#F59E0B', '#362419');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(194, 134, 8, 2);

  // Tall birch display shelf stocked with ceramics & potted monstera on right
  drawOutlineRect(ctx, 219, 128, 17, 39, '#D49A5A', '#4A2F1B');
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(221, 130, 13, 35);
  ctx.fillStyle = '#4A2F1B';
  ctx.fillRect(221, 140, 13, 2);
  ctx.fillRect(221, 152, 13, 2);
  // Colorful vases & mini books on shelf
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(223, 133, 4, 7);
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(229, 135, 3, 5);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(223, 144, 5, 8);
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(230, 146, 3, 6);

  // Bistro oak dining table + 2 stylish sage chairs
  drawOutlineRect(ctx, 181, 154, 8, 16, '#3B8C7E', '#1F4D44');
  drawOutlineRect(ctx, 206, 154, 8, 16, '#3B8C7E', '#1F4D44');
  drawOutlineRect(ctx, 188, 152, 20, 18, '#B87A44', '#4A2F1B');
  ctx.fillStyle = '#E8BA84';
  ctx.fillRect(189, 153, 18, 3);
  // Tiny coffee cups on bistro table
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(193, 149, 3, 3);
  ctx.fillRect(201, 149, 3, 3);

  // Glass reflection streaks across right window
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.fillRect(180, 121, 4, 54);
  ctx.fillRect(187, 121, 2, 36);

  // 7. Center Double Glass Boutique Entrance (x = 102..162, y = 92..212)
  drawOutlineRect(ctx, 102, 92, 60, 114, '#D49A5A', '#362419');
  // Transom arch glass header
  drawOutlineRect(ctx, 107, 96, 50, 13, '#CBEBF0', '#264B47');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(126, 98, 12, 8);

  // Tall French double glass doors with warm interior glow
  drawOutlineRect(ctx, 107, 112, 24, 92, '#7FA9A2', '#264B47');
  drawOutlineRect(ctx, 133, 112, 24, 92, '#7FA9A2', '#264B47');
  ctx.fillStyle = '#FAF0DC';
  ctx.fillRect(110, 116, 18, 56);
  ctx.fillRect(136, 116, 18, 56);
  // Warm interior boutique rug & hanging globe light seen through glass
  ctx.fillStyle = '#E6D6BC';
  ctx.fillRect(112, 162, 14, 10);
  ctx.fillRect(138, 162, 14, 10);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(117, 124, 5, 5);
  ctx.fillRect(142, 124, 5, 5);

  // Lower sage wood kickplates & brass door pulls
  ctx.fillStyle = '#3B8C7E';
  ctx.fillRect(110, 174, 18, 26);
  ctx.fillRect(136, 174, 18, 26);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(128, 152, 2, 12);
  ctx.fillRect(134, 152, 2, 12);

  // Cute hanging "OPEN" wooden tag on left glass door
  drawOutlineRect(ctx, 113, 140, 13, 8, '#FEF3C7', '#362419');
  ctx.fillStyle = '#15803D';
  ctx.fillRect(115, 143, 9, 2);

  // Limestone double entrance steps
  drawOutlineRect(ctx, 98, 204, 68, 6, '#EFE8DA', '#362419');
  drawOutlineRect(ctx, 94, 209, 76, 6, '#DDD3C2', '#362419');

  // 8. Cute Side-Hanging Boutique Blade Signboard on Right Corner
  ctx.fillStyle = '#362419';
  ctx.fillRect(244, 98, 16, 3);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(245, 99, 14, 1);
  drawOutlineRect(ctx, 248, 102, 14, 22, '#FAF4E8', '#362419');
  drawOutlineRect(ctx, 250, 104, 10, 18, '#3B8C7E', '#1F4D44');
  // Mini chair silhouette inside side blade sign
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(252, 108, 6, 6);
  ctx.fillRect(252, 114, 2, 4);
  ctx.fillRect(256, 114, 2, 4);

  return c;
}

/**
 * Lush Pixel HD Courtyard Trees flanking Tiệm Nội Thất:
 * - left (78x156): Blooming courtyard tree in cream-stone tree ring
 * - right (68x148): Tall ornamental potted fig + Nordic outdoor oak display rack
 */
export function buildFurnitureStoreTreeProp(side: 'left' | 'right'): HTMLCanvasElement {
  if (side === 'left') {
    const W = 78;
    const H = 156;
    const c = createCanvas(W, H);
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    // Ground shadow
    ctx.fillStyle = 'rgba(28, 36, 24, 0.24)';
    ctx.fillRect(12, H - 12, 54, 10);

    // Cream architectural planter ring around trunk
    drawOutlineRect(ctx, 20, H - 22, 38, 16, '#EFE7D6', '#362419');
    ctx.fillStyle = '#785032';
    ctx.fillRect(24, H - 21, 30, 5);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(26, H - 24, 26, 4);

    // Sturdy shaded trunk & forks
    drawOutlineRect(ctx, 33, 86, 12, 50, '#7C4F2B', '#362419');
    ctx.fillStyle = '#9C683E';
    ctx.fillRect(36, 88, 4, 46);
    drawOutlineRect(ctx, 24, 74, 10, 18, '#7C4F2B', '#362419');
    drawOutlineRect(ctx, 44, 72, 10, 18, '#7C4F2B', '#362419');

    // Layered Pixel HD sage-emerald foliage clusters + warm cream/coral blossoms
    const puffs = [
      [39, 44, 26, 22, '#2B6E47'],
      [22, 60, 18, 16, '#2B6E47'],
      [56, 58, 18, 16, '#2B6E47'],
      [39, 36, 22, 18, '#469A64'],
      [22, 54, 15, 13, '#469A64'],
      [56, 52, 15, 13, '#469A64'],
      [38, 28, 16, 12, '#74C687'],
      [25, 48, 10, 8, '#74C687'],
      [53, 46, 10, 8, '#74C687'],
    ] as const;

    for (const [cx, cy, rx, ry, col] of puffs) {
      ctx.fillStyle = '#1D422A';
      for (let py = -ry - 1; py <= ry + 1; py++) {
        for (let px = -rx - 1; px <= rx + 1; px++) {
          if ((px * px) / ((rx + 1) * (rx + 1)) + (py * py) / ((ry + 1) * (ry + 1)) <= 1) {
            ctx.fillRect(cx + px, cy + py, 1, 1);
          }
        }
      }
      ctx.fillStyle = col;
      for (let py = -ry; py <= ry; py++) {
        for (let px = -rx; px <= rx; px++) {
          if ((px * px) / (rx * rx) + (py * py) / (ry * ry) <= 1) {
            ctx.fillRect(cx + px, cy + py, 1, 1);
          }
        }
      }
    }

    // Crisp sunlit blossom clusters
    for (const [bx, by, col] of [
      [22, 42, '#FEF3C7'],
      [35, 24, '#FDE68A'],
      [52, 38, '#FDA4AF'],
      [18, 58, '#FDA4AF'],
      [44, 52, '#FEF3C7'],
      [58, 56, '#FDE68A'],
      [32, 62, '#FDA4AF'],
    ] as const) {
      ctx.fillStyle = col;
      ctx.fillRect(bx, by, 4, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx + 1, by + 1, 2, 2);
    }

    return c;
  }

  // Right side: Tall Potted Ornamental Fig + Nordic Display Shelf Rack (68 x 148)
  const W = 68;
  const H = 148;
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(28, 36, 24, 0.24)';
  ctx.fillRect(10, H - 10, 48, 9);

  // Ornamental olive-fig tree in tall fluted white-ceramic pot (left half of prop)
  drawOutlineRect(ctx, 14, H - 30, 22, 24, '#FAF4E8', '#362419');
  ctx.fillStyle = '#D49A5A';
  ctx.fillRect(15, H - 29, 20, 3);
  drawOutlineRect(ctx, 22, 74, 6, 46, '#7C4F2B', '#362419');

  const canopy = [
    [25, 48, 17, 17, '#2A6D53'],
    [16, 62, 12, 11, '#2A6D53'],
    [35, 60, 12, 11, '#2A6D53'],
    [25, 42, 14, 14, '#469F7C'],
    [16, 56, 10, 9, '#469F7C'],
    [34, 55, 10, 9, '#469F7C'],
    [24, 35, 10, 9, '#7CD4AA'],
  ] as const;

  for (const [cx, cy, rx, ry, col] of canopy) {
    ctx.fillStyle = '#1A3E30';
    for (let py = -ry - 1; py <= ry + 1; py++) {
      for (let px = -rx - 1; px <= rx + 1; px++) {
        if ((px * px) / ((rx + 1) * (rx + 1)) + (py * py) / ((ry + 1) * (ry + 1)) <= 1) {
          ctx.fillRect(cx + px, cy + py, 1, 1);
        }
      }
    }
    ctx.fillStyle = col;
    for (let py = -ry; py <= ry; py++) {
      for (let px = -rx; px <= rx; px++) {
        if ((px * px) / (rx * rx) + (py * py) / (ry * ry) <= 1) {
          ctx.fillRect(cx + px, cy + py, 1, 1);
        }
      }
    }
  }
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(19, 38, 3, 3);
  ctx.fillRect(30, 48, 3, 3);

  // Youthful Nordic Oak Outdoor Decor Shelf Rack (right half, world x ~ 404..426)
  drawOutlineRect(ctx, 38, 72, 24, 70, '#D49A5A', '#362419');
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(40, 74, 20, 62);
  // Shelf tiers
  for (const sy of [90, 110, 130]) {
    ctx.fillStyle = '#362419';
    ctx.fillRect(39, sy, 22, 3);
    ctx.fillStyle = '#B87A44';
    ctx.fillRect(40, sy, 20, 2);
  }
  // Top shelf: mini potted cactus + teal ceramic vase
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(43, 81, 5, 9);
  ctx.fillStyle = '#3B8C7E';
  ctx.fillRect(51, 80, 6, 10);
  // Mid shelf: stacked design magazines & golden globe decor
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(42, 104, 8, 6);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(52, 102, 6, 8);
  // Bottom shelf: woven rattan storage basket
  drawOutlineRect(ctx, 42, 116, 16, 14, '#E0A96D', '#4A2F1B');
  ctx.fillStyle = '#B98047';
  ctx.fillRect(44, 120, 12, 2);
  ctx.fillRect(44, 125, 12, 2);

  return c;
}

/**
 * Scandinavian Oak Outdoor Bench w/ Sage & Mustard Cushions + Brass Floor Lamp (66 x 88)
 */
export function buildFurnitureStoreOutdoorLoungeProp(): HTMLCanvasElement {
  const W = 66;
  const H = 88;
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(28, 32, 26, 0.22)';
  ctx.fillRect(4, H - 8, W - 8, 6);

  // Brass standing arched floor lamp (left)
  drawOutlineRect(ctx, 8, H - 9, 12, 5, '#785032', '#362419');
  ctx.fillStyle = '#362419';
  ctx.fillRect(12, 20, 4, 60);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(13, 21, 2, 58);
  ctx.fillRect(13, 18, 11, 3);
  drawOutlineRect(ctx, 18, 21, 13, 10, '#FEF08A', '#78350F');
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(20, 23, 9, 6);

  // Cozy oak display bench (right)
  drawOutlineRect(ctx, 20, 50, 42, 15, '#D49A5A', '#362419');
  ctx.fillStyle = '#E8BA84';
  ctx.fillRect(22, 52, 38, 3);
  // Cushioned bench seat + legs
  drawOutlineRect(ctx, 18, 64, 46, 10, '#54AB9A', '#1F4D44');
  ctx.fillStyle = '#7ED6C4';
  ctx.fillRect(20, 65, 42, 3);
  // Legs
  drawOutlineRect(ctx, 20, 74, 5, 10, '#9C683E', '#362419');
  drawOutlineRect(ctx, 57, 74, 5, 10, '#9C683E', '#362419');
  // Mustard & Coral decorative throw pillows
  drawOutlineRect(ctx, 23, 54, 11, 10, '#FBBF24', '#78350F');
  drawOutlineRect(ctx, 48, 54, 11, 10, '#FB7185', '#781D3A');

  return c;
}

/**
 * Outdoor Showroom Vignette on Right Plaza:
 * Mustard Bouclé Armchair + Round Oak Side Table w/ Ceramic Vase + Warm Bollard Light (60 x 72)
 */
export function buildFurnitureStoreSideDisplayProp(): HTMLCanvasElement {
  const W = 60;
  const H = 72;
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(28, 32, 26, 0.22)';
  ctx.fillRect(4, H - 8, W - 8, 6);

  // Round Scandinavian oak coffee table (left)
  drawOutlineRect(ctx, 6, 46, 20, 6, '#D49A5A', '#362419');
  ctx.fillStyle = '#F0C896';
  ctx.fillRect(8, 47, 16, 2);
  drawOutlineRect(ctx, 10, 52, 3, 14, '#9C683E', '#362419');
  drawOutlineRect(ctx, 19, 52, 3, 14, '#9C683E', '#362419');
  // Cute ceramic vase & blossom sprig on table
  drawOutlineRect(ctx, 12, 38, 8, 8, '#3B8C7E', '#1F4D44');
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(13, 33, 6, 5);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(15, 31, 3, 3);

  // Designer Mustard Bouclé Lounge Armchair (center-right)
  drawOutlineRect(ctx, 28, 34, 22, 18, '#F59E0B', '#583106');
  ctx.fillStyle = '#FCD34D';
  ctx.fillRect(30, 36, 18, 8);
  drawOutlineRect(ctx, 25, 44, 28, 12, '#D97706', '#583106');
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(28, 45, 22, 5);
  // Chair wooden legs
  drawOutlineRect(ctx, 28, 56, 4, 10, '#7C4F2B', '#362419');
  drawOutlineRect(ctx, 46, 56, 4, 10, '#7C4F2B', '#362419');

  // Modern architectural garden bollard light (far right)
  drawOutlineRect(ctx, 51, 32, 8, 36, '#334155', '#0F172A');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(53, 35, 4, 7);

  return c;
}

/**
 * Cream & Sage Architectural Planter Box bursting with Foliage & Blooms (44 x 50)
 */
export function buildFurnitureStorePlanterProp(variant: 0 | 1): HTMLCanvasElement {
  const W = 44;
  const H = 50;
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(28, 32, 26, 0.22)';
  ctx.fillRect(3, H - 7, W - 6, 5);

  // Fluted planter box
  const potMain = variant === 0 ? '#FAF4E8' : '#E5B293';
  const potTrim = variant === 0 ? '#54AB9A' : '#3B8C7E';
  drawOutlineRect(ctx, 4, 26, W - 8, 19, potMain, '#362419');
  ctx.fillStyle = potTrim;
  ctx.fillRect(5, 27, W - 10, 4);
  for (let fx = 8; fx < W - 10; fx += 6) {
    ctx.fillStyle = variant === 0 ? '#DED4C0' : '#C98A67';
    ctx.fillRect(fx, 33, 2, 10);
  }

  // Lush foliage bush & colorful blossoms
  ctx.fillStyle = '#1F4D32';
  ctx.fillRect(5, 11, 34, 16);
  ctx.fillRect(9, 7, 26, 6);
  ctx.fillStyle = '#3D945D';
  ctx.fillRect(7, 12, 30, 14);
  ctx.fillRect(11, 8, 22, 6);
  ctx.fillStyle = '#6BCB8B';
  ctx.fillRect(10, 10, 22, 6);

  const cA = variant === 0 ? '#F472B6' : '#FACC15';
  const cB = variant === 0 ? '#FDE047' : '#FB7185';
  const cC = variant === 0 ? '#A78BFA' : '#FFFFFF';
  for (const [bx, by, col] of [
    [11, 14, cA],
    [20, 9, cB],
    [29, 14, cC],
    [16, 19, cC],
    [25, 19, cA],
  ] as const) {
    ctx.fillStyle = col;
    ctx.fillRect(bx, by, 4, 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx + 1, by + 1, 2, 2);
  }

  return c;
}

/**
 * Gentle animated warm window glow, fairy bulbs under awnings & garden lamps
 */
export function drawFurnitureStoreAnimatedAccent(
  ctx: CanvasRenderingContext2D,
  propId: string,
  tick: number
) {
  if (propId === 'furniture_store') {
    const bx = FURNITURE_STORE_STALL.x;
    const by = FURNITURE_STORE_STALL.y;
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.004);

    ctx.save();
    // Twinkling warm fairy bulbs tucked right below the striped awnings
    for (const startX of [bx + 22, bx + 174]) {
      for (let i = 0; i < 6; i++) {
        const twinkle = 0.45 + 0.55 * Math.sin(tick * 0.006 + i * 1.1);
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = i % 2 === 0 ? '#FEF08A' : '#FDE68A';
        ctx.fillRect(startX + i * 12, by + 112, 3, 2);
      }
    }

    // Warm interior showroom pendant & floor lamp shimmer inside left/right showcase windows
    ctx.globalAlpha = 0.25 + pulse * 0.35;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(bx + 62, by + 135, 14, 14);
    ctx.fillRect(bx + 190, by + 134, 16, 14);
    ctx.fillRect(bx + 124, by + 57, 16, 10);
    ctx.restore();
  } else if (propId === 'furniture_store_lounge_l') {
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.0042 + 0.8);
    ctx.save();
    ctx.globalAlpha = 0.3 + pulse * 0.35;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(85 + 17, 670 + 30, 15, 8);
    ctx.restore();
  } else if (propId === 'furniture_store_display_r') {
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.0042 + 2.1);
    ctx.save();
    ctx.globalAlpha = 0.35 + pulse * 0.4;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(362 + 52, 686 + 34, 6, 9);
    ctx.restore();
  }
}
