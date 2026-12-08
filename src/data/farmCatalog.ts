import { PLANT_BY_ID, PLANT_CATALOG, PlantId } from './plantCatalog';

export type AnimalProduceId = 'trung_ga' | 'thit_lon' | 'binh_sua';

export type FarmProductId =
  | 'banh_mi_lua'
  | 'trung_op_la'
  | 'sua_tuoi_duong_den'
  | 'sup_bi_do'
  | 'thit_kho_tau'
  | 'xien_thit_nuong'
  | 'mut_dau'
  | 'banh_tao_trung'
  | 'tra_huong_duong'
  | 'nuoc_ep_dua_hau'
  | 'tra_tre_mat'
  | 'cao_ho_lo'
  | 'ao_len_do'
  | 'ao_len_tim'
  | 'tui_thom_oai_huong'
  | 'bo_hoa_a'
  | 'bo_hoa_b'
  | 'chau_tre_phat_tai';

export type FarmProductCategory = 'food' | 'drink' | 'craft' | 'gift';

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
  maturedAt?: number;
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
  category: FarmProductCategory;
  sellPrice: number;
  cookTimeMs: number;
  accentHex: string;
  badgeHex: string;
  ingredients: RecipeIngredient[];
  description: string;
}

export interface KitchenSlotJob {
  productId: FarmProductId;
  startedAt: number;
  durationMs: number;
}

