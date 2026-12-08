export type PlantId =
  | 'huong_duong'
  | 'bong'
  | 'dau'
  | 'ho_lo'
  | 'tre_xanh'
  | 'cam_tu_cau'
  | 'kim_tien'
  | 'tao'
  | 'oai_huong';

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
];

export const PLANT_BY_ID: Record<PlantId, PlantCatalogItem> = Object.fromEntries(
  PLANT_CATALOG.map((p) => [p.id, p])
) as Record<PlantId, PlantCatalogItem>;
