import { RESTAURANT_STALL } from './xomCuiWorld';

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
  outline = '#1E293B'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

const PIXEL_FONT_5: Record<string, string[]> = {
  Q: ['0110', '1001', '1001', '1011', '0111'],
  U: ['1001', '1001', '1001', '1001', '0110'],
  A: ['0110', '1001', '1111', '1001', '1001'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  X: ['1001', '0110', '0110', '1001', '1001'],
  B: ['1110', '1001', '1110', '1001', '1110'],
  I: ['111', '010', '010', '010', '111'],
  S: ['0111', '1000', '0110', '0001', '1110'],
  T: ['1111', '0100', '0100', '0100', '0100'],
  R: ['1110', '1001', '1110', '1010', '1001'],
  O: ['0110', '1001', '1001', '1001', '0110'],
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
