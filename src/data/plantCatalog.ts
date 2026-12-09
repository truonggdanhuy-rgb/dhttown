export type PlantId =
  | 'huong_duong'
  | 'bong'
  | 'dau'
  | 'ho_lo'
  | 'tre_xanh'
  | 'cam_tu_cau'
  | 'kim_tien'
  | 'tao'
  | 'oai_huong'
  | 'lua_mi'
  | 'ca_rot'
  | 'ngo_vang'
  | 'ca_chua'
  | 'bi_do'
  | 'dua_hau';

export interface PlantCatalogItem {
  id: PlantId;
  name: string;
  seedPrice: number;
  growMs: number;
  sellPrice: number;
  sparkleColors: [string, string];
  accentHex: string;
}

export interface PlantedCropState {
  plantId: PlantId;
  plantedAt: number;
}

export const PLANT_CATALOG: PlantCatalogItem[] = [
  {
    id: 'lua_mi',
    name: 'Lúa Mì',
    seedPrice: 2,
    growMs: 25_000,
    sellPrice: 5,
    sparkleColors: ['#FDE047', '#FEF9C3'],
    accentHex: '#CA8A04',
  },
  {
    id: 'bong',
    name: 'Bông',
    seedPrice: 2,
    growMs: 25_000,
    sellPrice: 5,
    sparkleColors: ['#FFFFFF', '#BAE6FD'],
    accentHex: '#38BDF8',
  },
  {
    id: 'ngo_vang',
    name: 'Bắp Ngô',
    seedPrice: 2,
    growMs: 25_000,
    sellPrice: 5,
    sparkleColors: ['#FACC15', '#BEF264'],
    accentHex: '#EAB308',
  },
  {
    id: 'dau',
    name: 'Dâu',
    seedPrice: 3,
    growMs: 25_000,
    sellPrice: 6,
    sparkleColors: ['#EF4444', '#FDA4AF'],
    accentHex: '#EF4444',
  },
  {
    id: 'ca_chua',
    name: 'Cà Chua',
    seedPrice: 3,
    growMs: 25_000,
    sellPrice: 6,
    sparkleColors: ['#F87171', '#FECACA'],
    accentHex: '#DC2626',
  },
  {
    id: 'tre_xanh',
    name: 'Tre Xanh',
    seedPrice: 4,
    growMs: 40_000,
    sellPrice: 9,
    sparkleColors: ['#4ADE80', '#DCFCE7'],
    accentHex: '#22C55E',
  },
  {
    id: 'huong_duong',
    name: 'Hướng Dương',
    seedPrice: 4,
    growMs: 40_000,
    sellPrice: 9,
    sparkleColors: ['#FACC15', '#FEF08A'],
    accentHex: '#EAB308',
  },
  {
    id: 'ca_rot',
    name: 'Cà Rốt',
    seedPrice: 4,
    growMs: 40_000,
    sellPrice: 9,
    sparkleColors: ['#FB923C', '#FED7AA'],
    accentHex: '#EA580C',
  },
  {
    id: 'tao',
    name: 'Táo',
    seedPrice: 5,
    growMs: 40_000,
    sellPrice: 10,
    sparkleColors: ['#F43F5E', '#FECDD3'],
    accentHex: '#E11D48',
  },
  {
    id: 'cam_tu_cau',
    name: 'Cẩm Tú Cầu',
    seedPrice: 6,
    growMs: 55_000,
    sellPrice: 13,
    sparkleColors: ['#60A5FA', '#DDD6FE'],
    accentHex: '#6366F1',
  },
  {
    id: 'oai_huong',
    name: 'Oải Hương',
    seedPrice: 7,
    growMs: 55_000,
    sellPrice: 14,
    sparkleColors: ['#C084FC', '#F3E8FF'],
    accentHex: '#9333EA',
  },
  {
    id: 'ho_lo',
    name: 'Hồ Lô',
    seedPrice: 8,
    growMs: 70_000,
    sellPrice: 17,
    sparkleColors: ['#34D399', '#A7F3D0'],
    accentHex: '#10B981',
  },
  {
    id: 'bi_do',
    name: 'Bí Đỏ',
    seedPrice: 8,
    growMs: 70_000,
    sellPrice: 17,
    sparkleColors: ['#F97316', '#FDBA74'],
    accentHex: '#C2410C',
  },
  {
    id: 'dua_hau',
    name: 'Dưa Hấu',
    seedPrice: 10,
    growMs: 85_000,
    sellPrice: 21,
    sparkleColors: ['#4ADE80', '#FDA4AF'],
    accentHex: '#16A34A',
  },
  {
    id: 'kim_tien',
    name: 'Kim Tiền',
    seedPrice: 12,
    growMs: 85_000,
    sellPrice: 24,
    sparkleColors: ['#FBBF24', '#FDE68A'],
    accentHex: '#D97706',
  },
];

export const PLANT_BY_ID: Record<PlantId, PlantCatalogItem> = Object.fromEntries(
  PLANT_CATALOG.map((p) => [p.id, p])
) as Record<PlantId, PlantCatalogItem>;
