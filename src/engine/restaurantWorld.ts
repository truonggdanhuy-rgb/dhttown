import {
  PlacedRestaurantDecorItem,
  RESTAURANT_DECOR_BY_ID,
} from '../data/restaurantCatalog';
import { Point2D, WorldRect } from './xomCuiWorld';

// Spacious Quán Xá floor plan with generous room for decor & 4 fixed dining tables
export const RESTAURANT_W = 1280;
export const RESTAURANT_H = 760;
export const RESTAURANT_BASE_VIEW_H = 600;

export const RESTAURANT_SPAWN: Point2D = {
  x: 288,
  y: 642,
};

export const RESTAURANT_EXIT_DOOR = {
  cx: 288,
  y: 728,
  hitRect: { x1: 234, y1: 692, x2: 342, y2: 756 } as WorldRect,
  triggerRect: { x1: 246, y1: 714, x2: 330, y2: 744 } as WorldRect,
  interactSpot: { x: 288, y: 722 } as Point2D,
};

// Fixed Pixel HD L-Shaped Kitchen occupying the upper-left corner
// Hit detection strictly follows the two L-shaped legs (does not cover empty inner floor)
export const RESTAURANT_KITCHEN = {
  topX: 28,
  topY: 44,
  topW: 436,
  topH: 148,
  leftX: 28,
  leftY: 190,
  leftW: 114,
  leftH: 228,
  hitRects: [
    { x1: 28, y1: 44, x2: 464, y2: 192 } as WorldRect, // Horizontal kitchen run
    { x1: 28, y1: 190, x2: 142, y2: 418 } as WorldRect, // Vertical L-wing run
  ],
  collisionRects: [
    { x1: 28, y1: 108, x2: 464, y2: 192 } as WorldRect, // Horizontal kitchen counter collision
    { x1: 28, y1: 190, x2: 142, y2: 418 } as WorldRect, // Vertical L-wing counter collision
  ],
  cookSpot: { x: 264, y: 228 } as Point2D,
};

export function isPointInRestaurantKitchen(wx: number, wy: number): boolean {
  return RESTAURANT_KITCHEN.hitRects.some(
    (r) => wx >= r.x1 && wx <= r.x2 && wy >= r.y1 && wy <= r.y2
  );
}

export interface RestaurantTableSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  chairTopY: number;
  chairGroundY: number;
  groundY: number;
  seatPositions: [Point2D, Point2D];
  platePositions: [Point2D, Point2D];
  serveSpot: Point2D;
  hitRect: WorldRect;
  collisionRect: WorldRect;
}

function makeFixedTable(
  id: string,
  label: string,
  x: number,
  y: number
): RestaurantTableSpec {
  const w = 120;
  const h = 72;
  return {
    id,
    label,
    x,
    y,
    w,
    h,
    chairTopY: y - 22,
    chairGroundY: y + 8,
    groundY: y + 64,
    // Strictly 2 chairs placed BEHIND the table (front/back game orientation only)
    seatPositions: [
      { x: x + 36, y: y + 16 },
      { x: x + 84, y: y + 16 },
    ],
    platePositions: [
      { x: x + 36, y: y + 23 },
      { x: x + 84, y: y + 23 },
    ],
    serveSpot: { x: x + 60, y: y + 86 },
    hitRect: { x1: x - 4, y1: y - 24, x2: x + w + 4, y2: y + 70 },
    collisionRect: { x1: x + 4, y1: y - 10, x2: x + w - 4, y2: y + 62 },
  };
}

// Exactly 4 fixed table slots in the spacious dining hall (non-movable, 2 rear chairs per table)
export const RESTAURANT_TABLES: RestaurantTableSpec[] = [
  makeFixedTable('table_1', 'Bàn 1', 610, 214),
  makeFixedTable('table_2', 'Bàn 2', 920, 214),
  makeFixedTable('table_3', 'Bàn 3', 610, 446),
  makeFixedTable('table_4', 'Bàn 4', 920, 446),
];

