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
 * Pixel HD Modern Bistro Storefront ("QUAN XA BISTRO") for Lot 4 (332 x 196).
 */
export function buildRestaurantExteriorProp(): HTMLCanvasElement {
  const c = createCanvas(332, 196);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Ground stone courtyard apron
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(14, 178, 304, 16);

  const bx1 = 18;
  const bw = 296;

  // 1. Modern architectural roofline & dark walnut fascia
  drawOutlineRect(ctx, bx1 - 6, 16, bw + 12, 24, '#27272A', '#09090B');
  ctx.fillStyle = '#52525B';
  ctx.fillRect(bx1 - 4, 18, bw + 8, 3);
  drawOutlineRect(ctx, bx1 - 2, 34, bw + 4, 10, '#78350F', '#1E1B18');
  ctx.fillStyle = '#D97706';
  ctx.fillRect(bx1, 36, bw, 2);

  // 2. Main warm cream & charcoal modern bistro facade
  drawOutlineRect(ctx, bx1, 44, bw, 138, '#FAF5EE', '#1E293B');
  // Left & right modern slate pillars
  drawOutlineRect(ctx, bx1, 44, 16, 138, '#334155', '#0F172A');
  drawOutlineRect(ctx, bx1 + bw - 16, 44, 16, 138, '#334155', '#0F172A');
  // Lower oak wood paneling beneath windows
  drawOutlineRect(ctx, bx1 + 16, 152, bw - 32, 30, '#92400E', '#292524');
  for (let x = bx1 + 24; x < bx1 + bw - 20; x += 12) {
    ctx.fillStyle = '#78350F';
    ctx.fillRect(x, 154, 2, 26);
  }

  // 3. Illuminated Top Signboard ("QUAN XA") + Stainless Cloche Crest
  drawOutlineRect(ctx, 68, 22, 196, 36, '#18181B', '#09090B');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(71, 25, 190, 2);
  ctx.fillRect(71, 53, 190, 2);
  // Left cloche emblem on signboard
  drawOutlineRect(ctx, 82, 35, 14, 9, '#CBD5E1', '#0F172A');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(85, 37, 4, 3);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(88, 32, 2, 3);
  drawPixelLabel(ctx, 'QUAN XA', 174, 32, 2, '#FEF3C7', '#92400E');

  // 4. Striped Charcoal & Cream Bistro Awning across facade (y = 60..76)
  for (let sx = bx1 + 10; sx < bx1 + bw - 14; sx += 14) {
    const col = ((sx - bx1) / 14) % 2 === 0 ? '#1E293B' : '#FEF3C7';
    drawOutlineRect(ctx, sx, 60, 14, 16, col, '#0F172A');
  }

  // 5. Left & Right Panoramic Glass Cafe Windows showing glowing warm dining lights
  const drawDiningWindow = (wx: number) => {
    drawOutlineRect(ctx, wx, 80, 90, 74, '#1E293B', '#09090B');
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(wx + 4, 84, 82, 66);
    // Warm pendant lamps inside window
    for (const lx of [wx + 24, wx + 66]) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(lx, 84, 2, 8);
      drawOutlineRect(ctx, lx - 5, 92, 12, 7, '#F59E0B', '#78350F');
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(lx - 3, 99, 8, 3);
    }
    // Interior dining table silhouette inside glass
    drawOutlineRect(ctx, wx + 18, 128, 54, 10, '#78350F', '#292524');
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(wx + 38, 121, 14, 7); // cloche on table!
    // Diagonal window glass shine
    ctx.fillStyle = 'rgba(224, 242, 254, 0.36)';
    ctx.fillRect(wx + 8, 84, 12, 66);
    ctx.fillRect(wx + 24, 84, 5, 66);
  };

  drawDiningWindow(38);
  drawDiningWindow(204);

  // 6. Center Modern Glass & Walnut Entrance Vestibule (x = 138..194, y = 80..180)
  drawOutlineRect(ctx, 137, 80, 58, 100, '#D97706', '#1E293B');
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(140, 84, 52, 92);
  // Warm interior pendant lamp
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(156, 86, 20, 6);
  // Welcome mat at doorway
  drawOutlineRect(ctx, 134, 179, 64, 13, '#B45309', '#1E1B18');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(138, 181, 56, 2);
  ctx.fillRect(138, 188, 56, 2);

  // Side decorative copper wall sconces
  for (const lx of [bx1 + 5, bx1 + bw - 11]) {
    drawOutlineRect(ctx, lx, 84, 6, 12, '#F59E0B', '#18181B');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx + 1, 86, 4, 5);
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
  const doorY = sy + 84;
  const fullDoorW = 52;
  const doorH = 92;
  const halfW = fullDoorW / 2;

  const clamped = Math.max(0, Math.min(1, doorOpenProgress));
  const eased = 1 - Math.pow(1 - clamped, 3);
  const slideOffset = Math.round(eased * (halfW - 4));
  const leafVisibleW = Math.max(4, halfW - slideOffset);

  ctx.save();
  // Left glass door leaf
  drawOutlineRect(ctx, doorX, doorY, leafVisibleW, doorH, '#334155', '#0F172A');
  if (leafVisibleW > 4) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.fillRect(doorX + 2, doorY + 2, leafVisibleW - 4, doorH - 4);
    if (leafVisibleW >= 12) {
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(doorX + leafVisibleW - 4, doorY + 42, 2, 14);
    }
  }

  // Right glass door leaf
  const rightLeafX = doorX + fullDoorW - leafVisibleW;
  drawOutlineRect(ctx, rightLeafX, doorY, leafVisibleW, doorH, '#334155', '#0F172A');
  if (leafVisibleW > 4) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.fillRect(rightLeafX + 2, doorY + 2, leafVisibleW - 4, doorH - 4);
    if (leafVisibleW >= 12) {
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(rightLeafX + 2, doorY + 42, 2, 14);
    }
  }

  // Warm floating chef cloche bubble above doorway when open
  if (clamped > 0.25) {
    const bob = Math.round(Math.sin(tick * 0.008) * 2);
    const bx = RESTAURANT_STALL.doorCenterX;
    const by = sy + 72 + bob;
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

export function buildRestaurantPatioPlanterProp(): HTMLCanvasElement {
  const c = createCanvas(48, 46);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(4, 38, 40, 6);
  drawOutlineRect(ctx, 6, 22, 36, 18, '#78350F', '#1E1B18');
  ctx.fillStyle = '#92400E';
  ctx.fillRect(8, 24, 32, 3);
  // Lush green boxwood & warm marigold blooms
  drawOutlineRect(ctx, 8, 8, 32, 16, '#16A34A', '#14532D');
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(11, 10, 10, 6);
  ctx.fillRect(25, 11, 11, 6);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(14, 13, 4, 4);
  ctx.fillRect(24, 9, 4, 4);
  ctx.fillRect(31, 14, 4, 4);
  return c;
}

export function buildRestaurantMenuEaselProp(): HTMLCanvasElement {
  const c = createCanvas(36, 48);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(6, 42, 24, 5);
  // Wooden A-frame chalkboard easel
  ctx.fillStyle = '#78350F';
  ctx.fillRect(9, 10, 3, 34);
  ctx.fillRect(24, 10, 3, 34);
  drawOutlineRect(ctx, 7, 8, 22, 28, '#92400E', '#1E1B18');
  drawOutlineRect(ctx, 10, 11, 16, 22, '#1E293B', '#09090B');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(13, 14, 10, 2);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(12, 19, 12, 2);
  ctx.fillRect(12, 23, 9, 2);
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(12, 27, 10, 2);
  return c;
}
