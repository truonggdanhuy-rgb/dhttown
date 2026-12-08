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

export const XOM_CUI_W = 2560;
export const XOM_CUI_H = 1360;
export const XOM_CUI_BASE_VIEW_H = 640;

// Deep continuous river stretching across the entire bottom edge
export const RIVER_TOP_Y = 1096;
export const RIVER_SHORE_Y = 1086;

export type RoofAntennaType = 'yagi_left' | 'yagi_right' | 'dish_left' | 'dish_right';

export interface VillageHouseSpec {
  id: string;
  name: string;
  x: number; // top-left of house sprite
  y: number;
  w: number;
  h: number;
  groundY: number; // front wall baseline for Y-sorting
  wallHex: string;
  roofHex: string;
  trimHex: string;
  style: 'bac_3gian' | 'nam_hien' | 'vuon_trellis' | 'quan_nuoc';
  antenna: RoofAntennaType;
  yardRect: WorldRect;
  collisionRect: WorldRect;
}

// 4 Vietnamese ground-level houses neatly arranged in a 2x2 cluster on the left side
export const XOM_CUI_HOUSES: VillageHouseSpec[] = [
  {
    id: 'house_nw',
    name: 'Nhà Ông Ba',
    x: 184,
    y: 288,
    w: 268,
    h: 196,
    groundY: 484,
    wallHex: '#FAF0D6',
    roofHex: '#C94D36',
    trimHex: '#8C5230',
    style: 'bac_3gian',
    antenna: 'yagi_right',
    yardRect: { x1: 158, y1: 480, x2: 504, y2: 598 },
    collisionRect: { x1: 198, y1: 394, x2: 438, y2: 482 },
  },
  {
    id: 'house_ne',
    name: 'Nhà Cô Tám',
    x: 610,
    y: 288,
    w: 268,
    h: 196,
    groundY: 484,
    wallHex: '#FCE69B',
    roofHex: '#D1553B',
    trimHex: '#7A4628',
    style: 'nam_hien',
    antenna: 'dish_right',
    yardRect: { x1: 576, y1: 480, x2: 924, y2: 598 },
    collisionRect: { x1: 624, y1: 394, x2: 864, y2: 482 },
  },
  {
    id: 'house_sw',
    name: 'Nhà Chú Tư',
    x: 184,
    y: 676,
    w: 268,
    h: 196,
    groundY: 872,
    wallHex: '#F6D6AF',
    roofHex: '#BF4B34',
    trimHex: '#804B2D',
    style: 'vuon_trellis',
    antenna: 'dish_left',
    yardRect: { x1: 158, y1: 868, x2: 504, y2: 986 },
    collisionRect: { x1: 198, y1: 782, x2: 438, y2: 870 },
  },
  {
    id: 'house_se',
    name: 'Quán Nước Bà Hai',
    x: 610,
    y: 676,
    w: 268,
    h: 196,
    groundY: 872,
    wallHex: '#F7EFE0',
    roofHex: '#C6513A',
    trimHex: '#78482B',
    style: 'quan_nuoc',
    antenna: 'yagi_left',
    yardRect: { x1: 576, y1: 868, x2: 924, y2: 986 },
    collisionRect: { x1: 624, y1: 782, x2: 864, y2: 870 },
  },
];

// Walkable wooden boat dock & stone river steps jutting into the bottom river
export const PIER_WALK_RECT: WorldRect = {
  x1: 1236,
  y1: 1070,
  x2: 1326,
  y2: 1188,
};

export const WEST_RIVER_STEPS_RECT: WorldRect = {
  x1: 516,
  y1: 1076,
  x2: 586,
  y2: 1126,
};

// Top-center landmarks: Giant Cay Da + Mieu + Cong Lang ("XÓM CỦI")
export const CONG_LANG_POS = {
  cx: 1280,
  topY: 40,
  groundY: 236,
  archLeftX: 1232,
  archRightX: 1328,
};

export const CAY_DA_POS = {
  cx: 1004,
  topY: 16,
  trunkGroundY: 266,
};

// Wooden electric utility poles spaced cleanly along main village lanes
export const WOOD_POLE_POSITIONS: Array<{ x: number; y: number; lampDir: 1 | -1 }> = [
  { x: 544, y: 656, lampDir: 1 },
  { x: 962, y: 656, lampDir: -1 },
  { x: 1368, y: 656, lampDir: 1 },
  { x: 1840, y: 656, lampDir: -1 },
  { x: 1368, y: 1020, lampDir: 1 },
];