// Bottom-left take-away tea table & chair set (teapot + flower vase)
export const RESTAURANT_TAKEAWAY_TABLE: RestaurantTableSpec = {
  id: 'takeaway_corner',
  label: 'Mang đi',
  x: 64,
  y: 598,
  w: 116,
  h: 72,
  chairTopY: 576,
  chairGroundY: 606,
  groundY: 662,
  seatPositions: [
    { x: 98, y: 614 },
    { x: 146, y: 614 },
  ],
  platePositions: [
    { x: 96, y: 622 },
    { x: 146, y: 622 },
  ],
  serveSpot: { x: 122, y: 688 },
  hitRect: { x1: 60, y1: 574, x2: 184, y2: 672 },
  collisionRect: { x1: 68, y1: 588, x2: 176, y2: 660 },
};

export const RESTAURANT_ALL_TABLES: RestaurantTableSpec[] = [
  ...RESTAURANT_TABLES,
  RESTAURANT_TAKEAWAY_TABLE,
];

export const RESTAURANT_STAFF_REST_SPOT: Point2D = {
  x: 496,
  y: 176,
};

export const RESTAURANT_OBSTACLES: WorldRect[] = [
  ...RESTAURANT_KITCHEN.collisionRects,
  ...RESTAURANT_TABLES.map((t) => t.collisionRect),
  RESTAURANT_TAKEAWAY_TABLE.collisionRect,
];

export function getFloorDecorObstacles(
  placedDecor: PlacedRestaurantDecorItem[] = []
): WorldRect[] {
  const rects: WorldRect[] = [];
  for (const item of placedDecor) {
    const meta = RESTAURANT_DECOR_BY_ID[item.itemId];
    if (!meta || meta.placement !== 'floor') continue;
    rects.push({
      x1: item.x + 14,
      y1: item.y + meta.heightPx - 30,
      x2: item.x + meta.widthPx - 14,
      y2: item.y + meta.heightPx - 6,
    });
  }
  return rects;
}

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function isRestaurantWalkable(
  x: number,
  y: number,
  extraObstacles: WorldRect[] = []
): boolean {
  if (pointInRect(x, y, RESTAURANT_EXIT_DOOR.triggerRect)) {
    return true;
  }
  if (x < 36 || x > RESTAURANT_W - 36 || y < 154 || y > RESTAURANT_H - 42) {
    return false;
  }
  for (const obs of RESTAURANT_OBSTACLES) {
    if (
      x >= obs.x1 - 12 &&
      x <= obs.x2 + 12 &&
      y >= obs.y1 - 6 &&
      y <= obs.y2 + 10
    ) {
      return false;
    }
  }
  for (const obs of extraObstacles) {
    if (
      x >= obs.x1 - 10 &&
      x <= obs.x2 + 10 &&
      y >= obs.y1 - 6 &&
      y <= obs.y2 + 8
    ) {
      return false;
    }
  }
  return true;
}

const GRID_STEP = 16;

function findNearestWalkable(
  x: number,
  y: number,
  extraObstacles: WorldRect[] = []
): Point2D {
  if (isRestaurantWalkable(x, y, extraObstacles)) return { x, y };
  for (let r = 8; r <= 140; r += 8) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const cx = Math.round(x + Math.cos(ang) * r);
      const cy = Math.round(y + Math.sin(ang) * r);
      if (isRestaurantWalkable(cx, cy, extraObstacles)) {
        return { x: cx, y: cy };
      }
    }
  }
  return { ...RESTAURANT_SPAWN };
}

function hasLineOfSight(
  a: Point2D,
  b: Point2D,
  extraObstacles: WorldRect[] = []
): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(2, Math.ceil(dist / 8));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (
      !isRestaurantWalkable(
        a.x + (b.x - a.x) * t,
        a.y + (b.y - a.y) * t,
        extraObstacles
      )
    ) {
      return false;
    }
  }
  return true;
}

