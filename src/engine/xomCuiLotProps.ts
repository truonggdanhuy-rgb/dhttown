import thousandSunnyUrl from '../assets/thousand_sunny.png';
import {
  buildHibiscusShrubProp,
  buildLowRiversideSedgeProp,
  buildLushFlowerPatchProp,
  buildWhiteDaisyTuftProp,
} from './xomCuiCountrysideProps';
import {
  FURNITURE_STORE_STALL,
  RESTAURANT_STALL,
  SANRIO_STORE_STALL,
  type Point2D,
  type WorldRect,
} from './xomCuiWorld';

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

const PIXEL_FONT_5: Record<string, string[]> = {
  A: ['0110', '1001', '1111', '1001', '1001'],
  B: ['1110', '1001', '1110', '1001', '1110'],
  E: ['1111', '1000', '1110', '1000', '1111'],
  I: ['111', '010', '010', '010', '111'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  O: ['0110', '1001', '1001', '1001', '0110'],
  P: ['1110', '1001', '1110', '1000', '1000'],
  Q: ['0110', '1001', '1001', '1011', '0111'],
  R: ['1110', '1001', '1110', '1010', '1001'],
  S: ['0111', '1000', '0110', '0001', '1110'],
  T: ['1111', '0100', '0100', '0100', '0100'],
  U: ['1001', '1001', '1001', '1001', '0110'],
  X: ['1001', '0110', '0110', '1001', '1001'],
  Y: ['1001', '1001', '0110', '0100', '0100'],
  ' ': ['00', '00', '00', '00', '00'],
};

function drawPixelLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  topY: number,
  scale: number,
  color: string,
  shadowColor?: string
) {
  const glyphs = text.split('').map((ch) => PIXEL_FONT_5[ch] ?? PIXEL_FONT_5[' ']);
  const gap = scale;
  let totalW = 0;
  for (let i = 0; i < glyphs.length; i++) {
    totalW += glyphs[i][0].length * scale;
    if (i < glyphs.length - 1) totalW += gap;
  }
  let curX = Math.round(cx - totalW / 2);
  for (const g of glyphs) {
    const gw = g[0].length * scale;
    for (let r = 0; r < g.length; r++) {
      for (let c = 0; c < g[r].length; c++) {
        if (g[r][c] === '1') {
          if (shadowColor) {
            ctx.fillStyle = shadowColor;
            ctx.fillRect(curX + c * scale, topY + r * scale + scale, scale, scale);
          }
          ctx.fillStyle = color;
          ctx.fillRect(curX + c * scale, topY + r * scale, scale, scale);
        }
      }
    }
    curX += gw + gap;
  }
}

// --- Furniture Store Exterior ---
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

// --- Restaurant Exterior ---
/**
 * Pixel HD 1-Story Luxury European Bistro ("QUAN XA") with Chef's Hat Roof ("Nóc nhà mũ đầu bếp") for Lot 4 (332 x 220).
 */
