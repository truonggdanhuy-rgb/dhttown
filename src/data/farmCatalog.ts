import { PLANT_BY_ID, PlantId } from './plantCatalog';

export type AnimalProduceId = 'trung_ga' | 'thit_lon' | 'binh_sua';

export type FarmProductId =
  | 'mut_dau'
  | 'tra_huong_duong'
  | 'nuoc_ep_tao'
  | 'tui_thom_oai_huong'
  | 'tra_tre_mat'
  | 'cao_ho_lo'
  | 'banh_mi_lua'
  | 'sup_bi_do'
  | 'nuoc_ep_dua_hau'
  | 'trung_op_la'
  | 'sua_tuoi_duong_den'
  | 'thit_kho_tau';

export type FarmSupplyId =
  | 'thuc_an_gia_cam'
  | 'thuc_an_gia_suc'
  | 'thuoc_chua_benh'
  | 'thuoc_test_thu'
  | 'phan_bon_huu_co'
  | 'nuoc_gieng_mat';

export type LivestockSpecies = 'chicken' | 'cow' | 'pig';
export type LivestockGroup = 'poultry' | 'livestock';
export type FarmStationId =
  | 'egg_nest_1'
  | 'egg_nest_2'
  | 'meat_freezer'
  | 'milk_fridge';

export interface AnimalProduceItem {
  id: AnimalProduceId;
  name: string;
  sellPrice: number;
  accentHex: string;
}

export interface LivestockSpec {
  species: LivestockSpecies;
  group: LivestockGroup;
  name: string;
  babyName: string;
  adultName: string;
  buyPrice: number;
  sellPrice: number;
  sellDays: number;
  maxCount: number;
  babyGrowMs: number;
  babyFeedDurationMs: number;
  adultHungerIntervalMs: number;
  productIntervalMs: number;
  produceId: AnimalProduceId;
  feedSupplyId: 'thuc_an_gia_cam' | 'thuc_an_gia_suc';
  stationIds: FarmStationId[];
  accentHex: string;
}

export interface FarmAnimalState {
  id: string;
  species: LivestockSpecies;
  stage: 'baby' | 'adult';
  purchasedAt: number;
  growthProgressMs: number;
  hungerRemainingMs: number;
  isSick: boolean;
  productionProgressMs: number;
  lastTickAt: number;
  x: number;
  y: number;
}

export type FarmStationStock = Record<FarmStationId, number>;

export type RecipeIngredient =
  | { kind: 'crop'; id: PlantId; qty: number }
  | { kind: 'produce'; id: AnimalProduceId; qty: number };

export interface FarmProductItem {
  id: FarmProductId;
  name: string;
  sellPrice: number;
  accentHex: string;
  badgeHex: string;
  ingredients: RecipeIngredient[];
  description: string;
}

export interface FarmSupplyItem {
  id: FarmSupplyId;
  name: string;
  buyPrice: number;
  accentHex: string;
  description: string;
}

const HOUR_MS = 3_600_000;
export const DAY_MS = 86_400_000;
export const ANIMAL_SICK_ON_FEED_CHANCE = 0.12;

export const ANIMAL_PRODUCE_CATALOG: AnimalProduceItem[] = [
  { id: 'trung_ga', name: 'Trứng Gà', sellPrice: 4, accentHex: '#F59E0B' },
  { id: 'thit_lon', name: 'Thịt Heo', sellPrice: 7, accentHex: '#E11D48' },
  { id: 'binh_sua', name: 'Bình Sữa', sellPrice: 9, accentHex: '#0284C7' },
];

export const ANIMAL_PRODUCE_BY_ID: Record<AnimalProduceId, AnimalProduceItem> =
  Object.fromEntries(ANIMAL_PRODUCE_CATALOG.map((p) => [p.id, p])) as Record<
    AnimalProduceId,
    AnimalProduceItem
  >;

