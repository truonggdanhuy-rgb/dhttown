import { Point2D, WorldRect } from './xomCuiWorld';

export const SANRIO_INTERIOR_W = 920;
export const SANRIO_INTERIOR_H = 560;
export const SANRIO_INTERIOR_BASE_VIEW_H = 560;

export const SANRIO_INTERIOR_SPAWN: Point2D = {
  x: 460,
  y: 472,
};

export const SANRIO_EXIT_DOOR = {
  cx: 460,
  y: 522,
  hitRect: { x1: 412, y1: 492, x2: 508, y2: 556 } as WorldRect,
  triggerRect: { x1: 422, y1: 514, x2: 498, y2: 536 } as WorldRect,
  interactSpot: { x: 460, y: 524 } as Point2D,
};

export const SANRIO_KITTY_COUNTER = {
  x: 532,
  y: 146,
  w: 222,
  h: 102,
  groundY: 248,
  kittyX: 643,
  kittyY: 186,
  hitRect: { x1: 532, y1: 126, x2: 754, y2: 248 } as WorldRect,
  collisionRect: { x1: 534, y1: 158, x2: 752, y2: 246 } as WorldRect,
  interactSpot: { x: 643, y: 268 } as Point2D,
};

export interface SanrioShelfSpec {
  id: string;
  label: string;
  subtitle: string;
  kind: 'wall_shelf_l' | 'gondola_l' | 'center_island' | 'wall_shelf_r' | 'gondola_r' | 'mirror';
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  hitRect: WorldRect;
  collisionRect: WorldRect;
  interactSpot: Point2D;
}

export const SANRIO_INTERIOR_SHELVES: SanrioShelfSpec[] = [
  {
    id: 'shelf_wall_left',
    label: 'Kệ Thú Bông & Quà Tặng',
    subtitle: 'Sắp mở bán thêm gấu bông & móc khóa Sanrio!',
    kind: 'wall_shelf_l',
    x: 112,
    y: 104,
    w: 168,
    h: 112,
    groundY: 216,
    hitRect: { x1: 112, y1: 104, x2: 280, y2: 216 },
    collisionRect: { x1: 116, y1: 156, x2: 276, y2: 214 },
    interactSpot: { x: 196, y: 234 },
  },
  {
    id: 'shelf_gondola_left',
    label: 'Kệ Phụ Kiện Pastel',
    subtitle: 'Kẹp tóc, băng đô nơ & túi xách xinh sắp lên kệ!',
    kind: 'gondola_l',
    x: 156,
    y: 274,
    w: 156,
    h: 96,
    groundY: 370,
    hitRect: { x1: 156, y1: 274, x2: 312, y2: 370 },
    collisionRect: { x1: 160, y1: 318, x2: 308, y2: 368 },
    interactSpot: { x: 234, y: 390 },
  },
  {
    id: 'shelf_center_island',
    label: 'Bàn Trưng Bày Trung Tâm',
    subtitle: 'Bộ sưu tập Sanrio giới hạn sẽ sớm có mặt tại đây!',
    kind: 'center_island',
    x: 406,
    y: 288,
    w: 108,
    h: 88,
    groundY: 376,
    hitRect: { x1: 406, y1: 288, x2: 514, y2: 376 },
    collisionRect: { x1: 412, y1: 326, x2: 508, y2: 374 },
    interactSpot: { x: 460, y: 396 },
  },
  {
    id: 'shelf_wall_right',
    label: 'Tủ Trưng Bày Melody',
    subtitle: 'Nhiều vật phẩm trang trí & trang phục dễ thương sắp về!',
    kind: 'wall_shelf_r',
    x: 786,
    y: 122,
    w: 92,
    h: 116,
    groundY: 238,
    hitRect: { x1: 786, y1: 122, x2: 878, y2: 238 },
    collisionRect: { x1: 790, y1: 176, x2: 874, y2: 236 },
    interactSpot: { x: 768, y: 242 },
  },
  {
    id: 'shelf_gondola_right',
    label: 'Kệ Đồ Lưu Niệm',
    subtitle: 'Bình nước, cốc sứ & đồ decor phòng sắp ra mắt!',
    kind: 'gondola_r',
    x: 616,
    y: 306,
    w: 156,
    h: 94,
    groundY: 400,
    hitRect: { x1: 616, y1: 306, x2: 772, y2: 400 },
    collisionRect: { x1: 620, y1: 348, x2: 768, y2: 398 },
    interactSpot: { x: 694, y: 420 },
  },
  {
    id: 'boutique_mirror_l',
    label: 'Gương Thử Đồ Boutique',
    subtitle: 'Chiếc gương viền vàng để ngắm trang phục Sanrio mới!',
    kind: 'mirror',
    x: 42,
    y: 154,
    w: 54,
    h: 112,
    groundY: 266,
    hitRect: { x1: 42, y1: 154, x2: 96, y2: 266 },
    collisionRect: { x1: 44, y1: 226, x2: 94, y2: 264 },
    interactSpot: { x: 114, y: 262 },
  },
];