export function buildRestaurantExteriorProp(): HTMLCanvasElement {
  const c = createCanvas(332, 220);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ground stone courtyard apron shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(14, 202, 304, 16);

  const bx1 = 18;
  const bw = 296;
  const wallTopY = 68;
  const wallBotY = 206;
  const wallH = wallBotY - wallTopY; // 138px (1-story grand European ceiling)

  // 1. GRAND 1-STORY EUROPEAN MANSARD ROOF & SCULPTED CHEF'S HAT ("Mũ Đầu Bếp") CROWN
  // Side French Haussmann zinc mansard roof wings (y = 38..68)
  drawOutlineRect(ctx, bx1 - 6, 40, bw + 12, 28, '#334155', '#0F172A');
  ctx.fillStyle = '#475569';
  ctx.fillRect(bx1 - 4, 42, bw + 8, 6);
  // Zinc standing-seam vertical ribs
  for (let rx = bx1 + 2; rx < bx1 + bw; rx += 10) {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(rx, 41, 2, 25);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(rx + 2, 42, 1, 23);
  }
  // Ornate wrought-iron roof cresting rail along wing eaves
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(bx1 - 4, 37, bw + 8, 3);
  for (let rx = bx1; rx < bx1 + bw; rx += 8) {
    ctx.fillStyle = '#D97706';
    ctx.fillRect(rx, 34, 2, 4);
  }
  // Carved limestone & brushed gold entablature cornice (y = 60..70)
  drawOutlineRect(ctx, bx1 - 8, 60, bw + 16, 10, '#E7DCC8', '#1E293B');
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(bx1 - 6, 61, bw + 12, 2);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(bx1 - 6, 66, bw + 12, 2);

  // Flanking golden roof-edge finials & European dormer glow lanterns
  for (const fx of [bx1 - 2, bx1 + bw - 6]) {
    drawOutlineRect(ctx, fx, 28, 8, 12, '#1E293B', '#09090B');
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(fx + 2, 25, 4, 3);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(fx + 2, 31, 4, 5);
  }

  // Sculpted Parisian Toque Blanche ("Mũ Đầu Bếp") dome centered above facade (cx = 166, y = 2..56)
  const hatCx = 166;
  const puffBands: Array<[number, number, number, string]> = [
    [54, 46, 18, '#E2E8F0'], // lower pleated band transition
    [62, 38, 14, '#F1F5F9'],
    [68, 28, 14, '#FFFFFF'], // wide fluffy chef hat crown
    [62, 18, 12, '#FFFFFF'],
    [48, 10, 10, '#F8FAFC'],
    [28, 4, 7, '#FFFFFF'],
  ];
  // Outer crisp pixel-art outline silhouette of chef's hat dome
  for (const [halfW, topY, h] of puffBands) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(hatCx - halfW - 2, topY - 2, halfW * 2 + 4, h + 4);
  }
  // Extra organic cloud lobes for puffy toque crown
  for (const [ox, oy, rw, rh] of [
    [-46, 14, 24, 18],
    [22, 14, 24, 18],
    [-26, 6, 26, 16],
    [0, 6, 26, 16],
  ]) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(hatCx + ox - 2, oy - 2, rw + 4, rh + 4);
  }
  // Pure white & pearl shading fill inside dome
  for (const [halfW, topY, h, col] of puffBands) {
    ctx.fillStyle = col;
    ctx.fillRect(hatCx - halfW, topY, halfW * 2, h);
  }
  for (const [ox, oy, rw, rh] of [
    [-46, 14, 24, 18],
    [22, 14, 24, 18],
    [-26, 6, 26, 16],
    [0, 6, 26, 16],
  ]) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(hatCx + ox, oy, rw, rh);
  }
  // Soft shadow on right & lower-right curves of toque for 3D volume
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(hatCx + 42, 18, 18, 28);
  ctx.fillRect(hatCx + 24, 42, 32, 10);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(hatCx - 54, 40, 108, 10);
  // Crisp vertical chef's hat pleats ("nếp gấp mũ đầu bếp")
  for (const px of [-44, -26, -9, 9, 26, 44]) {
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(hatCx + px, 16, 2, 32);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(hatCx + px + 2, 18, 2, 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(hatCx + px - 2, 14, 2, 30);
  }

  // Sculpted Toque Base Collar Band + Gold Culinary Crest
  drawOutlineRect(ctx, hatCx - 56, 46, 112, 15, '#F8FAFC', '#0F172A');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(hatCx - 54, 55, 108, 4);
  // Gilded laurel & crossed cutlery emblem on toque headband
  drawOutlineRect(ctx, hatCx - 16, 48, 32, 11, '#78350F', '#0F172A');
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(hatCx - 13, 50, 26, 2);
  ctx.fillRect(hatCx - 13, 55, 26, 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(hatCx - 3, 51, 6, 5);

  // 2. LUXURY CREAM LIMESTONE EUROPEAN FACADE (y = 68..206)
  drawOutlineRect(ctx, bx1, wallTopY, bw, wallH, '#FAF3E7', '#1E293B');
  // Subtle horizontal French ashlar limestone courses
  for (let ay = wallTopY + 14; ay < 176; ay += 14) {
    ctx.fillStyle = '#E9DEC9';
    ctx.fillRect(bx1 + 2, ay, bw - 4, 1);
  }

  // Polished Verde-Slate & Cream Wainscoting Dado Base (y = 176..206)
  drawOutlineRect(ctx, bx1 + 2, 176, bw - 4, 30, '#3F2E21', '#1E1B18');
  ctx.fillStyle = '#D97706';
  ctx.fillRect(bx1 + 4, 176, bw - 8, 2);
  // Framed wainscoting recessed panels below left & right windows
  for (const px of [34, 66, 98, 206, 238, 270]) {
    drawOutlineRect(ctx, px, 181, 26, 19, '#5C402C', '#1C1917');
    ctx.fillStyle = '#7C583E';
    ctx.fillRect(px + 3, 183, 20, 2);
  }

  // 4 Fluted Marble Corinthian Pilasters (flanking windows & doorway)
  for (const px of [bx1, 124, 196, bx1 + bw - 14]) {
    drawOutlineRect(ctx, px, wallTopY, 14, wallH, '#EFE5D3', '#1E293B');
    // Fluted vertical grooves
    ctx.fillStyle = '#D6C7AF';
    ctx.fillRect(px + 4, wallTopY + 10, 2, wallH - 22);
    ctx.fillRect(px + 9, wallTopY + 10, 2, wallH - 22);
    // Gold & limestone Corinthian capital at top
    drawOutlineRect(ctx, px - 2, wallTopY, 18, 9, '#F59E0B', '#1E293B');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(px, wallTopY + 2, 14, 2);
    // Stepped plinth base at bottom
    drawOutlineRect(ctx, px - 2, wallBotY - 12, 18, 12, '#C7B69B', '#1E293B');
  }

  // 3. ILLUMINATED GILDED EUROPEAN SIGNBOARD ("QUAN XA") over entrance (y = 58..88)
  drawOutlineRect(ctx, 82, 58, 168, 29, '#1C1917', '#09090B');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(85, 61, 162, 2);
  ctx.fillRect(85, 82, 162, 2);
  // Left miniature chef cloche icon on signboard
  drawOutlineRect(ctx, 94, 69, 13, 8, '#CBD5E1', '#0F172A');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(97, 71, 4, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(100, 66, 2, 3);
  drawPixelLabel(ctx, 'QUAN XA', 176, 67, 2, '#FEF3C7', '#92400E');

  // 4. STRIPED BURGUNDY & CREAM SCALLOPED EUROPEAN AWNINGS OVER BAY WINDOWS
  const drawScallopedAwning = (ax: number, aw: number) => {
    const stripeW = 10;
    for (let i = 0; i * stripeW < aw; i++) {
      const sx = ax + i * stripeW;
      const w = Math.min(stripeW, ax + aw - sx);
      const isBurgundy = i % 2 === 0;
      drawOutlineRect(ctx, sx, 86, w, 14, isBurgundy ? '#881337' : '#FFFBEB', '#0F172A');
      // Scalloped hanging valance tooth & gold trim
      ctx.fillStyle = isBurgundy ? '#BE123C' : '#FDE68A';
      ctx.fillRect(sx + 1, 96, Math.max(1, w - 2), 3);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(sx + 1, 100, Math.max(1, w - 2), 2);
    }
  };
  drawScallopedAwning(33, 90);
  drawScallopedAwning(209, 90);

  // 5. TALL ARCHED GLOWING FRENCH CAFE WINDOWS + CHANDELIERS + FLOWER BOXES
  const drawFrenchDiningWindow = (wx: number) => {
    // Carved limestone arch frame
    drawOutlineRect(ctx, wx, 102, 86, 70, '#1E293B', '#09090B');
    // Warm sunlit golden restaurant interior glow
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(wx + 4, 106, 78, 62);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(wx + 4, 106, 78, 12);

    // Ornate mini brass pendant chandeliers inside window
    for (const lx of [wx + 22, wx + 64]) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(lx, 106, 2, 7);
      drawOutlineRect(ctx, lx - 5, 113, 12, 6, '#F59E0B', '#78350F');
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(lx - 3, 119, 8, 3);
    }

    // Interior white-linen bistro table, wine bottle & silver cloche
    drawOutlineRect(ctx, wx + 16, 149, 54, 11, '#F8FAFC', '#334155');
    ctx.fillStyle = '#78350F';
    ctx.fillRect(wx + 24, 160, 38, 6);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(wx + 37, 142, 12, 7); // cloche
    ctx.fillStyle = '#15803D';
    ctx.fillRect(wx + 24, 141, 4, 8); // wine bottle
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(wx + 57, 143, 3, 6); // candlestick

    // Crisp Parisian French casement brass/iron mullions
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(wx + 42, 106, 2, 62);
    ctx.fillRect(wx + 4, 134, 78, 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(wx + 42, 133, 2, 4);

    // Subtle glass specular diagonal reflection
    ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.fillRect(wx + 7, 106, 9, 62);
    ctx.fillRect(wx + 20, 106, 4, 62);

    // Wrought-iron window box overflowing with red & pink geraniums
    drawOutlineRect(ctx, wx - 2, 168, 90, 9, '#27272A', '#09090B');
    ctx.fillStyle = '#15803D';
    ctx.fillRect(wx + 2, 163, 82, 6);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(wx + 6, 162, 14, 3);
    ctx.fillRect(wx + 44, 162, 18, 3);
    for (const fx of [wx + 10, wx + 24, wx + 38, wx + 54, wx + 70]) {
      ctx.fillStyle = '#E11D48';
      ctx.fillRect(fx, 162, 5, 4);
      ctx.fillStyle = '#FDA4AF';
      ctx.fillRect(fx + 1, 162, 2, 2);
    }
  };

  drawFrenchDiningWindow(35);
  drawFrenchDiningWindow(211);

  // 6. CENTER ARCHED GRAND EUROPEAN ENTRANCE PORTAL (x = 136..196, y = 94..206)
  // Rounded gold & bronze arch doorway frame
  drawOutlineRect(ctx, 135, 92, 62, 114, '#D97706', '#1E293B');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(138, 94, 56, 2);
  // Warm glowing fanlight transom above glass sliding doors
  drawOutlineRect(ctx, 140, 96, 52, 12, '#FEF08A', '#78350F');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(160, 98, 12, 8);
  ctx.fillStyle = '#92400E';
  ctx.fillRect(152, 97, 2, 10);
  ctx.fillRect(178, 97, 2, 10);

  // Vestibule warm interior behind parting glass doors (doorY = sy + 108)
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(140, 108, 52, 92);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(156, 110, 20, 6);

  // Plush Crimson Velvet & Gold Welcome Runner at threshold
  drawOutlineRect(ctx, 134, 203, 64, 13, '#881337', '#1E1B18');
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(137, 205, 58, 9);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(137, 205, 58, 2);
  ctx.fillRect(137, 212, 58, 2);

  // Ornate brass wall carriage lanterns beside far left & far right pilasters
  for (const lx of [bx1 + 3, bx1 + bw - 11]) {
    drawOutlineRect(ctx, lx, 112, 8, 15, '#F59E0B', '#18181B');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx + 2, 115, 4, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(lx + 3, 116, 2, 3);
  }

  return c;
}

/**
 * Animated parting glass doors & welcome glow when player approaches Quán Xá on Lot 4.
 */
export function drawRestaurantDoorAndWelcomeOverlay(
  ctx: CanvasRenderingContext2D,
  doorOpenProgress: number,
  tick: number
) {
  const sx = RESTAURANT_STALL.x;
  const sy = RESTAURANT_STALL.y;
  const doorX = sx + 140;
  const doorY = sy + 108;
  const fullDoorW = 52;
  const doorH = 92;
  const halfW = fullDoorW / 2;

  const clamped = Math.max(0, Math.min(1, doorOpenProgress));
  const eased = 1 - Math.pow(1 - clamped, 3);
  const slideOffset = Math.round(eased * (halfW - 4));
  const leafVisibleW = Math.max(4, halfW - slideOffset);

  ctx.save();
  // Left French brass-trimmed glass door leaf
  drawOutlineRect(ctx, doorX, doorY, leafVisibleW, doorH, '#334155', '#0F172A');
  if (leafVisibleW > 4) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.fillRect(doorX + 2, doorY + 2, leafVisibleW - 4, doorH - 22);
    // Lower brass/walnut kickplate
    ctx.fillStyle = '#78350F';
    ctx.fillRect(doorX + 2, doorY + doorH - 19, leafVisibleW - 4, 17);
    if (leafVisibleW >= 12) {
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(doorX + leafVisibleW - 4, doorY + 42, 2, 14);
    }
  }

  // Right French brass-trimmed glass door leaf
  const rightLeafX = doorX + fullDoorW - leafVisibleW;
  drawOutlineRect(ctx, rightLeafX, doorY, leafVisibleW, doorH, '#334155', '#0F172A');
  if (leafVisibleW > 4) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.fillRect(rightLeafX + 2, doorY + 2, leafVisibleW - 4, doorH - 22);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(rightLeafX + 2, doorY + doorH - 19, leafVisibleW - 4, 17);
    if (leafVisibleW >= 12) {
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(rightLeafX + 2, doorY + 42, 2, 14);
    }
  }

  // Warm floating chef cloche bubble above doorway when open
  if (clamped > 0.25) {
    const bob = Math.round(Math.sin(tick * 0.008) * 2);
    const bx = RESTAURANT_STALL.doorCenterX;
    const by = sy + 96 + bob;
    ctx.globalAlpha = Math.min(1, (clamped - 0.25) / 0.5);
    drawOutlineRect(ctx, bx - 14, by - 10, 28, 16, '#FFFBEB', '#92400E');
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(bx - 7, by - 5, 14, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(bx - 4, by - 4, 4, 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx - 9, by + 2, 18, 2);
  }
  ctx.restore();
}

/**
 * Decorative Non-Sittable Luxury European Bistro Table & Ornate Chairs (106 x 68 Pixel HD).
 */
export function buildEuropeanPatioTableSetProp(side: 'left' | 'right'): HTMLCanvasElement {
  const c = createCanvas(106, 68);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ground contact shadow on European marble plaza
  ctx.fillStyle = 'rgba(15, 23, 42, 0.20)';
  ctx.fillRect(10, 56, 86, 9);

  // Helper: Ornate wrought-iron & crimson velvet European Bistro Chair (purely decorative)
  const drawBistroChair = (cx: number, cy: number) => {
    // Tapered cabriole legs
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(cx + 3, cy + 16, 4, 14);
    ctx.fillRect(cx + 19, cy + 16, 4, 14);
    ctx.fillRect(cx + 7, cy + 18, 3, 10);
    ctx.fillRect(cx + 16, cy + 18, 3, 10);
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx + 4, cy + 16, 2, 12);
    ctx.fillRect(cx + 20, cy + 16, 2, 12);

    // Ornate arched brass & wrought-iron filigree backrest
    drawOutlineRect(ctx, cx + 2, cy, 22, 14, '#1E293B', '#09090B');
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(cx + 4, cy + 1, 18, 2); // gold crown rail
    // Open lattice diamond bars showing light through back
    ctx.fillStyle = '#FAF5EE';
    ctx.fillRect(cx + 6, cy + 4, 4, 8);
    ctx.fillRect(cx + 16, cy + 4, 4, 8);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(cx + 12, cy + 4, 2, 8);

    // Plush crimson velvet cushion seat with gold trim
    drawOutlineRect(ctx, cx + 1, cy + 12, 24, 8, '#9F1239', '#09090B');
    ctx.fillStyle = '#E11D48';
    ctx.fillRect(cx + 3, cy + 13, 20, 3);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(cx + 3, cy + 17, 20, 1);
  };

  // Place two ornate chairs symmetrically flanking the marble bistro table
  drawBistroChair(6, 22);
  drawBistroChair(74, 22);

  // Subtle decorative European velvet stanchion / lantern post on outer side
  const lampX = side === 'left' ? 4 : 96;
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(lampX, 46, 6, 12);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(lampX + 1, 47, 4, 3);

  // Center Round Carrara Marble & Wrought-Iron French Cafe Table (cx = 53)
  // Scrolled iron tripod base & central fluted column
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(49, 34, 8, 23);
  ctx.fillRect(39, 54, 28, 6);
  ctx.fillRect(35, 57, 36, 4);
  ctx.fillStyle = '#475569';
  ctx.fillRect(51, 35, 4, 20);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(49, 43, 8, 2); // brass ring collar
  ctx.fillRect(41, 55, 24, 2);

  // Oval Carrara White Marble Tabletop with gleaming brass rim
  drawOutlineRect(ctx, 32, 24, 42, 14, '#D97706', '#09090B');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(34, 25, 38, 2);
  drawOutlineRect(ctx, 34, 22, 38, 12, '#FFFDF9', '#1E293B');
  // Delicate grey Carrara marble veining
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(39, 26, 10, 2);
  ctx.fillRect(53, 28, 12, 2);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(45, 29, 8, 2);

  // Fine European Cafe Table Setting: Crystal rose bud vase + porcelain espresso cup + pastry
  // Center crystal vase & crimson rose
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(51, 17, 4, 7);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(52, 18, 2, 4);
  ctx.fillStyle = '#15803D';
  ctx.fillRect(52, 13, 2, 4);
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(50, 9, 6, 5);
  ctx.fillStyle = '#FDA4AF';
  ctx.fillRect(51, 10, 2, 2);

  // Left teacup & saucer + Right golden croissant plate
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(39, 27, 7, 3);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(40, 24, 5, 4);
  ctx.fillStyle = '#78350F';
  ctx.fillRect(41, 24, 3, 2);

  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(59, 27, 8, 3);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(60, 24, 6, 3);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(61, 24, 3, 2);

  return c;
}

