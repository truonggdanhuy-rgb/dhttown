import { MountId } from '../types/avatar';
import { ExternalMountEntry, getDynamicMounts, getExternalMountEntry } from '../engine/packLoader';

// ===== MERGED FROM: src/data/miningCatalog.ts =====
export type OreId =
  | 'manh_dong'
  | 'manh_vang'
  | 'manh_thach_anh'
  | 'manh_kim_cuong';

export type OreRarity = 'common' | 'uncommon' | 'rare' | 'mythic';

export interface OreShardMeta {
  id: OreId;
  name: string;
  rarity: OreRarity;
  rarityLabel: string;
  dropWeight: number;
  accentHex: string;
  sparkleHex: string;
  description: string;
}

export type OreMeta = OreShardMeta;

export const PICKAXE_MAX_DURABILITY = 30;
export const PICKAXE_FULL_REPAIR_PRICE = 45;

export const WOODEN_PICKAXE_ITEM = {
  id: 'wooden_pickaxe' as const,
  name: 'Cuốc Gỗ',
  price: 100,
  maxDurability: PICKAXE_MAX_DURABILITY,
  fullRepairPrice: PICKAXE_FULL_REPAIR_PRICE,
  description:
    'Cuốc gỗ mũi sắt chắc chắn, dùng để đào các tảng quặng lấp lánh tại Sa Mạc.',
};

export const METAL_DETECTOR_ITEM = {
  id: 'metal_detector' as const,
  name: 'Máy Dò Hóa Thạch',
  price: 850,
  description:
    'Thiết bị dò quét hóa thạch cổ đại tại Sa Mạc. Cầm trên tay để phát sóng dò và đào hóa thạch đổi Huy hiệu khảo cổ.',
};

export function getPickaxeRepairCost(durability: number): number {
  const clamped = Math.max(
    0,
    Math.min(PICKAXE_MAX_DURABILITY, Math.floor(durability))
  );
  if (clamped >= PICKAXE_MAX_DURABILITY) return 0;
  if (clamped === 0) return PICKAXE_FULL_REPAIR_PRICE;
  const missingRatio = (PICKAXE_MAX_DURABILITY - clamped) / PICKAXE_MAX_DURABILITY;
  return Math.max(4, Math.ceil(missingRatio * PICKAXE_FULL_REPAIR_PRICE));
}

export const ORE_CATALOG: OreShardMeta[] = [
  {
    id: 'manh_dong',
    name: 'Mảnh Đồng',
    rarity: 'common',
    rarityLabel: 'Phổ biến',
    dropWeight: 58,
    accentHex: '#D97736',
    sparkleHex: '#FDBA74',
    description: 'Mảnh quặng đồng ánh cam ấm, thường gặp trong các tảng đá sa mạc.',
  },
  {
    id: 'manh_vang',
    name: 'Mảnh Vàng',
    rarity: 'uncommon',
    rarityLabel: 'Khá hiếm',
    dropWeight: 26,
    accentHex: '#EAB308',
    sparkleHex: '#FEF08A',
    description: 'Mảnh vàng sa mạc lấp lánh, dùng rèn trang sức vàng quý giá.',
  },
  {
    id: 'manh_thach_anh',
    name: 'Mảnh Thạch Anh',
    rarity: 'rare',
    rarityLabel: 'Rất hiếm',
    dropWeight: 12,
    accentHex: '#A855F7',
    sparkleHex: '#F0ABFC',
    description: 'Tinh thể thạch anh tím kết tinh dưới cát nóng qua hàng thế kỷ.',
  },
  {
    id: 'manh_kim_cuong',
    name: 'Mảnh Kim Cương',
    rarity: 'mythic',
    rarityLabel: 'Hiếm nhất',
    dropWeight: 4,
    accentHex: '#0EA5E9',
    sparkleHex: '#E0F2FE',
    description:
      'Khoáng thạch tinh khiết hiếm nhất sa mạc, nguyên liệu độc nhất để rèn Nhẫn Kim Cương Victoria.',
  },
];

export const ORE_BY_ID: Record<OreId, OreShardMeta> = Object.fromEntries(
  ORE_CATALOG.map((o) => [o.id, o])
) as Record<OreId, OreShardMeta>;

export type OreInventoryMap = Record<OreId, number>;

export function createInitialOreInventory(): OreInventoryMap {
  return Object.fromEntries(ORE_CATALOG.map((o) => [o.id, 0])) as OreInventoryMap;
}

export function pickRandomOreShard(affinity?: OreId): OreShardMeta {
  const totalWeight = ORE_CATALOG.reduce((sum, o) => {
    const bonus = affinity && o.id === affinity ? 1.35 : 1;
    return sum + o.dropWeight * bonus;
  }, 0);
  let roll = Math.random() * totalWeight;
  for (const ore of ORE_CATALOG) {
    const bonus = affinity && ore.id === affinity ? 1.35 : 1;
    roll -= ore.dropWeight * bonus;
    if (roll <= 0) return ore;
  }
  return ORE_CATALOG[0];
}

export type JewelryId =
  | 'nhan_dong_co'
  | 'ho_lo_dong'
  | 'vong_tay_dong'
  | 'ghim_hoa_cuc_dong'
  | 'day_chuyen_vang_la'
  | 'meo_than_tai_vang'
  | 'dong_ho_vang'
  | 'vang_phi_long'
  | 'ho_ly_thach_anh'
  | 'hoa_tai_thach_anh'
  | 'tram_thach_anh'
  | 'nhan_kim_cuong_victoria';

