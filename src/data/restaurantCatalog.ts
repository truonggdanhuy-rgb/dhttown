export type VesselId = 'to_su' | 'dia_tron' | 'dia_dai' | 'khuon_banh';

export type IngredientCategory = 'protein' | 'produce' | 'sweet' | 'seasoning';

export type IngredientId =
  | 'tom_tuoi'
  | 'thit_bo'
  | 'ca_hoi'
  | 'uc_ga'
  | 'thit_xay'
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
  | 'banh_mi_burger'
  | 'mi_y'
  | 'com_trang'
  | 'muoi'
  | 'duong'
  | 'tieu'
  | 'dau_an'
  | 'nuoc_tuong'
  | 'sot_ca'
  | 'tuong_ot';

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
  | 'nam_xao_bo';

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
  | 'espresso_chic';

export type RestaurantFloorId =
  | 'light_oak'
  | 'white_marble'
  | 'terrazzo_pastel'
  | 'bistro_checker'
  | 'walnut_herringbone'
  | 'slate_modern';

export interface RestaurantThemeMeta<T extends string> {
  id: T;
  name: string;
  price: number;
  primaryHex: string;
  secondaryHex: string;
  trimHex: string;
}

export interface RestaurantSavedState {
  pantryStock: Record<IngredientId, number>;
  wallId: RestaurantWallId;
  floorId: RestaurantFloorId;
  unlockedWalls: RestaurantWallId[];
  unlockedFloors: RestaurantFloorId[];
  totalServed: number;
  coinsEarned: number;
}

export const VESSEL_CATALOG: VesselMeta[] = [
  {
    id: 'to_su',
    name: 'Tô Sứ Sâu',
    shortDesc: 'Dùng cho các món Súp & Pudding',
    accentHex: '#0EA5E9',
  },
  {
    id: 'dia_tron',
    name: 'Dĩa Tròn Lớn',
    shortDesc: 'Dùng cho Burger, Mì Ý, Cơm chiên & Gà giòn',
    accentHex: '#F97316',
  },
  {
    id: 'dia_dai',
    name: 'Dĩa Dài Gốm Sứ',
    shortDesc: 'Dùng cho Bít tết, Cá hồi & Món áp chảo',
    accentHex: '#10B981',
  },
  {
    id: 'khuon_banh',
    name: 'Khuôn & Đế Bánh',
    shortDesc: 'Dùng cho Bánh kem & Bánh Tart ngọt',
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
  },
  {
    id: 'fry',
    label: 'Chiên / Áp Chảo',
    applianceName: 'Chảo Gang Nóng',
    durationMs: 1700,
    accentHex: '#EA580C',
  },
  {
    id: 'stirfry',
    label: 'Xào Lửa Lớn',
    applianceName: 'Chảo Wok Sâu Lòng',
    durationMs: 1550,
    accentHex: '#DC2626',
  },
  {
    id: 'bake',
    label: 'Đánh Bột & Nướng',
    applianceName: 'Máy Đánh & Lò Nướng',
    durationMs: 1850,
    accentHex: '#DB2777',
  },
];

export const COOKING_METHOD_BY_ID: Record<CookingMethodId, CookingMethodMeta> =
  Object.fromEntries(
    COOKING_METHOD_CATALOG.map((m) => [m.id, m])
  ) as Record<CookingMethodId, CookingMethodMeta>;