export function buildRestaurantMenuEaselProp(): HTMLCanvasElement {
  const c = createCanvas(36, 50);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(6, 44, 24, 5);
  // Gilded mahogany A-frame European bistro menu easel
  ctx.fillStyle = '#451A03';
  ctx.fillRect(9, 10, 3, 36);
  ctx.fillRect(24, 10, 3, 36);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(16, 4, 4, 4); // brass top crown finial
  drawOutlineRect(ctx, 7, 8, 22, 29, '#78350F', '#1E1B18');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(8, 9, 20, 1);
  ctx.fillRect(8, 35, 20, 1);
  drawOutlineRect(ctx, 10, 11, 16, 23, '#1E293B', '#09090B');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(13, 14, 10, 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(12, 19, 12, 2);
  ctx.fillRect(12, 23, 9, 2);
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(12, 27, 10, 2);
  return c;
}

// --- Sanrio Store Exterior ---
function drawMiniBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  mainCol: string,
  hiCol: string,
  outline = '#5E243B'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(cx - 7, cy - 3, 6, 6);
  ctx.fillRect(cx + 1, cy - 3, 6, 6);
  ctx.fillRect(cx - 2, cy - 2, 4, 4);
  ctx.fillStyle = mainCol;
  ctx.fillRect(cx - 6, cy - 2, 4, 4);
  ctx.fillRect(cx + 2, cy - 2, 4, 4);
  ctx.fillStyle = hiCol;
  ctx.fillRect(cx - 5, cy - 2, 2, 2);
  ctx.fillRect(cx + 3, cy - 2, 2, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(cx - 1, cy - 1, 2, 2);
}

/**
 * Draws the side-hanging wrought-iron & gold oval signboard featuring My Melody!
 * Positioned on the right facade side (local x = 304..331, y = 74..136).
 */
function drawSideMelodySignboard(ctx: CanvasRenderingContext2D, anchorX: number, topY: number) {
  // Ornate wrought-iron & gold scroll bracket projecting rightward
  ctx.fillStyle = '#3B232E';
  ctx.fillRect(anchorX - 2, topY + 2, 28, 4);
  ctx.fillRect(anchorX, topY + 6, 4, 16);
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(anchorX - 1, topY + 3, 26, 2);
  ctx.fillRect(anchorX + 22, topY + 1, 4, 6);
  // Diagonal scroll brace
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#4A2B38' : '#D9A441';
    ctx.fillRect(anchorX + 2 + i, topY + 15 - Math.floor(i * 0.8), 2, 2);
  }

  // Hanging chains
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(anchorX + 9, topY + 6, 2, 5);
  ctx.fillRect(anchorX + 20, topY + 6, 2, 5);

  // Sculpted gold-and-pearl oval/shield hanging signboard (26 x 34)
  const sx = anchorX + 2;
  const sy = topY + 11;
  // Dark outline + gold outer bezel
  ctx.fillStyle = '#4A2434';
  ctx.fillRect(sx + 2, sy, 22, 34);
  ctx.fillRect(sx, sy + 2, 26, 30);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(sx + 3, sy + 1, 20, 32);
  ctx.fillRect(sx + 1, sy + 3, 24, 28);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(sx + 3, sy + 1, 20, 2);
  // Soft pastel-pink enamel signboard field
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(sx + 3, sy + 3, 20, 28);
  ctx.fillStyle = '#FDF2F8';
  ctx.fillRect(sx + 4, sy + 4, 18, 12);

  // Crisp Pixel HD My Melody Portrait inside the hanging sign!
  const mx = sx + 13;
  const my = sy + 19;

  // Melody bunny hood ears (left upright ear, right cute flopped ear!)
  ctx.fillStyle = '#702446';
  ctx.fillRect(mx - 6, my - 13, 5, 9);
  ctx.fillRect(mx + 2, my - 12, 5, 6);
  ctx.fillRect(mx + 5, my - 8, 4, 5);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(mx - 5, my - 12, 3, 7);
  ctx.fillRect(mx + 3, my - 11, 3, 5);
  ctx.fillRect(mx + 6, my - 7, 2, 3);
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(mx - 5, my - 11, 1, 5);

  // Melody pink hood around face
  ctx.fillStyle = '#702446';
  ctx.fillRect(mx - 8, my - 6, 16, 12);
  ctx.fillRect(mx - 7, my - 7, 14, 13);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(mx - 7, my - 5, 14, 10);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(mx - 6, my - 6, 12, 10);

  // Melody sweet white face oval
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(mx - 5, my - 3, 10, 7);
  ctx.fillRect(mx - 4, my - 4, 8, 8);

  // Cute round dark eyes, pink blush & tiny yellow nose
  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(mx - 3, my - 1, 2, 2);
  ctx.fillRect(mx + 1, my - 1, 2, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(mx - 1, my + 1, 2, 1);
  ctx.fillStyle = '#FDA4AF';
  ctx.fillRect(mx - 4, my + 1, 1, 1);
  ctx.fillRect(mx + 3, my + 1, 1, 1);

  // Signature white daisy flower on Melody's right hood side
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(mx + 2, my - 6, 4, 3);
  ctx.fillRect(mx + 3, my - 7, 2, 5);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(mx + 3, my - 5, 2, 1);

  // Gold ribbon tassel below the hanging sign
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(mx - 1, sy + 33, 2, 4);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(mx - 2, sy + 36, 4, 2);
}

/**
 * Builds the Pixel HD White 1-Story Luxury Japanese Boutique "SANRIO STORE" exterior sprite (332 x 196).
 * Main facade spans x = 24..306 (center = 165 -> world x = 1259).
 * Doorway vestibule spans local x = 140..190, y = 85..177 (doors rendered dynamically in XomCuiCanvas).
 */
export function buildSanrioStoreProp(): HTMLCanvasElement {
  const w = SANRIO_STORE_STALL.w; // 332
  const h = SANRIO_STORE_STALL.h; // 196
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const bx1 = 24;
  const bx2 = 306;
  const bw = bx2 - bx1; // 282
  const cx = Math.round((bx1 + bx2) / 2); // 165

  // 1. Soft architectural plaza shadow
  ctx.fillStyle = 'rgba(71, 85, 105, 0.20)';
  ctx.fillRect(bx1 - 6, h - 10, bw + 12, 10);

  // 2. Luxury White Rooftop Boutique Signboard ("SANRIO STORE") with champagne gold bezel & ribbon bow
  drawOutlineRect(ctx, cx - 86, 6, 172, 26, '#FFFFFF', '#64748B');
  drawOutlineRect(ctx, cx - 84, 8, 168, 22, '#FFFFFF', '#D9A441');
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(cx - 82, 10, 164, 18);
  // Subtle champagne gold corner rivets
  for (const [rx, ry] of [
    [cx - 80, 11],
    [cx + 78, 11],
    [cx - 80, 25],
    [cx + 78, 25],
  ]) {
    ctx.fillStyle = '#D97706';
    ctx.fillRect(rx, ry, 2, 2);
  }
  drawPixelLabel(ctx, 'SANRIO STORE', cx, 14, 2, '#9D174D', '#FBCFE8');
  drawMiniBow(ctx, cx, 6, '#EC4899', '#FBCFE8', '#5E243B');

  // 3. Single-Story Pure Pearl-White Sloped Mansard Roof & Cornice (y = 29..58)
  for (let row = 0; row < 20; row++) {
    const ry = 29 + row;
    const inset = Math.max(0, Math.round((19 - row) * 0.65));
    const rx = bx1 - 4 + inset;
    const rw = bw + 8 - inset * 2;
    ctx.fillStyle =
      row === 0 || row === 19
        ? '#64748B'
        : row % 4 === 0
          ? '#E2E8F0'
          : row % 2 === 0
            ? '#F8FAFC'
            : '#FFFFFF';
    ctx.fillRect(rx, ry, rw, 1);
  }
  // Vertical subtle silver & gold architectural standing seams on white roof
  for (let gx = bx1 + 18; gx <= bx2 - 18; gx += 30) {
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(gx, 32, 2, 15);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(gx, 32, 1, 15);
  }
  // White & gold ornamental crown cornice molding
  drawOutlineRect(ctx, bx1 - 6, 48, bw + 12, 10, '#FFFFFF', '#475569');
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(bx1 - 4, 50, bw + 8, 3);
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(bx1 - 5, 54, bw + 10, 2);

  // 4. Side Hanging My Melody Signboard on Right Facade ("tấm biển treo bên hông hình Melody")
  drawSideMelodySignboard(ctx, bx2, 62);

  // Left Side Decorative White-Gold Bracket + Soft Pastel Pink Chōchin Lantern
  ctx.fillStyle = '#475569';
  ctx.fillRect(bx1 - 14, 68, 14, 3);
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(bx1 - 13, 69, 12, 1);
  drawOutlineRect(ctx, bx1 - 16, 71, 11, 14, '#FFFFFF', '#64748B');
  ctx.fillStyle = '#FCE7F3';
  ctx.fillRect(bx1 - 14, 73, 7, 10);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(bx1 - 12, 75, 3, 6);
  ctx.fillStyle = '#475569';
  ctx.fillRect(bx1 - 14, 71, 7, 2);
  ctx.fillRect(bx1 - 14, 83, 7, 2);

  // 5. Crisp Pure White & Blush-Rose Scalloped Storefront Awning (y = 58..77)
  drawOutlineRect(ctx, bx1 - 8, 58, bw + 16, 18, '#FFFFFF', '#475569');
  const stripeW = 14;
  for (let sx = bx1 - 6, idx = 0; sx < bx2 + 6; sx += stripeW, idx++) {
    const sw = Math.min(stripeW, bx2 + 6 - sx);
    // Crisp gleaming white stripes alternating with delicate pale sakura-blush stripes
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#FBCFE8';
    ctx.fillRect(sx, 60, sw, 13);
    ctx.fillStyle = idx % 2 === 0 ? '#E2E8F0' : '#F472B6';
    ctx.fillRect(sx, 71, sw, 3);
    // Scalloped bottom fringe
    ctx.fillStyle = '#475569';
    ctx.fillRect(sx, 76, sw, 2);
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#FBCFE8';
    ctx.fillRect(sx + 1, 74, Math.max(1, sw - 2), 3);
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(sx + Math.floor(sw / 2), 76, 2, 2);
  }

  // 6. Single-Story Pure Pearl-White Luxury Boutique Facade (y = 77..182)
  drawOutlineRect(ctx, bx1, 77, bw, 105, '#FFFFFF', '#475569');
  // Subtle crisp architectural marble paneling lines
  ctx.fillStyle = '#F1F5F9';
  for (let px = bx1 + 18; px < bx2 - 12; px += 22) {
    ctx.fillRect(px, 79, 2, 100);
  }
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(bx1 + 2, 174, bw - 4, 6);

  // Fluted White-Marble & Champagne-Gold Flanking Corner Pilasters
  for (const px of [bx1 + 2, bx2 - 14]) {
    drawOutlineRect(ctx, px, 78, 12, 102, '#FFFFFF', '#64748B');
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(px + 2, 80, 2, 98);
    ctx.fillRect(px + 6, 80, 2, 98);
    ctx.fillStyle = '#D9A441';
    ctx.fillRect(px + 9, 80, 2, 98);
    // Gold capital & base
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(px + 1, 79, 10, 4);
    ctx.fillRect(px + 1, 175, 10, 4);
  }

  // Twin Glowing Pastel Chōchin Lanterns flanking doorway under the awning
  for (const lx of [126, 194]) {
    drawOutlineRect(ctx, lx, 78, 10, 15, '#FFFFFF', '#475569');
    ctx.fillStyle = '#FCE7F3';
    ctx.fillRect(lx + 2, 80, 6, 11);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx + 3, 83, 4, 5);
    ctx.fillStyle = '#475569';
    ctx.fillRect(lx + 2, 78, 6, 2);
    ctx.fillRect(lx + 2, 91, 6, 2);
  }

  // Helper to paint gleaming white luxury boutique display windows
  const drawShowcaseBay = (x: number, isRight: boolean) => {
    const bwBay = 92;
    drawOutlineRect(ctx, x, 85, bwBay, 87, '#D9A441', '#475569');
    // Bright pure white gallery wall & pearl marble podium inside glass
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 3, 88, bwBay - 6, 61);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x + 3, 149, bwBay - 6, 20);
    // Warm recessed boutique halogen downlights
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(x + 17, 88, 8, 3);
    ctx.fillRect(x + 42, 88, 8, 3);
    ctx.fillRect(x + 67, 88, 8, 3);
    ctx.fillStyle = 'rgba(254, 249, 195, 0.36)';
    ctx.fillRect(x + 11, 91, 20, 58);
    ctx.fillRect(x + 36, 91, 20, 58);
    ctx.fillRect(x + 61, 91, 20, 58);

    // Floating white glass shelf & white marble pedestal
    drawOutlineRect(ctx, x + 8, 120, bwBay - 16, 4, '#FFFFFF', '#94A3B8');
    drawOutlineRect(ctx, x + 10, 152, bwBay - 20, 10, '#F1F5F9', '#64748B');

    if (!isRight) {
      // Left showcase bay: Hello Kitty, My Melody & Cinnamoroll plushies + pastel bow gift boxes
      // White Kitty plush on top shelf
      ctx.fillStyle = '#334155';
      ctx.fillRect(x + 15, 106, 13, 13);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 16, 107, 11, 11);
      ctx.fillRect(x + 16, 104, 3, 3);
      ctx.fillRect(x + 24, 104, 3, 3);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(x + 23, 104, 4, 3);
      ctx.fillStyle = '#1E1B18';
      ctx.fillRect(x + 18, 110, 2, 2);
      ctx.fillRect(x + 22, 110, 2, 2);

      // My Melody plush on top shelf
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(x + 39, 105, 11, 14);
      ctx.fillRect(x + 39, 101, 4, 5);
      ctx.fillRect(x + 46, 101, 4, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 41, 108, 7, 6);

      // Pastel blue Cinnamoroll puppy plush
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(x + 63, 108, 13, 11);
      ctx.fillRect(x + 58, 110, 5, 5);
      ctx.fillRect(x + 76, 110, 5, 5);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(x + 66, 112, 2, 2);
      ctx.fillRect(x + 71, 112, 2, 2);

      // Lower marble pedestal: Wrapped luxury Sanrio gift boxes
      drawOutlineRect(ctx, x + 16, 138, 16, 14, '#FFFFFF', '#9D174D');
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(x + 23, 138, 2, 14);
      ctx.fillRect(x + 16, 144, 16, 2);

      drawOutlineRect(ctx, x + 40, 140, 14, 12, '#FCE7F3', '#702446');
      ctx.fillStyle = '#D9A441';
      ctx.fillRect(x + 46, 140, 2, 12);

      drawOutlineRect(ctx, x + 62, 136, 16, 16, '#E0F2FE', '#0369A1');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 69, 136, 2, 16);
    } else {
      // Right showcase bay: White & pastel designer headbands, handbags & Sanrio totes
      for (const [bx, col] of [
        [x + 15, '#FFFFFF'],
        [x + 37, '#FBCFE8'],
        [x + 59, '#E0F2FE'],
      ] as const) {
        drawOutlineRect(ctx, bx, 105, 14, 13, col, '#475569');
        ctx.fillStyle = '#EC4899';
        ctx.fillRect(bx + 4, 101, 6, 4);
      }
      // Lower pedestal: Boutique luxury bags & bow hats
      drawOutlineRect(ctx, x + 15, 136, 16, 16, '#FFFFFF', '#475569');
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(x + 20, 132, 6, 4);
      drawOutlineRect(ctx, x + 39, 138, 15, 14, '#FCE7F3', '#9D174D');
      ctx.fillStyle = '#D9A441';
      ctx.fillRect(x + 44, 134, 5, 4);
      drawOutlineRect(ctx, x + 62, 137, 16, 15, '#FFFFFF', '#475569');
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(x + 67, 141, 6, 6);
    }

    // Crisp diagonal glass shine
    ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.fillRect(x + 7, 90, 12, 76);
    ctx.fillRect(x + 23, 90, 5, 76);
  };

  drawShowcaseBay(40, false);
  drawShowcaseBay(198, true);

  // --- CENTER LUXURY WHITE VESTIBULE (x = 140..190, y = 85..177) ---
  // Animated parting glass doors are rendered on top in drawSanrioDoorAndWelcomeOverlay!
  drawOutlineRect(ctx, 137, 82, 56, 98, '#D9A441', '#475569');
  // Bright sunlit white & pastel interior seen inside when doors slide open
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(140, 85, 50, 62);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(157, 86, 16, 4);
  ctx.fillStyle = 'rgba(254, 249, 195, 0.42)';
  ctx.fillRect(146, 90, 38, 42);
  drawOutlineRect(ctx, 147, 120, 36, 22, '#FFFFFF', '#9D174D');
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(151, 125, 8, 6);
  ctx.fillRect(162, 125, 8, 6);
  ctx.fillRect(173, 125, 6, 6);
  // White marble foyer floor & pastel pink welcome mat
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(140, 147, 50, 32);
  drawOutlineRect(ctx, 146, 164, 38, 12, '#F472B6', '#831843');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(150, 167, 30, 6);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(163, 169, 4, 2);

  // 7. Pure White Granite Storefront Plinth & Entrance Threshold Steps (y = 180..194)
  drawOutlineRect(ctx, bx1 - 2, 180, bw + 4, 11, '#F1F5F9', '#475569');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx1, 181, bw, 4);
  // Crisp white & blush-pink entrance carpet right at doorway
  drawOutlineRect(ctx, 135, 179, 60, 13, '#F472B6', '#831843');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(137, 181, 56, 2);
  ctx.fillRect(137, 188, 56, 2);

  return c;
}

