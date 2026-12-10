import {
  DishId,
  RESTAURANT_FLOOR_THEMES,
  RESTAURANT_WALL_THEMES,
  RestaurantFloorId,
  RestaurantWallId,
} from '../data/restaurantCatalog';
import { getDishSpriteCanvas } from '../components/RestaurantFoodArt';
import { AvatarConfig, CharacterAction, ViewDirection } from '../types/avatar';
import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from './base2Renderer';
import {
  RESTAURANT_EXIT_DOOR,
  RESTAURANT_H,
  RESTAURANT_KITCHEN,
  RESTAURANT_TABLES,
  RESTAURANT_W,
  RestaurantTableSpec,
} from './restaurantWorld';

export interface RestaurantProp {
  id: string;
  x: number;
  y: number;
  groundY: number;
  canvas: HTMLCanvasElement;
}

export interface BakedRestaurantWorld {
  floorAndWalls: HTMLCanvasElement;
  props: RestaurantProp[];
}

export interface RestaurantCustomerRenderSpec {
  id: string;
  tableId: string;
  seatIndex: 0 | 1;
  x: number;
  y: number;
  view: ViewDirection;
  avatarConfig: AvatarConfig;
  state: 'walking_in' | 'ordering' | 'waiting_food' | 'eating' | 'leaving';
  dishId: DishId;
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
  outline = '#1E1B18'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
}

function drawPixelHighlightRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  highlight: string,
  shadow: string,
  outline = '#1E1B18'
) {
  drawOutlineRect(ctx, x, y, w, h, fill, outline);
  if (w > 4 && h > 4) {
    ctx.fillStyle = highlight;
    ctx.fillRect(x + 1, y + 1, w - 2, 2);
    ctx.fillStyle = shadow;
    ctx.fillRect(x + 1, y + h - 3, w - 2, 2);
  }
}

function drawScenicBistroWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  ww = 112,
  wh = 74
) {
  // Outer dark timber window casing + sill shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(wx - 2, wy + wh + 4, ww + 8, 4);
  drawOutlineRect(ctx, wx - 2, wy - 2, ww + 4, wh + 4, '#292524', '#18181B');
  // Warm inner oak sash
  drawOutlineRect(ctx, wx + 1, wy + 1, ww - 2, wh - 2, '#92400E', '#1E1B18');

  const gx = wx + 5;
  const gy = wy + 5;
  const gw = ww - 10;
  const gh = wh - 10;

  // Sky gradient outside (Pixel banded sky)
  ctx.fillStyle = '#93C5FD';
  ctx.fillRect(gx, gy, gw, 18);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(gx, gy + 18, gw, 16);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(gx, gy + 34, gw, gh - 34);

  // Fluffy Pixel Clouds
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(gx + 10, gy + 8, 18, 4);
  ctx.fillRect(gx + 14, gy + 5, 10, 4);
  ctx.fillRect(gx + gw - 34, gy + 12, 22, 4);
  ctx.fillRect(gx + gw - 30, gy + 9, 12, 4);

  // Distant Town Roofs & Cozy Garden Hedges
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(gx + 6, gy + gh - 26, 22, 26);
  ctx.fillStyle = '#FCA5A5';
  ctx.fillRect(gx + 4, gy + gh - 28, 26, 4);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(gx, gy + gh - 20, gw, 20);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(gx + 10, gy + gh - 24, 24, 14);
  ctx.fillRect(gx + 52, gy + gh - 26, 30, 16);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(gx + 18, gy + gh - 14, 3, 3);
  ctx.fillRect(gx + 64, gy + gh - 18, 3, 3);
  ctx.fillRect(gx + 82, gy + gh - 12, 3, 3);

  // Cafe Drape Valance & Side Curtains
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(gx, gy, 10, gh);
  ctx.fillRect(gx + gw - 10, gy, 10, gh);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(gx + 7, gy, 3, gh);
  ctx.fillRect(gx + gw - 10, gy, 3, gh);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(gx, gy, gw, 6);
  ctx.fillStyle = '#FBBF24';
  for (let vx = gx + 2; vx < gx + gw - 4; vx += 8) {
    ctx.fillRect(vx, gy + 6, 5, 3);
  }

  // Crisp Cross Mullions + Sunlight Glare
  ctx.fillStyle = '#451A03';
  ctx.fillRect(gx + Math.floor(gw / 2) - 2, gy, 4, gh);
  ctx.fillRect(gx, gy + Math.floor(gh * 0.56), gw, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(gx + 14, gy + 12, 6, 22);
  ctx.fillRect(gx + 22, gy + 16, 4, 16);
  ctx.fillRect(gx + Math.floor(gw / 2) + 8, gy + 12, 6, 20);

  // Deep Wooden Sill + Tiny Window Herb Pots
  drawPixelHighlightRect(
    ctx,
    wx - 5,
    wy + wh - 2,
    ww + 10,
    8,
    '#B45309',
    '#F59E0B',
    '#78350F'
  );
  // Herb pot 1
  drawOutlineRect(ctx, wx + 18, wy + wh - 10, 12, 8, '#D97706', '#1E1B18');
  ctx.fillStyle = '#16A34A';
  ctx.fillRect(wx + 19, wy + wh - 15, 10, 5);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(wx + 21, wy + wh - 17, 6, 3);
  // Herb pot 2
  drawOutlineRect(ctx, wx + ww - 30, wy + wh - 10, 12, 8, '#F8FAFC', '#1E1B18');
  ctx.fillStyle = '#15803D';
  ctx.fillRect(wx + ww - 29, wy + wh - 15, 10, 5);
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(wx + ww - 25, wy + wh - 17, 3, 2);
}

function drawWallDecorShelf(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  sw = 78
) {
  // Lower oak floating shelf with corbel brackets
  drawOutlineRect(ctx, sx + 8, sy + 18, 6, 8, '#451A03', '#18181B');
  drawOutlineRect(ctx, sx + sw - 14, sy + 18, 6, 8, '#451A03', '#18181B');
  drawPixelHighlightRect(ctx, sx, sy + 12, sw, 7, '#92400E', '#D97706', '#451A03');

  // Potted trailing plant on left end
  drawOutlineRect(ctx, sx + 6, sy + 2, 12, 10, '#EA580C', '#18181B');
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(sx + 5, sy - 4, 14, 6);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(sx + 4, sy + 1, 4, 8);

  // Stacked ceramic bistro plates + bowls
  drawOutlineRect(ctx, sx + 24, sy + 7, 16, 5, '#F8FAFC', '#334155');
  drawOutlineRect(ctx, sx + 25, sy + 2, 14, 5, '#E2E8F0', '#334155');
  drawOutlineRect(ctx, sx + 26, sy - 3, 12, 5, '#FEF3C7', '#334155');

  // Wine & olive oil glass bottles
  drawOutlineRect(ctx, sx + 46, sy - 6, 7, 18, '#166534', '#0F172A');
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(sx + 48, sy - 3, 2, 10);
  drawOutlineRect(ctx, sx + 56, sy - 3, 7, 15, '#B45309', '#0F172A');
  ctx.fillStyle = '#FCD34D';
  ctx.fillRect(sx + 58, sy + 1, 3, 8);

  // Tea tin canister
  drawOutlineRect(ctx, sx + 66, sy + 1, 8, 11, '#0284C7', '#0F172A');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(sx + 68, sy + 4, 4, 4);
}

function drawFloorAndWalls(
  wallId: RestaurantWallId,
  floorId: RestaurantFloorId
): HTMLCanvasElement {
  const w = RESTAURANT_W;
  const h = RESTAURANT_H;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const wallTheme =
    RESTAURANT_WALL_THEMES.find((t) => t.id === wallId) ??
    RESTAURANT_WALL_THEMES[0];
  const floorTheme =
    RESTAURANT_FLOOR_THEMES.find((t) => t.id === floorId) ??
    RESTAURANT_FLOOR_THEMES[0];

  // Outer sleek architectural border frame
  ctx.fillStyle = '#18181B';
  ctx.fillRect(0, 0, w, h);

  // Top ceiling molding beam (y = 8..24)
  drawPixelHighlightRect(
    ctx,
    14,
    8,
    w - 28,
    16,
    wallTheme.trimHex,
    'rgba(255,255,255,0.28)',
    'rgba(0,0,0,0.22)',
    '#18181B'
  );

  // Upper Wall Base (y = 24..144)
  ctx.fillStyle = wallTheme.primaryHex;
  ctx.fillRect(22, 24, w - 44, 120);

  // Patterned wall texture by wallId
  if (wallId === 'white_subway' || wallId === 'mint_ceramic') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let ry = 28; ry < 110; ry += 10) {
      ctx.fillRect(22, ry, w - 44, 1);
      const offset = (ry / 10) % 2 === 0 ? 0 : 12;
      for (let rx = 24 + offset; rx < w - 28; rx += 24) {
        ctx.fillRect(rx, ry, 1, 10);
      }
    }
  } else if (wallId === 'brick_loft') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let ry = 26; ry < 108; ry += 8) {
      ctx.fillRect(22, ry, w - 44, 1);
      const offset = (ry / 8) % 2 === 0 ? 0 : 10;
      for (let rx = 24 + offset; rx < w - 28; rx += 20) {
        ctx.fillRect(rx, ry, 1, 8);
        if ((rx + ry) % 40 === 0) {
          ctx.fillStyle = wallTheme.trimHex;
          ctx.fillRect(rx + 2, ry + 2, 16, 4);
          ctx.fillStyle = wallTheme.secondaryHex;
        }
      }
    }
  } else if (wallId === 'oak_slat' || wallId === 'warm_cedar') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let rx = 26; rx < w - 28; rx += 8) {
      ctx.fillRect(rx, 24, 3, 118);
    }
  } else if (wallId === 'marble_luxe') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let rx = 40; rx < w - 40; rx += 76) {
      ctx.fillRect(rx, 28, 12, 1);
      ctx.fillRect(rx + 12, 29, 10, 1);
      ctx.fillRect(rx + 20, 30, 8, 1);
      ctx.fillRect(rx + 28, 31, 6, 72);
    }
  } else if (wallId === 'sakura_pastel') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let rx = 24; rx < w - 28; rx += 26) {
      ctx.fillRect(rx, 24, 10, 90);
    }
    ctx.fillStyle = '#F472B6';
    for (let rx = 42; rx < w - 40; rx += 72) {
      ctx.fillRect(rx, 36, 4, 4);
      ctx.fillRect(rx + 26, 68, 3, 3);
    }
  } else if (wallId === 'sky_striped') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let rx = 24; rx < w - 28; rx += 18) {
      ctx.fillRect(rx, 24, 8, 90);
    }
  } else {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let rx = 24; rx < w - 28; rx += 32) {
      ctx.fillRect(rx, 24, 12, 90);
    }
  }

  // Lower Wainscoting Dado Rail (y = 108..144)
  drawOutlineRect(ctx, 22, 108, w - 44, 36, wallTheme.secondaryHex, '#27272A');
  ctx.fillStyle = wallTheme.trimHex;
  ctx.fillRect(22, 108, w - 44, 4);
  for (let px = 480; px < w - 50; px += 48) {
    drawOutlineRect(ctx, px, 117, 36, 21, wallTheme.primaryHex, wallTheme.trimHex);
  }

  // Pixel HD Panoramic Bistro Windows along the spacious North Dining Wall
  for (const wx of [514, 756, 998, 1144]) {
    drawScenicBistroWindow(ctx, wx, 28, 106, 72);
  }

  // Hanging Floating Kitchen & Bistro Shelves + Menu Board between windows
  drawOutlineRect(ctx, 644, 30, 88, 66, '#1E293B', '#0F172A');
  ctx.fillStyle = '#B45309';
  ctx.fillRect(644, 30, 88, 3);
  ctx.fillRect(644, 93, 88, 3);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(654, 38, 68, 4);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(652, 48, 38, 3);
  ctx.fillRect(652, 57, 44, 3);
  ctx.fillRect(652, 66, 32, 3);
  ctx.fillRect(652, 75, 40, 3);
  ctx.fillRect(652, 84, 36, 3);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(704, 48, 16, 3);
  ctx.fillRect(704, 57, 16, 3);
  ctx.fillRect(704, 66, 16, 3);
  ctx.fillRect(704, 75, 16, 3);
  ctx.fillRect(704, 84, 16, 3);

  // Floating Oak Decor Shelves with Ceramic Plates, Bottles & Plants
  drawWallDecorShelf(ctx, 884, 64, 92);

  // Framed Culinary Art next to right window
  drawOutlineRect(ctx, 898, 32, 64, 28, '#78350F', '#18181B');
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(902, 35, 56, 22);
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(916, 42, 14, 9);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(934, 41, 10, 10);

  // Warm Brass Pendant Lamps casting glow along dining wall
  for (const lx of [632, 872, 1124]) {
    ctx.fillStyle = '#18181B';
    ctx.fillRect(lx, 12, 2, 18);
    drawOutlineRect(ctx, lx - 7, 29, 16, 7, '#D97706', '#18181B');
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx - 4, 36, 10, 3);
  }

  // Customizable Floor Area (y = 144..736)
  ctx.fillStyle = floorTheme.primaryHex;
  ctx.fillRect(22, 144, w - 44, h - 168);

  if (
    floorId === 'light_oak' ||
    floorId === 'walnut_herringbone' ||
    floorId === 'honey_parquet'
  ) {
    const plankH = 16;
    const plankW = 48;
    for (let y = 144; y < h - 24; y += plankH) {
      const rowIdx = Math.floor((y - 144) / plankH);
      ctx.fillStyle = floorTheme.trimHex;
      ctx.fillRect(22, y, w - 44, 1);
      const shift = (rowIdx % 2) * (plankW / 2);
      for (let x = 22 + shift; x < w - 22; x += plankW) {
        if ((Math.floor(x / plankW) + rowIdx) % 3 === 0) {
          ctx.fillStyle = floorTheme.secondaryHex;
          ctx.fillRect(x + 1, y + 1, Math.min(plankW - 2, w - 22 - x), plankH - 2);
        }
        ctx.fillStyle = floorTheme.trimHex;
        ctx.fillRect(x, y, 1, plankH);
      }
    }
  } else if (floorId === 'bistro_checker' || floorId === 'retro_check_red') {
    const tile = 24;
    for (let y = 144; y < h - 24; y += tile) {
      for (let x = 22; x < w - 22; x += tile) {
        const checker =
          (Math.floor((x - 22) / tile) + Math.floor((y - 144) / tile)) % 2 === 1;
        if (checker) {
          ctx.fillStyle = floorTheme.secondaryHex;
          ctx.fillRect(x, y, Math.min(tile, w - 22 - x), Math.min(tile, h - 24 - y));
        }
      }
    }
  } else if (floorId === 'terrazzo_pastel' || floorId === 'granite_speckle') {
    const tile = 32;
    for (let y = 144; y < h - 24; y += tile) {
      ctx.fillStyle = floorTheme.secondaryHex;
      ctx.fillRect(22, y, w - 44, 1);
      for (let x = 22; x < w - 22; x += tile) {
        ctx.fillStyle = floorTheme.secondaryHex;
        ctx.fillRect(x, y, 1, tile);
        ctx.fillStyle = floorId === 'terrazzo_pastel' ? '#F472B6' : '#475569';
        ctx.fillRect(x + 7, y + 9, 3, 2);
        ctx.fillStyle = floorId === 'terrazzo_pastel' ? '#38BDF8' : '#64748B';
        ctx.fillRect(x + 19, y + 18, 3, 3);
        ctx.fillStyle = floorId === 'terrazzo_pastel' ? '#F59E0B' : '#E2E8F0';
        ctx.fillRect(x + 12, y + 23, 2, 2);
      }
    }
  } else if (floorId === 'bamboo_tatami') {
    const matW = 64;
    const matH = 32;
    for (let y = 144; y < h - 24; y += matH) {
      for (let x = 22; x < w - 22; x += matW) {
        const alt = (Math.floor(x / matW) + Math.floor(y / matH)) % 2 === 0;
        ctx.fillStyle = alt ? floorTheme.primaryHex : floorTheme.secondaryHex;
        ctx.fillRect(x, y, Math.min(matW, w - 22 - x), Math.min(matH, h - 24 - y));
        ctx.fillStyle = floorTheme.trimHex;
        ctx.fillRect(x, y, Math.min(matW, w - 22 - x), 2);
        ctx.fillRect(x, y, 2, Math.min(matH, h - 24 - y));
      }
    }
  } else if (floorId === 'mosaic_blue') {
    const tile = 16;
    for (let y = 144; y < h - 24; y += tile) {
      for (let x = 22; x < w - 22; x += tile) {
        const idx = Math.floor(x / tile) + Math.floor(y / tile);
        ctx.fillStyle =
          idx % 3 === 0
            ? floorTheme.secondaryHex
            : idx % 5 === 0
              ? floorTheme.trimHex
              : floorTheme.primaryHex;
        ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
      }
    }
  } else {
    const tile = 36;
    for (let y = 144; y < h - 24; y += tile) {
      ctx.fillStyle = floorTheme.trimHex;
      ctx.fillRect(22, y, w - 44, 1);
      for (let x = 22; x < w - 22; x += tile) {
        if (((x + y) / tile) % 2 === 0) {
          ctx.fillStyle = floorTheme.secondaryHex;
          ctx.fillRect(x + 1, y + 1, Math.min(tile - 2, w - 22 - x), Math.min(tile - 2, h - 24 - y));
        }
        ctx.fillStyle = floorTheme.trimHex;
        ctx.fillRect(x, y, 1, tile);
      }
    }
  }

  // Subtle ambient wall shadow
  ctx.fillStyle = 'rgba(0,0,0,0.09)';
  ctx.fillRect(22, 144, w - 44, 6);

  // Subtle ceramic kitchen prep-zone mat inside the L-bend
  drawOutlineRect(ctx, 152, 200, 304, 198, 'rgba(255,255,255,0.20)', 'rgba(15,23,42,0.16)');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(160, 208, 288, 182);

  // Soft warm dining-zone area rug framing the 4 spacious fixed tables
  drawOutlineRect(ctx, 560, 174, 536, 396, 'rgba(255,251,235,0.26)', 'rgba(120,53,15,0.18)');
  ctx.fillStyle = 'rgba(254,243,199,0.16)';
  ctx.fillRect(570, 184, 516, 376);

  // Warm ambient light pools beneath north pendants
  ctx.fillStyle = 'rgba(254,240,138,0.10)';
  ctx.fillRect(592, 146, 80, 40);
  ctx.fillRect(832, 146, 80, 40);
  ctx.fillRect(1084, 146, 80, 40);

  // Entrance Glass Double Door & Welcome Mat at Bottom Left-Center
  const door = RESTAURANT_EXIT_DOOR;
  drawOutlineRect(ctx, door.cx - 48, h - 46, 96, 26, '#334155', '#0F172A');
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(door.cx - 44, h - 42, 88, 18);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(door.cx - 38, h - 38, 76, 10);
  // Glass doorway frame
  drawOutlineRect(ctx, door.cx - 50, h - 24, 100, 24, '#1E293B', '#0F172A');
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(door.cx - 44, h - 20, 40, 16);
  ctx.fillRect(door.cx + 4, h - 20, 40, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(door.cx - 38, h - 17, 10, 4);
  ctx.fillRect(door.cx + 10, h - 17, 10, 4);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(door.cx - 10, h - 15, 3, 7);
  ctx.fillRect(door.cx + 7, h - 15, 3, 7);

  return c;
}