export type JewelryTier = 'copper' | 'gold' | 'quartz' | 'diamond';

export interface JewelryIngredient {
  oreId: OreId;
  qty: number;
}

export interface JewelryMeta {
  id: JewelryId;
  name: string;
  tier: JewelryTier;
  tierLabel: string;
  sellPrice: number;
  expReward: number;
  accentHex: string;
  ingredients: JewelryIngredient[];
  description: string;
}

// Balanced against lowered raw ore base values (Đồng=3, Vàng=9, Thạch Anh=16, Kim Cương=38)
// Every forged piece yields ~67%-73% higher profit than selling raw ore, strongly rewarding mining & crafting without inflation.
export const JEWELRY_CATALOG: JewelryMeta[] = [
  {
    id: 'nhan_dong_co',
    name: 'Nhẫn Đồng Cổ',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 36,
    expReward: 2,
    accentHex: '#C26A2D',
    ingredients: [{ oreId: 'manh_dong', qty: 7 }],
    description: 'Nhẫn đồng chạm hoa văn cổ điển đính đá hổ phách ấm.',
  },
  {
    id: 'ho_lo_dong',
    name: 'Hồ Lô Đồng May Mắn',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 52,
    expReward: 2,
    accentHex: '#B45309',
    ingredients: [{ oreId: 'manh_dong', qty: 10 }],
    description: 'Bình hồ lô đồng thu nhỏ buộc dây chỉ đỏ cầu bình an.',
  },
  {
    id: 'vong_tay_dong',
    name: 'Vòng Tay Đồng Khắc',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 90,
    expReward: 3,
    accentHex: '#D97736',
    ingredients: [
      { oreId: 'manh_dong', qty: 12 },
      { oreId: 'manh_vang', qty: 2 },
    ],
    description: 'Vòng tay đồng đỏ rèn thủ công chạm viền hạt vàng.',
  },
  {
    id: 'ghim_hoa_cuc_dong',
    name: 'Ghim Hoa Cúc Đồng',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 96,
    expReward: 3,
    accentHex: '#D97706',
    ingredients: [
      { oreId: 'manh_dong', qty: 10 },
      { oreId: 'manh_vang', qty: 3 },
    ],
    description: 'Cài áo hoa cúc nhiều cánh mạ nhụy vàng sa mạc.',
  },
  {
    id: 'day_chuyen_vang_la',
    name: 'Dây Chuyền Vàng Lá',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 135,
    expReward: 4,
    accentHex: '#EAB308',
    ingredients: [
      { oreId: 'manh_vang', qty: 7 },
      { oreId: 'manh_dong', qty: 6 },
    ],
    description: 'Dây chuyền vàng ròng với mặt chiếc lá gân mảnh tinh tế.',
  },
  {
    id: 'meo_than_tai_vang',
    name: 'Tượng Mèo Vàng Thần Tài',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 178,
    expReward: 4,
    accentHex: '#F59E0B',
    ingredients: [
      { oreId: 'manh_vang', qty: 9 },
      { oreId: 'manh_dong', qty: 8 },
    ],
    description: 'Tượng mèo vàng vẫy tay đeo chuông đỏ mang tài lộc về quán.',
  },
  {
    id: 'dong_ho_vang',
    name: 'Đồng Hồ Quả Quýt Vàng',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 230,
    expReward: 5,
    accentHex: '#CA8A04',
    ingredients: [
      { oreId: 'manh_vang', qty: 10 },
      { oreId: 'manh_thach_anh', qty: 3 },
    ],
    description: 'Đồng hồ bỏ túi vỏ vàng khảm mặt kính thạch anh cổ điển.',
  },
  {
    id: 'vang_phi_long',
    name: 'Kim Bài Phi Long',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 288,
    expReward: 5,
    accentHex: '#EAB308',
    ingredients: [
      { oreId: 'manh_vang', qty: 12 },
      { oreId: 'manh_dong', qty: 10 },
      { oreId: 'manh_thach_anh', qty: 2 },
    ],
    description: 'Kim bài rồng vàng chạm nổi ngọc đỏ tinh xảo tại Lò Rèn.',
  },
  {
    id: 'ho_ly_thach_anh',
    name: 'Hồ Ly Thạch Anh Tím',
    tier: 'quartz',
    tierLabel: 'Thạch Anh',
    sellPrice: 270,
    expReward: 6,
    accentHex: '#A855F7',
    ingredients: [
      { oreId: 'manh_thach_anh', qty: 6 },
      { oreId: 'manh_vang', qty: 5 },
      { oreId: 'manh_dong', qty: 6 },
    ],
    description: 'Tượng hồ ly nhỏ tạc từ thạch anh tím bọc viền vàng duyên dáng.',
  },
  {
    id: 'hoa_tai_thach_anh',
    name: 'Hoa Tai Thạch Anh',
    tier: 'quartz',
    tierLabel: 'Thạch Anh',
    sellPrice: 310,
    expReward: 6,
    accentHex: '#9333EA',
    ingredients: [
      { oreId: 'manh_thach_anh', qty: 8 },
      { oreId: 'manh_vang', qty: 6 },
    ],
    description: 'Đôi hoa tai giọt lệ đính tinh thể thạch anh tím long lanh.',
  },
  {
    id: 'tram_thach_anh',
    name: 'Trâm Cài Thạch Anh',
    tier: 'quartz',
    tierLabel: 'Thạch Anh',
    sellPrice: 425,
    expReward: 8,
    accentHex: '#7E22CE',
    ingredients: [
      { oreId: 'manh_thach_anh', qty: 10 },
      { oreId: 'manh_vang', qty: 8 },
      { oreId: 'manh_dong', qty: 6 },
    ],
    description: 'Trâm cài tóc chạm hoa sen thạch anh kèm tua rua vàng.',
  },
  {
    id: 'nhan_kim_cuong_victoria',
    name: 'Nhẫn Kim Cương Victoria',
    tier: 'diamond',
    tierLabel: 'Kim Cương',
    sellPrice: 900,
    expReward: 12,
    accentHex: '#0284C7',
    ingredients: [
      { oreId: 'manh_kim_cuong', qty: 9 },
      { oreId: 'manh_thach_anh', qty: 6 },
      { oreId: 'manh_vang', qty: 10 },
    ],
    description:
      'Tuyệt tác trang sức chế tác từ Kim Cương sa mạc — giá trị cao quý bậc nhất.',
  },
];

