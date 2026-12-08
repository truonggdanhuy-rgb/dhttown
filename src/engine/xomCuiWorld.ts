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

// Crisp procedural pixel-art Xóm Củi world (4334 x 1450)
export const BG_NATIVE_W = 2167;
export const BG_NATIVE_H = 725;
export const BG_SCALE = 2;

export const XOM_CUI_W = BG_NATIVE_W * BG_SCALE; // 4334
export const XOM_CUI_H = BG_NATIVE_H * BG_SCALE; // 1450
export const XOM_CUI_BASE_VIEW_H = 720;

// River shoreline & water level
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

// 5 village houses arranged logically across the back row (2 West + 3 East of Cổng Làng)
export const XOM_CUI_HOUSES: VillageHouseSpec[] = [
  {
    id: 'house_1',
    name: 'Nhà Đầu Xóm',
    x: 244,
    y: 250,
    w: 336,
    h: 196,
    groundY: 446,
    wallHex: '#F5EAD0',
    roofHex: '#C65A42',
    trimHex: '#7A482B',
    style: 'bac_3gian',
    antenna: 'yagi_right',
    yardRect: { x1: 266, y1: 442, x2: 556, y2: 472 },
    collisionRect: { x1: 244, y1: 250, x2: 580, y2: 448 },
  },
  {
    id: 'house_2',
    name: 'Nhà Vườn Hoa',
    x: 760,
    y: 252,
    w: 332,
    h: 194,
    groundY: 446,
    wallHex: '#F2E5C6',
    roofHex: '#B85C40',
    trimHex: '#784A2E',
    style: 'vuon_trellis',
    antenna: 'dish_left',
    yardRect: { x1: 782, y1: 442, x2: 1068, y2: 472 },
    collisionRect: { x1: 760, y1: 252, x2: 1092, y2: 448 },
  },
  {
    id: 'house_3',
    name: 'Nhà Giữa Làng',
    x: 2516,
    y: 248,
    w: 336,
    h: 198,
    groundY: 446,
    wallHex: '#F6ECD4',
    roofHex: '#C85E45',
    trimHex: '#7A482B',
    style: 'nam_hien',
    antenna: 'dish_right',
    yardRect: { x1: 2540, y1: 442, x2: 2828, y2: 472 },
    collisionRect: { x1: 2516, y1: 248, x2: 2852, y2: 448 },
  },
  {
    id: 'house_4',
    name: 'Nhà Ông Bảy',
    x: 3080,
    y: 252,
    w: 336,
    h: 194,
    groundY: 446,
    wallHex: '#EFE2BE',
    roofHex: '#B4523E',
    trimHex: '#6F4228',
    style: 'bac_3gian',
    antenna: 'yagi_left',
    yardRect: { x1: 3102, y1: 442, x2: 3392, y2: 472 },
    collisionRect: { x1: 3080, y1: 252, x2: 3416, y2: 448 },
  },
  {
    id: 'house_5',
    name: 'Quán Nước Cuối Xóm',
    x: 3726,
    y: 254,
    w: 310,
    h: 194,
    groundY: 448,
    wallHex: '#F5EAD0',
    roofHex: '#C45840',
    trimHex: '#7A482B',
    style: 'quan_nuoc',
    antenna: 'yagi_right',
    yardRect: { x1: 3748, y1: 444, x2: 4014, y2: 474 },
    collisionRect: { x1: 3726, y1: 254, x2: 4036, y2: 450 },
  },
];

// Walkable wooden boat dock ("Bến đò") aligned straight below Cổng Làng center (x = 2168)
export const PIER_WALK_RECT: WorldRect = {
  x1: 2116,
  y1: 1138,
  x2: 2224,
  y2: 1264,
};

// Cổng Làng arch, Cây Đa cổ thụ & Cái Miễu landmarks
export const CONG_LANG_POS = {
  cx: 2168,
  topY: 82,
  groundY: 444,
  archLeftX: 2080,
  archRightX: 2256,
};