export interface FarmKitchenState {
  unlockedCount: number;
  slots: (KitchenSlotJob | null)[];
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

export const KITCHEN_TOTAL_SLOTS = 5;
export const KITCHEN_DEFAULT_UNLOCKED = 3;
export const KITCHEN_SLOT_UNLOCK_COSTS = [0, 0, 0, 80, 160];

export function createInitialKitchenState(): FarmKitchenState {
  return {
    unlockedCount: KITCHEN_DEFAULT_UNLOCKED,
    slots: Array.from({ length: KITCHEN_TOTAL_SLOTS }, () => null),
  };
}

export const ANIMAL_PRODUCE_CATALOG: AnimalProduceItem[] = [
  { id: 'trung_ga', name: 'Trứng Gà', sellPrice: 5, accentHex: '#F59E0B' },
  { id: 'thit_lon', name: 'Thịt Heo', sellPrice: 11, accentHex: '#E11D48' },
  { id: 'binh_sua', name: 'Bình Sữa', sellPrice: 14, accentHex: '#0284C7' },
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
    buyPrice: 15,
    sellPrice: 45,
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
    buyPrice: 40,
    sellPrice: 110,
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
    buyPrice: 70,
    sellPrice: 220,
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

export const CROP_SELL_PRICES: Record<PlantId, number> = Object.fromEntries(
  PLANT_CATALOG.map((p) => [p.id, p.sellPrice])
) as Record<PlantId, number>;

export const FARM_PRODUCT_CATALOG: FarmProductItem[] = [
  // Row 1: Đồ ăn & Thức uống thiết yếu (tận dụng cây ngắn ngày + trứng nhiều)
  {
    id: 'banh_mi_lua',
    name: 'Bánh Mì Trứng',
    category: 'food',
    sellPrice: 22,
    cookTimeMs: 15_000,
    accentHex: '#B45309',
    badgeHex: '#FEF3C7',
    ingredients: [
      { kind: 'crop', id: 'lua_mi', qty: 2 },
      { kind: 'produce', id: 'trung_ga', qty: 1 },
    ],
    description: 'Bánh mì lúa mì nướng giòn kẹp trứng gà.',
  },
  {
    id: 'trung_op_la',
    name: 'Trứng Cà Chua',
    category: 'food',
    sellPrice: 32,
    cookTimeMs: 18_000,
    accentHex: '#EAB308',
    badgeHex: '#FEF9C3',
    ingredients: [
      { kind: 'produce', id: 'trung_ga', qty: 2 },
      { kind: 'crop', id: 'ca_chua', qty: 2 },
    ],
    description: 'Bữa sáng nông trại thơm ngon giàu dinh dưỡng.',
  },
  {
    id: 'sua_tuoi_duong_den',
    name: 'Sữa Bắp Kem',
    category: 'drink',
    sellPrice: 38,
    cookTimeMs: 22_000,
    accentHex: '#0284C7',
    badgeHex: '#E0F2FE',
    ingredients: [
      { kind: 'produce', id: 'binh_sua', qty: 1 },
      { kind: 'crop', id: 'ngo_vang', qty: 2 },
    ],
    description: 'Sữa bò tươi nấu cùng bắp ngô ngọt béo mịn.',
  },
  {
    id: 'sup_bi_do',
    name: 'Súp Bí Đỏ Kem',
    category: 'food',
    sellPrice: 54,
    cookTimeMs: 30_000,
    accentHex: '#EA580C',
    badgeHex: '#FFEDD5',
    ingredients: [
      { kind: 'crop', id: 'bi_do', qty: 1 },
      { kind: 'crop', id: 'ca_rot', qty: 1 },
      { kind: 'produce', id: 'binh_sua', qty: 1 },
    ],
    description: 'Súp bí đỏ cà rốt sánh mịn với sữa bò.',
  },
  {
    id: 'thit_kho_tau',
    name: 'Thịt Kho Trứng',
    category: 'food',
    sellPrice: 40,
    cookTimeMs: 28_000,
    accentHex: '#9F1239',
    badgeHex: '#FFE4E6',
    ingredients: [
      { kind: 'produce', id: 'thit_lon', qty: 1 },
      { kind: 'produce', id: 'trung_ga', qty: 2 },
    ],
    description: 'Món kho đậm đà chuẩn vị cơm quê.',
  },
  {
    id: 'xien_thit_nuong',
    name: 'Xiên Thịt Nướng',
    category: 'food',
    sellPrice: 36,
    cookTimeMs: 26_000,
    accentHex: '#C2410C',
    badgeHex: '#FFEDD5',
    ingredients: [
      { kind: 'produce', id: 'thit_lon', qty: 1 },
      { kind: 'crop', id: 'ngo_vang', qty: 1 },
      { kind: 'crop', id: 'ca_chua', qty: 1 },
    ],
    description: 'Thịt heo nướng than hồng kèm bắp và cà chua.',
  },

  // Row 2: Bánh, Mứt & Thức Uống Thảo Mộc
  {
    id: 'mut_dau',
    name: 'Mứt Dâu Táo',
    category: 'drink',
    sellPrice: 28,
    cookTimeMs: 20_000,
    accentHex: '#DC2626',
    badgeHex: '#FEE2E2',
    ingredients: [
      { kind: 'crop', id: 'dau', qty: 2 },
      { kind: 'crop', id: 'tao', qty: 1 },
    ],
    description: 'Mứt dâu nấu táo thơm ngọt dịu nhẹ.',
  },
  {
    id: 'banh_tao_trung',
    name: 'Bánh Táo Cà Rốt',
    category: 'food',
    sellPrice: 44,
    cookTimeMs: 32_000,
    accentHex: '#D97706',
    badgeHex: '#FEF3C7',
    ingredients: [
      { kind: 'crop', id: 'lua_mi', qty: 2 },
      { kind: 'crop', id: 'tao', qty: 1 },
      { kind: 'crop', id: 'ca_rot', qty: 1 },
      { kind: 'produce', id: 'trung_ga', qty: 1 },
    ],
    description: 'Bánh nướng vườn cây thơm ngậy bơ trứng.',
  },
  {
    id: 'tra_huong_duong',
    name: 'Trà Hướng Dương',
    category: 'drink',
    sellPrice: 30,
    cookTimeMs: 18_000,
    accentHex: '#D97706',
    badgeHex: '#FEF3C7',
    ingredients: [
      { kind: 'crop', id: 'huong_duong', qty: 2 },
      { kind: 'crop', id: 'tre_xanh', qty: 1 },
    ],
    description: 'Trà hoa nắng ủ lá tre thanh mát.',
  },
  {
    id: 'nuoc_ep_dua_hau',
    name: 'Sinh Tố Dưa Hấu',
    category: 'drink',
    sellPrice: 29,
    cookTimeMs: 22_000,
    accentHex: '#16A34A',
    badgeHex: '#DCFCE7',
    ingredients: [
      { kind: 'crop', id: 'dua_hau', qty: 1 },
      { kind: 'crop', id: 'dau', qty: 1 },
    ],
    description: 'Thức uống mùa hè mát lạnh từ dưa hấu và dâu.',
  },
  {
    id: 'tra_tre_mat',
    name: 'Trà Lá Tre Táo',
    category: 'drink',
    sellPrice: 30,
    cookTimeMs: 20_000,
    accentHex: '#15803D',
    badgeHex: '#DCFCE7',
    ingredients: [
      { kind: 'crop', id: 'tre_xanh', qty: 2 },
      { kind: 'crop', id: 'tao', qty: 1 },
    ],
    description: 'Trà lá tre thanh nhiệt pha táo vườn.',
  },
  {
    id: 'cao_ho_lo',
    name: 'Thảo Dược Hồ Lô',
    category: 'drink',
    sellPrice: 46,
    cookTimeMs: 35_000,
    accentHex: '#0D9488',
    badgeHex: '#CCFBF1',
    ingredients: [
      { kind: 'crop', id: 'ho_lo', qty: 2 },
      { kind: 'crop', id: 'ca_rot', qty: 1 },
    ],
    description: 'Nước thảo mộc hồ lô bồi bổ sức khỏe.',
  },

  // Row 3: Thủ Công Mỹ Nghệ & Quà Tặng (Áo len, Túi thơm, Bó hoa, Chậu phong thủy)
  {
    id: 'ao_len_do',
    name: 'Áo Len Đỏ',
    category: 'craft',
    sellPrice: 34,
    cookTimeMs: 28_000,
    accentHex: '#DC2626',
    badgeHex: '#FEE2E2',
    ingredients: [
      { kind: 'crop', id: 'bong', qty: 3 },
      { kind: 'crop', id: 'dau', qty: 2 },
    ],
    description: 'Áo len dệt từ sợi bông nhuộm sắc đỏ dâu.',
  },
  {
    id: 'ao_len_tim',
    name: 'Áo Len Tím',
    category: 'craft',
    sellPrice: 50,
    cookTimeMs: 35_000,
    accentHex: '#9333EA',
    badgeHex: '#F3E8FF',
    ingredients: [
      { kind: 'crop', id: 'bong', qty: 3 },
      { kind: 'crop', id: 'oai_huong', qty: 2 },
    ],
    description: 'Áo len bông dệt tay nhuộm tím oải hương.',
  },
  {
    id: 'tui_thom_oai_huong',
    name: 'Túi Oải Hương',
    category: 'craft',
    sellPrice: 44,
    cookTimeMs: 25_000,
    accentHex: '#7C3AED',
    badgeHex: '#EDE9FE',
    ingredients: [
      { kind: 'crop', id: 'oai_huong', qty: 2 },
      { kind: 'crop', id: 'bong', qty: 2 },
    ],
    description: 'Túi vải bông ướp hoa oải hương thơm dịu.',
  },
  {
    id: 'bo_hoa_a',
    name: 'Bó Hoa Rực Rỡ',
    category: 'gift',
    sellPrice: 36,
    cookTimeMs: 25_000,
    accentHex: '#EAB308',
    badgeHex: '#FEF9C3',
    ingredients: [
      { kind: 'crop', id: 'huong_duong', qty: 2 },
      { kind: 'crop', id: 'dau', qty: 1 },
      { kind: 'crop', id: 'bong', qty: 1 },
    ],
    description: 'Bó hoa A rực nắng gói giấy bông tặng bạn bè.',
  },
  {
    id: 'bo_hoa_b',
    name: 'Bó Hoa Lãng Mạn',
    category: 'gift',
    sellPrice: 68,
    cookTimeMs: 42_000,
    accentHex: '#6366F1',
    badgeHex: '#E0E7FF',
    ingredients: [
      { kind: 'crop', id: 'cam_tu_cau', qty: 2 },
      { kind: 'crop', id: 'oai_huong', qty: 2 },
      { kind: 'crop', id: 'bong', qty: 1 },
    ],
    description: 'Bó hoa B cẩm tú cầu & oải hương cao cấp.',
  },
  {
    id: 'chau_tre_phat_tai',
    name: 'Chậu Tre Phát Tài',
    category: 'gift',
    sellPrice: 88,
    cookTimeMs: 50_000,
    accentHex: '#059669',
    badgeHex: '#D1FAE5',
    ingredients: [
      { kind: 'crop', id: 'tre_xanh', qty: 2 },
      { kind: 'crop', id: 'kim_tien', qty: 2 },
      { kind: 'crop', id: 'ho_lo', qty: 1 },
    ],
    description: 'Chậu quà tặng tre xanh, kim tiền và hồ lô may mắn.',
  },
];

export const FARM_PRODUCT_BY_ID: Record<FarmProductId, FarmProductItem> =
  Object.fromEntries(FARM_PRODUCT_CATALOG.map((p) => [p.id, p])) as Record<
    FarmProductId,
    FarmProductItem
  >;

export const FARM_SUPPLY_CATALOG: FarmSupplyItem[] = [
  {
    id: 'thuc_an_gia_cam',
    name: 'Thức Ăn Gia Cầm',
    buyPrice: 2,
    accentHex: '#CA8A04',
    description: 'Túi cám ngô cho Gà ăn (bé no 1h, lớn no 3h).',
  },
  {
    id: 'thuc_an_gia_suc',
    name: 'Thức Ăn Gia Súc',
    buyPrice: 3,
    accentHex: '#16A34A',
    description: 'Túi cỏ cám cho Bò Sữa & Lợn ăn.',
  },
  {
    id: 'thuoc_chua_benh',
    name: 'Thuốc Chữa Bệnh',
    buyPrice: 5,
    accentHex: '#EF4444',
    description: 'Chữa khỏi bệnh cho vật nuôi nông trại.',
  },
  {
    id: 'thuoc_test_thu',
    name: 'Thuốc Test Thú',
    buyPrice: 10,
    accentHex: '#9333EA',
    description: 'Cho thú bé uống để lớn thành trưởng thành ngay.',
  },
  {
    id: 'phan_bon_huu_co',
    name: 'Phân Hữu Cơ',
    buyPrice: 2,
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
