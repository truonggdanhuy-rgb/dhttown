export type VesselId = 'to_su' | 'dia_tron' | 'dia_dai' | 'khuon_banh';

export type IngredientCategory = 'protein' | 'produce' | 'sweet' | 'seasoning';

export type IngredientId =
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
  | 'toi_bam';

export type CookingMethodId = 'soup' | 'fry' | 'stirfry' | 'bake';

export type DishId =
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
  | 'mi_xao_hai_san';

export interface VesselMeta {
  id: VesselId;
  name: string;
  shortDesc: string;
  accentHex: string;
}

export interface IngredientMeta {
  id: IngredientId;
  name: string;
  category: IngredientCategory;
  unitPrice: number;
  restockQty: number;
  restockPackPrice: number;
  starterQty: number;
  colorHex: string;
  accentHex: string;
}

export interface CookingMethodMeta {
  id: CookingMethodId;
  label: string;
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
  name: string;
  categoryLabel: string;
  vesselId: VesselId;
  mainIngredients: IngredientId[];
  cookingMethod: CookingMethodId;
  seasonings: IngredientId[];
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
}

export const VESSEL_CATALOG: VesselMeta[] = [
  {
    id: 'to_su',
    name: 'Tô Sứ Sâu',
    shortDesc: 'Dùng cho Phở, Súp & Pudding',
    accentHex: '#0EA5E9',
  },
  {
    id: 'dia_tron',
    name: 'Dĩa Tròn Lớn',
    shortDesc: 'Dùng cho Burger, Mì Ý, Cơm & Món Chiên',
    accentHex: '#F97316',
  },
  {
    id: 'dia_dai',
    name: 'Dĩa Dài Gốm Sứ',
    shortDesc: 'Dùng cho Bít tết, Cá hồi, Bò né & Mì xào',
    accentHex: '#10B981',
  },
  {
    id: 'khuon_banh',
    name: 'Khuôn & Đế Bánh',
    shortDesc: 'Dùng cho Bánh kem, Tart & Tiramisu',
    accentHex: '#EC4899',
  },
];

export const VESSEL_BY_ID: Record<VesselId, VesselMeta> = Object.fromEntries(
  VESSEL_CATALOG.map((v) => [v.id, v])
) as Record<VesselId, VesselMeta>;

export const COOKING_METHOD_CATALOG: CookingMethodMeta[] = [
  {
    id: 'soup',
    label: 'Nấu Súp',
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
    label: 'Chiên / Áp Chảo',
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
    label: 'Xào Lửa Lớn',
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
    label: 'Đánh Bột & Nướng',
    applianceName: 'Lò Nướng Đối Lưu',
    durationMs: 1850,
    accentHex: '#DB2777',
    minTemp: 40,
    maxTemp: 240,
    targetMinTemp: 145,
    targetMaxTemp: 182,
    needlePeriodMs: 1750,
  },
];

export const COOKING_METHOD_BY_ID: Record<CookingMethodId, CookingMethodMeta> =
  Object.fromEntries(
    COOKING_METHOD_CATALOG.map((m) => [m.id, m])
  ) as Record<CookingMethodId, CookingMethodMeta>;

