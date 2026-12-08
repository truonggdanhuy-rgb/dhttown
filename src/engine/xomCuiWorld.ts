export interface Point2D {
  x: number;
  y: number;
}

export interface WorldRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

// Crisp 2x pixel-art world matching public/assets/aistudio/x_m_c_i_975b90d4.png (2167 x 725)
export const BG_NATIVE_W = 2167;
export const BG_NATIVE_H = 725;
export const BG_SCALE = 2;

export const XOM_CUI_W = BG_NATIVE_W * BG_SCALE; // 4334
export const XOM_CUI_H = BG_NATIVE_H * BG_SCALE; // 1450
export const XOM_CUI_BASE_VIEW_H = 720;

// River shoreline & water level in 2x world coordinates
export const RIVER_SHORE_Y = 1146;
export const RIVER_TOP_Y = 1168;

export type RoofAntennaType = 'yagi_left' | 'yagi_right' | 'dish_left' | 'dish_right';

export interface VillageHouseSpec {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  wallHex: string;
  roofHex: string;
  trimHex: string;
  style: 'bac_3gian' | 'nam_hien' | 'vuon_trellis' | 'quan_nuoc';
  antenna: RoofAntennaType;
  yardRect: WorldRect;
  collisionRect: WorldRect;
}

// Houses aligned to the 3 village homes in x_m_c_i_975b90d4.png (2x coordinates)
export const XOM_CUI_HOUSES: VillageHouseSpec[] = [
  {
    id: 'house_west',
    name: 'Nhà Đầu Xóm',
    x: 204,
    y: 256,
    w: 342,
    h: 196,
    groundY: 452,
    wallHex: '#F7EBC6',
    roofHex: '#C94D36',
    trimHex: '#7A482B',
    style: 'bac_3gian',
    antenna: 'yagi_right',
    yardRect: { x1: 230, y1: 446, x2: 520, y2: 492 },
    collisionRect: { x1: 200, y1: 250, x2: 550, y2: 452 },
  },
  {
    id: 'house_center',
    name: 'Nhà Giữa Làng',
    x: 1308 * 2,
    y: 94 * 2,
    w: 342,
    h: 212,
    groundY: 438,
    wallHex: '#F7EBC6',
    roofHex: '#CC513A',
    trimHex: '#7A482B',
    style: 'nam_hien',
    antenna: 'dish_right',
    yardRect: { x1: 2630, y1: 416, x2: 2946, y2: 470 },
    collisionRect: { x1: 2600, y1: 188, x2: 2970, y2: 438 },
  },
  {
    id: 'house_east',
    name: 'Nhà Cuối Xóm',
    x: 1996 * 2,
    y: 135 * 2,
    w: 284,
    h: 186,
    groundY: 454,
    wallHex: '#F7EBC6',
    roofHex: '#C64D36',
    trimHex: '#7A482B',
    style: 'quan_nuoc',
    antenna: 'yagi_left',
    yardRect: { x1: 3996, y1: 446, x2: 4254, y2: 492 },
    collisionRect: { x1: 3980, y1: 260, x2: 4280, y2: 454 },
  },
];

// Walkable wooden boat dock ("Bến đò") aligned below Cổng Làng center (x = 2168)
export const PIER_WALK_RECT: WorldRect = {
  x1: 2116,
  y1: 1138,
  x2: 2224,
  y2: 1264,
};

// Cổng Làng arch & Cây Đa coordinates in 2x space
export const CONG_LANG_POS = {
  cx: 2170,
  topY: 48,
  groundY: 432,
  archLeftX: 2078,
  archRightX: 2262,
};

export const CAY_DA_POS = {
  cx: 1476,
  topY: 10,
  trunkGroundY: 436,
};

// Rough "Tiệm chậu" stall positioned on the far left edge of Xóm Củi
export const POT_SHOP_STALL = {
  x: 86,
  y: 508,
  w: 116,
  h: 98,
  groundY: 606,
  hitRect: { x1: 86, y1: 508, x2: 202, y2: 608 } as WorldRect,
  collisionRect: { x1: 90, y1: 548, x2: 198, y2: 604 } as WorldRect,
  interactSpot: { x: 146, y: 622 } as Point2D,
};

