import { OreId } from '../data/activityCatalogs';
import { Point2D, WorldRect } from './xomCuiWorld';

// Crisp Pixel HD Desert World ("Sa Mạc Khoáng Sản") — 2880 x 1440 (native 1440 x 720 @ 2x)
// Crisp Pixel HD Desert World ("Sa Mạc Khoáng Sản") — 2880 x 1440 (native 1440 x 720 @ 2x)
export const DESERT_NATIVE_W = 1440;
export const DESERT_NATIVE_H = 720;
export const DESERT_SCALE = 2;

export const DESERT_W = DESERT_NATIVE_W * DESERT_SCALE; // 2880
export const DESERT_H = DESERT_NATIVE_H * DESERT_SCALE; // 1440
export const DESERT_BASE_VIEW_H = 720;

export const DESERT_SPAWN: Point2D = {
  x: 1440,
  y: 820,
};

export type OreNodeSize = 'sm' | 'md' | 'lg';

export type OreNodeVisualKind =
  | 'rainbow_geode'
  | 'copper_cluster'
  | 'gold_vein'
  | 'quartz_spire'
  | 'diamond_meteor';

export interface OreNodeSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  groundY: number;
  size: OreNodeSize;
  visualKind: OreNodeVisualKind;
  affinity?: OreId;
  collisionRect: WorldRect;
  interactSpot: Point2D;
}

export type DesertDecorKind =
  | 'baobab_majestic'
  | 'baobab_gnarled'
  | 'date_palm_tall'
  | 'date_palm_lean'
  | 'saguaro_cluster'
  | 'saguaro_twin'
  | 'saguaro_tall'
  | 'barrel_cactus_cluster'
  | 'prickly_pear_lush'
  | 'agave_rosette'
  | 'shrub_sage'
  | 'shrub_bloom'
  | 'shrub_dry_thorn'
  | 'sandstone_spire'
  | 'sandstone_boulders'
  | 'desert_skull'
  | 'mine_camp';

export interface DesertDecorPlacement {
  id: string;
  kind: DesertDecorKind;
  x: number;
  y: number;
  groundY: number;
  collisionRect?: WorldRect;
}

// Oasis lagoon baked straight into ground tiles so water NEVER covers characters!
export const DESERT_OASIS = {
  cx: 2046,
  cy: 768,
  rx: 146,
  ry: 68,
  collisionRect: { x1: 1898, y1: 702, x2: 2194, y2: 834 } as WorldRect,
};

// Middle Eastern Desert Resident NPC ("Cư dân Sa mạc") inside a shaded Bedouin Desert Pavilion near Spawn Crossroads
export const DESERT_MERCHANT_NPC = {
  id: 'cu_dan_sa_mac',
  name: 'Cư dân Sa mạc',
  x: 1554,
  groundY: 748,
  collisionRect: { x1: 1474, y1: 696, x2: 1634, y2: 750 } as WorldRect,
  hitRect: { x1: 1452, y1: 568, x2: 1656, y2: 760 } as WorldRect,
  interactSpot: { x: 1554, y: 788 } as Point2D,
};