export const CAY_DA_POS = {
  cx: 1472,
  topY: 88,
  trunkGroundY: 446,
};

export const MIEU_POS = {
  cx: 1776,
  topY: 266,
  groundY: 448,
};

// Rough "Tiệm chậu" stall on the far left edge of Xóm Củi along the village road shoulder
export const POT_SHOP_STALL = {
  x: 84,
  y: 530,
  w: 116,
  h: 98,
  groundY: 628,
  hitRect: { x1: 84, y1: 530, x2: 200, y2: 630 } as WorldRect,
  collisionRect: { x1: 88, y1: 568, x2: 196, y2: 624 } as WorldRect,
  interactSpot: { x: 144, y: 644 } as Point2D,
};

// Solid collision rectangles (character foot anchor cannot enter)
export const XOM_CUI_OBSTACLES: WorldRect[] = [
  // Left & Right outer world edge borders
  { x1: 0, y1: 0, x2: 76, y2: XOM_CUI_H },
  { x1: XOM_CUI_W - 76, y1: 0, x2: XOM_CUI_W, y2: XOM_CUI_H },

  // Northern horizon / 5 houses / rice fields (open ONLY at Cổng Làng arch: 2080..2256)
  { x1: 0, y1: 0, x2: 2080, y2: 448 },
  { x1: 2256, y1: 0, x2: XOM_CUI_W, y2: 448 },

  // Top stop inside Cổng Làng archway
  { x1: 2070, y1: 0, x2: 2266, y2: 338 },

  // Cổng Làng left & right brick pillars & stone pedestals
  { x1: 1966, y1: 380, x2: 2080, y2: 458 },
  { x1: 2256, y1: 380, x2: 2370, y2: 458 },

  // Giant Cây Đa trunk & stone bench base + Cái Miễu shrine
  { x1: 1372, y1: 392, x2: 1572, y2: 462 },
  { x1: 1698, y1: 392, x2: 1854, y2: 462 },

  // Tall Coconut, Areca & Banana trees flanking the 5 village houses
  { x1: 120, y1: 418, x2: 196, y2: 470 }, // Banana left of House 1
  { x1: 644, y1: 418, x2: 704, y2: 472 }, // Coconut between House 1 & 2
  { x1: 1142, y1: 418, x2: 1196, y2: 470 }, // Areca right of House 2
  { x1: 2434, y1: 418, x2: 2486, y2: 470 }, // Areca left of House 3
  { x1: 2914, y1: 418, x2: 2974, y2: 472 }, // Coconut between House 3 & 4
  { x1: 3476, y1: 418, x2: 3544, y2: 472 }, // Banana between House 4 & 5
  { x1: 3634, y1: 418, x2: 3692, y2: 472 }, // Coconut left of House 5
  { x1: 4086, y1: 418, x2: 4158, y2: 472 }, // Banana right of House 5

  // "Tiệm chậu" stall on far left edge
  { x1: 88, y1: 568, x2: 196, y2: 624 },

  // Cozy resting benches along riverside lane (wide spacing, leaves road & lawn clear)
  { x1: 1320, y1: 1054, x2: 1412, y2: 1084 },
  { x1: 2880, y1: 1054, x2: 2972, y2: 1084 },

  // Foreground corner clumps along far left/right meadow edges
  { x1: 0, y1: 830, x2: 142, y2: 1146 },
  { x1: 4180, y1: 830, x2: XOM_CUI_W, y2: 1146 },
];

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function isXomCuiWalkable(x: number, y: number): boolean {
  if (x < 80 || x > XOM_CUI_W - 80 || y < 340 || y > XOM_CUI_H - 40) {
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
  const cy = Math.max(342, Math.min(XOM_CUI_H - 44, ty));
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
  x: 2168,
  y: 556,
};