export const INGREDIENT_CATALOG: IngredientMeta[] = [
  // Hải sản, Thịt & Trứng (8)
  {
    id: 'tom_tuoi',
    name: 'Tôm tươi',
    category: 'protein',
    unitPrice: 7,
    restockQty: 6,
    restockPackPrice: 42,
    starterQty: 10,
    colorHex: '#FB7185',
    accentHex: '#F43F5E',
  },
  {
    id: 'thit_bo',
    name: 'Thịt bò thăn',
    category: 'protein',
    unitPrice: 9,
    restockQty: 6,
    restockPackPrice: 54,
    starterQty: 8,
    colorHex: '#DC2626',
    accentHex: '#991B1B',
  },
  {
    id: 'ca_hoi',
    name: 'Cá hồi phi lê',
    category: 'protein',
    unitPrice: 9,
    restockQty: 6,
    restockPackPrice: 54,
    starterQty: 8,
    colorHex: '#FB923C',
    accentHex: '#EA580C',
  },
  {
    id: 'uc_ga',
    name: 'Ức gà',
    category: 'protein',
    unitPrice: 7,
    restockQty: 6,
    restockPackPrice: 42,
    starterQty: 10,
    colorHex: '#FDBA74',
    accentHex: '#D97706',
  },
  {
    id: 'thit_xay',
    name: 'Thịt băm',
    category: 'protein',
    unitPrice: 7,
    restockQty: 6,
    restockPackPrice: 42,
    starterQty: 10,
    colorHex: '#EF4444',
    accentHex: '#B91C1C',
  },
  {
    id: 'thit_ba_roi',
    name: 'Sườn cốt lết',
    category: 'protein',
    unitPrice: 8,
    restockQty: 6,
    restockPackPrice: 48,
    starterQty: 8,
    colorHex: '#F87171',
    accentHex: '#B91C1C',
  },
  {
    id: 'muc_tuoi',
    name: 'Mực tươi',
    category: 'protein',
    unitPrice: 8,
    restockQty: 6,
    restockPackPrice: 48,
    starterQty: 8,
    colorHex: '#FDE2E4',
    accentHex: '#BE123C',
  },
  {
    id: 'trung_ga',
    name: 'Trứng gà',
    category: 'protein',
    unitPrice: 4,
    restockQty: 10,
    restockPackPrice: 40,
    starterQty: 12,
    colorHex: '#FDE68A',
    accentHex: '#F59E0B',
  },

  // Rau củ, Nấm & Bơ Phô mai (6)
  {
    id: 'nam_huong',
    name: 'Nấm hương',
    category: 'produce',
    unitPrice: 5,
    restockQty: 8,
    restockPackPrice: 40,
    starterQty: 10,
    colorHex: '#D6B384',
    accentHex: '#78350F',
  },
  {
    id: 'ca_chua',
    name: 'Cà chua',
    category: 'produce',
    unitPrice: 4,
    restockQty: 8,
    restockPackPrice: 32,
    starterQty: 12,
    colorHex: '#EF4444',
    accentHex: '#16A34A',
  },
  {
    id: 'hanh_tay',
    name: 'Hành tây',
    category: 'produce',
    unitPrice: 4,
    restockQty: 8,
    restockPackPrice: 32,
    starterQty: 12,
    colorHex: '#E9D5FF',
    accentHex: '#9333EA',
  },
  {
    id: 'bong_cai',
    name: 'Bông cải xanh',
    category: 'produce',
    unitPrice: 5,
    restockQty: 8,
    restockPackPrice: 40,
    starterQty: 10,
    colorHex: '#22C55E',
    accentHex: '#15803D',
  },
  {
    id: 'khoai_tay',
    name: 'Khoai tây',
    category: 'produce',
    unitPrice: 4,
    restockQty: 8,
    restockPackPrice: 32,
    starterQty: 12,
    colorHex: '#EAB308',
    accentHex: '#A16207',
  },
  {
    id: 'pho_mai',
    name: 'Bơ & Phô mai',
    category: 'produce',
    unitPrice: 5,
    restockQty: 8,
    restockPackPrice: 40,
    starterQty: 10,
    colorHex: '#FACC15',
    accentHex: '#CA8A04',
  },

  // Bột, Sữa, Tinh bột & Đồ ngọt (10)
  {
    id: 'bot_mi',
    name: 'Bột mì',
    category: 'sweet',
    unitPrice: 4,
    restockQty: 10,
    restockPackPrice: 40,
    starterQty: 12,
    colorHex: '#FEF3C7',
    accentHex: '#0284C7',
  },
  {
    id: 'sua_tuoi',
    name: 'Sữa tươi',
    category: 'sweet',
    unitPrice: 4,
    restockQty: 8,
    restockPackPrice: 32,
    starterQty: 10,
    colorHex: '#F8FAFC',
    accentHex: '#38BDF8',
  },
  {
    id: 'kem_beo',
    name: 'Kem béo',
    category: 'sweet',
    unitPrice: 5,
    restockQty: 8,
    restockPackPrice: 40,
    starterQty: 10,
    colorHex: '#FFF1F2',
    accentHex: '#F472B6',
  },
  {
    id: 'dau_tay',
    name: 'Dâu tây',
    category: 'sweet',
    unitPrice: 6,
    restockQty: 8,
    restockPackPrice: 48,
    starterQty: 10,
    colorHex: '#F43F5E',
    accentHex: '#16A34A',
  },
  {
    id: 'socola',
    name: 'Sô-cô-la',
    category: 'sweet',
    unitPrice: 6,
    restockQty: 8,
    restockPackPrice: 48,
    starterQty: 8,
    colorHex: '#78350F',
    accentHex: '#451A03',
  },
  {
    id: 'tra_xanh',
    name: 'Bột Matcha',
    category: 'sweet',
    unitPrice: 6,
    restockQty: 8,
    restockPackPrice: 48,
    starterQty: 8,
    colorHex: '#4ADE80',
    accentHex: '#166534',
  },
  {
    id: 'banh_mi_burger',
    name: 'Vỏ Burger',
    category: 'sweet',
    unitPrice: 4,
    restockQty: 8,
    restockPackPrice: 32,
    starterQty: 10,
    colorHex: '#F59E0B',
    accentHex: '#B45309',
  },
  {
    id: 'mi_y',
    name: 'Mì Ý',
    category: 'sweet',
    unitPrice: 4,
    restockQty: 8,
    restockPackPrice: 32,
    starterQty: 10,
    colorHex: '#FDE047',
    accentHex: '#CA8A04',
  },
  {
    id: 'com_trang',
    name: 'Cơm dẻo',
    category: 'sweet',
    unitPrice: 4,
    restockQty: 10,
    restockPackPrice: 40,
    starterQty: 12,
    colorHex: '#FFFFFF',
    accentHex: '#94A3B8',
  },
  {
    id: 'banh_pho',
    name: 'Bánh phở',
    category: 'sweet',
    unitPrice: 4,
    restockQty: 10,
    restockPackPrice: 40,
    starterQty: 10,
    colorHex: '#F8FAFC',
    accentHex: '#94A3B8',
  },

  // Gia vị & Nước sốt (8)
  {
    id: 'muoi',
    name: 'Muối',
    category: 'seasoning',
    unitPrice: 2,
    restockQty: 12,
    restockPackPrice: 24,
    starterQty: 15,
    colorHex: '#F1F5F9',
    accentHex: '#0284C7',
  },
  {
    id: 'duong',
    name: 'Đường',
    category: 'seasoning',
    unitPrice: 2,
    restockQty: 12,
    restockPackPrice: 24,
    starterQty: 15,
    colorHex: '#FFFBEB',
    accentHex: '#EC4899',
  },
  {
    id: 'tieu',
    name: 'Tiêu xay',
    category: 'seasoning',
    unitPrice: 2,
    restockQty: 12,
    restockPackPrice: 24,
    starterQty: 15,
    colorHex: '#475569',
    accentHex: '#1E293B',
  },
  {
    id: 'dau_an',
    name: 'Dầu ăn',
    category: 'seasoning',
    unitPrice: 3,
    restockQty: 10,
    restockPackPrice: 30,
    starterQty: 12,
    colorHex: '#FACC15',
    accentHex: '#A16207',
  },
  {
    id: 'nuoc_tuong',
    name: 'Nước tương',
    category: 'seasoning',
    unitPrice: 3,
    restockQty: 10,
    restockPackPrice: 30,
    starterQty: 12,
    colorHex: '#451A03',
    accentHex: '#D97706',
  },
  {
    id: 'sot_ca',
    name: 'Sốt cà chua',
    category: 'seasoning',
    unitPrice: 3,
    restockQty: 10,
    restockPackPrice: 30,
    starterQty: 12,
    colorHex: '#DC2626',
    accentHex: '#991B1B',
  },
  {
    id: 'tuong_ot',
    name: 'Tương ớt',
    category: 'seasoning',
    unitPrice: 3,
    restockQty: 10,
    restockPackPrice: 30,
    starterQty: 12,
    colorHex: '#EA580C',
    accentHex: '#B91C1C',
  },
  {
    id: 'toi_bam',
    name: 'Tỏi băm',
    category: 'seasoning',
    unitPrice: 2,
    restockQty: 12,
    restockPackPrice: 24,
    starterQty: 12,
    colorHex: '#FEF9C3',
    accentHex: '#A16207',
  },
];

