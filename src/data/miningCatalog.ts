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
  | 'vong_tay_dong'
  | 'day_chuyen_vang_la'
  | 'vang_phi_long'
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

export const JEWELRY_CATALOG: JewelryMeta[] = [
  {
    id: 'nhan_dong_co',
    name: 'Nhẫn Đồng Cổ',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 10,
    expReward: 1,
    accentHex: '#C26A2D',
    ingredients: [{ oreId: 'manh_dong', qty: 3 }],
    description: 'Nhẫn đồng chạm hoa văn cổ điển mộc mạc.',
  },
  {
    id: 'vong_tay_dong',
    name: 'Vòng Tay Đồng Khắc',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 17,
    expReward: 1,
    accentHex: '#B45309',
    ingredients: [{ oreId: 'manh_dong', qty: 5 }],
    description: 'Vòng tay đồng đỏ rèn thủ công bền chắc.',
  },
  {
    id: 'day_chuyen_vang_la',
    name: 'Dây Chuyền Vàng Lá',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 29,
    expReward: 2,
    accentHex: '#D97706',
    ingredients: [
      { oreId: 'manh_vang', qty: 3 },
      { oreId: 'manh_dong', qty: 2 },
    ],
    description: 'Mặt dây chuyền vàng hình chiếc lá mảnh mai.',
  },
  {
    id: 'vang_phi_long',
    name: 'Vàng Phi Long',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 48,
    expReward: 2,
    accentHex: '#EAB308',
    ingredients: [
      { oreId: 'manh_vang', qty: 5 },
      { oreId: 'manh_dong', qty: 3 },
    ],
    description: 'Kim bài rồng vàng chạm khắc tinh xảo tại Lò Rèn Thị Trấn.',
  },
  {
    id: 'hoa_tai_thach_anh',
    name: 'Hoa Tai Thạch Anh',
    tier: 'quartz',
    tierLabel: 'Thạch Anh',
    sellPrice: 52,
    expReward: 3,
    accentHex: '#9333EA',
    ingredients: [
      { oreId: 'manh_thach_anh', qty: 3 },
      { oreId: 'manh_vang', qty: 2 },
    ],
    description: 'Đôi hoa tai đính tinh thể thạch anh tím long lanh.',
  },
  {
    id: 'tram_thach_anh',
    name: 'Trâm Cài Thạch Anh',
    tier: 'quartz',
    tierLabel: 'Thạch Anh',
    sellPrice: 78,
    expReward: 3,
    accentHex: '#7E22CE',
    ingredients: [
      { oreId: 'manh_thach_anh', qty: 4 },
      { oreId: 'manh_vang', qty: 3 },
      { oreId: 'manh_dong', qty: 2 },
    ],
    description: 'Trâm cài tóc nạm thạch anh tím bọc viền vàng sa mạc.',
  },
  {
    id: 'nhan_kim_cuong_victoria',
    name: 'Nhẫn Kim Cương Victoria',
    tier: 'diamond',
    tierLabel: 'Kim Cương',
    sellPrice: 210,
    expReward: 6,
    accentHex: '#0284C7',
    ingredients: [
      { oreId: 'manh_kim_cuong', qty: 5 },
      { oreId: 'manh_vang', qty: 4 },
      { oreId: 'manh_thach_anh', qty: 3 },
    ],
    description:
      'Tuyệt tác trang sức duy nhất chế tác từ Kim Cương sa mạc — giá trị cao quý bậc nhất.',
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