/**
 * Draws the animated double glass doors + cute "welcome customer" effect when player approaches!
 * Called in XomCuiCanvas right after drawing the `sanrio_store` prop.
 */
export function drawSanrioDoorAndWelcomeOverlay(
  ctx: CanvasRenderingContext2D,
  doorOpenProgress: number,
  tick: number
) {
  const sx = SANRIO_STORE_STALL.x;
  const sy = SANRIO_STORE_STALL.y;
  const doorX = sx + 140;
  const doorY = sy + 85;
  const fullDoorW = 50;
  const doorH = 92;
  const halfW = fullDoorW / 2; // 25

  const clamped = Math.max(0, Math.min(1, doorOpenProgress));
  // Smooth ease-out curve for adorable sliding/parting boutique doors
  const eased = 1 - Math.pow(1 - clamped, 3);
  const slideOffset = Math.round(eased * (halfW - 4)); // leaves 4px glass edge tucked neatly in frame
  const leafVisibleW = Math.max(4, halfW - slideOffset);

  // 1. Left White-Gold Glass Boutique Door Leaf
  ctx.save();
  drawOutlineRect(ctx, doorX, doorY, leafVisibleW, doorH, '#FFFFFF', '#475569');
  if (leafVisibleW > 4) {
    ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.fillRect(doorX + 2, doorY + 2, leafVisibleW - 4, doorH - 4);
    // Diagonal glass sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(doorX + 3, doorY + 4, Math.max(1, Math.min(5, leafVisibleW - 6)), doorH - 12);
    // Cute pink door ribbon emblem + gold handle near inner seam
    if (leafVisibleW >= 12) {
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(doorX + Math.floor(leafVisibleW / 2) - 3, doorY + 26, 6, 4);
      ctx.fillStyle = '#D9A441';
      ctx.fillRect(doorX + leafVisibleW - 4, doorY + 44, 2, 13);
    }
  }

  // 2. Right White-Gold Glass Boutique Door Leaf
  const rightLeafX = doorX + fullDoorW - leafVisibleW;
  drawOutlineRect(ctx, rightLeafX, doorY, leafVisibleW, doorH, '#FFFFFF', '#475569');
  if (leafVisibleW > 4) {
    ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.fillRect(rightLeafX + 2, doorY + 2, leafVisibleW - 4, doorH - 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.fillRect(rightLeafX + 3, doorY + 4, Math.max(1, Math.min(5, leafVisibleW - 6)), doorH - 12);
    if (leafVisibleW >= 12) {
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(rightLeafX + Math.floor(leafVisibleW / 2) - 3, doorY + 26, 6, 4);
      ctx.fillStyle = '#D9A441';
      ctx.fillRect(rightLeafX + 2, doorY + 44, 2, 13);
    }
  }
  ctx.restore();

  // 3. Cute Welcome-Customer Animation when approaching!
  if (clamped > 0.12) {
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.008);
    const bounceY = Math.round(Math.sin(tick * 0.009) * 3);

    ctx.save();
    // Warm inviting floor glow & cute pulsing threshold arrow
    ctx.globalAlpha = clamped * (0.28 + pulse * 0.22);
    ctx.fillStyle = '#F9A8D4';
    ctx.fillRect(doorX + 2, doorY + doorH - 2, fullDoorW - 4, 16);
    ctx.globalAlpha = clamped * (0.7 + pulse * 0.3);
    // Little golden-pink step-in chevron arrows pointing into the open door
    const ay = sy + 184 + Math.round(Math.sin(tick * 0.01) * 2);
    ctx.fillStyle = '#BE185D';
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 5, ay + 2, 10, 2);
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 3, ay, 6, 2);
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 1, ay - 2, 2, 2);

    // Floating pixel hearts & sparkles rising gracefully from the doorway
    for (let i = 0; i < 4; i++) {
      const p = ((tick * 0.001 + i * 0.25) % 1);
      const hx = Math.round(SANRIO_STORE_STALL.doorCenterX + Math.sin(p * 6 + i * 1.9) * 22);
      const hy = Math.round(doorY + 56 - p * 48);
      ctx.globalAlpha = clamped * Math.max(0, 1 - p) * 0.9;
      if (i % 2 === 0) {
        ctx.fillStyle = '#EC4899';
        ctx.fillRect(hx - 2, hy, 2, 2);
        ctx.fillRect(hx + 1, hy, 2, 2);
        ctx.fillRect(hx - 2, hy + 1, 5, 2);
        ctx.fillRect(hx - 1, hy + 3, 3, 1);
        ctx.fillRect(hx, hy + 4, 1, 1);
      } else {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(hx - 2, hy, 5, 1);
        ctx.fillRect(hx, hy - 2, 1, 5);
      }
    }

    // Cute floating Pixel HD Welcome Bubble ("Mời vào ♥") above the awning
    const bx = SANRIO_STORE_STALL.doorCenterX - 42;
    const by = sy + 36 + bounceY;
    ctx.globalAlpha = Math.min(1, clamped * 1.2);
    drawOutlineRect(ctx, bx, by, 84, 21, '#FFFFFF', '#831843');
    ctx.fillStyle = '#FDF2F8';
    ctx.fillRect(bx + 2, by + 2, 80, 17);
    ctx.fillStyle = '#831843';
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 3, by + 20, 6, 4);
    ctx.fillStyle = '#FDF2F8';
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 2, by + 19, 4, 3);
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(bx + 6, by + 7, 3, 3);
    ctx.fillRect(bx + 10, by + 7, 3, 3);
    ctx.fillRect(bx + 7, by + 9, 5, 3);
    ctx.fillRect(bx + 9, by + 12, 1, 1);
    ctx.fillStyle = '#9D174D';
    ctx.font = 'bold 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Mời vào ♥', SANRIO_STORE_STALL.doorCenterX + 6, by + 11);
    ctx.restore();
  }
}