export const JEWELRY_BY_ID: Record<JewelryId, JewelryMeta> = Object.fromEntries(
  JEWELRY_CATALOG.map((j) => [j.id, j])
) as Record<JewelryId, JewelryMeta>;

export type JewelryInventoryMap = Record<JewelryId, number>;

export function createInitialJewelryInventory(): JewelryInventoryMap {
  return Object.fromEntries(
    JEWELRY_CATALOG.map((j) => [j.id, 0])
  ) as JewelryInventoryMap;
}

export function canForgeJewelry(
  jewelry: JewelryMeta,
  oreInventory: OreInventoryMap
): boolean {
  return jewelry.ingredients.every(
    (ing) => (oreInventory[ing.oreId] ?? 0) >= ing.qty
  );
}

// ---------------------------------------------------------------------------
// FOSSIL CATALOG & ARCHAEOLOGY BADGE EXCHANGE (Zero-inflation exploration!)
// ---------------------------------------------------------------------------

export type FossilId =
  | 'hoa_thach_oc_xoan'
  | 'hoa_thach_la_duong_xi'
  | 'hoa_thach_bo_ba_thuy'
  | 'hoa_thach_khung_long'
  | 'hoa_thach_ho_phach';

export type FossilRarity = 'common' | 'rare';

export interface FossilMeta {
  id: FossilId;
  name: string;
  rarity: FossilRarity;
  rarityLabel: string;
  badgeValue: number;
  dropWeight: number;
  accentHex: string;
  description: string;
}

export const FOSSIL_CATALOG: FossilMeta[] = [
  {
    id: 'hoa_thach_oc_xoan',
    name: 'Hóa thạch Ốc Xoắn',
    rarity: 'common',
    rarityLabel: 'Thường',
    badgeValue: 1,
    dropWeight: 32,
    accentHex: '#C28A52',
    description: 'Vỏ ốc cổ đại cuộn tròn hằn rõ trên phiến đá vôi sa mạc.',
  },
  {
    id: 'hoa_thach_la_duong_xi',
    name: 'Hóa thạch Lá Dương Xỉ',
    rarity: 'common',
    rarityLabel: 'Thường',
    badgeValue: 1,
    dropWeight: 28,
    accentHex: '#5C7C47',
    description: 'Dấu lá dương xỉ hàng triệu năm còn nguyên đường gân mảnh.',
  },
  {
    id: 'hoa_thach_bo_ba_thuy',
    name: 'Hóa thạch Bọ Ba Thùy',
    rarity: 'common',
    rarityLabel: 'Thường',
    badgeValue: 1,
    dropWeight: 22,
    accentHex: '#64748B',
    description: 'Sinh vật giáp xác tiền sử chia đốt hiếm gặp nằm sâu dưới cát.',
  },
  {
    id: 'hoa_thach_khung_long',
    name: 'Hóa thạch Xương Khủng Long',
    rarity: 'rare',
    rarityLabel: 'Hiếm',
    badgeValue: 3,
    dropWeight: 10,
    accentHex: '#B45309',
    description: 'Mảnh hộp sọ và xương sườn khủng long cổ đại vô cùng quý giá.',
  },
  {
    id: 'hoa_thach_ho_phach',
    name: 'Hóa thạch Hổ Phách Cổ',
    rarity: 'rare',
    rarityLabel: 'Hiếm',
    badgeValue: 3,
    dropWeight: 8,
    accentHex: '#EA580C',
    description: 'Khối nhựa thông hóa đá vàng óng giam giữ côn trùng tiền sử bên trong.',
  },
];

export const FOSSIL_BY_ID: Record<FossilId, FossilMeta> = Object.fromEntries(
  FOSSIL_CATALOG.map((f) => [f.id, f])
) as Record<FossilId, FossilMeta>;

export type FossilInventoryMap = Record<FossilId, number>;

export function createInitialFossilInventory(): FossilInventoryMap {
  return Object.fromEntries(FOSSIL_CATALOG.map((f) => [f.id, 0])) as FossilInventoryMap;
}