// Solid collision rectangles (character foot anchor cannot enter)
export const XOM_CUI_OBSTACLES: WorldRect[] = [
  // Left & Right outer world edge borders
  { x1: 0, y1: 0, x2: 76, y2: XOM_CUI_H },
  { x1: XOM_CUI_W - 76, y1: 0, x2: XOM_CUI_W, y2: XOM_CUI_H },

  // Northern horizon / houses / rice fields / fences (open ONLY at Cổng Làng arch: 2080..2260)
  { x1: 0, y1: 0, x2: 2080, y2: 448 },
  { x1: 2260, y1: 0, x2: XOM_CUI_W, y2: 448 },

  // Top stop inside Cổng Làng archway (keeps character framed neatly inside the gate)
  { x1: 2070, y1: 0, x2: 2270, y2: 332 },

  // Cổng Làng left & right stone pedestals
  { x1: 1966, y1: 380, x2: 2080, y2: 458 },
  { x1: 2260, y1: 380, x2: 2376, y2: 458 },

  // Giant Cây Đa trunk & Miễu shrine protrusion just south of tree line
  { x1: 1360, y1: 390, x2: 1590, y2: 462 },
  { x1: 1632, y1: 395, x2: 1766, y2: 462 },

  // Tall decorative Coconut, Areca & Banana trees beside the 3 houses
  { x1: 122, y1: 416, x2: 188, y2: 472 }, // Banana & Areca left of House 1
  { x1: 552, y1: 416, x2: 616, y2: 474 }, // Tall Coconut right of House 1
  { x1: 2512, y1: 414, x2: 2576, y2: 470 }, // Tall Areca left of House 2
  { x1: 2972, y1: 416, x2: 3036, y2: 472 }, // Tall Coconut right of House 2
  { x1: 3892, y1: 418, x2: 3960, y2: 474 }, // Tall Coconut & Banana left of House 3

  // Rough "Tiệm chậu" stall on left edge
  { x1: 90, y1: 548, x2: 198, y2: 604 },

  // Foreground corner trees along bottom meadow edges (left & right of background image)
  { x1: 0, y1: 780, x2: 154, y2: 1146 },
  { x1: 4160, y1: 810, x2: XOM_CUI_W, y2: 1146 },
];

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function isXomCuiWalkable(x: number, y: number): boolean {
  if (x < 80 || x > XOM_CUI_W - 80 || y < 334 || y > XOM_CUI_H - 40) {
    return false;
  }

  // River along bottom edge (walkable on wooden boat dock only)
  if (y > RIVER_SHORE_Y) {
    return pointInRect(x, y, PIER_WALK_RECT);
  }

  for (const obs of XOM_CUI_OBSTACLES) {
    if (pointInRect(x, y, obs)) return false;
  }
  return true;
}

const GRID_STEP = 20;
const GRID_COLS = Math.ceil(XOM_CUI_W / GRID_STEP);
const GRID_ROWS = Math.ceil(XOM_CUI_H / GRID_STEP);

let cachedWalkGrid: Uint8Array | null = null;

function getWalkGrid(): Uint8Array {
  if (cachedWalkGrid) return cachedWalkGrid;
  const grid = new Uint8Array(GRID_COLS * GRID_ROWS);
  for (let r = 0; r < GRID_ROWS; r++) {
    const cy = r * GRID_STEP + GRID_STEP * 0.5;
    for (let c = 0; c < GRID_COLS; c++) {
      const cx = c * GRID_STEP + GRID_STEP * 0.5;
      grid[r * GRID_COLS + c] = isXomCuiWalkable(cx, cy) ? 1 : 0;
    }
  }
  cachedWalkGrid = grid;
  return grid;
}

export function clampWalkableTarget(tx: number, ty: number): Point2D {
  const cx = Math.max(84, Math.min(XOM_CUI_W - 84, tx));
  const cy = Math.max(336, Math.min(XOM_CUI_H - 44, ty));
  if (isXomCuiWalkable(cx, cy)) return { x: cx, y: cy };

  for (let rad = 10; rad <= 260; rad += 12) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const nx = cx + Math.cos(ang) * rad;
      const ny = cy + Math.sin(ang) * rad;
      if (isXomCuiWalkable(nx, ny)) {
        return { x: Math.round(nx), y: Math.round(ny) };
      }
    }
  }
  return { x: XOM_CUI_SPAWN.x, y: XOM_CUI_SPAWN.y };
}