// 14 Multi-size & multi-style sparkling ore nodes scattered across canyon & dune clearings
export const DESERT_ORE_NODES: OreNodeSpec[] = [
  {
    id: 'ore_west_1',
    label: 'Khối Thạch Anh Ngũ Sắc',
    x: 410,
    y: 444,
    w: 148,
    h: 116,
    groundY: 560,
    size: 'lg',
    visualKind: 'rainbow_geode',
    collisionRect: { x1: 424, y1: 506, x2: 544, y2: 558 },
    interactSpot: { x: 484, y: 582 },
  },
  {
    id: 'ore_west_2',
    label: 'Mỏ Đá Ánh Vàng',
    x: 706,
    y: 650,
    w: 116,
    h: 94,
    groundY: 744,
    size: 'md',
    visualKind: 'gold_vein',
    affinity: 'manh_vang',
    collisionRect: { x1: 718, y1: 696, x2: 810, y2: 742 },
    interactSpot: { x: 764, y: 766 },
  },
  {
    id: 'ore_west_3',
    label: 'Cụm Đá Đồng Đỏ',
    x: 344,
    y: 948,
    w: 84,
    h: 70,
    groundY: 1018,
    size: 'sm',
    visualKind: 'copper_cluster',
    affinity: 'manh_dong',
    collisionRect: { x1: 352, y1: 980, x2: 420, y2: 1016 },
    interactSpot: { x: 386, y: 1040 },
  },
  {
    id: 'ore_south_west',
    label: 'Trụ Thạch Anh Tím',
    x: 848,
    y: 1106,
    w: 148,
    h: 116,
    groundY: 1222,
    size: 'lg',
    visualKind: 'quartz_spire',
    affinity: 'manh_thach_anh',
    collisionRect: { x1: 864, y1: 1168, x2: 982, y2: 1220 },
    interactSpot: { x: 922, y: 1246 },
  },
  {
    id: 'ore_center_north_1',
    label: 'Tảng Quặng Đa Sắc',
    x: 1138,
    y: 426,
    w: 116,
    h: 94,
    groundY: 520,
    size: 'md',
    visualKind: 'rainbow_geode',
    collisionRect: { x1: 1150, y1: 472, x2: 1242, y2: 518 },
    interactSpot: { x: 1196, y: 544 },
  },
  {
    id: 'ore_center_north_2',
    label: 'Đá Mạch Hoàng Kim',
    x: 1620,
    y: 432,
    w: 148,
    h: 116,
    groundY: 548,
    size: 'lg',
    visualKind: 'gold_vein',
    affinity: 'manh_vang',
    collisionRect: { x1: 1636, y1: 494, x2: 1752, y2: 546 },
    interactSpot: { x: 1694, y: 572 },
  },
  {
    id: 'ore_center_mid',
    label: 'Mỏ Đồng Gỉ Xanh',
    x: 1170,
    y: 730,
    w: 116,
    h: 94,
    groundY: 824,
    size: 'md',
    visualKind: 'copper_cluster',
    affinity: 'manh_dong',
    collisionRect: { x1: 1182, y1: 776, x2: 1274, y2: 822 },
    interactSpot: { x: 1228, y: 846 },
  },
  {
    id: 'ore_center_mid_sm',
    label: 'Viên Quặng Ánh Bạc',
    x: 1656,
    y: 804,
    w: 84,
    h: 70,
    groundY: 874,
    size: 'sm',
    visualKind: 'quartz_spire',
    affinity: 'manh_thach_anh',
    collisionRect: { x1: 1664, y1: 836, x2: 1732, y2: 872 },
    interactSpot: { x: 1698, y: 896 },
  },
  {
    id: 'ore_center_south',
    label: 'Mỏ Đá Thiên Thạch',
    x: 1554,
    y: 1030,
    w: 148,
    h: 116,
    groundY: 1146,
    size: 'lg',
    visualKind: 'diamond_meteor',
    affinity: 'manh_kim_cuong',
    collisionRect: { x1: 1570, y1: 1092, x2: 1686, y2: 1144 },
    interactSpot: { x: 1628, y: 1170 },
  },
  {
    id: 'ore_east_1',
    label: 'Tinh Thể Thạch Anh Hồng',
    x: 2044,
    y: 454,
    w: 116,
    h: 94,
    groundY: 548,
    size: 'md',
    visualKind: 'quartz_spire',
    affinity: 'manh_thach_anh',
    collisionRect: { x1: 2056, y1: 500, x2: 2148, y2: 546 },
    interactSpot: { x: 2102, y: 570 },
  },
  {
    id: 'ore_east_2',
    label: 'Đá Mạch Đồng Đỏ',
    x: 2376,
    y: 616,
    w: 148,
    h: 116,
    groundY: 732,
    size: 'lg',
    visualKind: 'copper_cluster',
    affinity: 'manh_dong',
    collisionRect: { x1: 2392, y1: 678, x2: 2508, y2: 730 },
    interactSpot: { x: 2450, y: 756 },
  },
  {
    id: 'ore_east_3',
    label: 'Khối Vàng Sa Mạc',
    x: 2230,
    y: 946,
    w: 84,
    h: 70,
    groundY: 1016,
    size: 'sm',
    visualKind: 'gold_vein',
    affinity: 'manh_vang',
    collisionRect: { x1: 2238, y1: 978, x2: 2306, y2: 1014 },
    interactSpot: { x: 2272, y: 1038 },
  },
  {
    id: 'ore_east_4',
    label: 'Thiên Thạch Kim Cương',
    x: 2490,
    y: 1110,
    w: 148,
    h: 116,
    groundY: 1226,
    size: 'lg',
    visualKind: 'diamond_meteor',
    affinity: 'manh_kim_cuong',
    collisionRect: { x1: 2506, y1: 1172, x2: 2622, y2: 1224 },
    interactSpot: { x: 2564, y: 1250 },
  },
  {
    id: 'ore_south_mid_sm',
    label: 'Cụm Quặng Đa Sắc Nhỏ',
    x: 548,
    y: 866,
    w: 84,
    h: 70,
    groundY: 936,
    size: 'sm',
    visualKind: 'rainbow_geode',
    collisionRect: { x1: 556, y1: 898, x2: 624, y2: 934 },
    interactSpot: { x: 590, y: 958 },
  },
];