export function pickRandomFossil(): FossilMeta {
  const total = FOSSIL_CATALOG.reduce((sum, f) => sum + f.dropWeight, 0);
  let roll = Math.random() * total;
  for (const fossil of FOSSIL_CATALOG) {
    roll -= fossil.dropWeight;
    if (roll <= 0) return fossil;
  }
  return FOSSIL_CATALOG[0];
}

export function getTotalFossilExchangeBadges(inv: Partial<FossilInventoryMap>): number {
  return FOSSIL_CATALOG.reduce(
    (sum, f) => sum + Math.max(0, Math.floor(inv[f.id] ?? 0)) * f.badgeValue,
    0
  );
}

// ===== MERGED FROM: src/data/fishingCatalog.ts =====
export type FishRarity = 'common' | 'medium' | 'rare';

export type FishShadowSize = 'small' | 'medium' | 'large';

export type RodId = 'bamboo_rod';

export interface FishingRodItem {
  id: RodId;
  name: string;
  price: number;
  description: string;
}

export const BAMBOO_ROD_ITEM: FishingRodItem = {
  id: 'bamboo_rod',
  name: 'Cần Câu Tre',
  price: 50,
  description:
    'Cần câu tre dẻo dai thủ công, dùng câu cá tại sông Thị Trấn.',
};

export type FishId =
  | 'ca_ro_dong'
  | 'ca_chep_con'
  | 'tom_dat'
  | 'cua_dong'
  | 'oc_buou'
  | 'ca_loc_bong'
  | 'ca_dieu_hong'
  | 'luon_vang'
  | 'rua_ho'
  | 'muc_nuoc_ngot'
  | 'ca_koi_hoang_kim'
  | 'ca_rong_ngoc_bich'
  | 'ky_nhong_nuoc'
  | 'tom_hum_xanh'
  | 'bach_tuoc_ngoc';

export interface FishSpeciesMeta {
  id: FishId;
  name: string;
  rarity: FishRarity;
  rarityLabel: string;
  shadowSize: FishShadowSize;
  sellPrice: number;
  habitat: string;
}

// Balanced sell prices per rarity tier (~120 Xu/min sustained at 18s stamina regen)
export const FISH_TIER_SELL_PRICES: Record<FishRarity, number> = {
  common: 25,
  medium: 42,
  rare: 75,
};

// Anti-spam & anti-macro stamina cap (regenerates 1 stamina every 18s, max 15)
export const FISH_STAMINA_MAX = 15;
export const FISH_STAMINA_REGEN_MS = 18_000;
export const FISHING_CAST_COOLDOWN_MS = 2_800;

export function resolveRegeneratedFishingStamina(
  energy: number,
  updatedAt: number,
  now: number
): { energy: number; updatedAt: number } {
  const clamped = Math.max(0, Math.min(FISH_STAMINA_MAX, Math.floor(energy)));
  if (clamped >= FISH_STAMINA_MAX) {
    return { energy: FISH_STAMINA_MAX, updatedAt: now };
  }
  const elapsed = Math.max(0, now - updatedAt);
  const gained = Math.floor(elapsed / FISH_STAMINA_REGEN_MS);
  if (gained <= 0) {
    return { energy: clamped, updatedAt };
  }
  const nextEnergy = Math.min(FISH_STAMINA_MAX, clamped + gained);
  const nextUpdatedAt =
    nextEnergy >= FISH_STAMINA_MAX
      ? now
      : updatedAt + gained * FISH_STAMINA_REGEN_MS;
  return { energy: nextEnergy, updatedAt: nextUpdatedAt };
}

export const FISH_RARITY_LABELS: Record<FishRarity, string> = {
  common: 'Thường',
  medium: 'Trung',
  rare: 'Hiếm',
};

// Rarer fish bite faster & give a shorter reaction window to pull
export const FISH_PULL_WINDOW_MS: Record<FishRarity, number> = {
  common: 2000,
  medium: 1400,
  rare: 880,
};

