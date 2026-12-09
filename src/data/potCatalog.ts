export type PotRank = 'B' | 'A' | 'S';

export type PotId =
  // 6 Rank B pots
  | 'dat_nung'
  | 'lam_ngoc'
  | 'thung_go_leo_day'
  | 'meo_may_man'
  | 'hoang_kim'
  | 'da_reu'
  // 6 Rank A pots
  | 'lien_hoa_tien_canh'
  | 'nguyet_than'
  | 'rung_co_thu'
  | 'truc_thanh_phong'
  | 'ho_ly_hy_su'
  | 'thuy_tinh_huyen_bi'
  // 3 Rank S pots
  | 'cuu_lien_ngoc_hoang'
  | 'tinh_van_co_nguyet'
  | 'xich_long_de_vuong';

export interface PotCropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface PotCatalogItem {
  id: PotId;
  name: string;
  rank: PotRank;
  price: number;
  crop: PotCropRect;
  /** Pixel height from inner soil mouth center to pot base inside raw crop (for uniform sizing) */
  rimFromBottom: number;
  /** Pixel Y offset from crop top to inner soil mouth center */
  rimOffsetFromTop: number;
}

export interface PotRankStats {
  rank: PotRank;
  /** Fraction of crop growth duration reduced (e.g. 0.15 = 15% faster) */
  growReductionRatio: number;
  /** Probability [0..1] on each mature harvest to grant bonus EXP */
  expBonusChance: number;
  expMin: number;
  expMax: number;
  /** Probability [0..1] on each mature harvest to grant bonus Xu */
  coinBonusChance: number;
  coinMin: number;
  coinMax: number;
  shortPerk: string;
}

export const POT_RANK_STATS: Record<PotRank, PotRankStats> = {
  B: {
    rank: 'B',
    growReductionRatio: 0,
    expBonusChance: 0,
    expMin: 0,
    expMax: 0,
    coinBonusChance: 0,
    coinMin: 0,
    coinMax: 0,
    shortPerk: 'Chậu thường • Không chỉ số',
  },
  A: {
    rank: 'A',
    growReductionRatio: 0.15,
    expBonusChance: 0,
    expMin: 0,
    expMax: 0,
    coinBonusChance: 0.12,
    coinMin: 4,
    coinMax: 10,
    shortPerk: 'Giảm 15% chín • 12% +4~10 Xu/cây',
  },
  S: {
    rank: 'S',
    growReductionRatio: 0.3,
    expBonusChance: 0.45,
    expMin: 1,
    expMax: 3,
    coinBonusChance: 0.22,
    coinMin: 8,
    coinMax: 16,
    shortPerk: 'Giảm 30% chín • Tỉ lệ +1~3 EXP & +8~16 Xu',
  },
};

export const POT_SHEET_URLS: Record<PotRank, string> = {
  B: './assets/aistudio/6_ch_u_3716c62d.webp',
  A: './assets/aistudio/6_ch_u_b_c_A_cb972953.webp',
  S: './assets/aistudio/3_ch_u_S_8f5d4721.webp',
};

export const GARDEN_ROWS = 5;
export const GARDEN_COLS = 6;
export const GARDEN_POT_COUNT = GARDEN_ROWS * GARDEN_COLS; // 30

