import {
  DishId,
  RESTAURANT_DECOR_BY_ID,
  RESTAURANT_FLOOR_THEMES,
  RESTAURANT_WALL_THEMES,
  RestaurantDecorItemId,
  RestaurantFloorId,
  RestaurantWallId,
} from '../data/restaurantCatalog';
import { getDishSpriteCanvas } from '../components/RestaurantFoodArt';
import { AvatarConfig, CharacterAction, ViewDirection } from '../types/avatar';
import { BASE2_CENTER_X, BASE2_TOP_PAD, renderBase2ToCanvas } from './base2Renderer';
import { getFurnitureSprite } from './furnitureRenderer';
import { isConstrainedPerfMode } from './performanceSettings';
import {
  RESTAURANT_EXIT_DOOR,
  RESTAURANT_H,
  RESTAURANT_KITCHEN,
  RESTAURANT_TABLES,
  RESTAURANT_TAKEAWAY_TABLE,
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

export interface RestaurantStaffRenderSpec {
  x: number;
  y: number;
  view: ViewDirection;
  mode: 'idle' | 'working_walk' | 'cooking' | 'delivering' | 'resting';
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

/**
 * Renders a crisp Pixel HD character grid scaled by `px` at (ox, oy).
 */
function drawPixelGrid(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  px: number,
  rows: string[],
  palette: Record<string, string>
) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + c * px, oy + r * px, px, px);
    }
  }
}

// =========================================================================
// PIXEL HD MOVABLE / STORABLE RESTAURANT WALL DECOR SPRITES
// =========================================================================
const decorSpriteCache = new Map<RestaurantDecorItemId, HTMLCanvasElement>();
const decorThumbCache = new Map<RestaurantDecorItemId, string>();