export const FISH_CATALOG: FishSpeciesMeta[] = [
  // Thường (Common - Bóng bé - 22 Xu)
  {
    id: 'ca_ro_dong',
    name: 'Cá Rô Đồng',
    rarity: 'common',
    rarityLabel: 'Thường',
    shadowSize: 'small',
    sellPrice: FISH_TIER_SELL_PRICES.common,
    habitat: 'Sông quê Thị Trấn',
  },
  {
    id: 'ca_chep_con',
    name: 'Cá Chép Vàng',
    rarity: 'common',
    rarityLabel: 'Thường',
    shadowSize: 'small',
    sellPrice: FISH_TIER_SELL_PRICES.common,
    habitat: 'Sông quê Thị Trấn',
  },
  {
    id: 'tom_dat',
    name: 'Tôm Đất',
    rarity: 'common',
    rarityLabel: 'Thường',
    shadowSize: 'small',
    sellPrice: FISH_TIER_SELL_PRICES.common,
    habitat: 'Ven bờ nước cạn',
  },
  {
    id: 'cua_dong',
    name: 'Cua Đồng',
    rarity: 'common',
    rarityLabel: 'Thường',
    shadowSize: 'small',
    sellPrice: FISH_TIER_SELL_PRICES.common,
    habitat: 'Ven sông Thị Trấn',
  },
  {
    id: 'oc_buou',
    name: 'Ốc Bươu Xanh',
    rarity: 'common',
    rarityLabel: 'Thường',
    shadowSize: 'small',
    sellPrice: FISH_TIER_SELL_PRICES.common,
    habitat: 'Đáy sông bùn êm',
  },

  // Trung (Medium - Bóng vừa - 36 Xu)
  {
    id: 'ca_loc_bong',
    name: 'Cá Lóc Bông',
    rarity: 'medium',
    rarityLabel: 'Trung',
    shadowSize: 'medium',
    sellPrice: FISH_TIER_SELL_PRICES.medium,
    habitat: 'Lùm sen & ven sông',
  },
  {
    id: 'ca_dieu_hong',
    name: 'Cá Diêu Hồng',
    rarity: 'medium',
    rarityLabel: 'Trung',
    shadowSize: 'medium',
    sellPrice: FISH_TIER_SELL_PRICES.medium,
    habitat: 'Dòng sông hiền hòa',
  },
  {
    id: 'luon_vang',
    name: 'Lươn Vàng',
    rarity: 'medium',
    rarityLabel: 'Trung',
    shadowSize: 'medium',
    sellPrice: FISH_TIER_SELL_PRICES.medium,
    habitat: 'Vùng nước tĩnh',
  },
  {
    id: 'rua_ho',
    name: 'Rùa Hồ Xanh',
    rarity: 'medium',
    rarityLabel: 'Trung',
    shadowSize: 'medium',
    sellPrice: FISH_TIER_SELL_PRICES.medium,
    habitat: 'Cạnh cầu gỗ & hồ',
  },
  {
    id: 'muc_nuoc_ngot',
    name: 'Mực Tí Hon',
    rarity: 'medium',
    rarityLabel: 'Trung',
    shadowSize: 'medium',
    sellPrice: FISH_TIER_SELL_PRICES.medium,
    habitat: 'Khúc sông sâu',
  },

  // Hiếm (Rare - Bóng to - 65 Xu)
  {
    id: 'ca_koi_hoang_kim',
    name: 'Cá Koi Hoàng Kim',
    rarity: 'rare',
    rarityLabel: 'Hiếm',
    shadowSize: 'large',
    sellPrice: FISH_TIER_SELL_PRICES.rare,
    habitat: 'Làn nước trong xanh',
  },
  {
    id: 'ca_rong_ngoc_bich',
    name: 'Cá Rồng Ngọc Bích',
    rarity: 'rare',
    rarityLabel: 'Hiếm',
    shadowSize: 'large',
    sellPrice: FISH_TIER_SELL_PRICES.rare,
    habitat: 'Giữa dòng sông lớn',
  },
  {
    id: 'ky_nhong_nuoc',
    name: 'Kỳ Nhông Hồng',
    rarity: 'rare',
    rarityLabel: 'Hiếm',
    shadowSize: 'large',
    sellPrice: FISH_TIER_SELL_PRICES.rare,
    habitat: 'Vùng nước thanh tĩnh',
  },
  {
    id: 'tom_hum_xanh',
    name: 'Tôm Hùm Sông Xanh',
    rarity: 'rare',
    rarityLabel: 'Hiếm',
    shadowSize: 'large',
    sellPrice: FISH_TIER_SELL_PRICES.rare,
    habitat: 'Bến đò nước sâu',
  },
  {
    id: 'bach_tuoc_ngoc',
    name: 'Bạch Tuộc Ngọc Trai',
    rarity: 'rare',
    rarityLabel: 'Hiếm',
    shadowSize: 'large',
    sellPrice: FISH_TIER_SELL_PRICES.rare,
    habitat: 'Vùng nước sâu bí ẩn',
  },
];

export const FISH_BY_ID: Record<FishId, FishSpeciesMeta> = Object.fromEntries(
  FISH_CATALOG.map((f) => [f.id, f])
) as Record<FishId, FishSpeciesMeta>;

export type FishInventoryMap = Record<FishId, number>;

export function createInitialFishInventory(): FishInventoryMap {
  return Object.fromEntries(FISH_CATALOG.map((f) => [f.id, 0])) as FishInventoryMap;
}

export function pickRandomFishSpecies(): FishSpeciesMeta {
  const roll = Math.random();
  const rarity: FishRarity =
    roll < 0.58 ? 'common' : roll < 0.88 ? 'medium' : 'rare';
  const pool = FISH_CATALOG.filter((f) => f.rarity === rarity);
  return pool[Math.floor(Math.random() * pool.length)];
}

// ===== MERGED FROM: src/data/upgradeCatalog.ts =====
export type UpgradeItemId = 'hoa_than_scepter' | 'rita_escanor_axe';
export type UpgradeLevel = 0 | 1 | 2 | 3;
export type ScepterLevel = UpgradeLevel;

export interface UpgradeIngredient {
  oreId: OreId;
  qty: number;
}

export interface UpgradeTierSpec {
  level: 1 | 2 | 3;
  label: string;
  comingSoon?: boolean;
  coins: number;
  ingredients: UpgradeIngredient[];
  fireDurationMs?: number;
  summary: string;
  highlights: string[];
}

export interface SeasonalUpgradeItemMeta {
  id: UpgradeItemId;
  seasonNumber: number;
  seasonTitle: string;
  name: string;
  subtitle: string;
  actionName: string;
  tiers: [UpgradeTierSpec, UpgradeTierSpec, UpgradeTierSpec];
}

export interface PlayerUpgradesState {
  hoaThanLevel: UpgradeLevel;
  ritaEscanorLevel: UpgradeLevel;
  equippedUpgradeId: UpgradeItemId | null;
}