/**
 * Pastel Pink Japanese Jihanki Vending Machine + Gachapon (50 x 88)
 */
export function buildSanrioJapaneseVendingProp(): HTMLCanvasElement {
  const w = 50;
  const h = 88;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(56, 28, 44, 0.24)';
  ctx.fillRect(4, h - 6, w - 8, 5);

  // Main pastel-pink steel body
  drawOutlineRect(ctx, 6, 6, 38, 76, '#F472B6', '#4A2434');
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(8, 8, 6, 72);
  ctx.fillStyle = '#DB2777';
  ctx.fillRect(36, 8, 6, 72);

  // Cute decorative kitty-ear / bow crest header
  drawOutlineRect(ctx, 9, 10, 32, 9, '#FFFDF9', '#831843');
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(14, 13, 22, 3);
  drawMiniBow(ctx, 25, 6, '#EC4899', '#FBCFE8', '#4A2434');

  // Illuminated showcase window with colorful drinks & gachapon capsules
  drawOutlineRect(ctx, 10, 21, 30, 32, '#E0F2FE', '#4A2434');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(12, 23, 26, 28);
  // Top shelf cans
  for (let i = 0; i < 4; i++) {
    const cx = 14 + i * 6;
    ctx.fillStyle = ['#F472B6', '#FACC15', '#38BDF8', '#A78BFA'][i];
    ctx.fillRect(cx, 26, 4, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx + 1, 27, 2, 2);
  }
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(12, 34, 26, 2);
  // Bottom shelf pastel gachapon balls
  for (let i = 0; i < 4; i++) {
    const cx = 14 + i * 6;
    ctx.fillStyle = ['#FB7185', '#FDE047', '#67E8F9', '#F472B6'][i];
    ctx.fillRect(cx, 39, 5, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx, 42, 5, 2);
  }
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(12, 46, 26, 2);

  // Coin slot, digital display & push buttons
  drawOutlineRect(ctx, 11, 55, 18, 6, '#1E293B', '#4A2434');
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(13, 57, 6, 2);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(32, 55, 7, 8);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(35, 57, 1, 4);

  // Lower push-flap pickup chute
  drawOutlineRect(ctx, 11, 65, 28, 12, '#334155', '#1E293B');
  ctx.fillStyle = '#475569';
  ctx.fillRect(13, 67, 24, 3);

  return c;
}

/**
 * Authentic Japanese Stone Tōrō Lantern (36 x 66)
 */
export function buildJapaneseToroLanternProp(): HTMLCanvasElement {
  const w = 36;
  const h = 66;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(30, 42, 34, 0.24)';
  ctx.fillRect(5, h - 6, w - 10, 5);

  // Tiered stone base
  drawOutlineRect(ctx, 8, 54, 20, 7, '#94A3B8', '#334155');
  drawOutlineRect(ctx, 11, 48, 14, 7, '#CBD5E1', '#334155');
  // Central stone pillar
  drawOutlineRect(ctx, 14, 32, 8, 17, '#CBD5E1', '#334155');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(15, 33, 3, 15);
  // Glowing firebox chamber
  drawOutlineRect(ctx, 10, 18, 16, 14, '#CBD5E1', '#334155');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(13, 21, 10, 8);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(17, 21, 2, 8);
  ctx.fillRect(13, 24, 10, 2);
  // Curved pagoda stone cap & jewel finial
  drawOutlineRect(ctx, 5, 13, 26, 6, '#94A3B8', '#334155');
  drawOutlineRect(ctx, 9, 9, 18, 5, '#CBD5E1', '#334155');
  drawOutlineRect(ctx, 15, 4, 6, 6, '#E2E8F0', '#334155');
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(6, 13, 4, 2); // tiny moss touch

  return c;
}

/**
 * Cute Japanese Storefront Welcome A-Frame Chalkboard (34 x 50)
 */
export function buildSanrioWelcomeStandProp(): HTMLCanvasElement {
  const w = 34;
  const h = 50;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(56, 28, 44, 0.22)';
  ctx.fillRect(4, h - 5, w - 8, 4);

  // Pastel pink & cream A-frame wood stand
  drawOutlineRect(ctx, 6, 10, 22, 34, '#F9A8D4', '#5E243B');
  ctx.fillStyle = '#5E243B';
  ctx.fillRect(6, 42, 4, 5);
  ctx.fillRect(24, 42, 4, 5);

  // Chalkboard slate panel
  drawOutlineRect(ctx, 9, 14, 16, 24, '#334155', '#1E293B');
  // Cute chalk Kitty silhouette & pink heart
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(13, 18, 8, 6);
  ctx.fillRect(13, 16, 2, 2);
  ctx.fillRect(19, 16, 2, 2);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(18, 16, 3, 2);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(12, 27, 10, 2);
  ctx.fillRect(13, 31, 8, 2);

  drawMiniBow(ctx, 17, 9, '#EC4899', '#FBCFE8', '#5E243B');
  return c;
}

/**
 * Classic Retro Japanese Street Postbox (30 x 54)
 */
export function buildJapanesePostboxProp(): HTMLCanvasElement {
  const w = 30;
  const h = 54;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(56, 28, 44, 0.22)';
  ctx.fillRect(5, h - 5, w - 10, 4);

  // Pedestal stand
  drawOutlineRect(ctx, 11, 32, 8, 17, '#94A3B8', '#334155');
  drawOutlineRect(ctx, 8, 46, 14, 4, '#64748B', '#334155');

  // Glossy cherry-rose Japanese postbox body
  drawOutlineRect(ctx, 6, 10, 18, 24, '#E11D48', '#4C0519');
  drawOutlineRect(ctx, 8, 6, 14, 6, '#F43F5E', '#4C0519');
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(8, 12, 4, 18);
  // Mail slot & gold Japanese post emblem
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(9, 14, 12, 3);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(12, 21, 6, 2);
  ctx.fillRect(14, 23, 2, 4);

  return c;
}

/**
 * Japanese Street Planter Box with Sakura/Rose Blooms & Gold-Topped Bollards (60 x 52)
 */
export function buildSanrioPlanterProp(): HTMLCanvasElement {
  const w = 60;
  const h = 52;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(56, 28, 44, 0.2)';
  ctx.fillRect(4, h - 6, w - 8, 5);

  // Left & Right decorative gold-knob bollards connected by soft gold chain
  for (const bx of [3, 51]) {
    drawOutlineRect(ctx, bx, 26, 6, 20, '#FFF1F2', '#5E243B');
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(bx, 23, 6, 4);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(bx + 1, 24, 2, 2);
  }

  // Cream-rose planter box
  drawOutlineRect(ctx, 11, 30, 38, 16, '#FFF5F8', '#5E2434');
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(13, 33, 34, 4);
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(13, 41, 34, 2);

  // Lush foliage & pastel sakura roses
  ctx.fillStyle = '#2E7D32';
  ctx.fillRect(13, 18, 34, 13);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(16, 15, 28, 10);
  for (const [fx, fy, col] of [
    [16, 17, '#F472B6'],
    [24, 14, '#FB7185'],
    [32, 16, '#FBCFE8'],
    [40, 15, '#F472B6'],
    [20, 22, '#FEF08A'],
    [35, 21, '#FB7185'],
  ] as const) {
    ctx.fillStyle = col;
    ctx.fillRect(fx, fy, 5, 5);
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(fx + 1, fy + 1, 2, 2);
  }

  return c;
}

/**
 * Animated drifting sakura petals & warm lantern shimmer around Sanrio Store (Lot 3).
 */
export function drawSanrioStreetAnimatedEffects(
  ctx: CanvasRenderingContext2D,
  propId: string,
  tick: number
) {
  if (propId === 'sanrio_store') {
    const sx = SANRIO_STORE_STALL.x;
    const sy = SANRIO_STORE_STALL.y;
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.005);

    ctx.save();
    // Warm chōchin lantern glow
    ctx.globalAlpha = 0.24 + pulse * 0.24;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx + 128, sy + 82, 6, 7);
    ctx.fillRect(sx + 196, sy + 82, 6, 7);
    ctx.fillRect(sx + 11, sy + 74, 5, 7);

    // Subtle rooftop signboard golden twinkle
    const tw = Math.floor(tick / 420) % 3;
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#FEF9C3';
    if (tw === 0) ctx.fillRect(sx + 88, sy + 10, 3, 3);
    if (tw === 1) ctx.fillRect(sx + 239, sy + 10, 3, 3);
    if (tw === 2) ctx.fillRect(sx + 164, sy + 3, 3, 3);

    // Drifting sakura petals across the Japanese storefront
    for (let i = 0; i < 6; i++) {
      const p = ((tick * 0.00038 + i * 0.17) % 1);
      const px = Math.round(sx + 20 + ((i * 58 + p * 74 + Math.sin(p * 6 + i) * 14) % 296));
      const py = Math.round(sy + 26 + p * 168);
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? '#F9A8D4' : '#FBCFE8';
      ctx.fillRect(px, py, 3, 2);
      ctx.fillStyle = '#FFF1F2';
      ctx.fillRect(px, py, 1, 1);
    }
    ctx.restore();
  } else if (propId === 'sanrio_toro_l' || propId === 'sanrio_toro_r') {
    const lx = propId === 'sanrio_toro_l' ? 1070 : 1412;
    const ly = 1014;
    const pulse = 0.45 + 0.55 * Math.sin(tick * 0.006 + (propId === 'sanrio_toro_l' ? 0 : 1.5));
    ctx.save();
    ctx.globalAlpha = pulse * 0.35;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx + 11, ly + 19, 14, 12);
    ctx.restore();
  } else if (propId === 'sanrio_vending_r') {
    const pulse = 0.55 + 0.45 * Math.sin(tick * 0.004);
    ctx.save();
    ctx.globalAlpha = pulse * 0.28;
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(1408 + 12, 922 + 23, 26, 28);
    ctx.restore();
  }
}

// --- Lot 6 Cosplay Harbor & Thousand Sunny ---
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

export const LOT6_HARBOR_RENDER_RECT: WorldRect = {
  x1: 2876,
  y1: 786,
  x2: 3168,
  y2: 1006,
};

// Tightened hitbox strictly around the Thousand Sunny hull & main deck to prevent accidental taps
export const LOT6_HARBOR_HIT_RECT: WorldRect = {
  x1: 2956,
  y1: 878,
  x2: 3112,
  y2: 984,
};

