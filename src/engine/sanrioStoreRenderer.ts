import {
  SANRIO_EXIT_DOOR,
  SANRIO_INTERIOR_H,
  SANRIO_INTERIOR_SHELVES,
  SANRIO_INTERIOR_W,
  SANRIO_KITTY_COUNTER,
  SanrioShelfSpec,
} from './sanrioStoreWorld';

export interface SanrioInteriorProp {
  id: string;
  x: number;
  y: number;
  groundY: number;
  canvas: HTMLCanvasElement;
}

export interface BakedSanrioInteriorWorld {
  floorAndWalls: HTMLCanvasElement;
  props: SanrioInteriorProp[];
}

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
  outline = '#4A2434'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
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

function drawFloorAndWalls(): HTMLCanvasElement {
  const w = SANRIO_INTERIOR_W;
  const h = SANRIO_INTERIOR_H;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1. Outer deep plum-rose architectural frame
  ctx.fillStyle = '#3B1D2A';
  ctx.fillRect(0, 0, w, h);

  // Top wall cap molding
  drawOutlineRect(ctx, 12, 10, w - 24, 16, '#FBCFE8', '#4A2434');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(14, 22, w - 28, 3);

  // 2. Boutique Upper Wall (y = 26..136) — Pearl-cream with pastel sakura stripes & wainscoting
  ctx.fillStyle = '#FFF7FA';
  ctx.fillRect(20, 26, w - 40, 74);
  // Subtle luxury vertical pastel wall stripes
  ctx.fillStyle = '#FCE7F3';
  for (let sx = 24; sx < w - 28; sx += 24) {
    ctx.fillRect(sx, 26, 10, 74);
  }
  // Wainscoting lower wood/enamel paneling (y = 100..136)
  drawOutlineRect(ctx, 20, 98, w - 40, 38, '#FBCFE8', '#5E243B');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(22, 99, w - 44, 3);
  for (let px = 32; px < w - 44; px += 38) {
    drawOutlineRect(ctx, px, 106, 28, 24, '#FFFDF9', '#D9A441');
  }

  // Twin Arched Boutique Windows overlooking sunny sakura branches outside
  for (const wx of [324, 520]) {
    drawOutlineRect(ctx, wx, 34, 72, 58, '#D9A441', '#4A2434');
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(wx + 3, 37, 66, 52);
    // Soft sakura boughs visible outside window
    ctx.fillStyle = '#F9A8D4';
    ctx.fillRect(wx + 6, 42, 26, 14);
    ctx.fillRect(wx + 42, 48, 22, 12);
    ctx.fillStyle = '#FBCFE8';
    ctx.fillRect(wx + 12, 44, 14, 8);
    // Drapes & gold mullions
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(wx + 3, 37, 10, 52);
    ctx.fillRect(wx + 59, 37, 10, 52);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(wx + 35, 36, 2, 54);
    ctx.fillRect(wx + 3, 64, 66, 2);
  }

  // Center Luxury Wall Plaque ("SANRIO BOUTIQUE") + Bow
  drawOutlineRect(ctx, 412, 36, 96, 36, '#FFFDF9', '#5E243B');
  drawOutlineRect(ctx, 415, 39, 90, 30, '#FCE7F3', '#D9A441');
  drawMiniBow(ctx, 460, 36, '#EC4899', '#F9A8D4', '#5E243B');
  ctx.fillStyle = '#9D174D';
  ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SANRIO', 460, 50);
  ctx.fillStyle = '#BE185D';
  ctx.font = 'bold 7px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BOUTIQUE', 460, 61);

  // Cute Framed Wall Portraits: Melody (Left) & Kitty (Right)
  // Left Melody Frame
  drawOutlineRect(ctx, 160, 38, 44, 48, '#D9A441', '#4A2434');
  ctx.fillStyle = '#FDF2F8';
  ctx.fillRect(164, 42, 36, 40);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(174, 52, 16, 18);
  ctx.fillRect(175, 45, 5, 8);
  ctx.fillRect(184, 45, 5, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(177, 56, 10, 10);
  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(179, 59, 2, 2);
  ctx.fillRect(183, 59, 2, 2);

  // Right Kitty Frame
  drawOutlineRect(ctx, 706, 38, 44, 48, '#D9A441', '#4A2434');
  ctx.fillStyle = '#FFF1F2';
  ctx.fillRect(710, 42, 36, 40);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(719, 53, 18, 16);
  ctx.fillRect(719, 49, 4, 4);
  ctx.fillRect(733, 49, 4, 4);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(731, 49, 6, 4);
  ctx.fillStyle = '#1E1B18';
  ctx.fillRect(723, 59, 2, 2);
  ctx.fillRect(731, 59, 2, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(727, 62, 2, 2);

  // Warm fairy string lights draped across top wall
  for (let lx = 34; lx < w - 34; lx += 22) {
    const dip = Math.round(Math.sin((lx / w) * Math.PI * 6) * 4);
    ctx.fillStyle = '#D9A441';
    ctx.fillRect(lx - 2, 26 + dip, 4, 2);
    ctx.fillStyle = lx % 44 === 34 ? '#FEF08A' : '#FBCFE8';
    ctx.fillRect(lx - 1, 28 + dip, 3, 4);
  }

  // 3. Marble Boutique Floor (y = 136..522)
  const fx1 = 20;
  const fy1 = 136;
  const fx2 = w - 20;
  const fy2 = 524;
  ctx.fillStyle = '#FFFDFB';
  ctx.fillRect(fx1, fy1, fx2 - fx1, fy2 - fy1);

  const tileSize = 28;
  for (let r = 0, py = fy1; py < fy2; r++, py += tileSize) {
    const th = Math.min(tileSize - 1, fy2 - py);
    for (let col = 0, px = fx1; px < fx2; col++, px += tileSize) {
      const tw = Math.min(tileSize - 1, fx2 - px);
      const isPink = (r + col) % 2 === 1;
      ctx.fillStyle = isPink ? '#FCEEF5' : '#FFFDF9';
      ctx.fillRect(px, py, tw, th);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(px, py, tw, 1);
      // Tiny diamond accent at checkerboard intersections
      if ((r + col) % 2 === 0 && px + tw < fx2 && py + th < fy2) {
        ctx.fillStyle = '#F9A8D4';
        ctx.fillRect(px + tw - 2, py + th - 2, 4, 4);
      }
    }
  }

  // Gold floor perimeter inlay
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(fx1 + 8, fy1 + 6, fx2 - fx1 - 16, 2);
  ctx.fillRect(fx1 + 8, fy2 - 8, fx2 - fx1 - 16, 2);
  ctx.fillRect(fx1 + 8, fy1 + 6, 2, fy2 - fy1 - 14);
  ctx.fillRect(fx2 - 10, fy1 + 6, 2, fy2 - fy1 - 14);

  // Soft Pastel Velvet Boutique Carpet under Center Island & Entrance Path
  drawOutlineRect(ctx, 356, 258, 208, 154, '#FBCFE8', '#DB2777');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(362, 264, 196, 2);
  ctx.fillRect(362, 404, 196, 2);
  ctx.fillRect(362, 264, 2, 142);
  ctx.fillRect(556, 264, 2, 142);

  // Entrance runner leading from bottom glass doors to center carpet
  drawOutlineRect(ctx, 424, 412, 72, 108, '#F9A8D4', '#BE185D');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(429, 414, 2, 104);
  ctx.fillRect(489, 414, 2, 104);

  // 4. Side Wall Borders & Bottom Front Glass Exit Doors
  drawOutlineRect(ctx, 10, 26, 12, h - 46, '#FBCFE8', '#4A2434');
  drawOutlineRect(ctx, w - 22, 26, 12, h - 46, '#FBCFE8', '#4A2434');

  // Bottom border wall (open at Exit Door x = 414..506)
  drawOutlineRect(ctx, 10, h - 36, 404, 26, '#FBCFE8', '#4A2434');
  drawOutlineRect(ctx, 506, h - 36, w - 516, 26, '#FBCFE8', '#4A2434');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(14, h - 35, 398, 2);
  ctx.fillRect(508, h - 35, w - 522, 2);

  // Bottom Exit Double Glass Door Frame & Cute Welcome/Exit Mat
  const dx = SANRIO_EXIT_DOOR.cx - 46;
  const dy = h - 38;
  drawOutlineRect(ctx, dx, dy, 92, 32, '#D9A441', '#4A2434');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(dx + 4, dy + 4, 40, 24);
  ctx.fillRect(dx + 48, dy + 4, 40, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(dx + 8, dy + 6, 8, 18);
  ctx.fillRect(dx + 52, dy + 6, 8, 18);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(dx + 40, dy + 12, 3, 8);
  ctx.fillRect(dx + 49, dy + 12, 3, 8);

  // Cute pink heart exit mat just inside the door
  drawOutlineRect(ctx, 422, 494, 76, 22, '#EC4899', '#831843');
  ctx.fillStyle = '#FDF2F8';
  ctx.fillRect(426, 498, 68, 14);
  ctx.fillStyle = '#BE185D';
  ctx.font = 'bold 9px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Lối ra', 460, 506);

  return c;
}

function buildShelfSprite(spec: SanrioShelfSpec): HTMLCanvasElement {
  const c = createCanvas(spec.w, spec.h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ground shadow
  ctx.fillStyle = 'rgba(84, 34, 58, 0.16)';
  ctx.fillRect(6, spec.h - 8, spec.w - 12, 7);

  if (spec.kind === 'wall_shelf_l') {
    // Tall scalloped boutique display cabinet (168 x 112)
    drawOutlineRect(ctx, 4, 10, spec.w - 8, spec.h - 16, '#FFFDF9', '#5E243B');
    drawOutlineRect(ctx, 8, 14, spec.w - 16, spec.h - 24, '#FCE7F3', '#D9A441');
    drawMiniBow(ctx, Math.floor(spec.w / 2), 9, '#EC4899', '#F9A8D4', '#5E243B');

    // 3 pastel shelf tiers
    for (const sy of [40, 66, 90]) {
      drawOutlineRect(ctx, 8, sy, spec.w - 16, 5, '#F9A8D4', '#831843');
    }
    // Sample cute items (plushies, pink bow box, pastel mugs) + tidy open slots for future stock
    // Tier 1: White Kitty plush & Pink Melody plush
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(22, 23, 14, 16);
    ctx.fillRect(22, 19, 4, 4);
    ctx.fillRect(32, 19, 4, 4);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(31, 19, 5, 4);
    ctx.fillStyle = '#1E1B18';
    ctx.fillRect(25, 27, 2, 2);
    ctx.fillRect(31, 27, 2, 2);

    ctx.fillStyle = '#F472B6';
    ctx.fillRect(52, 21, 14, 18);
    ctx.fillRect(52, 17, 4, 5);
    ctx.fillRect(62, 17, 4, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(54, 26, 10, 7);

    // Tier 2: Wrapped gift boxes
    drawOutlineRect(ctx, 26, 50, 18, 15, '#F472B6', '#831843');
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(34, 50, 2, 15);
    drawOutlineRect(ctx, 114, 52, 18, 13, '#A78BFA', '#4C1D95');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(122, 52, 2, 13);

    // Tier 3: Pastel ceramic mugs
    drawOutlineRect(ctx, 74, 77, 12, 12, '#FFF1F2', '#9D174D');
    drawOutlineRect(ctx, 94, 77, 12, 12, '#E0F2FE', '#0369A1');
  } else if (spec.kind === 'gondola_l' || spec.kind === 'gondola_r') {
    // Low double-sided pastel retail display rack (156 x 96)
    drawOutlineRect(ctx, 6, 16, spec.w - 12, spec.h - 22, '#FFFDF9', '#5E243B');
    drawOutlineRect(ctx, 10, 22, spec.w - 20, spec.h - 32, '#FDF2F8', '#D9A441');
    drawOutlineRect(ctx, 4, 12, spec.w - 8, 8, '#F9A8D4', '#5E243B');
    drawMiniBow(ctx, Math.floor(spec.w / 2), 11, '#EC4899', '#FBCFE8', '#5E243B');

    // Middle shelf bar
    drawOutlineRect(ctx, 10, 52, spec.w - 20, 5, '#F9A8D4', '#831843');

    // Sample pastel items on top & middle shelf (leaving breathing space for future items)
    if (spec.kind === 'gondola_l') {
      drawOutlineRect(ctx, 24, 34, 18, 16, '#FBCFE8', '#9D174D');
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(28, 30, 10, 4);
      drawOutlineRect(ctx, 56, 36, 16, 14, '#E0F2FE', '#0284C7');
      drawOutlineRect(ctx, 112, 34, 18, 16, '#FEF08A', '#B45309');
      // Lower shelf plush star cushion
      drawOutlineRect(ctx, 34, 62, 20, 14, '#F472B6', '#831843');
      drawOutlineRect(ctx, 96, 63, 18, 13, '#DDD6FE', '#5B21B6');
    } else {
      drawOutlineRect(ctx, 26, 36, 16, 14, '#FDE68A', '#92400E');
      drawOutlineRect(ctx, 84, 34, 18, 16, '#F472B6', '#831843');
      drawOutlineRect(ctx, 114, 35, 16, 15, '#BAE6FD', '#0369A1');
      drawOutlineRect(ctx, 46, 62, 18, 14, '#FBCFE8', '#9D174D');
      drawOutlineRect(ctx, 102, 62, 18, 14, '#FEF08A', '#B45309');
    }
  } else if (spec.kind === 'center_island') {
    // Round tiered pastel centerpiece gift table (108 x 88)
    const cx = Math.floor(spec.w / 2);
    // Pedestal leg
    drawOutlineRect(ctx, cx - 12, 54, 24, 24, '#F9A8D4', '#5E243B');
    drawOutlineRect(ctx, cx - 22, 74, 44, 8, '#FFFDF9', '#5E243B');
    // Lower round table tier
    drawOutlineRect(ctx, 8, 40, spec.w - 16, 20, '#FFFDF9', '#5E243B');
    ctx.fillStyle = '#FBCFE8';
    ctx.fillRect(10, 44, spec.w - 20, 12);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(10, 56, spec.w - 20, 2);
    // Upper cake-stand tier
    drawOutlineRect(ctx, 24, 24, spec.w - 48, 14, '#F9A8D4', '#5E243B');
    // Top decorative gift box + big pink bow topper
    drawOutlineRect(ctx, cx - 13, 8, 26, 16, '#FFF1F2', '#831843');
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(cx - 2, 8, 4, 16);
    drawMiniBow(ctx, cx, 7, '#EC4899', '#F9A8D4', '#5E243B');
    // Flanking mini boxes on main tier
    drawOutlineRect(ctx, 18, 30, 14, 12, '#A78BFA', '#4C1D95');
    drawOutlineRect(ctx, spec.w - 32, 30, 14, 12, '#FDE68A', '#92400E');
  } else if (spec.kind === 'wall_shelf_r') {
    // Tall Melody Showcase Shelf (92 x 116)
    drawOutlineRect(ctx, 4, 10, spec.w - 8, spec.h - 16, '#FFFDF9', '#5E243B');
    drawOutlineRect(ctx, 8, 14, spec.w - 16, spec.h - 24, '#FDF2F8', '#D9A441');
    drawMiniBow(ctx, Math.floor(spec.w / 2), 9, '#F472B6', '#FBCFE8', '#5E243B');
    for (const sy of [42, 68, 92]) {
      drawOutlineRect(ctx, 8, sy, spec.w - 16, 5, '#F9A8D4', '#831843');
    }
    // Sample Melody bunny plush & ribbon boxes
    ctx.fillStyle = '#F472B6';
    ctx.fillRect(22, 23, 14, 18);
    ctx.fillRect(22, 18, 4, 6);
    ctx.fillRect(32, 18, 4, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(24, 27, 10, 7);
    drawOutlineRect(ctx, 50, 52, 18, 15, '#FBCFE8', '#9D174D');
    drawOutlineRect(ctx, 24, 78, 16, 13, '#FDE68A', '#92400E');
  } else if (spec.kind === 'mirror') {
    // Full-length luxury gold boutique mirror (54 x 112)
    drawOutlineRect(ctx, 6, 8, spec.w - 12, spec.h - 18, '#F59E0B', '#5E243B');
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(10, 12, spec.w - 20, spec.h - 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(13, 16, 6, spec.h - 38);
    ctx.fillRect(22, 16, 3, spec.h - 46);
    drawMiniBow(ctx, Math.floor(spec.w / 2), 8, '#EC4899', '#FBCFE8', '#5E243B');
    drawOutlineRect(ctx, 8, spec.h - 12, spec.w - 16, 6, '#D9A441', '#5E243B');
  }

  return c;
}

function buildCheckoutCounterSprite(): HTMLCanvasElement {
  const w = SANRIO_KITTY_COUNTER.w; // 222
  const h = SANRIO_KITTY_COUNTER.h; // 102
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Counter is drawn in the lower portion of the sprite (y = 38..100) so Kitty stands behind it!
  ctx.fillStyle = 'rgba(84, 34, 58, 0.2)';
  ctx.fillRect(6, h - 8, w - 12, 7);

  // Luxury cream & pastel-pink quilted counter front
  drawOutlineRect(ctx, 4, 42, w - 8, 54, '#FFFDF9', '#5E243B');
  drawOutlineRect(ctx, 8, 52, w - 16, 40, '#FBCFE8', '#D9A441');
  // Gold quilted diamonds / panels on counter front
  for (let px = 16; px < w - 24; px += 32) {
    drawOutlineRect(ctx, px, 58, 22, 28, '#FDF2F8', '#EC4899');
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(px + 9, 70, 4, 4);
  }
  // Polished marble counter tabletop
  drawOutlineRect(ctx, 0, 36, w, 12, '#FFF5F8', '#5E243B');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(2, 45, w - 4, 2);

  // Cute Pink Pixel HD Cash Register on left side of counter top
  drawOutlineRect(ctx, 22, 18, 40, 22, '#F472B6', '#5E243B');
  drawOutlineRect(ctx, 28, 10, 24, 12, '#FFFDF9', '#5E243B');
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(31, 13, 18, 6);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(33, 15, 8, 2);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(26, 31, 32, 4);

  // Center bow plaque on counter front
  drawMiniBow(ctx, Math.floor(w / 2), 49, '#EC4899', '#F9A8D4', '#5E243B');

  // Cute Pastel Shopping Bags & Kitty Service Bell on right side of counter top
  drawOutlineRect(ctx, 158, 20, 18, 18, '#F9A8D4', '#831843');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(163, 16, 8, 4);
  drawOutlineRect(ctx, 180, 23, 16, 15, '#E0F2FE', '#0369A1');
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(184, 19, 8, 4);
  // Little gold service bell
  drawOutlineRect(ctx, 136, 30, 10, 7, '#FACC15', '#78350F');

  return c;
}

function buildIndoorPlanterSprite(): HTMLCanvasElement {
  const w = 52;
  const h = 68;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(84, 34, 58, 0.16)';
  ctx.fillRect(8, h - 7, w - 16, 6);

  drawOutlineRect(ctx, 12, 42, 28, 20, '#FFF5F8', '#5E243B');
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(14, 46, 24, 4);
  ctx.fillStyle = '#D9A441';
  ctx.fillRect(14, 55, 24, 2);

  // Indoor mini sakura tree/shrub
  ctx.fillStyle = '#78350F';
  ctx.fillRect(24, 24, 4, 18);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(10, 10, 32, 20);
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(14, 6, 24, 14);
  ctx.fillStyle = '#FFF1F2';
  ctx.fillRect(18, 9, 10, 6);

  return c;
}

function buildBowOttomanSprite(): HTMLCanvasElement {
  const w = 54;
  const h = 50;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(84, 34, 58, 0.16)';
  ctx.fillRect(6, h - 6, w - 12, 5);

  drawOutlineRect(ctx, 8, 22, 38, 22, '#FBCFE8', '#5E243B');
  drawOutlineRect(ctx, 6, 16, 42, 12, '#F472B6', '#5E243B');
  ctx.fillStyle = '#FDF2F8';
  ctx.fillRect(10, 18, 34, 4);
  drawMiniBow(ctx, 27, 30, '#EC4899', '#F9A8D4', '#5E243B');

  return c;
}

export function buildSanrioInteriorWorld(): BakedSanrioInteriorWorld {
  const floorAndWalls = drawFloorAndWalls();
  const props: SanrioInteriorProp[] = [];

  for (const shelf of SANRIO_INTERIOR_SHELVES) {
    props.push({
      id: shelf.id,
      x: shelf.x,
      y: shelf.y,
      groundY: shelf.groundY,
      canvas: buildShelfSprite(shelf),
    });
  }

  props.push({
    id: 'kitty_counter',
    x: SANRIO_KITTY_COUNTER.x,
    y: SANRIO_KITTY_COUNTER.y,
    groundY: SANRIO_KITTY_COUNTER.groundY,
    canvas: buildCheckoutCounterSprite(),
  });

  const planter = buildIndoorPlanterSprite();
  props.push(
    { id: 'planter_sw', x: 32, y: 428, groundY: 496, canvas: planter },
    { id: 'planter_se', x: 832, y: 428, groundY: 496, canvas: planter },
    { id: 'bow_ottoman_e', x: 830, y: 274, groundY: 324, canvas: buildBowOttomanSprite() }
  );

  return { floorAndWalls, props };
}

export function releaseSanrioInteriorWorld(
  world: BakedSanrioInteriorWorld | null | undefined
): void {
  if (!world) return;
  world.floorAndWalls.width = 0;
  world.floorAndWalls.height = 0;
  for (const prop of world.props) {
    if (prop.canvas.width > 0) {
      prop.canvas.width = 0;
      prop.canvas.height = 0;
    }
  }
}

/**
 * Draws the cute Pixel HD NPC Kitty standing behind the checkout counter!
 * Features snowy white cat head, signature red bow on her left ear, whiskers,
 * pastel pink boutique apron dress, gentle idle bobbing, blinking & waving when player is close.
 */
export function drawSanrioKittyNpc(
  ctx: CanvasRenderingContext2D,
  tick: number,
  playerNearCounter: boolean
) {
  const cx = SANRIO_KITTY_COUNTER.kittyX;
  const baseY = SANRIO_KITTY_COUNTER.kittyY; // 186 (standing behind counter whose groundY is 248)
  const bob = Math.round(Math.sin(tick * 0.004) * 1.5);
  const blink = (tick % 3600) > 3440;
  const wavePhase = Math.sin(tick * 0.011);

  ctx.save();
  // Soft shadow behind counter
  ctx.fillStyle = 'rgba(74, 36, 56, 0.2)';
  ctx.fillRect(cx - 14, baseY - 2, 28, 5);

  const y = baseY + bob;

  // 1. Pastel Pink Boutique Dress & White Collar (from waist up visible behind counter)
  drawOutlineRect(ctx, cx - 13, y - 24, 26, 22, '#F472B6', '#5E243B');
  ctx.fillStyle = '#FFFDF9';
  ctx.fillRect(cx - 11, y - 22, 22, 16); // cute white boutique apron front
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(cx - 9, y - 16, 18, 9);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(cx - 3, y - 22, 6, 3); // collar bow accent

  // Left & Right little white paws (right paw waves cheerfully when player is near!)
  drawOutlineRect(ctx, cx - 18, y - 20, 6, 10, '#FFFFFF', '#5E243B');
  if (playerNearCounter) {
    const wy = y - 26 + Math.round(wavePhase * 3);
    drawOutlineRect(ctx, cx + 13, wy, 7, 10, '#FFFFFF', '#5E243B');
  } else {
    drawOutlineRect(ctx, cx + 12, y - 20, 6, 10, '#FFFFFF', '#5E243B');
  }

  // 2. Snowy White Iconic Kitty Head (36 x 26 oval-ish pixel shape)
  // Pointed Cat Ears
  ctx.fillStyle = '#4A2434';
  ctx.fillRect(cx - 16, y - 56, 9, 10);
  ctx.fillRect(cx + 7, y - 56, 9, 10);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - 15, y - 55, 7, 9);
  ctx.fillRect(cx + 8, y - 55, 7, 9);
  ctx.fillStyle = '#FBCFE8';
  ctx.fillRect(cx - 13, y - 53, 3, 5);

  // Main rounded head
  ctx.fillStyle = '#4A2434';
  ctx.fillRect(cx - 19, y - 47, 38, 22);
  ctx.fillRect(cx - 16, y - 50, 32, 27);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - 18, y - 46, 36, 20);
  ctx.fillRect(cx - 15, y - 49, 30, 25);
  ctx.fillStyle = '#FFF5F8';
  ctx.fillRect(cx - 15, y - 27, 30, 3);

  // Eyes (cute dark ovals, or closed happy arcs when blinking)
  ctx.fillStyle = '#1E1B18';
  if (blink) {
    ctx.fillRect(cx - 10, y - 37, 4, 2);
    ctx.fillRect(cx + 6, y - 37, 4, 2);
  } else {
    ctx.fillRect(cx - 10, y - 39, 3, 5);
    ctx.fillRect(cx + 7, y - 39, 3, 5);
  }

  // Tiny Golden-Yellow Button Nose
  ctx.fillStyle = '#D97706';
  ctx.fillRect(cx - 2, y - 34, 4, 3);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(cx - 1, y - 34, 2, 2);

  // Rosy Cheeks
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(cx - 13, y - 33, 3, 2);
  ctx.fillRect(cx + 10, y - 33, 3, 2);

  // 3 Left & 3 Right Whiskers
  ctx.fillStyle = '#4A2434';
  ctx.fillRect(cx - 21, y - 40, 4, 1);
  ctx.fillRect(cx - 22, y - 36, 5, 1);
  ctx.fillRect(cx - 21, y - 32, 4, 1);
  ctx.fillRect(cx + 17, y - 40, 4, 1);
  ctx.fillRect(cx + 17, y - 36, 5, 1);
  ctx.fillRect(cx + 17, y - 32, 4, 1);

  // 3. Signature Bright Crimson-Red Bow on Kitty's Left Ear (viewer's right)
  const bx = cx + 11;
  const by = y - 50;
  ctx.fillStyle = '#4C0519';
  ctx.fillRect(bx - 7, by - 4, 6, 7);
  ctx.fillRect(bx + 1, by - 4, 6, 7);
  ctx.fillRect(bx - 2, by - 3, 4, 5);
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(bx - 6, by - 3, 4, 5);
  ctx.fillRect(bx + 2, by - 3, 4, 5);
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(bx - 5, by - 3, 2, 2);
  ctx.fillRect(bx + 3, by - 3, 2, 2);
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(bx - 1, by - 2, 2, 3);

  // 4. Cute floating speech heart or greeting prompt above Kitty
  if (playerNearCounter) {
    const py = y - 68 + Math.round(Math.sin(tick * 0.008) * 2);
    drawOutlineRect(ctx, cx - 32, py, 64, 16, '#FFFDF9', '#831843');
    ctx.fillStyle = '#9D174D';
    ctx.font = 'bold 8px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Chào bạn ♥', cx, py + 8);
  }

  ctx.restore();
}