export const DEFAULT_UPGRADES_STATE: PlayerUpgradesState = {
  hoaThanLevel: 0,
  ritaEscanorLevel: 0,
  equippedUpgradeId: null,
};

export const HOA_THAN_SCEPTER_META: SeasonalUpgradeItemMeta = {
  id: 'hoa_than_scepter',
  seasonNumber: 1,
  seasonTitle: 'Season 1 · Ngọn Lửa Khởi Nguyên',
  name: 'Quyền trượng Hỏa Thần',
  subtitle: 'Thánh khí rực cháy mùa đầu tiên tại Thị Trấn',
  actionName: 'Hỏa Thần',
  tiers: [
    {
      level: 1,
      label: 'Cấp 1 (Bản Base)',
      coins: 4500,
      ingredients: [
        { oreId: 'manh_dong', qty: 30 },
        { oreId: 'manh_vang', qty: 18 },
        { oreId: 'manh_thach_anh', qty: 3 },
      ],
      fireDurationMs: 3000,
      summary:
        'Cầm quyền trượng Hỏa Thần với cầu lửa sơ khai ở đỉnh gậy (ẩn vật phẩm cầm tay khác khi trang bị).',
      highlights: [
        'Mở khóa hành động đặc biệt "Hỏa Thần"',
        'Giơ quyền trượng giáng xuống tạo đóm lửa trước mặt (3 giây)',
        'Bấm lại nút hành động để thi triển lại',
      ],
    },
    {
      level: 2,
      label: 'Cấp 2 (Hỏa Thần Thức Tỉnh)',
      coins: 9500,
      ingredients: [
        { oreId: 'manh_dong', qty: 65 },
        { oreId: 'manh_vang', qty: 50 },
        { oreId: 'manh_thach_anh', qty: 15 },
        { oreId: 'manh_kim_cuong', qty: 3 },
      ],
      fireDurationMs: 5000,
      summary:
        'Nâng cấp quyền trượng với tàn lửa xoay, vòng tròn phép thuật dưới chân khi đứng yên, và tụ lực phóng 2 cầu lửa.',
      highlights: [
        'Đứng yên trên 2 giây hiện vòng tròn khói lửa phép thuật dưới chân',
        'Tụ lực 3 giây trên cao rồi phóng 2 quả cầu lửa bùng 2 đóm lửa lớn (5 giây)',
        'Khi bước đi để lại làn lửa đỏ tươi như bánh xe lăn bánh dưới chân',
      ],
    },
    {
      level: 3,
      label: 'Cấp 3 (Tối Thượng)',
      coins: 20000,
      ingredients: [
        { oreId: 'manh_dong', qty: 100 },
        { oreId: 'manh_vang', qty: 85 },
        { oreId: 'manh_thach_anh', qty: 30 },
        { oreId: 'manh_kim_cuong', qty: 12 },
      ],
      fireDurationMs: 6000,
      summary:
        'Quyền trượng dài tinh xảo tối thượng; triệu hồi Tinh linh lửa bay theo, mở khóa hành động "Tinh linh lửa" bay lơ lửng và tụ lực 3 giây phóng 3 cầu lửa.',
      highlights: [
        'Tinh linh lửa bay đi theo và nhún nhẹ trên không mỗi khi nhân vật đứng yên',
        'Hành động "Tinh linh lửa": hợp nhất tinh linh vào gậy, bay lơ lửng giữa sương lửa cho đến khi di chuyển',
        'Đứng yên trên 2 giây hiện vòng tròn sương lửa đỏ cam dưới chân; tụ lực 3 giây phóng 3 cầu lửa (6 giây)',
      ],
    },
  ],
};