export const LOT6_HARBOR_ARCH_HIT_RECT: WorldRect = {
  x1: 2762,
  y1: 826,
  x2: 2844,
  y2: 904,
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
    ctx.imageSmoothingQuality = 'medium';
    if (isHovered) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(0, -14, drawW * 0.42, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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

// ---------------------------------------------------------------------------
// LOT 1: TRẠM TRỨNG — Grand Storybook Egg Dome Building, Giant Hatching Chick
// Sculpture, Flower Picket Fences & Sakura Cobblestone Garden Plaza
// ---------------------------------------------------------------------------

interface EggNativeBuf {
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

function makeEggNativeBuf(w: number, h: number): EggNativeBuf {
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
    const cv = createCanvas(w * 2, h * 2);
    const ctx = cv.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const col = buf[y * w + x];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x * 2, y * 2, 2, 2);
      }
    }
    return cv;
  };
  return { w, h, set, get, rect, ellipse, line, outline, toCanvas2x };
}

/** Smooth organic egg half-width at normalized vertical coordinate t in [0..1] (top -> bottom). */
function eggHalfWidthAt(t: number, maxHalfW: number): number {
  if (t <= 0 || t >= 1) return 0;
  // Classic plump storybook egg: slightly narrower rounded crown, fuller lower belly!
  const y = t * 2 - 1; // -1 (top) .. +1 (bottom)
  const asym = 1 + 0.16 * y - 0.08 * y * y;
  return maxHalfW * Math.sqrt(Math.max(0, 1 - y * y)) * asym;
}

/**
 * Draws the warm cream sandstone cobblestone plaza & scattered sakura petals for Lot 1 ("Trạm Trứng").
 */
export function drawEggStationPlaza(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const w = x2 - x1;
  const h = y2 - y1;
  // Soft lawn border rim
  ctx.fillStyle = '#B7CF8E';
  ctx.fillRect(x1 - 4, y1, w + 8, h + 4);
  // Warm sunlit sandstone apron
  ctx.fillStyle = '#EFE3CC';
  ctx.fillRect(x1, y1 + 2, w, h - 4);
  ctx.fillStyle = '#E4D2B4';
  ctx.fillRect(x1 + 2, y1 + h - 8, w - 4, 6);

  // Subtle pastel-cream rounded flagstones grid
  for (let row = 0; row * 14 < h - 6; row++) {
    const py = y1 + 4 + row * 14;
    const offset = (row & 1) * 10;
    for (let px = x1 + 4 + offset; px < x2 - 8; px += 22) {
      const hash = ((px * 13 + py * 7) % 5);
      ctx.fillStyle =
        hash === 0 ? '#F9F3E6' : hash === 1 ? '#EADBC2' : hash === 2 ? '#F3E9D6' : '#E2D0B1';
      ctx.fillRect(px, py, 19, 11);
      ctx.fillStyle = '#CDBA9B';
      ctx.fillRect(px, py + 11, 19, 1);
    }
  }

  // Welcoming stepped stone walkway straight up to the arched Egg Building doorway (x = 3882)
  const gateCx = 3882;
  for (let sy = y1 + 6; sy <= y2 - 4; sy += 16) {
    ctx.fillStyle = '#D1BBA0';
    ctx.fillRect(gateCx - 46, sy, 92, 12);
    ctx.fillStyle = '#F7EFE0';
    ctx.fillRect(gateCx - 44, sy + 1, 88, 9);
    // Rose-gold cobblestone curb borders flanking entry walk
    ctx.fillStyle = '#D89BA2';
    ctx.fillRect(gateCx - 50, sy, 4, 12);
    ctx.fillRect(gateCx + 46, sy, 4, 12);
  }

  // Scattered dreamy pink cherry blossom petals & tiny gold confetti dots across patio
  const petalColors = ['#F9A8D4', '#FBCFE8', '#F472B6', '#FFF1F2'];
  for (let i = 0; i < 42; i++) {
    const px = x1 + 12 + ((i * 83 + 17) % Math.max(10, w - 24));
    const py = y1 + 8 + ((i * 47 + 29) % Math.max(10, h - 16));
    ctx.fillStyle = petalColors[i % petalColors.length];
    ctx.fillRect(px, py, i % 3 === 0 ? 4 : 3, 2);
  }
}

/**
 * Grand 1px-native Pixel HD Egg Dome Building ("Trạm Trứng") — 148x140 native -> 296x280 world px!
 */
