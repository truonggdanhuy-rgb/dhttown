import { LOT6_OBSTACLES } from './xomCuiLotProps';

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

// Crisp procedural pixel-art Thị Trấn world (4334 x 1450)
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
  doorHitRect: WorldRect;
}

// Upgraded Town Shops filling the West & East Commercial Rows logically with clean spacing
export const XOM_CUI_SHOPS: VillageShopSpec[] = [
  {
    id: 'tram_thu_cung',
    name: 'Trạm Thú Cưng',
    x: 536,
    y: 436,
    w: 424,
    h: 248,
    groundY: 684,
    apronRect: { x1: 530, y1: 680, x2: 966, y2: 768 },
    collisionRect: { x1: 544, y1: 562, x2: 954, y2: 682 },
    doorHitRect: { x1: 578, y1: 598, x2: 626, y2: 678 },
  },
  {
    id: 'tiem_do_choi',
    name: 'Đồ Chơi & Phụ Kiện',
    x: 1106,
    y: 472,
    w: 304,
    h: 212,
    groundY: 684,
    apronRect: { x1: 1100, y1: 680, x2: 1412, y2: 768 },
    collisionRect: { x1: 1114, y1: 558, x2: 1396, y2: 682 },
    doorHitRect: { x1: 1139, y1: 594, x2: 1187, y2: 678 },
  },
  {
    id: 'tiem_toc_chi_hai',
    name: 'Tiệm Tóc Chị Hai',
    x: 2278,
    y: 432,
    w: 324,
    h: 252,
    groundY: 684,
    apronRect: { x1: 2270, y1: 680, x2: 2610, y2: 768 },
    collisionRect: { x1: 2286, y1: 556, x2: 2594, y2: 682 },
    doorHitRect: { x1: 2321, y1: 592, x2: 2375, y2: 678 },
  },
  {
    id: 'sai_gon_tan_thoi',
    name: 'Tiệm Quần Áo Sài Gòn Tân Thời',
    x: 2790,
    y: 468,
    w: 336,
    h: 216,
    groundY: 684,
    apronRect: { x1: 2784, y1: 680, x2: 3254, y2: 768 },
    collisionRect: { x1: 2800, y1: 558, x2: 3116, y2: 682 },
    doorHitRect: { x1: 2931, y1: 612, x2: 2985, y2: 676 },
  },
  {
    id: 'tram_y_te',
    name: 'Trạm Y Tế',
    x: 3264,
    y: 468,
    w: 352,
    h: 216,
    groundY: 684,
    apronRect: { x1: 3254, y1: 680, x2: 3626, y2: 768 },
    collisionRect: { x1: 3272, y1: 556, x2: 3608, y2: 682 },
    doorHitRect: { x1: 3402, y1: 602, x2: 3478, y2: 676 },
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
    doorHitRect: { x1: 3780, y1: 1010, x2: 3920, y2: 1072 },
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

export const PARK_GATE_INTERACT = {
  x: CONG_LANG_POS.cx,
  y: 418,
  triggerRadius: 165,
};

export const CAY_DA_POS = {
  cx: 1472,
  topY: 88,
  trunkGroundY: 446,
};

export const MIEU_POS = {
  cx: 1776,
  topY: 136,
  groundY: 448,
};

// Cleared empty zoned plots reserved for future village construction (Lots 1..7)
export interface EmptyPlotSpec {
  id: string;
  lotNumber: number;
  cx: number;
  groundY: number;
  collisionRect: WorldRect;
}

export const XOM_CUI_EMPTY_LOTS: EmptyPlotSpec[] = [
  {
    id: 'lot_7',
    lotNumber: 7,
    cx: 3442,
    groundY: 968,
    collisionRect: { x1: 3418, y1: 942, x2: 3466, y2: 972 },
  },
];

// Lot 1: Grand Storybook Egg Dome Building ("Trạm Trứng") + Giant Cracked Hatching Chick Sculpture
export const EGG_STATION_STALL = {
  id: 'tram_trung',
  name: 'Trạm Trứng',
  x: 3734,
  y: 404,
  w: 296,
  h: 280,
  groundY: 684,
  apronRect: { x1: 3692, y1: 676, x2: 4228, y2: 764 } as WorldRect,
  collisionRect: { x1: 3748, y1: 562, x2: 4016, y2: 682 } as WorldRect,
  interactSpot: { x: 3882, y: 716 } as Point2D,
};

export const EGG_CHICK_SCULPTURE = {
  id: 'tram_trung_chick',
  x: 4014,
  y: 506,
  w: 176,
  h: 178,
  groundY: 684,
  collisionRect: { x1: 4032, y1: 604, x2: 4172, y2: 682 } as WorldRect,
};

// No ponds on numbered lots (kept empty for future builds)
export const XOM_CUI_PONDS: WorldRect[] = [];

// Upgraded Pixel HD Blacksmith Forge ("Lò Rèn") in the SW built plot with generous front brick courtyard
export const FORGE_STALL = {
  x: 102,
  y: 838,
  w: 296,
  h: 176,
  groundY: 1014,
  hitRect: { x1: 212, y1: 922, x2: 328, y2: 1006 } as WorldRect,
  collisionRect: { x1: 112, y1: 912, x2: 388, y2: 1012 } as WorldRect,
  interactSpot: { x: 250, y: 1048 } as Point2D,
};

// Lot 5 Grand 2-Story Imperial Relic Upgrade Pavilion ("Quầy Nâng Cấp")
export const UPGRADE_STALL = {
  x: 2259,
  y: 764,
  w: 364,
  h: 248,
  groundY: 1012,
  hitRect: { x1: 2375, y1: 892, x2: 2507, y2: 1008 } as WorldRect,
  collisionRect: { x1: 2271, y1: 904, x2: 2611, y2: 1010 } as WorldRect,
  interactSpot: { x: 2441, y: 1048 } as Point2D,
};

// Unified Furniture Boutique ("Tiệm Nội Thất") positioned cleanly to the left of Trạm Thú Cưng
export const FURNITURE_STORE_STALL = {
  x: 124,
  y: 468,
  w: 264,
  h: 216,
  groundY: 684,
  apronRect: { x1: 86, y1: 680, x2: 416, y2: 768 } as WorldRect,
  hitRect: { x1: 140, y1: 572, x2: 372, y2: 682 } as WorldRect,
  collisionRect: { x1: 132, y1: 558, x2: 380, y2: 682 } as WorldRect,
  interactSpot: { x: 256, y: 714 } as Point2D,
};

// Lot 2: 2000s Saigon 2-story Modern Showroom ("Showroom · Thú Cưỡi")
export const SHOWROOM_STALL = {
  x: 562,
  y: 776,
  w: 356,
  h: 236,
  groundY: 1012,
  hitRect: { x1: 697, y1: 912, x2: 757, y2: 1004 } as WorldRect,
  collisionRect: { x1: 576, y1: 874, x2: 878, y2: 1010 } as WorldRect,
  interactSpot: { x: 727, y: 1048 } as Point2D,
};

// Lot 3: Pixel HD White 1-Story Luxury Japanese Boutique ("Sanrio Store") with side Melody sign & walk-in doors
export const SANRIO_STORE_STALL = {
  x: 1094,
  y: 816,
  w: 332,
  h: 196,
  groundY: 1012,
  doorCenterX: 1259,
  doorY: 1010,
  hitRect: { x1: 1232, y1: 900, x2: 1286, y2: 1010 } as WorldRect,
  doorTriggerRect: { x1: 1234, y1: 990, x2: 1284, y2: 1014 } as WorldRect,
  collisionRects: [
    { x1: 1116, y1: 904, x2: 1233, y2: 1010 } as WorldRect,
    { x1: 1233, y1: 904, x2: 1285, y2: 990 } as WorldRect,
    { x1: 1285, y1: 904, x2: 1400, y2: 1010 } as WorldRect,
  ],
  interactSpot: { x: 1259, y: 1002 } as Point2D,
  exitSpawn: { x: 1259, y: 1054 } as Point2D,
};

// Lot 4: Pixel HD 1-Story European Bistro ("Quán Xá") with Chef's Hat roof & walk-in doors
export const RESTAURANT_STALL = {
  x: 1658,
  y: 792,
  w: 332,
  h: 220,
  groundY: 1012,
  doorCenterX: 1824,
  doorY: 1010,
  hitRect: { x1: 1796, y1: 898, x2: 1852, y2: 1010 } as WorldRect,
  doorTriggerRect: { x1: 1798, y1: 990, x2: 1850, y2: 1014 } as WorldRect,
  collisionRects: [
    { x1: 1676, y1: 904, x2: 1797, y2: 1010 } as WorldRect,
    { x1: 1797, y1: 904, x2: 1851, y2: 990 } as WorldRect,
    { x1: 1851, y1: 904, x2: 1972, y2: 1010 } as WorldRect,
  ],
  interactSpot: { x: 1824, y: 1002 } as Point2D,
  exitSpawn: { x: 1824, y: 1054 } as Point2D,
};

// Large Cáo Thị Notice Board ("Đơn hàng Thị Trấn") in the cleared plaza in front of Cái Miễu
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

// Laden Village Oxcart ("Xe bò chở hàng") beside the Cáo Thị board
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

// Sittable Pixel HD Parasol Lounge Chair on right lawn of Tiệm Tóc Chị Hai
export const HAIR_SALON_SEAT = {
  x: 2602,
  y: 536,
  w: 92,
  h: 150,
  groundY: 680,
  hitRect: { x1: 2594, y1: 536, x2: 2698, y2: 686 } as WorldRect,
  collisionRect: { x1: 2610, y1: 626, x2: 2682, y2: 672 } as WorldRect,
  seatSpot: { x: 2646, y: 682 } as Point2D,
};

// Full visual footprints of town buildings so clicking roofs/walls (outside doors) never walks behind architecture
export const XOM_CUI_BUILDING_BODIES: WorldRect[] = [
  ...XOM_CUI_SHOPS.map((s) => ({
    x1: s.x,
    y1: s.y,
    x2: s.x + s.w,
    y2: s.groundY,
  })),
  {
    x1: FORGE_STALL.x,
    y1: FORGE_STALL.y,
    x2: FORGE_STALL.x + FORGE_STALL.w,
    y2: FORGE_STALL.groundY,
  },
  {
    x1: FURNITURE_STORE_STALL.x,
    y1: FURNITURE_STORE_STALL.y,
    x2: FURNITURE_STORE_STALL.x + FURNITURE_STORE_STALL.w,
    y2: FURNITURE_STORE_STALL.groundY,
  },
  {
    x1: SHOWROOM_STALL.x,
    y1: SHOWROOM_STALL.y,
    x2: SHOWROOM_STALL.x + SHOWROOM_STALL.w,
    y2: SHOWROOM_STALL.groundY,
  },
  {
    x1: SANRIO_STORE_STALL.x,
    y1: SANRIO_STORE_STALL.y,
    x2: SANRIO_STORE_STALL.x + SANRIO_STORE_STALL.w,
    y2: SANRIO_STORE_STALL.groundY,
  },
  {
    x1: RESTAURANT_STALL.x,
    y1: RESTAURANT_STALL.y,
    x2: RESTAURANT_STALL.x + RESTAURANT_STALL.w,
    y2: RESTAURANT_STALL.groundY,
  },
  {
    x1: UPGRADE_STALL.x,
    y1: UPGRADE_STALL.y,
    x2: UPGRADE_STALL.x + UPGRADE_STALL.w,
    y2: UPGRADE_STALL.groundY,
  },
  // Tháp Truyền Hình & Cổng Công Viên pillars/roof (arch walkway at 2080..2256 remains walkable)
  { x1: 1712, y1: MIEU_POS.topY, x2: 1840, y2: MIEU_POS.groundY + 8 },
  { x1: 1960, y1: CONG_LANG_POS.topY, x2: 2376, y2: 338 },
  { x1: 1966, y1: 338, x2: 2080, y2: 458 },
  { x1: 2256, y1: 338, x2: 2370, y2: 458 },
];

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

  // Upgraded Lò Rèn, Tiệm Nội Thất, Showroom (Lot 2), Sanrio Store (Lot 3), Quầy Nâng Cấp (Lot 5) & All 6 Village Shops
  FORGE_STALL.collisionRect,
  FURNITURE_STORE_STALL.collisionRect,
  SHOWROOM_STALL.collisionRect,
  ...SANRIO_STORE_STALL.collisionRects,
  ...RESTAURANT_STALL.collisionRects,
  UPGRADE_STALL.collisionRect,
  ...XOM_CUI_SHOPS.map((s) => s.collisionRect),

  // Cleared Miễu Plaza: Bảng Cáo Thị Đơn Hàng Thị Trấn & Xe Bò Chở Hàng
  XOM_CUI_ORDER_BOARD.collisionRect,
  XOM_CUI_OXCART.collisionRect,
  HAIR_SALON_SEAT.collisionRect,

  // Numbered empty lot wooden signposts (Lô số 1, 7) & Lot 6 Cosplay Harbor Bay
  ...XOM_CUI_EMPTY_LOTS.map((l) => l.collisionRect),
  ...LOT6_OBSTACLES,

  // Built-lot & riverside greenery / props (NEVER inside Lots 1, 3, 4, 6, 7!)
  // Lot 2 (Showroom) left Sakura tree, right display bike & landscaped plaza decor
  { x1: 500, y1: 936, x2: 576, y2: 1010 }, // cherry_blossom_showroom_l
  { x1: 924, y1: 914, x2: 994, y2: 952 }, // showroom_bamboo_r
  { x1: 918, y1: 984, x2: 974, y2: 1012 }, // showroom_bicycle_r
  { x1: 472, y1: 1054, x2: 498, y2: 1080 }, // lantern_showroom_l
  { x1: 514, y1: 1044, x2: 594, y2: 1076 }, // showroom_flower_l
  { x1: 604, y1: 1052, x2: 650, y2: 1078 }, // showroom_daisy_l
  { x1: 804, y1: 1052, x2: 850, y2: 1078 }, // showroom_daisy_r
  { x1: 864, y1: 1044, x2: 944, y2: 1076 }, // showroom_flower_r
  { x1: 964, y1: 1054, x2: 990, y2: 1080 }, // lantern_showroom_r

  // Lot 3 (Sanrio Store) Japanese street decor (Sakura tree, Vending machine, Tōrō lanterns, Welcome stand, Postbox & planters)
  { x1: 1068, y1: 942, x2: 1116, y2: 1010 }, // sanrio_sakura_l
  { x1: 1408, y1: 966, x2: 1456, y2: 1010 }, // sanrio_vending_r
  { x1: 1070, y1: 1048, x2: 1106, y2: 1080 }, // sanrio_toro_l
  { x1: 1114, y1: 1046, x2: 1172, y2: 1078 }, // sanrio_planter_l
  { x1: 1180, y1: 1042, x2: 1212, y2: 1068 }, // sanrio_board_l
  { x1: 1306, y1: 1042, x2: 1334, y2: 1068 }, // sanrio_postbox_r
  { x1: 1344, y1: 1046, x2: 1404, y2: 1078 }, // sanrio_planter_r
  { x1: 1412, y1: 1048, x2: 1448, y2: 1080 }, // sanrio_toro_r

  // Lot 4 (Quán Xá) symmetric European patio table sets, menu easel & flanking Phượng/Bàng trees
  { x1: 1650, y1: 1040, x2: 1744, y2: 1078 }, // restaurant_patio_set_l
  { x1: 1758, y1: 1038, x2: 1790, y2: 1072 }, // restaurant_menu_l
  { x1: 1904, y1: 1040, x2: 1998, y2: 1078 }, // restaurant_patio_set_r
  { x1: 1564, y1: 938, x2: 1610, y2: 974 }, // restaurant_phuong_l trunk
  { x1: 2076, y1: 982, x2: 2130, y2: 1018 }, // restaurant_bang_r trunk

  // Lot 5 (Quầy Nâng Cấp) flanking Pixel HD ore displays, hibiscus shrubs & bronze fire braziers
  { x1: 2184, y1: 874, x2: 2258, y2: 916 }, // upgrade_ore_rack_l
  { x1: 2188, y1: 954, x2: 2250, y2: 988 }, // upgrade_flower_l
  { x1: 2212, y1: 1036, x2: 2254, y2: 1078 }, // upgrade_brazier_l
  { x1: 2258, y1: 1054, x2: 2286, y2: 1076 }, // upgrade_daisy_l
  { x1: 2628, y1: 874, x2: 2702, y2: 916 }, // upgrade_ore_rack_r
  { x1: 2624, y1: 954, x2: 2686, y2: 988 }, // upgrade_flower_r
  { x1: 2628, y1: 1036, x2: 2670, y2: 1078 }, // upgrade_brazier_r
  { x1: 2594, y1: 1054, x2: 2622, y2: 1076 }, // upgrade_daisy_r

  // Lò Rèn SW built plot bamboo, hibiscus & quenching water jars
  { x1: 76, y1: 984, x2: 126, y2: 1012 },
  { x1: 80, y1: 1054, x2: 140, y2: 1078 },
  { x1: 368, y1: 984, x2: 416, y2: 1012 },
  { x1: 372, y1: 1054, x2: 416, y2: 1078 },

  // Tiệm Nội Thất (left of Trạm Thú Cưng) lush trees, outdoor lounge bench/lamp & front planters
  { x1: 82, y1: 604, x2: 124, y2: 682 }, // furniture_store_tree_l
  { x1: 382, y1: 592, x2: 418, y2: 682 }, // furniture_store_tree_r
  { x1: 88, y1: 718, x2: 148, y2: 758 }, // furniture_store_lounge_l
  { x1: 164, y1: 734, x2: 204, y2: 756 }, // furniture_store_planter_l
  { x1: 308, y1: 734, x2: 348, y2: 756 }, // furniture_store_planter_r
  { x1: 364, y1: 718, x2: 416, y2: 758 }, // furniture_store_display_r

  // Pet Station Phượng tree, stone rockery lantern, side greenery & flower trellis (blocking behind tall canopy)
  { x1: 454, y1: 560, x2: 536, y2: 758 },
  { x1: 954, y1: 608, x2: 1016, y2: 634 },
  { x1: 962, y1: 646, x2: 1012, y2: 684 },
  { x1: 954, y1: 722, x2: 1012, y2: 754 },

  // Đồ Chơi & Phụ Kiện surrounding balloons, Giraffe mascot, pinwheels & accessory stands
  { x1: 1058, y1: 642, x2: 1112, y2: 686 }, // toy_balloons_left
  { x1: 1330, y1: 706, x2: 1388, y2: 744 }, // toy_giraffe_mascot
  { x1: 1396, y1: 650, x2: 1464, y2: 696 }, // toy_pinwheels_right
  { x1: 1398, y1: 718, x2: 1460, y2: 758 }, // toy_balloons_right

  // Miễu plaza side greenery, crates/sacks beside Order Board & stone rockery lantern
  { x1: 1504, y1: 724, x2: 1554, y2: 756 },
  { x1: 1498, y1: 666, x2: 1562, y2: 702 },
  { x1: 1748, y1: 672, x2: 1798, y2: 702 },
  { x1: 2068, y1: 582, x2: 2134, y2: 608 },
  { x1: 2068, y1: 650, x2: 2138, y2: 684 },

  // Hair salon Cherry Blossom tree (left), Sittable Parasol Seat (right) & front flower beds
  { x1: 2206, y1: 556, x2: 2278, y2: 684 },
  { x1: 2202, y1: 726, x2: 2280, y2: 756 },
  { x1: 2612, y1: 726, x2: 2688, y2: 756 },

  // Sài Gòn Tân Thời bamboo, trellis, side flowers & vintage bicycle (clear of East 1 lane)
  { x1: 2736, y1: 568, x2: 2790, y2: 628 },
  { x1: 2736, y1: 648, x2: 2790, y2: 684 },
  { x1: 2736, y1: 724, x2: 2788, y2: 756 },
  { x1: 3112, y1: 572, x2: 3182, y2: 632 },
  { x1: 3128, y1: 646, x2: 3178, y2: 684 },
  { x1: 3116, y1: 724, x2: 3184, y2: 756 },

  // Clinic Bằng Lăng purple tree (left), Pixel HD Cây Bàng (right), Trạm Trứng (Lot 1) & Quầy Cần Câu yard
  { x1: 3608, y1: 556, x2: 3662, y2: 684 },
  EGG_STATION_STALL.collisionRect,
  EGG_CHICK_SCULPTURE.collisionRect,
  { x1: 3690, y1: 636, x2: 3732, y2: 682 }, // egg_sakura_l trunk
  { x1: 4186, y1: 636, x2: 4230, y2: 682 }, // egg_sakura_r trunk
  { x1: 3692, y1: 734, x2: 3818, y2: 760 }, // egg_fence_front_l
  { x1: 3946, y1: 734, x2: 4224, y2: 760 }, // egg_fence_front_r
  { x1: 3204, y1: 556, x2: 3268, y2: 684 },
  { x1: 3210, y1: 718, x2: 3262, y2: 754 },
  { x1: 3612, y1: 722, x2: 3660, y2: 754 },
  { x1: 3722, y1: 866, x2: 3802, y2: 900 }, // fruit_stall_tackle
  { x1: 3832, y1: 874, x2: 3956, y2: 916 }, // horizontal_rod_rack_tackle
  { x1: 3998, y1: 886, x2: 4108, y2: 930 }, // fish_rack_tackle_ne
  { x1: 3706, y1: 1044, x2: 3754, y2: 1074 },
  { x1: 3708, y1: 984, x2: 3750, y2: 1014 },
  { x1: 4134, y1: 920, x2: 4248, y2: 1046 }, // Cây Liễu Ven Sông Đông
  { x1: 4190, y1: 1048, x2: 4246, y2: 1076 }, // hibiscus_tackle_e
  { x1: 4022, y1: 1038, x2: 4130, y2: 1074 }, // fish_rack_tackle

  // Riverside bank flora (low sedges along shore, south of Promenade)
  { x1: 690, y1: 1138, x2: 744, y2: 1154 },
  { x1: 1190, y1: 1138, x2: 1244, y2: 1154 },
  { x1: 2790, y1: 1138, x2: 2844, y2: 1154 },
  { x1: 3256, y1: 1138, x2: 3310, y2: 1154 },

  // Countryside props anchored cleanly to house front yards, Cái Miễu & Giếng Làng Đá Ong
  { x1: 164, y1: 416, x2: 242, y2: 442 }, // firewood_h1
  { x1: 256, y1: 418, x2: 308, y2: 444 }, // jars_h1
  { x1: 416, y1: 416, x2: 486, y2: 448 }, // flower_patch_h1
  { x1: 494, y1: 420, x2: 566, y2: 448 }, // drying_rice_h1
  { x1: 572, y1: 416, x2: 644, y2: 444 }, // haystack_h1
  { x1: 696, y1: 420, x2: 752, y2: 446 }, // hibiscus_h2
  { x1: 774, y1: 420, x2: 848, y2: 448 }, // drying_chili_h2
  { x1: 926, y1: 416, x2: 996, y2: 448 }, // flower_patch_h2_front
  { x1: 1004, y1: 420, x2: 1064, y2: 446 }, // bicycle_h2
  { x1: 1196, y1: 416, x2: 1300, y2: 446 }, // clothesline_h2
  { x1: 1296, y1: 416, x2: 1378, y2: 454 }, // trellis_h2_gate
  { x1: 1618, y1: 428, x2: 1656, y2: 458 }, // areca_mieu_r
  { x1: 1948, y1: 418, x2: 2016, y2: 456 }, // park_tiger_statue_l
  { x1: 2352, y1: 418, x2: 2420, y2: 456 }, // park_tiger_statue_r
  { x1: 2530, y1: 418, x2: 2584, y2: 446 }, // jars_h3_front
  { x1: 2682, y1: 416, x2: 2758, y2: 448 }, // flower_patch_h3
  { x1: 2762, y1: 420, x2: 2834, y2: 448 }, // drying_rice_h3
  { x1: 2968, y1: 416, x2: 3072, y2: 446 }, // clothesline_h4
  { x1: 3098, y1: 420, x2: 3158, y2: 446 }, // bicycle_h4
  { x1: 3250, y1: 416, x2: 3320, y2: 448 }, // flower_patch_h4
  { x1: 3330, y1: 416, x2: 3408, y2: 446 }, // firewood_h4
  { x1: 3554, y1: 416, x2: 3638, y2: 444 }, // haystack_h4
  { x1: 3638, y1: 416, x2: 3688, y2: 444 }, // hibiscus_h5
  { x1: 3740, y1: 418, x2: 3794, y2: 444 }, // jars_h5
  { x1: 3952, y1: 416, x2: 4022, y2: 446 }, // drying_chili_h5
  { x1: 4154, y1: 418, x2: 4262, y2: 452 }, // fish_rack_h5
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
