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
    'Cần câu tre dẻo dai thủ công, dùng câu cá tại ao Vườn và sông Xóm Củi.',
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

// Balanced sell prices per rarity tier (complements farming without eclipsing crop/kitchen loops)
export const FISH_TIER_SELL_PRICES: Record<FishRarity, number> = {
  common: 4,
  medium: 6,
  rare: 9,
};

// Anti-spam stamina & natural cast rhythm (gardening also restores fishing stamina!)
export const FISH_STAMINA_MAX = 10;
export const FISH_STAMINA_REGEN_MS = 35_000;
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
  // Thường (Common - Bóng bé - 8 Xu)
  {
    id: 'ca_ro_dong',
    name: 'Cá Rô Đồng',
    rarity: 'common',
    rarityLabel: 'Thường',
    shadowSize: 'small',
    sellPrice: FISH_TIER_SELL_PRICES.common,
    habitat: 'Ao vườn & sông quê',
  },
  {
    id: 'ca_chep_con',
    name: 'Cá Chép Vàng',
    rarity: 'common',
    rarityLabel: 'Thường',
    shadowSize: 'small',
    sellPrice: FISH_TIER_SELL_PRICES.common,
    habitat: 'Ao vườn & sông quê',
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
    habitat: 'Bờ ao & ven sông',
  },
  {
    id: 'oc_buou',
    name: 'Ốc Bươu Xanh',
    rarity: 'common',
    rarityLabel: 'Thường',
    shadowSize: 'small',
    sellPrice: FISH_TIER_SELL_PRICES.common,
    habitat: 'Đáy ao bùn êm',
  },

  // Trung (Medium - Bóng vừa - 11 Xu)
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

  // Hiếm (Rare - Bóng to - 15 Xu)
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
    habitat: 'Ao vườn thanh tĩnh',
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