export function buildEggStationMainProp(): HTMLCanvasElement {
  const p = makeEggNativeBuf(148, 140);
  const cx = 74;

  // Egg dome vertical range (sits snugly inside woven golden-straw nest foundation!)
  const eggTop = 18;
  const eggBot = 128;
  const eggH = eggBot - eggTop;
  const maxHW = 53;

  // 1. Soft porcelain-cream egg building body + scalloped gilded rose-gold dome roof
  for (let y = eggTop; y <= eggBot; y++) {
    const t = (y - eggTop) / eggH;
    const hw = Math.round(eggHalfWidthAt(t, maxHW));
    if (hw <= 0) continue;

    for (let x = cx - hw; x <= cx + hw; x++) {
      const nx = (x - cx) / Math.max(1, hw); // -1..1
      // Curved sunlit lighting (warm upper-left sun key light, soft lavender-taupe underside!)
      const light = -nx * 0.42 + (0.45 - t) * 0.55;

      // Upper pastel strawberry-rose & cream scalloped roof cap!
      const scallopWave = Math.sin((x - cx) * 0.42) * 0.025 + Math.abs(nx) * 0.02;
      const isRoof = t < 0.34 + scallopWave;

      if (isRoof) {
        // Graceful curved radial Fabergé meridian ribs (zero center moiré!)
        const ribDist = Math.min(
          Math.abs(nx),
          Math.abs(Math.abs(nx) - 0.36),
          Math.abs(Math.abs(nx) - 0.72)
        );
        const isRib = ribDist < 0.032 && t > 0.05 && t < 0.34;
        const scallopRow = Math.floor(t * 28 + Math.sin(nx * Math.PI * 5) * 0.35) % 2 === 0;
        let rc: string;
        if (light > 0.25) rc = scallopRow ? '#FBCFE8' : '#F9A8D4';
        else if (light > 0.0) rc = scallopRow ? '#F48FB1' : '#EC7EA4';
        else if (light > -0.24) rc = scallopRow ? '#DF6E95' : '#CE5E86';
        else rc = '#B44B72';
        if (isRib) rc = light > -0.05 ? '#FFF1F2' : '#9D3B60';
        p.set(x, y, rc);
      } else {
        // Smooth ivory-porcelain egg facade
        let wc: string;
        if (light > 0.32) wc = '#FFFDF7';
        else if (light > 0.10) wc = '#FBF2E0';
        else if (light > -0.14) wc = '#F1DFC0';
        else if (light > -0.34) wc = '#DFC49C';
        else wc = '#C8AA87';
        // Delicate pastel golden-cream horizontal courses
        if ((y === 78 || y === 104) && Math.abs(nx) < 0.96) wc = light > 0 ? '#E8D0A9' : '#BFA07E';
        // Subtle tiny pastel speckle charm dots near sides
        if (Math.abs(nx) > 0.48 && (x * 11 + y * 17) % 53 === 0) wc = '#E5B4B8';
        p.set(x, y, wc);
      }
    }
  }

  // 2. Crisp gilded gold scalloped roof trim & pearl beading band right below roof dome
  for (let x = cx - 44; x <= cx + 44; x++) {
    const nx = (x - cx) / 53;
    const tTrim = 0.34 + Math.sin((x - cx) * 0.42) * 0.025 + Math.abs(nx) * 0.02;
    const ty = Math.round(eggTop + tTrim * eggH);
    const hw = Math.round(eggHalfWidthAt(tTrim, maxHW));
    if (Math.abs(x - cx) > hw) continue;
    p.set(x, ty - 1, '#FEF08A');
    p.set(x, ty, '#E5A93A');
    p.set(x, ty + 1, '#9A6320');
    if (x % 4 === 0) {
      p.set(x, ty + 2, '#FFFBEB'); // tiny dangling ivory pearl drop
    }
  }

  // 3. Ornate golden rooftop finial — mini Golden Egg in a Crowned Nest Spire!
  p.ellipse(cx, 17, 10, 3.5, '#9A6332');
  p.ellipse(cx, 16, 8, 2.2, '#E5A93A');
  p.rect(cx - 2, 11, 4, 5, '#B4761A');
  p.rect(cx - 1, 11, 2, 5, '#FEF08A');
  // Gleaming miniature golden egg spire crown
  for (let dy = -6; dy <= 3; dy++) {
    const et = (dy + 6) / 9;
    const ehw = Math.round(eggHalfWidthAt(et, 4.4));
    for (let dx = -ehw; dx <= ehw; dx++) {
      p.set(cx + dx, 8 + dy, dx < 0 && dy < -1 ? '#FEF9C3' : dx <= 1 ? '#FBBF24' : '#D97706');
    }
  }
  p.set(cx - 2, 5, '#FFFFFF');

  // 4. Decorative golden floral waist ribbon wrapping smoothly around the egg middle (y=93)
  const waistY = 93;
  const waistHW = Math.round(eggHalfWidthAt((waistY - eggTop) / eggH, maxHW));
  for (let x = cx - waistHW + 1; x <= cx + waistHW - 1; x++) {
    p.set(x, waistY, '#E5A93A');
    p.set(x, waistY + 1, '#FDE68A');
    p.set(x, waistY + 2, '#B4761A');
  }
  // Tiny pastel blossom rosettes spaced evenly along waist band
  for (const bx of [cx - 42, cx - 28, cx + 28, cx + 42]) {
    p.ellipse(bx, waistY + 1, 2.6, 2.6, '#F472B6');
    p.set(bx, waistY + 1, '#FEF08A');
  }

  // 5. Cozy Upper Attic Round Porthole Window (warm amber glow + white cross mullions + wreath!)
  p.ellipse(cx, 66, 10.5, 10.5, '#C88D56');
  p.ellipse(cx, 66, 9.2, 9.2, '#FFFBEB');
  p.ellipse(cx, 66, 7.2, 7.2, '#F59E0B');
  p.ellipse(cx - 1.5, 64.5, 4.5, 4.5, '#FEF08A');
  p.set(cx - 3, 63, '#FFFFFF');
  p.rect(cx - 1, 59, 2, 15, '#FFFBEB');
  p.rect(cx - 7, 65, 15, 2, '#FFFBEB');
  // Small pink blossom garnish tucked at bottom of round window
  p.ellipse(cx - 5, 75, 3, 2, '#4D7C46');
  p.ellipse(cx + 5, 75, 3, 2, '#4D7C46');
  p.ellipse(cx, 75, 4, 2.5, '#4D7C46');
  p.set(cx - 4, 74, '#F472B6');
  p.set(cx, 74, '#FBBF24');
  p.set(cx + 4, 74, '#F472B6');

  // 6. Symmetrical Arched Side Bay Windows with Blooming Pink Flower Window Boxes!
  for (const wx of [cx - 33, cx + 33]) {
    // Arched stone frame
    p.rect(wx - 7, 98, 14, 15, '#C89B6C');
    p.ellipse(wx, 98, 7, 6, '#C89B6C');
    p.rect(wx - 6, 98, 12, 14, '#FFFDF7');
    p.ellipse(wx, 98, 6, 5, '#FFFDF7');
    // Warm sunlit glass pane
    p.rect(wx - 4, 98, 8, 12, '#F59E0B');
    p.ellipse(wx, 98, 4, 3.8, '#FCD34D');
    p.rect(wx - 3, 98, 3, 9, '#FEF9C3');
    // Window crossbars
    p.rect(wx, 95, 1, 15, '#FFFDF7');
    p.rect(wx - 5, 103, 10, 1, '#FFFDF7');
    // Hanging cedar flower box brimming with cherry blossoms
    p.rect(wx - 8, 110, 16, 4, '#8A5228');
    p.rect(wx - 7, 111, 14, 2, '#B87640');
    p.ellipse(wx - 4, 109, 3.2, 2.2, '#4E8C46');
    p.ellipse(wx, 109, 3.5, 2.4, '#62A856');
    p.ellipse(wx + 4, 109, 3.2, 2.2, '#4E8C46');
    p.set(wx - 5, 108, '#F9A8D4');
    p.set(wx - 2, 107, '#F472B6');
    p.set(wx + 1, 108, '#FEF08A');
    p.set(wx + 4, 108, '#F9A8D4');
  }

  // 7. Grand Arched French Wooden Double Doorway (centerpiece!)
  // Carved cream limestone arch surround
  p.ellipse(cx, 106, 19, 17, '#A67C52');
  p.rect(cx - 19, 106, 38, 28, '#A67C52');
  p.ellipse(cx, 106, 17, 15, '#FFF7E8');
  p.rect(cx - 17, 106, 34, 27, '#FFF7E8');
  // Rich warm walnut double doors
  p.ellipse(cx, 107, 13, 11, '#4A2B16');
  p.rect(cx - 13, 107, 26, 25, '#4A2B16');
  p.ellipse(cx, 107, 12, 10, '#8A5228');
  p.rect(cx - 12, 107, 24, 24, '#8A5228');
  p.rect(cx - 1, 98, 2, 33, '#3D2212'); // center double door seam
  // Warm glowing diamond glass door windows
  for (const dx of [cx - 6, cx + 6]) {
    p.rect(dx - 3, 105, 6, 8, '#3D2212');
    p.rect(dx - 2, 106, 4, 6, '#FCD34D');
    p.rect(dx - 2, 106, 2, 4, '#FEF9C3');
    // Lower paneled wood molding
    p.rect(dx - 3, 117, 6, 10, '#6E3F1E');
    p.rect(dx - 2, 118, 4, 8, '#A66A38');
  }
  // Gleaming brass doorknobs
  p.rect(cx - 3, 119, 2, 2, '#FBBF24');
  p.rect(cx + 1, 119, 2, 2, '#FBBF24');

  // Striped strawberry-pink & cream scalloped awning canopy over the front door!
  for (let x = cx - 22; x <= cx + 22; x++) {
    const stripe = Math.floor((x - (cx - 22)) / 5) % 2 === 0;
    for (let y = 96; y <= 103; y++) {
      const shade = y === 96 ? (stripe ? '#F9A8D4' : '#FFFDF7') : y === 103 ? (stripe ? '#BE185D' : '#D6C4A8') : (stripe ? '#EC4899' : '#FAF3E4');
      p.set(x, y, shade);
    }
    const scallop = Math.round(Math.abs(Math.sin((x - cx) * 0.6)) * 2.5);
    for (let sy = 1; sy <= scallop; sy++) {
      p.set(x, 103 + sy, stripe ? '#BE185D' : '#E5D5BC');
    }
    p.set(x, 95, '#6E3F1E');
  }

  // Twin flanking charming golden wall lanterns beside the arched doorway
  for (const lx of [cx - 20, cx + 20]) {
    p.rect(lx - 1, 105, 2, 3, '#3D2212');
    p.rect(lx - 2, 108, 4, 6, '#3D2212');
    p.rect(lx - 1, 109, 2, 4, '#FEF08A');
    p.set(lx, 109, '#FFFFFF');
  }

  // 8. Elegant Curved Limestone Plinth Foundation & Blooming Pastel Garden Hedges (NO straw under main building!)
  for (let y = 123; y <= 135; y++) {
    const t = (y - 123) / 12;
    const baseHW = Math.round(44 + t * 4);
    for (let x = cx - baseHW; x <= cx + baseHW; x++) {
      if (Math.abs(x - cx) < 19) continue; // clean open entrance steps!
      let sc = '#DFCCB0';
      if (y === 123) sc = '#FFFDF7'; // sunlit cream top cornice ledge
      else if (y === 124) sc = '#F0E2CB';
      else if (y >= 133) sc = '#B59B7B'; // ground contact stone base
      else if (y === 129 || (Math.abs(x - cx) % 10 === 0 && y > 124 && y < 133)) sc = '#C4AC8E'; // subtle ashlar masonry
      p.set(x, y, sc);
    }
  }
  // Lush low rounded green garden hedges & pastel sakura/rose/daisy blooms flanking the entrance steps!
  for (const side of [-1, 1]) {
    const gx = cx + side * 34;
    // Rounded hedge cushions
    p.ellipse(gx - side * 7, 130, 9.5, 5.5, '#3E7A38');
    p.ellipse(gx + side * 7, 131, 8.5, 5.0, '#366D31');
    p.ellipse(gx, 129, 10.5, 5.8, '#4E8F44');
    p.ellipse(gx - side * 5, 128, 7.0, 3.8, '#6AB55B');
    p.ellipse(gx + side * 5, 129, 6.2, 3.5, '#5CA44E');
    p.ellipse(gx, 127, 6.5, 3.2, '#84CC6B');
    // Tiny soft cherry-pink, butter-yellow & white blossoms tucked neatly across each hedge
    const flowers: Array<[number, number, string]> = [
      [gx - 9, 128, '#F9A8D4'],
      [gx - 8, 127, '#FCE7F3'],
      [gx - 3, 126, '#F472B6'],
      [gx + 2, 127, '#FFFFFF'],
      [gx + 2, 128, '#FBBF24'],
      [gx + 8, 129, '#F9A8D4'],
      [gx + 11, 130, '#FEF08A'],
    ];
    for (const [fx, fy, col] of flowers) p.set(fx, fy, col);
  }
  // Twin delicate cream garden bollards flanking the bottom entrance step
  for (const bx of [cx - 21, cx + 21]) {
    p.rect(bx - 1, 129, 3, 7, '#F5EBDC');
    p.rect(bx + 1, 129, 1, 7, '#CBB79C');
    p.rect(bx - 2, 128, 5, 2, '#E5A93A');
  }

  // Carved warm cream stone entrance steps directly beneath the doorway
  p.rect(cx - 19, 130, 38, 3, '#D1B897');
  p.rect(cx - 18, 130, 36, 1, '#FFF7E8');
  p.rect(cx - 21, 133, 42, 4, '#BFA482');
  p.rect(cx - 20, 133, 40, 1, '#F5E7D0');

  // Fine warm dark-espresso contour outline for cohesive storybook Pixel HD crispness
  p.outline('#3B2316');

  const cv = p.toCanvas2x();
  const ctx = cv.getContext('2d')!;
  // Crisp hanging golden signboard plaque reading "TRẠM TRỨNG" right above the door awning!
  const signW = 104;
  const signH = 22;
  const sx = Math.round(cv.width / 2 - signW / 2);
  const sy = 162;
  ctx.fillStyle = '#4A2B16';
  ctx.fillRect(sx - 2, sy - 2, signW + 4, signH + 4);
  ctx.fillStyle = '#FFF7E8';
  ctx.fillRect(sx, sy, signW, signH);
  ctx.fillStyle = '#E5A93A';
  ctx.fillRect(sx, sy, signW, 2);
  ctx.fillRect(sx, sy + signH - 2, signW, 2);
  ctx.fillRect(sx, sy, 2, signH);
  ctx.fillRect(sx + signW - 2, sy, 2, signH);
  ctx.font = 'bold 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#78350F';
  ctx.fillText('TRẠM TRỨNG', cv.width / 2, sy + signH / 2 + 0.5);

  return cv;
}

/**
 * Giant adorable Half-Cracked Egg hatching a cute baby chick ("trứng gà phụ lớn bên cạnh")!
 * 88 x 89 native -> 176 x 178 world px!
 */