export const SANRIO_INTERIOR_OBSTACLES: WorldRect[] = [
  // Counter + shelves
  SANRIO_KITTY_COUNTER.collisionRect,
  ...SANRIO_INTERIOR_SHELVES.map((s) => s.collisionRect),
  // Corner indoor potted planters & cozy bow ottoman
  { x1: 34, y1: 432, x2: 84, y2: 496 }, // flower pot SW
  { x1: 834, y1: 432, x2: 884, y2: 496 }, // flower pot SE
  { x1: 830, y1: 274, x2: 882, y2: 326 }, // cozy bow ottoman E
];

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function isSanrioInteriorWalkable(x: number, y: number): boolean {
  // Allow stepping cleanly into the bottom exit doorway alcove
  if (pointInRect(x, y, SANRIO_EXIT_DOOR.triggerRect)) {
    return true;
  }

  // Main marble boutique floor boundaries
  if (x < 38 || x > SANRIO_INTERIOR_W - 38 || y < 142 || y > 516) {
    return false;
  }

  for (const obs of SANRIO_INTERIOR_OBSTACLES) {
    if (pointInRect(x, y, obs)) return false;
  }
  return true;
}

const GRID_STEP = 16;
const GRID_COLS = Math.ceil(SANRIO_INTERIOR_W / GRID_STEP);
const GRID_ROWS = Math.ceil(SANRIO_INTERIOR_H / GRID_STEP);
let cachedGrid: Uint8Array | null = null;

function getGrid(): Uint8Array {
  if (cachedGrid) return cachedGrid;
  const g = new Uint8Array(GRID_COLS * GRID_ROWS);
  for (let r = 0; r < GRID_ROWS; r++) {
    const cy = r * GRID_STEP + GRID_STEP * 0.5;
    for (let c = 0; c < GRID_COLS; c++) {
      const cx = c * GRID_STEP + GRID_STEP * 0.5;
      g[r * GRID_COLS + c] = isSanrioInteriorWalkable(cx, cy) ? 1 : 0;
    }
  }
  cachedGrid = g;
  return g;
}

export function clampSanrioWalkableTarget(tx: number, ty: number): Point2D {
  const cx = Math.max(40, Math.min(SANRIO_INTERIOR_W - 40, tx));
  const cy = Math.max(144, Math.min(532, ty));
  if (isSanrioInteriorWalkable(cx, cy)) return { x: cx, y: cy };

  for (let rad = 8; rad <= 180; rad += 10) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const nx = cx + Math.cos(ang) * rad;
      const ny = cy + Math.sin(ang) * rad;
      if (isSanrioInteriorWalkable(nx, ny)) {
        return { x: Math.round(nx), y: Math.round(ny) };
      }
    }
  }
  return { ...SANRIO_INTERIOR_SPAWN };
}

function hasLineOfSight(a: Point2D, b: Point2D): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(1, Math.ceil(dist / 8));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isSanrioInteriorWalkable(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) {
      return false;
    }
  }
  return true;
}

export function findSanrioInteriorPath(
  sx: number,
  sy: number,
  rawTx: number,
  rawTy: number
): { target: Point2D; waypoints: Point2D[] } {
  const target = clampSanrioWalkableTarget(rawTx, rawTy);
  const start = isSanrioInteriorWalkable(sx, sy)
    ? { x: sx, y: sy }
    : clampSanrioWalkableTarget(sx, sy);

  if (hasLineOfSight(start, target)) {
    return { target, waypoints: [target] };
  }

  const grid = getGrid();
  const findNearest = (wx: number, wy: number) => {
    const bc = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(wx / GRID_STEP)));
    const br = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(wy / GRID_STEP)));
    if (grid[br * GRID_COLS + bc] === 1) return { c: bc, r: br };
    for (let rad = 1; rad <= 4; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const nc = bc + dc;
          const nr = br + dr;
          if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
          if (grid[nr * GRID_COLS + nc] === 1) return { c: nc, r: nr };
        }
      }
    }
    return { c: bc, r: br };
  };

  const scCell = findNearest(start.x, start.y);
  const tcCell = findNearest(target.x, target.y);
  const startIdx = scCell.r * GRID_COLS + scCell.c;
  const goalIdx = tcCell.r * GRID_COLS + tcCell.c;

  const total = GRID_COLS * GRID_ROWS;
  const gScore = new Float32Array(total).fill(1e9);
  const fScore = new Float32Array(total).fill(1e9);
  const parent = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(tcCell.c - scCell.c, tcCell.r - scCell.r);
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
  let iter = 0;
  while (open.length > 0 && iter < 4000) {
    iter++;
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
      const tent = gScore[curr] + cost;
      if (tent < gScore[nIdx]) {
        parent[nIdx] = curr;
        gScore[nIdx] = tent;
        fScore[nIdx] = tent + Math.hypot(tcCell.c - nc, tcCell.r - nr);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (!found) return { target, waypoints: [target] };

  const raw: Point2D[] = [];
  let t = goalIdx;
  while (t !== -1 && t !== startIdx) {
    raw.push({
      x: (t % GRID_COLS) * GRID_STEP + GRID_STEP * 0.5,
      y: Math.floor(t / GRID_COLS) * GRID_STEP + GRID_STEP * 0.5,
    });
    t = parent[t];
  }
  raw.reverse();
  if (raw.length > 0) raw[raw.length - 1] = target;
  else raw.push(target);

  const smoothed: Point2D[] = [];
  let anchor = start;
  let i = 0;
  while (i < raw.length) {
    let far = i;
    for (let j = raw.length - 1; j > i; j--) {
      if (hasLineOfSight(anchor, raw[j])) {
        far = j;
        break;
      }
    }
    smoothed.push(raw[far]);
    anchor = raw[far];
    i = far + 1;
  }
  return { target, waypoints: smoothed };
}
