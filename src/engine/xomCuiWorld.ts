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

// 5 village houses arranged logically across the back row with proper front courtyards ("sân trước nhà")
export const XOM_CUI_HOUSES: VillageHouseSpec[] = [
  {
    id: 'house_1',
    name: 'Nhà Đầu Xóm',
    x: 244,
    y: 224,
    w: 336,
    h: 196,
    groundY: 420,
    wallHex: '#F5EAD0',
    roofHex: '#C65A42',
    trimHex: '#7A482B',
    style: 'bac_3gian',
    antenna: 'yagi_right',
    yardRect: { x1: 244, y1: 414, x2: 580, y2: 466 },
    collisionRect: { x1: 244, y1: 224, x2: 580, y2: 424 },
  },
  {
    id: 'house_2',
    name: 'Nhà Vườn Hoa',
    x: 760,
    y: 226,
    w: 332,
    h: 194,
    groundY: 420,
    wallHex: '#F2E5C6',
    roofHex: '#B85C40',
    trimHex: '#784A2E',
    style: 'vuon_trellis',
    antenna: 'dish_left',
    yardRect: { x1: 760, y1: 414, x2: 1092, y2: 466 },
    collisionRect: { x1: 760, y1: 226, x2: 1092, y2: 424 },
  },
  {
    id: 'house_3',
    name: 'Nhà Giữa Làng',
    x: 2516,
    y: 222,
    w: 336,
    h: 198,
    groundY: 420,
    wallHex: '#F6ECD4',
    roofHex: '#C85E45',
    trimHex: '#7A482B',
    style: 'nam_hien',
    antenna: 'dish_right',
    yardRect: { x1: 2516, y1: 414, x2: 2852, y2: 466 },
    collisionRect: { x1: 2516, y1: 222, x2: 2852, y2: 424 },
  },
  {
    id: 'house_4',
    name: 'Nhà Ông Bảy',
    x: 3080,
    y: 226,
    w: 336,
    h: 194,
    groundY: 420,
    wallHex: '#EFE2BE',
    roofHex: '#B4523E',
    trimHex: '#6F4228',
    style: 'bac_3gian',
    antenna: 'yagi_left',
    yardRect: { x1: 3080, y1: 414, x2: 3416, y2: 466 },
    collisionRect: { x1: 3080, y1: 226, x2: 3416, y2: 424 },
  },
  {
    id: 'house_5',
    name: 'Quán Nước Cuối Xóm',
    x: 3726,
    y: 228,
    w: 310,
    h: 194,
    groundY: 422,
    wallHex: '#F5EAD0',
    roofHex: '#C45840',
    trimHex: '#7A482B',
    style: 'quan_nuoc',
    antenna: 'yagi_right',
    yardRect: { x1: 3726, y1: 416, x2: 4036, y2: 466 },
    collisionRect: { x1: 3726, y1: 228, x2: 4036, y2: 426 },
  },
];

export type VillageShopId =
  | 'tram_thu_cung'
  | 'tiem_do_choi'
  | 'tiem_toc_chi_hai'
  | 'sai_gon_tan_thoi'
  | 'tram_y_te'
  | 'quay_can_cau';

export interface VillageShopSpec {
  id: VillageShopId;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  apronRect: WorldRect;
  collisionRect: WorldRect;
}