/**
 * Exquisite Pixel HD Modern L-Shaped Kitchen (`436x374`):
 * Tiled subway backsplash, windowed cabinet, brushed steel hood, spice shelves,
 * glass beverage fridge, simmering stockpot, double sink, espresso & dessert wing.
 */
function buildModernLKitchenProp(): RestaurantProp {
  const w = RESTAURANT_KITCHEN.topW;
  const h = RESTAURANT_KITCHEN.topH + RESTAURANT_KITCHEN.leftH - 2; // 374
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 0) Crisp Subway-Tile Backsplash behind Top Counter (y = 0..76)
  drawOutlineRect(ctx, 2, 0, w - 4, 76, '#F1F5F9', '#1E293B');
  ctx.fillStyle = '#CBD5E1';
  for (let ty = 8; ty < 74; ty += 8) {
    ctx.fillRect(3, ty, w - 6, 1);
    const shift = (ty / 8) % 2 === 0 ? 0 : 10;
    for (let tx = 4 + shift; tx < w - 6; tx += 20) {
      ctx.fillRect(tx, ty, 1, 8);
    }
  }

  // 1A) Upper Glass-Front Display Cabinet (x = 6..124, y = 2..48)
  drawPixelHighlightRect(ctx, 6, 2, 118, 46, '#334155', '#475569', '#1E293B', '#09090B');
  // Left glass cabinet door showing stacked bowls & mugs
  drawOutlineRect(ctx, 11, 6, 52, 38, '#BAE6FD', '#0F172A');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(13, 8, 48, 34);
  ctx.fillStyle = '#475569';
  ctx.fillRect(13, 24, 48, 2);
  // Bowls on top shelf
  drawOutlineRect(ctx, 16, 14, 14, 8, '#FFFFFF', '#475569');
  drawOutlineRect(ctx, 32, 14, 14, 8, '#FEF3C7', '#92400E');
  // Mugs on bottom shelf
  drawOutlineRect(ctx, 17, 29, 9, 10, '#FB7185', '#881337');
  drawOutlineRect(ctx, 30, 29, 9, 10, '#38BDF8', '#075985');
  drawOutlineRect(ctx, 43, 29, 9, 10, '#4ADE80', '#14532D');
  // Right wood-slat cabinet door
  drawPixelHighlightRect(ctx, 67, 6, 52, 38, '#78350F', '#92400E', '#451A03', '#0F172A');
  ctx.fillStyle = '#FCD34D';
  ctx.fillRect(72, 20, 3, 10);

  // 1B) Sleek Brushed-Steel Range Hood above Stove (x = 134..242)
  drawPixelHighlightRect(ctx, 168, 0, 40, 22, '#94A3B8', '#E2E8F0', '#64748B', '#0F172A');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(174, 2, 12, 18);
  drawPixelHighlightRect(ctx, 136, 20, 104, 26, '#64748B', '#CBD5E1', '#334155', '#0F172A');
  // Hood exhaust filter vents + warm LED task light
  ctx.fillStyle = '#334155';
  for (let vx = 144; vx < 232; vx += 8) {
    ctx.fillRect(vx, 34, 4, 8);
  }
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(142, 43, 92, 2);

  // 1C) Double Spice & Herb Shelf + Magnetic Knife/Utensil Rack (x = 248..348)
  drawPixelHighlightRect(ctx, 250, 14, 96, 6, '#92400E', '#D97706', '#451A03', '#18181B');
  // Spice jars & olive oil bottle
  const jarColors = ['#EF4444', '#F59E0B', '#22C55E', '#38BDF8', '#EC4899', '#A855F7'];
  jarColors.forEach((col, i) => {
    const jx = 254 + i * 13;
    drawOutlineRect(ctx, jx, 4, 10, 10, col, '#18181B');
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(jx + 1, 2, 8, 2);
  });
  drawOutlineRect(ctx, 333, 1, 9, 13, '#65A30D', '#18181B');
  // Magnetic knife & utensil rail below shelf
  drawOutlineRect(ctx, 252, 28, 92, 5, '#1E293B', '#09090B');
  // Hanging copper ladle, slotted turner, whisk, chef knife
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(260, 33, 2, 14);
  ctx.fillRect(258, 45, 6, 5); // ladle bowl
  ctx.fillRect(276, 33, 2, 12);
  ctx.fillRect(274, 44, 6, 6); // spatula
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(294, 33, 4, 10);
  ctx.fillRect(293, 43, 6, 4); // knife blade
  ctx.fillStyle = '#78350F';
  ctx.fillRect(294, 33, 4, 4); // knife handle
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(312, 33, 2, 12);
  ctx.fillRect(310, 44, 6, 5); // whisk
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(328, 34, 10, 10); // mini hanging herb

  // 1D) Tall Illuminated Glass Beverage & Pastry Display Chiller (x = 354..432, y = 2..74)
  drawPixelHighlightRect(ctx, 354, 2, 78, 72, '#0F172A', '#334155', '#09090B', '#09090B');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(359, 6, 68, 48);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(359, 6, 68, 10);
  // Cold drinks row
  const drinkColors = ['#F472B6', '#38BDF8', '#4ADE80', '#FACC15', '#FB7185', '#C084FC'];
  drinkColors.forEach((dc, i) => {
    drawOutlineRect(ctx, 363 + i * 10, 13, 8, 14, dc, '#1E293B');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(365 + i * 10, 15, 2, 8);
  });
  ctx.fillStyle = '#64748B';
  ctx.fillRect(359, 29, 68, 2);
  // Pastry & mousse row
  drawOutlineRect(ctx, 364, 35, 16, 13, '#FFFDF9', '#475569');
  ctx.fillStyle = '#F43F5E';
  ctx.fillRect(370, 33, 4, 3);
  drawOutlineRect(ctx, 385, 35, 16, 13, '#FDE68A', '#78350F');
  ctx.fillStyle = '#92400E';
  ctx.fillRect(387, 37, 12, 4);
  drawOutlineRect(ctx, 406, 35, 16, 13, '#86EFAC', '#14532D');
  ctx.fillStyle = '#16A34A';
  ctx.fillRect(408, 37, 12, 3);
  // Fridge compressor grille
  drawOutlineRect(ctx, 362, 57, 62, 11, '#1E293B', '#09090B');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(368, 61, 14, 3);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(408, 61, 10, 3);

  // 2) Top Horizontal Speckled Quartz Countertop (y = 66..106)
  drawPixelHighlightRect(ctx, 2, 66, w - 4, 40, '#FFFDF9', '#FFFFFF', '#E2E8F0', '#1E293B');
  // Subtle quartz marbling specks
  ctx.fillStyle = '#CBD5E1';
  for (let qx = 16; qx < w - 20; qx += 34) {
    ctx.fillRect(qx, 74, 4, 2);
    ctx.fillRect(qx + 14, 88, 3, 2);
  }
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(4, 101, w - 8, 4);

  // Front face of horizontal counter cabinets (y = 106..148)
  drawOutlineRect(ctx, 2, 106, w - 4, 42, '#334155', '#0F172A');
  for (let cx = 108; cx < w - 58; cx += 64) {
    drawPixelHighlightRect(ctx, cx, 111, 56, 32, '#475569', '#64748B', '#1E293B', '#0F172A');
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(cx + 18, 115, 20, 2);
  }

  // 2A) Double Stainless Steel Prep Sink + Gooseneck Faucet (x = 34..114, y = 69..99)
  drawOutlineRect(ctx, 34, 69, 80, 28, '#94A3B8', '#334155');
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(38, 73, 33, 20);
  ctx.fillRect(76, 73, 34, 20);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(42, 76, 12, 3);
  ctx.fillRect(80, 76, 14, 3);
  // Gooseneck faucet + soap dispenser
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(72, 57, 4, 16);
  ctx.fillRect(72, 57, 10, 3);
  drawOutlineRect(ctx, 24, 72, 7, 12, '#38BDF8', '#0F172A');

  // 2B) 4-Burner Stove + Simmering Copper Stockpot & Cast-Iron Skillet (x = 136..242)
  drawOutlineRect(ctx, 136, 68, 104, 32, '#1E293B', '#09090B');
  // Stove burner grates & dials
  ctx.fillStyle = '#475569';
  ctx.fillRect(142, 95, 92, 3);
  for (let kx = 148; kx < 232; kx += 20) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(kx, 96, 4, 3);
  }
  // Copper Stockpot with steaming soup
  drawOutlineRect(ctx, 144, 64, 36, 24, '#D97706', '#451A03');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(147, 66, 30, 6);
  ctx.fillStyle = '#F97316';
  ctx.fillRect(149, 71, 26, 7);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(154, 73, 6, 3);
  // Pot side handles + pixel steam wisps
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(140, 71, 4, 5);
  ctx.fillRect(180, 71, 4, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillRect(156, 56, 3, 6);
  ctx.fillRect(164, 53, 3, 8);
  // Cast-iron frying pan with sizzling egg & herbs
  drawOutlineRect(ctx, 194, 70, 32, 22, '#334155', '#09090B');
  ctx.fillStyle = '#64748B';
  ctx.fillRect(226, 78, 14, 4);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(202, 76, 14, 10);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(206, 78, 6, 6);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(201, 74, 3, 3);

  // 2C) Pass-Through Counter: Wooden Board, Food Cloche, Ticket Rail & Bell (x = 252..348)
  drawOutlineRect(ctx, 254, 70, 34, 24, '#D97706', '#78350F');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(257, 73, 28, 18);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(262, 77, 6, 6);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(272, 79, 8, 6);
  // Stainless Steel Cloche Dome
  drawOutlineRect(ctx, 296, 69, 28, 22, '#CBD5E1', '#1E293B');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(302, 72, 10, 5);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(308, 66, 4, 3);
  // Brass Service Bell
  drawOutlineRect(ctx, 330, 81, 10, 8, '#F59E0B', '#451A03');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(333, 79, 4, 2);

  // 3) Left Vertical L-Wing Counter (x = 2..112, y = 104..372)
  drawOutlineRect(ctx, 2, 104, 110, h - 106, '#334155', '#0F172A');
  drawPixelHighlightRect(ctx, 6, 104, 92, h - 114, '#FFFDF9', '#FFFFFF', '#E2E8F0', '#1E293B');
  ctx.fillStyle = '#475569';
  ctx.fillRect(98, 146, 12, h - 154);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(110, 146, 2, h - 150);

  // Station 1: Chilled Sashimi & Fresh Salad Ice Bar
  drawOutlineRect(ctx, 18, 134, 64, 46, '#E0F2FE', '#0369A1');
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(22, 138, 56, 38);
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(25, 143, 14, 10);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(43, 143, 14, 10);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(61, 143, 12, 10);
  ctx.fillStyle = '#F97316';
  ctx.fillRect(25, 158, 22, 12);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(52, 158, 20, 12);

  // Station 2: Warm Artisan Bakery & Croissant Tray
  drawOutlineRect(ctx, 18, 192, 64, 44, '#D97706', '#78350F');
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(22, 196, 56, 36);
  ctx.fillStyle = '#B45309';
  ctx.fillRect(26, 202, 18, 10);
  ctx.fillRect(50, 202, 18, 10);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(28, 217, 16, 10);
  ctx.fillRect(50, 217, 16, 10);

  // Station 3: Espresso Machine & Coffee Prep
  drawPixelHighlightRect(ctx, 16, 248, 66, 48, '#64748B', '#94A3B8', '#334155', '#0F172A');
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(22, 255, 34, 28);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(26, 258, 16, 14);
  // Espresso group head + cups
  drawOutlineRect(ctx, 60, 255, 16, 30, '#1E293B', '#09090B');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(64, 274, 8, 7);
  ctx.fillStyle = '#78350F';
  ctx.fillRect(65, 275, 6, 3);

  // Station 4: Matcha & Dessert Plating Counter
  drawOutlineRect(ctx, 18, 308, 64, 48, '#FCE7F3', '#BE185D');
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(24, 315, 18, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(46, 315, 18, 14);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(26, 335, 22, 14);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(52, 336, 20, 12);

  // Subtle floor drop-shadow beside L-counter
  ctx.fillStyle = 'rgba(15,23,42,0.18)';
  ctx.fillRect(114, 148, w - 118, 5);
  ctx.fillRect(112, 148, 6, h - 150);

  return {
    id: 'modern_l_kitchen',
    x: RESTAURANT_KITCHEN.topX,
    y: RESTAURANT_KITCHEN.topY,
    groundY: 192,
    canvas: c,
  };
}

/**
 * 2 lush upholstered dining chairs strictly BEHIND each table (no left/right chairs!).
 */
function buildRearChairsProp(table: RestaurantTableSpec): RestaurantProp {
  const c = createCanvas(table.w, 34);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  for (const cx of [36, 84]) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(cx - 14, 26, 28, 6);
    drawOutlineRect(ctx, cx - 12, 18, 4, 12, '#78350F', '#18181B');
    drawOutlineRect(ctx, cx + 8, 18, 4, 12, '#78350F', '#18181B');
    drawOutlineRect(ctx, cx - 15, 2, 30, 18, '#92400E', '#18181B');
    drawOutlineRect(ctx, cx - 12, 4, 24, 13, '#FDE68A', '#78350F');
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(cx - 9, 6, 18, 4);
    drawOutlineRect(ctx, cx - 14, 17, 28, 9, '#D97706', '#18181B');
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(cx - 11, 18, 22, 4);
  }

  return {
    id: `${table.id}_chairs`,
    x: table.x,
    y: table.chairTopY,
    groundY: table.chairGroundY,
    canvas: c,
  };
}

