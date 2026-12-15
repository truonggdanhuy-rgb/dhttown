export type StationMode = 'food' | 'drinks';

export type VesselId =
  | 'to_su'
  | 'dia_tron'
  | 'dia_dai'
  | 'khuon_banh'
  | 'ly_thuy_tinh'
  | 'tach_su_nong'
  | 'ly_kem_cheese'
  | 'to_bingsu';

export type IngredientCategory =
  | 'protein'
  | 'produce'
  | 'sweet'
  | 'seasoning'
  | 'drink_base'
  | 'drink_syrup'
  | 'drink_ice_sugar'
  | 'drink_topping';

export type IngredientId =
  // Food pantry & shared (32)
  | 'tom_tuoi'
  | 'thit_bo'
  | 'ca_hoi'
  | 'uc_ga'
  | 'thit_xay'
  | 'thit_ba_roi'
  | 'muc_tuoi'
  | 'trung_ga'
  | 'nam_huong'
  | 'ca_chua'
  | 'hanh_tay'
  | 'bong_cai'
  | 'khoai_tay'
  | 'pho_mai'
  | 'bot_mi'
  | 'sua_tuoi'
  | 'kem_beo'
  | 'dau_tay'
  | 'socola'
  | 'tra_xanh'
  | 'banh_mi_burger'
  | 'mi_y'
  | 'com_trang'
  | 'banh_pho'
  | 'muoi'
  | 'duong'
  | 'tieu'
  | 'dau_an'
  | 'nuoc_tuong'
  | 'sot_ca'
  | 'tuong_ot'
  | 'toi_bam'
  // Drink bar exclusives (24)
  | 'ca_phe_phin'
  | 'hong_tra'
  | 'tra_o_long'
  | 'sua_dac'
  | 'soda_tuoi'
  | 'syrup_dau'
  | 'syrup_viet_quat'
  | 'syrup_khoai_mon'
  | 'syrup_duong_den'
  | 'syrup_dao'
  | 'syrup_xoai'
  | 'da_vien'
  | 'da_bao'
  | 'duong_nau'
  | 'tran_chau_den'
  | 'tran_chau_trang'
  | 'khuc_bach'
  | 'thach_cu_nang'
  | 'pudding_trung_top'
  | 'kem_cheese'
  | 'bot_sua'
  | 'dau_do'
  | 'viet_quat_tuoi'
  | 'banh_oreo';

export type CookingMethodId =
  | 'soup'
  | 'fry'
  | 'stirfry'
  | 'bake'
  | 'brew_espresso'
  | 'shake_tea'
  | 'blend_foam'
  | 'shave_bingsu';

export type DishId =
  // Food (24)
  | 'sup_tom_nam'
  | 'banh_kem_dau'
  | 'burger_bo_pho_mai'
  | 'mi_y_bo_bam'
  | 'bit_tet_khoai_tay'
  | 'ca_hoi_ap_chao'
  | 'com_chien_hai_san'
  | 'ga_chien_sot_cay'
  | 'banh_tart_socola_dau'
  | 'pudding_trung_caramen'
  | 'sup_bong_cai_pho_mai'
  | 'nam_xao_bo'
  | 'pho_bo_tai'
  | 'muc_chien_gion'
  | 'com_suon_nuong'
  | 'matcha_tiramisu'
  | 'banh_mi_chao'
  | 'mi_xao_hai_san'
  | 'ca_hoi_sot_bo'
  | 'pizza_bo_pho_mai'
  | 'ga_nuong_pho_mai'
  | 'sup_ga_nam_kem'
  | 'com_bo_xao_toi'
  | 'banh_crepe_socola'
  // Drinks & Bingsu (28)
  | 'ca_phe_den_da'
  | 'ca_phe_sua_da'
  | 'ca_phe_truyen_thong_nong'
  | 'bac_xiu_da'
  | 'matcha_latte_nong'
  | 'matcha_latte_da'
  | 'cacao_sua_nong'
  | 'tra_sua_truyen_thong'
  | 'tra_sua_dau'
  | 'tra_sua_viet_quat'
  | 'tra_sua_o_long_khuc_bach'
  | 'tra_dao_thach_cu_nang'
  | 'tra_xoai_tran_chau_trang'
  | 'soda_dau_tay'
  | 'soda_viet_quat'
  | 'soda_dao_xoai'
  | 'cappuccino'
  | 'ca_phe_muoi_kem'
  | 'matcha_kem_man'
  | 'sua_tuoi_tran_chau_duong_den'
  | 'sua_tuoi_kem_cheese'
  | 'tra_sua_khoai_mon'
  | 'cacao_kem_cheese_oreo'
  | 'bingsu_dau_tay'
  | 'bingsu_matcha_dau_do'
  | 'bingsu_viet_quat'
  | 'bingsu_socola_oreo'
  | 'bingsu_xoai_khuc_bach';

export interface VesselMeta {
  id: VesselId;
  station: StationMode;
  name: string;
  shortDesc: string;
  accentHex: string;
}

export interface IngredientMeta {
  id: IngredientId;
  name: string;
  shortName?: string;
  category: IngredientCategory;
  stations: StationMode[];
  unitPrice: number;
  restockQty: number;
  restockPackPrice: number;
  starterQty: number;
  colorHex: string;
  accentHex: string;
}

export interface CookingMethodMeta {
  id: CookingMethodId;
  station: StationMode;
  label: string;
  shortLabel: string;
  applianceName: string;
  durationMs: number;
  accentHex: string;
  minTemp: number;
  maxTemp: number;
  targetMinTemp: number;
  targetMaxTemp: number;
  needlePeriodMs: number;
}

export interface DishMeta {
  id: DishId;
  station: StationMode;
  name: string;
  categoryLabel: string;
  vesselId: VesselId;
  mainIngredients: IngredientId[];
  cookingMethod: CookingMethodId;
  seasonings: IngredientId[];
  stage2Ingredients?: IngredientId[];
  stage2Method?: CookingMethodId;
  sellPrice: number;
  tipBonusMax: number;
  expReward: number;
  accentHex: string;
  platePrimaryHex: string;
  plateSecondaryHex: string;
}

export type RestaurantWallId =
  | 'modern_cream'
  | 'white_subway'
  | 'oak_slat'
  | 'sage_bistro'
  | 'marble_luxe'
  | 'espresso_chic'
  | 'brick_loft'
  | 'sakura_pastel'
  | 'mint_ceramic'
  | 'warm_cedar'
  | 'sky_striped'
  | 'terracotta_wall';

export type RestaurantFloorId =
  | 'light_oak'
  | 'white_marble'
  | 'terrazzo_pastel'
  | 'bistro_checker'
  | 'walnut_herringbone'
  | 'slate_modern'
  | 'bamboo_tatami'
  | 'mosaic_blue'
  | 'cream_travertine'
  | 'retro_check_red'
  | 'granite_speckle'
  | 'honey_parquet';

export interface RestaurantThemeMeta<T extends string> {
  id: T;
  name: string;
  price: number;
  primaryHex: string;
  secondaryHex: string;
  trimHex: string;
}

export type RestaurantDecorItemId =
  | 'bistro_window'
  | 'menu_board'
  | 'wall_shelf'
  | 'framed_art'
  | 'plant_leafy_pot'
  | 'plant_snake_pot'
  | 'plant_linh_sam'
  | 'plant_maple_pot';

export interface RestaurantDecorItemMeta {
  id: RestaurantDecorItemId;
  name: string;
  price: number;
  widthPx: number;
  heightPx: number;
  starterCount: number;
  placement: 'wall' | 'floor';
}

export interface PlacedRestaurantDecorItem {
  instanceId: string;
  itemId: RestaurantDecorItemId;
  x: number;
  y: number;
}

export interface RestaurantSavedState {
  pantryStock: Record<IngredientId, number>;
  wallId: RestaurantWallId;
  floorId: RestaurantFloorId;
  unlockedWalls: RestaurantWallId[];
  unlockedFloors: RestaurantFloorId[];
  decorInventory: Record<RestaurantDecorItemId, number>;
  placedDecor: PlacedRestaurantDecorItem[];
  totalServed: number;
  coinsEarned: number;
  pantryZeroStarted?: boolean;
  staffHiredUntil?: number;
  staffShiftMinutes?: 15 | 30;
}

export interface RestaurantStaffShiftOption {
  minutes: 15 | 30;
  label: string;
  cost: number;
  workSec: number;
  restSec: number;
}

export const RESTAURANT_STAFF_SHIFT_OPTIONS: RestaurantStaffShiftOption[] = [
  {
    minutes: 15,
    label: 'Ca 15 phút',
    cost: 280,
    workSec: 45,
    restSec: 15,
  },
  {
    minutes: 30,
    label: 'Ca 30 phút',
    cost: 520,
    workSec: 45,
    restSec: 15,
  },
];

export const RESTAURANT_STAFF_BY_MINUTES: Record<
  15 | 30,
  RestaurantStaffShiftOption
> = {
  15: RESTAURANT_STAFF_SHIFT_OPTIONS[0],
  30: RESTAURANT_STAFF_SHIFT_OPTIONS[1],
};