// Rich Pixel HD Desert Props: Baobabs, Oasis Date Palms, Multi-Cactus Clusters, Barrel Cacti, Agave, Varied Shrubs & Canyon Spires
export const DESERT_DECORS: DesertDecorPlacement[] = [
  // Organic Ancient Baobab Trees (2 distinct gnarled silhouettes)
  {
    id: 'baobab_nw',
    kind: 'baobab_majestic',
    x: 138,
    y: 256,
    groundY: 504,
    collisionRect: { x1: 238, y1: 452, x2: 344, y2: 504 },
  },
  {
    id: 'baobab_mid_w',
    kind: 'baobab_gnarled',
    x: 806,
    y: 236,
    groundY: 472,
    collisionRect: { x1: 896, y1: 420, x2: 992, y2: 472 },
  },
  {
    id: 'baobab_mid_e',
    kind: 'baobab_majestic',
    x: 1756,
    y: 264,
    groundY: 512,
    collisionRect: { x1: 1856, y1: 460, x2: 1962, y2: 512 },
  },
  {
    id: 'baobab_ne',
    kind: 'baobab_gnarled',
    x: 2426,
    y: 262,
    groundY: 498,
    collisionRect: { x1: 2516, y1: 446, x2: 2612, y2: 498 },
  },
  {
    id: 'baobab_sw',
    kind: 'baobab_gnarled',
    x: 470,
    y: 998,
    groundY: 1234,
    collisionRect: { x1: 560, y1: 1182, x2: 656, y2: 1234 },
  },
  {
    id: 'baobab_se',
    kind: 'baobab_majestic',
    x: 1924,
    y: 960,
    groundY: 1208,
    collisionRect: { x1: 2024, y1: 1156, x2: 2130, y2: 1208 },
  },

  // Oasis Lush Date Palms & Shoreline Rocks (placed along the north/side bank; water itself is baked on ground!)
  {
    id: 'oasis_palm_1',
    kind: 'date_palm_tall',
    x: 1906,
    y: 508,
    groundY: 716,
    collisionRect: { x1: 1968, y1: 690, x2: 1998, y2: 720 },
  },
  {
    id: 'oasis_palm_2',
    kind: 'date_palm_lean',
    x: 1986,
    y: 522,
    groundY: 712,
    collisionRect: { x1: 2040, y1: 688, x2: 2068, y2: 716 },
  },
  {
    id: 'oasis_palm_3',
    kind: 'date_palm_tall',
    x: 2124,
    y: 536,
    groundY: 744,
    collisionRect: { x1: 2184, y1: 718, x2: 2212, y2: 748 },
  },
  {
    id: 'oasis_rocks_w',
    kind: 'sandstone_boulders',
    x: 1860,
    y: 678,
    groundY: 742,
    collisionRect: { x1: 1868, y1: 706, x2: 1930, y2: 742 },
  },
  {
    id: 'oasis_agave_e',
    kind: 'agave_rosette',
    x: 2168,
    y: 760,
    groundY: 814,
  },

  // Prospector Camp Signpost & Crate near Spawn Crossroads
  {
    id: 'mine_camp_spawn',
    kind: 'mine_camp',
    x: 1326,
    y: 644,
    groundY: 738,
    collisionRect: { x1: 1334, y1: 694, x2: 1418, y2: 738 },
  },

  // Multi-Saguaro Clusters (2–3 cacti growing together!)
  {
    id: 'saguaro_cluster_1',
    kind: 'saguaro_cluster',
    x: 214,
    y: 616,
    groundY: 764,
    collisionRect: { x1: 230, y1: 718, x2: 332, y2: 764 },
  },
  {
    id: 'saguaro_cluster_2',
    kind: 'saguaro_cluster',
    x: 1718,
    y: 576,
    groundY: 724,
    collisionRect: { x1: 1734, y1: 678, x2: 1836, y2: 724 },
  },
  {
    id: 'saguaro_cluster_3',
    kind: 'saguaro_cluster',
    x: 2594,
    y: 774,
    groundY: 922,
    collisionRect: { x1: 2610, y1: 876, x2: 2712, y2: 922 },
  },
  {
    id: 'saguaro_cluster_4',
    kind: 'saguaro_cluster',
    x: 1126,
    y: 1094,
    groundY: 1242,
    collisionRect: { x1: 1142, y1: 1196, x2: 1244, y2: 1242 },
  },

  // Twin-Stem Saguaros (2 cacti together)
  {
    id: 'saguaro_twin_1',
    kind: 'saguaro_twin',
    x: 616,
    y: 382,
    groundY: 516,
    collisionRect: { x1: 632, y1: 478, x2: 700, y2: 516 },
  },
  {
    id: 'saguaro_twin_2',
    kind: 'saguaro_twin',
    x: 2290,
    y: 368,
    groundY: 502,
    collisionRect: { x1: 2306, y1: 464, x2: 2374, y2: 502 },
  },
  {
    id: 'saguaro_twin_3',
    kind: 'saguaro_twin',
    x: 256,
    y: 1106,
    groundY: 1240,
    collisionRect: { x1: 272, y1: 1202, x2: 340, y2: 1240 },
  },

  // Classic Single Grand Saguaros
  {
    id: 'saguaro_tall_1',
    kind: 'saguaro_tall',
    x: 1364,
    y: 432,
    groundY: 574,
    collisionRect: { x1: 1384, y1: 534, x2: 1432, y2: 574 },
  },
  {
    id: 'saguaro_tall_2',
    kind: 'saguaro_tall',
    x: 916,
    y: 742,
    groundY: 884,
    collisionRect: { x1: 936, y1: 844, x2: 984, y2: 884 },
  },
  {
    id: 'saguaro_tall_3',
    kind: 'saguaro_tall',
    x: 1758,
    y: 1126,
    groundY: 1268,
    collisionRect: { x1: 1778, y1: 1228, x2: 1826, y2: 1268 },
  },
  {
    id: 'saguaro_tall_4',
    kind: 'saguaro_tall',
    x: 2634,
    y: 502,
    groundY: 644,
    collisionRect: { x1: 2654, y1: 604, x2: 2702, y2: 644 },
  },

  // Golden Barrel Cactus Clusters ("Xương rồng cầu tròn gai vàng")
  {
    id: 'barrel_1',
    kind: 'barrel_cactus_cluster',
    x: 492,
    y: 774,
    groundY: 840,
    collisionRect: { x1: 502, y1: 806, x2: 572, y2: 840 },
  },
  {
    id: 'barrel_2',
    kind: 'barrel_cactus_cluster',
    x: 1308,
    y: 896,
    groundY: 962,
    collisionRect: { x1: 1318, y1: 928, x2: 1388, y2: 962 },
  },
  {
    id: 'barrel_3',
    kind: 'barrel_cactus_cluster',
    x: 2292,
    y: 760,
    groundY: 826,
    collisionRect: { x1: 2302, y1: 792, x2: 2372, y2: 826 },
  },
  {
    id: 'barrel_4',
    kind: 'barrel_cactus_cluster',
    x: 2368,
    y: 1188,
    groundY: 1254,
    collisionRect: { x1: 2378, y1: 1220, x2: 2448, y2: 1254 },
  },

  // Lush Multi-Pad Prickly Pear Cacti
  {
    id: 'pear_1',
    kind: 'prickly_pear_lush',
    x: 1004,
    y: 552,
    groundY: 626,
    collisionRect: { x1: 1014, y1: 590, x2: 1076, y2: 626 },
  },
  {
    id: 'pear_2',
    kind: 'prickly_pear_lush',
    x: 1842,
    y: 556,
    groundY: 630,
    collisionRect: { x1: 1852, y1: 594, x2: 1914, y2: 630 },
  },
  {
    id: 'pear_3',
    kind: 'prickly_pear_lush',
    x: 722,
    y: 980,
    groundY: 1054,
    collisionRect: { x1: 732, y1: 1018, x2: 794, y2: 1054 },
  },
  {
    id: 'pear_4',
    kind: 'prickly_pear_lush',
    x: 2546,
    y: 996,
    groundY: 1070,
    collisionRect: { x1: 2556, y1: 1034, x2: 2618, y2: 1070 },
  },

  // Spiky Desert Agave / Yucca Rosettes
  {
    id: 'agave_1',
    kind: 'agave_rosette',
    x: 340,
    y: 534,
    groundY: 592,
  },
  {
    id: 'agave_2',
    kind: 'agave_rosette',
    x: 1234,
    y: 586,
    groundY: 644,
  },
  {
    id: 'agave_3',
    kind: 'agave_rosette',
    x: 1470,
    y: 912,
    groundY: 970,
  },
  {
    id: 'agave_4',
    kind: 'agave_rosette',
    x: 2214,
    y: 586,
    groundY: 644,
  },
  {
    id: 'agave_5',
    kind: 'agave_rosette',
    x: 980,
    y: 1228,
    groundY: 1286,
  },

  // Tall Stratified Sandstone Spires & Multi-Rock Clusters
  {
    id: 'spire_1',
    kind: 'sandstone_spire',
    x: 1464,
    y: 332,
    groundY: 452,
    collisionRect: { x1: 1476, y1: 404, x2: 1554, y2: 452 },
  },
  {
    id: 'spire_2',
    kind: 'sandstone_spire',
    x: 2456,
    y: 800,
    groundY: 920,
    collisionRect: { x1: 2468, y1: 872, x2: 2546, y2: 920 },
  },
  {
    id: 'boulder_1',
    kind: 'sandstone_boulders',
    x: 748,
    y: 876,
    groundY: 940,
    collisionRect: { x1: 756, y1: 904, x2: 834, y2: 940 },
  },
  {
    id: 'boulder_2',
    kind: 'sandstone_boulders',
    x: 196,
    y: 840,
    groundY: 904,
    collisionRect: { x1: 204, y1: 868, x2: 282, y2: 904 },
  },
  {
    id: 'boulder_3',
    kind: 'sandstone_boulders',
    x: 2158,
    y: 1126,
    groundY: 1190,
    collisionRect: { x1: 2166, y1: 1154, x2: 2244, y2: 1190 },
  },

  // Weathered Steer Skulls
  {
    id: 'skull_1',
    kind: 'desert_skull',
    x: 1072,
    y: 946,
    groundY: 992,
    collisionRect: { x1: 1080, y1: 964, x2: 1130, y2: 992 },
  },
  {
    id: 'skull_2',
    kind: 'desert_skull',
    x: 2042,
    y: 1216,
    groundY: 1262,
    collisionRect: { x1: 2050, y1: 1234, x2: 2100, y2: 1262 },
  },

  // Diverse Desert Bushes: Dusty Sagebrush, Flowering Desert Scrub & Dry Thornbushes
  { id: 'shrub_s1', kind: 'shrub_sage', x: 564, y: 530, groundY: 574 },
  { id: 'shrub_b1', kind: 'shrub_bloom', x: 642, y: 572, groundY: 616 },
  { id: 'shrub_d1', kind: 'shrub_dry_thorn', x: 438, y: 696, groundY: 738 },
  { id: 'shrub_s2', kind: 'shrub_sage', x: 874, y: 544, groundY: 588 },
  { id: 'shrub_d2', kind: 'shrub_dry_thorn', x: 986, y: 1018, groundY: 1060 },
  { id: 'shrub_b2', kind: 'shrub_bloom', x: 1120, y: 648, groundY: 692 },
  { id: 'shrub_s3', kind: 'shrub_sage', x: 1716, y: 742, groundY: 786 },
  { id: 'shrub_b3', kind: 'shrub_bloom', x: 1742, y: 868, groundY: 912 },
  { id: 'shrub_d3', kind: 'shrub_dry_thorn', x: 1796, y: 690, groundY: 732 },
  { id: 'shrub_s4', kind: 'shrub_sage', x: 1872, y: 846, groundY: 890 },
  { id: 'shrub_b4', kind: 'shrub_bloom', x: 2212, y: 864, groundY: 908 },
  { id: 'shrub_d4', kind: 'shrub_dry_thorn', x: 2258, y: 492, groundY: 534 },
  { id: 'shrub_s5', kind: 'shrub_sage', x: 2568, y: 688, groundY: 732 },
  { id: 'shrub_b5', kind: 'shrub_bloom', x: 668, y: 1224, groundY: 1268 },
  { id: 'shrub_d5', kind: 'shrub_dry_thorn', x: 1368, y: 1222, groundY: 1264 },
  { id: 'shrub_s6', kind: 'shrub_sage', x: 1502, y: 1236, groundY: 1280 },
  { id: 'shrub_b6', kind: 'shrub_bloom', x: 2380, y: 970, groundY: 1014 },
  { id: 'shrub_d6', kind: 'shrub_dry_thorn', x: 280, y: 444, groundY: 486 },
];