function buildBistroWindowCanvas(): HTMLCanvasElement {
  const meta = RESTAURANT_DECOR_BY_ID.bistro_window;
  const c = createCanvas(meta.widthPx, meta.heightPx);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const ww = meta.widthPx;
  const wh = meta.heightPx - 6;

  // Drop shadow under sill
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(4, wh + 1, ww - 8, 5);

  // Outer charcoal casing + warm walnut oak frame
  drawOutlineRect(ctx, 3, 0, ww - 6, wh, '#292524', '#18181B');
  drawPixelHighlightRect(ctx, 5, 2, ww - 10, wh - 4, '#92400E', '#D97706', '#451A03', '#1E1B18');

  const gx = 9;
  const gy = 6;
  const gw = ww - 18;
  const gh = wh - 12;

  // Sky gradient outside
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(gx, gy, gw, 16);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(gx, gy + 16, gw, 16);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(gx, gy + 32, gw, gh - 32);

  // Fluffy Pixel Clouds
  drawPixelGrid(
    ctx,
    gx + 8,
    gy + 6,
    2,
    ['..WWWW..', '.WWWWWW.', 'WWWWWWWW'],
    { W: '#FFFFFF' }
  );
  drawPixelGrid(
    ctx,
    gx + gw - 30,
    gy + 10,
    2,
    ['.WWWWWW.', 'WWWWWWWW'],
    { W: '#FFFFFF' }
  );

  // Cozy distant cottage roof & leafy garden trees outside
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(gx + 6, gy + gh - 24, 22, 24);
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(gx + 4, gy + gh - 28, 26, 5);
  ctx.fillStyle = '#15803D';
  ctx.fillRect(gx, gy + gh - 18, gw, 18);
  drawPixelGrid(
    ctx,
    gx + 34,
    gy + gh - 28,
    2,
    [
      '..LLLL..',
      '.LGGGGGL',
      'LGGHHGGL',
      'LGGGGGGD',
      '.DDDDDD.',
    ],
    { L: '#86EFAC', G: '#22C55E', H: '#4ADE80', D: '#166534' }
  );
  // Window flowers outside
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(gx + 14, gy + gh - 14, 3, 3);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(gx + 76, gy + gh - 12, 3, 3);

  // Warm linen drapes on left & right edges + scalloped cafe valance
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(gx, gy, 10, gh);
  ctx.fillRect(gx + gw - 10, gy, 10, gh);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(gx + 7, gy, 3, gh);
  ctx.fillRect(gx + gw - 10, gy, 3, gh);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(gx, gy, gw, 5);
  ctx.fillStyle = '#F59E0B';
  for (let vx = gx + 1; vx < gx + gw - 3; vx += 7) {
    ctx.fillRect(vx, gy + 5, 5, 3);
  }

  // Cross wooden mullions + crisp sunlight reflection streaks
  ctx.fillStyle = '#451A03';
  ctx.fillRect(gx + Math.floor(gw / 2) - 2, gy, 4, gh);
  ctx.fillRect(gx, gy + Math.floor(gh * 0.54), gw, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.fillRect(gx + 14, gy + 12, 5, 22);
  ctx.fillRect(gx + 21, gy + 16, 3, 15);
  ctx.fillRect(gx + Math.floor(gw / 2) + 8, gy + 12, 5, 20);

  // Beveled Wooden Sill + 2 Pixel HD Terracotta Herb Pots
  drawPixelHighlightRect(ctx, 0, wh - 4, ww, 8, '#B45309', '#F59E0B', '#78350F', '#1E1B18');
  // Herb pot 1 (mint basil)
  drawPixelGrid(
    ctx,
    18,
    wh - 16,
    2,
    [
      '..HHGG..',
      '.HGGGGD.',
      '.TTTTTT.',
      '..TTTT..',
      '..DDDD..',
    ],
    { H: '#86EFAC', G: '#22C55E', D: '#14532D', T: '#EA580C' }
  );
  // Herb pot 2 (flowering succulent)
  drawPixelGrid(
    ctx,
    ww - 36,
    wh - 16,
    2,
    [
      '..PPGG..',
      '.HGGGGD.',
      '.WWWWWW.',
      '..CCCC..',
      '..BBBB..',
    ],
    { P: '#FB7185', H: '#4ADE80', G: '#16A34A', D: '#14532D', W: '#FFFFFF', C: '#CBD5E1', B: '#475569' }
  );

  return c;
}

function buildMenuBoardCanvas(): HTMLCanvasElement {
  const meta = RESTAURANT_DECOR_BY_ID.menu_board;
  const c = createCanvas(meta.widthPx, meta.heightPx);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const w = meta.widthPx;
  const h = meta.heightPx;

  // Shadow + Walnut Frame + Brass Corner Brackets
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(3, h - 3, w - 6, 3);
  drawPixelHighlightRect(ctx, 0, 0, w, h - 2, '#78350F', '#B45309', '#451A03', '#18181B');
  // Brass corner studs
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(2, 2, 4, 4);
  ctx.fillRect(w - 6, 2, 4, 4);
  ctx.fillRect(2, h - 8, 4, 4);
  ctx.fillRect(w - 6, h - 8, 4, 4);

  // Dark slate chalkboard surface
  drawOutlineRect(ctx, 5, 5, w - 10, h - 12, '#1E293B', '#0F172A');

  // Top "MENU" Ribbon Banner
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(14, 9, w - 28, 7);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(22, 11, w - 44, 3);

  // Row 1: Pixel Burger Icon + Chalk Text + Price
  drawPixelGrid(
    ctx,
    10,
    20,
    2,
    ['.BBBB.', 'GGRRRR', '.BBBB.'],
    { B: '#F59E0B', G: '#4ADE80', R: '#EF4444' }
  );
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(26, 21, 30, 2);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(26, 25, 22, 2);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(64, 22, 12, 3);

  // Row 2: Pixel Steaming Soup Bowl Icon + Chalk Text + Price
  drawPixelGrid(
    ctx,
    10,
    34,
    2,
    ['.WWWW.', 'RRRRRR', '.BBBB.'],
    { W: '#BAE6FD', R: '#F97316', B: '#E2E8F0' }
  );
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(26, 35, 34, 2);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(26, 39, 26, 2);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(64, 36, 12, 3);

  // Row 3: Pixel Strawberry Cake Icon + Chalk Text + Price
  drawPixelGrid(
    ctx,
    10,
    48,
    2,
    ['.R..R.', 'WWWWWW', 'PPPPPP'],
    { R: '#F43F5E', W: '#FFFFFF', P: '#F472B6' }
  );
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(26, 49, 28, 2);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(26, 53, 20, 2);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(64, 50, 12, 3);

  // Chalk tray ledge at bottom
  drawOutlineRect(ctx, 14, h - 6, w - 28, 4, '#92400E', '#18181B');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(24, h - 7, 8, 2);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(36, h - 7, 6, 2);

  return c;
}

function buildWallShelfCanvas(): HTMLCanvasElement {
  const meta = RESTAURANT_DECOR_BY_ID.wall_shelf;
  const c = createCanvas(meta.widthPx, meta.heightPx);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const w = meta.widthPx;
  // Wrought-iron brackets under shelf
  drawOutlineRect(ctx, 10, 32, 6, 10, '#334155', '#0F172A');
  drawOutlineRect(ctx, w - 16, 32, 6, 10, '#334155', '#0F172A');
  // Thick layered oak shelf plank
  drawPixelHighlightRect(ctx, 2, 24, w - 4, 9, '#92400E', '#D97706', '#451A03', '#18181B');

  // 1) Cascading Trailing Ivy Plant in Terracotta Pot (x = 6)
  drawPixelGrid(
    ctx,
    6,
    4,
    2,
    [
      '..HHGG..',
      '.HGGGGD.',
      'GGTTTTGD',
      'H.TTTT.G',
      'G.DDDD.H',
      '.D....G.',
    ],
    { H: '#86EFAC', G: '#22C55E', D: '#14532D', T: '#EA580C' }
  );

  // 2) Stacked Ceramic Bistro Plates + Gold Rim Bowl (x = 28)
  drawPixelGrid(
    ctx,
    28,
    10,
    2,
    [
      '..GGGG..',
      '.BBBBBB.',
      'WWWWWWWW',
      '.CCCCCC.',
      'WWWWWWWW',
      '.CCCCCC.',
      'SSSSSSSS',
    ],
    { G: '#FDE047', B: '#38BDF8', W: '#FFFFFF', C: '#CBD5E1', S: '#94A3B8' }
  );

  // 3) Green Wine Bottle + Amber Olive Oil Cruet (x = 50)
  drawPixelGrid(
    ctx,
    50,
    2,
    2,
    [
      '.C....C.',
      '.N....O.',
      'GGG..AAA',
      'GLG..AYA',
      'GGG..AAA',
      'GWG..AYA',
      'GGG..AAA',
      'GGG..AAA',
      'GGG..AAA',
      'DDD..BBB',
    ],
    {
      C: '#D97706',
      N: '#166534',
      G: '#15803D',
      L: '#4ADE80',
      W: '#FEF3C7',
      D: '#14532D',
      O: '#B45309',
      A: '#F59E0B',
      Y: '#FDE047',
      B: '#78350F',
    }
  );

  // 4) Cobalt Ceramic Spice Canister (x = 74)
  drawPixelGrid(
    ctx,
    74,
    10,
    2,
    [
      '.WWWWW.',
      'BBBBBBB',
      'BHWWWHB',
      'BHWWWHB',
      'BBBBBBB',
      'DDDDDDD',
    ],
    { W: '#E0F2FE', B: '#0284C7', H: '#38BDF8', D: '#075985' }
  );

  return c;
}

function buildFramedArtCanvas(): HTMLCanvasElement {
  const meta = RESTAURANT_DECOR_BY_ID.framed_art;
  const c = createCanvas(meta.widthPx, meta.heightPx);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const w = meta.widthPx;
  const h = meta.heightPx;
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.fillRect(3, h - 2, w - 6, 2);

  // Walnut + Gold Bevel Frame
  drawPixelHighlightRect(ctx, 0, 0, w, h - 2, '#78350F', '#D97706', '#451A03', '#18181B');
  drawOutlineRect(ctx, 4, 4, w - 8, h - 10, '#FEF3C7', '#B45309');

  // Pixel HD Still-Life Canvas: Croissant, Red Apple & Wine Glass on Sky Backdrop
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(6, 6, w - 12, 12);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(6, 18, w - 12, h - 26);
  drawPixelGrid(
    ctx,
    12,
    10,
    2,
    [
      '...G......C....WWWW.',
      '.RRRRR...CCC...WRRW.',
      'RRHRRRR.CCYCC..WRRW.',
      'RRRRRRR..CCC....WW..',
      '.DDDDD..........SS..',
      '...............SSSS.',
    ],
    {
      G: '#22C55E',
      R: '#EF4444',
      H: '#FCA5A5',
      D: '#991B1B',
      C: '#D97706',
      Y: '#FBBF24',
      W: '#FFFFFF',
      S: '#94A3B8',
    }
  );

  return c;
}

function buildScaledHousePlantDecor(
  decorId: RestaurantDecorItemId,
  furnitureId: 'floor_leafy_tree_pot' | 'floor_snake_plant' | 'bonsai_linh_sam' | 'bonsai_maple'
): HTMLCanvasElement {
  const meta = RESTAURANT_DECOR_BY_ID[decorId];
  const src = getFurnitureSprite(furnitureId);
  const c = createCanvas(meta.widthPx, meta.heightPx);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, meta.widthPx, meta.heightPx);
  return c;
}