function hasLineOfSight(a: Point2D, b: Point2D): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(1, Math.ceil(dist / 10));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isXomCuiWalkable(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) {
      return false;
    }
  }
  return true;
}

export function findXomCuiPath(
  sx: number,
  sy: number,
  rawTx: number,
  rawTy: number
): { target: Point2D; waypoints: Point2D[] } {
  const target = clampWalkableTarget(rawTx, rawTy);
  const start = { x: sx, y: sy };

  if (hasLineOfSight(start, target)) {
    return { target, waypoints: [target] };
  }

  const grid = getWalkGrid();
  const sc = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(sx / GRID_STEP)));
  const sr = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(sy / GRID_STEP)));
  const tc = Math.max(
    0,
    Math.min(GRID_COLS - 1, Math.floor(target.x / GRID_STEP))
  );
  const tr = Math.max(
    0,
    Math.min(GRID_ROWS - 1, Math.floor(target.y / GRID_STEP))
  );

  const total = GRID_COLS * GRID_ROWS;
  const gScore = new Float32Array(total).fill(1e9);
  const fScore = new Float32Array(total).fill(1e9);
  const parent = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  const startIdx = sr * GRID_COLS + sc;
  const goalIdx = tr * GRID_COLS + tc;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(tc - sc, tr - sr);

  const open: number[] = [startIdx];
  inOpen[startIdx] = 1;

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ];

  let found = false;
  let iterations = 0;
  while (open.length > 0 && iterations < 8000) {
    iterations++;
    let bestPos = 0;
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]] < fScore[open[bestPos]]) bestPos = i;
    }
    const curr = open[bestPos];
    open[bestPos] = open[open.length - 1];
    open.pop();
    inOpen[curr] = 0;

    if (curr === goalIdx) {
      found = true;
      break;
    }
    closed[curr] = 1;

    const cc = curr % GRID_COLS;
    const cr = Math.floor(curr / GRID_COLS);

    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
      const nIdx = nr * GRID_COLS + nc;
      if (closed[nIdx]) continue;
      if (nIdx !== goalIdx && grid[nIdx] === 0) continue;

      if (dc !== 0 && dr !== 0) {
        if (
          grid[cr * GRID_COLS + nc] === 0 ||
          grid[nr * GRID_COLS + cc] === 0
        ) {
          continue;
        }
      }

      const tentative = gScore[curr] + cost;
      if (tentative < gScore[nIdx]) {
        parent[nIdx] = curr;
        gScore[nIdx] = tentative;
        fScore[nIdx] = tentative + Math.hypot(tc - nc, tr - nr);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (!found) {
    return { target, waypoints: [target] };
  }

  const rawPoints: Point2D[] = [];
  let trace = goalIdx;
  while (trace !== -1 && trace !== startIdx) {
    const c = trace % GRID_COLS;
    const r = Math.floor(trace / GRID_COLS);
    rawPoints.push({
      x: c * GRID_STEP + GRID_STEP * 0.5,
      y: r * GRID_STEP + GRID_STEP * 0.5,
    });
    trace = parent[trace];
  }
  rawPoints.reverse();
  if (rawPoints.length > 0) {
    rawPoints[rawPoints.length - 1] = target;
  } else {
    rawPoints.push(target);
  }

  const smoothed: Point2D[] = [];
  let anchor = start;
  let i = 0;
  while (i < rawPoints.length) {
    let farthest = i;
    for (let j = rawPoints.length - 1; j > i; j--) {
      if (hasLineOfSight(anchor, rawPoints[j])) {
        farthest = j;
        break;
      }
    }
    smoothed.push(rawPoints[farthest]);
    anchor = rawPoints[farthest];
    i = farthest + 1;
  }

  return { target, waypoints: smoothed };
}

export const XOM_CUI_SPAWN: Point2D = {
  x: 2170,
  y: 540,
};