export const VESSEL_CATALOG: VesselMeta[] = [
  // Food vessels (4)
  {
    id: 'to_su',
    station: 'food',
    name: 'Tô Sứ Sâu',
    shortDesc: 'Dùng cho Phở, Súp & Pudding',
    accentHex: '#0EA5E9',
  },
  {
    id: 'dia_tron',
    station: 'food',
    name: 'Dĩa Tròn Lớn',
    shortDesc: 'Dùng cho Burger, Mì Ý, Cơm & Món Chiên',
    accentHex: '#F97316',
  },
  {
    id: 'dia_dai',
    station: 'food',
    name: 'Dĩa Dài Gốm Sứ',
    shortDesc: 'Dùng cho Bít tết, Cá hồi, Bò né & Mì xào',
    accentHex: '#10B981',
  },
  {
    id: 'khuon_banh',
    station: 'food',
    name: 'Khuôn & Đế Bánh',
    shortDesc: 'Dùng cho Bánh kem, Tart, Pizza & Tiramisu',
    accentHex: '#EC4899',
  },
  // Drink vessels (4)
  {
    id: 'ly_thuy_tinh',
    station: 'drinks',
    name: 'Ly Thủy Tinh Cao',
    shortDesc: 'Dùng cho Trà sữa, Soda & Cà phê đá',
    accentHex: '#0284C7',
  },
  {
    id: 'tach_su_nong',
    station: 'drinks',
    name: 'Tách Sứ Nóng',
    shortDesc: 'Dùng cho Cappuccino, Matcha nóng & Phin nóng',
    accentHex: '#D97706',
  },
  {
    id: 'ly_kem_cheese',
    station: 'drinks',
    name: 'Ly Nắp Cầu Kem',
    shortDesc: 'Dùng cho Kem Cheese, Đường Đen & Đá Xay',
    accentHex: '#8B5CF6',
  },
  {
    id: 'to_bingsu',
    station: 'drinks',
    name: 'Tô Tuyết Bingsu',
    shortDesc: 'Dùng cho các loại Bingsu đá bào',
    accentHex: '#EC4899',
  },
];

export const VESSEL_BY_ID: Record<VesselId, VesselMeta> = Object.fromEntries(
  VESSEL_CATALOG.map((v) => [v.id, v])
) as Record<VesselId, VesselMeta>;

export const COOKING_METHOD_CATALOG: CookingMethodMeta[] = [
  // Food methods (4)
  {
    id: 'soup',
    station: 'food',
    label: 'Nấu Súp',
    shortLabel: 'Súp',
    applianceName: 'Nồi Hầm Inox',
    durationMs: 1600,
    accentHex: '#0284C7',
    minTemp: 40,
    maxTemp: 240,
    targetMinTemp: 98,
    targetMaxTemp: 138,
    needlePeriodMs: 1850,
  },
  {
    id: 'fry',
    station: 'food',
    label: 'Chiên / Áp Chảo',
    shortLabel: 'Áp chảo',
    applianceName: 'Chảo Gang Nóng',
    durationMs: 1700,
    accentHex: '#EA580C',
    minTemp: 40,
    maxTemp: 240,
    targetMinTemp: 158,
    targetMaxTemp: 196,
    needlePeriodMs: 1650,
  },
  {
    id: 'stirfry',
    station: 'food',
    label: 'Xào Lửa Lớn',
    shortLabel: 'Xào lửa',
    applianceName: 'Chảo Wok Sâu Lòng',
    durationMs: 1550,
    accentHex: '#DC2626',
    minTemp: 40,
    maxTemp: 240,
    targetMinTemp: 180,
    targetMaxTemp: 218,
    needlePeriodMs: 1550,
  },
  {
    id: 'bake',
    station: 'food',
    label: 'Đánh Bột & Nướng',
    shortLabel: 'Nướng',
    applianceName: 'Lò Nướng Đối Lưu',
    durationMs: 1850,
    accentHex: '#DB2777',
    minTemp: 40,
    maxTemp: 240,
    targetMinTemp: 145,
    targetMaxTemp: 182,
    needlePeriodMs: 1750,
  },
  // Drink bar machines (4) — min/max represent bar pressure / speed % (0..100%)
  {
    id: 'brew_espresso',
    station: 'drinks',
    label: 'Pha Phin / Espresso',
    shortLabel: 'Pha Phin',
    applianceName: 'Máy Espresso & Phin',
    durationMs: 1450,
    accentHex: '#92400E',
    minTemp: 0,
    maxTemp: 100,
    targetMinTemp: 52,
    targetMaxTemp: 76,
    needlePeriodMs: 1650,
  },
  {
    id: 'shake_tea',
    station: 'drinks',
    label: 'Lắc Bình Shaker',
    shortLabel: 'Lắc Shaker',
    applianceName: 'Bình Lắc Inox',
    durationMs: 1350,
    accentHex: '#0284C7',
    minTemp: 0,
    maxTemp: 100,
    targetMinTemp: 38,
    targetMaxTemp: 64,
    needlePeriodMs: 1580,
  },
  {
    id: 'blend_foam',
    station: 'drinks',
    label: 'Đánh Kem & Phủ',
    shortLabel: 'Đánh Kem',
    applianceName: 'Máy Đánh Foam & Phủ Sốt',
    durationMs: 1400,
    accentHex: '#8B5CF6',
    minTemp: 0,
    maxTemp: 100,
    targetMinTemp: 46,
    targetMaxTemp: 72,
    needlePeriodMs: 1680,
  },
  {
    id: 'shave_bingsu',
    station: 'drinks',
    label: 'Bào Tuyết Bingsu',
    shortLabel: 'Bào Tuyết',
    applianceName: 'Máy Bào Tuyết Hàn Quốc',
    durationMs: 1500,
    accentHex: '#EC4899',
    minTemp: 0,
    maxTemp: 100,
    targetMinTemp: 32,
    targetMaxTemp: 58,
    needlePeriodMs: 1700,
  },
];

export const COOKING_METHOD_BY_ID: Record<CookingMethodId, CookingMethodMeta> =
  Object.fromEntries(
    COOKING_METHOD_CATALOG.map((m) => [m.id, m])
  ) as Record<CookingMethodId, CookingMethodMeta>;

