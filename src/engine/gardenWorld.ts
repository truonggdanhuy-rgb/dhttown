import { GARDEN_COLS, GARDEN_POT_COUNT } from '../data/potCatalog';
import { POT_WORLD_H, POT_WORLD_W } from './potSpriteLoader';
import { Point2D, WorldRect } from './xomCuiWorld';

// Upgraded Expanded Farm Map (wider to the right for Kitchen, Warehouse, Bus Shop & Duck Pond!)
export const GARDEN_W = 2460;
export const GARDEN_H = 1120;
export const GARDEN_BASE_VIEW_H = 720;

export const GARDEN_PLOT_START_X = 216;
export const GARDEN_PLOT_START_Y = 296;
export const GARDEN_PLOT_COL_GAP = 112;
export const GARDEN_PLOT_ROW_GAP = 136;

export const GARDEN_SPAWN: Point2D = {
  x: 940,
  y: 512,
};

export type FarmBuildingId = 'kitchen' | 'warehouse' | 'bus_shop';

export interface FarmBuildingSpec {
  id: FarmBuildingId;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  hitRect: WorldRect;
  collisionRect: WorldRect;
  interactSpot: Point2D;
}

export const FARM_BUILDINGS: Record<FarmBuildingId, FarmBuildingSpec> = {
  kitchen: {
    id: 'kitchen',
    name: 'Nhà Bếp',
    x: 984,
    y: 158,
    w: 304,
    h: 262,
    groundY: 420,
    hitRect: { x1: 988, y1: 162, x2: 1284, y2: 420 },
    collisionRect: { x1: 1002, y1: 256, x2: 1272, y2: 416 },
    interactSpot: { x: 1136, y: 454 },
  },
  warehouse: {
    id: 'warehouse',
    name: 'Nhà Kho',
    x: 1324,
    y: 158,
    w: 312,
    h: 262,
    groundY: 420,
    hitRect: { x1: 1328, y1: 162, x2: 1632, y2: 420 },
    collisionRect: { x1: 1342, y1: 256, x2: 1618, y2: 416 },
    interactSpot: { x: 1480, y: 454 },
  },
  bus_shop: {
    id: 'bus_shop',
    name: 'Xe Bus Quầy Hàng',
    x: 1736,
    y: 196,
    w: 386,
    h: 224,
    groundY: 420,
    hitRect: { x1: 1742, y1: 204, x2: 2118, y2: 420 },
    collisionRect: { x1: 1752, y1: 274, x2: 2106, y2: 416 },
    interactSpot: { x: 1928, y: 454 },
  },
};

// Large scenic farm Duck Pond ("Ao vịt") with space reserved for future duck slots
export const FARM_DUCK_POND: WorldRect = {
  x1: 1230,
  y1: 548,
  x2: 2230,
  y2: 996,
};

// Wooden feeding pier jutting onto the left edge of the pond (walkable!)
export const FARM_POND_PIER: WorldRect = {
  x1: 1188,
  y1: 724,
  x2: 1326,
  y2: 816,
};

// Pre-planned anchor points on the pond water ready for duck slots later
export const FARM_DUCK_SLOT_ANCHORS: Point2D[] = [
  { x: 1470, y: 690 },
  { x: 1640, y: 660 },
  { x: 1830, y: 675 },
  { x: 2020, y: 710 },
  { x: 1520, y: 840 },
  { x: 1710, y: 865 },
  { x: 1910, y: 850 },
  { x: 2060, y: 825 },
];

export interface GardenSlotGeometry {
  slotIndex: number;
  row: number;
  col: number;
  cx: number;
  baseY: number;
  spriteRect: WorldRect;
  plantZone: WorldRect;
  potBodyZone: WorldRect;
  footCollision: WorldRect;
}

export const GARDEN_SLOTS: GardenSlotGeometry[] = Array.from(
  { length: GARDEN_POT_COUNT },
  (_, slotIndex) => {
    const row = Math.floor(slotIndex / GARDEN_COLS);
    const col = slotIndex % GARDEN_COLS;
    const cx = GARDEN_PLOT_START_X + col * GARDEN_PLOT_COL_GAP;
    const baseY = GARDEN_PLOT_START_Y + row * GARDEN_PLOT_ROW_GAP;
    const halfW = POT_WORLD_W / 2;
    const topY = baseY - POT_WORLD_H;

    return {
      slotIndex,
      row,
      col,
      cx,
      baseY,
      spriteRect: {
        x1: cx - halfW,
        y1: topY,
        x2: cx + halfW,
        y2: baseY,
      },
      plantZone: {
        x1: cx - 34,
        y1: topY - 46,
        x2: cx + 34,
        y2: topY + 20,
      },
      potBodyZone: {
        x1: cx - 28,
        y1: topY + 21,
        x2: cx + 28,
        y2: baseY + 2,
      },
      footCollision: {
        x1: cx - 20,
        y1: baseY - 16,
        x2: cx + 20,
        y2: baseY + 2,
      },
    };
  }
);

export type GardenHitResult = {
  slotIndex: number;
  zone: 'pot' | 'plant';
};

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function hitTestGardenPot(wx: number, wy: number): GardenHitResult | null {
  for (const slot of GARDEN_SLOTS) {
    if (pointInRect(wx, wy, slot.potBodyZone)) {
      return { slotIndex: slot.slotIndex, zone: 'pot' };
    }
    if (pointInRect(wx, wy, slot.plantZone)) {
      return { slotIndex: slot.slotIndex, zone: 'plant' };
    }
  }
  return null;
}