export function getRestaurantDecorSprite(
  itemId: RestaurantDecorItemId
): HTMLCanvasElement {
  const existing = decorSpriteCache.get(itemId);
  if (existing) return existing;

  let built: HTMLCanvasElement;
  switch (itemId) {
    case 'bistro_window':
      built = buildBistroWindowCanvas();
      break;
    case 'menu_board':
      built = buildMenuBoardCanvas();
      break;
    case 'wall_shelf':
      built = buildWallShelfCanvas();
      break;
    case 'framed_art':
      built = buildFramedArtCanvas();
      break;
    case 'plant_leafy_pot':
      built = buildScaledHousePlantDecor(itemId, 'floor_leafy_tree_pot');
      break;
    case 'plant_snake_pot':
      built = buildScaledHousePlantDecor(itemId, 'floor_snake_plant');
      break;
    case 'plant_linh_sam':
      built = buildScaledHousePlantDecor(itemId, 'bonsai_linh_sam');
      break;
    case 'plant_maple_pot':
      built = buildScaledHousePlantDecor(itemId, 'bonsai_maple');
      break;
  }
  decorSpriteCache.set(itemId, built);
  return built;
}

export function renderRestaurantDecorThumbDataUrl(
  itemId: RestaurantDecorItemId
): string {
  const existing = decorThumbCache.get(itemId);
  if (existing) return existing;
  const sprite = getRestaurantDecorSprite(itemId);
  const url = sprite.toDataURL();
  decorThumbCache.set(itemId, url);
  return url;
}

// =========================================================================
// CLEAN FLOOR & WALLS (NO FLOOR RECTANGULAR LIGHT BOXES / MATS)
// =========================================================================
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

  // Customizable Floor Area (y = 144..736) — Clean, crisp tiles/planks with ZERO translucent overlay boxes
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

  // Thin crisp baseboard shadow under north wall
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(22, 144, w - 44, 4);

  // Entrance Glass Double Door & Welcome Mat at Bottom Left-Center
  const door = RESTAURANT_EXIT_DOOR;
  drawOutlineRect(ctx, door.cx - 48, h - 46, 96, 26, '#334155', '#0F172A');
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(door.cx - 44, h - 42, 88, 18);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(door.cx - 38, h - 38, 76, 10);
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