export const DESERT_OBSTACLES: WorldRect[] = [
  // Outer desert canyon borders
  { x1: 0, y1: 0, x2: 110, y2: DESERT_H },
  { x1: DESERT_W - 110, y1: 0, x2: DESERT_W, y2: DESERT_H },
  // Northern Red Mesa Cliff Wall
  { x1: 0, y1: 0, x2: DESERT_W, y2: 332 },
  // Southern Canyon Ridge
  { x1: 0, y1: DESERT_H - 96, x2: DESERT_W, y2: DESERT_H },
  // Baked Oasis water collision
  DESERT_OASIS.collisionRect,
  DESERT_MERCHANT_NPC.collisionRect,
  // All ore nodes
  ...DESERT_ORE_NODES.map((n) => n.collisionRect),
  // Decor obstacles
  ...DESERT_DECORS.flatMap((d) => (d.collisionRect ? [d.collisionRect] : [])),
];

function pointInRect(x: number, y: number, r: WorldRect): boolean {
  return x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
}

export function isDesertWalkable(x: number, y: number): boolean {
  if (x < 114 || x > DESERT_W - 114 || y < 336 || y > DESERT_H - 100) {
    return false;
  }
  for (const obs of DESERT_OBSTACLES) {
    if (pointInRect(x, y, obs)) return false;
  }
  return true;
}