export const LIVESTOCK_CATALOG: LivestockSpec[] = [
  {
    species: 'chicken',
    group: 'poultry',
    name: 'Gà',
    babyName: 'Gà Con',
    adultName: 'Gà Mái Trắng',
    buyPrice: 1,
    sellPrice: 8,
    sellDays: 3,
    maxCount: 6,
    babyGrowMs: 2 * HOUR_MS,
    babyFeedDurationMs: 1 * HOUR_MS,
    adultHungerIntervalMs: 3 * HOUR_MS,
    productIntervalMs: 1 * HOUR_MS,
    produceId: 'trung_ga',
    feedSupplyId: 'thuc_an_gia_cam',
    stationIds: ['egg_nest_1', 'egg_nest_2'],
    accentHex: '#F59E0B',
  },
  {
    species: 'cow',
    group: 'livestock',
    name: 'Bò Sữa',
    babyName: 'Bò Sữa Bé',
    adultName: 'Bò Sữa',
    buyPrice: 1,
    sellPrice: 15,
    sellDays: 5,
    maxCount: 4,
    babyGrowMs: 2 * HOUR_MS,
    babyFeedDurationMs: 1 * HOUR_MS,
    adultHungerIntervalMs: 3 * HOUR_MS,
    productIntervalMs: 3 * HOUR_MS,
    produceId: 'binh_sua',
    feedSupplyId: 'thuc_an_gia_suc',
    stationIds: ['milk_fridge'],
    accentHex: '#0284C7',
  },
  {
    species: 'pig',
    group: 'livestock',
    name: 'Lợn',
    babyName: 'Lợn Con',
    adultName: 'Lợn Trưởng Thành',
    buyPrice: 1,
    sellPrice: 22,
    sellDays: 7,
    maxCount: 3,
    babyGrowMs: 2 * HOUR_MS,
    babyFeedDurationMs: 1 * HOUR_MS,
    adultHungerIntervalMs: 3 * HOUR_MS,
    productIntervalMs: 2 * HOUR_MS,
    produceId: 'thit_lon',
    feedSupplyId: 'thuc_an_gia_suc',
    stationIds: ['meat_freezer'],
    accentHex: '#EC4899',
  },
];

export const LIVESTOCK_BY_SPECIES: Record<LivestockSpecies, LivestockSpec> =
  Object.fromEntries(LIVESTOCK_CATALOG.map((s) => [s.species, s])) as Record<
    LivestockSpecies,
    LivestockSpec
  >;

export const CROP_SELL_PRICES: Record<PlantId, number> = {
  huong_duong: 4,
  bong: 4,
  dau: 5,
  ho_lo: 6,
  tre_xanh: 5,
  cam_tu_cau: 6,
  kim_tien: 8,
  tao: 6,
  oai_huong: 7,
  lua_mi: 4,
  ca_rot: 5,
  ngo_vang: 5,
  ca_chua: 5,
  bi_do: 7,
  dua_hau: 8,
};

export const FARM_PRODUCT_CATALOG: FarmProductItem[] = [
  {
    id: 'mut_dau',
    name: 'Mứt Dâu Quê',
    sellPrice: 18,
    accentHex: '#DC2626',
    badgeHex: '#FEE2E2',
    ingredients: [
      { kind: 'crop', id: 'dau', qty: 2 },
      { kind: 'crop', id: 'tao', qty: 1 },
    ],
    description: 'Mứt dâu nấu lửa rơm thơm lừng.',
  },
  {
    id: 'tra_huong_duong',
    name: 'Trà Hướng Dương',
    sellPrice: 14,
    accentHex: '#D97706',
    badgeHex: '#FEF3C7',
    ingredients: [{ kind: 'crop', id: 'huong_duong', qty: 3 }],
    description: 'Trà hoa nắng ấm dịu mát.',
  },
  {
    id: 'nuoc_ep_tao',
    name: 'Nước Ép Táo',
    sellPrice: 16,
    accentHex: '#E11D48',
    badgeHex: '#FFE4E6',
    ingredients: [{ kind: 'crop', id: 'tao', qty: 2 }],
    description: 'Táo vườn ép mát lạnh giải nhiệt.',
  },
  {
    id: 'tui_thom_oai_huong',
    name: 'Túi Oải Hương',
    sellPrice: 20,
    accentHex: '#7C3AED',
    badgeHex: '#EDE9FE',
    ingredients: [
      { kind: 'crop', id: 'oai_huong', qty: 2 },
      { kind: 'crop', id: 'bong', qty: 1 },
    ],
    description: 'Túi vải bông ướp hoa oải hương.',
  },
  {
    id: 'tra_tre_mat',
    name: 'Trà Lá Tre',
    sellPrice: 15,
    accentHex: '#15803D',
    badgeHex: '#DCFCE7',
    ingredients: [
      { kind: 'crop', id: 'tre_xanh', qty: 2 },
      { kind: 'crop', id: 'cam_tu_cau', qty: 1 },
    ],
    description: 'Thức uống thanh mát hương đồng nội.',
  },
  {
    id: 'cao_ho_lo',
    name: 'Trà Hồ Lô',
    sellPrice: 24,
    accentHex: '#0D9488',
    badgeHex: '#CCFBF1',
    ingredients: [
      { kind: 'crop', id: 'ho_lo', qty: 2 },
      { kind: 'crop', id: 'kim_tien', qty: 1 },
    ],
    description: 'Thảo mộc hồ lô quý bồi bổ sức khỏe.',
  },
  {
    id: 'banh_mi_lua',
    name: 'Bánh Mì Nướng',
    sellPrice: 16,
    accentHex: '#B45309',
    badgeHex: '#FEF3C7',
    ingredients: [
      { kind: 'crop', id: 'lua_mi', qty: 2 },
      { kind: 'produce', id: 'trung_ga', qty: 1 },
    ],
    description: 'Bánh mì lúa mì thơm giòn vừa ra lò.',
  },
  {
    id: 'sup_bi_do',
    name: 'Súp Bí Đỏ Kem',
    sellPrice: 22,
    accentHex: '#EA580C',
    badgeHex: '#FFEDD5',
    ingredients: [
      { kind: 'crop', id: 'bi_do', qty: 1 },
      { kind: 'crop', id: 'ca_rot', qty: 1 },
      { kind: 'produce', id: 'binh_sua', qty: 1 },
    ],
    description: 'Súp bí đỏ béo ngậy cùng sữa tươi.',
  },
  {
    id: 'nuoc_ep_dua_hau',
    name: 'Sinh Tố Dưa Hấu',
    sellPrice: 19,
    accentHex: '#16A34A',
    badgeHex: '#DCFCE7',
    ingredients: [
      { kind: 'crop', id: 'dua_hau', qty: 1 },
      { kind: 'crop', id: 'ngo_vang', qty: 1 },
    ],
    description: 'Giải nhiệt mùa hè mát rượi.',
  },
  {
    id: 'trung_op_la',
    name: 'Trứng Ốp La Cà Chua',
    sellPrice: 15,
    accentHex: '#EAB308',
    badgeHex: '#FEF9C3',
    ingredients: [
      { kind: 'produce', id: 'trung_ga', qty: 2 },
      { kind: 'crop', id: 'ca_chua', qty: 1 },
    ],
    description: 'Bữa sáng nông trại đủ chất dinh dưỡng.',
  },
  {
    id: 'sua_tuoi_duong_den',
    name: 'Sữa Tươi Ngô Ngọt',
    sellPrice: 20,
    accentHex: '#0284C7',
    badgeHex: '#E0F2FE',
    ingredients: [
      { kind: 'produce', id: 'binh_sua', qty: 1 },
      { kind: 'crop', id: 'ngo_vang', qty: 2 },
    ],
    description: 'Sữa bò tươi nấu cùng bắp ngọt.',
  },
  {
    id: 'thit_kho_tau',
    name: 'Thịt Kho Trứng',
    sellPrice: 28,
    accentHex: '#9F1239',
    badgeHex: '#FFE4E6',
    ingredients: [
      { kind: 'produce', id: 'thit_lon', qty: 1 },
      { kind: 'produce', id: 'trung_ga', qty: 2 },
    ],
    description: 'Món cơm quê đậm đà chuẩn vị.',
  },
];