// =========================================================================
// ULTRA-DETAILED PIXEL HD L-SHAPED KITCHEN (`436 x 374`)
// =========================================================================
function buildModernLKitchenProp(): RestaurantProp {
  const w = RESTAURANT_KITCHEN.topW;
  const h = RESTAURANT_KITCHEN.topH + RESTAURANT_KITCHEN.leftH - 2; // 374
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 0) Glazed Subway Tile Backsplash (y = 0..76)
  drawOutlineRect(ctx, 2, 0, w - 4, 76, '#F8FAFC', '#1E293B');
  ctx.fillStyle = '#CBD5E1';
  for (let ty = 8; ty < 74; ty += 8) {
    ctx.fillRect(3, ty, w - 6, 1);
    const shift = (ty / 8) % 2 === 0 ? 0 : 10;
    for (let tx = 4 + shift; tx < w - 6; tx += 20) {
      ctx.fillRect(tx, ty, 1, 8);
    }
  }

  // 1A) Glass-Front Wall Cabinet showing porcelain bowls & mugs (x = 6..126, y = 2..48)
  drawPixelHighlightRect(ctx, 6, 2, 120, 46, '#334155', '#64748B', '#1E293B', '#09090B');
  drawOutlineRect(ctx, 11, 6, 54, 38, '#E0F2FE', '#0F172A');
  ctx.fillStyle = '#475569';
  ctx.fillRect(12, 23, 52, 2);
  // Top shelf: stacked bowls
  drawPixelGrid(
    ctx,
    15,
    10,
    2,
    [
      'WWWWWW..BBBBBB..CCCCCC',
      '.WWWW....BBBB....CCCC.',
      '.DDDD....DDDD....DDDD.',
    ],
    { W: '#FFFFFF', B: '#38BDF8', C: '#FEF3C7', D: '#64748B' }
  );
  // Bottom shelf: coffee mugs with handles
  drawPixelGrid(
    ctx,
    16,
    28,
    2,
    [
      'RRR..BBB..GGG..YYY',
      'RWRR.BWB..GWG..YWY',
      'RRR..BBB..GGG..YYY',
    ],
    { R: '#FB7185', W: '#FFFFFF', B: '#0EA5E9', G: '#22C55E', Y: '#F59E0B' }
  );
  // Glass reflections on cabinet
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(15, 8, 4, 32);
  ctx.fillRect(21, 8, 2, 22);
  // Wood slat door on right
  drawPixelHighlightRect(ctx, 69, 6, 52, 38, '#92400E', '#D97706', '#451A03', '#0F172A');
  ctx.fillStyle = '#FCD34D';
  ctx.fillRect(74, 20, 3, 10);

  // 1B) Brushed-Steel Range Hood above Stove (x = 136..244)
  drawPixelHighlightRect(ctx, 170, 0, 40, 22, '#94A3B8', '#E2E8F0', '#475569', '#0F172A');
  drawPixelHighlightRect(ctx, 138, 20, 104, 26, '#64748B', '#E2E8F0', '#334155', '#0F172A');
  ctx.fillStyle = '#1E293B';
  for (let vx = 146; vx < 234; vx += 7) {
    ctx.fillRect(vx, 34, 4, 8);
  }
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(144, 43, 92, 2);

  // 1C) Spice Rack + Magnetic Utensil Rail (x = 248..348)
  drawPixelHighlightRect(ctx, 250, 16, 96, 5, '#92400E', '#D97706', '#451A03', '#18181B');
  // Corked spice jars & olive oil
  drawPixelGrid(
    ctx,
    254,
    2,
    2,
    [
      '.C..C..C..C..C...C.',
      '.R..Y..G..B..P..GGG',
      'RRRYYYGGGBBBPPP.GLG',
      'RRRYYYGGGBBBPPP.GGG',
      'DRRDYYDGGDBBDPP.DDD',
    ],
    {
      C: '#D97706',
      R: '#EF4444',
      Y: '#FACC15',
      G: '#22C55E',
      B: '#38BDF8',
      P: '#EC4899',
      L: '#86EFAC',
      D: '#1E293B',
    }
  );
  // Magnetic knife & utensil rail
  drawOutlineRect(ctx, 252, 27, 92, 4, '#1E293B', '#09090B');
  // Ladle, slotted turner, chef knife, whisk, mini copper pan
  drawPixelGrid(
    ctx,
    256,
    31,
    2,
    [
      '.S....S....H....S...H.',
      '.S....S....H....S...H.',
      '.S....S....W....S..CCC',
      '.S....S....W...SSS.CYC',
      'SSS..SSS...W...S.S.CCC',
      '.S...S.S...S...SSS..C.',
    ],
    { S: '#CBD5E1', H: '#78350F', W: '#E2E8F0', C: '#D97706', Y: '#FBBF24' }
  );

  // 1D) Illuminated Glass Beverage & Pastry Fridge (x = 354..432, y = 2..74)
  drawPixelHighlightRect(ctx, 354, 2, 78, 72, '#0F172A', '#334155', '#09090B', '#09090B');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(359, 6, 68, 48);
  // Drinks shelf
  drawPixelGrid(
    ctx,
    363,
    10,
    2,
    [
      '.C..C..C..C..C..C.',
      'RRRBBBGGGYYYPPMMM.',
      'RWRBWBGGGYYYPPMMM.',
      'RRRBBBGGGYYYPPMMM.',
    ],
    {
      C: '#FFFFFF',
      R: '#EF4444',
      W: '#F8FAFC',
      B: '#0EA5E9',
      G: '#22C55E',
      Y: '#FACC15',
      P: '#F472B6',
      M: '#A855F7',
    }
  );
  ctx.fillStyle = '#64748B';
  ctx.fillRect(359, 28, 68, 2);
  // Cake slices shelf
  drawPixelGrid(
    ctx,
    364,
    34,
    2,
    [
      '.R.R...BBBB...GGG.',
      'WWWW..YYYYYY..GGGG',
      'PPPP..BBBBBB..WWWW',
      'SSSS..SSSSSS..SSSS',
    ],
    {
      R: '#F43F5E',
      W: '#FFFFFF',
      P: '#F472B6',
      B: '#78350F',
      Y: '#FDE68A',
      G: '#22C55E',
      S: '#94A3B8',
    }
  );
  drawOutlineRect(ctx, 362, 57, 62, 11, '#1E293B', '#09090B');
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(368, 61, 14, 3);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(408, 61, 10, 3);

  // 2) Quartz Countertop (y = 66..108)
  drawPixelHighlightRect(ctx, 2, 66, w - 4, 42, '#FFFDF9', '#FFFFFF', '#E2E8F0', '#1E293B');
  ctx.fillStyle = '#CBD5E1';
  for (let qx = 16; qx < w - 20; qx += 34) {
    ctx.fillRect(qx, 74, 4, 2);
    ctx.fillRect(qx + 14, 92, 3, 2);
  }
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(4, 103, w - 8, 4);

  // Front cabinet doors of top counter (y = 108..148)
  drawOutlineRect(ctx, 2, 108, w - 4, 40, '#334155', '#0F172A');
  for (let cx = 108; cx < w - 58; cx += 64) {
    drawPixelHighlightRect(ctx, cx, 113, 56, 30, '#475569', '#64748B', '#1E293B', '#0F172A');
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(cx + 18, 117, 20, 2);
  }

  // 2A) Double Stainless Steel Prep Sink + Plate Drying Rack (x = 18..126)
  drawOutlineRect(ctx, 36, 69, 64, 28, '#94A3B8', '#1E293B');
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(40, 73, 26, 20);
  ctx.fillRect(70, 73, 26, 20);
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(43, 76, 12, 4);
  ctx.fillRect(73, 76, 12, 4);
  // Chrome gooseneck faucet + running water stream + soap bottle & yellow sponge
  drawPixelGrid(
    ctx,
    62,
    53,
    2,
    [
      '.SSSS.',
      '.S..S.',
      '.S..W.',
      '.S..W.',
      '.S..W.',
    ],
    { S: '#E2E8F0', W: '#38BDF8' }
  );
  drawOutlineRect(ctx, 24, 72, 8, 12, '#0EA5E9', '#0F172A');
  drawOutlineRect(ctx, 24, 86, 8, 6, '#FACC15', '#78350F');
  // Drying rack with white ceramic plates
  drawOutlineRect(ctx, 104, 71, 22, 22, '#92400E', '#451A03');
  for (let px = 107; px <= 120; px += 5) {
    drawOutlineRect(ctx, px, 72, 4, 16, '#FFFFFF', '#64748B');
  }

  // 2B) 4-Burner Stove with Copper Soup Pot (steam!) & Cast-Iron Skillet (egg!) (x = 138..244)
  drawOutlineRect(ctx, 138, 68, 104, 34, '#1E293B', '#09090B');
  // Front stove control knobs
  ctx.fillStyle = '#475569';
  ctx.fillRect(144, 96, 92, 4);
  for (let kx = 148; kx < 236; kx += 22) {
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(kx, 96, 4, 4);
  }
  // Left burner: Simmering Copper Soup Pot + Steam wisps + Glowing flame
  drawPixelGrid(
    ctx,
    144,
    54,
    2,
    [
      '...W....W....',
      '....W....W...',
      '...W....W....',
      '..BBBBBBBBBB.',
      '.SOOOOOOOOOOS',
      '.OYYYYGGYYYYO',
      '.OOOOOOOOOOOO',
      '.DDDDDDDDDDDD',
      '..FF.FF.FF.FF',
    ],
    {
      W: 'rgba(255,255,255,0.85)',
      B: '#451A03',
      S: '#CBD5E1',
      O: '#D97706',
      Y: '#FDE047',
      G: '#22C55E',
      D: '#92400E',
      F: '#F97316',
    }
  );
  // Right burner: Cast-Iron Frying Pan with Sunny-Side Egg + Crispy Bacon
  drawPixelGrid(
    ctx,
    194,
    68,
    2,
    [
      '..BBBBBBBB....',
      '.BWWWWWWWWB...',
      'BBWWYYYYRRBBBB',
      'BBWWWWWWWRRBB.',
      '.BWWWWWWWWB...',
      '..BBBBBBBB....',
      '...FF..FF.....',
    ],
    {
      B: '#334155',
      W: '#FFFFFF',
      Y: '#FACC15',
      R: '#EF4444',
      F: '#38BDF8',
    }
  );

  // 2C) Pass-Through Counter: Oak Cutting Board (tomato/lettuce/knife) + Mirror Cloche + Gold Bell (x = 250..348)
  // Cutting board with sliced tomato & chef knife
  drawPixelGrid(
    ctx,
    252,
    70,
    2,
    [
      'OOOOOOOOOOOOOO',
      'OLLLLRRRRSSSSO',
      'OLLLLRRRRSHHHO',
      'OLLLLRRRRSSSSO',
      'OOOOOOOOOOOOOO',
    ],
    { O: '#D97706', L: '#22C55E', R: '#EF4444', S: '#E2E8F0', H: '#1E293B' }
  );
  // Polished Silver Cloche Dome on white porcelain plate
  drawPixelGrid(
    ctx,
    292,
    64,
    2,
    [
      '.....YY.....',
      '...SSSSSS...',
      '..SWWSSSSS..',
      '.SWWWSSSSSS.',
      '.SSSSSSSSSS.',
      'WWWWWWWWWWWW',
      '.CCCCCCCCCC.',
    ],
    { Y: '#FBBF24', S: '#94A3B8', W: '#FFFFFF', C: '#CBD5E1' }
  );
  // Brass Service Bell
  drawPixelGrid(
    ctx,
    328,
    76,
    2,
    [
      '..SS..',
      '.YYYY.',
      'YYYYYY',
      'BBBBBB',
    ],
    { S: '#FEF08A', Y: '#F59E0B', B: '#451A03' }
  );

  // 3) Left Vertical L-Wing Counter (x = 2..112, y = 104..372)
  drawOutlineRect(ctx, 2, 104, 110, h - 106, '#334155', '#0F172A');
  drawPixelHighlightRect(ctx, 6, 104, 92, h - 114, '#FFFDF9', '#FFFFFF', '#E2E8F0', '#1E293B');
  ctx.fillStyle = '#475569';
  ctx.fillRect(98, 146, 12, h - 154);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(110, 146, 2, h - 150);

  // Station 1: Chilled Sashimi & Fresh Salad Ice Bar (y = 132..182)
  drawOutlineRect(ctx, 16, 132, 68, 48, '#0284C7', '#0F172A');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(20, 136, 60, 40);
  drawPixelGrid(
    ctx,
    22,
    140,
    2,
    [
      'RRRR.RRRR..GGGG.GGGG',
      'RWRR.RWRR..GLLG.GLLG',
      '....................',
      'OOOO.OOOO..RRRR.YYYY',
      'OWOO.OWOO..RWRR.YLLY',
    ],
    { R: '#FB7185', W: '#FFFFFF', G: '#22C55E', L: '#86EFAC', O: '#F97316', Y: '#FACC15' }
  );

  // Station 2: Warm Artisan Croissant & Baguette Bakery Tray (y = 190..236)
  drawPixelHighlightRect(ctx, 16, 190, 68, 44, '#92400E', '#D97706', '#451A03', '#18181B');
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(20, 194, 60, 36);
  drawPixelGrid(
    ctx,
    24,
    198,
    2,
    [
      '.CCCC..CCCC..BBBBBB.',
      'CYYYYCCYYYYC.BYYYYB.',
      '.CCCC..CCCC..BBBBBB.',
      '....................',
      '.DDDD..DDDD..GGGGGG.',
      'DWWWWDDWWWWD.GYYYYG.',
    ],
    { C: '#B45309', Y: '#FBBF24', B: '#92400E', D: '#D97706', W: '#FFFFFF', G: '#B45309' }
  );

  // Station 3: Stainless Espresso Machine + Steaming Latte Mugs (y = 246..296)
  drawPixelHighlightRect(ctx, 16, 246, 68, 48, '#475569', '#94A3B8', '#1E293B', '#09090B');
  drawPixelGrid(
    ctx,
    20,
    252,
    2,
    [
      'SSSSSSSSSSSS..GGGG',
      'SBBSSSSSSSSS..GYYG',
      'SSSSSSSSSSSS..GGGG',
      '..HH....HH........',
      '..CC....CC...WW..W',
      '.CBBW..CBBW..WBBBW',
      '.WWWW..WWWW..WWWW.',
    ],
    {
      S: '#CBD5E1',
      B: '#38BDF8',
      G: '#1E293B',
      Y: '#FACC15',
      H: '#0F172A',
      C: '#78350F',
      W: '#FFFFFF',
    }
  );

  // Station 4: Dessert Plating Counter (Strawberry Cake Stand + Matcha Tiramisu) (y = 306..358)
  drawOutlineRect(ctx, 16, 306, 68, 50, '#FCE7F3', '#BE185D');
  drawPixelGrid(
    ctx,
    22,
    312,
    2,
    [
      '..R..R.....GGGGGG.',
      '.WWWWWW....GLLLLG.',
      '.PPPPPP....GGGGGG.',
      '.WWWWWW....BBBBBB.',
      '..SSSS............',
      '.SSSSSS...........',
    ],
    { R: '#E11D48', W: '#FFFFFF', P: '#F472B6', S: '#94A3B8', G: '#16A34A', L: '#86EFAC', B: '#78350F' }
  );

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

  // Two placemats aligned centered at (36, 23) and (84, 23)
  drawOutlineRect(ctx, 23, 13, 26, 20, '#FEF3C7', '#CBD5E1');
  drawOutlineRect(ctx, 71, 13, 26, 20, '#FEF3C7', '#CBD5E1');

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