export const RITA_ESCANOR_AXE_META: SeasonalUpgradeItemMeta = {
  id: 'rita_escanor_axe',
  seasonNumber: 2,
  seasonTitle: 'Season 2 · Kiêu Ngạo Thái Dương',
  name: 'Rìu Rita Escanor',
  subtitle: 'Thần phủ Thái Dương huyền thoại mùa 2 tại Thị Trấn',
  actionName: 'Rìu Rita',
  tiers: [
    {
      level: 1,
      label: 'Cấp 1 (Bản Base)',
      coins: 6000,
      ingredients: [
        { oreId: 'manh_dong', qty: 40 },
        { oreId: 'manh_vang', qty: 25 },
        { oreId: 'manh_thach_anh', qty: 5 },
      ],
      summary:
        'Trang bị Rìu Rita Escanor với hiệu ứng chớp sáng bóng loáng ở lưỡi rìu và mở khóa hành động tụ quả cầu lửa mặt trời vàng cam trên tay.',
      highlights: [
        'Lưỡi rìu chớp sáng lung linh bóng loáng chuẩn Pixel Full HD',
        'Mở khóa hành động "Rìu Rita": tay còn lại tụ cầu lửa mặt trời vàng cam giữ yên 7 giây',
        'Tư thế vác cầm oai phong hiển thị ở cả góc nhìn trước và sau',
      ],
    },
    {
      level: 2,
      label: 'Cấp 2 (Thái Dương Bùng Cháy)',
      coins: 12000,
      ingredients: [
        { oreId: 'manh_dong', qty: 80 },
        { oreId: 'manh_vang', qty: 60 },
        { oreId: 'manh_thach_anh', qty: 20 },
        { oreId: 'manh_kim_cuong', qty: 5 },
      ],
      summary:
        'Rìu tỏa lửa vàng nhẹ cùng tia sét lửa thoáng qua trên đầu rìu; hành động nâng cấp giơ cả 2 tay phóng mặt trời khổng lồ bay lên cao giữ yên 10 giây.',
      highlights: [
        'Hiệu ứng lửa vàng nhẹ quanh lưỡi rìu & tia lửa sét lóe nhẹ ở đầu rìu',
        'Hành động "Rìu Rita" Cấp 2: giơ cả 2 tay (kèm tay giơ rìu), cầu lửa bay cao phình to cực khổng lồ',
        'Giữ yên Thái Dương khổng lồ rực cháy trên bầu trời suốt 10 giây',
      ],
    },
    {
      level: 3,
      label: 'Cấp 3 (Tối Thượng · Ngạo Sư)',
      coins: 25000,
      ingredients: [
        { oreId: 'manh_dong', qty: 120 },
        { oreId: 'manh_vang', qty: 100 },
        { oreId: 'manh_thach_anh', qty: 40 },
        { oreId: 'manh_kim_cuong', qty: 15 },
      ],
      summary:
        'Tụ lực cực nhanh rực cháy hai tay rồi bổ Rìu Rita cực mạnh xuống đất, làm mặt đất nứt toạc phát sáng và mặt trời nứt dần suốt 12 giây.',
      highlights: [
        'Giơ 2 tay tụ Mặt Trời cực nhanh & rực cháy chói lòa hơn bản Cấp 2',
        'Hạ tay vung Rìu Rita chém 1 nhát cực mạnh về trước làm mặt đất nứt toạc rực dung nham',
        'Mặt trời trên cao xuất hiện vết nứt lan dần rồi tan biến hoàn toàn sau 12 giây',
      ],
    },
  ],
};

export const SEASONAL_UPGRADE_ITEMS: SeasonalUpgradeItemMeta[] = [
  RITA_ESCANOR_AXE_META,
  HOA_THAN_SCEPTER_META,
];

export function canAffordUpgradeTier(
  tier: UpgradeTierSpec,
  coins: number,
  oreCounts: Record<OreId, number>
): boolean {
  if (tier.comingSoon) return false;
  if (coins < tier.coins) return false;
  for (const req of tier.ingredients) {
    if ((oreCounts[req.oreId] ?? 0) < req.qty) return false;
  }
  return true;
}

export function getUpgradeItemMeta(
  itemId: UpgradeItemId
): SeasonalUpgradeItemMeta {
  return (
    SEASONAL_UPGRADE_ITEMS.find((it) => it.id === itemId) ??
    HOA_THAN_SCEPTER_META
  );
}

export function getUpgradeTierSpec(
  itemId: UpgradeItemId,
  level: 1 | 2 | 3
): UpgradeTierSpec {
  const meta = getUpgradeItemMeta(itemId);
  return meta.tiers.find((t) => t.level === level) ?? meta.tiers[0];
}

export function getScepterTierSpec(
  level: 1 | 2 | 3
): UpgradeTierSpec {
  return getUpgradeTierSpec('hoa_than_scepter', level);
}

// ===== MERGED FROM: src/data/mountCatalog.ts =====
export type MountRank = 'A' | 'S' | 'S+' | 'S++';

export const MOUNT_SPEED_BY_RANK: Record<MountRank, number> = {
  A: 1.42,
  S: 1.75, // Tốc độ gốc bậc S lấy chuẩn theo Bồ Công Anh
  'S+': 2.65, // Tốc độ gốc bậc S+ lấy chuẩn theo Hoa Thủy Tinh
  'S++': 3.1,
};

export const MOUNT_BONUS_LABEL_BY_RANK: Record<MountRank, string> = {
  A: '+42% tốc độ',
  S: '+75% tốc độ',
  'S+': '+165% tốc độ',
  'S++': '+210% tốc độ',
};

export type LiveMountId = Exclude<MountId, 'none'>;

export interface MountMeta {
  id: string;
  mountId?: LiveMountId;
  name: string;
  rank: MountRank;
  priceCoins: number;
  speedMultiplier: number;
  speedBonusLabel: string;
  comingSoon: boolean;
}

export interface PlayerMountsState {
  ownedMounts: LiveMountId[];
  equippedMountId: LiveMountId | null;
}

export const DEFAULT_MOUNTS_STATE: PlayerMountsState = {
  ownedMounts: [],
  equippedMountId: null,
};