export const INGREDIENT_BY_ID: Record<IngredientId, IngredientMeta> =
  Object.fromEntries(
    INGREDIENT_CATALOG.map((ing) => [ing.id, ing])
  ) as Record<IngredientId, IngredientMeta>;

export const DISH_CATALOG: DishMeta[] = [
  {
    id: 'sup_tom_nam',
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
    name: 'Phở Bò Tái Nạm',
    categoryLabel: 'Món Nước',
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
];

export const DISH_BY_ID: Record<DishId, DishMeta> = Object.fromEntries(
  DISH_CATALOG.map((d) => [d.id, d])
) as Record<DishId, DishMeta>;

export const DRINK_COMING_SOON_PREVIEW = [
  { id: 'tra_sua_tran_chau', name: 'Trà Sữa Trân Châu', note: 'Coming soon' },
  { id: 'matcha_latte_kem', name: 'Matcha Latte Kem Mặn', note: 'Coming soon' },
  { id: 'soda_dau_bac_ha', name: 'Soda Dâu Bạc Hà', note: 'Coming soon' },
  { id: 'ca_phe_muoi_da', name: 'Cà Phê Muối Đá', note: 'Coming soon' },
];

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
    { instanceId: 'decor_plant_sw', itemId: 'plant_leafy_pot', x: 34, y: 586 },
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
  };
}

export function getDishIngredientCost(dish: DishMeta): number {
  let sum = 0;
  for (const id of dish.mainIngredients) {
    sum += INGREDIENT_BY_ID[id]?.unitPrice ?? 0;
  }
  for (const id of dish.seasonings) {
    sum += INGREDIENT_BY_ID[id]?.unitPrice ?? 0;
  }
  return sum;
}

export function hasIngredientsForDish(
  dish: DishMeta,
  stock: Record<IngredientId, number>
): boolean {
  for (const id of dish.mainIngredients) {
    if ((stock[id] ?? 0) <= 0) return false;
  }
  for (const id of dish.seasonings) {
    if ((stock[id] ?? 0) <= 0) return false;
  }
  return true;
}