const GRID_STEP = 20;
const GRID_COLS = Math.ceil(DESERT_W / GRID_STEP);
const GRID_ROWS = Math.ceil(DESERT_H / GRID_STEP);

let cachedWalkGrid: Uint8Array | null = null;

function getWalkGrid(): Uint8Array {
  if (cachedWalkGrid) return cachedWalkGrid;
  const grid = new Uint8Array(GRID_COLS * GRID_ROWS);
  for (let r = 0; r < GRID_ROWS; r++) {
    const cy = r * GRID_STEP + GRID_STEP * 0.5;
    for (let c = 0; c < GRID_COLS; c++) {
      const cx = c * GRID_STEP + GRID_STEP * 0.5;
      grid[r * GRID_COLS + c] = isDesertWalkable(cx, cy) ? 1 : 0;
    }
  }
  cachedWalkGrid = grid;
  return grid;
}

export function clampDesertTarget(tx: number, ty: number): Point2D {
  const cx = Math.max(118, Math.min(DESERT_W - 118, tx));
  const cy = Math.max(340, Math.min(DESERT_H - 104, ty));
  if (isDesertWalkable(cx, cy)) return { x: cx, y: cy };

  for (let rad = 10; rad <= 260; rad += 12) {
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const nx = cx + Math.cos(ang) * rad;
      const ny = cy + Math.sin(ang) * rad;
      if (isDesertWalkable(nx, ny)) {
        return { x: Math.round(nx), y: Math.round(ny) };
      }
    }
  }
  return { x: DESERT_SPAWN.x, y: DESERT_SPAWN.y };
}

function hasLineOfSight(a: Point2D, b: Point2D): boolean {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(1, Math.ceil(dist / 10));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isDesertWalkable(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) {
      return false;
    }
  }
  return true;
}

export function findDesertPath(
  sx: number,
  sy: number,
  rawTx: number,
  rawTy: number
): { target: Point2D; waypoints: Point2D[] } {
  const target = clampDesertTarget(rawTx, rawTy);
  const start = isDesertWalkable(sx, sy)
    ? { x: sx, y: sy }
    : clampDesertTarget(sx, sy);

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