// Upgraded Town Shops filling the West & East Commercial Rows logically with clean spacing
export const XOM_CUI_SHOPS: VillageShopSpec[] = [
  {
    id: 'tram_thu_cung',
    name: 'Trạm Thú Cưng',
    x: 536,
    y: 492,
    w: 424,
    h: 192,
    groundY: 684,
    apronRect: { x1: 530, y1: 680, x2: 966, y2: 768 },
    collisionRect: { x1: 544, y1: 562, x2: 954, y2: 682 },
  },
  {
    id: 'tiem_do_choi',
    name: 'Tiệm Đồ Chơi',
    x: 1114,
    y: 488,
    w: 288,
    h: 196,
    groundY: 684,
    apronRect: { x1: 1108, y1: 680, x2: 1408, y2: 768 },
    collisionRect: { x1: 1122, y1: 562, x2: 1394, y2: 682 },
  },
  {
    id: 'tiem_toc_chi_hai',
    name: 'Tiệm Tóc Chị Hai',
    x: 2368,
    y: 492,
    w: 276,
    h: 192,
    groundY: 684,
    apronRect: { x1: 2362, y1: 680, x2: 2650, y2: 768 },
    collisionRect: { x1: 2376, y1: 562, x2: 2636, y2: 682 },
  },
  {
    id: 'sai_gon_tan_thoi',
    name: 'Tiệm Quần Áo Sài Gòn Tân Thời',
    x: 2796,
    y: 476,
    w: 336,
    h: 208,
    groundY: 684,
    apronRect: { x1: 2790, y1: 680, x2: 3138, y2: 768 },
    collisionRect: { x1: 2806, y1: 562, x2: 3122, y2: 682 },
  },
  {
    id: 'tram_y_te',
    name: 'Trạm Y Tế',
    x: 3282,
    y: 486,
    w: 326,
    h: 198,
    groundY: 684,
    apronRect: { x1: 3276, y1: 680, x2: 3614, y2: 768 },
    collisionRect: { x1: 3290, y1: 562, x2: 3598, y2: 682 },
  },
  {
    id: 'quay_can_cau',
    name: 'Quầy Bán Cần Câu',
    x: 3748,
    y: 900,
    w: 264,
    h: 176,
    groundY: 1076,
    apronRect: { x1: 3742, y1: 1070, x2: 4018, y2: 1102 },
    collisionRect: { x1: 3756, y1: 958, x2: 4004, y2: 1072 },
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

// Scenic Village Lotus Ponds filling the South Meadow gracefully (clear of lanes!)
export const XOM_CUI_PONDS: WorldRect[] = [
  { x1: 496, y1: 868, x2: 926, y2: 1040 }, // Ao Sen Tây Xóm
  { x1: 2770, y1: 868, x2: 3144, y2: 1040 }, // Ao Sen Đông Xóm
];

// Redesigned rustic countryside "Tiệm Chậu" showcase pavilion (clickable to open PotShopModal)
export const POT_SHOP_STALL = {
  x: 116,
  y: 508,
  w: 248,
  h: 176,
  groundY: 684,
  hitRect: { x1: 116, y1: 508, x2: 364, y2: 684 } as WorldRect,
  collisionRect: { x1: 124, y1: 562, x2: 356, y2: 682 } as WorldRect,
  interactSpot: { x: 240, y: 716 } as Point2D,
};

// Large Cáo Thị Notice Board ("Đơn hàng Xóm Củi") in the cleared plaza in front of Cái Miễu
export const XOM_CUI_ORDER_BOARD = {
  x: 1546,
  y: 532,
  w: 216,
  h: 166,
  groundY: 698,
  hitRect: { x1: 1546, y1: 532, x2: 1762, y2: 698 } as WorldRect,
  collisionRect: { x1: 1564, y1: 634, x2: 1744, y2: 696 } as WorldRect,
  interactSpot: { x: 1654, y: 722 } as Point2D,
};

// Laden Village Oxcart ("Xe bò chở nông sản") beside the Cáo Thị board
export const XOM_CUI_OXCART = {
  x: 1796,
  y: 548,
  w: 284,
  h: 156,
  groundY: 704,
  hitRect: { x1: 1796, y1: 548, x2: 2080, y2: 704 } as WorldRect,
  collisionRect: { x1: 1812, y1: 636, x2: 2064, y2: 700 } as WorldRect,
  interactSpot: { x: 1938, y: 726 } as Point2D,
};

// Solid collision rectangles (character foot anchor cannot enter)
export const XOM_CUI_OBSTACLES: WorldRect[] = [
  // Left & Right outer world edge borders
  { x1: 0, y1: 0, x2: 76, y2: XOM_CUI_H },
  { x1: XOM_CUI_W - 76, y1: 0, x2: XOM_CUI_W, y2: XOM_CUI_H },

  // Northern horizon / 5 houses / rice fields (open ONLY at Cổng Làng arch: 2080..2256, houses front yards walkable from y=424)
  { x1: 0, y1: 0, x2: 2080, y2: 424 },
  { x1: 2256, y1: 0, x2: XOM_CUI_W, y2: 424 },

  // Top stop inside Cổng Làng archway
  { x1: 2070, y1: 0, x2: 2266, y2: 338 },

  // Cổng Làng left & right brick pillars & stone pedestals
  { x1: 1966, y1: 380, x2: 2080, y2: 458 },
  { x1: 2256, y1: 380, x2: 2370, y2: 458 },

  // Giant Cây Đa trunk & stone bench base + Cái Miễu shrine
  { x1: 1372, y1: 392, x2: 1572, y2: 462 },
  { x1: 1698, y1: 392, x2: 1854, y2: 462 },

  // Tall Coconut, Areca & Banana trees flanking the 5 village houses
  { x1: 120, y1: 418, x2: 196, y2: 470 },
  { x1: 644, y1: 418, x2: 704, y2: 472 },
  { x1: 1142, y1: 418, x2: 1196, y2: 470 },
  { x1: 2434, y1: 418, x2: 2486, y2: 470 },
  { x1: 2914, y1: 418, x2: 2974, y2: 472 },
  { x1: 3476, y1: 418, x2: 3544, y2: 472 },
  { x1: 3634, y1: 418, x2: 3692, y2: 472 },
  { x1: 4086, y1: 418, x2: 4158, y2: 472 },

  // Upgraded Tiệm Chậu & All 6 New Village Shops
  POT_SHOP_STALL.collisionRect,
  ...XOM_CUI_SHOPS.map((s) => s.collisionRect),

  // Cleared Miễu Plaza: Bảng Cáo Thị Đơn Hàng Xóm Củi & Xe Bò Chở Hàng
  XOM_CUI_ORDER_BOARD.collisionRect,
  XOM_CUI_OXCART.collisionRect,

  // Chòi Trà & Vườn Cây Ăn Trái (East-North Square, x = 3810..4046)
  { x1: 3818, y1: 590, x2: 4040, y2: 682 },
  { x1: 4110, y1: 612, x2: 4186, y2: 678 }, // Mango tree East-North

  // Twin Lotus Ponds (Ao Sen Tây & Đông)
  { x1: 492, y1: 866, x2: 930, y2: 1042 },
  { x1: 2766, y1: 866, x2: 3148, y2: 1042 },

  // West Park Flower Beds & Gazebo ("Chòi Nghỉ Mát Tây")
  { x1: 158, y1: 904, x2: 382, y2: 1020 },
  { x1: 1114, y1: 924, x2: 1278, y2: 1036 },
  { x1: 1594, y1: 912, x2: 1666, y2: 974 }, // Cây Phượng Vĩ Tây
  { x1: 1852, y1: 904, x2: 1974, y2: 1018 }, // Vườn Hoa Tây

  // East Park Frangipani / Gazebo / Flame Tree / Willow
  { x1: 2426, y1: 912, x2: 2504, y2: 974 }, // Cây Hoa Sứ Đông
  { x1: 2566, y1: 992, x2: 2662, y2: 1030 }, // Ghế gỗ Đông
  { x1: 3288, y1: 924, x2: 3452, y2: 1036 }, // Chòi Nghỉ Mát Đông
  { x1: 3522, y1: 912, x2: 3594, y2: 974 }, // Cây Phượng Đông
  { x1: 4152, y1: 960, x2: 4236, y2: 1046 }, // Cây Liễu Ven Sông Đông

  // Cozy resting benches along riverside lane
  { x1: 1318, y1: 1054, x2: 1412, y2: 1084 },
  { x1: 2374, y1: 1054, x2: 2468, y2: 1084 },
  { x1: 2878, y1: 1054, x2: 2972, y2: 1084 },

  // Countryside props anchored cleanly to house yards, side yards, Quầy Cần Câu & Bến Đò
  { x1: 164, y1: 416, x2: 242, y2: 442 }, // firewood_h1
  { x1: 256, y1: 418, x2: 308, y2: 444 }, // jars_h1
  { x1: 494, y1: 420, x2: 566, y2: 448 }, // drying_rice_h1
  { x1: 572, y1: 416, x2: 644, y2: 444 }, // haystack_h1
  { x1: 696, y1: 420, x2: 752, y2: 446 }, // hibiscus_h2
  { x1: 774, y1: 420, x2: 848, y2: 448 }, // drying_chili_h2
  { x1: 1004, y1: 420, x2: 1064, y2: 446 }, // bicycle_h2
  { x1: 1196, y1: 416, x2: 1300, y2: 446 }, // clothesline_h2
  { x1: 2256, y1: 418, x2: 2368, y2: 446 }, // hibiscus_gate + jars_h3
  { x1: 2530, y1: 418, x2: 2584, y2: 446 }, // jars_h3_front
  { x1: 2762, y1: 420, x2: 2834, y2: 448 }, // drying_rice_h3
  { x1: 2968, y1: 416, x2: 3072, y2: 446 }, // clothesline_h4
  { x1: 3098, y1: 420, x2: 3158, y2: 446 }, // bicycle_h4
  { x1: 3330, y1: 416, x2: 3408, y2: 446 }, // firewood_h4
  { x1: 3554, y1: 416, x2: 3638, y2: 444 }, // haystack_h4
  { x1: 3740, y1: 418, x2: 3794, y2: 444 }, // jars_h5
  { x1: 4154, y1: 418, x2: 4262, y2: 452 }, // fish_rack_h5
  { x1: 2246, y1: 1054, x2: 2354, y2: 1090 }, // fish_rack_dock
  { x1: 4022, y1: 1038, x2: 4130, y2: 1074 }, // fish_rack_tackle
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
  const start = isXomCuiWalkable(sx, sy)
    ? { x: sx, y: sy }
    : clampWalkableTarget(sx, sy);

  if (hasLineOfSight(start, target)) {
    return { target, waypoints: [target] };
  }

  const grid = getWalkGrid();
  const findNearestWalkableCell = (wx: number, wy: number) => {
    const baseC = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(wx / GRID_STEP)));
    const baseR = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(wy / GRID_STEP)));
    if (grid[baseR * GRID_COLS + baseC] === 1) {
      return { c: baseC, r: baseR };
    }
    for (let rad = 1; rad <= 5; rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          const nc = baseC + dc;
          const nr = baseR + dr;
          if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
          if (grid[nr * GRID_COLS + nc] === 1) {
            return { c: nc, r: nr };
          }
        }
      }
    }
    return { c: baseC, r: baseR };
  };

  const scCell = findNearestWalkableCell(start.x, start.y);
  const tcCell = findNearestWalkableCell(target.x, target.y);
  const sc = scCell.c;
  const sr = scCell.r;
  const tc = tcCell.c;
  const tr = tcCell.r;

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
