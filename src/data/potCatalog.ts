export type PotRank = 'B' | 'A' | 'S';

export type PotId =
  | 'dat_nung'
  | 'lam_ngoc'
  | 'thung_go_leo_day'
  | 'da_reu'
  | 'hoa_anh_dao'
  | 'hoang_kim';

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
}

export const POT_SHEET_URL = './assets/aistudio/6_ch_u_3716c62d.png';

export const GARDEN_ROWS = 5;
export const GARDEN_COLS = 6;
export const GARDEN_POT_COUNT = GARDEN_ROWS * GARDEN_COLS; // 30

export const POT_CATALOG: PotCatalogItem[] = [
  {
    id: 'dat_nung',
    name: 'Đất Nung',
    rank: 'B',
    price: 1,
    crop: { sx: 128, sy: 147, sw: 320, sh: 298 },
  },
  {
    id: 'lam_ngoc',
    name: 'Lam Ngọc',
    rank: 'B',
    price: 1,
    crop: { sx: 608, sy: 147, sw: 319, sh: 297 },
  },
  {
    id: 'thung_go_leo_day',
    name: 'Thùng Gỗ Leo Dây',
    rank: 'B',
    price: 1,
    crop: { sx: 1091, sy: 147, sw: 316, sh: 298 },
  },
  {
    id: 'da_reu',
    name: 'Đá Rêu',
    rank: 'B',
    price: 1,
    crop: { sx: 1086, sy: 605, sw: 327, sh: 311 },
  },
  {
    id: 'hoa_anh_dao',
    name: 'Hoa Anh Đào',
    rank: 'B',
    price: 1,
    crop: { sx: 132, sy: 606, sw: 312, sh: 317 },
  },
  {
    id: 'hoang_kim',
    name: 'Hoàng Kim',
    rank: 'B',
    price: 1,
    crop: { sx: 608, sy: 605, sw: 320, sh: 316 },
  },
];

export const POT_BY_ID: Record<PotId, PotCatalogItem> = Object.fromEntries(
  POT_CATALOG.map((p) => [p.id, p])
) as Record<PotId, PotCatalogItem>;

export const EMPTY_POT_INVENTORY: Record<PotId, number> = {
  dat_nung: 0,
  lam_ngoc: 0,
  thung_go_leo_day: 0,
  da_reu: 0,
  hoa_anh_dao: 0,
  hoang_kim: 0,
};

export function createInitialGardenPots(): PotId[] {
  return Array.from({ length: GARDEN_POT_COUNT }, () => 'dat_nung');
}