/**
 * Bottom-left Take-away Corner: 2 Cozy Wooden Chairs with Mint Cushions
 */
function buildTakeawayCornerChairsProp(table: RestaurantTableSpec): RestaurantProp {
  const c = createCanvas(table.w, 34);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  for (const cx of [34, 82]) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(cx - 14, 26, 28, 6);
    drawOutlineRect(ctx, cx - 12, 18, 4, 12, '#78350F', '#18181B');
    drawOutlineRect(ctx, cx + 8, 18, 4, 12, '#78350F', '#18181B');
    // Curved natural wood backrest
    drawOutlineRect(ctx, cx - 15, 2, 30, 17, '#92400E', '#18181B');
    drawOutlineRect(ctx, cx - 12, 4, 24, 12, '#B45309', '#78350F');
    ctx.fillStyle = '#D97706';
    ctx.fillRect(cx - 10, 5, 20, 3);
    // Mint green velvet cushion
    drawOutlineRect(ctx, cx - 13, 17, 26, 9, '#34D399', '#065F46');
    ctx.fillStyle = '#A7F3D0';
    ctx.fillRect(cx - 10, 18, 20, 3);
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
 * Bottom-left Take-away Corner Table featuring Teapot + Teacups & Flower Vase
 */
function buildTakeawayCornerTableProp(table: RestaurantTableSpec): RestaurantProp {
  const c = createCanvas(table.w, table.h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Floor shadow
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(10, 58, table.w - 20, 11);

  // Turned wooden legs & stretcher bar
  drawOutlineRect(ctx, 18, 42, 10, 24, '#5C2C1D', '#18181B');
  drawOutlineRect(ctx, table.w - 28, 42, 10, 24, '#5C2C1D', '#18181B');
  ctx.fillStyle = '#92400E';
  ctx.fillRect(20, 44, 4, 19);
  ctx.fillRect(table.w - 26, 44, 4, 19);
  drawOutlineRect(ctx, 24, 52, table.w - 48, 5, '#451A03', '#18181B');

  // Warm oak tabletop apron & beveled wood surface
  drawOutlineRect(ctx, 6, 12, table.w - 12, 36, '#78350F', '#18181B');
  ctx.fillStyle = '#92400E';
  ctx.fillRect(8, 40, table.w - 16, 6);

  drawOutlineRect(ctx, 6, 8, table.w - 12, 32, '#D97706', '#27272A');
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(8, 10, table.w - 16, 26);
  // Warm wood grain planks
  ctx.fillStyle = '#CA8A04';
  ctx.fillRect(8, 17, table.w - 16, 2);
  ctx.fillRect(8, 26, table.w - 16, 2);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(10, 11, table.w - 20, 2);
  ctx.fillStyle = '#B45309';
  ctx.fillRect(8, 36, table.w - 16, 3);

  // Woven linen tea runner down the center
  drawOutlineRect(ctx, 20, 13, 74, 20, '#FFFBEB', '#D97706');
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(22, 15, 70, 16);

  // 1) Lacquer Tea Tray + Ceramic Teapot & 2 Teacups (left side of table)
  drawOutlineRect(ctx, 23, 16, 36, 15, '#92400E', '#451A03');
  ctx.fillStyle = '#B45309';
  ctx.fillRect(24, 17, 34, 13);
  // Teapot (porcelain cream/sky with lid & spout) + 2 tiny teacups
  drawPixelGrid(
    ctx,
    25,
    10,
    2,
    [
      '....KK.....',
      '...WWWW....',
      '..WBBBBW...',
      '.WWBWWBWH..',
      '.WWWWWWWW..',
      '..WCCCCW...',
      '...WWWW..CC',
      '.........SS',
    ],
    {
      K: '#D97706',
      W: '#FFFFFF',
      B: '#38BDF8',
      H: '#94A3B8',
      C: '#E2E8F0',
      S: '#CBD5E1',
    }
  );
  // Second teacup
  drawPixelGrid(
    ctx,
    50,
    20,
    2,
    ['WW', 'CC', 'SS'],
    { W: '#FFFFFF', C: '#7DD3FC', S: '#94A3B8' }
  );

  // 2) Ceramic Flower Vase with Blooming Pink/Yellow Blossoms & Leaves (right side)
  drawPixelGrid(
    ctx,
    68,
    4,
    2,
    [
      '..PP..YY...',
      '.PRRPYYOY..',
      '..PP.G.PP..',
      '..G.GGG.G..',
      '...G.G.G...',
      '...BBBBB...',
      '..BWWWWWB..',
      '..BWCCWWB..',
      '..BBBBBBB..',
      '...DDDDD...',
    ],
    {
      P: '#F472B6',
      R: '#FB7185',
      Y: '#FACC15',
      O: '#F59E0B',
      G: '#22C55E',
      B: '#0284C7',
      W: '#F0F9FF',
      C: '#BAE6FD',
      D: '#075985',
    }
  );

  return {
    id: table.id,
    x: table.x,
    y: table.y,
    groundY: table.groundY,
    canvas: c,
  };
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
    buildTakeawayCornerChairsProp(RESTAURANT_TAKEAWAY_TABLE),
    buildTakeawayCornerTableProp(RESTAURANT_TAKEAWAY_TABLE),
  ];
  return { floorAndWalls, props };
}

export function releaseRestaurantWorld(world: BakedRestaurantWorld | null | undefined): void {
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

// =========================================================================
// REAL IN-GAME CHARACTER RENDERING FOR RESTAURANT CUSTOMERS (FRAME CACHED)
// =========================================================================
const customerSpriteCache = new Map<string, HTMLCanvasElement>();

export function clearRestaurantCustomerCache(): void {
  customerSpriteCache.forEach((c) => {
    c.width = 0;
    c.height = 0;
  });
  customerSpriteCache.clear();
}

function getCustomerQuantizedFrame(
  action: CharacterAction,
  tick: number
): { frameIdx: number; sampleTick: number } {
  if (action === 'walk' || action === 'serve_cloche') {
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

  const isEating = npc.state === 'eating';
  const action: CharacterAction =
    npc.state === 'walking_in' || npc.state === 'leaving' ? 'walk' : 'sit';

  const view: ViewDirection = isSeated ? 'front' : npc.view;
  const { frameIdx, sampleTick } = getCustomerQuantizedFrame(action, tick);

  const chewStep = isEating ? Math.floor(tick / 340) % 2 : 0;
  const effectiveCfg: AvatarConfig = isEating
    ? {
        ...npc.avatarConfig,
        view,
        eyeStyle: 'happy_wink',
        mouthStyle: chewStep === 0 ? 'open_happy' : 'gentle_smile',
        blush: true,
      }
    : { ...npc.avatarConfig, view };

  const cfgKey = `${effectiveCfg.skinTone}|${effectiveCfg.hairStyle}|${effectiveCfg.hairColor}|${effectiveCfg.eyeStyle}|${effectiveCfg.mouthStyle}|${effectiveCfg.blush ? 1 : 0}|${effectiveCfg.topId}|${effectiveCfg.bottomId}|${effectiveCfg.shoesId}`;
  const cacheKey = `${cfgKey}|${view}|${action}|${frameIdx}|${isSeated ? 1 : 0}`;

  let sprite = customerSpriteCache.get(cacheKey);
  if (!sprite) {
    sprite = document.createElement('canvas');
    renderBase2ToCanvas(sprite, effectiveCfg, 1, {
      action,
      tick: sampleTick,
      skipEffects: true,
      hideShadow: isSeated,
    });
    const maxCustCache = isConstrainedPerfMode() ? 140 : 420;
    if (customerSpriteCache.size > maxCustCache) {
      clearRestaurantCustomerCache();
    }
    customerSpriteCache.set(cacheKey, sprite);
  }

  const eatingBob = isEating
    ? Math.round(Math.abs(Math.sin(tick * 0.0085)) * 2.2)
    : 0;
  const drawX = Math.round(npc.x - BASE2_CENTER_X);
  const drawY = Math.round(npc.y - eatingBob - (98 + BASE2_TOP_PAD));
  ctx.drawImage(sprite, drawX, drawY);

  // Cute animated Pixel HD floating hearts & golden sparkles while happily eating
  if (isEating) {
    const phase = (tick % 1600) / 1600;
    const floatY = Math.round(phase * 14);
    const swayX = Math.round(Math.sin(tick * 0.006) * 3);
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, 1 - Math.abs(phase - 0.5) * 1.4);
    // Tiny pink pixel heart
    drawPixelGrid(
      ctx,
      Math.round(npc.x + 14 + swayX),
      Math.round(npc.y - 78 - floatY),
      2,
      ['.PP.PP.', 'PPPPPPP', '.PPPPP.', '..PPP..', '...P...'],
      { P: '#FB7185' }
    );
    // Tiny golden happy sparkle
    const sparkPhase = ((tick + 800) % 1600) / 1600;
    ctx.globalAlpha = Math.max(0.2, 1 - Math.abs(sparkPhase - 0.5) * 1.5);
    drawPixelGrid(
      ctx,
      Math.round(npc.x - 24 - swayX),
      Math.round(npc.y - 74 - Math.round(sparkPhase * 12)),
      2,
      ['.Y.', 'YYY', '.Y.'],
      { Y: '#FACC15' }
    );
    ctx.restore();
  }
}

export function drawServedDishOnTable(
  ctx: CanvasRenderingContext2D,
  dishId: DishId,
  px: number,
  py: number
) {
  const dishCanvas = getDishSpriteCanvas(dishId);
  const drawSize = 24;
  const x = Math.round(px - drawSize / 2);
  const y = Math.round(py - drawSize / 2);
  ctx.drawImage(dishCanvas, x, y, drawSize, drawSize);
}

/**
 * Draws a cute kraft take-away paper bag + cup carrier on the bottom-left table as items are fulfilled.
 */
export function drawTakeawayBundleOnTable(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  count: number
) {
  if (count <= 0) return;
  drawPixelGrid(
    ctx,
    Math.round(px - 10),
    Math.round(py - 12),
    2,
    [
      '...HHHH...',
      '..KLLLLK..',
      '.KKKKKKKK.',
      '.KKRRRRKK.',
      '.KKKKKKKK.',
      '.KDDDDDDK.',
      '..DDDDDD..',
    ],
    {
      H: '#78350F',
      K: '#D97706',
      L: '#FDE68A',
      R: '#EF4444',
      D: '#92400E',
    }
  );
  if (count >= 2) {
    drawPixelGrid(
      ctx,
      Math.round(px + 8),
      Math.round(py - 8),
      2,
      ['.SS.', 'WWWW', 'BBBB', '.BB.'],
      { S: '#EF4444', W: '#FFFFFF', B: '#38BDF8' }
    );
  }
}

const STAFF_AVATAR_CONFIG: AvatarConfig = {
  name: 'Nhân viên',
  view: 'front',
  skinTone: 'peach',
  headwearId: 'none',
  hairStyle: 'm_neat_part',
  hairColor: '#2D241E',
  eyeStyle: 'round_shine',
  eyeColor: '#1E1B18',
  mouthStyle: 'gentle_smile',
  blush: false,
  topId: 'shirt_white_black_btn',
  bottomId: 'sweatpants_black',
  setId: 'none',
  mascotId: 'none',
  shoesId: 'brown_loafers',
  handId: 'none',
  backId: 'none',
};

export function drawRestaurantStaffNpc(
  ctx: CanvasRenderingContext2D,
  staff: RestaurantStaffRenderSpec,
  tick: number
) {
  const isResting = staff.mode === 'resting';
  const action: CharacterAction =
    staff.mode === 'delivering'
      ? 'serve_cloche'
      : staff.mode === 'working_walk'
        ? 'walk'
        : 'idle';

  const view: ViewDirection = isResting ? 'front' : staff.view;
  const { frameIdx, sampleTick } = getCustomerQuantizedFrame(action, tick);
  const effectiveCfg: AvatarConfig = isResting
    ? { ...STAFF_AVATAR_CONFIG, view, eyeStyle: 'calm', mouthStyle: 'neutral' }
    : { ...STAFF_AVATAR_CONFIG, view };

  const cacheKey = `STAFF|${effectiveCfg.eyeStyle}|${view}|${action}|${frameIdx}`;
  let sprite = customerSpriteCache.get(cacheKey);
  if (!sprite) {
    sprite = document.createElement('canvas');
    renderBase2ToCanvas(sprite, effectiveCfg, 1, {
      action,
      tick: sampleTick,
      skipEffects: true,
      hideShadow: false,
    });
    const maxCustCache = isConstrainedPerfMode() ? 140 : 420;
    if (customerSpriteCache.size > maxCustCache) {
      clearRestaurantCustomerCache();
    }
    customerSpriteCache.set(cacheKey, sprite);
  }

  const drawX = Math.round(staff.x - BASE2_CENTER_X);
  const drawY = Math.round(staff.y - (98 + BASE2_TOP_PAD));
  ctx.drawImage(sprite, drawX, drawY);

  // Cute bistro apron accent on front view
  if (view === 'front') {
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(Math.round(staff.x - 6), Math.round(staff.y - 24), 12, 11);
    ctx.fillStyle = '#14B8A6';
    ctx.fillRect(Math.round(staff.x - 5), Math.round(staff.y - 23), 10, 2);
  }

  // Subtle status cue above head: Rest cup/Zzz when resting, tiny chef hat / cooking steam when preparing
  if (isResting) {
    const bob = Math.round(Math.sin(tick * 0.005) * 1.5);
    drawPixelGrid(
      ctx,
      Math.round(staff.x + 12),
      Math.round(staff.y - 72 + bob),
      2,
      ['.W..W.', '..WW..', 'CCCCCC', 'CWWWWC', '.CCCC.'],
      { W: '#E0F2FE', C: '#78350F' }
    );
  } else if (staff.mode === 'cooking') {
    const bob = Math.round(Math.sin(tick * 0.014) * 1.5);
    drawPixelGrid(
      ctx,
      Math.round(staff.x - 6),
      Math.round(staff.y - 82 + bob),
      2,
      ['.WWWW.', 'WWWWWW', '.CCCC.'],
      { W: '#FFFFFF', C: '#F59E0B' }
    );
  }
}