export const INGREDIENT_CATALOG: IngredientMeta[] = [
  // Hải sản & Thịt & Trứng
  {
    id: 'tom_tuoi',
    name: 'Tôm tươi',
    category: 'protein',
    unitPrice: 5,
    restockQty: 6,
    restockPackPrice: 30,
    starterQty: 10,
    colorHex: '#FB7185',
    accentHex: '#F43F5E',
  },
  {
    id: 'thit_bo',
    name: 'Thịt bò thăn',
    category: 'protein',
    unitPrice: 6,
    restockQty: 6,
    restockPackPrice: 36,
    starterQty: 8,
    colorHex: '#DC2626',
    accentHex: '#991B1B',
  },
  {
    id: 'ca_hoi',
    name: 'Cá hồi phi lê',
    category: 'protein',
    unitPrice: 6,
    restockQty: 6,
    restockPackPrice: 36,
    starterQty: 8,
    colorHex: '#FB923C',
    accentHex: '#EA580C',
  },
  {
    id: 'uc_ga',
    name: 'Ức gà',
    category: 'protein',
    unitPrice: 4,
    restockQty: 6,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#FDBA74',
    accentHex: '#D97706',
  },
  {
    id: 'thit_xay',
    name: 'Thịt băm',
    category: 'protein',
    unitPrice: 4,
    restockQty: 6,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#EF4444',
    accentHex: '#B91C1C',
  },
  {
    id: 'trung_ga',
    name: 'Trứng gà',
    category: 'protein',
    unitPrice: 2,
    restockQty: 10,
    restockPackPrice: 20,
    starterQty: 12,
    colorHex: '#FDE68A',
    accentHex: '#F59E0B',
  },

  // Rau củ & Nấm & Phô mai
  {
    id: 'nam_huong',
    name: 'Nấm hương',
    category: 'produce',
    unitPrice: 3,
    restockQty: 8,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#D6B384',
    accentHex: '#78350F',
  },
  {
    id: 'ca_chua',
    name: 'Cà chua',
    category: 'produce',
    unitPrice: 2,
    restockQty: 8,
    restockPackPrice: 16,
    starterQty: 12,
    colorHex: '#EF4444',
    accentHex: '#16A34A',
  },
  {
    id: 'hanh_tay',
    name: 'Hành tây',
    category: 'produce',
    unitPrice: 2,
    restockQty: 8,
    restockPackPrice: 16,
    starterQty: 12,
    colorHex: '#E9D5FF',
    accentHex: '#9333EA',
  },
  {
    id: 'bong_cai',
    name: 'Bông cải xanh',
    category: 'produce',
    unitPrice: 3,
    restockQty: 8,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#22C55E',
    accentHex: '#15803D',
  },
  {
    id: 'khoai_tay',
    name: 'Khoai tây',
    category: 'produce',
    unitPrice: 2,
    restockQty: 8,
    restockPackPrice: 16,
    starterQty: 12,
    colorHex: '#EAB308',
    accentHex: '#A16207',
  },
  {
    id: 'pho_mai',
    name: 'Bơ & Phô mai',
    category: 'produce',
    unitPrice: 3,
    restockQty: 8,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#FACC15',
    accentHex: '#CA8A04',
  },

  // Bột, Sữa, Tinh bột & Đồ ngọt
  {
    id: 'bot_mi',
    name: 'Bột mì',
    category: 'sweet',
    unitPrice: 2,
    restockQty: 10,
    restockPackPrice: 20,
    starterQty: 12,
    colorHex: '#FEF3C7',
    accentHex: '#0284C7',
  },
  {
    id: 'sua_tuoi',
    name: 'Sữa tươi',
    category: 'sweet',
    unitPrice: 3,
    restockQty: 8,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#F8FAFC',
    accentHex: '#38BDF8',
  },
  {
    id: 'kem_beo',
    name: 'Kem béo',
    category: 'sweet',
    unitPrice: 3,
    restockQty: 8,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#FFF1F2',
    accentHex: '#F472B6',
  },
  {
    id: 'dau_tay',
    name: 'Dâu tây',
    category: 'sweet',
    unitPrice: 4,
    restockQty: 8,
    restockPackPrice: 32,
    starterQty: 10,
    colorHex: '#F43F5E',
    accentHex: '#16A34A',
  },
  {
    id: 'socola',
    name: 'Sô-cô-la',
    category: 'sweet',
    unitPrice: 4,
    restockQty: 8,
    restockPackPrice: 32,
    starterQty: 8,
    colorHex: '#78350F',
    accentHex: '#451A03',
  },
  {
    id: 'banh_mi_burger',
    name: 'Vỏ Burger',
    category: 'sweet',
    unitPrice: 3,
    restockQty: 8,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#F59E0B',
    accentHex: '#B45309',
  },
  {
    id: 'mi_y',
    name: 'Mì Ý',
    category: 'sweet',
    unitPrice: 3,
    restockQty: 8,
    restockPackPrice: 24,
    starterQty: 10,
    colorHex: '#FDE047',
    accentHex: '#CA8A04',
  },
  {
    id: 'com_trang',
    name: 'Cơm dẻo',
    category: 'sweet',
    unitPrice: 2,
    restockQty: 10,
    restockPackPrice: 20,
    starterQty: 12,
    colorHex: '#FFFFFF',
    accentHex: '#94A3B8',
  },

  // Gia vị & Nước sốt
  {
    id: 'muoi',
    name: 'Muối',
    category: 'seasoning',
    unitPrice: 1,
    restockQty: 12,
    restockPackPrice: 12,
    starterQty: 15,
    colorHex: '#F1F5F9',
    accentHex: '#0284C7',
  },
  {
    id: 'duong',
    name: 'Đường',
    category: 'seasoning',
    unitPrice: 1,
    restockQty: 12,
    restockPackPrice: 12,
    starterQty: 15,
    colorHex: '#FFFBEB',
    accentHex: '#EC4899',
  },
  {
    id: 'tieu',
    name: 'Tiêu xay',
    category: 'seasoning',
    unitPrice: 1,
    restockQty: 12,
    restockPackPrice: 12,
    starterQty: 15,
    colorHex: '#475569',
    accentHex: '#1E293B',
  },
  {
    id: 'dau_an',
    name: 'Dầu ăn',
    category: 'seasoning',
    unitPrice: 2,
    restockQty: 10,
    restockPackPrice: 20,
    starterQty: 12,
    colorHex: '#FACC15',
    accentHex: '#A16207',
  },
  {
    id: 'nuoc_tuong',
    name: 'Nước tương',
    category: 'seasoning',
    unitPrice: 2,
    restockQty: 10,
    restockPackPrice: 20,
    starterQty: 12,
    colorHex: '#451A03',
    accentHex: '#D97706',
  },
  {
    id: 'sot_ca',
    name: 'Sốt cà chua',
    category: 'seasoning',
    unitPrice: 2,
    restockQty: 10,
    restockPackPrice: 20,
    starterQty: 12,
    colorHex: '#DC2626',
    accentHex: '#991B1B',
  },
  {
    id: 'tuong_ot',
    name: 'Tương ớt',
    category: 'seasoning',
    unitPrice: 2,
    restockQty: 10,
    restockPackPrice: 20,
    starterQty: 12,
    colorHex: '#EA580C',
    accentHex: '#B91C1C',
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
    sellPrice: 52,
    tipBonusMax: 8,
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
    sellPrice: 58,
    tipBonusMax: 10,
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
    sellPrice: 60,
    tipBonusMax: 9,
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
    sellPrice: 56,
    tipBonusMax: 8,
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
    sellPrice: 64,
    tipBonusMax: 10,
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
    sellPrice: 62,
    tipBonusMax: 9,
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
    sellPrice: 54,
    tipBonusMax: 8,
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
    sellPrice: 48,
    tipBonusMax: 8,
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
    sellPrice: 60,
    tipBonusMax: 10,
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
    sellPrice: 44,
    tipBonusMax: 7,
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
    sellPrice: 52,
    tipBonusMax: 8,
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
    seasonings: ['nuoc_tuong', 'muoi', 'tieu'],
    sellPrice: 45,
    tipBonusMax: 7,
    expReward: 3,
    accentHex: '#A16207',
    platePrimaryHex: '#D6B384',
    plateSecondaryHex: '#22C55E',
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
    name: 'Kem Hiện Đại (Mặc định)',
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
];

export const RESTAURANT_FLOOR_THEMES: RestaurantThemeMeta<RestaurantFloorId>[] = [
  {
    id: 'light_oak',
    name: 'Sàn Gỗ Sồi (Mặc định)',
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
    name: 'Gạch Terrazzo Hiện Đại',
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
];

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