export const MOUNT_SLOTS: MountMeta[] = [
  {
    id: 'roller_skates',
    mountId: 'roller_skates',
    name: 'Bánh Xe Patin',
    rank: 'A',
    priceCoins: 999,
    speedMultiplier: MOUNT_SPEED_BY_RANK.A,
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK.A,
    comingSoon: false,
  },
  {
    id: 'jet_hoverboard',
    mountId: 'jet_hoverboard',
    name: 'Ván Phản Lực',
    rank: 'S',
    priceCoins: 3000,
    speedMultiplier: MOUNT_SPEED_BY_RANK.S,
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK.S,
    comingSoon: false,
  },
  {
    id: 'dandelion_mount',
    mountId: 'dandelion_mount',
    name: 'Bồ Công Anh',
    rank: 'S',
    priceCoins: 3500,
    speedMultiplier: MOUNT_SPEED_BY_RANK.S,
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK.S,
    comingSoon: false,
  },
  {
    id: 'spring_broom',
    mountId: 'spring_broom',
    name: 'Chổi Bay Mùa Xuân',
    rank: 'S',
    priceCoins: 3800,
    speedMultiplier: MOUNT_SPEED_BY_RANK.S,
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK.S,
    comingSoon: false,
  },
  {
    id: 'cuu_kiem_hoang_kim',
    mountId: 'cuu_kiem_hoang_kim',
    name: 'Thất Kiếm Hoàng Kim',
    rank: 'S+',
    priceCoins: 20000,
    speedMultiplier: MOUNT_SPEED_BY_RANK['S+'],
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK['S+'],
    comingSoon: false,
  },
  {
    id: 'crystal_flower',
    mountId: 'crystal_flower',
    name: 'Hoa Thủy Tinh',
    rank: 'S+',
    priceCoins: 20000,
    speedMultiplier: MOUNT_SPEED_BY_RANK['S+'],
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK['S+'],
    comingSoon: false,
  },
  {
    id: 'lung_nguyet_toa',
    mountId: 'lung_nguyet_toa',
    name: 'Lung Nguyệt Tọa',
    rank: 'S+',
    priceCoins: 20000,
    speedMultiplier: MOUNT_SPEED_BY_RANK['S+'],
    speedBonusLabel: MOUNT_BONUS_LABEL_BY_RANK['S+'],
    comingSoon: false,
  },
  {
    id: 'xe_dap_the_thao',
    name: 'Xe Đạp Thể Thao',
    rank: 'A',
    priceCoins: 0,
    speedMultiplier: 1,
    speedBonusLabel: 'Sắp mở',
    comingSoon: true,
  },
  {
    id: 'xe_dap_dao_pho',
    name: 'Xe Đạp Giỏ Mây',
    rank: 'A',
    priceCoins: 0,
    speedMultiplier: 1,
    speedBonusLabel: 'Sắp mở',
    comingSoon: true,
  },
  {
    id: 'tay_ga_sai_gon',
    name: 'Tay Ga Sài Gòn',
    rank: 'S',
    priceCoins: 0,
    speedMultiplier: 1,
    speedBonusLabel: 'Sắp mở',
    comingSoon: true,
  },
  {
    id: 'sieu_mo_to',
    name: 'Siêu Mô Tô',
    rank: 'S',
    priceCoins: 0,
    speedMultiplier: 1,
    speedBonusLabel: 'Sắp mở',
    comingSoon: true,
  },
];

export const LIVE_MOUNTS: MountMeta[] = MOUNT_SLOTS.filter(
  (m): m is MountMeta & { mountId: LiveMountId } =>
    !m.comingSoon && Boolean(m.mountId)
);

export const MOUNT_BY_ID: Record<LiveMountId, MountMeta & { mountId: LiveMountId }> =
  Object.fromEntries(LIVE_MOUNTS.map((m) => [m.mountId, m])) as Record<
    LiveMountId,
    MountMeta & { mountId: LiveMountId }
  >;

export function mapExternalMountToMeta(entry: ExternalMountEntry): MountMeta & { mountId: LiveMountId } {
  const rank = entry.rank in MOUNT_SPEED_BY_RANK ? entry.rank : 'S';
  return {
    id: entry.id,
    mountId: entry.id as LiveMountId,
    name: entry.name,
    rank,
    priceCoins: Math.max(0, Math.round(entry.priceCoins ?? 0)),
    speedMultiplier:
      typeof entry.speedMultiplier === 'number' && entry.speedMultiplier > 0
        ? entry.speedMultiplier
        : MOUNT_SPEED_BY_RANK[rank],
    speedBonusLabel: entry.speedBonusLabel || MOUNT_BONUS_LABEL_BY_RANK[rank],
    comingSoon: Boolean(entry.comingSoon),
  };
}

export function getAllMountSlots(): MountMeta[] {
  const dynamicEntries = getDynamicMounts();
  if (dynamicEntries.length === 0) return MOUNT_SLOTS;

  const mergedById = new Map<string, MountMeta>();
  for (const slot of MOUNT_SLOTS) {
    mergedById.set(slot.id, slot);
  }
  for (const ext of dynamicEntries) {
    if (ext && ext.id && ext.id !== 'none') {
      mergedById.set(ext.id, mapExternalMountToMeta(ext));
    }
  }
  const all = Array.from(mergedById.values());
  return [
    ...all.filter((m) => !m.comingSoon),
    ...all.filter((m) => m.comingSoon),
  ];
}

export function getLiveMounts(): Array<MountMeta & { mountId: LiveMountId }> {
  return getAllMountSlots().filter(
    (m): m is MountMeta & { mountId: LiveMountId } =>
      !m.comingSoon && Boolean(m.mountId)
  );
}

export function getMountMetaById(
  mountId?: MountId | null
): (MountMeta & { mountId: LiveMountId }) | undefined {
  if (!mountId || mountId === 'none') return undefined;
  if (mountId in MOUNT_BY_ID) {
    return MOUNT_BY_ID[mountId as LiveMountId];
  }
  const ext = getExternalMountEntry(mountId);
  if (ext && !ext.comingSoon) {
    return mapExternalMountToMeta(ext);
  }
  return undefined;
}

export function getMountSpeedMultiplier(mountId?: MountId | null): number {
  return getMountMetaById(mountId)?.speedMultiplier ?? 1;
}