// Solid collision rectangles (character foot anchor cannot enter)
export const XOM_CUI_OBSTACLES: WorldRect[] = [
  // Tall outer bamboo perimeter hedge borders (top, left, right)
  { x1: 0, y1: 0, x2: XOM_CUI_W, y2: 118 },
  { x1: 0, y1: 0, x2: 84, y2: XOM_CUI_H },
  { x1: XOM_CUI_W - 84, y1: 0, x2: XOM_CUI_W, y2: XOM_CUI_H },

  // Northern bamboo walls flanking Cay Da & Cong Lang (gap left behind gate for walking behind)
  { x1: 84, y1: 118, x2: 816, y2: 190 },
  { x1: 1446, y1: 118, x2: XOM_CUI_W - 84, y2: 190 },

  // Cong Lang left & right pillars (central arch 1232..1328 is open & walkable!)
  { x1: 1158, y1: 192, x2: 1228, y2: 242 },
  { x1: 1332, y1: 192, x2: 1402, y2: 242 },

  // Giant Cay Da trunk + Mieu + Tea bench
  { x1: 938, y1: 214, x2: 1064, y2: 274 },
  { x1: 1068, y1: 230, x2: 1134, y2: 276 }, // Small mieu shrine beside roots
  { x1: 874, y1: 246, x2: 932, y2: 274 }, // Bamboo tea bench under shade

  // 4 Vietnamese houses (west residential quarter)
  ...XOM_CUI_HOUSES.map((h) => h.collisionRect),

  // Distinct front-yard & side props for each of the 4 houses
  // House 1 (NW): Giant haystack + cargo bike + drying tray + banana clump
  { x1: 454, y1: 416, x2: 538, y2: 486 }, // Giant haystack
  { x1: 120, y1: 410, x2: 178, y2: 472 }, // Banana clump
  { x1: 174, y1: 520, x2: 238, y2: 556 }, // Xe dap tho (cargo bike)
  { x1: 392, y1: 518, x2: 446, y2: 554 }, // Nong nia phoi nong san

  // House 2 (NE): Bougainvillea arbor + areca palm + wooden pull-cart + courtyard tea table
  { x1: 882, y1: 412, x2: 944, y2: 478 }, // Bougainvillea arbor & areca
  { x1: 572, y1: 422, x2: 616, y2: 472 }, // Terracotta water jars
  { x1: 816, y1: 514, x2: 896, y2: 556 }, // Xe keo hang (wooden handcart)
  { x1: 604, y1: 514, x2: 664, y2: 552 }, // Outdoor wooden bench & tea

  // House 3 (SW): Giant haystack + papaya & banana + 3 clay jars + parked bicycle
  { x1: 454, y1: 804, x2: 538, y2: 874 }, // Giant haystack
  { x1: 120, y1: 794, x2: 180, y2: 862 }, // Papaya + banana
  { x1: 176, y1: 904, x2: 234, y2: 940 }, // Clay chum vai trio
  { x1: 404, y1: 904, x2: 468, y2: 942 }, // Xe dap & nong thoc

  // House 4 (SE): Tea stall tables + candy shelf + coconut palm + delivery cart
  { x1: 886, y1: 774, x2: 948, y2: 858 }, // Coconut palm
  { x1: 594, y1: 894, x2: 658, y2: 938 }, // Tea table 1
  { x1: 772, y1: 894, x2: 836, y2: 938 }, // Tea table 2
  { x1: 846, y1: 928, x2: 910, y2: 966 }, // Quan nuoc wooden pull-cart

  // Open East countryside highlights (cargo bike near road, giant haystack, pull-cart)
  { x1: 1740, y1: 466, x2: 1830, y2: 538 }, // Countryside giant haystack on east meadow
  { x1: 1920, y1: 632, x2: 2002, y2: 672 }, // Parked cargo pull-cart along east road
  { x1: 1626, y1: 966, x2: 1692, y2: 1002 }, // Cargo bike near riverside lane

  // Wooden electric poles (compact 22x14 base footprints)
  ...WOOD_POLE_POSITIONS.map((p) => ({
    x1: p.x - 11,
    y1: p.y - 10,
    x2: p.x + 11,
    y2: p.y + 6,
  })),
];

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function isXomCuiWalkable(x: number, y: number): boolean {
  if (x < 90 || x > XOM_CUI_W - 90 || y < 124 || y > XOM_CUI_H - 40) {
    return false;
  }

  // Wide river along bottom (walkable only on wooden dock and stone steps)
  if (y > RIVER_SHORE_Y) {
    if (pointInRect(x, y, PIER_WALK_RECT)) return true;
    if (pointInRect(x, y, WEST_RIVER_STEPS_RECT)) return true;
    return false;
  }

  for (const obs of XOM_CUI_OBSTACLES) {
    if (pointInRect(x, y, obs)) return false;
  }
  return true;
}

const GRID_STEP = 16;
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
  const cx = Math.max(92, Math.min(XOM_CUI_W - 92, tx));
  const cy = Math.max(126, Math.min(XOM_CUI_H - 44, ty));
  if (isXomCuiWalkable(cx, cy)) return { x: cx, y: cy };

  for (let rad = 8; rad <= 200; rad += 10) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const nx = cx + Math.cos(ang) * rad;
      const ny = cy + Math.sin(ang) * rad;
      if (isXomCuiWalkable(nx, ny)) {
        return { x: Math.round(nx), y: Math.round(ny) };
      }
    }
  }
  return { x: 1280, y: 360 };
}

function hasLineOfSight(a: Point2D, b: Point2D): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(1, Math.ceil(dist / 8));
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
  while (open.length > 0 && iterations < 7200) {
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
  x: 1280,
  y: 356,
};
