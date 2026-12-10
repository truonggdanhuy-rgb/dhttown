import {
  DISH_BY_ID,
  DishId,
  RESTAURANT_FLOOR_THEMES,
  RESTAURANT_WALL_THEMES,
  RestaurantFloorId,
  RestaurantWallId,
} from '../data/restaurantCatalog';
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
  x: number;
  y: number;
  hairColor: string;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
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
  outline = '#27272A'
) {
  ctx.fillStyle = outline;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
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

  // Top ceiling molding trim
  drawOutlineRect(ctx, 14, 10, w - 28, 14, wallTheme.trimHex, '#18181B');

  // Upper Wall Base (y = 24..136)
  ctx.fillStyle = wallTheme.primaryHex;
  ctx.fillRect(22, 24, w - 44, 112);

  // Patterned wall texture by wallId
  if (wallId === 'white_subway') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let ry = 28; ry < 106; ry += 10) {
      ctx.fillRect(22, ry, w - 44, 1);
      const offset = (ry / 10) % 2 === 0 ? 0 : 12;
      for (let rx = 24 + offset; rx < w - 28; rx += 24) {
        ctx.fillRect(rx, ry, 1, 10);
      }
    }
  } else if (wallId === 'oak_slat') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let rx = 26; rx < w - 28; rx += 8) {
      ctx.fillRect(rx, 24, 3, 110);
    }
  } else if (wallId === 'marble_luxe') {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let rx = 40; rx < w - 40; rx += 76) {
      ctx.fillRect(rx, 28, 12, 1);
      ctx.fillRect(rx + 12, 29, 10, 1);
      ctx.fillRect(rx + 20, 30, 8, 1);
      ctx.fillRect(rx + 28, 31, 6, 68);
    }
  } else {
    ctx.fillStyle = wallTheme.secondaryHex;
    for (let rx = 24; rx < w - 28; rx += 32) {
      ctx.fillRect(rx, 24, 12, 86);
    }
  }

  // Lower Wainscoting Dado Rail (y = 102..136)
  drawOutlineRect(ctx, 22, 100, w - 44, 36, wallTheme.secondaryHex, '#27272A');
  ctx.fillStyle = wallTheme.trimHex;
  ctx.fillRect(22, 100, w - 44, 4);
  for (let px = 420; px < w - 46; px += 46) {
    drawOutlineRect(ctx, px, 109, 34, 21, wallTheme.primaryHex, wallTheme.trimHex);
  }

  // Modern Panoramic Bistro Windows on right half of north wall
  for (const wx of [444, 614, 782]) {
    drawOutlineRect(ctx, wx, 32, 86, 62, '#27272A', '#18181B');
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(wx + 3, 35, 80, 56);
    // Warm sunlight sky + soft green town tree foliage outside
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(wx + 3, 35, 80, 22);
    ctx.fillStyle = '#86EFAC';
    ctx.fillRect(wx + 8, 66, 30, 25);
    ctx.fillRect(wx + 50, 70, 28, 21);
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(wx + 16, 72, 20, 19);
    // Minimalist black steel window mullions + diagonal sunlight reflection
    ctx.fillStyle = '#334155';
    ctx.fillRect(wx + 42, 35, 2, 56);
    ctx.fillRect(wx + 3, 62, 80, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(wx + 10, 40, 8, 18);
    ctx.fillRect(wx + 54, 40, 8, 18);
  }

  // Digital Menu Board between windows ("QUÁN XÁ · ĐỦ MÓN")
  drawOutlineRect(ctx, 540, 36, 64, 52, '#1E293B', '#0F172A');
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(546, 42, 52, 3);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(548, 50, 24, 3);
  ctx.fillRect(548, 58, 32, 3);
  ctx.fillRect(548, 66, 20, 3);
  ctx.fillRect(548, 74, 28, 3);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(584, 50, 10, 3);
  ctx.fillRect(584, 58, 10, 3);
  ctx.fillRect(584, 66, 10, 3);
  ctx.fillRect(584, 74, 10, 3);

  // Wall-mounted Pendant Sconces casting warm light along right wall
  for (const lx of [520, 728]) {
    ctx.fillStyle = '#27272A';
    ctx.fillRect(lx, 12, 2, 18);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(lx - 4, 28, 10, 6);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(lx - 2, 34, 6, 3);
  }

  // Customizable Floor Area (y = 136..536)
  ctx.fillStyle = floorTheme.primaryHex;
  ctx.fillRect(22, 136, w - 44, h - 160);

  if (floorId === 'light_oak' || floorId === 'walnut_herringbone') {
    const plankH = 16;
    const plankW = 48;
    for (let y = 136; y < h - 24; y += plankH) {
      const rowIdx = Math.floor((y - 136) / plankH);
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
  } else if (floorId === 'bistro_checker') {
    const tile = 24;
    for (let y = 136; y < h - 24; y += tile) {
      for (let x = 22; x < w - 22; x += tile) {
        const checker =
          (Math.floor((x - 22) / tile) + Math.floor((y - 136) / tile)) % 2 === 1;
        if (checker) {
          ctx.fillStyle = floorTheme.secondaryHex;
          ctx.fillRect(x, y, Math.min(tile, w - 22 - x), Math.min(tile, h - 24 - y));
        }
      }
    }
  } else if (floorId === 'terrazzo_pastel') {
    const tile = 32;
    for (let y = 136; y < h - 24; y += tile) {
      ctx.fillStyle = floorTheme.secondaryHex;
      ctx.fillRect(22, y, w - 44, 1);
      for (let x = 22; x < w - 22; x += tile) {
        ctx.fillStyle = floorTheme.secondaryHex;
        ctx.fillRect(x, y, 1, tile);
        ctx.fillStyle = '#F472B6';
        ctx.fillRect(x + 7, y + 9, 3, 2);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(x + 19, y + 18, 3, 3);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(x + 12, y + 23, 2, 2);
      }
    }
  } else {
    // Marble / Slate clean tiles
    const tile = 36;
    for (let y = 136; y < h - 24; y += tile) {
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

  // Subtle ambient shadow under north wall
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  ctx.fillRect(22, 136, w - 44, 6);

  // Subtle floor runner mat in front of L-kitchen prep station
  drawOutlineRect(ctx, 134, 184, 240, 146, 'rgba(255,255,255,0.22)', 'rgba(15,23,42,0.18)');
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(140, 190, 228, 134);

  // Entrance Glass Double Door & Welcome Mat at Bottom Left-Center
  const door = RESTAURANT_EXIT_DOOR;
  drawOutlineRect(ctx, door.cx - 42, h - 42, 84, 24, '#334155', '#0F172A');
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(door.cx - 38, h - 38, 76, 16);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(door.cx - 34, h - 35, 68, 10);
  // Glass doorway frame
  drawOutlineRect(ctx, door.cx - 44, h - 22, 88, 22, '#1E293B', '#0F172A');
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(door.cx - 38, h - 18, 34, 14);
  ctx.fillRect(door.cx + 4, h - 18, 34, 14);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(door.cx - 8, h - 14, 3, 6);
  ctx.fillRect(door.cx + 5, h - 14, 3, 6);

  return c;
}

function buildModernLKitchenProp(): RestaurantProp {
  // Full L-shaped modern kitchen sprite covering x = 28..396 (368px), y = 46..360 (314px)
  const w = 368;
  const h = 314;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // 1) Upper Wall Modern Cabinetry & Stainless Range Hood (local y = 0..56)
  drawOutlineRect(ctx, 2, 0, 106, 44, '#334155', '#0F172A'); // Dark walnut upper cabinet L
  ctx.fillStyle = '#475569';
  ctx.fillRect(6, 4, 46, 36);
  ctx.fillRect(56, 4, 46, 36);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(46, 18, 2, 8);
  ctx.fillRect(60, 18, 2, 8);

  // Sleek Brushed-Steel Range Hood above Stove (x = 122..204)
  drawOutlineRect(ctx, 146, 0, 36, 20, '#94A3B8', '#1E293B');
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(150, 2, 12, 16);
  drawOutlineRect(ctx, 122, 18, 84, 24, '#64748B', '#1E293B');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(126, 20, 76, 8);
  ctx.fillStyle = '#FEF08A'; // warm under-hood LED task light
  ctx.fillRect(130, 39, 68, 2);

  // Hanging Ladle, Spatula & Spice Shelf (x = 216..292)
  drawOutlineRect(ctx, 216, 14, 74, 8, '#78350F', '#27272A');
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(222, 6, 8, 8);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(234, 6, 8, 8);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(246, 6, 8, 8);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(258, 6, 8, 8);
  ctx.fillStyle = '#EC4899';
  ctx.fillRect(270, 6, 8, 8);
  // Hanging utensils bar
  ctx.fillStyle = '#334155';
  ctx.fillRect(220, 30, 66, 2);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(228, 32, 2, 12);
  ctx.fillRect(242, 32, 2, 14);
  ctx.fillRect(256, 32, 2, 13);
  ctx.fillRect(270, 32, 2, 11);

  // Beverage Chiller & Pastry Display Cabinet on far right of top bar (x = 300..366)
  drawOutlineRect(ctx, 298, 2, 68, 66, '#0F172A', '#09090B');
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(302, 6, 60, 44);
  // Pastel bottles & coming-soon drink cups inside glass chiller
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(307, 14, 7, 12);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(317, 14, 7, 12);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(327, 14, 7, 12);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(337, 14, 7, 12);
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(347, 14, 7, 12);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(304, 28, 56, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(308, 34, 12, 12);
  ctx.fillRect(325, 34, 12, 12);
  ctx.fillRect(342, 34, 12, 12);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(310, 54, 44, 8);

  // 2) Top Horizontal Countertop Surface (y = 54..86) — White Quartz Marble
  drawOutlineRect(ctx, 2, 54, 364, 36, '#F8FAFC', '#1E293B');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(4, 84, 360, 4);

  // Front cabinet face of horizontal counter (y = 88..130)
  drawOutlineRect(ctx, 2, 88, 364, 44, '#475569', '#0F172A');
  for (let cx = 10; cx < 350; cx += 58) {
    drawOutlineRect(ctx, cx, 94, 50, 32, '#334155', '#1E293B');
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(cx + 18, 98, 14, 2);
  }

  // Stove + Simmering Stockpot & Hot Skillet on Top Counter (x = 122..206, y = 56..84)
  drawOutlineRect(ctx, 124, 56, 80, 26, '#1E293B', '#09090B');
  // Soup pot on left burner
  drawOutlineRect(ctx, 132, 52, 28, 20, '#CBD5E1', '#1E293B');
  ctx.fillStyle = '#F97316';
  ctx.fillRect(136, 56, 20, 6);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(129, 58, 3, 5);
  ctx.fillRect(160, 58, 3, 5);
  // Frying pan on right burner
  drawOutlineRect(ctx, 170, 58, 24, 16, '#334155', '#09090B');
  ctx.fillStyle = '#64748B';
  ctx.fillRect(194, 64, 12, 3);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(176, 63, 10, 6);

  // Double Stainless Prep Sink on Top-Left Counter (x = 34..102)
  drawOutlineRect(ctx, 36, 58, 62, 22, '#94A3B8', '#334155');
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(40, 62, 24, 14);
  ctx.fillRect(68, 62, 26, 14);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(65, 50, 4, 12);
  ctx.fillRect(65, 50, 8, 3);

  // Pass-through Service Counter & Chrome Bell on Top-Right Counter (x = 224..294)
  drawOutlineRect(ctx, 226, 58, 64, 22, '#FEF3C7', '#92400E');
  // Stacked ceramic plates + silver cloche ready at pass
  drawOutlineRect(ctx, 232, 60, 18, 14, '#FFFFFF', '#475569');
  drawOutlineRect(ctx, 256, 57, 18, 15, '#CBD5E1', '#1E293B');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(260, 60, 6, 4);
  // Brass service bell
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(280, 68, 6, 5);
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(282, 66, 2, 2);

  // 3) Left Vertical L-Wing Counter (x = 2..96, y = 88..312)
  drawOutlineRect(ctx, 2, 88, 94, 224, '#334155', '#0F172A');
  // Marble worktop running down the L-wing (x = 6..84, y = 88..304)
  drawOutlineRect(ctx, 6, 86, 78, 218, '#F8FAFC', '#1E293B');
  // Side cabinet bevel facing right (x = 84..96)
  ctx.fillStyle = '#475569';
  ctx.fillRect(84, 130, 10, 174);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(94, 130, 2, 180);

  // Built-in Appliances along L-Wing:
  // Stand Mixer + Cutting Board + Ingredient Trays (y = 110..215)
  drawOutlineRect(ctx, 18, 114, 48, 34, '#E0F2FE', '#0369A1'); // Prep tray
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(22, 120, 12, 8);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(38, 120, 12, 8);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(22, 132, 16, 10);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(42, 132, 16, 10);

  // Wooden Cutting Board & Chef Knife (y = 158..200)
  drawOutlineRect(ctx, 18, 158, 50, 34, '#D97706', '#78350F');
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(22, 162, 42, 26);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(30, 168, 22, 4);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(52, 169, 8, 3);

  // Microwave & Stand Mixer (y = 204..250)
  drawOutlineRect(ctx, 16, 204, 52, 34, '#94A3B8', '#1E293B');
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(20, 210, 30, 22);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(23, 213, 12, 12);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(54, 210, 10, 22);

  // Baking Tray & Stacked Bowls at southern end of L-wing (y = 248..294)
  drawOutlineRect(ctx, 18, 248, 48, 38, '#FCE7F3', '#BE185D');
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(24, 254, 16, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(44, 256, 16, 12);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(28, 270, 24, 10);

  // Subtle floor shadow along outer L edges
  ctx.fillStyle = 'rgba(15,23,42,0.18)';
  ctx.fillRect(102, 132, 264, 4);
  ctx.fillRect(96, 132, 5, 180);

  return {
    id: 'modern_l_kitchen',
    x: RESTAURANT_KITCHEN.topX,
    y: RESTAURANT_KITCHEN.topY,
    groundY: 180,
    canvas: c,
  };
}

function buildModernTableProp(table: RestaurantTableSpec): RestaurantProp {
  const c = createCanvas(table.w, table.h);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Back plush modern chair (customer seat) at top center
  drawOutlineRect(ctx, 26, 2, 32, 20, '#334155', '#0F172A');
  ctx.fillStyle = '#475569';
  ctx.fillRect(30, 5, 24, 10);
  drawOutlineRect(ctx, 28, 18, 28, 10, '#64748B', '#0F172A');

  // Left & right dining chairs
  drawOutlineRect(ctx, 2, 26, 14, 20, '#475569', '#0F172A');
  drawOutlineRect(ctx, table.w - 16, 26, 14, 20, '#475569', '#0F172A');

  // Table legs & floor shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(14, 58, table.w - 28, 10);
  drawOutlineRect(ctx, 22, 48, 8, 18, '#1E293B', '#09090B');
  drawOutlineRect(ctx, table.w - 30, 48, 8, 18, '#1E293B', '#09090B');

  // Modern Quartz/Oak Table Top
  drawOutlineRect(ctx, 12, 22, table.w - 24, 30, '#FFFDF9', '#334155');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(14, 47, table.w - 28, 4);
  // Subtle table runner & flower vase accent
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(16, 33, table.w - 32, 6);
  // Center mini table lamp / bud vase
  drawOutlineRect(ctx, 38, 25, 8, 9, '#F59E0B', '#78350F');
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(40, 27, 4, 3);

  return {
    id: table.id,
    x: table.x,
    y: table.y,
    groundY: table.groundY,
    canvas: c,
  };
}

function buildPottedFiddlePlantProp(id: string, x: number, y: number): RestaurantProp {
  const c = createCanvas(44, 62);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(8, 52, 28, 8);
  // Modern white ceramic planter on wood stand
  drawOutlineRect(ctx, 11, 36, 22, 18, '#F8FAFC', '#334155');
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(12, 48, 20, 5);
  ctx.fillStyle = '#92400E';
  ctx.fillRect(14, 54, 3, 5);
  ctx.fillRect(27, 54, 3, 5);
  // Lush green monstera / fiddle-leaf foliage
  drawOutlineRect(ctx, 8, 12, 14, 18, '#22C55E', '#14532D');
  drawOutlineRect(ctx, 20, 6, 16, 20, '#16A34A', '#14532D');
  drawOutlineRect(ctx, 14, 20, 16, 18, '#4ADE80', '#14532D');
  return { id, x, y, groundY: y + 58, canvas: c };
}

export function buildRestaurantWorld(
  wallId: RestaurantWallId,
  floorId: RestaurantFloorId
): BakedRestaurantWorld {
  const floorAndWalls = drawFloorAndWalls(wallId, floorId);
  const props: RestaurantProp[] = [
    buildModernLKitchenProp(),
    ...RESTAURANT_TABLES.map((t) => buildModernTableProp(t)),
    buildPottedFiddlePlantProp('plant_sw', 34, 448),
    buildPottedFiddlePlantProp('plant_se', 846, 448),
  ];
  return { floorAndWalls, props };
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
  const step = isSeated ? 0 : Math.round(Math.sin(tick * 0.015) * 2);
  const bob = isSeated ? (npc.state === 'eating' ? Math.round(Math.sin(tick * 0.014) * 1.2) : 0) : Math.abs(step);
  const cx = Math.round(npc.x);
  const y = Math.round(npc.y) - bob;

  // Shadow
  if (!isSeated) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(cx - 11, Math.round(npc.y) - 2, 22, 5);
  }

  // Legs (hidden behind dining table while seated)
  if (!isSeated) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(cx - 7, y - 13, 6, 13 + (step > 0 ? -1 : 0));
    ctx.fillRect(cx + 1, y - 13, 6, 13 + (step < 0 ? -1 : 0));
    ctx.fillStyle = npc.pantsColor;
    ctx.fillRect(cx - 6, y - 13, 4, 9);
    ctx.fillRect(cx + 2, y - 13, 4, 9);
  }

  // Torso
  drawOutlineRect(ctx, cx - 10, y - 30, 20, 18, npc.shirtColor, '#18181B');
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(cx - 8, y - 28, 16, 3);
  // Arms
  drawOutlineRect(ctx, cx - 13, y - 28 + (npc.state === 'eating' ? -3 : 0), 4, 11, npc.skinColor, '#18181B');
  drawOutlineRect(ctx, cx + 9, y - 28 + (npc.state === 'eating' ? -3 : 0), 4, 11, npc.skinColor, '#18181B');

  // Head + Hair
  drawOutlineRect(ctx, cx - 10, y - 48, 20, 19, npc.skinColor, '#18181B');
  ctx.fillStyle = npc.hairColor;
  ctx.fillRect(cx - 10, y - 50, 20, 7);
  ctx.fillRect(cx - 11, y - 46, 3, 9);
  ctx.fillRect(cx + 8, y - 46, 3, 9);
  // Eyes & rosy cheeks
  ctx.fillStyle = '#18181B';
  ctx.fillRect(cx - 5, y - 39, 3, 3);
  ctx.fillRect(cx + 2, y - 39, 3, 3);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - 5, y - 39, 1, 1);
  ctx.fillRect(cx + 2, y - 39, 1, 1);
  ctx.fillStyle = '#FB7185';
  ctx.fillRect(cx - 7, y - 35, 3, 2);
  ctx.fillRect(cx + 4, y - 35, 3, 2);
}

export function drawServedDishOnTable(
  ctx: CanvasRenderingContext2D,
  dishId: DishId,
  px: number,
  py: number
) {
  const dish = DISH_BY_ID[dishId];
  const x = Math.round(px);
  const y = Math.round(py);

  // Ceramic plate / bowl base
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 10, y - 5, 20, 10);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - 9, y - 4, 18, 8);

  // Dish primary & garnish
  ctx.fillStyle = dish?.platePrimaryHex ?? '#FDE68A';
  ctx.fillRect(x - 6, y - 3, 12, 6);
  ctx.fillStyle = dish?.plateSecondaryHex ?? '#F43F5E';
  ctx.fillRect(x - 3, y - 2, 6, 3);
  ctx.fillStyle = '#22C55E';
  ctx.fillRect(x + 2, y - 3, 2, 2);
}