export function hitTestFarmBuilding(wx: number, wy: number): FarmBuildingSpec | null {
  for (const b of Object.values(FARM_BUILDINGS)) {
    if (pointInRect(wx, wy, b.hitRect)) {
      return b;
    }
  }
  return null;
}

// Perimeter tree belt + buildings + organic pond collision
const GARDEN_STATIC_OBSTACLES: WorldRect[] = [
  // Outer tree border belt
  { x1: 0, y1: 0, x2: GARDEN_W, y2: 158 },
  { x1: 0, y1: GARDEN_H - 54, x2: GARDEN_W, y2: GARDEN_H },
  { x1: 0, y1: 0, x2: 74, y2: GARDEN_H },
  { x1: GARDEN_W - 84, y1: 0, x2: GARDEN_W, y2: GARDEN_H },

  // Farm buildings (Nhà bếp, Nhà kho, Xe Bus quầy hàng)
  FARM_BUILDINGS.kitchen.collisionRect,
  FARM_BUILDINGS.warehouse.collisionRect,
  FARM_BUILDINGS.bus_shop.collisionRect,

  // Cozy wooden garden bench near pond promenade
  { x1: 1030, y1: 936, x2: 1146, y2: 982 },
];

export function isInsideFarmPondWater(x: number, y: number): boolean {
  if (pointInRect(x, y, FARM_POND_PIER)) return false;
  const cx = (FARM_DUCK_POND.x1 + FARM_DUCK_POND.x2) / 2;
  const cy = (FARM_DUCK_POND.y1 + FARM_DUCK_POND.y2) / 2;
  const rx = (FARM_DUCK_POND.x2 - FARM_DUCK_POND.x1) * 0.47;
  const ry = (FARM_DUCK_POND.y2 - FARM_DUCK_POND.y1) * 0.44;
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  const ang = Math.atan2(dy, dx);
  const wobble = 1 + 0.05 * Math.sin(ang * 3 + 0.5) + 0.03 * Math.cos(ang * 5);
  return Math.hypot(dx, dy) / wobble <= 1.03;
}

export function isGardenWalkable(x: number, y: number): boolean {
  if (x < 78 || x > GARDEN_W - 88 || y < 162 || y > GARDEN_H - 58) {
    return false;
  }
  for (const obs of GARDEN_STATIC_OBSTACLES) {
    if (pointInRect(x, y, obs)) return false;
  }
  if (isInsideFarmPondWater(x, y)) return false;
  for (const slot of GARDEN_SLOTS) {
    if (pointInRect(x, y, slot.footCollision)) return false;
  }
  return true;
}

const GRID_STEP = 18;
const GRID_COLS = Math.ceil(GARDEN_W / GRID_STEP);
const GRID_ROWS = Math.ceil(GARDEN_H / GRID_STEP);
let cachedWalkGrid: Uint8Array | null = null;

function getWalkGrid(): Uint8Array {
  if (cachedWalkGrid) return cachedWalkGrid;
  const grid = new Uint8Array(GRID_COLS * GRID_ROWS);
  for (let r = 0; r < GRID_ROWS; r++) {
    const cy = r * GRID_STEP + GRID_STEP * 0.5;
    for (let c = 0; c < GRID_COLS; c++) {
      const cx = c * GRID_STEP + GRID_STEP * 0.5;
      grid[r * GRID_COLS + c] = isGardenWalkable(cx, cy) ? 1 : 0;
    }
  }
  cachedWalkGrid = grid;
  return grid;
}

export function clampGardenTarget(tx: number, ty: number): Point2D {
  const cx = Math.max(80, Math.min(GARDEN_W - 90, tx));
  const cy = Math.max(164, Math.min(GARDEN_H - 60, ty));
  if (isGardenWalkable(cx, cy)) return { x: cx, y: cy };

  for (let rad = 10; rad <= 260; rad += 12) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const nx = cx + Math.cos(ang) * rad;
      const ny = cy + Math.sin(ang) * rad;
      if (isGardenWalkable(nx, ny)) {
        return { x: Math.round(nx), y: Math.round(ny) };
      }
    }
  }
  return { x: GARDEN_SPAWN.x, y: GARDEN_SPAWN.y };
}

function hasLineOfSight(a: Point2D, b: Point2D): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(1, Math.ceil(dist / 9));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isGardenWalkable(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) {
      return false;
    }
  }
  return true;
}

export function findGardenPath(
  sx: number,
  sy: number,
  rawTx: number,
  rawTy: number
): { target: Point2D; waypoints: Point2D[] } {
  const target = clampGardenTarget(rawTx, rawTy);
  const start = { x: sx, y: sy };

  if (hasLineOfSight(start, target)) {
    return { target, waypoints: [target] };
  }

  const grid = getWalkGrid();
  const sc = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(sx / GRID_STEP)));
  const sr = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(sy / GRID_STEP)));
  const tc = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(target.x / GRID_STEP)));
  const tr = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(target.y / GRID_STEP)));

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
  while (open.length > 0 && iterations < 7000) {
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
        if (grid[cr * GRID_COLS + nc] === 0 || grid[nr * GRID_COLS + cc] === 0) {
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
