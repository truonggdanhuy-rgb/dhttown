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

// Balanced against base ore values (Đồng=5, Vàng=12, Thạch Anh=20, Kim Cương=46) with ~17%-20% crafting profit
export const JEWELRY_CATALOG: JewelryMeta[] = [
  {
    id: 'nhan_dong_co',
    name: 'Nhẫn Đồng Cổ',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 18,
    expReward: 1,
    accentHex: '#C26A2D',
    ingredients: [{ oreId: 'manh_dong', qty: 3 }],
    description: 'Nhẫn đồng chạm hoa văn cổ điển đính đá hổ phách ấm.',
  },
  {
    id: 'ho_lo_dong',
    name: 'Hồ Lô Đồng May Mắn',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 24,
    expReward: 1,
    accentHex: '#B45309',
    ingredients: [{ oreId: 'manh_dong', qty: 4 }],
    description: 'Bình hồ lô đồng thu nhỏ buộc dây chỉ đỏ cầu bình an.',
  },
  {
    id: 'vong_tay_dong',
    name: 'Vòng Tay Đồng Khắc',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 30,
    expReward: 1,
    accentHex: '#D97736',
    ingredients: [{ oreId: 'manh_dong', qty: 5 }],
    description: 'Vòng tay đồng đỏ rèn thủ công chạm viền hạt vàng.',
  },
  {
    id: 'ghim_hoa_cuc_dong',
    name: 'Ghim Hoa Cúc Đồng',
    tier: 'copper',
    tierLabel: 'Đồng',
    sellPrice: 32,
    expReward: 1,
    accentHex: '#D97706',
    ingredients: [
      { oreId: 'manh_dong', qty: 3 },
      { oreId: 'manh_vang', qty: 1 },
    ],
    description: 'Cài áo hoa cúc nhiều cánh mạ nhụy vàng sa mạc.',
  },
  {
    id: 'day_chuyen_vang_la',
    name: 'Dây Chuyền Vàng Lá',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 54,
    expReward: 2,
    accentHex: '#EAB308',
    ingredients: [
      { oreId: 'manh_vang', qty: 3 },
      { oreId: 'manh_dong', qty: 2 },
    ],
    description: 'Dây chuyền vàng ròng với mặt chiếc lá gân mảnh tinh tế.',
  },
  {
    id: 'meo_than_tai_vang',
    name: 'Tượng Mèo Vàng Thần Tài',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 69,
    expReward: 2,
    accentHex: '#F59E0B',
    ingredients: [
      { oreId: 'manh_vang', qty: 4 },
      { oreId: 'manh_dong', qty: 2 },
    ],
    description: 'Tượng mèo vàng vẫy tay đeo chuông đỏ mang tài lộc về quán.',
  },
  {
    id: 'dong_ho_vang',
    name: 'Đồng Hồ Quả Quýt Vàng',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 80,
    expReward: 2,
    accentHex: '#CA8A04',
    ingredients: [
      { oreId: 'manh_vang', qty: 4 },
      { oreId: 'manh_thach_anh', qty: 1 },
    ],
    description: 'Đồng hồ bỏ túi vỏ vàng khảm mặt kính thạch anh cổ điển.',
  },
  {
    id: 'vang_phi_long',
    name: 'Kim Bài Phi Long',
    tier: 'gold',
    tierLabel: 'Vàng',
    sellPrice: 89,
    expReward: 2,
    accentHex: '#EAB308',
    ingredients: [
      { oreId: 'manh_vang', qty: 5 },
      { oreId: 'manh_dong', qty: 3 },
    ],
    description: 'Kim bài rồng vàng chạm nổi ngọc đỏ tinh xảo tại Lò Rèn.',
  },
  {
    id: 'ho_ly_thach_anh',
    name: 'Hồ Ly Thạch Anh Tím',
    tier: 'quartz',
    tierLabel: 'Thạch Anh',
    sellPrice: 88,
    expReward: 2,
    accentHex: '#A855F7',
    ingredients: [
      { oreId: 'manh_thach_anh', qty: 2 },
      { oreId: 'manh_vang', qty: 2 },
      { oreId: 'manh_dong', qty: 2 },
    ],
    description: 'Tượng hồ ly nhỏ tạc từ thạch anh tím bọc viền vàng duyên dáng.',
  },
  {
    id: 'hoa_tai_thach_anh',
    name: 'Hoa Tai Thạch Anh',
    tier: 'quartz',
    tierLabel: 'Thạch Anh',
    sellPrice: 99,
    expReward: 3,
    accentHex: '#9333EA',
    ingredients: [
      { oreId: 'manh_thach_anh', qty: 3 },
      { oreId: 'manh_vang', qty: 2 },
    ],
    description: 'Đôi hoa tai giọt lệ đính tinh thể thạch anh tím long lanh.',
  },
  {
    id: 'tram_thach_anh',
    name: 'Trâm Cài Thạch Anh',
    tier: 'quartz',
    tierLabel: 'Thạch Anh',
    sellPrice: 149,
    expReward: 3,
    accentHex: '#7E22CE',
    ingredients: [
      { oreId: 'manh_thach_anh', qty: 4 },
      { oreId: 'manh_vang', qty: 3 },
      { oreId: 'manh_dong', qty: 2 },
    ],
    description: 'Trâm cài tóc chạm hoa sen thạch anh kèm tua rua vàng.',
  },
  {
    id: 'nhan_kim_cuong_victoria',
    name: 'Nhẫn Kim Cương Victoria',
    tier: 'diamond',
    tierLabel: 'Kim Cương',
    sellPrice: 400,
    expReward: 6,
    accentHex: '#0284C7',
    ingredients: [
      { oreId: 'manh_kim_cuong', qty: 5 },
      { oreId: 'manh_vang', qty: 4 },
      { oreId: 'manh_thach_anh', qty: 3 },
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