export const POT_CATALOG: PotCatalogItem[] = [
  // ======================== RANK B (6) ========================
  {
    id: 'dat_nung',
    name: 'Đất Nung',
    rank: 'B',
    price: 25,
    crop: { sx: 127, sy: 146, sw: 322, sh: 300 },
    rimFromBottom: 228,
    rimOffsetFromTop: 68,
  },
  {
    id: 'lam_ngoc',
    name: 'Lam Ngọc',
    rank: 'B',
    price: 45,
    crop: { sx: 607, sy: 145, sw: 322, sh: 301 },
    rimFromBottom: 253,
    rimOffsetFromTop: 42,
  },
  {
    id: 'thung_go_leo_day',
    name: 'Thùng Gỗ Leo Dây',
    rank: 'B',
    price: 60,
    crop: { sx: 1090, sy: 145, sw: 318, sh: 301 },
    rimFromBottom: 232,
    rimOffsetFromTop: 64,
  },
  {
    id: 'meo_may_man',
    name: 'Mèo May Mắn',
    rank: 'B',
    price: 85,
    crop: { sx: 130, sy: 605, sw: 316, sh: 320 },
    rimFromBottom: 249,
    rimOffsetFromTop: 66,
  },
  {
    id: 'hoang_kim',
    name: 'Hoàng Kim',
    rank: 'B',
    price: 110,
    crop: { sx: 607, sy: 603, sw: 322, sh: 319 },
    rimFromBottom: 243,
    rimOffsetFromTop: 72,
  },
  {
    id: 'da_reu',
    name: 'Đá Rêu',
    rank: 'B',
    price: 70,
    crop: { sx: 1085, sy: 603, sw: 329, sh: 314 },
    rimFromBottom: 266,
    rimOffsetFromTop: 44,
  },

  // ======================== RANK A (6) — Giá đồng đều 350 Xu ========================
  {
    id: 'lien_hoa_tien_canh',
    name: 'Liên Hoa Tiên Cảnh',
    rank: 'A',
    price: 350,
    crop: { sx: 55, sy: 114, sw: 425, sh: 346 },
    rimFromBottom: 281,
    rimOffsetFromTop: 62,
  },
  {
    id: 'nguyet_than',
    name: 'Nguyệt Thần',
    rank: 'A',
    price: 350,
    crop: { sx: 546, sy: 114, sw: 446, sh: 350 },
    rimFromBottom: 256,
    rimOffsetFromTop: 91,
  },
  {
    id: 'rung_co_thu',
    name: 'Rừng Cổ Thụ',
    rank: 'A',
    price: 350,
    crop: { sx: 1078, sy: 91, sw: 417, sh: 377 },
    rimFromBottom: 277,
    rimOffsetFromTop: 97,
  },
  {
    id: 'truc_thanh_phong',
    name: 'Trúc Thanh Phong',
    rank: 'A',
    price: 350,
    crop: { sx: 56, sy: 551, sw: 443, sh: 410 },
    rimFromBottom: 296,
    rimOffsetFromTop: 111,
  },
  {
    id: 'ho_ly_hy_su',
    name: 'Hồ Ly Hỷ Sự',
    rank: 'A',
    price: 350,
    crop: { sx: 543, sy: 597, sw: 444, sh: 349 },
    rimFromBottom: 287,
    rimOffsetFromTop: 60,
  },
  {
    id: 'thuy_tinh_huyen_bi',
    name: 'Thủy Tinh Huyền Bí',
    rank: 'A',
    price: 350,
    crop: { sx: 1069, sy: 585, sw: 425, sh: 370 },
    rimFromBottom: 305,
    rimOffsetFromTop: 62,
  },

  // ======================== RANK S (3) — Trên 1000 Xu ========================
  {
    id: 'cuu_lien_ngoc_hoang',
    name: 'Cửu Liên Ngọc Hoàng',
    rank: 'S',
    price: 1200,
    crop: { sx: 36, sy: 308, sw: 475, sh: 430 },
    rimFromBottom: 347,
    rimOffsetFromTop: 76,
  },
  {
    id: 'tinh_van_co_nguyet',
    name: 'Tinh Vân Cổ Nguyệt',
    rank: 'S',
    price: 1350,
    crop: { sx: 540, sy: 310, sw: 460, sh: 418 },
    rimFromBottom: 307,
    rimOffsetFromTop: 106,
  },
  {
    id: 'xich_long_de_vuong',
    name: 'Xích Long Đế Vương',
    rank: 'S',
    price: 1500,
    crop: { sx: 1039, sy: 305, sw: 480, sh: 428 },
    rimFromBottom: 313,
    rimOffsetFromTop: 107,
  },
];

export const POT_BY_ID: Record<PotId, PotCatalogItem> = Object.fromEntries(
  POT_CATALOG.map((p) => [p.id, p])
) as Record<PotId, PotCatalogItem>;

export const EMPTY_POT_INVENTORY: Record<PotId, number> = Object.fromEntries(
  POT_CATALOG.map((p) => [p.id, 0])
) as Record<PotId, number>;

export function createInitialGardenPots(): PotId[] {
  return Array.from({ length: GARDEN_POT_COUNT }, () => 'dat_nung');
}

export function getPotStats(potId: PotId): PotRankStats {
  const rank = POT_BY_ID[potId]?.rank ?? 'B';
  return POT_RANK_STATS[rank];
}

export function getEffectiveGrowMs(baseGrowMs: number, potId: PotId): number {
  const ratio = getPotStats(potId).growReductionRatio;
  if (ratio <= 0) return baseGrowMs;
  return Math.max(1000, Math.round(baseGrowMs * (1 - ratio)));
}

export function rollPotHarvestBonusExp(potId: PotId): number {
  const stats = getPotStats(potId);
  if (stats.expBonusChance <= 0 || stats.expMax <= 0) return 0;
  if (Math.random() >= stats.expBonusChance) return 0;
  return stats.expMin + Math.floor(Math.random() * (stats.expMax - stats.expMin + 1));
}

export function rollPotHarvestBonusCoins(potId: PotId): number {
  const stats = getPotStats(potId);
  if (stats.coinBonusChance <= 0 || stats.coinMax <= 0) return 0;
  if (Math.random() >= stats.coinBonusChance) return 0;
  return stats.coinMin + Math.floor(Math.random() * (stats.coinMax - stats.coinMin + 1));
}