export function buildEggChickHatchProp(): HTMLCanvasElement {
  const p = makeEggNativeBuf(88, 89);
  const cx = 44;

  // 1. Cozy back mound of realistic golden sun-dried hay/straw nest fanning behind the egg!
  p.ellipse(cx, 72, 34, 8.5, '#9A6B1C');
  p.ellipse(cx, 71, 32, 7.2, '#C89228');
  // Back fanned golden wheat stalks poking organically behind the eggshell
  const backStraws: Array<[number, number, number, number, string]> = [
    [cx - 18, 70, cx - 39, 63, '#D99B26'],
    [cx - 22, 68, cx - 41, 67, '#F5C542'],
    [cx - 14, 72, cx - 37, 72, '#B5781A'],
    [cx + 18, 70, cx + 39, 62, '#D99B26'],
    [cx + 22, 68, cx + 42, 67, '#FDE047'],
    [cx + 16, 72, cx + 38, 72, '#B5781A'],
    [cx - 28, 71, cx - 36, 59, '#EAB308'],
    [cx + 28, 71, cx + 36, 59, '#F5C542'],
  ];
  for (const [x0, y0, x1, y1, col] of backStraws) p.line(x0, y0, x1, y1, col);

  // 2. Giant fluffy butter-yellow baby chick body peeking joyfully from inside the shell!
  const chickCy = 39;
  p.ellipse(cx, chickCy + 6, 18.5, 16.5, '#F59E0B'); // warm shaded under-down
  p.ellipse(cx, chickCy + 4, 17.5, 15.5, '#FACC15'); // main plump sunny yellow
  p.ellipse(cx - 2.5, chickCy + 1, 14.5, 12.5, '#FDE047');
  p.ellipse(cx - 5, chickCy - 3, 9.5, 8.0, '#FEF08A'); // soft sunlit highlight puff

  // Cute fluffy baby chick wings waving playfully beside shell edges!
  p.ellipse(cx - 17, chickCy + 11, 5.5, 4.2, '#FACC15');
  p.ellipse(cx - 18, chickCy + 10, 3.8, 2.8, '#FEF08A');
  p.ellipse(cx + 17, chickCy + 11, 5.5, 4.2, '#EAB308');
  p.ellipse(cx + 17, chickCy + 10, 3.6, 2.6, '#FDE047');

  // Bouncy 3-feather tuft on chick's forehead (under tilted cap)
  p.ellipse(cx - 4, 21, 2.2, 3.8, '#FDE047');
  p.ellipse(cx, 19, 2.4, 4.5, '#FEF08A');
  p.ellipse(cx + 3, 21, 2.0, 3.4, '#FACC15');

  // Big adorable sparkling eyes with double white catchlights!
  for (const ex of [cx - 7, cx + 6]) {
    p.ellipse(ex, 39, 3.6, 4.0, '#1E1109');
    p.ellipse(ex - 1.0, 37.6, 1.4, 1.6, '#FFFFFF');
    p.set(ex + 1.0, 40.2, '#FFFFFF');
  }
  // Rosy peach-pink blush cheeks
  p.ellipse(cx - 12, 43, 3.0, 1.8, '#FCA5A5');
  p.ellipse(cx + 11, 43, 3.0, 1.8, '#FCA5A5');
  // Cute happy smiling little orange beak!
  p.ellipse(cx - 0.5, 43.2, 4.0, 2.8, '#EA580C');
  p.ellipse(cx - 0.5, 42.6, 3.2, 2.0, '#FB923C');
  p.set(cx - 2, 41.8, '#FED7AA');
  p.rect(cx - 2, 43, 3, 1, '#9A3412'); // joyful open beak smile line

  // 3. Playful tilted cracked TOP eggshell crown hat resting SNUGLY atop the chick's head!
  const capCx = cx + 2;
  for (let y = 11; y <= 31; y++) {
    const t = (y - 11) / 24;
    const hw = Math.round(eggHalfWidthAt(t, 20.0));
    for (let x = capCx - hw; x <= capCx + hw; x++) {
      const tiltOff = Math.round((x - capCx) * -0.15);
      const zig = ((x - capCx + 30) % 8 < 4) ? ((x - capCx + 30) % 4) : 4 - ((x - capCx + 30) % 4);
      const crackY = 25 + tiltOff + zig;
      if (y > crackY) continue;
      const nx = (x - capCx) / Math.max(1, hw);
      let col = nx < -0.25 ? '#FFFDF7' : nx < 0.25 ? '#FBF2E0' : '#E7D1B2';
      if (y >= crackY - 1) col = '#FFFFFF'; // crisp 3D inner shell rim!
      if ((x * 7 + y * 13) % 47 === 0 && y < crackY - 2) col = '#EBC2BE'; // subtle pink egg speckle
      p.set(x, y, col);
    }
  }

  // 4. Sculpted LOWER Half-Cracked Porcelain Eggshell Cup with thick 3D zigzag rim!
  const shellTop = 44;
  const shellBot = 78;
  const shellMaxHW = 28;
  for (let y = shellTop; y <= shellBot; y++) {
    const t = 0.40 + ((y - shellTop) / (shellBot - shellTop)) * 0.60;
    const hw = Math.round(eggHalfWidthAt(t, shellMaxHW));
    if (hw <= 0) continue;
    for (let x = cx - hw; x <= cx + hw; x++) {
      const local = Math.abs((x - (cx - 28)) % 12 - 6);
      const crackRimY = 47 + Math.round(local * 1.15);
      if (y < crackRimY) continue;

      const nx = (x - cx) / Math.max(1, hw);
      let sc: string;
      if (y <= crackRimY + 1) {
        sc = '#FFFFFF';
      } else if (y === crackRimY + 2) {
        sc = '#E7D5BC';
      } else {
        const light = -nx * 0.45 + (0.72 - t) * 0.5;
        sc = light > 0.24 ? '#FFFDF7' : light > 0.04 ? '#FBF2DF' : light > -0.18 ? '#EEDBB9' : '#D5BA95';
        if ((x - cx + 40) % 14 === 4 && (y - 54) % 10 === 4 && y > crackRimY + 3) {
          sc = ((x + y) & 1) === 0 ? '#F9A8D4' : '#FDE047';
        }
      }
      p.set(x, y, sc);
    }
  }

  // 5. Realistic fluffy GOLDEN WHEAT STRAW nest (crisscrossed individual hay stalks & wispy tips!)
  // Warm golden hay base bed
  p.ellipse(cx, 77, 34, 7.2, '#855314');
  p.ellipse(cx, 76, 33, 6.2, '#B5781A');
  p.ellipse(cx, 74.5, 31, 4.8, '#D99B26');
  // Recessed shadow pocket right underneath the rounded white eggshell belly
  p.ellipse(cx, 74, 21, 3.0, '#7C4D12');

  // Crisscrossed overlapping golden-yellow & honey straw stalks forming natural messy nest weave!
  const strawStalks: Array<[number, number, number, number, string]> = [
    // Deep warm-amber under-layer stalks
    [cx - 33, 76, cx - 8, 81, '#9A6719'],
    [cx + 33, 76, cx + 6, 81, '#9A6719'],
    [cx - 24, 80, cx + 10, 77, '#A66F1B'],
    [cx + 24, 80, cx - 12, 78, '#9A6719'],
    // Mid golden-wheat crisscrossing blades
    [cx - 38, 72, cx - 12, 78, '#EAB308'],
    [cx - 31, 79, cx - 4, 74, '#D99B26'],
    [cx - 20, 76, cx + 6, 82, '#EAB308'],
    [cx - 10, 81, cx + 18, 75, '#D99B26'],
    [cx + 2, 75, cx + 29, 80, '#EAB308'],
    [cx + 37, 72, cx + 14, 78, '#D99B26'],
    [cx - 15, 74, cx + 15, 79, '#C88D22'],
    [cx + 15, 74, cx - 16, 79, '#C88D22'],
    // Bright sunlit straw highlight blades catching the warm sun!
    [cx - 41, 75, cx - 22, 74, '#FDE047'],
    [cx - 34, 71, cx - 16, 76, '#FEF08A'],
    [cx - 26, 78, cx - 8, 77, '#F5C542'],
    [cx - 12, 79, cx + 4, 76, '#FEF08A'],
    [cx + 4, 78, cx + 22, 75, '#FDE047'],
    [cx + 18, 76, cx + 38, 71, '#FEF08A'],
    [cx + 24, 78, cx + 41, 75, '#F5C542'],
    [cx - 6, 82, cx + 12, 80, '#F5C542'],
    // Loose wispy outer hay tips sticking playfully out!
    [cx - 35, 78, cx - 43, 80, '#EAB308'],
    [cx - 30, 80, cx - 37, 83, '#D99B26'],
    [cx + 35, 78, cx + 43, 80, '#F5C542'],
    [cx + 29, 80, cx + 36, 83, '#D99B26'],
    [cx - 2, 81, cx - 6, 84, '#EAB308'],
    [cx + 6, 81, cx + 11, 84, '#FDE047'],
  ];
  for (const [x0, y0, x1, y1, col] of strawStalks) {
    p.line(x0, y0, x1, y1, col);
  }

  // Tiny pastel sky-blue & golden mini eggs nestled right inside the fluffy golden straw!
  p.ellipse(cx - 25, 71, 4.2, 5.2, '#BAE6FD');
  p.ellipse(cx - 26, 69, 2.0, 2.6, '#F0F9FF');
  p.ellipse(cx + 25, 71, 4.2, 5.2, '#FDE047');
  p.ellipse(cx + 24, 69, 2.0, 2.6, '#FEF9C3');
  // Re-tuck 2 wisps right across the very bottom of the mini eggs so they look genuinely nestled!
  p.line(cx - 31, 74, cx - 19, 76, '#FDE047');
  p.line(cx + 19, 75, cx + 31, 74, '#F5C542');

  // Tiny cheerful pastel daisies tucked into the straw
  for (const fx of [cx - 13, cx + 12]) {
    p.ellipse(fx, 76, 2.4, 1.8, '#4E8C46');
    p.set(fx - 1, 75, '#F9A8D4');
    p.set(fx + 1, 75, '#FFFFFF');
    p.set(fx, 75, '#FBBF24');
  }

  p.outline('#3B2316');
  return p.toCanvas2x();
}

/**
 * Charming ivory-white picket flower fence ("hàng rào hoa") with blooming pink/gold/blue floral vines
 * & optional golden-egg crowned gateposts!
 */
export function buildEggStationFlowerFenceProp(
  widthWorld: number,
  withLeftPost: boolean,
  withRightPost: boolean
): HTMLCanvasElement {
  const nw = Math.max(24, Math.round(widthWorld / 2));
  const nh = 26;
  const p = makeEggNativeBuf(nw, nh);

  // Horizontal wooden fence rails
  p.rect(2, 11, nw - 4, 2, '#E6D8C3');
  p.rect(2, 12, nw - 4, 1, '#CBB79C');
  p.rect(2, 18, nw - 4, 2, '#E6D8C3');
  p.rect(2, 19, nw - 4, 1, '#CBB79C');

  // Rounded pointed ivory picket slats
  for (let x = 4; x < nw - 4; x += 6) {
    p.rect(x, 8, 4, 15, '#FFFDF7');
    p.rect(x + 3, 8, 1, 15, '#E2D4BF');
    p.rect(x + 1, 6, 2, 2, '#FFFDF7');
    p.set(x + 1, 5, '#FFFDF7');
  }

  // Optional stout corner/gate posts topped with adorable gleaming golden egg finials!
  const posts: number[] = [];
  if (withLeftPost) posts.push(3);
  if (withRightPost) posts.push(nw - 4);
  for (const px of posts) {
    p.rect(px - 2, 6, 5, 18, '#F5EBDC');
    p.rect(px + 2, 6, 1, 18, '#D1BEAA');
    p.rect(px - 3, 5, 7, 2, '#E5A93A');
    // Mini gleaming golden egg finial atop gatepost
    p.ellipse(px, 3, 2.2, 2.7, '#FBBF24');
    p.set(px - 1, 2, '#FEF9C3');
  }

  // Lush overflowing flowering vine garlands across the picket fence!
  for (let x = 3; x < nw - 3; x += 5) {
    const fy = 12 + Math.round(Math.sin(x * 0.25) * 3.5);
    p.ellipse(x, fy + 2, 3.8, 3.2, '#3E7A38');
    p.ellipse(x, fy + 1, 3.2, 2.6, '#58A34E');
    p.ellipse(x - 1, fy, 2.0, 1.6, '#84CC6B');

    const colorIdx = (x / 5) % 4;
    if (colorIdx < 1.2) {
      // Cherry pink blossom cluster
      p.set(x - 1, fy, '#F472B6');
      p.set(x + 1, fy + 1, '#FBCFE8');
      p.set(x, fy - 1, '#FCE7F3');
    } else if (colorIdx < 2.2) {
      // Sunny butter daisy
      p.set(x, fy + 1, '#FFFFFF');
      p.set(x - 1, fy, '#FFFFFF');
      p.set(x + 1, fy, '#FFFFFF');
      p.set(x, fy, '#FBBF24');
    } else if (colorIdx < 3.2) {
      // Pastel sky-blue forget-me-not
      p.set(x, fy, '#38BDF8');
      p.set(x + 1, fy + 1, '#BAE6FD');
      p.set(x - 1, fy + 1, '#7DD3FC');
    } else {
      // Warm peach-rose blossom
      p.set(x, fy, '#FB7185');
      p.set(x - 1, fy + 1, '#FECDD3');
      p.set(x + 1, fy, '#FEF08A');
    }
  }

  // Lower garden base leaves grounding pickets cleanly into the soil
  for (let x = 4; x < nw - 4; x += 7) {
    p.ellipse(x, 22, 3.4, 2.0, '#4E8C46');
    p.set(x, 21, '#84CC6B');
    if (x % 14 === 4) p.set(x + 1, 21, '#F9A8D4');
  }

  p.outline('#3B2A1E');
  return p.toCanvas2x();
}