export const INGREDIENT_CATALOG: IngredientMeta[] = [
  // ======================== FOOD: Hải sản, Thịt & Trứng (8) ========================
  {
    id: 'tom_tuoi',
    name: 'Tôm tươi',
    category: 'protein',
    stations: ['food'],
    unitPrice: 7,
    restockQty: 3,
    restockPackPrice: 21,
    starterQty: 0,
    colorHex: '#FB7185',
    accentHex: '#F43F5E',
  },
  {
    id: 'thit_bo',
    name: 'Thịt bò thăn',
    category: 'protein',
    stations: ['food'],
    unitPrice: 9,
    restockQty: 3,
    restockPackPrice: 27,
    starterQty: 0,
    colorHex: '#DC2626',
    accentHex: '#991B1B',
  },
  {
    id: 'ca_hoi',
    name: 'Cá hồi phi lê',
    category: 'protein',
    stations: ['food'],
    unitPrice: 9,
    restockQty: 3,
    restockPackPrice: 27,
    starterQty: 0,
    colorHex: '#FB923C',
    accentHex: '#EA580C',
  },
  {
    id: 'uc_ga',
    name: 'Ức gà',
    category: 'protein',
    stations: ['food'],
    unitPrice: 7,
    restockQty: 3,
    restockPackPrice: 21,
    starterQty: 0,
    colorHex: '#FDBA74',
    accentHex: '#D97706',
  },
  {
    id: 'thit_xay',
    name: 'Thịt băm',
    category: 'protein',
    stations: ['food'],
    unitPrice: 7,
    restockQty: 3,
    restockPackPrice: 21,
    starterQty: 0,
    colorHex: '#EF4444',
    accentHex: '#B91C1C',
  },
  {
    id: 'thit_ba_roi',
    name: 'Sườn cốt lết',
    category: 'protein',
    stations: ['food'],
    unitPrice: 8,
    restockQty: 3,
    restockPackPrice: 24,
    starterQty: 0,
    colorHex: '#F87171',
    accentHex: '#B91C1C',
  },
  {
    id: 'muc_tuoi',
    name: 'Mực tươi',
    category: 'protein',
    stations: ['food'],
    unitPrice: 8,
    restockQty: 3,
    restockPackPrice: 24,
    starterQty: 0,
    colorHex: '#FDE2E4',
    accentHex: '#BE123C',
  },
  {
    id: 'trung_ga',
    name: 'Trứng gà',
    category: 'protein',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 5,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#FDE68A',
    accentHex: '#F59E0B',
  },

  // ======================== FOOD: Rau củ, Nấm & Bơ Phô mai (6) ========================
  {
    id: 'nam_huong',
    name: 'Nấm hương',
    category: 'produce',
    stations: ['food'],
    unitPrice: 5,
    restockQty: 4,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#D6B384',
    accentHex: '#78350F',
  },
  {
    id: 'ca_chua',
    name: 'Cà chua',
    category: 'produce',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#EF4444',
    accentHex: '#16A34A',
  },
  {
    id: 'hanh_tay',
    name: 'Hành tây',
    category: 'produce',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#E9D5FF',
    accentHex: '#9333EA',
  },
  {
    id: 'bong_cai',
    name: 'Bông cải xanh',
    category: 'produce',
    stations: ['food'],
    unitPrice: 5,
    restockQty: 4,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#22C55E',
    accentHex: '#15803D',
  },
  {
    id: 'khoai_tay',
    name: 'Khoai tây',
    category: 'produce',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#EAB308',
    accentHex: '#A16207',
  },
  {
    id: 'pho_mai',
    name: 'Bơ & Phô mai',
    category: 'produce',
    stations: ['food'],
    unitPrice: 5,
    restockQty: 4,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#FACC15',
    accentHex: '#CA8A04',
  },

  // ======================== FOOD & SHARED SWEET/DAIRY (10) ========================
  {
    id: 'bot_mi',
    name: 'Bột mì',
    category: 'sweet',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#FEF3C7',
    accentHex: '#0284C7',
  },
  {
    id: 'sua_tuoi',
    name: 'Sữa tươi',
    shortName: 'Sữa tươi',
    category: 'sweet',
    stations: ['food', 'drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#F8FAFC',
    accentHex: '#38BDF8',
  },
  {
    id: 'kem_beo',
    name: 'Kem béo',
    shortName: 'Kem béo',
    category: 'sweet',
    stations: ['food', 'drinks'],
    unitPrice: 5,
    restockQty: 4,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#FFF1F2',
    accentHex: '#F472B6',
  },
  {
    id: 'dau_tay',
    name: 'Dâu tây',
    shortName: 'Dâu tây',
    category: 'sweet',
    stations: ['food', 'drinks'],
    unitPrice: 6,
    restockQty: 4,
    restockPackPrice: 24,
    starterQty: 0,
    colorHex: '#F43F5E',
    accentHex: '#16A34A',
  },
  {
    id: 'socola',
    name: 'Sô-cô-la',
    shortName: 'Sô-cô-la',
    category: 'sweet',
    stations: ['food', 'drinks'],
    unitPrice: 6,
    restockQty: 4,
    restockPackPrice: 24,
    starterQty: 0,
    colorHex: '#78350F',
    accentHex: '#451A03',
  },
  {
    id: 'tra_xanh',
    name: 'Bột Matcha',
    shortName: 'Matcha',
    category: 'sweet',
    stations: ['food', 'drinks'],
    unitPrice: 6,
    restockQty: 4,
    restockPackPrice: 24,
    starterQty: 0,
    colorHex: '#4ADE80',
    accentHex: '#166534',
  },
  {
    id: 'banh_mi_burger',
    name: 'Vỏ Burger',
    category: 'sweet',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#F59E0B',
    accentHex: '#B45309',
  },
  {
    id: 'mi_y',
    name: 'Mì Ý',
    category: 'sweet',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#FDE047',
    accentHex: '#CA8A04',
  },
  {
    id: 'com_trang',
    name: 'Cơm dẻo',
    category: 'sweet',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 5,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#FFFFFF',
    accentHex: '#94A3B8',
  },
  {
    id: 'banh_pho',
    name: 'Bánh phở',
    category: 'sweet',
    stations: ['food'],
    unitPrice: 4,
    restockQty: 5,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#F8FAFC',
    accentHex: '#94A3B8',
  },

  // ======================== FOOD: Gia vị & Nước sốt (8) ========================
  {
    id: 'muoi',
    name: 'Muối',
    shortName: 'Muối',
    category: 'seasoning',
    stations: ['food'],
    unitPrice: 2,
    restockQty: 5,
    restockPackPrice: 10,
    starterQty: 0,
    colorHex: '#F1F5F9',
    accentHex: '#0284C7',
  },
  {
    id: 'duong',
    name: 'Đường',
    shortName: 'Đường',
    category: 'seasoning',
    stations: ['food', 'drinks'],
    unitPrice: 2,
    restockQty: 5,
    restockPackPrice: 10,
    starterQty: 0,
    colorHex: '#FFFBEB',
    accentHex: '#EC4899',
  },
  {
    id: 'tieu',
    name: 'Tiêu xay',
    shortName: 'Tiêu',
    category: 'seasoning',
    stations: ['food'],
    unitPrice: 2,
    restockQty: 5,
    restockPackPrice: 10,
    starterQty: 0,
    colorHex: '#475569',
    accentHex: '#1E293B',
  },
  {
    id: 'dau_an',
    name: 'Dầu ăn',
    shortName: 'Dầu',
    category: 'seasoning',
    stations: ['food'],
    unitPrice: 3,
    restockQty: 5,
    restockPackPrice: 15,
    starterQty: 0,
    colorHex: '#FACC15',
    accentHex: '#A16207',
  },
  {
    id: 'nuoc_tuong',
    name: 'Nước tương',
    shortName: 'Tương',
    category: 'seasoning',
    stations: ['food'],
    unitPrice: 3,
    restockQty: 5,
    restockPackPrice: 15,
    starterQty: 0,
    colorHex: '#451A03',
    accentHex: '#D97706',
  },
  {
    id: 'sot_ca',
    name: 'Sốt cà chua',
    shortName: 'Cà',
    category: 'seasoning',
    stations: ['food'],
    unitPrice: 3,
    restockQty: 5,
    restockPackPrice: 15,
    starterQty: 0,
    colorHex: '#DC2626',
    accentHex: '#991B1B',
  },
  {
    id: 'tuong_ot',
    name: 'Tương ớt',
    shortName: 'Ớt',
    category: 'seasoning',
    stations: ['food'],
    unitPrice: 3,
    restockQty: 5,
    restockPackPrice: 15,
    starterQty: 0,
    colorHex: '#EA580C',
    accentHex: '#B91C1C',
  },
  {
    id: 'toi_bam',
    name: 'Tỏi băm',
    shortName: 'Tỏi',
    category: 'seasoning',
    stations: ['food'],
    unitPrice: 2,
    restockQty: 5,
    restockPackPrice: 10,
    starterQty: 0,
    colorHex: '#FEF9C3',
    accentHex: '#A16207',
  },

  // ======================== DRINKS: Cốt Trà, Cà Phê & Soda (5) ========================
  {
    id: 'ca_phe_phin',
    name: 'Cà phê Phin',
    shortName: 'Cà phê',
    category: 'drink_base',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#78350F',
    accentHex: '#451A03',
  },
  {
    id: 'hong_tra',
    name: 'Hồng trà',
    shortName: 'Hồng trà',
    category: 'drink_base',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 4,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#B45309',
    accentHex: '#78350F',
  },
  {
    id: 'tra_o_long',
    name: 'Trà Ô Long',
    shortName: 'Ô Long',
    category: 'drink_base',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#D97706',
    accentHex: '#15803D',
  },
  {
    id: 'sua_dac',
    name: 'Sữa đặc',
    shortName: 'Sữa đặc',
    category: 'drink_base',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 4,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#FEF9C3',
    accentHex: '#CA8A04',
  },
  {
    id: 'soda_tuoi',
    name: 'Nước Soda',
    shortName: 'Soda',
    category: 'drink_base',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 4,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#BAE6FD',
    accentHex: '#0284C7',
  },

  // ======================== DRINKS: Dãy Chai Syrup Đủ Màu (6) ========================
  {
    id: 'syrup_dau',
    name: 'Syrup Dâu',
    shortName: 'Sy.Dâu',
    category: 'drink_syrup',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 4,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#F43F5E',
    accentHex: '#BE123C',
  },
  {
    id: 'syrup_viet_quat',
    name: 'Syrup Việt Quất',
    shortName: 'Sy.V.Quất',
    category: 'drink_syrup',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#6366F1',
    accentHex: '#3730A3',
  },
  {
    id: 'syrup_khoai_mon',
    name: 'Syrup Khoai Môn',
    shortName: 'Sy.Khoai Môn',
    category: 'drink_syrup',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#C084FC',
    accentHex: '#7E22CE',
  },
  {
    id: 'syrup_duong_den',
    name: 'Syrup Đường Đen',
    shortName: 'Sy.Đường Đen',
    category: 'drink_syrup',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#92400E',
    accentHex: '#451A03',
  },
  {
    id: 'syrup_dao',
    name: 'Syrup Đào',
    shortName: 'Sy.Đào',
    category: 'drink_syrup',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 4,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#FB923C',
    accentHex: '#EA580C',
  },
  {
    id: 'syrup_xoai',
    name: 'Syrup Xoài',
    shortName: 'Sy.Xoài',
    category: 'drink_syrup',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#FACC15',
    accentHex: '#CA8A04',
  },

  // ======================== DRINKS: Khay Đá, Đường & Kem Phủ (5 + shared duong) ========================
  {
    id: 'da_vien',
    name: 'Khay Đá Viên',
    shortName: 'Đá viên',
    category: 'drink_ice_sugar',
    stations: ['drinks'],
    unitPrice: 2,
    restockQty: 6,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#E0F2FE',
    accentHex: '#38BDF8',
  },
  {
    id: 'da_bao',
    name: 'Đá Bào Tuyết',
    shortName: 'Đá bào',
    category: 'drink_ice_sugar',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 5,
    restockPackPrice: 15,
    starterQty: 0,
    colorHex: '#F0F9FF',
    accentHex: '#7DD3FC',
  },
  {
    id: 'duong_nau',
    name: 'Khay Đường Nâu',
    shortName: 'Đường nâu',
    category: 'drink_ice_sugar',
    stations: ['drinks'],
    unitPrice: 2,
    restockQty: 5,
    restockPackPrice: 10,
    starterQty: 0,
    colorHex: '#D97706',
    accentHex: '#78350F',
  },
  {
    id: 'kem_cheese',
    name: 'Kem Cheese Mặn',
    shortName: 'Kem Cheese',
    category: 'drink_ice_sugar',
    stations: ['drinks'],
    unitPrice: 5,
    restockQty: 4,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#FEF3C7',
    accentHex: '#F59E0B',
  },
  {
    id: 'bot_sua',
    name: 'Bọt Sữa Foam',
    shortName: 'Bọt sữa',
    category: 'drink_ice_sugar',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 4,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#FFFFFF',
    accentHex: '#94A3B8',
  },

  // ======================== DRINKS: Topping & Trái Cây Tươi (8) ========================
  {
    id: 'tran_chau_den',
    name: 'Trân châu đen',
    shortName: 'TC Đen',
    category: 'drink_topping',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 4,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#1E293B',
    accentHex: '#0F172A',
  },
  {
    id: 'tran_chau_trang',
    name: 'Trân châu trắng',
    shortName: 'TC Trắng',
    category: 'drink_topping',
    stations: ['drinks'],
    unitPrice: 3,
    restockQty: 4,
    restockPackPrice: 12,
    starterQty: 0,
    colorHex: '#F8FAFC',
    accentHex: '#CBD5E1',
  },
  {
    id: 'khuc_bach',
    name: 'Khúc bạch',
    shortName: 'Khúc bạch',
    category: 'drink_topping',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#FFFDF7',
    accentHex: '#FDE68A',
  },
  {
    id: 'thach_cu_nang',
    name: 'Thạch củ năng',
    shortName: 'Củ năng',
    category: 'drink_topping',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#FDA4AF',
    accentHex: '#E11D48',
  },
  {
    id: 'pudding_trung_top',
    name: 'Pudding trứng',
    shortName: 'Pudding',
    category: 'drink_topping',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#FDE047',
    accentHex: '#92400E',
  },
  {
    id: 'dau_do',
    name: 'Đậu đỏ hầm',
    shortName: 'Đậu đỏ',
    category: 'drink_topping',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#991B1B',
    accentHex: '#450A0A',
  },
  {
    id: 'viet_quat_tuoi',
    name: 'Việt quất tươi',
    shortName: 'Việt quất',
    category: 'drink_topping',
    stations: ['drinks'],
    unitPrice: 5,
    restockQty: 4,
    restockPackPrice: 20,
    starterQty: 0,
    colorHex: '#4F46E5',
    accentHex: '#1E1B4B',
  },
  {
    id: 'banh_oreo',
    name: 'Vụn Oreo',
    shortName: 'Oreo',
    category: 'drink_topping',
    stations: ['drinks'],
    unitPrice: 4,
    restockQty: 4,
    restockPackPrice: 16,
    starterQty: 0,
    colorHex: '#334155',
    accentHex: '#F8FAFC',
  },
];

export const INGREDIENT_BY_ID: Record<IngredientId, IngredientMeta> =
  Object.fromEntries(
    INGREDIENT_CATALOG.map((ing) => [ing.id, ing])
  ) as Record<IngredientId, IngredientMeta>;

// Curated Drink Bar Shelf ordering (6x4 right rack + 6-slot left ice/sugar/cream tray)
export const DRINK_RIGHT_SHELF_IDS: IngredientId[] = [
  // Row 1: 6 Colorful Syrup Bottles
  'syrup_dau',
  'syrup_viet_quat',
  'syrup_khoai_mon',
  'syrup_duong_den',
  'syrup_dao',
  'syrup_xoai',
  // Row 2: 6 Tea, Coffee & Milk Bases
  'ca_phe_phin',
  'hong_tra',
  'tra_o_long',
  'tra_xanh',
  'sua_tuoi',
  'sua_dac',
  // Row 3: 6 Soda, Chocolate, Cream & Fruit
  'soda_tuoi',
  'socola',
  'kem_beo',
  'dau_tay',
  'viet_quat_tuoi',
  'banh_oreo',
  // Row 4: 6 Toppings Tray
  'tran_chau_den',
  'tran_chau_trang',
  'khuc_bach',
  'thach_cu_nang',
  'pudding_trung_top',
  'dau_do',
];

export const DRINK_TRAY_IDS: IngredientId[] = [
  'da_vien',
  'da_bao',
  'duong',
  'duong_nau',
  'kem_cheese',
  'bot_sua',
];

export const DISH_CATALOG: DishMeta[] = [
  // ======================== BẾP ĂN (24 MÓN) ========================
  {
    id: 'sup_tom_nam',
    station: 'food',
    name: 'Súp Tôm Nấm',
    categoryLabel: 'Món Súp',
    vesselId: 'to_su',
    mainIngredients: ['tom_tuoi', 'nam_huong', 'pho_mai'],
    cookingMethod: 'soup',
    seasonings: ['muoi', 'duong'],
    sellPrice: 43,
    tipBonusMax: 6,
    expReward: 3,
    accentHex: '#0284C7',
    platePrimaryHex: '#FEF3C7',
    plateSecondaryHex: '#FB7185',
  },
  {
    id: 'banh_kem_dau',
    station: 'food',
    name: 'Bánh Kem Dâu Tây',
    categoryLabel: 'Món Ngọt',
    vesselId: 'khuon_banh',
    mainIngredients: ['bot_mi', 'trung_ga', 'sua_tuoi', 'dau_tay'],
    cookingMethod: 'bake',
    seasonings: ['duong'],
    sellPrice: 42,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#EC4899',
    platePrimaryHex: '#FFF1F2',
    plateSecondaryHex: '#F43F5E',
  },
  {
    id: 'burger_bo_pho_mai',
    station: 'food',
    name: 'Burger Bò Phô Mai',
    categoryLabel: 'Món Nhanh',
    vesselId: 'dia_tron',
    mainIngredients: ['thit_bo', 'banh_mi_burger', 'ca_chua', 'pho_mai'],
    cookingMethod: 'fry',
    seasonings: ['muoi', 'sot_ca'],
    sellPrice: 50,
    tipBonusMax: 7,
    expReward: 4,
    accentHex: '#D97706',
    platePrimaryHex: '#F59E0B',
    plateSecondaryHex: '#DC2626',
  },
  {
    id: 'mi_y_bo_bam',
    station: 'food',
    name: 'Mì Ý Sốt Bò Băm',
    categoryLabel: 'Món Mì',
    vesselId: 'dia_tron',
    mainIngredients: ['mi_y', 'thit_xay', 'ca_chua', 'hanh_tay'],
    cookingMethod: 'stirfry',
    seasonings: ['dau_an', 'muoi', 'sot_ca'],
    sellPrice: 50,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#EA580C',
    platePrimaryHex: '#FDE047',
    plateSecondaryHex: '#DC2626',
  },
  {
    id: 'bit_tet_khoai_tay',
    station: 'food',
    name: 'Bít Tết Bò Khoai Tây',
    categoryLabel: 'Món Âu',
    vesselId: 'dia_dai',
    mainIngredients: ['thit_bo', 'khoai_tay', 'bong_cai', 'pho_mai'],
    cookingMethod: 'fry',
    seasonings: ['muoi', 'tieu'],
    sellPrice: 50,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#B91C1C',
    platePrimaryHex: '#991B1B',
    plateSecondaryHex: '#FACC15',
  },
  {
    id: 'ca_hoi_ap_chao',
    station: 'food',
    name: 'Cá Hồi Áp Chảo',
    categoryLabel: 'Món Âu',
    vesselId: 'dia_dai',
    mainIngredients: ['ca_hoi', 'bong_cai', 'pho_mai'],
    cookingMethod: 'fry',
    seasonings: ['muoi', 'tieu', 'nuoc_tuong'],
    sellPrice: 49,
    tipBonusMax: 7,
    expReward: 4,
    accentHex: '#EA580C',
    platePrimaryHex: '#FB923C',
    plateSecondaryHex: '#22C55E',
  },
  {
    id: 'com_chien_hai_san',
    station: 'food',
    name: 'Cơm Chiên Hải Sản',
    categoryLabel: 'Món Cơm',
    vesselId: 'dia_tron',
    mainIngredients: ['com_trang', 'tom_tuoi', 'trung_ga', 'hanh_tay'],
    cookingMethod: 'stirfry',
    seasonings: ['dau_an', 'nuoc_tuong', 'muoi'],
    sellPrice: 49,
    tipBonusMax: 6,
    expReward: 3,
    accentHex: '#F59E0B',
    platePrimaryHex: '#FEF08A',
    plateSecondaryHex: '#FB7185',
  },
  {
    id: 'ga_chien_sot_cay',
    station: 'food',
    name: 'Gà Chiên Giòn Sốt Cay',
    categoryLabel: 'Món Chiên',
    vesselId: 'dia_tron',
    mainIngredients: ['uc_ga', 'bot_mi', 'trung_ga'],
    cookingMethod: 'fry',
    seasonings: ['dau_an', 'muoi', 'tuong_ot'],
    sellPrice: 45,
    tipBonusMax: 6,
    expReward: 3,
    accentHex: '#DC2626',
    platePrimaryHex: '#F59E0B',
    plateSecondaryHex: '#EA580C',
  },
  {
    id: 'banh_tart_socola_dau',
    station: 'food',
    name: 'Bánh Tart Sô-cô-la Dâu',
    categoryLabel: 'Món Ngọt',
    vesselId: 'khuon_banh',
    mainIngredients: ['bot_mi', 'trung_ga', 'socola', 'dau_tay'],
    cookingMethod: 'bake',
    seasonings: ['duong', 'dau_an'],
    sellPrice: 48,
    tipBonusMax: 7,
    expReward: 4,
    accentHex: '#78350F',
    platePrimaryHex: '#451A03',
    plateSecondaryHex: '#F43F5E',
  },
  {
    id: 'pudding_trung_caramen',
    station: 'food',
    name: 'Pudding Trứng Caramen',
    categoryLabel: 'Món Ngọt',
    vesselId: 'to_su',
    mainIngredients: ['trung_ga', 'sua_tuoi', 'kem_beo'],
    cookingMethod: 'bake',
    seasonings: ['duong'],
    sellPrice: 36,
    tipBonusMax: 6,
    expReward: 3,
    accentHex: '#D97706',
    platePrimaryHex: '#FDE68A',
    plateSecondaryHex: '#92400E',
  },
  {
    id: 'sup_bong_cai_pho_mai',
    station: 'food',
    name: 'Súp Bông Cải Phô Mai',
    categoryLabel: 'Món Súp',
    vesselId: 'to_su',
    mainIngredients: ['bong_cai', 'khoai_tay', 'pho_mai', 'sua_tuoi'],
    cookingMethod: 'soup',
    seasonings: ['muoi', 'tieu'],
    sellPrice: 44,
    tipBonusMax: 6,
    expReward: 3,
    accentHex: '#16A34A',
    platePrimaryHex: '#BBF7D0',
    plateSecondaryHex: '#FACC15',
  },
  {
    id: 'nam_xao_bo',
    station: 'food',
    name: 'Nấm Xào Bơ Tỏi',
    categoryLabel: 'Món Xào',
    vesselId: 'dia_dai',
    mainIngredients: ['nam_huong', 'pho_mai', 'hanh_tay'],
    cookingMethod: 'stirfry',
    seasonings: ['toi_bam', 'nuoc_tuong', 'tieu'],
    sellPrice: 43,
    tipBonusMax: 6,
    expReward: 3,
    accentHex: '#A16207',
    platePrimaryHex: '#D6B384',
    plateSecondaryHex: '#22C55E',
  },
  {
    id: 'pho_bo_tai',
    station: 'food',
    name: 'Phở Bò Tái Nạm',
    categoryLabel: 'Món Phở',
    vesselId: 'to_su',
    mainIngredients: ['banh_pho', 'thit_bo', 'hanh_tay'],
    cookingMethod: 'soup',
    seasonings: ['muoi', 'nuoc_tuong', 'tieu'],
    sellPrice: 47,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#B45309',
    platePrimaryHex: '#FEF3C7',
    plateSecondaryHex: '#991B1B',
  },
  {
    id: 'muc_chien_gion',
    station: 'food',
    name: 'Mực Vòng Chiên Giòn',
    categoryLabel: 'Món Chiên',
    vesselId: 'dia_tron',
    mainIngredients: ['muc_tuoi', 'bot_mi', 'trung_ga'],
    cookingMethod: 'fry',
    seasonings: ['dau_an', 'muoi', 'tuong_ot'],
    sellPrice: 46,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#F59E0B',
    platePrimaryHex: '#FDE047',
    plateSecondaryHex: '#FB7185',
  },
  {
    id: 'com_suon_nuong',
    station: 'food',
    name: 'Cơm Tấm Sườn Trứng',
    categoryLabel: 'Món Cơm',
    vesselId: 'dia_tron',
    mainIngredients: ['com_trang', 'thit_ba_roi', 'trung_ga', 'ca_chua'],
    cookingMethod: 'fry',
    seasonings: ['nuoc_tuong', 'duong', 'toi_bam'],
    sellPrice: 50,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#D97706',
    platePrimaryHex: '#FFFFFF',
    plateSecondaryHex: '#B45309',
  },
  {
    id: 'matcha_tiramisu',
    station: 'food',
    name: 'Bánh Matcha Tiramisu',
    categoryLabel: 'Món Ngọt',
    vesselId: 'khuon_banh',
    mainIngredients: ['bot_mi', 'tra_xanh', 'kem_beo', 'sua_tuoi'],
    cookingMethod: 'bake',
    seasonings: ['duong'],
    sellPrice: 44,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#16A34A',
    platePrimaryHex: '#BBF7D0',
    plateSecondaryHex: '#166534',
  },
  {
    id: 'banh_mi_chao',
    station: 'food',
    name: 'Bò Né Chảo Nóng',
    categoryLabel: 'Món Âu',
    vesselId: 'dia_dai',
    mainIngredients: ['thit_bo', 'trung_ga', 'khoai_tay', 'pho_mai'],
    cookingMethod: 'fry',
    seasonings: ['toi_bam', 'sot_ca', 'tieu'],
    sellPrice: 52,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#DC2626',
    platePrimaryHex: '#991B1B',
    plateSecondaryHex: '#FDE047',
  },
  {
    id: 'mi_xao_hai_san',
    station: 'food',
    name: 'Mì Xào Hải Sản',
    categoryLabel: 'Món Xào',
    vesselId: 'dia_dai',
    mainIngredients: ['mi_y', 'tom_tuoi', 'muc_tuoi', 'bong_cai'],
    cookingMethod: 'stirfry',
    seasonings: ['dau_an', 'toi_bam', 'nuoc_tuong'],
    sellPrice: 55,
    tipBonusMax: 7,
    expReward: 4,
    accentHex: '#0EA5E9',
    platePrimaryHex: '#FDE047',
    plateSecondaryHex: '#FB7185',
  },
  {
    id: 'ca_hoi_sot_bo',
    station: 'food',
    name: 'Cá Hồi Sốt Bơ Kem',
    categoryLabel: 'Món Âu',
    vesselId: 'dia_dai',
    mainIngredients: ['ca_hoi', 'kem_beo', 'khoai_tay', 'bong_cai'],
    cookingMethod: 'fry',
    seasonings: ['muoi', 'toi_bam'],
    sellPrice: 51,
    tipBonusMax: 7,
    expReward: 4,
    accentHex: '#EA580C',
    platePrimaryHex: '#FB923C',
    plateSecondaryHex: '#FEF3C7',
  },
  {
    id: 'pizza_bo_pho_mai',
    station: 'food',
    name: 'Pizza Bò Phô Mai',
    categoryLabel: 'Món Nướng',
    vesselId: 'khuon_banh',
    mainIngredients: ['bot_mi', 'thit_xay', 'ca_chua', 'pho_mai'],
    cookingMethod: 'bake',
    seasonings: ['sot_ca', 'tieu'],
    sellPrice: 49,
    tipBonusMax: 7,
    expReward: 4,
    accentHex: '#DC2626',
    platePrimaryHex: '#FDE047',
    plateSecondaryHex: '#EF4444',
  },
  {
    id: 'ga_nuong_pho_mai',
    station: 'food',
    name: 'Gà Phô Mai Đút Lò',
    categoryLabel: 'Món Nướng',
    vesselId: 'dia_dai',
    mainIngredients: ['uc_ga', 'pho_mai', 'khoai_tay'],
    cookingMethod: 'bake',
    seasonings: ['toi_bam', 'tuong_ot'],
    sellPrice: 45,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#F59E0B',
    platePrimaryHex: '#FDBA74',
    plateSecondaryHex: '#FACC15',
  },
  {
    id: 'sup_ga_nam_kem',
    station: 'food',
    name: 'Súp Gà Nấm Kem Béo',
    categoryLabel: 'Món Súp',
    vesselId: 'to_su',
    mainIngredients: ['uc_ga', 'nam_huong', 'kem_beo', 'sua_tuoi'],
    cookingMethod: 'soup',
    seasonings: ['muoi', 'tieu'],
    sellPrice: 49,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#0EA5E9',
    platePrimaryHex: '#FFFDF7',
    plateSecondaryHex: '#D6B384',
  },
  {
    id: 'com_bo_xao_toi',
    station: 'food',
    name: 'Cơm Bò Lúc Lắc',
    categoryLabel: 'Món Cơm',
    vesselId: 'dia_tron',
    mainIngredients: ['com_trang', 'thit_bo', 'ca_chua', 'hanh_tay'],
    cookingMethod: 'stirfry',
    seasonings: ['nuoc_tuong', 'toi_bam', 'tieu'],
    sellPrice: 52,
    tipBonusMax: 7,
    expReward: 4,
    accentHex: '#B91C1C',
    platePrimaryHex: '#FFFFFF',
    plateSecondaryHex: '#991B1B',
  },
  {
    id: 'banh_crepe_socola',
    station: 'food',
    name: 'Bánh Crepe Sô-cô-la Dâu',
    categoryLabel: 'Món Ngọt',
    vesselId: 'khuon_banh',
    mainIngredients: ['bot_mi', 'trung_ga', 'socola', 'dau_tay', 'kem_beo'],
    cookingMethod: 'bake',
    seasonings: ['duong'],
    sellPrice: 51,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#92400E',
    platePrimaryHex: '#FDE68A',
    plateSecondaryHex: '#F43F5E',
  },

  // ======================== QUẦY NƯỚC: 1 CÔNG ĐOẠN (16 MÓN) ========================
  {
    id: 'ca_phe_den_da',
    station: 'drinks',
    name: 'Cà Phê Đen Đá',
    categoryLabel: 'Cà Phê',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['ca_phe_phin', 'duong', 'da_vien'],
    cookingMethod: 'brew_espresso',
    seasonings: [],
    sellPrice: 31,
    tipBonusMax: 5,
    expReward: 3,
    accentHex: '#451A03',
    platePrimaryHex: '#78350F',
    plateSecondaryHex: '#BAE6FD',
  },
  {
    id: 'ca_phe_sua_da',
    station: 'drinks',
    name: 'Cà Phê Sữa Đá',
    categoryLabel: 'Cà Phê',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['ca_phe_phin', 'sua_dac', 'da_vien'],
    cookingMethod: 'brew_espresso',
    seasonings: [],
    sellPrice: 32,
    tipBonusMax: 5,
    expReward: 3,
    accentHex: '#92400E',
    platePrimaryHex: '#D97706',
    plateSecondaryHex: '#FEF3C7',
  },
  {
    id: 'ca_phe_truyen_thong_nong',
    station: 'drinks',
    name: 'Cà Phê Phin Nóng',
    categoryLabel: 'Đồ Nóng',
    vesselId: 'tach_su_nong',
    mainIngredients: ['ca_phe_phin', 'sua_dac', 'duong_nau'],
    cookingMethod: 'brew_espresso',
    seasonings: [],
    sellPrice: 32,
    tipBonusMax: 5,
    expReward: 3,
    accentHex: '#78350F',
    platePrimaryHex: '#92400E',
    plateSecondaryHex: '#FEF9C3',
  },
  {
    id: 'bac_xiu_da',
    station: 'drinks',
    name: 'Bạc Xỉu Đá',
    categoryLabel: 'Cà Phê',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['ca_phe_phin', 'sua_tuoi', 'sua_dac', 'da_vien'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 36,
    tipBonusMax: 6,
    expReward: 3,
    accentHex: '#B45309',
    platePrimaryHex: '#FFFDF7',
    plateSecondaryHex: '#D97706',
  },
  {
    id: 'matcha_latte_nong',
    station: 'drinks',
    name: 'Matcha Latte Nóng',
    categoryLabel: 'Đồ Nóng',
    vesselId: 'tach_su_nong',
    mainIngredients: ['tra_xanh', 'sua_tuoi', 'duong', 'bot_sua'],
    cookingMethod: 'brew_espresso',
    seasonings: [],
    sellPrice: 39,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#16A34A',
    platePrimaryHex: '#4ADE80',
    plateSecondaryHex: '#FFFFFF',
  },
  {
    id: 'matcha_latte_da',
    station: 'drinks',
    name: 'Matcha Latte Đá',
    categoryLabel: 'Matcha',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['tra_xanh', 'sua_tuoi', 'duong', 'da_vien'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 38,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#22C55E',
    platePrimaryHex: '#86EFAC',
    plateSecondaryHex: '#FFFFFF',
  },
  {
    id: 'cacao_sua_nong',
    station: 'drinks',
    name: 'Ca Cao Sữa Nóng',
    categoryLabel: 'Đồ Nóng',
    vesselId: 'tach_su_nong',
    mainIngredients: ['socola', 'sua_tuoi', 'kem_beo', 'duong'],
    cookingMethod: 'brew_espresso',
    seasonings: [],
    sellPrice: 41,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#78350F',
    platePrimaryHex: '#78350F',
    plateSecondaryHex: '#FFF1F2',
  },
  {
    id: 'tra_sua_truyen_thong',
    station: 'drinks',
    name: 'Trà Sữa Trân Châu',
    categoryLabel: 'Trà Sữa',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['hong_tra', 'sua_tuoi', 'duong', 'da_vien', 'tran_chau_den'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 38,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#D97706',
    platePrimaryHex: '#F3D5B5',
    plateSecondaryHex: '#1E293B',
  },
  {
    id: 'tra_sua_dau',
    station: 'drinks',
    name: 'Trà Sữa Syrup Dâu',
    categoryLabel: 'Trà Sữa',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['hong_tra', 'sua_tuoi', 'syrup_dau', 'da_vien', 'tran_chau_trang'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 39,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#F43F5E',
    platePrimaryHex: '#FDA4AF',
    plateSecondaryHex: '#FFFFFF',
  },
  {
    id: 'tra_sua_viet_quat',
    station: 'drinks',
    name: 'Trà Sữa Việt Quất',
    categoryLabel: 'Trà Sữa',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['tra_o_long', 'sua_tuoi', 'syrup_viet_quat', 'da_vien', 'thach_cu_nang'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 42,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#6366F1',
    platePrimaryHex: '#A5B4FC',
    plateSecondaryHex: '#FDA4AF',
  },
  {
    id: 'tra_sua_o_long_khuc_bach',
    station: 'drinks',
    name: 'Trà Sữa Ô Long Khúc Bạch',
    categoryLabel: 'Trà Sữa',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['tra_o_long', 'sua_tuoi', 'duong', 'da_vien', 'khuc_bach'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 40,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#F59E0B',
    platePrimaryHex: '#FDE68A',
    plateSecondaryHex: '#FFFFFF',
  },
  {
    id: 'tra_dao_thach_cu_nang',
    station: 'drinks',
    name: 'Trà Đào Thạch Củ Năng',
    categoryLabel: 'Trà Trái Cây',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['hong_tra', 'syrup_dao', 'duong', 'da_vien', 'thach_cu_nang'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 38,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#FB923C',
    platePrimaryHex: '#FDBA74',
    plateSecondaryHex: '#E11D48',
  },
  {
    id: 'tra_xoai_tran_chau_trang',
    station: 'drinks',
    name: 'Trà Xoài Trân Châu Trắng',
    categoryLabel: 'Trà Trái Cây',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['tra_o_long', 'syrup_xoai', 'duong', 'da_vien', 'tran_chau_trang'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 39,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#EAB308',
    platePrimaryHex: '#FDE047',
    plateSecondaryHex: '#FFFFFF',
  },
  {
    id: 'soda_dau_tay',
    station: 'drinks',
    name: 'Soda Dâu Tây Tươi',
    categoryLabel: 'Soda',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['soda_tuoi', 'syrup_dau', 'dau_tay', 'da_vien', 'thach_cu_nang'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 42,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#E11D48',
    platePrimaryHex: '#FB7185',
    plateSecondaryHex: '#BAE6FD',
  },
  {
    id: 'soda_viet_quat',
    station: 'drinks',
    name: 'Soda Việt Quất',
    categoryLabel: 'Soda',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['soda_tuoi', 'syrup_viet_quat', 'viet_quat_tuoi', 'da_vien'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 38,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#4F46E5',
    platePrimaryHex: '#818CF8',
    plateSecondaryHex: '#BAE6FD',
  },
  {
    id: 'soda_dao_xoai',
    station: 'drinks',
    name: 'Soda Đào Xoài Nhiệt Đới',
    categoryLabel: 'Soda',
    vesselId: 'ly_thuy_tinh',
    mainIngredients: ['soda_tuoi', 'syrup_dao', 'syrup_xoai', 'da_vien', 'tran_chau_trang'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    sellPrice: 39,
    tipBonusMax: 6,
    expReward: 4,
    accentHex: '#F97316',
    platePrimaryHex: '#FACC15',
    plateSecondaryHex: '#FB923C',
  },

  // ======================== QUẦY NƯỚC: 2 CÔNG ĐOẠN & BINGSU (12 MÓN) ========================
  {
    id: 'cappuccino',
    station: 'drinks',
    name: 'Cappuccino Nghệ Thuật',
    categoryLabel: 'Đồ Nóng · 2 Bước',
    vesselId: 'tach_su_nong',
    mainIngredients: ['ca_phe_phin', 'sua_tuoi', 'duong'],
    cookingMethod: 'brew_espresso',
    seasonings: [],
    stage2Ingredients: ['bot_sua', 'socola'],
    stage2Method: 'blend_foam',
    sellPrice: 47,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#B45309',
    platePrimaryHex: '#92400E',
    plateSecondaryHex: '#FFFFFF',
  },
  {
    id: 'ca_phe_muoi_kem',
    station: 'drinks',
    name: 'Cà Phê Muối Kem Béo',
    categoryLabel: 'Đặc Biệt · 2 Bước',
    vesselId: 'ly_kem_cheese',
    mainIngredients: ['ca_phe_phin', 'sua_dac', 'da_vien'],
    cookingMethod: 'brew_espresso',
    seasonings: [],
    stage2Ingredients: ['kem_cheese', 'kem_beo'],
    stage2Method: 'blend_foam',
    sellPrice: 47,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#78350F',
    platePrimaryHex: '#92400E',
    plateSecondaryHex: '#FEF3C7',
  },
  {
    id: 'matcha_kem_man',
    station: 'drinks',
    name: 'Matcha Kem Cheese Mặn',
    categoryLabel: 'Đặc Biệt · 2 Bước',
    vesselId: 'ly_kem_cheese',
    mainIngredients: ['tra_xanh', 'sua_tuoi', 'duong', 'da_vien'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    stage2Ingredients: ['kem_cheese', 'tran_chau_trang'],
    stage2Method: 'blend_foam',
    sellPrice: 50,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#16A34A',
    platePrimaryHex: '#4ADE80',
    plateSecondaryHex: '#FEF3C7',
  },
  {
    id: 'sua_tuoi_tran_chau_duong_den',
    station: 'drinks',
    name: 'Sữa Tươi Trân Châu Đường Đen',
    categoryLabel: 'Hot Trend · 2 Bước',
    vesselId: 'ly_kem_cheese',
    mainIngredients: ['sua_tuoi', 'syrup_duong_den', 'da_vien'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    stage2Ingredients: ['tran_chau_den', 'duong_nau', 'kem_cheese'],
    stage2Method: 'blend_foam',
    sellPrice: 48,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#92400E',
    platePrimaryHex: '#FFFFFF',
    plateSecondaryHex: '#451A03',
  },
  {
    id: 'sua_tuoi_kem_cheese',
    station: 'drinks',
    name: 'Kem Cheese Sữa Tươi',
    categoryLabel: 'Hot Trend · 2 Bước',
    vesselId: 'ly_kem_cheese',
    mainIngredients: ['sua_tuoi', 'sua_dac', 'da_vien'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    stage2Ingredients: ['kem_cheese', 'duong_nau', 'khuc_bach'],
    stage2Method: 'blend_foam',
    sellPrice: 48,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#F59E0B',
    platePrimaryHex: '#FFFDF7',
    plateSecondaryHex: '#FDE68A',
  },
  {
    id: 'tra_sua_khoai_mon',
    station: 'drinks',
    name: 'Trà Sữa Khoai Môn Kem',
    categoryLabel: 'Trà Sữa · 2 Bước',
    vesselId: 'ly_kem_cheese',
    mainIngredients: ['hong_tra', 'sua_tuoi', 'syrup_khoai_mon', 'da_vien'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    stage2Ingredients: ['pudding_trung_top', 'kem_cheese'],
    stage2Method: 'blend_foam',
    sellPrice: 50,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#9333EA',
    platePrimaryHex: '#D8B4FE',
    plateSecondaryHex: '#FEF3C7',
  },
  {
    id: 'cacao_kem_cheese_oreo',
    station: 'drinks',
    name: 'Ca Cao Kem Cheese Oreo',
    categoryLabel: 'Đặc Biệt · 2 Bước',
    vesselId: 'ly_kem_cheese',
    mainIngredients: ['socola', 'sua_tuoi', 'duong', 'da_vien'],
    cookingMethod: 'shake_tea',
    seasonings: [],
    stage2Ingredients: ['kem_cheese', 'banh_oreo'],
    stage2Method: 'blend_foam',
    sellPrice: 51,
    tipBonusMax: 7,
    expReward: 5,
    accentHex: '#451A03',
    platePrimaryHex: '#78350F',
    plateSecondaryHex: '#334155',
  },
  {
    id: 'bingsu_dau_tay',
    station: 'drinks',
    name: 'Bingsu Dâu Tây Tuyết',
    categoryLabel: 'Bingsu · 2 Bước',
    vesselId: 'to_bingsu',
    mainIngredients: ['da_bao', 'sua_tuoi', 'sua_dac'],
    cookingMethod: 'shave_bingsu',
    seasonings: [],
    stage2Ingredients: ['dau_tay', 'syrup_dau', 'kem_beo', 'khuc_bach'],
    stage2Method: 'blend_foam',
    sellPrice: 57,
    tipBonusMax: 8,
    expReward: 6,
    accentHex: '#F43F5E',
    platePrimaryHex: '#FFF1F2',
    plateSecondaryHex: '#F43F5E',
  },
  {
    id: 'bingsu_matcha_dau_do',
    station: 'drinks',
    name: 'Bingsu Matcha Đậu Đỏ',
    categoryLabel: 'Bingsu · 2 Bước',
    vesselId: 'to_bingsu',
    mainIngredients: ['da_bao', 'sua_tuoi', 'sua_dac'],
    cookingMethod: 'shave_bingsu',
    seasonings: [],
    stage2Ingredients: ['tra_xanh', 'dau_do', 'kem_beo', 'tran_chau_trang'],
    stage2Method: 'blend_foam',
    sellPrice: 57,
    tipBonusMax: 8,
    expReward: 6,
    accentHex: '#16A34A',
    platePrimaryHex: '#DCFCE7',
    plateSecondaryHex: '#991B1B',
  },
  {
    id: 'bingsu_viet_quat',
    station: 'drinks',
    name: 'Bingsu Việt Quất Kem Cheese',
    categoryLabel: 'Bingsu · 2 Bước',
    vesselId: 'to_bingsu',
    mainIngredients: ['da_bao', 'sua_tuoi', 'duong'],
    cookingMethod: 'shave_bingsu',
    seasonings: [],
    stage2Ingredients: ['viet_quat_tuoi', 'syrup_viet_quat', 'kem_cheese', 'thach_cu_nang'],
    stage2Method: 'blend_foam',
    sellPrice: 56,
    tipBonusMax: 8,
    expReward: 6,
    accentHex: '#4F46E5',
    platePrimaryHex: '#EEF2FF',
    plateSecondaryHex: '#4F46E5',
  },
  {
    id: 'bingsu_socola_oreo',
    station: 'drinks',
    name: 'Bingsu Sô-cô-la Oreo',
    categoryLabel: 'Bingsu · 2 Bước',
    vesselId: 'to_bingsu',
    mainIngredients: ['da_bao', 'sua_tuoi', 'sua_dac'],
    cookingMethod: 'shave_bingsu',
    seasonings: [],
    stage2Ingredients: ['socola', 'banh_oreo', 'kem_beo', 'pudding_trung_top'],
    stage2Method: 'blend_foam',
    sellPrice: 58,
    tipBonusMax: 8,
    expReward: 6,
    accentHex: '#78350F',
    platePrimaryHex: '#FEF3C7',
    plateSecondaryHex: '#334155',
  },
  {
    id: 'bingsu_xoai_khuc_bach',
    station: 'drinks',
    name: 'Bingsu Xoài Khúc Bạch',
    categoryLabel: 'Bingsu · 2 Bước',
    vesselId: 'to_bingsu',
    mainIngredients: ['da_bao', 'sua_tuoi', 'sua_dac'],
    cookingMethod: 'shave_bingsu',
    seasonings: [],
    stage2Ingredients: ['syrup_xoai', 'khuc_bach', 'kem_beo', 'tran_chau_trang'],
    stage2Method: 'blend_foam',
    sellPrice: 55,
    tipBonusMax: 8,
    expReward: 6,
    accentHex: '#EAB308',
    platePrimaryHex: '#FEF9C3',
    plateSecondaryHex: '#F59E0B',
  },
];

export const DISH_BY_ID: Record<DishId, DishMeta> = Object.fromEntries(
  DISH_CATALOG.map((d) => [d.id, d])
) as Record<DishId, DishMeta>;

export function isTwoStageDish(dish: DishMeta): boolean {
  return Boolean(
    dish.stage2Ingredients &&
      dish.stage2Ingredients.length > 0 &&
      dish.stage2Method
  );
}

export function getAllDishIngredients(dish: DishMeta): IngredientId[] {
  const seen = new Set<IngredientId>();
  for (const id of dish.mainIngredients) seen.add(id);
  for (const id of dish.seasonings) seen.add(id);
  if (dish.stage2Ingredients) {
    for (const id of dish.stage2Ingredients) seen.add(id);
  }
  return Array.from(seen);
}

export const RESTAURANT_WALL_THEMES: RestaurantThemeMeta<RestaurantWallId>[] = [
  {
    id: 'modern_cream',
    name: 'Kem Hiện Đại',
    price: 0,
    primaryHex: '#FAF5EC',
    secondaryHex: '#EDE2D0',
    trimHex: '#C8A97E',
  },
  {
    id: 'white_subway',
    name: 'Gạch Trắng Subway',
    price: 90,
    primaryHex: '#F8FAFC',
    secondaryHex: '#E2E8F0',
    trimHex: '#64748B',
  },
  {
    id: 'oak_slat',
    name: 'Gỗ Sồi Nan Dọc',
    price: 120,
    primaryHex: '#E9D5B7',
    secondaryHex: '#C8A275',
    trimHex: '#7C4F28',
  },
  {
    id: 'sage_bistro',
    name: 'Xanh Sage Bistro',
    price: 130,
    primaryHex: '#DCE8DF',
    secondaryHex: '#B7CEBE',
    trimHex: '#4E7058',
  },
  {
    id: 'marble_luxe',
    name: 'Đá Cẩm Thạch Vàng',
    price: 180,
    primaryHex: '#FFFFFF',
    secondaryHex: '#E8E3D9',
    trimHex: '#D4A537',
  },
  {
    id: 'espresso_chic',
    name: 'Than Chì Sang Trọng',
    price: 180,
    primaryHex: '#334155',
    secondaryHex: '#1E293B',
    trimHex: '#F59E0B',
  },
  {
    id: 'brick_loft',
    name: 'Gạch Đỏ Loft',
    price: 140,
    primaryHex: '#C86D51',
    secondaryHex: '#A65239',
    trimHex: '#5C2C1D',
  },
  {
    id: 'sakura_pastel',
    name: 'Hồng Phấn Sakura',
    price: 150,
    primaryHex: '#FCE7F3',
    secondaryHex: '#FBCFE8',
    trimHex: '#DB2777',
  },
  {
    id: 'mint_ceramic',
    name: 'Gạch Men Bạc Hà',
    price: 135,
    primaryHex: '#D1FAE5',
    secondaryHex: '#A7F3D0',
    trimHex: '#059669',
  },
  {
    id: 'warm_cedar',
    name: 'Gỗ Tuyết Tùng Ấm',
    price: 160,
    primaryHex: '#B47B48',
    secondaryHex: '#8E5A30',
    trimHex: '#4A2B13',
  },
  {
    id: 'sky_striped',
    name: 'Kẻ Sọc Trời Xanh',
    price: 125,
    primaryHex: '#E0F2FE',
    secondaryHex: '#BAE6FD',
    trimHex: '#0284C7',
  },
  {
    id: 'terracotta_wall',
    name: 'Vữa Đất Nung Ấm',
    price: 145,
    primaryHex: '#EED2BE',
    secondaryHex: '#DDB192',
    trimHex: '#9A4B28',
  },
];

export const RESTAURANT_FLOOR_THEMES: RestaurantThemeMeta<RestaurantFloorId>[] = [
  {
    id: 'light_oak',
    name: 'Sàn Gỗ Sồi',
    price: 0,
    primaryHex: '#D8B384',
    secondaryHex: '#C59A68',
    trimHex: '#9A6F43',
  },
  {
    id: 'white_marble',
    name: 'Đá Marble Trắng',
    price: 110,
    primaryHex: '#F1F5F9',
    secondaryHex: '#E2E8F0',
    trimHex: '#CBD5E1',
  },
  {
    id: 'terrazzo_pastel',
    name: 'Gạch Terrazzo',
    price: 125,
    primaryHex: '#F5F0EB',
    secondaryHex: '#E5DBD2',
    trimHex: '#F472B6',
  },
  {
    id: 'bistro_checker',
    name: 'Gạch Ô Cờ Bistro',
    price: 140,
    primaryHex: '#F8FAFC',
    secondaryHex: '#334155',
    trimHex: '#94A3B8',
  },
  {
    id: 'walnut_herringbone',
    name: 'Gỗ Óc Chó Xương Cá',
    price: 165,
    primaryHex: '#9A6842',
    secondaryHex: '#7D5131',
    trimHex: '#59371E',
  },
  {
    id: 'slate_modern',
    name: 'Đá Slate Xám Đậm',
    price: 165,
    primaryHex: '#475569',
    secondaryHex: '#334155',
    trimHex: '#1E293B',
  },
  {
    id: 'bamboo_tatami',
    name: 'Chiếu Tre Nhật',
    price: 130,
    primaryHex: '#E5DFB7',
    secondaryHex: '#D5CE9B',
    trimHex: '#6B7C45',
  },
  {
    id: 'mosaic_blue',
    name: 'Mosaic Xanh Biển',
    price: 150,
    primaryHex: '#E0F2FE',
    secondaryHex: '#7DD3FC',
    trimHex: '#0369A1',
  },
  {
    id: 'cream_travertine',
    name: 'Đá Travertine Kem',
    price: 155,
    primaryHex: '#F7EFE2',
    secondaryHex: '#EADCCB',
    trimHex: '#C2A88B',
  },
  {
    id: 'retro_check_red',
    name: 'Ô Cờ Retro Đỏ',
    price: 145,
    primaryHex: '#FFF1F2',
    secondaryHex: '#BE123C',
    trimHex: '#881337',
  },
  {
    id: 'granite_speckle',
    name: 'Đá Granite Xám',
    price: 160,
    primaryHex: '#CBD5E1',
    secondaryHex: '#94A3B8',
    trimHex: '#64748B',
  },
  {
    id: 'honey_parquet',
    name: 'Gỗ Mật Ong Bóng',
    price: 170,
    primaryHex: '#E3B469',
    secondaryHex: '#CD994B',
    trimHex: '#8E6224',
  },
];

export const RESTAURANT_DECOR_CATALOG: RestaurantDecorItemMeta[] = [
  {
    id: 'bistro_window',
    name: 'Cửa Sổ Bistro',
    price: 160,
    widthPx: 112,
    heightPx: 80,
    starterCount: 4,
    placement: 'wall',
  },
  {
    id: 'menu_board',
    name: 'Bảng Menu Phấn',
    price: 180,
    widthPx: 88,
    heightPx: 68,
    starterCount: 1,
    placement: 'wall',
  },
  {
    id: 'wall_shelf',
    name: 'Kệ Gỗ Treo Tường',
    price: 150,
    widthPx: 94,
    heightPx: 44,
    starterCount: 1,
    placement: 'wall',
  },
  {
    id: 'framed_art',
    name: 'Tranh Ẩm Thực',
    price: 140,
    widthPx: 66,
    heightPx: 36,
    starterCount: 1,
    placement: 'wall',
  },
  {
    id: 'plant_leafy_pot',
    name: 'Chậu Bàng Quán Lớn',
    price: 170,
    widthPx: 86,
    heightPx: 126,
    starterCount: 2,
    placement: 'floor',
  },
  {
    id: 'plant_snake_pot',
    name: 'Chậu Lưỡi Hổ Lớn',
    price: 165,
    widthPx: 72,
    heightPx: 124,
    starterCount: 1,
    placement: 'floor',
  },
  {
    id: 'plant_linh_sam',
    name: 'Chậu Linh Sam Tím',
    price: 260,
    widthPx: 96,
    heightPx: 106,
    starterCount: 1,
    placement: 'floor',
  },
  {
    id: 'plant_maple_pot',
    name: 'Chậu Phong Lá Đỏ',
    price: 290,
    widthPx: 104,
    heightPx: 110,
    starterCount: 1,
    placement: 'floor',
  },
];

export const RESTAURANT_DECOR_BY_ID: Record<
  RestaurantDecorItemId,
  RestaurantDecorItemMeta
> = Object.fromEntries(
  RESTAURANT_DECOR_CATALOG.map((d) => [d.id, d])
) as Record<RestaurantDecorItemId, RestaurantDecorItemMeta>;

export function createStarterDecorInventory(): Record<
  RestaurantDecorItemId,
  number
> {
  return Object.fromEntries(
    RESTAURANT_DECOR_CATALOG.map((d) => [d.id, d.starterCount])
  ) as Record<RestaurantDecorItemId, number>;
}

export function createStarterPlacedDecor(): PlacedRestaurantDecorItem[] {
  return [
    { instanceId: 'decor_win_1', itemId: 'bistro_window', x: 510, y: 24 },
    { instanceId: 'decor_menu_1', itemId: 'menu_board', x: 644, y: 28 },
    { instanceId: 'decor_win_2', itemId: 'bistro_window', x: 752, y: 24 },
    { instanceId: 'decor_art_1', itemId: 'framed_art', x: 896, y: 24 },
    { instanceId: 'decor_shelf_1', itemId: 'wall_shelf', x: 882, y: 62 },
    { instanceId: 'decor_win_3', itemId: 'bistro_window', x: 994, y: 24 },
    { instanceId: 'decor_win_4', itemId: 'bistro_window', x: 1136, y: 24 },
    { instanceId: 'decor_plant_sw', itemId: 'plant_leafy_pot', x: 34, y: 434 },
    { instanceId: 'decor_plant_se', itemId: 'plant_leafy_pot', x: 1158, y: 586 },
  ];
}

export function createStarterPantryStock(): Record<IngredientId, number> {
  return Object.fromEntries(
    INGREDIENT_CATALOG.map((ing) => [ing.id, ing.starterQty])
  ) as Record<IngredientId, number>;
}

export function createDefaultRestaurantState(): RestaurantSavedState {
  return {
    pantryStock: createStarterPantryStock(),
    wallId: 'modern_cream',
    floorId: 'light_oak',
    unlockedWalls: ['modern_cream'],
    unlockedFloors: ['light_oak'],
    decorInventory: createStarterDecorInventory(),
    placedDecor: createStarterPlacedDecor(),
    totalServed: 0,
    coinsEarned: 0,
    pantryZeroStarted: true,
    staffHiredUntil: 0,
    staffShiftMinutes: 15,
  };
}

export function getDishIngredientCost(dish: DishMeta): number {
  let sum = 0;
  for (const id of getAllDishIngredients(dish)) {
    sum += INGREDIENT_BY_ID[id]?.unitPrice ?? 0;
  }
  return sum;
}

export function hasIngredientsForDish(
  dish: DishMeta,
  stock: Record<IngredientId, number>
): boolean {
  for (const id of getAllDishIngredients(dish)) {
    if ((stock[id] ?? 0) <= 0) return false;
  }
  return true;
}
