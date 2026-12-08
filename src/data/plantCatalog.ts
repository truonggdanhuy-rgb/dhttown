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
  sparkleColors: [string, string];
  accentHex: string;
}

export interface PlantedCropState {
  plantId: PlantId;
  plantedAt: number;
}

export const PLANT_GROW_MS = 10_000;

export const PLANT_CATALOG: PlantCatalogItem[] = [
  {
    id: 'huong_duong',
    name: 'Hướng Dương',
    sparkleColors: ['#FACC15', '#FEF08A'],
    accentHex: '#EAB308',
  },
  {
    id: 'bong',
    name: 'Bông',
    sparkleColors: ['#FFFFFF', '#BAE6FD'],
    accentHex: '#38BDF8',
  },
  {
    id: 'dau',
    name: 'Dâu',
    sparkleColors: ['#EF4444', '#FDA4AF'],
    accentHex: '#EF4444',
  },
  {
    id: 'ho_lo',
    name: 'Hồ Lô',
    sparkleColors: ['#34D399', '#A7F3D0'],
    accentHex: '#10B981',
  },
  {
    id: 'tre_xanh',
    name: 'Tre Xanh',
    sparkleColors: ['#4ADE80', '#DCFCE7'],
    accentHex: '#22C55E',
  },
  {
    id: 'cam_tu_cau',
    name: 'Cẩm Tú Cầu',
    sparkleColors: ['#60A5FA', '#DDD6FE'],
    accentHex: '#6366F1',
  },
  {
    id: 'kim_tien',
    name: 'Kim Tiền',
    sparkleColors: ['#FBBF24', '#FDE68A'],
    accentHex: '#D97706',
  },
  {
    id: 'tao',
    name: 'Táo',
    sparkleColors: ['#F43F5E', '#FECDD3'],
    accentHex: '#E11D48',
  },
  {
    id: 'oai_huong',
    name: 'Oải Hương',
    sparkleColors: ['#C084FC', '#F3E8FF'],
    accentHex: '#9333EA',
  },
  {
    id: 'lua_mi',
    name: 'Lúa Mì',
    sparkleColors: ['#FDE047', '#FEF9C3'],
    accentHex: '#CA8A04',
  },
  {
    id: 'ca_rot',
    name: 'Cà Rốt',
    sparkleColors: ['#FB923C', '#FED7AA'],
    accentHex: '#EA580C',
  },
  {
    id: 'ngo_vang',
    name: 'Bắp Ngô',
    sparkleColors: ['#FACC15', '#BEF264'],
    accentHex: '#EAB308',
  },
  {
    id: 'ca_chua',
    name: 'Cà Chua',
    sparkleColors: ['#F87171', '#FECACA'],
    accentHex: '#DC2626',
  },
  {
    id: 'bi_do',
    name: 'Bí Đỏ',
    sparkleColors: ['#F97316', '#FDBA74'],
    accentHex: '#C2410C',
  },
  {
    id: 'dua_hau',
    name: 'Dưa Hấu',
    sparkleColors: ['#4ADE80', '#FDA4AF'],
    accentHex: '#16A34A',
  },
];

export const PLANT_BY_ID: Record<PlantId, PlantCatalogItem> = Object.fromEntries(
  PLANT_CATALOG.map((p) => [p.id, p])
) as Record<PlantId, PlantCatalogItem>;