/**
 * Pixel HD Bistro Table (non-movable, sits in front of the 2 rear chairs).
 */
function buildModernTableProp(table: RestaurantTableSpec): RestaurantProp {
  const c = createCanvas(table.w, table.h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.fillRect(10, 58, table.w - 20, 11);

  drawOutlineRect(ctx, 20, 42, 10, 24, '#5C2C1D', '#18181B');
  drawOutlineRect(ctx, table.w - 30, 42, 10, 24, '#5C2C1D', '#18181B');
  ctx.fillStyle = '#78350F';
  ctx.fillRect(22, 44, 4, 19);
  ctx.fillRect(table.w - 28, 44, 4, 19);
  drawOutlineRect(ctx, 26, 52, table.w - 52, 5, '#451A03', '#18181B');

  drawOutlineRect(ctx, 6, 12, table.w - 12, 36, '#78350F', '#18181B');
  ctx.fillStyle = '#92400E';
  ctx.fillRect(8, 40, table.w - 16, 6);

  drawOutlineRect(ctx, 6, 8, table.w - 12, 32, '#FFFDF9', '#27272A');
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(8, 10, table.w - 16, 26);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(8, 36, table.w - 16, 3);

  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(8, 19, table.w - 16, 8);
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(8, 26, table.w - 16, 1);

  // Two placemats aligned with the 2 rear seats
  drawOutlineRect(ctx, 24, 14, 24, 18, '#FEF3C7', '#CBD5E1');
  drawOutlineRect(ctx, 72, 14, 24, 18, '#FEF3C7', '#CBD5E1');

  // Brass Bud Vase + Tiny Blossom
  drawOutlineRect(ctx, 55, 13, 10, 10, '#D97706', '#451A03');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(58, 11, 4, 3);
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(57, 8, 6, 3);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(59, 11, 2, 2);

  return {
    id: table.id,
    x: table.x,
    y: table.y,
    groundY: table.groundY,
    canvas: c,
  };
}

function buildPottedFiddlePlantProp(id: string, x: number, y: number): RestaurantProp {
  const c = createCanvas(48, 66);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(8, 56, 32, 8);
  drawOutlineRect(ctx, 12, 38, 24, 20, '#F8FAFC', '#334155');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(13, 52, 22, 5);
  ctx.fillStyle = '#92400E';
  ctx.fillRect(15, 58, 3, 5);
  ctx.fillRect(30, 58, 3, 5);
  drawOutlineRect(ctx, 8, 12, 15, 20, '#22C55E', '#14532D');
  drawOutlineRect(ctx, 22, 6, 17, 22, '#16A34A', '#14532D');
  drawOutlineRect(ctx, 15, 21, 18, 19, '#4ADE80', '#14532D');
  return { id, x, y, groundY: y + 62, canvas: c };
}

export function buildRestaurantWorld(
  wallId: RestaurantWallId,
  floorId: RestaurantFloorId
): BakedRestaurantWorld {
  const floorAndWalls = drawFloorAndWalls(wallId, floorId);
  const props: RestaurantProp[] = [
    buildModernLKitchenProp(),
    ...RESTAURANT_TABLES.flatMap((t) => [
      buildRearChairsProp(t),
      buildModernTableProp(t),
    ]),
    buildPottedFiddlePlantProp('plant_sw', 40, 632),
    buildPottedFiddlePlantProp('plant_se', 1192, 632),
  ];
  return { floorAndWalls, props };
}

// =========================================================================
// REAL IN-GAME CHARACTER RENDERING FOR RESTAURANT CUSTOMERS (FRAME CACHED)
// =========================================================================
const customerSpriteCache = new Map<string, HTMLCanvasElement>();

function getCustomerQuantizedFrame(
  action: CharacterAction,
  tick: number
): { frameIdx: number; sampleTick: number } {
  if (action === 'walk') {
    const idx = Math.floor(((tick % 640) / 640) * 6);
    return { frameIdx: idx, sampleTick: idx * 107 + 30 };
  }
  if (action === 'cheer') {
    const idx = Math.floor(tick / 220) % 2;
    return { frameIdx: idx, sampleTick: idx * 220 + 20 };
  }
  const idx = Math.floor(tick / 650) % 2;
  return { frameIdx: idx, sampleTick: idx * 650 + 20 };
}

export function drawRestaurantCustomerNpc(
  ctx: CanvasRenderingContext2D,
  npc: RestaurantCustomerRenderSpec,
  tick: number
) {
  const isSeated =
    npc.state === 'ordering' ||
    npc.state === 'waiting_food' ||
    npc.state === 'eating';

  const action: CharacterAction =
    npc.state === 'walking_in' || npc.state === 'leaving' ? 'walk' : 'sit';

  const view: ViewDirection = isSeated ? 'front' : npc.view;
  const { frameIdx, sampleTick } = getCustomerQuantizedFrame(action, tick);

  const cfgKey = `${npc.avatarConfig.skinTone}|${npc.avatarConfig.hairStyle}|${npc.avatarConfig.hairColor}|${npc.avatarConfig.eyeStyle}|${npc.avatarConfig.topId}|${npc.avatarConfig.bottomId}|${npc.avatarConfig.shoesId}`;
  const cacheKey = `${cfgKey}|${view}|${action}|${frameIdx}|${isSeated ? 1 : 0}`;

  let sprite = customerSpriteCache.get(cacheKey);
  if (!sprite) {
    sprite = document.createElement('canvas');
    renderBase2ToCanvas(sprite, { ...npc.avatarConfig, view }, 1, {
      action,
      tick: sampleTick,
      skipEffects: true,
      hideShadow: isSeated,
    });
    if (customerSpriteCache.size > 360) {
      customerSpriteCache.clear();
    }
    customerSpriteCache.set(cacheKey, sprite);
  }

  const eatingBob =
    npc.state === 'eating' ? Math.round(Math.sin(tick * 0.012) * 1.2) : 0;
  const drawX = Math.round(npc.x - BASE2_CENTER_X);
  const drawY = Math.round(npc.y - eatingBob - (98 + BASE2_TOP_PAD));
  ctx.drawImage(sprite, drawX, drawY);
}

export function drawServedDishOnTable(
  ctx: CanvasRenderingContext2D,
  dishId: DishId,
  px: number,
  py: number
) {
  const dishCanvas = getDishSpriteCanvas(dishId);
  const drawSize = 26;
  const x = Math.round(px - drawSize / 2);
  const y = Math.round(py - drawSize / 2);
  ctx.drawImage(dishCanvas, x, y, drawSize, drawSize);
}
