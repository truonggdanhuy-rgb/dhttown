import { Point2D, WorldRect } from './xomCuiWorld';

export const RESTAURANT_W = 920;
export const RESTAURANT_H = 560;
export const RESTAURANT_BASE_VIEW_H = 560;

export const RESTAURANT_SPAWN: Point2D = {
  x: 224,
  y: 446,
};

export const RESTAURANT_EXIT_DOOR = {
  cx: 224,
  y: 528,
  hitRect: { x1: 174, y1: 494, x2: 274, y2: 556 } as WorldRect,
  triggerRect: { x1: 186, y1: 516, x2: 262, y2: 542 } as WorldRect,
  interactSpot: { x: 224, y: 524 } as Point2D,
};

// Fixed Modern L-Shaped Kitchen occupying the upper-left corner
export const RESTAURANT_KITCHEN = {
  topX: 28,
  topY: 46,
  topW: 368,
  topH: 132,
  leftX: 28,
  leftY: 176,
  leftW: 98,
  leftH: 184,
  hitRect: { x1: 28, y1: 46, x2: 396, y2: 360 } as WorldRect,
  collisionRects: [
    { x1: 28, y1: 92, x2: 396, y2: 180 } as WorldRect, // Horizontal kitchen run
    { x1: 28, y1: 176, x2: 126, y2: 360 } as WorldRect, // Vertical L-wing run
  ],
  cookSpot: { x: 226, y: 214 } as Point2D,
};

export interface RestaurantTableSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  seatPos: Point2D;
  serveSpot: Point2D;
  platePos: Point2D;
  hitRect: WorldRect;
  collisionRect: WorldRect;
}

export const RESTAURANT_TABLES: RestaurantTableSpec[] = [
  {
    id: 'table_1',
    label: 'Bàn 1',
    x: 492,
    y: 168,
    w: 84,
    h: 72,
    groundY: 240,
    seatPos: { x: 534, y: 186 },
    serveSpot: { x: 534, y: 266 },
    platePos: { x: 534, y: 204 },
    hitRect: { x1: 486, y1: 148, x2: 582, y2: 254 },
    collisionRect: { x1: 492, y1: 172, x2: 576, y2: 240 },
  },
  {
    id: 'table_2',
    label: 'Bàn 2',
    x: 706,
    y: 168,
    w: 84,
    h: 72,
    groundY: 240,
    seatPos: { x: 748, y: 186 },
    serveSpot: { x: 748, y: 266 },
    platePos: { x: 748, y: 204 },
    hitRect: { x1: 700, y1: 148, x2: 796, y2: 254 },
    collisionRect: { x1: 706, y1: 172, x2: 790, y2: 240 },
  },
  {
    id: 'table_3',
    label: 'Bàn 3',
    x: 418,
    y: 344,
    w: 84,
    h: 72,
    groundY: 416,
    seatPos: { x: 460, y: 362 },
    serveSpot: { x: 460, y: 444 },
    platePos: { x: 460, y: 380 },
    hitRect: { x1: 412, y1: 324, x2: 508, y2: 430 },
    collisionRect: { x1: 418, y1: 348, x2: 502, y2: 416 },
  },
  {
    id: 'table_4',
    label: 'Bàn 4',
    x: 598,
    y: 344,
    w: 84,
    h: 72,
    groundY: 416,
    seatPos: { x: 640, y: 362 },
    serveSpot: { x: 640, y: 444 },
    platePos: { x: 640, y: 380 },
    hitRect: { x1: 592, y1: 324, x2: 688, y2: 430 },
    collisionRect: { x1: 598, y1: 348, x2: 682, y2: 416 },
  },
  {
    id: 'table_5',
    label: 'Bàn 5',
    x: 774,
    y: 344,
    w: 84,
    h: 72,
    groundY: 416,
    seatPos: { x: 816, y: 362 },
    serveSpot: { x: 816, y: 444 },
    platePos: { x: 816, y: 380 },
    hitRect: { x1: 768, y1: 324, x2: 864, y2: 430 },
    collisionRect: { x1: 774, y1: 348, x2: 858, y2: 416 },
  },
];

export const RESTAURANT_OBSTACLES: WorldRect[] = [
  ...RESTAURANT_KITCHEN.collisionRects,
  ...RESTAURANT_TABLES.map((t) => t.collisionRect),
  // Corner indoor potted plants & waiting bench
  { x1: 30, y1: 452, x2: 84, y2: 516 },
  { x1: 846, y1: 452, x2: 892, y2: 516 },
];

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function isRestaurantWalkable(x: number, y: number): boolean {
  if (pointInRect(x, y, RESTAURANT_EXIT_DOOR.triggerRect)) {
    return true;
  }
  if (x < 34 || x > RESTAURANT_W - 34 || y < 146 || y > RESTAURANT_H - 42) {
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
  return true;
}

const GRID_STEP = 16;

function findNearestWalkable(x: number, y: number): Point2D {
  if (isRestaurantWalkable(x, y)) return { x, y };
  for (let r = 8; r <= 120; r += 8) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const cx = Math.round(x + Math.cos(ang) * r);
      const cy = Math.round(y + Math.sin(ang) * r);
      if (isRestaurantWalkable(cx, cy)) {
        return { x: cx, y: cy };
      }
    }
  }
  return { ...RESTAURANT_SPAWN };
}

function hasLineOfSight(a: Point2D, b: Point2D): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(2, Math.ceil(dist / 8));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isRestaurantWalkable(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) {
      return false;
    }
  }
  return true;
}

export function findRestaurantPath(
  startX: number,
  startY: number,
  rawEndX: number,
  rawEndY: number
): { target: Point2D; waypoints: Point2D[] } {
  const start = findNearestWalkable(startX, startY);
  const target = findNearestWalkable(rawEndX, rawEndY);

  if (hasLineOfSight(start, target)) {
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
  while (open.length > 0 && guard < 2400) {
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
      if (!isRestaurantWalkable(wx, wy)) continue;

      const tentativeG = (gScore.get(cur) ?? Infinity) + cost;
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, cur);
        gScore.set(nk, tentativeG);
        fScore.set(nk, tentativeG + Math.hypot(eCell.gx - nx, eCell.gy - ny));
        if (!open.includes(nk)) open.push(nk);
      }
    }
  }

  if (foundKey === null) {
    return { target, waypoints: [target] };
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
  if (rawPts.length > 0) {
    rawPts[rawPts.length - 1] = target;
  } else {
    rawPts.push(target);
  }

  // Simple path smoothing
  const smoothed: Point2D[] = [];
  let anchor = start;
  let idx = 0;
  while (idx < rawPts.length) {
    let farthest = idx;
    for (let j = rawPts.length - 1; j > idx; j--) {
      if (hasLineOfSight(anchor, rawPts[j])) {
        farthest = j;
        break;
      }
    }
    smoothed.push(rawPts[farthest]);
    anchor = rawPts[farthest];
    idx = farthest + 1;
  }

  return { target, waypoints: smoothed };
}