export function findRestaurantPath(
  startX: number,
  startY: number,
  rawEndX: number,
  rawEndY: number,
  extraObstacles: WorldRect[] = []
): { target: Point2D; waypoints: Point2D[] } {
  const start = findNearestWalkable(startX, startY, extraObstacles);
  const target = findNearestWalkable(rawEndX, rawEndY, extraObstacles);

  if (hasLineOfSight(start, target, extraObstacles)) {
    return { target, waypoints: [target] };
  }

  const cols = Math.ceil(RESTAURANT_W / GRID_STEP);
  const rows = Math.ceil(RESTAURANT_H / GRID_STEP);
  const toCell = (p: Point2D) => ({
    gx: Math.max(0, Math.min(cols - 1, Math.round(p.x / GRID_STEP))),
    gy: Math.max(0, Math.min(rows - 1, Math.round(p.y / GRID_STEP))),
  });

  const sCell = toCell(start);
  const eCell = toCell(target);

  const key = (gx: number, gy: number) => gy * cols + gx;
  const open: number[] = [key(sCell.gx, sCell.gy)];
  const gScore = new Map<number, number>([[key(sCell.gx, sCell.gy), 0]]);
  const fScore = new Map<number, number>([
    [
      key(sCell.gx, sCell.gy),
      Math.hypot(eCell.gx - sCell.gx, eCell.gy - sCell.gy),
    ],
  ]);
  const cameFrom = new Map<number, number>();
  const closed = new Set<number>();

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

  let foundKey: number | null = null;
  let guard = 0;
  while (open.length > 0 && guard < 3600) {
    guard++;
    let bestIdx = 0;
    let bestF = fScore.get(open[0]) ?? Infinity;
    for (let i = 1; i < open.length; i++) {
      const f = fScore.get(open[i]) ?? Infinity;
      if (f < bestF) {
        bestF = f;
        bestIdx = i;
      }
    }
    const cur = open.splice(bestIdx, 1)[0];
    if (cur === key(eCell.gx, eCell.gy)) {
      foundKey = cur;
      break;
    }
    closed.add(cur);
    const cx = cur % cols;
    const cy = Math.floor(cur / cols);

    for (const [dx, dy, cost] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const nk = key(nx, ny);
      if (closed.has(nk)) continue;
      const wx = nx * GRID_STEP;
      const wy = ny * GRID_STEP;
      if (!isRestaurantWalkable(wx, wy, extraObstacles)) continue;

      const tentativeG = (gScore.get(cur) ?? Infinity) + cost;
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, cur);
        gScore.set(nk, tentativeG);
        fScore.set(nk, tentativeG + Math.hypot(eCell.gx - nx, eCell.gy - ny));
        if (!open.includes(nk)) open.push(nk);
      }
    }
  }

  const exactReach = foundKey !== null;
  if (foundKey === null) {
    // Target cell is blocked/isolated (e.g., surrounded by floor decor):
    // pick the closest reachable cell in `closed` to `eCell` so actors never walk through walls/tables.
    let bestClosedKey: number | null = null;
    let bestDistSq = Infinity;
    for (const ck of closed) {
      const cgx = ck % cols;
      const cgy = Math.floor(ck / cols);
      const dSq = (eCell.gx - cgx) ** 2 + (eCell.gy - cgy) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestClosedKey = ck;
      }
    }
    if (bestClosedKey === null) {
      return { target: start, waypoints: [] };
    }
    foundKey = bestClosedKey;
  }

  const rawPts: Point2D[] = [];
  let trace: number | undefined = foundKey;
  while (trace !== undefined && trace !== key(sCell.gx, sCell.gy)) {
    const gx = trace % cols;
    const gy = Math.floor(trace / cols);
    rawPts.push({ x: gx * GRID_STEP, y: gy * GRID_STEP });
    trace = cameFrom.get(trace);
  }
  rawPts.reverse();
  let resolvedTarget = target;
  if (exactReach) {
    if (rawPts.length > 0) {
      rawPts[rawPts.length - 1] = target;
    } else {
      rawPts.push(target);
    }
  } else if (rawPts.length > 0) {
    resolvedTarget = rawPts[rawPts.length - 1];
  } else {
    return { target: start, waypoints: [] };
  }

  // Path smoothing
  const smoothed: Point2D[] = [];
  let anchor = start;
  let idx = 0;
  while (idx < rawPts.length) {
    let farthest = idx;
    for (let j = rawPts.length - 1; j > idx; j--) {
      if (hasLineOfSight(anchor, rawPts[j], extraObstacles)) {
        farthest = j;
        break;
      }
    }
    smoothed.push(rawPts[farthest]);
    anchor = rawPts[farthest];
    idx = farthest + 1;
  }

  return { target: resolvedTarget, waypoints: smoothed };
}