export const FARM_SUPPLY_CATALOG: FarmSupplyItem[] = [
  {
    id: 'thuc_an_gia_cam',
    name: 'Thức Ăn Gia Cầm',
    buyPrice: 1,
    accentHex: '#CA8A04',
    description: 'Túi cám ngô cho Gà ăn (bé no 1h, lớn no 3h).',
  },
  {
    id: 'thuc_an_gia_suc',
    name: 'Thức Ăn Gia Súc',
    buyPrice: 1,
    accentHex: '#16A34A',
    description: 'Túi cỏ cám cho Bò Sữa & Lợn ăn.',
  },
  {
    id: 'thuoc_chua_benh',
    name: 'Thuốc Chữa Bệnh',
    buyPrice: 1,
    accentHex: '#EF4444',
    description: 'Chữa khỏi bệnh cho vật nuôi nông trại.',
  },
  {
    id: 'thuoc_test_thu',
    name: 'Thuốc Test Thú',
    buyPrice: 1,
    accentHex: '#9333EA',
    description: 'Cho thú bé uống để lớn thành trưởng thành ngay.',
  },
  {
    id: 'phan_bon_huu_co',
    name: 'Phân Hữu Cơ',
    buyPrice: 1,
    accentHex: '#78350F',
    description: 'Bón gốc giúp cây vườn xanh tốt.',
  },
  {
    id: 'nuoc_gieng_mat',
    name: 'Nước Giếng',
    buyPrice: 1,
    accentHex: '#0284C7',
    description: 'Xô nước giếng làng mát lành tưới cây.',
  },
];

export interface FarmInventoryState {
  crops: Record<PlantId, number>;
  produce: Record<AnimalProduceId, number>;
  products: Record<FarmProductId, number>;
  supplies: Record<FarmSupplyId, number>;
}

export function createInitialFarmInventory(): FarmInventoryState {
  const crops = Object.fromEntries(
    Object.keys(PLANT_BY_ID).map((id) => [id, 0])
  ) as Record<PlantId, number>;

  const produce = Object.fromEntries(
    ANIMAL_PRODUCE_CATALOG.map((p) => [p.id, 0])
  ) as Record<AnimalProduceId, number>;

  const products = Object.fromEntries(
    FARM_PRODUCT_CATALOG.map((p) => [p.id, 0])
  ) as Record<FarmProductId, number>;

  const supplies = Object.fromEntries(
    FARM_SUPPLY_CATALOG.map((s) => [s.id, 0])
  ) as Record<FarmSupplyId, number>;

  return { crops, produce, products, supplies };
}
