import { SANRIO_STORE_STALL } from './xomCuiWorld';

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
  outline = '#4A2B38'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

// Crisp 3x5 / 4x5 uppercase pixel font for luxury boutique sign "SANRIO STORE"
const PIXEL_FONT_5: Record<string, string[]> = {
  S: ['0111', '1000', '0110', '0001', '1110'],
  A: ['0110', '1001', '1111', '1001', '1001'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  R: ['1110', '1001', '1110', '1010', '1001'],
  I: ['111', '010', '010', '010', '111'],
  O: ['0110', '1001', '1001', '1001', '0110'],
  T: ['1111', '0100', '0100', '0100', '0100'],
  E: ['1111', '1000', '1110', '1000', '1111'],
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
 * Builds the Pixel HD Luxury Japanese Boutique "SANRIO STORE" exterior sprite (332 x 238).
 * Main facade spans x = 24..306 (center = 165 -> world x = 1259).
 * Doorway vestibule spans local x = 139..191, y = 140..220 (doors rendered dynamically in XomCuiCanvas).
 */
export function buildSanrioStoreProp(): HTMLCanvasElement {
  const w = SANRIO_STORE_STALL.w; // 332
  const h = SANRIO_STORE_STALL.h; // 238
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const bx1 = 24;
  const bx2 = 306;
  const bw = bx2 - bx1; // 282
  const cx = Math.round((bx1 + bx2) / 2); // 165

  // 1. Soft architectural plaza shadow
  ctx.fillStyle = 'rgba(74, 36, 56, 0.22)';
  ctx.fillRect(bx1 - 6, h - 10, bw + 12, 10);

  // 2. Luxury Rooftop Boutique Signboard ("SANRIO STORE") with gold bezel & center pink bow
  drawOutlineRect(ctx, cx - 84, 6, 168, 25, '#FFF5F8', '#5E243B');
  drawOutlineRect(ctx, cx - 82, 8, 164, 21, '#F9A8D4', '#D9A441');
  ctx.fillStyle = '#FDF2F8';
  ctx.fillRect(cx - 80, 10, 160, 17);
  // Gold corner rivets
  for (const [rx, ry] of [
    [cx - 78, 11],
    [cx + 76, 11],
    [cx - 78, 24],
    [cx + 76, 24],
  ]) {
    ctx.fillStyle = '#D97706';
    ctx.fillRect(rx, ry, 2, 2);
  }
  drawPixelLabel(ctx, 'SANRIO STORE', cx, 14, 2, '#9D174D', '#FBCFE8');
  drawMiniBow(ctx, cx, 6, '#EC4899', '#F9A8D4', '#5E243B');

  // 3. Luxury French-Japanese Mansard Roof (dusty rose-mauve shingle tiles + champagne gold trim)
  for (let row = 0; row < 20; row++) {
    const ry = 29 + row;
    const inset = Math.max(0, Math.round((19 - row) * 0.65));
    const rx = bx1 - 4 + inset;
    const rw = bw + 8 - inset * 2;
    ctx.fillStyle = row === 0 || row === 19 ? '#4A2434' : row % 4 === 0 ? '#9D4E6E' : row % 2 === 0 ? '#BE6A8B' : '#D282A1';
    ctx.fillRect(rx, ry, rw, 1);
  }
  // Vertical standing-seam gold roof ribs & finial peaks
  for (let gx = bx1 + 20; gx <= bx2 - 20; gx += 34) {
    ctx.fillStyle = '#EAB308';
    ctx.fillRect(gx, 32, 2, 16);
  }
  // Ornamental gold roof cornice molding
  drawOutlineRect(ctx, bx1 - 6, 47, bw + 12, 8, '#FFFBEB', '#5E243B');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(bx1 - 5, 51, bw + 10, 2);

  // 4. Second Floor: Warm Pearl-Cream Luxury Boutique Facade (y = 55..118)
  drawOutlineRect(ctx, bx1, 55, bw, 63, '#FFF8F3', '#4A2434');
  // Subtle cream vertical stone paneling
  ctx.fillStyle = '#F5E6DF';
  for (let px = bx1 + 18; px < bx2 - 12; px += 22) {
    ctx.fillRect(px, 57, 1, 59);
  }
  // Champagne-gold fluted flanking corner pilasters
  for (const px of [bx1 + 2, bx2 - 16]) {
    drawOutlineRect(ctx, px, 56, 14, 61, '#FDE68A', '#78350F');
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(px + 2, 58, 3, 57);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(px + 10, 58, 2, 57);
  }

  // Twin 2nd Floor Arched French-Japanese Boutique Windows with Juliet Balconies & Chandeliers
  for (const wx of [54, 128, 202]) {
    const ww = 74;
    const isCenter = wx === 128;
    // Arched stone-gold frame
    drawOutlineRect(ctx, wx, 61, ww, 45, '#D9A441', '#5E243B');
    ctx.fillStyle = '#4A2434';
    ctx.fillRect(wx + 2, 63, ww - 4, 41);
    // Warm sunlit boutique upper room interior + pastel drapes
    ctx.fillStyle = isCenter ? '#FFFBEB' : '#FFF1F2';
    ctx.fillRect(wx + 4, 65, ww - 8, 37);
    // Pastel sakura pink side curtains
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(wx + 4, 65, 11, 35);
    ctx.fillRect(wx + ww - 15, 65, 11, 35);
    ctx.fillStyle = '#FBCFE8';
    ctx.fillRect(wx + 7, 65, 4, 35);
    ctx.fillRect(wx + ww - 11, 65, 4, 35);
    // Glowing mini chandelier inside window
    ctx.fillStyle = '#D97706';
    ctx.fillRect(wx + Math.floor(ww / 2) - 1, 65, 2, 5);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(wx + Math.floor(ww / 2) - 6, 70, 12, 4);
    ctx.fillRect(wx + Math.floor(ww / 2) - 3, 74, 6, 3);
    // Gold mullions & glass reflection
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(wx + Math.floor(ww / 2) - 1, 64, 2, 39);
    ctx.fillRect(wx + 3, 84, ww - 6, 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.fillRect(wx + 16, 67, 8, 30);

    // Ornate wrought-iron Juliet balcony + blooming pink sakura flower box
    ctx.fillStyle = '#3B232E';
    ctx.fillRect(wx - 2, 95, ww + 4, 3);
    for (let rx = wx; rx <= wx + ww - 2; rx += 7) {
      ctx.fillRect(rx, 96, 2, 12);
    }
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(wx - 1, 96, ww + 2, 1);
    drawOutlineRect(ctx, wx + 8, 100, ww - 16, 9, '#FFF5F8', '#5E2434');
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(wx + 10, 96, ww - 20, 5);
    for (let fx = wx + 13; fx < wx + ww - 14; fx += 9) {
      ctx.fillStyle = fx % 2 === 0 ? '#F472B6' : '#FB7185';
      ctx.fillRect(fx, 95, 5, 4);
      ctx.fillStyle = '#FFF1F2';
      ctx.fillRect(fx + 1, 96, 2, 2);
    }
  }

  // 5. Side Hanging My Melody Signboard on Right Facade ("tấm biển treo bên hông hình Melody")
  drawSideMelodySignboard(ctx, bx2, 74);

  // Left Side Decorative Japanese Lantern Bracket balancing silhouette
  ctx.fillStyle = '#3B232E';
  ctx.fillRect(bx1 - 14, 82, 14, 3);
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(bx1 - 13, 83, 12, 1);
  // Hanging pink chōchin paper lantern on left upper bracket
  drawOutlineRect(ctx, bx1 - 16, 85, 11, 14, '#F472B6', '#5E243B');
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(bx1 - 14, 87, 7, 10);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(bx1 - 12, 89, 3, 6);
  ctx.fillStyle = '#3B232E';
  ctx.fillRect(bx1 - 14, 85, 7, 2);
  ctx.fillRect(bx1 - 14, 97, 7, 2);

  // 6. Luxury Scalloped Pastel-Rose & Cream Striped Storefront Awning (y = 117..136)
  drawOutlineRect(ctx, bx1 - 8, 117, bw + 16, 18, '#FCE7F3', '#5E243B');
  const stripeW = 14;
  for (let sx = bx1 - 6, idx = 0; sx < bx2 + 6; sx += stripeW, idx++) {
    const sw = Math.min(stripeW, bx2 + 6 - sx);
    ctx.fillStyle = idx % 2 === 0 ? '#F472B6' : '#FFFBF7';
    ctx.fillRect(sx, 119, sw, 14);
    ctx.fillStyle = idx % 2 === 0 ? '#DB2777' : '#FBCFE8';
    ctx.fillRect(sx, 130, sw, 3);
    // Scalloped bottom fringe
    ctx.fillStyle = '#5E243B';
    ctx.fillRect(sx, 135, sw, 2);
    ctx.fillStyle = idx % 2 === 0 ? '#F472B6' : '#FFFBF7';
    ctx.fillRect(sx + 1, 133, Math.max(1, sw - 2), 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(sx + Math.floor(sw / 2), 135, 2, 2);
  }

  // Twin Glowing Pink Chōchin Lanterns flanking the doorway under the awning
  for (const lx of [126, 194]) {
    drawOutlineRect(ctx, lx, 136, 10, 15, '#FB7185', '#5E243B');
    ctx.fillStyle = '#FFE4E6';
    ctx.fillRect(lx + 2, 138, 6, 11);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx + 3, 141, 4, 5);
    ctx.fillStyle = '#4A2434';
    ctx.fillRect(lx + 2, 136, 6, 2);
    ctx.fillRect(lx + 2, 149, 6, 2);
  }

  // 7. Ground Floor: Luxury Boutique Display Windows & Center Open Vestibule (y = 136..226)
  drawOutlineRect(ctx, bx1, 136, bw, 88, '#FFF5F8', '#4A2434');
  // Polished rose-marble & gold wall trim pillars
  drawOutlineRect(ctx, bx1 + 2, 136, 10, 86, '#FBCFE8', '#5E243B');
  drawOutlineRect(ctx, bx2 - 12, 136, 10, 86, '#FBCFE8', '#5E243B');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(bx1 + 10, 137, 2, 84);
  ctx.fillRect(bx2 - 12, 137, 2, 84);

  // Helper to paint luxury showcase window displays
  const drawShowcaseBay = (x: number, isRight: boolean) => {
    const bwBay = 94;
    drawOutlineRect(ctx, x, 140, bwBay, 76, '#D9A441', '#4A2434');
    // Warm cream-pink boutique wall & marble podium floor inside glass
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(x + 3, 143, bwBay - 6, 52);
    ctx.fillStyle = '#FCE7F3';
    ctx.fillRect(x + 3, 195, bwBay - 6, 18);
    // Warm halogen spotlights at window ceiling
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(x + 18, 143, 8, 3);
    ctx.fillRect(x + 44, 143, 8, 3);
    ctx.fillRect(x + 68, 143, 8, 3);
    ctx.fillStyle = 'rgba(254, 249, 195, 0.42)';
    ctx.fillRect(x + 12, 146, 22, 49);
    ctx.fillRect(x + 38, 146, 22, 49);
    ctx.fillRect(x + 62, 146, 22, 49);

    // Pastel display shelves inside window
    drawOutlineRect(ctx, x + 8, 168, bwBay - 16, 4, '#F9A8D4', '#9D174D');
    drawOutlineRect(ctx, x + 10, 198, bwBay - 20, 9, '#FBCFE8', '#9D174D');

    if (!isRight) {
      // Left bay: Plush Kitty & Melody display + ribbon gift boxes
      // White Kitty plush silhouette on top shelf
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 16, 155, 11, 12);
      ctx.fillRect(x + 16, 152, 3, 3);
      ctx.fillRect(x + 24, 152, 3, 3);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(x + 23, 152, 4, 3);
      ctx.fillStyle = '#1E1B18';
      ctx.fillRect(x + 18, 158, 2, 2);
      ctx.fillRect(x + 22, 158, 2, 2);
      // Pink Melody plush on top shelf
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(x + 39, 153, 11, 14);
      ctx.fillRect(x + 39, 149, 4, 5);
      ctx.fillRect(x + 46, 149, 4, 5);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 41, 156, 7, 6);
      // Pastel blue Cinnamoroll-like bunny plush
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(x + 64, 156, 13, 11);
      ctx.fillRect(x + 59, 158, 5, 5);
      ctx.fillRect(x + 77, 158, 5, 5);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(x + 67, 160, 2, 2);
      ctx.fillRect(x + 72, 160, 2, 2);

      // Lower podium: Pastel strawberry cake & wrapped gift boxes
      drawOutlineRect(ctx, x + 18, 184, 16, 14, '#F472B6', '#831843');
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(x + 25, 184, 2, 14);
      ctx.fillRect(x + 18, 190, 16, 2);

      drawOutlineRect(ctx, x + 42, 186, 14, 12, '#A78BFA', '#4C1D95');
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(x + 48, 186, 2, 12);

      drawOutlineRect(ctx, x + 64, 182, 16, 16, '#FFF1F2', '#9D174D');
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(x + 65, 184, 14, 4);
    } else {
      // Right bay: Luxury bow headbands, pastel tote bags, star wand & perfume bottles
      for (const [bx, col] of [
        [x + 16, '#EC4899'],
        [x + 38, '#F59E0B'],
        [x + 60, '#38BDF8'],
      ] as const) {
        drawOutlineRect(ctx, bx, 154, 14, 13, col, '#4A2434');
        ctx.fillStyle = '#FFFDF9';
        ctx.fillRect(bx + 4, 150, 6, 4);
      }
      // Lower podium: Luxury boutique shopping bags & star cushions
      drawOutlineRect(ctx, x + 16, 181, 16, 17, '#FBCFE8', '#831843');
      ctx.fillStyle = '#DB2777';
      ctx.fillRect(x + 21, 177, 6, 4);
      drawOutlineRect(ctx, x + 40, 184, 15, 14, '#FDE68A', '#78350F');
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(x + 45, 180, 5, 4);
      drawOutlineRect(ctx, x + 63, 182, 16, 16, '#DDD6FE', '#4C1D95');
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(x + 68, 186, 6, 6);
    }

    // Crisp diagonal glass shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
    ctx.fillRect(x + 7, 145, 12, 66);
    ctx.fillRect(x + 23, 145, 5, 66);
  };

  drawShowcaseBay(38, false);
  drawShowcaseBay(198, true);

  // --- CENTER LUXURY OPEN VESTIBULE (x = 139..191, y = 140..222) ---
  // Animated sliding/swinging glass doors are drawn on top in drawSanrioDoorAndWelcomeOverlay!
  drawOutlineRect(ctx, 137, 138, 56, 86, '#D9A441', '#4A2434');
  // Warm glowing pastel interior seen inside when doors open
  ctx.fillStyle = '#FFF1F2';
  ctx.fillRect(140, 141, 50, 54);
  // Warm interior chandelier glow & cute back display shelf silhouette
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(157, 142, 16, 4);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
  ctx.fillRect(146, 146, 38, 36);
  drawOutlineRect(ctx, 147, 168, 36, 22, '#FBCFE8', '#9D174D');
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(151, 173, 8, 6);
  ctx.fillRect(162, 173, 8, 6);
  ctx.fillRect(173, 173, 6, 6);
  // Pastel marble vestibule floor & pink welcome mat
  ctx.fillStyle = '#FCE7F3';
  ctx.fillRect(140, 195, 50, 26);
  drawOutlineRect(ctx, 146, 206, 38, 13, '#F472B6', '#831843');
  ctx.fillStyle = '#FDF2F8';
  ctx.fillRect(150, 209, 30, 7);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(163, 211, 4, 3);

  // 8. Granite-Rose Storefront Plinth & Entrance Threshold Steps (y = 222..236)
  drawOutlineRect(ctx, bx1 - 2, 222, bw + 4, 11, '#F5E6DF', '#4A2434');
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(bx1, 223, bw, 3);
  // Pink-gold entrance step carpet right at doorway
  drawOutlineRect(ctx, 135, 221, 60, 13, '#F472B6', '#831843');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(137, 223, 56, 2);
  ctx.fillRect(137, 230, 56, 2);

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
  const doorY = sy + 141;
  const fullDoorW = 50;
  const doorH = 80;
  const halfW = fullDoorW / 2; // 25

  const clamped = Math.max(0, Math.min(1, doorOpenProgress));
  // Smooth ease-out curve for adorable sliding/parting boutique doors
  const eased = 1 - Math.pow(1 - clamped, 3);
  const slideOffset = Math.round(eased * (halfW - 4)); // leaves 4px glass edge tucked neatly in frame
  const leafVisibleW = Math.max(4, halfW - slideOffset);

  // 1. Left Glass Boutique Door Leaf
  ctx.save();
  drawOutlineRect(ctx, doorX, doorY, leafVisibleW, doorH, '#D9A441', '#4A2434');
  if (leafVisibleW > 4) {
    ctx.fillStyle = 'rgba(255, 228, 240, 0.56)';
    ctx.fillRect(doorX + 2, doorY + 2, leafVisibleW - 4, doorH - 4);
    // Diagonal sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.fillRect(doorX + 3, doorY + 4, Math.max(1, Math.min(5, leafVisibleW - 6)), doorH - 12);
    // Cute pink door ribbon emblem + gold handle near inner seam
    if (leafVisibleW >= 12) {
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(doorX + Math.floor(leafVisibleW / 2) - 3, doorY + 22, 6, 4);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(doorX + leafVisibleW - 4, doorY + 38, 2, 12);
    }
  }

  // 2. Right Glass Boutique Door Leaf
  const rightLeafX = doorX + fullDoorW - leafVisibleW;
  drawOutlineRect(ctx, rightLeafX, doorY, leafVisibleW, doorH, '#D9A441', '#4A2434');
  if (leafVisibleW > 4) {
    ctx.fillStyle = 'rgba(255, 228, 240, 0.56)';
    ctx.fillRect(rightLeafX + 2, doorY + 2, leafVisibleW - 4, doorH - 4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.fillRect(rightLeafX + 3, doorY + 4, Math.max(1, Math.min(5, leafVisibleW - 6)), doorH - 12);
    if (leafVisibleW >= 12) {
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(rightLeafX + Math.floor(leafVisibleW / 2) - 3, doorY + 22, 6, 4);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(rightLeafX + 2, doorY + 38, 2, 12);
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
    const ay = sy + 226 + Math.round(Math.sin(tick * 0.01) * 2);
    ctx.fillStyle = '#BE185D';
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 5, ay + 2, 10, 2);
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 3, ay, 6, 2);
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 1, ay - 2, 2, 2);

    // Floating pixel hearts & sparkles rising gracefully from the doorway
    for (let i = 0; i < 4; i++) {
      const p = ((tick * 0.001 + i * 0.25) % 1);
      const hx = Math.round(SANRIO_STORE_STALL.doorCenterX + Math.sin(p * 6 + i * 1.9) * 22);
      const hy = Math.round(doorY + 52 - p * 48);
      ctx.globalAlpha = clamped * Math.max(0, 1 - p) * 0.9;
      if (i % 2 === 0) {
        // Tiny pixel heart
        ctx.fillStyle = '#EC4899';
        ctx.fillRect(hx - 2, hy, 2, 2);
        ctx.fillRect(hx + 1, hy, 2, 2);
        ctx.fillRect(hx - 2, hy + 1, 5, 2);
        ctx.fillRect(hx - 1, hy + 3, 3, 1);
        ctx.fillRect(hx, hy + 4, 1, 1);
      } else {
        // Golden sparkle star
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(hx - 2, hy, 5, 1);
        ctx.fillRect(hx, hy - 2, 1, 5);
      }
    }

    // Cute floating Pixel HD Welcome Bubble ("Chào mừng!") above the awning
    const bx = SANRIO_STORE_STALL.doorCenterX - 42;
    const by = sy + 94 + bounceY;
    ctx.globalAlpha = Math.min(1, clamped * 1.2);
    drawOutlineRect(ctx, bx, by, 84, 21, '#FFFDF9', '#831843');
    ctx.fillStyle = '#FCE7F3';
    ctx.fillRect(bx + 2, by + 2, 80, 17);
    // Bubble tail
    ctx.fillStyle = '#831843';
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 3, by + 20, 6, 4);
    ctx.fillStyle = '#FCE7F3';
    ctx.fillRect(SANRIO_STORE_STALL.doorCenterX - 2, by + 19, 4, 3);
    // Tiny Kitty silhouette + "CHAO MUNG" / cute pixel hearts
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
    ctx.fillRect(sx + 128, sy + 140, 6, 7);
    ctx.fillRect(sx + 196, sy + 140, 6, 7);
    ctx.fillRect(sx + 11, sy + 88, 5, 7);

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
      const py = Math.round(sy + 48 + p * 195);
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
